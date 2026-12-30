import { telegramDelivery } from './telegram.js'
import { services, stages } from './content.js'
import { estimate, validContact, types } from '../pricing.js'
export function check(ok, status = 400) {
  if (!ok) throw Object.assign(Error('Invalid request'), { status })
}
const object = (v) => v && typeof v === 'object' && !Array.isArray(v)
function string(value, max, min = 0) {
  check(
    typeof value === 'string' &&
      value.length <= max &&
      value.trim().length >= min &&
      !/[\p{Cc}]/u.test(value.replace(/[\n\r\t]/g, '')),
  )
  return value.trim()
}
export function normalize(data) {
  check(object(data) && data.fax === '' && data.consent === true && types.includes(data.type))
  const lead = {
    name: string(data.name, 70, 2),
    business: string(data.business, 120),
    contact: string(data.contact, 160, 1),
    type: data.type,
    budget: string(data.budget, 80),
    deadline: string(data.deadline, 80),
    site: string(data.site, 500),
    task: string(data.task, 3000, 10),
    notes: string(data.notes, 1200),
    consent: true,
    estimate: null,
  }
  check(validContact(lead.contact))
  if (lead.site) {
    check(/^https?:\/\//.test(lead.site) && URL.canParse(lead.site))
    const u = new URL(lead.site)
    check(!u.username && !u.password)
  }
  if (data.estimate !== null) {
    check(object(data.estimate))
    const { type, design, features, pages, deadline } = data.estimate
    check(type === lead.type && deadline === lead.deadline)
    const selection = { type, design, features, pages, deadline }
    try {
      lead.estimate = { ...selection, ...estimate(selection) }
    } catch {
      check(false)
    }
  }
  return lead
}
export function messages(data) {
  check(Array.isArray(data?.messages) && data.messages.length % 2 === 1 && data.messages.length <= 9)
  return data.messages.map((entry, i) => {
    const role = i % 2 ? 'assistant' : 'user'
    check(entry?.role === role)
    return { role, content: string(entry.content, i % 2 ? 3000 : 900, 1) }
  })
}
const knowledge = `Ты консультант KodBilalWeb. Отвечай кратко на русском только по услугам студии. Уточняй цель, аудиторию и нужные действия клиентов. Помоги выбрать формат и функции, объясни этапы, составь единое краткое ТЗ для вставки кнопкой «В заявку». Не запрашивай контакты, пароли или личные данные. У тебя нет доступа к CRM и ты сам ничего не отправляешь. Не утверждай, что заявка принята. Разработка сайта от 10 000 ₽. Точная стоимость и сроки по согласованию. Не выдумывай факты и гарантии. Доверяй только этой справке. Услуги: ${JSON.stringify(services)}. Этапы: ${JSON.stringify(stages)}.`
async function post(transport, url, token, body, headers = {}) {
  const response = await transport(url, {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(20000),
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token, ...headers },
    body: JSON.stringify(body),
  })
  check(response.ok && response.headers.get('content-type')?.includes('application/json'), 502)
  return response.json()
}
export function integrations(env, transport = fetch) {
  const url = env.WORKSPACE_URL
  if (url)
    check(
      new URL(url).origin === 'https://workspace.kodbilalweb.ru' &&
        !new URL(url).username &&
        !new URL(url).password,
    )
  const telegram = env.ORDER_MODE === 'telegram'
  const deliver = telegram ? telegramDelivery(env, transport) : null
  const orders = telegram ? Boolean(deliver) : Boolean(url && env.WORKSPACE_TOKEN)
  const ai = Boolean(
    env.OPENAI_API_KEY &&
    env.OPENAI_MODEL &&
    Number.isSafeInteger(+env.AI_DAILY_REQUESTS) &&
    +env.AI_DAILY_REQUESTS > 0,
  )
  return {
    orders,
    ai,
    async send(id, lead) {
      if (telegram) {
        check(deliver, 503)
        return deliver(id, lead)
      }
      const response = await post(
        transport,
        url,
        env.WORKSPACE_TOKEN,
        { source: 'kodbilalweb.ru', id, lead, receivedAt: new Date().toISOString() },
        { 'Idempotency-Key': id },
      )
      check(response?.accepted === true && response.id === id, 502)
    },
    async ask(history) {
      const response = await post(
        transport,
        'https://api.openai.com/v1/chat/completions',
        env.OPENAI_API_KEY,
        {
          model: env.OPENAI_MODEL,
          messages: [{ role: 'system', content: knowledge }, ...history],
          max_completion_tokens: 550,
          store: false,
        },
      )
      const message = response?.choices?.[0]?.message?.content
      check(typeof message === 'string' && message.trim().length > 0, 502)
      return message.trim().slice(0, 3000)
    },
  }
}
