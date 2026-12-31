import assert from 'node:assert/strict'

// Closing the menu and updating the hash alone do not prove the user reached the section.
export async function testMobileMenu(browser, origin) {
  const page = await browser.newPage({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 384, height: 690 },
    reducedMotion: 'reduce',
  })
  page.setDefaultTimeout(5000)
  async function checkPosition(id) {
    await page.waitForFunction((id) => {
      const target = document.getElementById(id)
      if (!target || location.hash !== '#' + id || document.body.classList.contains('menu-open'))
        return false
      const rect = target.getBoundingClientRect()
      const top = document.getElementById('header').getBoundingClientRect().bottom
      const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 1
      return Math.abs(rect.top - top) <= 2 || (atEnd && rect.top > top && rect.top < innerHeight)
    }, id)
  }
  async function choose(id) {
    await page.tap('#burger')
    await page.tap('#mobile-menu a[href="/#' + id + '"]')
    await checkPosition(id)
  }
  try {
    await page.goto(origin + '/?from=menu')
    await page.evaluate(() => document.fonts.ready)
    const links = await page
      .locator('#mobile-menu a[href^="/#"]')
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href').slice(2)))
    assert.equal(links.length, 11)
    for (const id of links.reverse()) {
      await choose(id)
      assert.equal(await page.evaluate(() => document.activeElement.id), id)
      assert.equal(new URL(page.url()).search, '?from=menu')
    }
    const length = await page.evaluate(() => history.length)
    await page.evaluate(() => scrollTo(0, 0))
    await choose(links.at(-1))
    assert.equal(await page.evaluate(() => history.length), length)
    await page.locator('#burger').press('Enter')
    await page.locator('#mobile-menu a[href="/#reviews"]').press('Enter')
    await checkPosition('reviews')
    await page.goto(origin + '/lash.html')
    await choose('services')
    assert.equal(new URL(page.url()).pathname, '/')
    console.log('OK: mobile menu destinations, repeat taps, keyboard and case page')
  } finally {
    await page.close()
  }
}
