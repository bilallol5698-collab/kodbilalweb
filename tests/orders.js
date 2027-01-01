import assert from 'node:assert/strict'

// Production hostname, local files and simulated responses only. No Telegram traffic.
export async function testOrderRecovery(browser) {
  const site = 'https://kodbilalweb.ru'
  const context = await browser.newContext({
    viewport: { width: 384, height: 660 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  let checks = 0
  let posts = 0
  let connected = false
  try {
    await context.route('**/*', (route) => {
      const req = route.request()
      const url = new URL(req.url())
      if (url.origin === site && req.method() === 'GET')
        return route.fulfill({ path: 'dist' + (url.pathname === '/' ? '/index.html' : url.pathname) })
      if (url.origin !== 'https://kodbilalweb-orders.onrender.com') return route.abort()
      const headers = { 'Access-Control-Allow-Origin': site }
      if (url.pathname === '/api/status') {
        checks++
        if (checks === 1) return route.abort()
        if (checks === 2) return route.fulfill({ headers, contentType: 'text/html', body: 'Starting' })
        return route.fulfill({ headers, json: { orders: true, telegram: connected, ai: connected } })
      }
      if (url.pathname === '/api/chat' && req.method() === 'POST') {
        const turns = req.postDataJSON().messages
        if (turns.at(-1).content === 'Повтор')
          return route.fulfill({ headers, status: 429, json: { code: 'duplicate', retryAfter: 20 } })
        if (turns.at(-1).content === 'Пауза')
          return route.fulfill({ headers, status: 429, json: { code: 'frequency', retryAfter: 1 } })
        if (turns.length === 3) {
          assert.equal(turns[1].content, 'Тестовое описание каталога')
          assert.equal(turns[2].content, 'Что')
          return route.fulfill({ headers, status: 502, json: { error: 'test' } })
        }
        assert.deepEqual(req.postDataJSON(), { messages: [{ role: 'user', content: 'Нужен каталог' }] })
        return route.fulfill({ headers, json: { answer: 'Тестовое описание каталога' } })
      }
      if (url.pathname === '/api/order' && req.method() === 'POST') {
        posts++
        if (posts === 1) return route.abort()
        return route.fulfill({ headers, json: { accepted: true, id: '1' } })
      }
      return route.abort()
    })
    const page = await context.newPage()
    page.setDefaultTimeout(7500)
    await page.goto(site)
    await page.click('[data-choice=no]')
    const submit = page.locator('#order [type=submit]')
    await page.waitForSelector('#availability:text("Нет связи")')
    assert.equal(checks, 2)
    assert.ok(await submit.isVisible())
    await page.fill('#order [name=name]', 'Тест')
    await page.fill('#order [name=contact]', 'test@example.com')
    await page.selectOption('#order [name=type]', { index: 1 })
    await page.fill('#order [name=task]', 'Проверка соединения')
    await page.check('#order [name=consent]')
    await submit.tap()
    await page.waitForSelector('#feedback:text("не отправлена")')
    assert.equal(posts, 0)
    assert.equal(await page.inputValue('#order [name=task]'), 'Проверка соединения')
    connected = true
    await page.evaluate(() => window.dispatchEvent(new Event('online')))
    await page.waitForSelector('#availability:text("Билалу")')
    await submit.tap()
    await page.waitForSelector('#feedback:text("не подтверждена")')
    assert.equal(posts, 1)
    assert.equal(await page.inputValue('#order [name=task]'), 'Проверка соединения')
    assert.ok(await page.isVisible('#copy'))
    await submit.tap()
    await page.waitForSelector('#feedback:text("Заявка №1 отправлена Билалу")')
    assert.equal(posts, 2)
    assert.equal(await page.inputValue('#order [name=task]'), '')
    await page.tap('#order-section [data-chat]')
    await page.fill('#chat textarea', 'Нужен каталог')
    await page.tap('#chat button')
    await page.waitForSelector('#transfer:visible')
    await page.fill('#chat textarea', 'Что')
    await page.tap('#chat button')
    await page.waitForSelector('#chatStatus:text("Вопрос сохранён")')
    assert.equal(await page.inputValue('#chat textarea'), 'Что')
    await page.fill('#chat textarea', 'Повтор')
    await page.tap('#chat button')
    await page.waitForSelector('#chatStatus:text("Повтор через")')
    assert.ok(await page.isDisabled('#chat button'))
    await page.fill('#chat textarea', 'Пауза')
    await page.tap('#chat button')
    await page.waitForSelector('#chatStatus:text("Можно написать через")')
    await page.waitForSelector('#chat button:enabled')
    assert.equal(await page.inputValue('#chat textarea'), 'Пауза')
    await page.tap('#transfer')
    assert.equal(await page.inputValue('#order [name=task]'), 'Тестовое описание каталога')
    assert.equal(posts, 2)
    // Hold the initial status response as on a sleeping free server.
    /** @type {() => void} */
    let release = () => {
      throw Error('Status gate missing')
    }
    const hold = new Promise((resolve) => {
      release = () => resolve(true)
    })
    let requests = 0
    await page.route('**/api/status', async (route) => {
      requests++
      await hold
      await route.fulfill({
        headers: { 'Access-Control-Allow-Origin': site },
        json: { orders: true, telegram: true, ai: true },
      })
    })
    await page.goto(site + '?cold=1', { waitUntil: 'domcontentloaded' })
    await page.tap('.kb-fab')
    await page.fill('#chat textarea', 'Нужен каталог')
    await page.tap('#chat button')
    await page.tap('.kb-cancel')
    await page.waitForSelector('#chat button:enabled')
    assert.equal(await page.inputValue('#chat textarea'), 'Нужен каталог')
    await page.tap('#chat button')
    await page.waitForSelector('.kb-cancel')
    release()
    await page.waitForSelector('#transfer:visible')
    assert.equal(requests, 1)
    assert.equal(posts, 2)
  } finally {
    await context.close()
  }
}
