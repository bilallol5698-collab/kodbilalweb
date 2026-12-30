import { breakdown } from '../pricing.js'

export function telegramDelivery(env, transport) {
  const token = env.TELEGRAM_BOT_TOKEN
  const chat = env.TELEGRAM_CHAT_ID
  // Only the owner's configured private conversation can receive requests.
  if (!/^\d+:[\w-]{25,}$/.test(token) || !/^[1-9]\d{0,15}$/.test(chat)) return null
  return async (id, lead) => {
    const title = /^[1-9]\d*$/.test(id) ? 'Заявка №' + id + ' · KodBilalWeb' : 'Заявка KodBilalWeb'
    const text = [
      title,
      lead.type,
      'Имя — ' + lead.name,
      'Контакт — ' + lead.contact,
      lead.business && 'Бизнес — ' + lead.business,
      lead.budget && 'Бюджет — ' + lead.budget,
      lead.deadline && 'Срок — ' + lead.deadline,
      lead.site && 'Сайт — ' + lead.site,
      'Задача — ' + lead.task,
      lead.notes && 'Пожелания — ' + lead.notes,
      lead.estimate && 'Расчёт — ' + breakdown(lead.estimate),
    ]
      .filter(Boolean)
      .join('\n')
    // Use one delivery even for briefs beyond the sendMessage size limit.
    const long = text.length > 4096
    const body = new FormData()
    body.set('chat_id', chat)
    if (long) {
      body.set('caption', title + '\n' + lead.type)
      body.set('document', new Blob([text], { type: 'text/plain;charset=utf-8' }), 'brief.txt')
    } else {
      body.set('text', text)
      body.set('link_preview_options', '{"is_disabled":true}')
    }
    const method = long ? 'sendDocument' : 'sendMessage'
    const response = await transport('https://api.telegram.org/bot' + token + '/' + method, {
      method: 'POST',
      body,
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
    })
    const data = response.ok && (await response.json())
    if (
      data?.ok !== true ||
      String(data.result?.chat?.id) !== chat ||
      !Number.isSafeInteger(data.result?.message_id) ||
      data.result.message_id <= 0
    )
      throw Error('Delivery unconfirmed')
  }
}
