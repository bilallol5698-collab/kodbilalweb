import { priceLines, estimate, range, breakdown, validContact, serviceExamples } from './pricing.js'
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
  const a = e.target.closest('a')
  if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return
  const target =
    document.body.classList.contains('studio-home') && a.hash && a.origin === location.origin
      ? document.getElementById(a.hash.slice(1))
      : null
  setMenu(false)
  // Links from case pages and external links keep their native navigation.
  if (!target) return
  e.preventDefault()
  const hash = a.hash
  if (location.hash !== hash) history.pushState(null, '', hash)
  // Let the menu release the scroll lock first. Repeat taps on the same hash also move.
  requestAnimationFrame(() => {
    if (!nav.inert || location.hash !== hash) return
    target.setAttribute('tabindex', '-1')
    target.focus({ preventScroll: true })
    target.scrollIntoView({ block: 'start', behavior: 'instant' })
  })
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

// Track navigation only. Scrolling never repaints the page with a different theme.
function followChapters() {
  const sections = all('main > section, #contacts')
  const desktop = all('.nav a')
  const mobile = all('#mobile-menu a')
  const groups = {
    spheres: 'services',
    workspace: 'about',
    'order-section': 'contacts',
  }
  function mark(links, id) {
    for (const link of links) {
      if (link.hash === '#' + id) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    }
  }
  function activate(section) {
    const id = section.id || 'home'
    if (document.body.dataset.chapter === id) return
    document.body.dataset.chapter = id
    mark(desktop, groups[id] || id)
    mark(mobile, id)
  }
  let observer
  let height = 0
  function observe() {
    if (height === innerHeight && observer) return
    observer?.disconnect()
    height = innerHeight
    // Pixel margins also work on landscape and very tall screens.
    const line = Math.min(440, Math.round(height * 0.5))
    observer = new IntersectionObserver(
      (entries, source) => {
        if (observer !== source) return
        for (const entry of entries) if (entry.isIntersecting) activate(entry.target)
      },
      { rootMargin: `-${line}px 0px -${height - line - 1}px 0px` },
    )
    sections.forEach((section) => observer.observe(section))
  }
  observe()
  window.addEventListener('resize', observe)
  window.addEventListener('pagehide', () => {
    observer?.disconnect()
    observer = null
  })
  window.addEventListener('pageshow', observe)
}
if ($('.workbench') && 'IntersectionObserver' in window) followChapters()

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
let cancelPendingChat
let chatOpener = fab
function closeHelp(focus = false) {
  if (!helper) return
  cancelPendingChat?.()
  helper.classList.remove('on')
  helper.inert = true
  fab.setAttribute('aria-expanded', 'false')
  if (focus) chatOpener.focus({ preventScroll: true })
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
  $('.kb-h button').onclick = () => closeHelp(true)
  document.addEventListener('pointerdown', (e) => {
    if (!helper.contains(e.target) && !fab.contains(e.target)) closeHelp()
  })
  document.addEventListener('focusin', (e) => {
    if (!helper.contains(e.target) && !fab.contains(e.target)) closeHelp()
  })
}
const filters = all('.filters button')
function filterPortfolio(type, id = '') {
  for (const a of all('[data-category]'))
    a.hidden = id ? a.dataset.case !== id : type !== 'Все' && type !== a.dataset.category
  for (const item of filters) item.setAttribute('aria-pressed', String(item.textContent === type))
}
for (const btn of filters)
  btn.onclick = () => {
    $('#industry').value = ''
    filterPortfolio(btn.textContent)
  }
if (filters.length) $('#industry').onchange = (e) => filterPortfolio('Все', e.target.value)
// The same anchors remain usable without dialogs or JavaScript.
function studioDesk() {
  const shelf = $('.shelf'),
    files = all('.dossier'),
    choices = all('[data-file]')
  const small = matchMedia('(max-width:760px)')
  let position = 1
  function select(index) {
    position = Math.max(0, Math.min(index, files.length - 1))
    shelf.dataset.active = choices[position].dataset.file
    choices.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === position))
      files[i].classList.toggle('selected', i === position)
      files[i].tabIndex = small.matches && i !== position ? -1 : 0
    })
  }
  choices.forEach((btn, i) => (btn.onclick = () => select(i)))
  small.onchange = () => select(position)
  select(1)
  let origin = null
  shelf.addEventListener(
    'touchstart',
    (e) => {
      origin = e.touches.length === 1 ? e.touches[0] : null
    },
    { passive: true },
  )
  shelf.addEventListener(
    'touchend',
    (e) => {
      if (!origin || !small.matches) return
      const finger = e.changedTouches[0],
        dx = finger.clientX - origin.clientX
      if (Math.abs(dx) > 40 && Math.abs(dx) > 1.4 * Math.abs(finger.clientY - origin.clientY))
        select(position + (dx < 0 ? 1 : -1))
      origin = null
    },
    { passive: true },
  )
  shelf.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const at = files.indexOf(e.target)
      select((at + (e.key === 'ArrowRight' ? 1 : -1) + files.length) % files.length)
      files[position].focus({ preventScroll: true })
      e.preventDefault()
    }
  })
  // Tapping an exposed side brings that file to the front.
  shelf.addEventListener(
    'click',
    (e) => {
      const i = files.indexOf(e.target.closest('.dossier'))
      if (small.matches && i >= 0 && i !== position) {
        e.preventDefault()
        e.stopPropagation()
        select(i)
        files[i].focus({ preventScroll: true })
      }
    },
    true,
  )
  for (const opener of all('[data-drawer]')) {
    const drawer = $('#' + opener.dataset.drawer)
    opener.onclick = (e) => {
      if (!drawer.showModal || e.ctrlKey || e.shiftKey || e.metaKey) return
      e.preventDefault()
      drawer.showModal()
      drawer.scrollTop = 0
      drawer.querySelector('button').focus({ preventScroll: true })
    }
    drawer.onclick = (e) => {
      const link = e.target.closest('a')
      if (link) {
        drawer.close()
        if (link.hasAttribute('data-jump')) {
          e.preventDefault()
          const button = $('[aria-controls="service-' + link.dataset.jump + '"]')
          if (button.getAttribute('aria-expanded') !== 'true') button.click()
          button.focus({ preventScroll: true })
          button.scrollIntoView({ block: 'center' })
        }
      } else if (e.target.closest('.dismiss')) drawer.close()
      else if (e.target === drawer) {
        const { left, right, top, bottom } = drawer.getBoundingClientRect()
        if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom)
          drawer.close()
      }
    }
  }
  if ('IntersectionObserver' in window) {
    const visibility = new IntersectionObserver((entries) => {
      for (const entry of entries) entry.target.classList.toggle('offstage', !entry.isIntersecting)
    })
    for (const element of all('.workbench .bars, .workbench .shot__bar')) visibility.observe(element)
  }
}
if ($('.shelf')) studioDesk()
for (const button of all('[data-view]')) {
  button.onclick = () => {
    for (const choice of all('[data-view]'))
      choice.setAttribute('aria-pressed', String(choice === button))
    $('#case-art').dataset.mode = button.dataset.view
  }
}

function portfolios() {
  const viewer = $('#archive'),
    slide = $('#slide')
  const panels = all('.exhibit'),
    rows = all('[data-project]'),
    thumbs = all('[data-thumb]')
  let current = 0
  function choose(i, focus = false) {
    current = (i + panels.length) % panels.length
    panels.forEach((p, k) => {
      p.hidden = current !== k
      rows[k].setAttribute('aria-pressed', String(current === k))
      thumbs[k].setAttribute('aria-pressed', String(current === k))
    })
    const active = panels[current]
    if (viewer.open) {
      const copy = active.cloneNode(true)
      copy.removeAttribute('id')
      copy.querySelector('h3').id = 'archive-title'
      slide.replaceChildren(copy)
      $('#position').textContent = '0' + (current + 1) + ' / ' + String(panels.length).padStart(2, '0')
      viewer.scrollTop = 0
    } else if (focus && matchMedia('(max-width:760px)').matches)
      active.scrollIntoView({ block: 'start' })
  }
  rows.forEach((r, i) => {
    r.onclick = () => choose(i, true)
  })
  thumbs.forEach((r, i) => {
    r.onclick = () => choose(i)
  })
  for (const a of all('[data-archive]'))
    a.onclick = (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || !viewer.showModal) return
      e.preventDefault()
      viewer.showModal()
      choose(current)
      viewer.querySelector('.dismiss').focus({ preventScroll: true })
    }
  viewer.querySelector('.dismiss').onclick = () => viewer.close()
  viewer.onclick = (e) => {
    if (e.target === viewer) {
      const r = viewer.getBoundingClientRect()
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        viewer.close()
    }
  }
  for (const key of all('[data-shift]')) key.onclick = () => choose(current + Number(key.dataset.shift))
  viewer.onkeydown = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      choose(current + (e.key === 'ArrowRight' ? 1 : -1))
    }
  }
  let startX = 0,
    startY = 0
  slide.ontouchstart = (e) => {
    startX = e.touches[0].clientX
    startY = e.touches[0].clientY
  }
  slide.ontouchend = (e) => {
    const dx = e.changedTouches[0].clientX - startX,
      dy = e.changedTouches[0].clientY - startY
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) choose(current + (dx < 0 ? 1 : -1))
  }
  const niches = all('[data-sector]')
  niches.forEach((el, i) => {
    el.onclick = () => {
      niches.forEach((button, k) => {
        button.setAttribute('aria-pressed', String(i === k))
        $('#sector-' + k).hidden = i !== k
      })
    }
  })
}
if ($('#archive')) portfolios()
const order = $('#order'),
  calc = $('#calc')
let attachment = null
function calculator() {
  let step = 0
  const steps = all('#calc fieldset')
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
    $('#steps').value = step + 1
    $('#back').hidden = !step
    $('#next').textContent = step === 2 ? 'В заявку ↓' : 'Далее →'
    const valid = calc.checkValidity()
    const value = selection()
    $('#calc output').textContent = valid ? range(estimate(value)) : 'От 1 до 100 страниц'
    $('#composition').textContent = valid
      ? [value.type, value.pages + ' стр.', value.design + ' дизайн', ...value.features].join(' · ')
      : 'Укажите целое число страниц'
    $('#recap').textContent =
      step === 2 && valid
        ? 'Срок укажем в заявке. Если нужно успеть к определённой дате, добавьте её в пожелания.'
        : ''
    $('.bill').hidden = !valid
    $('#bill').replaceChildren()
    if (valid) {
      for (const [title, price] of priceLines(value)) {
        const key = document.createElement('dt'),
          cost = document.createElement('dd')
        key.textContent = title
        cost.textContent = Number(price).toLocaleString('ru-RU') + ' ₽'
        $('#bill').append(key, cost)
      }
    }
    if (attachment && JSON.stringify(attachment) !== JSON.stringify(value)) detach()
  }
  function move(n) {
    step += n
    render()
    steps[step].querySelector('select').focus()
  }
  calc.oninput = render
  for (const a of all('[data-count]'))
    a.onclick = () => {
      const pages = calc.elements.pages
      if (Number(a.dataset.count) > 0) pages.stepUp()
      else pages.stepDown()
      render()
    }
  function reset() {
    calc.reset()
    step = 0
    $('#preset').hidden = true
    detach()
    render()
  }
  $('#clearCalc').onclick = reset
  for (const a of all('[data-preset]'))
    a.onclick = () => {
      reset()
      calc.elements.type.value = a.dataset.preset
      calc.elements.pages.value = a.dataset.pages
      for (const input of all('[name=features]'))
        input.checked = a.dataset.features.split('|').includes(input.value)
      $('#preset').textContent = 'Подборка «' + a.dataset.name + '». Настройки можно изменить.'
      $('#preset').hidden = false
      render()
    }
  for (const a of all('[data-inquiry]'))
    a.onclick = () => {
      detach()
      order.elements.type.value = a.dataset.inquiry
    }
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
  $('#amend').onclick = () => {
    step = 0
    render()
  }
  $('#attachment button').onclick = detach
  order.elements.type.onchange = detach
  order.elements.deadline.oninput = detach
  const format = new URLSearchParams(location.search).get('format')
  const example = serviceExamples.get(format)
  if (example && location.hash === '#price') {
    reset()
    calc.elements.type.value = example.type
    calc.elements.pages.value = example.pages
  }
  if (format === 'bot' && !order.elements.type.value) order.elements.type.value = 'Telegram-бот'
  render()
}
function detach() {
  attachment = null
  $('#attachment').hidden = true
}
const localApi = document.querySelector('meta[name=kbw-api]')
// Never forward data from local previews or mirrors to the production bot.
const orderOrigin =
  localApi || location.origin !== 'https://kodbilalweb.ru'
    ? ''
    : $('meta[name=kbw-order-origin]')?.content || ''
async function request(path, data) {
  const controller = new AbortController()
  const timer = setTimeout(
    () => controller.abort(),
    orderOrigin && path === 'status' ? 85000 : path === 'chat' ? 42000 : 26000,
  )
  try {
    const r = await fetch(orderOrigin + '/api/' + path, {
      redirect: 'error',
      credentials: 'omit',
      cache: 'no-store',
      headers: data ? { 'Content-Type': 'application/json' } : { Accept: 'application/json' },
      ...(data ? { method: 'POST', body: JSON.stringify(data) } : {}),
      signal: controller.signal,
    })
    if (path === 'chat' && r.status === 429) {
      const detail = await r.json().catch(() => null)
      throw Object.assign(Error('Chat throttled'), {
        throttled: true,
        code: detail?.code,
        retryAfter: detail?.retryAfter,
      })
    }
    if (!r.ok || !r.headers.get('content-type')?.includes('application/json'))
      throw Error(
        r.status === 429
          ? 'Лимит запросов исчерпан. Попробуйте позже.'
          : r.status === 400
            ? 'Проверьте заполнение полей.'
            : 'Сервис недоступен. Попробуйте позже.',
      )
    return await r.json()
  } finally {
    clearTimeout(timer)
  }
}
const status = order && localApi ? request('status', null).catch(() => ({})) : Promise.resolve({})

// Share the in-flight GET. Only cache a positive AI signal, never a message.
let statusCheck
let aiReadyUntil = 0
function serverStatus() {
  if (!statusCheck)
    statusCheck = request('status', null)
      .then((state) => {
        aiReadyUntil = state.ai === true ? Date.now() + 60000 : 0
        return state
      })
      .finally(() => {
        statusCheck = undefined
      })
  return statusCheck
}
// Share a cold start between page load, form focus and submit. Never cache a failed
// check or replay a POST: Telegram may have delivered it even if the response was lost.
async function telegramReady() {
  const started = Date.now()
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const result = await serverStatus()
      return result.orders === true && result.telegram === true
    } catch {
      if (attempt || Date.now() - started > 5000 || !navigator.onLine) return false
      await new Promise((resolve) => setTimeout(resolve, 1500))
    }
  }
}

let checking
let readyUntil = 0
function checkTelegram() {
  if (Date.now() < readyUntil) return Promise.resolve(true)
  if (checking) return checking
  const availability = $('#availability')
  availability.textContent = 'Подключаемся к серверу. Это может занять около минуты.'
  checking = telegramReady().then((ready) => {
    checking = null
    if (ready) readyUntil = Date.now() + 300000
    availability.textContent = ready
      ? 'Заявка поступит Билалу в Telegram. Вы останетесь на сайте.'
      : 'Нет связи с сервером. При отправке проверим ещё раз. Можно скопировать заявку и отправить её в Telegram или WhatsApp.'
    return ready
  })
  return checking
}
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
    const site = fields.site.value.trim()
    let parsed
    try {
      if (site) parsed = new URL(site)
    } catch {
      parsed = null
    }
    fields.site.setCustomValidity(
      !site ||
        (parsed && ['https:', 'http:'].includes(parsed.protocol) && !parsed.username && !parsed.password)
        ? ''
        : 'Укажите ссылку с https:// без логина и пароля.',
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
    try {
      if (orderOrigin) {
        feedback.textContent = 'Проверяем подключение…'
        if (!(await checkTelegram())) {
          feedback.textContent = 'Заявка не отправлена. Данные сохранены в форме. Попробуйте ещё раз.'
          return
        }
      }
      feedback.textContent = 'Отправляем…'
      const result = await request('order', payload)
      if (result.accepted !== true || !result.id) throw Error('Нет подтверждения от сервера.')
      order.reset()
      detach()
      manual.hidden = true
      const number = /^[1-9]\d*$/.test(result.id) ? ' №' + result.id : ''
      feedback.textContent =
        orderOrigin || state.telegram
          ? 'Заявка' + number + ' отправлена Билалу. Он свяжется с вами по указанному контакту.'
          : (preview
              ? 'Тестовая заявка принята локально. В студию не отправлена. Номер — '
              : 'Заявка принята. Номер — ') + result.id
    } catch (err) {
      readyUntil = 0
      feedback.textContent =
        'Отправка не подтверждена. Данные остались в форме. ' +
        (err.name === 'AbortError'
          ? 'Время ожидания истекло.'
          : err instanceof TypeError
            ? 'Проверьте соединение с интернетом.'
            : err.message)
    } finally {
      for (const f of fields) f.disabled = false
    }
  }
  const state = await status
  const preview = state.preview === true
  if (orderOrigin) {
    submit.disabled = false
    checkTelegram()
    order.addEventListener('focusin', checkTelegram, { once: true })
    window.addEventListener('online', checkTelegram)
    return
  }
  const ready = state.orders === true
  if (preview) submit.textContent = 'Проверить отправку ↗'
  submit.disabled = !ready
  submit.hidden = !ready
  if (!ready) $('#copy').classList.remove('secondary')
  $('#availability').textContent = ready
    ? preview
      ? 'Тестовый режим. Используйте вымышленные данные. Заявка сохранится в памяти до перезапуска предпросмотра и не уйдёт в Workspace.'
      : state.telegram
        ? 'Заявка поступит Билалу в Telegram. Вы останетесь на сайте.'
        : '* Обязательные поля.'
    : 'Онлайн-приём не подключён или временно недоступен. Скопируйте заявку и отправьте её в Telegram или WhatsApp.'
}
function assistantChat() {
  const chat = $('#chat'),
    input = $('#chat textarea'),
    send = $('#chat button'),
    transfer = $('#transfer'),
    info = $('#chatStatus'),
    topics = $('#topics'),
    panel = $('.kb-q')
  const history = []
  let busy = false
  function setTopics(show) {
    topics.setAttribute('aria-expanded', String(show))
    panel.hidden = !show
  }
  topics.onclick = () => setTopics(panel.hidden)
  const log = $('.kb-ms')
  const quick = [
    ['Сколько стоит сайт?', 'Сайт — от 10 000 ₽.', 'Рассчитать стоимость', '#price'],
    [
      'Сколько занимает разработка?',
      'Срок зависит от объёма и интеграций. Укажите желаемую дату в заявке.',
      'Оставить заявку',
      '#order-section',
    ],
    [
      'Как вы работаете?',
      'Обсуждаем задачу, согласуем дизайн, собираем и тестируем сайт. После одобрения запускаем.',
      'Этапы работы',
      '#process',
    ],
    ['Когда нужно платить?', 'Макет показываем до оплаты. Порядок оплаты согласуем в договоре.'],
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

  const titles = [
    'Цена',
    'Сроки',
    'Этапы',
    'Оплата',
    'Домен',
    'Договор',
    'Отрасли',
    'Работы',
    'Контакты',
  ]
  quick.forEach(([question, answer, label, href], i) => {
    const btn = document.createElement('button')
    btn.textContent = titles[i]
    btn.title = question
    panel.append(btn)
    btn.onclick = () => {
      setTopics(false)
      topics.focus({ preventScroll: true })
      bubble('me', question)
      const reply = bubble('bot', answer)
      if (href) {
        const link = document.createElement('a')
        link.href = href
        link.textContent = label
        link.onclick = () => closeHelp()
        reply.append(document.createElement('br'), link)
      }
      log.scrollTop = log.scrollHeight
    }
  })
  function fit() {
    const viewport = window.visualViewport
    if (!viewport || helper.inert) return
    helper.classList.toggle('keyboard', window.innerHeight - viewport.height > 100)
    helper.style.setProperty('--chat-height', viewport.height + 'px')
    helper.style.setProperty(
      '--chat-lift',
      Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop) + 'px',
    )
  }
  window.visualViewport?.addEventListener('resize', fit)
  window.visualViewport?.addEventListener('scroll', fit)
  let until = 0,
    repeated = '',
    timer
  function cooldown() {
    clearTimeout(timer)
    const seconds = Math.ceil((until - Date.now()) / 1000)
    if (seconds <= 0) {
      until = 0
      repeated = ''
      info.textContent = ''
    } else {
      const clock = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
      info.textContent = repeated
        ? 'Повтор через ' + clock + '. Другой вопрос можно задать сейчас.'
        : 'Пауза между запросами. Можно написать через ' + clock + '.'
      timer = setTimeout(cooldown, 1000)
    }
    sync()
  }
  function sync() {
    const blocked = until > Date.now() && (!repeated || input.value.trim() === repeated)
    send.disabled = busy || blocked || !input.value.trim()
    input.style.height = 'auto'
    input.style.height = Math.min(92, input.scrollHeight + 2) + 'px'
  }
  for (const btn of [fab, ...all('[data-chat]')])
    btn.onclick = () => {
      if (!helper.inert) return closeHelp(true)
      chatOpener = btn
      helper.inert = false
      helper.classList.add('on')
      fab.setAttribute('aria-expanded', 'true')
      fit()
      $('.kb-h button').focus({ preventScroll: true })
      if (busy || until > Date.now()) return
      sync()
      if (orderOrigin && Date.now() >= aiReadyUntil) serverStatus().catch(() => {})
    }
  async function waitForServer() {
    if (!orderOrigin) return (await status).ai === true
    if (Date.now() < aiReadyUntil) return true
    const cancel = document.createElement('button')
    cancel.type = 'button'
    cancel.textContent = 'Отменить'
    cancel.className = 'kb-cancel'
    const cancelled = new Promise((resolve) => {
      cancelPendingChat = () => resolve(null)
      cancel.onclick = cancelPendingChat
    })
    const hint = setTimeout(() => {
      info.replaceChildren('Сервер запускается… ', cancel)
    }, 600)
    try {
      return await Promise.race([serverStatus().then((state) => state.ai === true), cancelled])
    } finally {
      clearTimeout(hint)
      cancelPendingChat = undefined
      info.replaceChildren()
    }
  }
  input.onfocus = () => {
    setTopics(false)
    log.scrollTop = log.scrollHeight
  }
  input.oninput = () => {
    sync()
    log.scrollTop = log.scrollHeight
  }
  input.onkeydown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer:fine)').matches) {
      e.preventDefault()
      if (!send.disabled) chat.requestSubmit()
    }
  }
  chat.onsubmit = async (e) => {
    e.preventDefault()
    const prompt = input.value.trim()
    if (!prompt || send.disabled) return
    setTopics(false)
    clearTimeout(timer)
    until = 0
    repeated = ''
    busy = true
    topics.disabled = true
    input.readOnly = true
    input.blur()
    info.textContent = ''
    transfer.hidden = true
    const sent = bubble('me', prompt)
    input.value = ''
    sync()
    const reply = bubble('bot', '')
    const dots = document.createElement('span')
    dots.className = 'kb-dots'
    dots.setAttribute('aria-label', 'Готовлю ответ')
    for (let i = 0; i < 3; i++) dots.append(document.createElement('i'))
    reply.append(dots)
    log.scrollTop = log.scrollHeight
    const message = { role: 'user', content: prompt }
    let connected
    try {
      connected = await waitForServer()
      if (!connected) throw Error('Chat unavailable')
      const result = await request('chat', { messages: [...history.slice(-8), message] })
      if (!result.answer) throw Error()
      history.push(message, { role: 'assistant', content: result.answer })
      reply.textContent = result.answer
      transfer.hidden = false
    } catch (err) {
      sent.remove()
      reply.remove()
      input.value = prompt
      transfer.hidden = history.length === 0
      if (connected === null) info.textContent = ''
      else if (!connected) info.textContent = 'Нет связи с ИИ. Вопрос сохранён.'
      else if (
        err.throttled &&
        ['frequency', 'duplicate'].includes(err.code) &&
        Number.isInteger(err.retryAfter) &&
        err.retryAfter > 0 &&
        err.retryAfter <= 600
      ) {
        until = Date.now() + 1000 * err.retryAfter
        repeated = err.code === 'duplicate' ? prompt : ''
        cooldown()
      } else if (err.throttled) {
        info.textContent =
          err.code === 'daily'
            ? 'На сегодня лимит ИИ исчерпан. Обновится в 00:00 мск.'
            : 'ИИ временно перегружен. Попробуйте позже.'
      } else {
        aiReadyUntil = 0
        info.textContent = 'Не удалось ответить. Вопрос сохранён.'
      }
    } finally {
      busy = false
      topics.disabled = false
      input.readOnly = false
      sync()
      if (reply.isConnected)
        log.scrollTop += reply.getBoundingClientRect().top - log.getBoundingClientRect().top - 10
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
    transfer.hidden = true
    closeHelp()
    task.focus()
  }
}
if (order) {
  calculator()
  orders()
  assistantChat()
}

const studioClock = $('time[data-zone]')
if (studioClock) {
  const format = new Intl.DateTimeFormat('ru-RU', {
    timeZone: studioClock.dataset.zone,
    hour: '2-digit',
    minute: '2-digit',
  })
  let timer
  function tick() {
    clearTimeout(timer)
    if (document.hidden) return
    const now = new Date()
    studioClock.dateTime = now.toISOString()
    studioClock.textContent = format.format(now)
    studioClock.hidden = false
    timer = setTimeout(tick, 60000 - (Date.now() % 60000))
  }
  document.addEventListener('visibilitychange', tick)
  window.addEventListener('pageshow', tick)
  window.addEventListener('pagehide', () => clearTimeout(timer))
  tick()
}
