import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { once } from 'node:events'
import { createHash } from 'node:crypto'
import { createApp } from '../server.js'
const site = 'https://example.test',
  admin = 'https://admin.example.test'
const valid = { author: 'Тест', rating: 4, body: 'Техническая проверка отзыва', fax: '', consent: true }
async function fixture(t, telegram = true) {
  const env = {
    APP_ORIGIN: site,
    API_ONLY: '1',
    ORDER_MODE: 'telegram',
    TELEGRAM_CHAT_ID: '123456',
    TELEGRAM_BOT_TOKEN: '123456:' + 'x'.repeat(35),
    REVIEW_ORIGIN: admin,
    ORDER_COUNTER_PROJECT: 'a'.repeat(20),
    ORDER_COUNTER_PUBLISHABLE_KEY: 'test',
    REVIEW_SECRET: 'test',
  }
  let row,
    key,
    sent = 0
  const server = createApp(env, new DatabaseSync(':memory:'), async (url, opts) => {
    const data = JSON.parse(opts.body)
    if (url.endsWith('/sendMessage')) {
      sent++
      assert.equal(data.chat_id, env.TELEGRAM_CHAT_ID)
      const link = new URL(data.reply_markup.inline_keyboard[0][0].url)
      assert.equal(link.origin, admin)
      key = link.hash.slice(1)
      assert.equal(createHash('sha256').update(key).digest('hex'), row.token)
      return Response.json({ ok: telegram, result: { message_id: 12, chat: { id: 123456 } } })
    }
    const { p_action: op, p_data: v } = data
    assert.ok(url.endsWith('/rpc/kbw_reviews'))
    if (op === 'list') return Response.json(row?.published_at ? [row] : [])
    if (op === 'submit') {
      if (row) return Response.json(false)
      row = { ...v, id: 1 }
    } else if (!row || row.token !== v.token) return Response.json(false)
    else if (op === 'publish') row.published_at = '2026-01-01'
    else if (op === 'delete' || op === 'cancel') row = null
    else if (op === 'inspect') return Response.json({ author: row.author })
    else assert.fail()
    return Response.json(true)
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  const address = server.address()
  if (typeof address === 'string') throw Error()
  const call = (path, payload = null, origin = site) =>
    fetch('http://127.0.0.1:' + address.port + path, {
      method: payload ? 'POST' : 'GET',
      headers: { origin, 'Content-Type': 'application/json' },
      body: payload ? JSON.stringify(payload) : undefined,
    })
  return { call, key: () => key, sent: () => sent, row: () => row }
}
test('Only private moderation can publish or remove a review. Listing excludes secrets', async (t) => {
  const { call, key, sent } = await fixture(t)
  assert.deepEqual(await (await call('/api/reviews', valid)).json(), { pending: true })
  assert.equal((await call('/api/reviews', valid)).status, 409)
  assert.equal(sent(), 1)
  assert.deepEqual(await (await call('/api/reviews')).json(), { items: [] })
  const decision = { token: key(), action: 'publish' }
  assert.equal((await call('/api/review-decision', decision)).status, 403)
  assert.equal(
    (await call('/api/review-decision', { ...decision, token: 'a'.repeat(64) }, admin)).status,
    404,
  )
  assert.equal(
    (await call('/api/review-decision', { ...decision, action: 'inspect' }, admin)).status,
    200,
  )
  assert.deepEqual(await (await call('/api/reviews')).json(), { items: [] })
  assert.equal((await call('/api/review-decision', decision, admin)).status, 200)
  const list = await call('/api/reviews')
  assert.equal(list.headers.get('access-control-allow-origin'), site)
  const { items } = await list.json()
  assert.deepEqual(Object.keys(items[0]).sort(), ['author', 'body', 'id', 'published_at', 'rating'])
  assert.equal(
    (await call('/api/review-decision', { ...decision, action: 'delete' }, admin)).status,
    200,
  )
  assert.deepEqual(await (await call('/api/reviews')).json(), { items: [] })
})
test('Reviews require consent, valid fields and allowed origin. Repeated attempts are limited', async (t) => {
  const { call, sent } = await fixture(t)
  assert.equal((await call('/api/reviews', valid, admin)).status, 403)
  for (const bad of [
    { rating: 6 },
    { body: 'Коротко' },
    { fax: 'spam' },
    { consent: false },
    { author: 'https://test.example' },
  ])
    assert.equal((await call('/api/reviews', { ...valid, ...bad })).status, 400)
  assert.equal((await call('/api/reviews', valid)).status, 429)
  assert.equal(sent(), 0)
})
test('Failed Telegram moderation notification cancels submission and does not report success', async (t) => {
  const { call, row } = await fixture(t, false)
  assert.equal((await call('/api/reviews', valid)).status, 502)
  assert.equal(row(), null)
})
test(
  'Review stream signals only moderation changes and never carries review data',
  { timeout: 8000 },
  async (t) => {
    const { call, key } = await fixture(t)
    assert.equal((await call('/api/review-stream', null, admin)).status, 403)
    const stream = await call('/api/review-stream')
    const reader = stream.body.getReader()
    const read = async () => new TextDecoder().decode((await reader.read()).value)
    try {
      assert.match(await read(), /data: connected/)
      await call('/api/reviews', valid)
      for (const action of ['publish', 'delete']) {
        await call('/api/review-decision', { token: key(), action }, admin)
        assert.equal(await read(), 'data: changed\n\n')
      }
    } finally {
      await reader.cancel()
    }
  },
)
