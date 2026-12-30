// The counter is scoped to the production homepage. Old kbw_cookie choices
// predate the Webvisor disclosure and are deliberately not reused.
;(() => {
  if (location.origin !== 'https://kodbilalweb.ru' || document.querySelector('meta[name=kbw-api]'))
    return
  const panel = document.getElementById('analytics-choice')
  const home = document.body.classList.contains('studio-home')
  const key = 'kbw.metrika.v1'
  const id = 114915410
  const script = document.createElement('script')
  let loaded = false
  let active = false
  let allowed = false
  let settings
  let choice = read()
  const api = /** @type {any} */ (window)
  function read() {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  }
  function start() {
    if (document.readyState === 'loading' || !allowed || active || !home || typeof api.ym !== 'function')
      return
    for (const field of document.querySelectorAll('input, textarea, select')) {
      field.classList.add('ym-disable-keys')
    }
    active = true
    api.ym(id, 'init', {
      webvisor: true,
      clickmap: true,
      trackLinks: true,
      accurateTrackBounce: true,
      url: location.origin + location.pathname,
    })
  }
  function stop() {
    if (active) {
      active = false
      api.ym(id, 'destruct')
    }
    // Clear first-party identifiers without touching preferences or form state.
    try {
      for (const cookie of document.cookie.split(';')) {
        const name = cookie.trim().split('=')[0]
        if (!name.startsWith('_ym_')) continue
        document.cookie = name + '=; Max-Age=0; Path=/; Secure'
        document.cookie = name + '=; Max-Age=0; Path=/; Domain=kodbilalweb.ru; Secure'
      }
      for (const name of Object.keys(localStorage)) {
        if (name.startsWith('_ym')) localStorage.removeItem(name)
      }
    } catch {
      // Storage can be disabled by the browser.
    }
  }
  function apply(value) {
    choice = value
    allowed = value === 'yes'
    panel.hidden = !home || allowed || value === 'no'
    if (settings) {
      settings.textContent = allowed ? 'Аналитика включена · Изменить' : 'Настроить cookie'
      settings.setAttribute('aria-expanded', String(!panel.hidden))
    }
    if (!allowed) {
      if (active || value === 'no') stop()
      return
    }
    if (!home) return
    if (loaded) start()
    else if (!script.isConnected) {
      // The official tag expects the ym queue to exist before it executes.
      api.ym = function () {
        ;(api.ym.a ||= []).push(arguments)
      }
      api.ym.l = Date.now()
      script.async = true
      script.referrerPolicy = 'origin'
      script.src = 'https://mc.yandex.ru/metrika/tag.js?id=' + id
      script.onload = () => {
        loaded = true
        start()
      }
      script.onerror = () => script.remove()
      document.head.append(script)
    }
  }
  for (const button of panel.querySelectorAll('button')) {
    button.onclick = () => {
      const value = button.dataset.choice
      try {
        localStorage.setItem(key, value)
      } catch {
        // Apply the choice for the current page only.
      }
      const editing = settings?.parentElement.contains(panel)
      apply(value)
      if (editing) settings.focus()
    }
  }
  document.addEventListener('DOMContentLoaded', () => {
    settings = document.getElementById('analytics-settings')
    settings.hidden = false
    settings.onclick = () => {
      settings.after(panel)
      panel.hidden = false
      settings.setAttribute('aria-expanded', 'true')
      panel.querySelector('button').focus()
    }
    apply(choice)
  })
  window.addEventListener('storage', (e) => {
    if (e.key === key || e.key === null) apply(read())
  })
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) apply(read())
  })
  panel.hidden = !home || ['yes', 'no'].includes(choice)
})()
