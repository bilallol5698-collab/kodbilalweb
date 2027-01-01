import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { once, EventEmitter } from 'node:events'
import { createApp } from '../server.js'
import { estimate, validContact } from '../pricing.js'
import { normalize, messages } from '../src/integrations.js'
const origin = 'https://example.test'
const selection = { type: 'Лендинг', pages: 1, features: [], design: 'Базовый', deadline: 'Обсудим' }
const sample = {
  type: selection.type,
  deadline: 'Обсудим',
  name: 'Тест',
  contact: 'test@example.com',
  site: '',
  business: '',
  budget: '',
  notes: '',
  task: 'Подготовить лендинг',
  consent: true,
  fax: '',
  estimate: selection,
}
const config = {
  APP_ORIGIN: origin,
  WORKSPACE_URL: 'https://workspace.kodbilalweb.ru/incoming',
  WORKSPACE_TOKEN: 'test-only',
  YANDEX_CLOUD_API_KEY: 'test-only',
  ORDER_COUNTER_PROJECT: 'a'.repeat(20),
  ORDER_COUNTER_SECRET: 'test',
  ORDER_COUNTER_PUBLISHABLE_KEY: 'test',
  AI_INPUT_RUB_PER_1K: '0.1',
  AI_OUTPUT_RUB_PER_1K: '0.5',
  AI_DAILY_REQUESTS: '1',
}
/** @param {Partial<typeof config> & { PREVIEW?: boolean, ORDER_MODE?: string }} [env] */
async function run(t, transport, env = config) {
  const server = createApp(env, new DatabaseSync(':memory:'), transport)
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  const addr = server.address()
  if (typeof addr === 'string') throw Error()
  return (path, data = null, source = origin) =>
    fetch(
      'http://127.0.0.1:' + addr.port + path,
      data
        ? {
            method: 'POST',
            headers: { origin: source, 'content-type': 'application/json' },
            body: JSON.stringify(data),
          }
        : {},
    )
}
test('pricing rejects tampered options and recomputes server totals', () => {
  assert.deepEqual(estimate(selection), { low: 10000, high: 13500 })
  assert.ok(estimate({ ...selection, features: ['База данных'], pages: 3 }).low > 10000)
  for (const bad of [
    { pages: 0 },
    { pages: 1.2 },
    { features: ['__proto__'] },
    { features: ['Интеграции', 'Интеграции'] },
    { design: 'x' },
  ])
    assert.throws(() => estimate({ ...selection, ...bad }))
  assert.equal(normalize({ ...sample, estimate: { ...selection, low: 1 } }).estimate.low, 10000)
})
test('input, consent, honeypot, history roles', () => {
  for (const bad of [
    { fax: 'spam' },
    { consent: false },
    { task: '   ' },
    { site: 'javascript:alert(1)' },
    { site: 'https://test:me@example.com' },
    { contact: 'нет' },
    { name: 'x'.repeat(71) },
  ])
    assert.throws(() => normalize({ ...sample, ...bad }))
  for (const value of [
    '+7 (900) 000-00-00',
    '@sample_user',
    'https://t.me/sample_user',
    'test@example.org',
  ])
    assert.ok(validContact(value))
  assert.throws(() => messages({ messages: [{ role: 'system', content: 'x' }] }))
})
test('inbox only acknowledges verified receipts; deduplicates and retries with the same key', async (t) => {
  const ids = []
  const post = await run(t, async (url, opts) => {
    const data = JSON.parse(opts.body)
    ids.push(data.id)
    assert.equal(opts.headers['Idempotency-Key'], data.id)
    assert.equal(data.lead.estimate.low, 10000)
    return Response.json({ accepted: true, id: ids.length === 1 ? 'wrong' : data.id })
  })
  assert.equal((await post('/api/order', sample)).status, 502)
  for (let i = 0; i < 2; i++)
    assert.deepEqual(await (await post('/api/order', sample)).json(), { accepted: true, id: ids[0] })
  assert.equal(ids.length, 2)
  assert.equal(ids[0], ids[1])
})
test('default offline, origin, private paths, body cap, IP rate limit', async (t) => {
  const post = await run(t, () => assert.fail(), {
    ...config,
    WORKSPACE_TOKEN: '',
    YANDEX_CLOUD_API_KEY: '',
  })
  assert.deepEqual(await (await post('/api/status')).json(), { ai: false, orders: false })
  assert.equal((await post('/server.js')).status, 404)
  assert.equal((await post('/api/order', sample, 'https://other.example')).status, 403)
  assert.equal((await post('/api/order', { task: 'x'.repeat(33000) })).status, 413)
  assert.equal((await post('/api/order', { consent: false })).status, 400)
  for (let i = 0; i < 4; i++) assert.equal((await post('/api/order', sample)).status, 503)
  assert.equal((await post('/api/order', sample)).status, 429)
})
test('chat has fixed model, output cap and daily budget', async (t) => {
  const meter = []
  const post = await run(t, async (url, opts) => {
    const data = JSON.parse(opts.body)
    if (url.endsWith('/kbw_chat_meter')) {
      meter.push(data)
      return Response.json(meter.length <= 2)
    }
    assert.equal(url, 'https://ai.api.cloud.yandex.net/v1/responses')
    const h = new Headers(opts.headers)
    assert.equal(h.get('authorization'), 'Bearer test-only')
    assert.equal(h.get('OpenAI-Project'), 'b1g0dh06uem6i9inf3t7')
    assert.equal(data.model, 'gpt://b1g0dh06uem6i9inf3t7/deepseek-v4.1-flash/latest')
    assert.equal(data.max_output_tokens, 1000)
    assert.deepEqual(data.input, [{ role: 'user', content: 'Пример' }])
    return Response.json({
      status: 'completed',
      usage: { input_tokens: 123, output_tokens: 45 },
      output: [
        {
          type: 'message',
          content: [{ type: 'output_text', text: JSON.stringify({ text: 'ok', quote: selection }) }],
        },
      ],
    })
  })
  const req = { messages: [{ role: 'user', content: 'Пример' }] }
  assert.match((await (await post('/api/chat', req)).json()).answer, /10.000.*13.500/)
  assert.equal(meter[0].p_budget, 30000000)
  assert.equal(meter[1].p_amount, 34800)
  assert.equal(meter[1].p_id, meter[0].p_id)
  assert.equal((await post('/api/chat', req)).status, 429)
  assert.equal(meter.length, 2)
  req.messages[0].content = 'Ещё'
  assert.equal((await (await post('/api/chat', req)).json()).code, 'daily')
  assert.equal(meter.length, 3)
})
test('opt-in local inbox saves once and has no HTTP read route', async (t) => {
  const db = new DatabaseSync(':memory:')
  const server = createApp({ APP_ORIGIN: origin, ORDER_MODE: 'inbox' }, db, () => assert.fail())
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  const addr = server.address()
  if (typeof addr === 'string') throw Error()
  const url = 'http://127.0.0.1:' + addr.port
  for (let i = 0; i < 2; i++) {
    const response = await fetch(url + '/api/order', {
      method: 'POST',
      headers: { origin, 'content-type': 'application/json' },
      body: JSON.stringify(sample),
    })
    assert.equal((await response.json()).accepted, true)
  }
  const rows = db.prepare('SELECT payload FROM inbox').all()
  assert.equal(rows.length, 1)
  assert.equal(JSON.parse(String(rows[0].payload)).task, sample.task)
  assert.equal((await fetch(url + '/api/inbox')).status, 404)
})

test('indexed pages have matching canonical, social image, schema and sitemap', async (t) => {
  const get = await run(t, null)
  const site = 'https://kodbilalweb.ru'
  const robots = await (await get('/robots.txt')).text()
  assert.ok(robots.includes('Sitemap: ' + site + '/sitemap.xml'))
  assert.deepEqual(robots.match(/Disallow:.+/g), ['Disallow: /api/'])
  const xml = await (await get('/sitemap.xml')).text()
  const urls = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g), (m) => m[1])
  assert.equal(new Set(urls).size, 13)
  const titles = new Set()
  for (const url of urls) {
    assert.ok(url.startsWith(site + '/'))
    const res = await get(url.slice(site.length))
    assert.equal(res.status, 200)
    const html = await res.text()
    assert.ok(html.includes('rel="canonical" href="' + url + '"'))
    const imagePath = url === site + '/' ? '/assets/kodbilalweb-og-v4.jpg' : '/assets/share.jpg'
    assert.ok(html.includes('property="og:image" content="' + site + imagePath + '"'))
    if (url === site + '/') {
      const expected = {
        title: 'KodBilalWeb — разработка сайтов для бизнеса',
        description:
          'Современные сайты под ключ, Telegram-боты и цифровые решения для бизнеса. Разработка от 10 000 ₽.',
        image: site + imagePath,
      }
      for (const [key, value] of Object.entries(expected)) {
        for (const prefix of ['og', 'twitter']) {
          const values = Array.from(
            html.matchAll(new RegExp(`"${prefix}:${key}" content="([^"]*)"`, 'g')),
            (m) => m[1],
          )
          assert.deepEqual(values, [value])
        }
      }
      assert.ok(html.includes('property="og:url" content="' + url + '"'))
      assert.match(html, /property="og:image:width" content="1200"/)
      assert.match(html, /property="og:image:height" content="630"/)
      const image = await get(imagePath)
      assert.equal(image.status, 200)
      assert.equal(image.headers.get('content-type'), 'image/jpeg')
      assert.equal(Buffer.from(await image.arrayBuffer()).readUInt16BE(), 0xffd8)
    }
    assert.match(html, /<meta name="description" content="[^"]+"/)
    assert.doesNotMatch(html, /noindex/)
    titles.add(html.match(/<title>(.+?)<\/title>/)[1])
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])[
      '@graph'
    ]
    assert.ok(graph.some((x) => x['@id'] === url + '#page'))
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1)
    if (['/sites.html', '/telegram-bots.html'].includes(new URL(url).pathname)) {
      const offer = graph.find((x) => x['@type'] === 'Service')
      assert.equal(offer.url, url)
      assert.equal(offer.provider['@id'], site + '/#studio')
      if (url.endsWith('/sites.html')) assert.equal(offer.offers.priceSpecification.minPrice, 10000)
      else assert.equal(offer.offers, undefined)
    }
    if (url !== site + '/') assert.ok(graph.some((x) => x['@type'] === 'BreadcrumbList'))
  }
  assert.equal(titles.size, 13)
  for (const name of ['atlas', 'smena', 'sera', 'bereg', 'legche']) {
    const demo = '/demo-' + name + '.html'
    assert.ok(!xml.includes(demo))
    assert.match(await (await get(demo)).text(), /name="robots" content="noindex/)
  }
})
test('icon formats and dimensions are publicly readable', async (t) => {
  const get = await run(t, null)
  const html = await (await get('/')).text()
  for (const [path, size] of [
    ['assets/apple-touch-icon.png', 180],
    ['assets/favicon-32.png', 32],
    ['assets/favicon-48.png', 48],
    ['assets/favicon-96.png', 96],
  ]) {
    assert.ok(html.includes('href="' + path + '"'))
    const res = await get('/' + path)
    assert.equal(res.headers.get('content-type'), 'image/png')
    const bytes = Buffer.from(await res.arrayBuffer())
    assert.equal(bytes.readUInt32BE(16), size)
    assert.equal(bytes.readUInt32BE(20), size)
  }
  const ico = await get('/favicon.ico')
  assert.equal(ico.headers.get('content-type'), 'image/x-icon')
  const data = Buffer.from(await ico.arrayBuffer())
  assert.deepEqual([data[6], data[22], data[38]], [16, 32, 48])
  const svg = await get('/assets/icon.svg')
  assert.match(svg.headers.get('content-type'), /^image\/svg\+xml/)
  assert.match(await svg.text(), /<title>KodBilalWeb<\/title>/)
})

test('nested 404, favicon and indexing restrictions', async (t) => {
  const get = await run(t, null)
  for (const path of ['/wrong/path/here', '/missing.html']) {
    const res = await get(path)
    assert.equal(res.status, 404)
    assert.equal(res.headers.get('x-robots-tag'), 'noindex')
    assert.match(res.headers.get('content-security-policy'), /base-uri 'none'/)
    const page = await res.text()
    assert.match(page, /Папка не найдена/)
    assert.match(page, /href="\/style.css"/)
    assert.doesNotMatch(page, /<base /)
  }
  assert.match((await get('/favicon.svg')).headers.get('content-type'), /^image\/svg/)
  assert.doesNotMatch(await (await get('/sitemap.xml')).text(), /404.html/)
})

test('isolated preview uses a local receipt and disallows indexing', async (t) => {
  const get = await run(
    t,
    () => {
      throw new Error('unexpected network')
    },
    { PREVIEW: true, ORDER_MODE: 'inbox', APP_ORIGIN: origin },
  )
  assert.equal((await get('/')).headers.get('x-robots-tag'), 'noindex, nofollow')
  assert.deepEqual(await (await get('/api/status')).json(), { orders: true, ai: false, preview: true })
  const first = await (await get('/api/order', sample)).json()
  assert.equal(first.accepted, true)
  assert.deepEqual(await (await get('/api/order', sample)).json(), first)
})

const bot = {
  APP_ORIGIN: origin,
  ORDER_MODE: 'telegram',
  TELEGRAM_CHAT_ID: '123456',
  TELEGRAM_BOT_TOKEN: '123456:' + 'x'.repeat(35),
}
test('Telegram confirms private delivery, deduplicates and preserves long briefs', async (t) => {
  const calls = []
  const req = await run(
    t,
    async (url, options) => {
      calls.push({ url, body: options.body })
      return Response.json({ ok: true, result: { message_id: 123, chat: { id: 123456 } } })
    },
    bot,
  )
  const status = await (await req('/api/status')).json()
  assert.equal(status.telegram, true)
  assert.ok(!JSON.stringify(status).includes(bot.TELEGRAM_BOT_TOKEN))
  for (let i = 0; i < 2; i++) assert.equal((await req('/api/order', sample)).status, 200)
  assert.equal(calls.length, 1)
  assert.match(calls[0].url, /sendMessage$/)
  assert.equal(calls[0].body.get('chat_id'), bot.TELEGRAM_CHAT_ID)
  assert.match(calls[0].body.get('text'), /Тест/)
  assert.match(calls[0].body.get('text'), /Страниц/)
  const long = { ...sample, task: 'я'.repeat(3000), notes: 'б'.repeat(1200) }
  assert.equal((await req('/api/order', long)).status, 200)
  assert.match(calls[1].url, /sendDocument$/)
  assert.ok((await calls[1].body.get('document').text()).includes(long.notes))
})
test('Telegram fails closed on missing configuration, rejection and wrong recipient', async (t) => {
  const disabled = await run(t, () => assert.fail(), { APP_ORIGIN: origin, ORDER_MODE: 'telegram' })
  assert.equal((await disabled('/api/order', sample)).status, 503)
  for (const data of [
    { ok: false },
    { ok: true, result: { message_id: 123, chat: { id: 887 } } },
    { ok: true },
  ]) {
    const req = await run(t, async () => Response.json(data), bot)
    const result = await req('/api/order', sample)
    assert.equal(result.status, 502)
    assert.equal((await result.json()).accepted, undefined)
  }
})
test('separate Telegram API permits only the studio web origin', async (t) => {
  const server = createApp(bot, new DatabaseSync(':memory:'), () => assert.fail())
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  const address = server.address()
  if (typeof address === 'string') throw Error()
  for (const source of [origin, 'https://unrelated.test']) {
    const response = await fetch('http://127.0.0.1:' + address.port + '/api/order', {
      method: 'OPTIONS',
      headers: { Origin: source, 'Access-Control-Request-Method': 'POST' },
    })
    assert.equal(response.headers.get('access-control-allow-origin'), source === origin ? origin : null)
    if (source === origin) assert.equal(response.status, 204)
  }
})

const numberedBot = {
  ...bot,
  ORDER_COUNTER_PROJECT: 'a'.repeat(20),
  ORDER_COUNTER_PUBLISHABLE_KEY: 'test-publishable',
  ORDER_COUNTER_SECRET: 'test-counter-key',
}
const delivered = () => Response.json({ ok: true, result: { message_id: 123, chat: { id: 123456 } } })

test('Telegram numbers agree with receipts after retries, duplicates and a Render restart', async (t) => {
  let counter = 0
  const titles = []
  const transport = async (url, opts) => {
    if (url.endsWith('/rpc/kbw_order_number')) {
      assert.deepEqual(JSON.parse(opts.body), { p_key: 'test-counter-key', p_reserve: true })
      assert.equal(opts.headers.apikey, 'test-publishable')
      return Response.json(++counter)
    }
    const message = opts.body.get('text') || opts.body.get('caption')
    titles.push(message.split('\n')[0])
    if (titles.length === 1) return Response.json({ ok: false })
    return delivered()
  }
  const req = await run(t, transport, numberedBot)
  assert.equal((await req('/api/order', sample)).status, 502)
  for (let i = 0; i < 2; i++)
    assert.deepEqual(await (await req('/api/order', sample)).json(), { accepted: true, id: '1' })
  const restart = await run(t, transport, numberedBot)
  const long = { ...sample, task: 'я'.repeat(3000), notes: 'б'.repeat(1200) }
  assert.deepEqual(await (await restart('/api/order', long)).json(), { accepted: true, id: '2' })
  assert.equal(counter, 2)
  assert.deepEqual(titles, [
    'Заявка №1 · KodBilalWeb',
    'Заявка №1 · KodBilalWeb',
    'Заявка №2 · KodBilalWeb',
  ])
})

test('Parallel Telegram orders reserve distinct numbers and suppress concurrent duplicates', async (t) => {
  let counter = 0
  const gate = new EventEmitter()
  const started = once(gate, 'start')
  const req = await run(
    t,
    async (url) => {
      if (url.endsWith('/rpc/kbw_order_number')) {
        const n = ++counter
        if (n === 1) {
          gate.emit('start')
          await once(gate, 'release')
        }
        return Response.json(n)
      }
      return delivered()
    },
    numberedBot,
  )
  const first = req('/api/order', sample)
  await started
  try {
    assert.equal((await req('/api/order', sample)).status, 409)
    const second = await req('/api/order', { ...sample, name: 'Тест два' })
    assert.equal((await second.json()).id, '2')
  } finally {
    gate.emit('release')
  }
  assert.equal((await (await first).json()).id, '1')
  assert.equal(counter, 2)
})

test('Counter outage does not block Telegram delivery or expose UUID in the message', async (t) => {
  let title
  const req = await run(
    t,
    async (url, opts) => {
      if (url.endsWith('/rpc/kbw_order_number')) throw Error('offline')
      title = opts.body.get('text').split('\n')[0]
      return delivered()
    },
    numberedBot,
  )
  assert.equal((await (await req('/api/order', sample)).json()).accepted, true)
  assert.equal(title, 'Заявка KodBilalWeb')
})

test('Responses in standalone API refuses requests when disabled and rejects incomplete answers', async (t) => {
  const req = { messages: [{ role: 'user', content: 'Какие услуги?' }] }
  let called = 0
  const mock = async (url) => {
    if (url.endsWith('/kbw_chat_meter')) return Response.json(true)
    called++
    return Response.json({
      status: 'incomplete',
      usage: { input_tokens: 20, output_tokens: 1000 },
      output: [],
    })
  }
  const enabled = { ...config, ...bot, API_ONLY: '1', WORKSPACE_URL: '', WORKSPACE_TOKEN: '' }
  const disabled = await run(t, mock, { ...enabled, AI_DAILY_REQUESTS: '0' })
  assert.equal((await disabled('/api/chat', req)).status, 503)
  const post = await run(t, mock, enabled)
  assert.equal((await post('/api/chat', req, 'https://other.example')).status, 403)
  assert.equal(called, 0)
  const res = await post('/api/chat', req)
  assert.equal(res.headers.get('access-control-allow-origin'), origin)
  assert.equal(res.status, 502)
  assert.equal((await res.json()).answer, undefined)
  assert.equal(called, 1)
})
test('Chat fails closed on invalid prices, budget store outage and throttling', async (t) => {
  const request = { messages: [{ role: 'user', content: 'Какие услуги?' }] }
  let attempts = 0
  for (const settings of [
    { AI_INPUT_RUB_PER_1K: '' },
    { AI_DAILY_RUB: '0' },
    { AI_OUTPUT_RUB_PER_1K: '-1' },
  ]) {
    const post = await run(t, () => assert.fail(), { ...config, ...settings })
    assert.equal((await post('/api/chat', request)).status, 503)
  }
  for (const status of [503, 429]) {
    const post = await run(t, async (url) => {
      if (url.endsWith('/kbw_chat_meter'))
        return status === 503 ? new Response(null, { status }) : Response.json(true)
      attempts++
      return Response.json({ error: { message: 'private error' } }, { status: 429 })
    })
    const response = await post('/api/chat', request)
    assert.equal(response.status, status)
    assert.doesNotMatch(await response.text(), /private error/)
    assert.equal(attempts, status === 503 ? 0 : 1)
  }
})

test('Chat follow-ups keep context and accept plain text without accepting model prices', async (t) => {
  const answers = [
    'Сначала уточним число страниц.',
    '{"text":"Сайт стоит 90 000 ₽. Какая задача?"}',
    '{"text":"Нужна запись?"}',
  ]
  let calls = 0
  const post = await run(
    t,
    async (url, opts) => {
      if (url.endsWith('/kbw_chat_meter')) return Response.json(true)
      const { input } = JSON.parse(opts.body)
      assert.deepEqual(JSON.parse(input[1].content), { text: 'Срок зависит от объёма.', quote: null })
      return Response.json({
        status: 'completed',
        usage: { input_tokens: 10, output_tokens: 9 },
        output: [{ type: 'message', content: [{ type: 'output_text', text: answers[calls++] }] }],
      })
    },
    { ...config, AI_DAILY_REQUESTS: '5' },
  )
  const ask = async (content) =>
    (
      await (
        await post('/api/chat', {
          messages: [
            { role: 'user', content: 'Сколько по времени делаете сайт?' },
            { role: 'assistant', content: 'Срок зависит от объёма.' },
            { role: 'user', content },
          ],
        })
      ).json()
    ).answer
  assert.equal(await ask('Что'), answers[0])
  const price = await ask('А цена?')
  assert.doesNotMatch(price, /90 000/)
  assert.match(price, /10.000/)
  assert.equal(await ask('Что ещё?'), 'Нужна запись?')
  assert.equal(calls, 3)
})

test('Rejected duplicates leave all remaining chat slots available', async (t) => {
  let requests = 0
  const post = await run(
    t,
    async (url) => {
      if (url.endsWith('/kbw_chat_meter')) return Response.json(true)
      requests++
      return Response.json({
        status: 'completed',
        usage: { input_tokens: 100, output_tokens: 20 },
        output: [{ type: 'message', content: [{ type: 'output_text', text: 'Ответ студии' }] }],
      })
    },
    { ...config, AI_DAILY_REQUESTS: '300' },
  )
  const ask = (n) => post('/api/chat', { messages: [{ role: 'user', content: 'Вопрос ' + n }] })
  assert.equal((await ask(1)).status, 200)
  for (let i = 0; i < 10; i++) {
    const r = await ask(1)
    assert.equal(r.status, 429)
    assert.equal((await r.json()).code, 'duplicate')
    assert.ok(+r.headers.get('retry-after') <= 30)
  }
  for (let i = 2; i <= 8; i++) assert.equal((await ask(i)).status, 200)
  const r = await ask(9)
  assert.equal(r.status, 429)
  const data = await r.json()
  assert.equal(data.code, 'frequency')
  assert.ok(data.retryAfter > 0 && data.retryAfter <= 600)
  assert.equal(requests, 8)
})
