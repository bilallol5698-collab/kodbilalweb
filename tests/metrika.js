import assert from 'node:assert/strict'

// Use the real page origin with all requests fulfilled locally. Never count test visits.
export async function testMetrika(browser) {
  const site = 'https://kodbilalweb.ru'
  const context = await browser.newContext({
    viewport: { width: 320, height: 710 },
    reducedMotion: 'reduce',
  })
  try {
    let loads = 0
    const calls = []
    await context.exposeFunction('recordMetric', (...args) => calls.push(args))
    await context.route('**/*', (route) => {
      const url = new URL(route.request().url())
      if (url.href === 'https://mc.yandex.ru/metrika/tag.js?id=114915410') {
        loads++
        return route.fulfill({ contentType: 'text/javascript', body: 'window.ym = window.recordMetric' })
      }
      if (url.origin === site)
        return route.fulfill({ path: 'dist' + (url.pathname === '/' ? '/index.html' : url.pathname) })
      return route.abort()
    })
    const page = await context.newPage()
    page.setDefaultTimeout(7500)
    await page.goto(site)
    assert.equal(loads, 0)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)
    await page.click('[data-choice=no]')
    await page.reload()
    assert.equal(await page.isHidden('#analytics-choice'), true)
    assert.equal(loads, 0)
    await page.click('#analytics-settings')
    await page.click('[data-choice=yes]')
    await page.waitForFunction(() => typeof window['ym'] === 'function')
    await page.waitForLoadState('networkidle')
    assert.equal(loads, 1)
    assert.equal(calls.length, 1)
    assert.equal(calls[0][0], 114915410)
    assert.equal(calls[0][1], 'init')
    assert.equal(calls[0][2].webvisor, true)
    assert.equal(
      await page.locator('input:not(.ym-disable-keys),textarea:not(.ym-disable-keys)').count(),
      0,
    )
    await page.reload({ waitUntil: 'networkidle' })
    assert.equal(loads, 2)
    const privacy = await context.newPage()
    await privacy.goto(site + '/privacy.html#cookies')
    await privacy.click('#analytics-settings')
    await privacy.click('[data-choice=no]')
    await page.waitForFunction(() =>
      document.querySelector('#analytics-settings').textContent.includes('Настроить'),
    )
    assert.deepEqual(
      calls.map((c) => c[1]),
      ['init', 'init', 'destruct'],
    )
    await page.reload()
    assert.equal(loads, 2)
  } finally {
    await context.close()
  }
}
