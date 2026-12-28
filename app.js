import { estimate, range, breakdown, validContact } from './pricing.js'
/** @returns {any} */
const $ = (selector) => document.querySelector(selector)
const all = (selector) => Array.from(document.querySelectorAll(selector))
const burger = $('#burger'),
  nav = $('#mobile-menu')
function setMenu(open) {
  document.body.classList.toggle('menu-open', open)
  burger.setAttribute('aria-expanded', String(open))
  burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню')
  nav.inert = !open
  for (const el of all('main,footer,.kb-fab')) el.inert = open
  if (open) {
    closeHelp()
    nav.scrollTop = 0
    nav.querySelector('a').focus({ preventScroll: true })
  }
}
burger.onclick = () => setMenu(nav.inert)
nav.onclick = (e) => {
  if (e.target.closest('a')) setMenu(false)
}
matchMedia('(min-width:900px)').onchange = () => setMenu(false)
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!nav.inert) {
      setMenu(false)
      burger.focus()
    } else if ($('.kb-chat.on')) closeHelp(true)
  }
})
const header = $('#header')
function onScroll() {
  header.classList.toggle('is-scrolled', window.scrollY > 20)
}
window.addEventListener('pageshow', (e) => {
  if (e.persisted) onScroll()
})
window.addEventListener('scroll', onScroll, { passive: true })
const revealEls = all('.reveal')
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in')
          io.unobserve(entry.target)
        }
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
  )
  revealEls.forEach((el) => io.observe(el))
} else revealEls.forEach((el) => el.classList.add('is-in'))
for (const btn of all('.faq__q')) {
  const item = btn.closest('.faq__item')
  item.querySelector('.faq__a').inert = true
  btn.onclick = () => {
    const wasOpen = item.classList.contains('is-open')
    for (const entry of item.parentElement.children) {
      const open = entry === item && !wasOpen
      entry.classList.toggle('is-open', open)
      entry.querySelector('.faq__q').setAttribute('aria-expanded', String(open))
      entry.querySelector('.faq__a').inert = !open
    }
  }
}
const fab = $('.kb-fab'),
  helper = $('#helper')
function closeHelp(focus = false) {
  if (!helper) return
  helper.classList.remove('on')
  helper.inert = true
  fab.setAttribute('aria-expanded', 'false')
  if (focus) fab.focus({ preventScroll: true })
}
if (helper) {
  // Keep the floating help control clear of the active form and its buttons.
  if ('IntersectionObserver' in window) {
    const visibleForms = new Set()
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visibleForms.add(entry.target)
        else visibleForms.delete(entry.target)
      }
      fab.classList.toggle('over-form', visibleForms.size > 0)
    })
    for (const form of all('#calc,#order')) observer.observe(form)
  }
  const log = $('.kb-ms')
  const quick = [
    [
      'Сколько стоит сайт?',
      'Разработка сайта — от 10 000 ₽. Выберите страницы, дизайн и функции, чтобы оценить бюджет.',
      'Рассчитать стоимость',
      '#price',
    ],
    [
      'Сколько занимает разработка?',
      'Срок зависит от объёма, материалов и интеграций. Укажите желаемую дату, и мы обсудим этапы.',
      'Оставить заявку',
      '#order-section',
    ],
    [
      'Как вы работаете?',
      'Начинаем с задачи и аудитории, согласуем концепцию, разрабатываем и тестируем сайт. После вашего одобрения запускаем и передаём доступы.',
      'Этапы работы',
      '#process',
    ],
    ['Когда нужно платить?', 'Макет показываю до оплаты. Порядок оплаты согласуем в договоре.'],
    ['Кому принадлежит домен?', 'Вам. Оформляем домен и хостинг на ваше имя и передаём доступы.'],
    ['Вы работаете по договору?', 'Да, фиксируем стоимость, сроки и состав работ.'],
    [
      'Для какого бизнеса?',
      'Среди примеров есть ресторан, салон красоты, архитектурное бюро, магазин, клиника и агентство недвижимости.',
      'Примеры по сферам',
      '#spheres',
    ],
    [
      'Покажите примеры работ',
      'Сравните компьютерную и мобильную версии в портфолио.',
      'Смотреть работы',
      'portfolio.html',
    ],
    [
      'Как с вами связаться?',
      'Напишите в Telegram или WhatsApp либо оставьте заявку.',
      'Контакты',
      '#contacts',
    ],
  ]
  function bubble(kind, text) {
    const el = document.createElement('div')
    el.className = 'kb-m ' + kind
    el.textContent = text
    log.append(el)
    log.scrollTop = log.scrollHeight
    return el
  }
  for (const [question, answer, label, href] of quick) {
    const btn = document.createElement('button')
    btn.textContent = question
    $('.kb-q').append(btn)
    btn.onclick = () => {
      bubble('me', question)
      const reply = bubble('bot', '')
      const dots = document.createElement('span')
      dots.className = 'kb-dots'
      dots.setAttribute('aria-label', 'Загрузка ответа')
      for (let i = 0; i < 3; i++) dots.append(document.createElement('i'))
      reply.append(dots)
      log.scrollTop = log.scrollHeight
      setTimeout(
        () => {
          reply.textContent = answer
          if (href) {
            const link = document.createElement('a')
            link.href = href
            link.textContent = label
            link.onclick = () => closeHelp()
            reply.append(document.createElement('br'), link)
          }
          log.scrollTop = log.scrollHeight
        },
        matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 650,
      )
    }
  }
  fab.onclick = () => {
    if (!helper.inert) return closeHelp(true)
    helper.inert = false
    helper.classList.add('on')
    fab.setAttribute('aria-expanded', 'true')
    $('.kb-h button').focus({ preventScroll: true })
  }
  $('.kb-h button').onclick = () => closeHelp(true)
  document.addEventListener('pointerdown', (e) => {
    if (!helper.contains(e.target) && !fab.contains(e.target)) closeHelp()
  })
  document.addEventListener('focusin', (e) => {
    if (!helper.contains(e.target) && !fab.contains(e.target)) closeHelp()
  })
}
for (const b of all('.filters button'))
  b.onclick = () => {
    for (const a of all('[data-category]'))
      a.hidden = b.textContent !== 'Все' && b.textContent !== a.dataset.category
    for (const item of all('.filters button')) item.setAttribute('aria-pressed', item === b)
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
    location.hash = 'order-section'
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
      closeHelp()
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
  calculator()
  orders()
  assistantChat()
}
