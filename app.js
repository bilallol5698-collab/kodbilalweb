import { estimate, range, breakdown, validContact } from './pricing.js'
/** @returns {any} */
const $ = (selector) => document.querySelector(selector)
const all = (selector) => Array.from(document.querySelectorAll(selector))
const nav = $('nav'),
  burger = $('.burger')
function menu(open) {
  nav.classList.toggle('open', open)
  burger.setAttribute('aria-expanded', open)
}
burger.onclick = () => {
  menu(!nav.classList.contains('open'))
  if (nav.classList.contains('open')) nav.firstChild.focus()
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    menu(false)
    burger.focus()
  }
})
document.addEventListener('click', (e) => {
  if (!burger.contains(e.target)) menu(false)
})
document.addEventListener('focusin', (e) => {
  if (!nav.contains(e.target) && !burger.contains(e.target)) menu(false)
})
for (const b of all('.filters button'))
  b.onclick = () => {
    for (const a of all('[data-category]'))
      a.hidden = b.textContent !== 'Все' && b.textContent !== a.dataset.category
    for (const item of all('.filters button')) item.setAttribute('aria-pressed', item === b)
  }
function carousel() {
  const slides = all('.screen'),
    labels = all('figcaption a')
  let current = 0
  // Project the screenshot onto the four inner display corners in studio.webp.
  new ResizeObserver(() => {
    const s = $('.studio').clientWidth / 1402
    const [x, y] = [175, 188],
      [u, v] = [959, 200],
      [r, t] = [1000, 715],
      [a, b] = [220, 760]
    const dx = x - u + r - a,
      dy = y - v + t - b,
      det = (u - r) * (b - t) - (a - r) * (v - t)
    const g = (dx * (b - t) - dy * (a - r)) / det,
      h = ((u - r) * dy - (v - t) * dx) / det
    const w = 784,
      k = 572
    for (const el of slides) {
      Object.assign(el.style, {
        left: x * s + 'px',
        top: y * s + 'px',
        width: w * s + 'px',
        height: k * s + 'px',
        transform:
          'matrix3d(' +
          [
            ((u - x) * (1 + g)) / w,
            ((v - y) * (1 + g)) / w,
            0,
            g / (w * s),
            ((a - x) * (1 + h)) / k,
            ((b - y) * (1 + h)) / k,
            0,
            h / (k * s),
            0,
            0,
            1,
            0,
            0,
            0,
            0,
            1,
          ].join(',') +
          ')',
      })
    }
  }).observe($('.studio'))
  all('.controls button').forEach(
    (btn, i) =>
      (btn.onclick = () => {
        current = (current + (i ? 1 : -1) + slides.length) % slides.length
        slides.forEach((el, j) => {
          const img = el.firstChild
          if (j === current && !img.src) img.src = img.dataset.src
          labels[j].hidden = el.hidden = j !== current
        })
        $('.controls span').textContent = '0' + (current + 1) + ' / 0' + slides.length
      }),
  )
}
const order = $('#order'),
  calc = $('#calc')
let attachment = null
function calculator() {
  let step = 0
  const steps = all('fieldset')
  const selection = () => {
    const data = new FormData(calc)
    return {
      type: data.get('type'),
      pages: Number(data.get('pages')),
      design: data.get('design'),
      features: data.getAll('features'),
      deadline: data.get('deadline'),
    }
  }
  function render() {
    steps.forEach((el, i) => (el.hidden = i !== step))
    $('#progress').textContent = 'Шаг ' + (step + 1) + ' из 3'
    $('#back').hidden = !step
    $('#next').textContent = step === 2 ? 'В заявку ↓' : 'Далее →'
    $('output').textContent = calc.checkValidity() ? range(estimate(selection())) : 'От 1 до 100 страниц'
    if (step === 2) $('#recap').textContent = breakdown(selection())
  }
  function move(n) {
    step += n
    render()
    steps[step].querySelector('select').focus()
  }
  calc.oninput = render
  $('#back').onclick = () => move(-1)
  calc.onsubmit = (e) => {
    e.preventDefault()
    if (step < 2) return move(1)
    attachment = selection()
    order.elements.type.value = attachment.type
    order.elements.deadline.value = attachment.deadline
    $('#attachment').hidden = false
    $('#attachment p').textContent = breakdown(attachment)
    location.hash = 'contacts'
    order.elements.name.focus()
  }
  $('#attachment button').onclick = detach
  order.elements.type.onchange = detach
  order.elements.deadline.oninput = detach
  render()
}
function detach() {
  attachment = null
  $('#attachment').hidden = true
}
async function request(path, data) {
  const r = await fetch('/api/' + path, {
    ...(data
      ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }
      : {}),
    signal: AbortSignal.timeout(26000),
  })
  if (!r.ok || !r.headers.get('content-type')?.includes('application/json'))
    throw Error(
      r.status === 429
        ? 'Лимит запросов исчерпан. Попробуйте позже.'
        : r.status === 400
          ? 'Проверьте заполнение полей.'
          : 'Сервис недоступен. Попробуйте позже.',
    )
  return r.json()
}
const status =
  order && document.querySelector('meta[name=kbw-api]')
    ? request('status', null).catch(() => ({}))
    : Promise.resolve({})
async function orders() {
  const submit = $('#order [type=submit]'),
    feedback = $('#feedback'),
    manual = $('#manual')
  const fields = order.elements
  function data() {
    const result = Object.fromEntries([...new FormData(order)].map(([k, v]) => [k, String(v).trim()]))
    return { ...result, consent: fields.consent.checked, estimate: attachment }
  }
  function validate() {
    fields.contact.setCustomValidity(
      validContact(fields.contact.value.trim())
        ? ''
        : 'Укажите телефон с кодом страны, почту или @имя в Telegram',
    )
    for (const field of [fields.name, fields.task])
      field.setCustomValidity(
        field.value.trim().length < field.minLength
          ? 'Минимум ' + field.minLength + ' символов без пробелов по краям'
          : '',
      )
    return order.reportValidity()
  }
  order.oninput = (e) => {
    e.target.setCustomValidity('')
    feedback.textContent = ''
    manual.hidden = true
  }
  $('#copy').onclick = async () => {
    if (!validate()) return
    const values = data()
    const message = [
      'Заявка KodBilalWeb',
      ...all('.fields label').map(
        (label) =>
          label.firstChild.textContent.replace(' *', '') + ': ' + (values[label.lastChild.name] || '—'),
      ),
      attachment ? breakdown(attachment) : '',
    ].join('\n')
    try {
      await navigator.clipboard.writeText(message)
      feedback.textContent = 'Скопировано. Вставьте текст в чат и отправьте. '
      for (const link of all('.contact a').slice(1, 3)) {
        const a = link.cloneNode(true)
        a.className = 'link'
        a.target = '_blank'
        a.rel = 'noopener'
        feedback.append(a, document.createTextNode(' '))
      }
    } catch {
      manual.hidden = false
      manual.value = message
      manual.select()
      feedback.textContent = 'Скопируйте текст вручную и отправьте в мессенджере.'
    }
  }
  order.onsubmit = async (e) => {
    e.preventDefault()
    if (submit.disabled || !validate()) return
    const payload = data()
    for (const f of fields) f.disabled = true
    feedback.textContent = 'Отправляем…'
    try {
      const result = await request('order', payload)
      if (result.accepted !== true || !result.id) throw Error('Нет подтверждения от сервера.')
      order.reset()
      detach()
      manual.hidden = true
      feedback.textContent = 'Заявка принята. Номер — ' + result.id
    } catch (err) {
      feedback.textContent =
        'Отправка не подтверждена. ' +
        (err.name === 'TimeoutError' ? 'Время ожидания истекло.' : err.message)
    } finally {
      for (const f of fields) f.disabled = false
    }
  }
  $('#availability').textContent = 'Проверяем подключение…'
  const ready = (await status).orders === true
  submit.disabled = !ready
  $('#availability').textContent = ready
    ? '* Обязательные поля.'
    : 'Онлайн-приём не подключён или временно недоступен. Скопируйте заявку и отправьте её в Telegram или WhatsApp.'
}
function assistantChat() {
  const dialog = $('dialog'),
    chat = $('#chat'),
    input = $('#chat textarea'),
    send = $('#chat button'),
    transfer = $('#transfer'),
    log = $('#messages'),
    info = $('#chatStatus')
  const history = []
  $('.close').onclick = () => dialog.close()
  $('dialog a').onclick = () => dialog.close()
  for (const btn of all('[data-chat]'))
    btn.onclick = async () => {
      dialog.showModal()
      info.textContent = 'Проверяем подключение…'
      const ready = (await status).ai === true
      info.textContent = ready ? '' : 'ИИ сейчас недоступен. Можно заполнить заявку самостоятельно.'
      chat.hidden = !ready
      send.disabled = !ready || history.length % 2 === 1
    }
  function add(role, content) {
    history.push({ role, content })
    const p = document.createElement('p')
    p.textContent = (role === 'user' ? 'Вы · ' : 'ИИ · ') + content
    log.append(p)
    log.scrollTop = log.scrollHeight
  }
  chat.onsubmit = async (e) => {
    e.preventDefault()
    const prompt = input.value.trim()
    if (!prompt || send.disabled) return
    send.disabled = true
    input.disabled = true
    transfer.hidden = true
    add('user', prompt)
    info.textContent = 'Ждём ответ…'
    try {
      const result = await request('chat', { messages: history.slice(-9) })
      if (!result.answer) throw Error('Не удалось получить ответ.')
      add('assistant', result.answer)
      input.value = ''
      info.textContent = 'Проверьте ответ. Последний текст можно добавить в описание задачи.'
      transfer.hidden = false
    } catch (err) {
      info.textContent = 'Ответ не получен. ' + err.message
      history.pop()
      log.lastChild.remove()
    } finally {
      input.disabled = false
      send.disabled = false
      input.focus()
    }
  }
  transfer.onclick = () => {
    const task = order.elements.task
    const value = (task.value + '\n' + history.at(-1).content).trim()
    if (value.length > task.maxLength) {
      info.textContent = 'Текст длиннее 3000 символов. Попросите сократить задание.'
      return
    }
    task.value = value
    task.setCustomValidity('')
    dialog.close()
    task.focus()
  }
}
if (order) {
  carousel()
  calculator()
  orders()
  assistantChat()
}
