import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { once } from 'node:events'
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
  OPENAI_API_KEY: 'test-only',
  OPENAI_MODEL: 'test',
  AI_DAILY_REQUESTS: '1',
}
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
  const post = await run(t, () => assert.fail(), { ...config, WORKSPACE_TOKEN: '', OPENAI_MODEL: '' })
  assert.deepEqual(await (await post('/api/status')).json(), { ai: false, orders: false })
  assert.equal((await post('/server.js')).status, 404)
  assert.equal((await post('/api/order', sample, 'https://other.example')).status, 403)
  assert.equal((await post('/api/order', { task: 'x'.repeat(33000) })).status, 413)
  assert.equal((await post('/api/order', { consent: false })).status, 400)
  for (let i = 0; i < 4; i++) assert.equal((await post('/api/order', sample)).status, 503)
  assert.equal((await post('/api/order', sample)).status, 429)
})
test('chat has fixed model, output cap and daily budget', async (t) => {
  const post = await run(t, async (url, opts) => {
    const data = JSON.parse(opts.body)
    assert.equal(data.model, 'test')
    assert.equal(data.max_completion_tokens, 550)
    return Response.json({ choices: [{ message: { content: 'ok' } }] })
  })
  const req = { messages: [{ role: 'user', content: 'Пример' }] }
  assert.deepEqual(await (await post('/api/chat', req)).json(), { answer: 'ok' })
  assert.equal((await post('/api/chat', req)).status, 429)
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
