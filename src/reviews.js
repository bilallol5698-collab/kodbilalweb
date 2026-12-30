import { createHash, randomBytes } from 'node:crypto'
import { check } from './integrations.js'

const hash = (value) => createHash('sha256').update(value).digest('hex')

function validate(data) {
  check(data?.consent === true && data.fax === '')
  const { rating, author, body } = data
  check(Number.isInteger(rating) && rating >= 1 && rating <= 5)
  check(typeof author === 'string' && author.trim().length >= 2 && author.length <= 50)
  check(typeof body === 'string' && body.trim().length >= 15 && body.length <= 1000)
  check(!/[\p{Cc}]/u.test(author) && !/[\p{Cc}]/u.test(body.replace(/[\n\r]/g, '')))
  check(!/https?:|www\.|t\.me\/|@|[\u202a-\u202e\u2066-\u2069]/iu.test(author + ' ' + body))
  return { author: author.trim(), rating, body: body.trim() }
}

export function reviewService(env, transport) {
  const project = env.ORDER_COUNTER_PROJECT
  const key = env.ORDER_COUNTER_PUBLISHABLE_KEY
  const secret = env.REVIEW_SECRET
  const origin = env.REVIEW_ORIGIN || env.RENDER_EXTERNAL_URL || env.APP_ORIGIN
  if (!secret || !key || !/^[a-z0-9]{20}$/.test(project) || !origin) return null

  async function rpc(action, values = {}) {
    const response = await transport('https://' + project + '.supabase.co/rest/v1/rpc/kbw_reviews', {
      method: 'POST',
      redirect: 'error',
      headers: { apikey: key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_key: secret, p_action: action, p_data: values }),
      signal: AbortSignal.timeout(5000),
    })
    check(response.ok, 502)
    return response.json()
  }
  async function submit(data) {
    const review = validate(data)
    const token = randomBytes(32).toString('hex')
    const fingerprint = hash(JSON.stringify(review))
    const record = { token: hash(token), fingerprint, ...review }
    check((await rpc('submit', record)) === true, 409)
    try {
      const response = await transport(
        'https://api.telegram.org/bot' + env.TELEGRAM_BOT_TOKEN + '/sendMessage',
        {
          method: 'POST',
          redirect: 'error',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: env.TELEGRAM_CHAT_ID,
            text: 'Новый отзыв · ' + review.rating + '/5\n' + review.author + '\n\n' + review.body,
            link_preview_options: { is_disabled: true },
            protect_content: true,
            reply_markup: {
              inline_keyboard: [[{ text: 'Проверить отзыв', url: origin + '/review-admin#' + token }]],
            },
          }),
          signal: AbortSignal.timeout(12000),
        },
      )
      const result = response.ok && (await response.json())
      check(
        result?.ok &&
          String(result.result?.chat?.id) === env.TELEGRAM_CHAT_ID &&
          Number.isSafeInteger(result.result?.message_id) &&
          result.result.message_id > 0,
        502,
      )
    } catch {
      await rpc('cancel', { token: record.token }).catch(() => {})
      check(false, 502)
    }
  }

  // The orders service is a single Render instance. Push a fresh snapshot after moderation.
  const streams = new Set()
  let snapshot, loading
  let expires = 0
  async function list() {
    if (snapshot && Date.now() < expires) return snapshot
    if (!loading) {
      const read = rpc('list').then((rows) => {
        check(Array.isArray(rows), 502)
        return rows.map(({ id, author, rating, body, published_at }) => ({
          id,
          author,
          rating,
          body,
          published_at,
        }))
      })
      loading = read
      try {
        const rows = await read
        if (loading === read) {
          snapshot = rows
          expires = Date.now() + 15000
        }
      } finally {
        if (loading === read) loading = null
      }
    } else await loading
    return snapshot || list()
  }
  function broadcast() {
    loading = null
    snapshot = null
    for (const res of streams) res.write('data: changed\n\n')
  }
  async function decide(data) {
    check(
      ['inspect', 'publish', 'delete'].includes(data?.action) &&
        typeof data.token === 'string' &&
        /^[a-f0-9]{64}$/.test(data.token),
    )
    const result = await rpc(data.action, { token: hash(data.token) })
    if (data.action === 'inspect') {
      check(result && typeof result === 'object', 404)
      return { review: result }
    }
    check(result === true, 404)
    broadcast()
    return { ok: true }
  }
  function subscribe(res) {
    check(streams.size < 150, 503)
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'X-Accel-Buffering': 'no',
    })
    res.write('retry: 6000\ndata: connected\n\n')
    streams.add(res)
    const pulse = setInterval(() => res.write(': heartbeat\n\n'), 20000)
    res.on('close', () => {
      clearInterval(pulse)
      streams.delete(res)
    })
  }
  return { submit, decide, list, subscribe, origin }
}
