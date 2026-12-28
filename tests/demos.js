import assert from 'node:assert/strict'
/** @param {import("playwright").Page} p */
export async function testDemos(p, origin) {
  const visit = async (id) => {
    await p.goto(origin + '/demo-' + id + '.html')
    await p.waitForSelector('#items > *')
  }
  const click = (key) =>
    p
      .locator('[data-action="' + key + '"]')
      .first()
      .click()
  const summary = async (re) => {
    await p.click('dialog .primary')
    assert.match(await p.innerText('#summary'), re)
    await click('done')
  }
  const count = async (n) => assert.equal(await p.locator('#items> *').count(), n)
  let posts = 0
  const record = (r) => {
    if (r.method() === 'POST') posts++
  }
  p.on('request', record)
  for (const width of [360, 1440]) {
    await p.setViewportSize({ width, height: 880 })
    await visit('sera')
    await click('next')
    assert.match(await p.innerText('figcaption'), /Буррата/)
    await p.click('[data-tab="2"]')
    await count(2)
    await click('table')
    await p.selectOption('[name=guests]', '4')
    await summary(/Гостей — 4/)
    await visit('legche')
    await p.click('[data-doctor="1"]')
    assert.match(await p.innerText('#chosen'), /Михаил/)
    await p.selectOption('[name=day]', { index: 2 })
    await summary(/Михаил/)
    await p.click('[data-service="1"]')
    assert.match(await p.innerText('#chosen'), /Анна/)
    await p.keyboard.press('Escape')
    await visit('smena')
    await p.click('[data-like="0"]')
    await click('saved')
    await p.click('dialog [data-buy="0"]')
    await p.selectOption('[name=size]', 'L')
    await p.click('[data-add]')
    await p.click('[data-plus]')
    assert.match(await p.innerText('#panel'), /25\s600/)
    await p.click('[data-minus]')
    await click('checkout')
    await p.selectOption('[name=delivery]', { index: 1 })
    await summary(/13\s250/)
    await visit('bereg')
    await p.selectOption('#rooms', '2')
    await count(2)
    await p.click('[data-pick="3"]')
    await p.click('[data-pick="4"]')
    await click('compare')
    assert.equal(await p.locator('dialog .plan').count(), 2)
    await p.click('[data-loan="3"]')
    assert.match(await p.inputValue('#flat'), /Дальний мыс/)
    await p.fill('#rate', '0')
    assert.match(await p.innerText('#payment'), /83\s750/)
    await p.fill('#years', '0')
    assert.match(await p.innerText('#payment'), /Проверьте/)
    await visit('atlas')
    await click('next')
    assert.match(await p.innerText('#house'), /Белый мыс/)
    await click('explode')
    assert.equal(await p.getAttribute('[data-action=explode]', 'aria-pressed'), 'true')
    const scene = p.locator('#scene')
    const before = await scene.screenshot()
    await scene.press('ArrowRight')
    await p.waitForTimeout(100)
    assert.ok(!before.equals(await scene.screenshot()))
    await click('prev')
    await p.click('[data-house="2"]')
    assert.match(await p.innerText('#house'), /Тихий двор/)
  }
  p.off('request', record)
  assert.equal(posts, 0)
  console.log('OK: 5 demos at 360 and 1440, no POST requests')
}
