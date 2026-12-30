const section = document.getElementById('reviews')
const local = document.querySelector('meta[name=kbw-api]')
const remote =
  !local && location.origin === 'https://kodbilalweb.ru'
    ? document.querySelector('meta[name=kbw-order-origin]')?.getAttribute('content')
    : ''
const api = (remote || '') + '/api/'
const el = (selector) => section.querySelector(selector)
const dialog = el('#review-dialog')
const form = el('#review-form')
const message = el('#review-message')
const network = el('#review-network')
const paper = el('#review-print')
const pages = el('.review-pages')
let items = []
let index = 0

function part(tag, text) {
  const node = document.createElement(tag)
  node.textContent = text
  return node
}
function show() {
  const review = items[index]
  pages.hidden = items.length < 2
  if (!review) {
    paper.replaceChildren(
      part('h3', 'Работали с нами?'),
      part('p', 'Здесь пока нет отзывов. Расскажите, что получилось и что нам стоит улучшить.'),
    )
    return
  }
  const stars = part('span', '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating))
  stars.setAttribute('role', 'img')
  stars.setAttribute('aria-label', review.rating + ' из 5')
  const by = part('footer', '')
  const date = new Date(review.published_at).toLocaleDateString('ru-RU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'Europe/Moscow',
  })
  by.append(part('strong', review.author), part('time', date))
  paper.replaceChildren(stars, part('blockquote', review.body), by)
  pages.querySelector('span').textContent = index + 1 + ' / ' + items.length
}
pages.querySelectorAll('button').forEach((button, i) => {
  button.onclick = () => {
    if (!items.length) return
    index = (index + (i ? 1 : -1) + items.length) % items.length
    show()
  }
})
let stream
let retry
let active = false
let revision = 0
let loaded = false
async function refresh() {
  const rev = ++revision
  try {
    const res = await fetch(api + 'reviews', {
      credentials: 'omit',
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(20000),
    })
    if (!res.ok) throw Error()
    const result = await res.json()
    if (!active || rev !== revision) return
    if (!Array.isArray(result.items)) throw Error()
    network.textContent = ''
    if (!loaded || JSON.stringify(items) !== JSON.stringify(result.items)) {
      items = result.items
      index = 0
      // A late review response can shift a section already reached from the mobile menu.
      const target = document.activeElement
      const aligned =
        target?.id &&
        location.hash === '#' + target.id &&
        Boolean(section.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING) &&
        Math.abs(
          target.getBoundingClientRect().top -
            document.getElementById('header').getBoundingClientRect().bottom,
        ) <= 2
      show()
      if (aligned) target.scrollIntoView({ block: 'start', behavior: 'instant' })
      loaded = true
    }
  } catch {
    if (!active || rev !== revision) return
    network.textContent = 'Не удалось обновить отзывы. Повторяем подключение…'
    schedule()
  }
}
function schedule() {
  clearTimeout(retry)
  if (active)
    retry = setTimeout(() => {
      if (!stream) connect()
      else refresh()
    }, 15000)
}
function connect() {
  active = true
  if ('EventSource' in window) {
    const source = new EventSource(api + 'review-stream')
    stream = source
    // A buffering proxy can delay the first event even with an open connection.
    clearTimeout(retry)
    retry = setTimeout(refresh, 4000)
    source.onmessage = () => {
      if (source !== stream) return
      clearTimeout(retry)
      refresh()
    }
    source.onerror = () => {
      if (source !== stream) return
      source.close()
      stream = null
      refresh()
      clearTimeout(retry)
      retry = setTimeout(() => {
        if (active) connect()
      }, 15000)
    }
  } else {
    refresh()
    schedule()
  }
}
function disconnect() {
  active = false
  revision++
  clearTimeout(retry)
  stream?.close()
  stream = null
}
let nearby = false
function update() {
  if (nearby && !document.hidden) {
    if (!active) connect()
  } else disconnect()
}
async function init() {
  if (!remote && !(local && (await fetch(api + 'status').then((response) => response.json())).reviews)) {
    network.textContent = 'Публикация отзывов доступна на основном сайте.'
    el('#write-review').hidden = true
    return
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      ([entry]) => {
        nearby = entry.isIntersecting
        update()
      },
      { rootMargin: '500px 0px' },
    )
    observer.observe(section)
  } else {
    nearby = true
    update()
  }
  document.addEventListener('visibilitychange', update)
  window.addEventListener('pagehide', disconnect)
  window.addEventListener('pageshow', update)
}
init().catch(() => {
  network.textContent = 'Не удалось подключиться к отзывам.'
})

const stars = el('.review-stars')
for (let n = 1; n <= 5; n++) {
  const label = part('label', '')
  const radio = document.createElement('input')
  radio.type = 'radio'
  radio.required = true
  radio.name = 'rating'
  radio.value = String(n)
  radio.setAttribute('aria-label', n + ' из 5')
  const star = part('span', '★')
  star.setAttribute('aria-hidden', 'true')
  label.append(radio, star)
  stars.append(label)
}
el('#write-review').onclick = () => {
  if (form.hidden) {
    form.hidden = false
    message.textContent = ''
  }
  dialog.showModal()
  dialog.scrollTop = 0
}
el('.review-dismiss').onclick = () => dialog.close()
let busy = false
form.onsubmit = async (e) => {
  e.preventDefault()
  if (busy) return
  const fields = form.elements
  const data = {
    author: fields.author.value.trim(),
    rating: Number(fields.rating.value),
    body: fields.reviewBody.value.trim(),
    fax: fields.reviewFax.value,
    consent: fields.reviewConsent.checked,
  }
  if (
    data.author.length < 2 ||
    data.body.length < 15 ||
    /https?:|www\.|t\.me\/|@/i.test(data.author + ' ' + data.body)
  ) {
    message.textContent =
      'Проверьте имя и текст. Нужно хотя бы 15 символов в отзыве, без ссылок и адресов.'
    message.scrollIntoView({ block: 'nearest' })
    return
  }
  busy = true
  for (const field of fields) field.disabled = true
  message.textContent = 'Отправляем отзыв…'
  try {
    const response = await fetch(api + 'reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(35000),
      credentials: 'omit',
      redirect: 'error',
    })
    if (response.status === 409) message.textContent = 'Такой отзыв уже получен.'
    else if (response.status === 429)
      message.textContent = 'Слишком много попыток. Попробуйте через 10 минут.'
    else if (response.status === 400) message.textContent = 'Проверьте имя, оценку и текст отзыва.'
    else if (response.ok && (await response.json()).pending === true) {
      form.reset()
      form.hidden = true
      message.textContent = 'Спасибо! Отзыв отправлен на проверку. После одобрения он появится на сайте.'
      el('.review-dismiss').focus()
    } else throw Error()
  } catch {
    message.textContent = 'Не удалось подтвердить отправку. Текст остался в форме. Попробуйте ещё раз.'
  } finally {
    busy = false
    for (const field of fields) field.disabled = false
    if (dialog.open) message.scrollIntoView({ block: 'nearest' })
  }
}
