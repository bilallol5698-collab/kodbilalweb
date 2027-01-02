import { reviewService } from './src/reviews.js'
import { nextOrderNumber } from './src/order-number.js'
import { createServer } from 'node:http'
import { createHash, randomUUID } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import { mkdirSync, readFileSync, readdirSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { check, integrations, messages, normalize } from './src/integrations.js'
const sha = (value) => createHash('sha256').update(value).digest('hex')
const mime = {
  html: 'text/html',
  css: 'text/css',
  js: 'text/javascript',
  txt: 'text/plain',
  xml: 'application/xml',
  svg: 'image/svg+xml',
  webp: 'image/webp',
  jpg: 'image/jpeg',
  png: 'image/png',
  ico: 'image/x-icon',
  woff2: 'font/woff2',
  glb: 'model/gltf-binary',
  hdr: 'image/vnd.radiance',
}
function files() {
  const cache = new Map()
  const paths = [...readdirSync('dist'), ...readdirSync('dist/assets').map((s) => 'assets/' + s)]
  for (const file of readdirSync('dist/obsidian', { recursive: true, withFileTypes: true })) {
    if (file.isFile()) paths.push((file.parentPath + '/' + file.name).replaceAll('\\', '/').slice(5))
  }
  for (const name of paths) {
    const ext = name.split('.').pop()
    if (!Object.hasOwn(mime, ext)) continue
    let bytes = readFileSync('dist/' + name)
    if (name === 'index.html')
      bytes = Buffer.from(
        bytes.toString().replace('</head>', '<meta name="kbw-api" content="enabled"></head>'),
      )
    const zip = ['html', 'js', 'css', 'txt', 'xml', 'svg'].includes(ext)
    cache.set('/' + name, {
      mime: mime[ext] + (zip ? '; charset=utf-8' : ''),
      bytes,
      compressed: zip ? gzipSync(bytes) : null,
      etag: 'W/"' + sha(bytes) + '"',
    })
  }
  cache.set('/obsidian/', cache.get('/obsidian/index.html'))
  return cache
}
async function body(req) {
  check(req.headers['content-type']?.split(';')[0] === 'application/json', 415)
  let size = 0
  const chunks = []
  for await (const chunk of req) {
    size += chunk.length
    check(size <= 32000, 413)
    chunks.push(chunk)
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    check(false)
  }
}
export function createApp(env, db, transport = fetch) {
  const cache = files(),
    api = integrations(env, transport)
  const reviews = env.ORDER_MODE === 'telegram' && api.orders ? reviewService(env, transport) : null
  const routes = ['/api/status', '/api/order', '/api/chat']
  if (reviews) routes.push('/api/reviews', '/api/review-stream')
  const inbox = env.ORDER_MODE === 'inbox'
  check(!env.ORDER_MODE || inbox || env.ORDER_MODE === 'workspace' || env.ORDER_MODE === 'telegram')
  check(!inbox || !api.orders)
  if (inbox)
    db.exec('CREATE TABLE IF NOT EXISTS inbox (id TEXT PRIMARY KEY, created TEXT, payload TEXT)')
  db.exec(
    'CREATE TABLE IF NOT EXISTS limits (key TEXT PRIMARY KEY, expires INTEGER, count INTEGER);CREATE TABLE IF NOT EXISTS receipts (digest TEXT PRIMARY KEY, id TEXT, state TEXT, expires INTEGER)',
  )
  const cleanup = () => {
    db.prepare('DELETE FROM limits WHERE expires<=?').run(Date.now())
    db.prepare('DELETE FROM receipts WHERE expires<=?').run(Date.now())
  }
  cleanup()
  const timer = setInterval(cleanup, 60000).unref()
  function limit(key, max, ms) {
    const now = Date.now()
    const row = db
      .prepare(
        'INSERT INTO limits VALUES (?, ?, 1) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN expires<=? THEN 1 ELSE count+1 END, expires=CASE WHEN expires<=? THEN excluded.expires ELSE expires END RETURNING count',
      )
      .get(key, now + ms, now, now)
    check(Number(row.count) <= max, 429)
  }
  async function accept(lead) {
    const digest = sha(JSON.stringify(lead))
    const prior = db
      .prepare('SELECT * FROM receipts WHERE digest=? AND expires>?')
      .get(digest, Date.now())
    if (prior?.state === 'done') return prior.id
    check(prior?.state !== 'pending', 409)
    let id = prior?.id || randomUUID()
    db.prepare("INSERT OR REPLACE INTO receipts VALUES (?,?,'pending',?)").run(
      digest,
      id,
      Date.now() + 86400000,
    )
    try {
      // Claim the digest before the first await. Reuse an allocated number on retry.
      if (env.ORDER_MODE === 'telegram' && !/^[1-9]\d*$/.test(id)) {
        const number = await nextOrderNumber(env, transport)
        if (number) {
          id = number
          db.prepare('UPDATE receipts SET id=? WHERE digest=?').run(id, digest)
        }
      }
      if (inbox) {
        db.prepare('INSERT OR IGNORE INTO inbox VALUES (?,?,?)').run(
          id,
          new Date().toISOString(),
          JSON.stringify(lead),
        )
      } else await api.send(id, lead)
      db.prepare("UPDATE receipts SET state='done' WHERE digest=?").run(digest)
      return id
    } catch (err) {
      db.prepare("UPDATE receipts SET state='retry' WHERE digest=?").run(digest)
      throw err
    }
  }
  // Single process on a persistent volume. Reuse the same key after a restart.
  db.exec("UPDATE receipts SET state='retry' WHERE state='pending'")
  const server = createServer({ requestTimeout: 30000, headersTimeout: 12000 }, async (req, res) => {
    const path = req.url.split('?')[0],
      requestId = randomUUID()
    const admin = path === '/api/review-decision' && reviews
    if (reviews && req.method === 'GET' && ['/review-admin', '/review-admin.js'].includes(path)) {
      const script = path.endsWith('.js')
      res.writeHead(200, {
        'X-Robots-Tag': 'noindex, nofollow',
        'Referrer-Policy': 'no-referrer',
        'Cache-Control': 'no-store',
        'Content-Type': (script ? 'text/javascript' : 'text/html') + '; charset=utf-8',
        'Content-Security-Policy':
          "default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
      })
      return res.end(readFileSync(script ? 'src/review-admin.js' : 'src/review-admin.html'))
    }
    if (env.API_ONLY === '1' && !routes.includes(path) && !admin) {
      res.writeHead(404, { 'X-Robots-Tag': 'noindex' })
      res.end()
      return
    }
    if (env.PREVIEW === true || env.API_ONLY === '1') res.setHeader('X-Robots-Tag', 'noindex, nofollow')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; img-src 'self' data:; base-uri 'none'; frame-ancestors 'none'; object-src 'none'; form-action 'self'; script-src 'self'",
    )
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
    if (!path.startsWith('/api/')) {
      const item = cache.get(path === '/' ? '/index.html' : path)
      if (!item || !['GET', 'HEAD'].includes(req.method)) {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex' })
        res.end(cache.get('/404.html').bytes)
        return
      }
      res.setHeader('Content-Type', item.mime)
      res.setHeader('Cache-Control', path.startsWith('/assets/') ? 'public,max-age=86400' : 'no-cache')
      res.setHeader('ETag', item.etag)
      res.setHeader('Vary', 'Accept-Encoding')
      if (req.headers['if-none-match'] === item.etag) {
        res.writeHead(304)
        res.end()
        return
      }
      const zip = item.compressed && req.headers['accept-encoding']?.includes('gzip')
      if (zip) res.setHeader('Content-Encoding', 'gzip')
      res.end(zip ? item.compressed : item.bytes)
      return
    }
    if (
      env.ORDER_MODE === 'telegram' &&
      env.APP_ORIGIN &&
      req.headers.origin === env.APP_ORIGIN &&
      routes.includes(path)
    ) {
      res.setHeader('Access-Control-Allow-Origin', env.APP_ORIGIN)
      res.setHeader('Vary', 'Origin')
      if (req.method === 'OPTIONS') {
        res.writeHead(204, {
          'Access-Control-Allow-Methods': 'GET, POST',
          'Access-Control-Allow-Headers': 'Content-Type',
        })
        res.end()
        return
      }
    }
    const reply = (status, data) => {
      res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      res.end(JSON.stringify(data))
      if (req.method === 'POST')
        console.info(
          JSON.stringify({
            requestId,
            time: new Date().toISOString(),
            route:
              path === '/api/order'
                ? 'order'
                : path === '/api/chat'
                  ? 'chat'
                  : path === '/api/reviews'
                    ? 'review'
                    : admin
                      ? 'moderation'
                      : 'other',
            status,
          }),
        )
    }
    try {
      if (path === '/api/status' && req.method === 'GET')
        return reply(200, {
          orders: inbox || api.orders,
          ...(reviews ? { reviews: true } : {}),
          ...(env.ORDER_MODE === 'telegram' && api.orders ? { telegram: true } : {}),
          ai: api.ai,
          ...(env.PREVIEW === true ? { preview: true } : {}),
        })
      if (reviews && req.method === 'GET') {
        if (path === '/api/reviews') return reply(200, { items: await reviews.list() })
        if (path === '/api/review-stream') {
          check(
            req.headers.origin === env.APP_ORIGIN ||
              (!req.headers.origin &&
                req.headers['sec-fetch-site'] === 'same-origin' &&
                env.API_ONLY !== '1'),
            403,
          )
          return reviews.subscribe(res)
        }
      }
      const reviewPost = reviews && path === '/api/reviews'
      check(
        req.method === 'POST' && (admin || reviewPost || ['/api/order', '/api/chat'].includes(path)),
        404,
      )
      check(env.APP_ORIGIN && req.headers.origin === (admin ? reviews.origin : env.APP_ORIGIN), 403)
      const ip = env.TRUST_PROXY === '1' ? req.headers['x-real-ip'] : req.socket.remoteAddress
      check(typeof ip === 'string' && ip.length > 0 && ip.length <= 64, 403)
      if (admin || reviewPost) {
        limit(path + sha(ip), admin ? 60 : 5, 600000)
        const data = await body(req)
        if (admin) return reply(200, await reviews.decide(data))
        await reviews.submit(data)
        return reply(200, { pending: true })
      }
      const chat = path === '/api/chat'
      if (!chat) limit(path + sha(ip), 6, 600000)
      const data = await body(req)
      if (chat) {
        const history = messages(data)
        check(api.ai, 503)
        // Synchronous admission: rejected repeats never consume another slot.
        const key = path + sha(ip)
        const duplicate = 'chat-duplicate:' + sha(ip + JSON.stringify(history))
        const now = Date.now()
        const lookup = db.prepare('select count, expires from limits where key=? and expires>?')
        const window = lookup.get(key, now)
        const repeated = lookup.get(duplicate, now)
        const full = Number(window?.count) >= 8
        if (full || repeated) {
          const retryAfter = Math.ceil((Number(full ? window.expires : repeated.expires) - now) / 1000)
          res.setHeader('Retry-After', retryAfter)
          return reply(429, { code: full ? 'frequency' : 'duplicate', retryAfter, requestId })
        }
        limit(key, 8, 600000)
        limit(duplicate, 1, 30000)
        return reply(200, { answer: await api.ask(history) })
      }
      const lead = normalize(data)
      check(inbox || api.orders, 503)
      return reply(200, { accepted: true, id: await accept(lead) })
    } catch (err) {
      if (path === '/api/chat' && err.status === 429) {
        const code = err.code === 'daily' ? 'daily' : 'provider'
        console.info('chat: ' + code)
        return reply(429, { code, requestId })
      }
      reply(err.status || 502, { error: 'Запрос не выполнен', requestId })
    }
  })
  server.on('close', () => {
    clearInterval(timer)
    db.close()
  })
  return server
}
if (import.meta.main) {
  const port = Number(process.env.PORT || 3000)
  const origin = process.env.APP_ORIGIN || 'http://127.0.0.1:' + port
  if (process.env.NODE_ENV === 'production')
    check(origin.startsWith('https://') && new URL(origin).origin === origin)
  process.umask(0o077)
  mkdirSync('.local', { recursive: true })
  createApp({ ...process.env, APP_ORIGIN: origin }, new DatabaseSync('.local/state.sqlite')).listen(
    port,
    process.env.HOST || '127.0.0.1',
  )
}
