import { testMobileMenu } from './mobile-menu.js'
import { testOrderRecovery } from './orders.js'
import { testMetrika } from './metrika.js'
import { testDemos } from './demos.js'
import { chromium } from 'playwright'
import { DatabaseSync } from 'node:sqlite'
import { once } from 'node:events'
import { createApp } from '../server.js'
import { mkdirSync, readdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const env = {
  APP_ORIGIN: '',
  WORKSPACE_URL: 'https://workspace.kodbilalweb.ru/incoming',
  WORKSPACE_TOKEN: 'test',
  YANDEX_CLOUD_API_KEY: 'test',
  ORDER_COUNTER_PROJECT: 'a'.repeat(20),
  ORDER_COUNTER_SECRET: 'test',
  ORDER_COUNTER_PUBLISHABLE_KEY: 'test',
  AI_INPUT_RUB_PER_1K: '0.1',
  AI_OUTPUT_RUB_PER_1K: '0.5',
  AI_DAILY_REQUESTS: '2',
}
let received = { lead: { estimate: { pages: 0, features: [] } } }
const server = createApp(env, new DatabaseSync(':memory:'), async (url, opts) => {
  if (String(url).endsWith('/kbw_chat_meter')) return Response.json(true)
  if (String(url).startsWith('https://ai.api.cloud.yandex.net/'))
    return Response.json({
      status: 'completed',
      usage: { input_tokens: 100, output_tokens: 20 },
      output: [
        {
          type: 'message',
          content: [
            { type: 'output_text', text: JSON.stringify({ text: '<strong>Тестовое задание</strong>' }) },
          ],
        },
      ],
    })
  received = JSON.parse(String(opts.body))
  return Response.json({ accepted: true, id: received.id })
})
server.listen(0, '127.0.0.1')
await once(server, 'listening')
const addr = server.address()
if (typeof addr === 'string') throw Error()
env.APP_ORIGIN = 'http://127.0.0.1:' + addr.port
const b = await chromium.launch({ executablePath: process.env.CHROMIUM })
try {
  const p = await b.newPage({ reducedMotion: 'reduce' })
  p.setDefaultTimeout(5000)
  const errors = []
  p.on('pageerror', (err) => errors.push(err.message))
  p.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  const files = readdirSync('dist').filter((f) => f.endsWith('.html'))
  const demos = ['atlas', 'bereg', 'legche', 'sera', 'smena']
  const expected = [
    'index',
    '404',
    'portfolio',
    'privacy',
    'pressure',
    'sites',
    'telegram-bots',
    'lash',
    'workspace',
    ...demos,
    ...demos.map((name) => 'demo-' + name),
  ]
  assert.deepEqual(files.sort(), expected.map((id) => id + '.html').sort())
  const targets = new Set(),
    ids = new Set()
  mkdirSync('.local/screens', { recursive: true })
  const shot = async (label) => {
    await p.waitForTimeout(100)
    await p.screenshot({ path: '.local/screens/' + label + '.jpg', quality: 90 })
  }
  for (const file of files) {
    await p.goto(env.APP_ORIGIN + '/' + file)
    await p.evaluate(() => document.fonts.ready)
    const links = await p.evaluate(() => ({
      ids: Array.from(document.querySelectorAll('[id]'), (e) => e.id),
      links: Array.from(document.links, (a) => a.href),
    }))
    const base = '/' + file
    ids.add(base)
    for (const id of links.ids) ids.add(base + '#' + id)
    for (const href of links.links)
      if (href.startsWith(locationOrigin()))
        targets.add(
          href
            .slice(locationOrigin().length)
            .replace(/\?format=[a-z]+/, '')
            .replace(/^\/(?=#|$)/, '/index.html'),
        )
    for (const width of [320, 360, 375, 390, 430, 768, 1024, 1440, 1920]) {
      await p.setViewportSize({ width, height: width <= 430 ? 844 : 960 })
      await p.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      )
      const overflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      assert.equal(overflow, 0, file + ' at ' + width)
      if (
        [390, 1440].includes(width) &&
        ['index.html', 'portfolio.html', 'atlas.html', 'sites.html', 'telegram-bots.html'].includes(file)
      )
        await shot(file + '-' + width)
    }
  }
  function locationOrigin() {
    return env.APP_ORIGIN
  }
  assert.match(await (await p.request.get(env.APP_ORIGIN + '/obsidian/')).text(), /OBSIDIAN DETAILING/)
  ids.add('/obsidian/')
  for (const target of targets) assert.ok(ids.has(target), 'missing ' + target)
  console.log(files.length + ' pages × 9 widths; ' + targets.size + ' link targets')
  await p.goto(env.APP_ORIGIN + '/sites.html')
  await p.click('a[href*="format=company"]')
  await p.waitForSelector('#calc')
  assert.equal(await p.inputValue('#calc [name=type]'), 'Корпоративный сайт')
  assert.equal(await p.inputValue('#calc [name=pages]'), '5')
  await p.goto(env.APP_ORIGIN + '/telegram-bots.html')
  await p.locator('a[href*="format=bot"]').first().click()
  assert.equal(await p.inputValue('#order [name=type]'), 'Telegram-бот')
  await p.setViewportSize({ width: 360, height: 800 })
  await p.goto(env.APP_ORIGIN + '/')
  assert.equal(
    await p
      .locator('.bars i')
      .first()
      .evaluate((e) => getComputedStyle(e).animationName),
    'none',
  )
  // The navigation marker follows the section. Surface and browser colours stay stable.
  const surfaces = () =>
    p.evaluate(() => ({
      theme: document.querySelector('meta[name=theme-color]').getAttribute('content'),
      paper: getComputedStyle(document.body).backgroundColor,
      menu: getComputedStyle(document.getElementById('mobile-menu')).backgroundColor,
      ink: getComputedStyle(document.getElementById('header')).color,
    }))
  const paper = await surfaces()
  for (const id of [
    'works',
    'services',
    'spheres',
    'price',
    'process',
    'about',
    'workspace',
    'faq',
    'order-section',
    'process',
    'services',
  ]) {
    await p.locator('#' + id).evaluate((section) => section.scrollIntoView())
    await p.waitForSelector('body[data-chapter="' + id + '"]')
    assert.deepEqual(await surfaces(), paper)
    assert.equal(
      await p.locator('header').evaluate((el) => getComputedStyle(el).backgroundColor),
      paper.paper,
    )
  }
  assert.equal(await p.locator('main').evaluate((el) => getComputedStyle(el).transitionDuration), '0s')
  await p.evaluate(() => window.scrollTo(0, 0))
  await p.waitForSelector('body[data-chapter="home"]')
  assert.deepEqual(await surfaces(), paper)
  await p.click('[data-file="offers"]')
  await p.click('.offers')
  assert.ok(await p.isVisible('#capabilities'))
  await p.click('#capabilities [data-jump="3"]')
  assert.ok(await p.isVisible('#service-3 [data-inquiry]'))
  await p.click('[data-file="team"]')
  await p.click('.dossier.team')
  assert.ok(await p.isVisible('#people'))
  await p.click('#people a[href="#workspace"]')
  assert.equal(new URL(p.url()).hash, '#workspace')
  await p.click('[data-file="work"]')
  await p.click('.folder')
  assert.equal(await p.locator('#archive-title').innerText(), 'PRESSURE')
  assert.equal(
    await p.getAttribute('#slide a[target="_blank"]', 'href'),
    'https://kodbilalweb.ru/pressure/',
  )
  await p.keyboard.press('ArrowRight')
  assert.equal(await p.locator('#archive-title').innerText(), 'Lash Мастерская')
  await shot('folder')
  await p.keyboard.press('ArrowRight')
  assert.equal(await p.locator('#archive-title').innerText(), 'АТЛАС')
  await p.click('[data-thumb="5"]')
  await p.click('[data-shift="1"]')
  assert.equal(await p.locator('#slide a.display-link').getAttribute('href'), 'legche.html')
  await p.keyboard.press('Escape')
  assert.ok(await p.locator('.folder').evaluate((el) => document.activeElement === el))
  await p.click('[data-project="4"]')
  assert.equal(
    await p.locator('.exhibits article:visible .display-link').getAttribute('href'),
    'smena.html',
  )
  await p.click('[data-sector="2"]')
  await p.click('a[data-preset]:visible')
  await p.waitForSelector('body[data-chapter="price"]')
  assert.equal(await p.getAttribute('.nav a[aria-current]', 'href'), '/#price')
  assert.equal(await p.inputValue('#calc [name=type]'), 'Интернет-магазин')
  assert.equal(await p.inputValue('[name=pages]'), '5')
  assert.ok(await p.isChecked('[name=features][value="Интеграции"]'))
  await p.click('[data-count="1"]')
  assert.equal(await p.inputValue('[name=pages]'), '6')
  await p.click('[data-count="-1"]')
  await p.click('#next')
  await p.click('#next')
  await p.click('#next')
  assert.ok(await p.isVisible('#attachment'))
  await p.click('#back')
  await p.selectOption('#calc [name=design]', 'Сложный')
  assert.ok(await p.isHidden('#attachment'))
  await p.click('#clearCalc')
  assert.equal(await p.inputValue('[name=pages]'), '1')
  assert.equal(await p.locator('#calc :checked[type=checkbox]').count(), 0)
  await p.click('.burger')
  await shot('menu')
  await p.click('#mobile-menu a[href="/#services"]')
  assert.equal(await p.getAttribute('.burger', 'aria-expanded'), 'false')
  assert.equal(await p.locator('.shot__bar i').count(), 9)
  assert.equal(await p.locator('.shot').count(), 3)
  await p.locator('#services .faq__q').first().click()
  assert.equal(await p.locator('#services .is-open').count(), 1)
  await p.locator('#services [data-inquiry]').first().click()
  assert.equal(await p.inputValue('#order [name=type]'), 'Лендинг')
  await p.click('#q1')
  assert.match(await p.innerText('#a1'), /10 000/)
  await p.click('.kb-fab')
  await p.click('.kb-q button:text("Цена")')
  await p.waitForSelector('.kb-m a[href="#price"]')
  await p.keyboard.press('Escape')
  assert.equal(await p.getAttribute('.kb-fab', 'aria-expanded'), 'false')
  await p.click('#order [type=submit]')
  assert.equal(received.lead.estimate.pages, 0)
  await p.fill('[name=pages]', '4')
  await p.click('.bill summary')
  assert.match(await p.innerText('#bill'), /Дополнительные страницы/)
  await p.click('.bill summary')
  await p.click('#next')
  await p.check('[name=features]')
  await p.click('#next')
  await p.click('#back')
  await p.click('#next')
  await p.click('#next')
  assert.ok(await p.isVisible('#attachment'))
  await p.locator('#order-section [data-chat]').click()
  await p.fill('#chat textarea', 'Нужен сайт')
  await p.click('#chat button')
  await p.click('#transfer')
  assert.match(await p.inputValue('[name=task]'), /<strong>/)
  await p.fill('[name=name]', 'Тест')
  await p.fill('[name=contact]', 'test@example.com')
  await p.check('[name=consent]')
  await p.click('#order [type=submit]')
  await p.waitForSelector('#feedback:text("Заявка принята")')
  assert.equal(received.lead.estimate.pages, 4)
  assert.deepEqual(received.lead.estimate.features, ['Онлайн-запись'])
  await p.goto(env.APP_ORIGIN + '/portfolio.html')
  assert.equal(await p.getAttribute('body', 'data-chapter'), null)
  await p.setViewportSize({ width: 1440, height: 940 })
  assert.equal(await p.locator('.gallery a').count(), 9)
  await p.click('.gallery a[href="atlas.html"]')
  assert.equal(await p.getAttribute('.case-top a.btn', 'href'), 'demo-atlas.html')
  for (const mode of [1, 2, 0]) {
    await p.click('[data-view="' + mode + '"]')
    assert.equal(await p.getAttribute('#case-art', 'data-mode'), String(mode))
  }
  await p.click('.case-top a.link')
  await p.waitForSelector('.gallery a')
  const [firstLeft, secondLeft] = await p
    .locator('.gallery a')
    .evaluateAll((nodes) => nodes.slice(0, 2).map((node) => node.getBoundingClientRect().left))
  assert.ok(secondLeft > firstLeft, 'Portfolio should display multiple columns on desktop')
  await p.setViewportSize({ width: 360, height: 800 })
  await p.click('button:text("Демо")')
  assert.equal(await p.locator('.gallery a:visible').count(), 7)
  assert.equal(await p.locator('[data-case=obsidian]').getAttribute('href'), '/obsidian/')
  await p.click('button:text("Клиентские")')
  assert.equal(await p.locator('.gallery a:visible').getAttribute('href'), 'lash.html')
  await p.selectOption('#industry', 'atlas')
  assert.equal(await p.locator('.gallery a:visible').getAttribute('href'), 'atlas.html')
  await p.click('button:text("Продукты")')
  assert.equal(await p.locator('.gallery a:visible').count(), 1)
  await p.emulateMedia({ reducedMotion: 'no-preference' })
  await p.goto(env.APP_ORIGIN + '/')
  assert.equal(
    await p
      .locator('.bars i')
      .first()
      .evaluate((el) => getComputedStyle(el).animationName),
    'bars',
  )
  assert.equal(
    await p
      .locator('.shot')
      .first()
      .evaluate((el) => getComputedStyle(el).animationName),
    'rise-shot',
  )
  await p.click('.burger')
  await p.waitForFunction(() =>
    getComputedStyle(document.querySelector('.burger span'), '::before').transform.startsWith(
      'matrix(0.707',
    ),
  )
  await p.keyboard.press('Escape')
  await p.click('.kb-fab')
  await p.click('.kb-q button:text("Цена")')
  assert.ok(await p.isHidden('.kb-q'))
  await p.click('#topics')
  assert.equal(await p.locator('.kb-q button').count(), 9)
  await p.click('.kb-q button:text("Домен")')
  assert.ok(await p.isVisible('#chat textarea'))
  await p.waitForSelector('.kb-m a[href="#price"]')
  await shot('helper')
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await testDemos(p, env.APP_ORIGIN)
  await testMobileMenu(b, env.APP_ORIGIN)
  await testOrderRecovery(b)
  console.log('OK: mobile Telegram form, reconnect, failure and retry')
  await testMetrika(b)
  console.log('OK: Metrika consent, masking, reload and withdrawal')
  assert.deepEqual(errors, [])
  console.log(
    'OK: menu, FAQ, folder, sectors, filters, calculator, chat transfer, validation and receipt, no console errors',
  )
} finally {
  await b.close()
  server.close()
}
