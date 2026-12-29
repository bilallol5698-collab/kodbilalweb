// Isolated review server. No production credentials, outbound CRM connection or persistent leads.
import { DatabaseSync } from 'node:sqlite'
import { createApp } from '../server.js'
const host = process.env.CODEX_PREVIEW_HOST
const origin = host ? 'https://' + host : 'http://127.0.0.1:3000'
if (new URL(origin).origin !== origin) throw new Error('Invalid preview origin')
const config = { APP_ORIGIN: origin, ORDER_MODE: 'inbox', PREVIEW: true }
createApp(config, new DatabaseSync(':memory:')).listen(3000, host ? '0.0.0.0' : '127.0.0.1')
