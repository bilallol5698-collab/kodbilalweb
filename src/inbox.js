// Local administrator only. No HTTP read endpoint.
import { DatabaseSync } from 'node:sqlite'
import { existsSync } from 'node:fs'
const file = '.local/state.sqlite'
const [, , command, id] = process.argv
if (!existsSync(file) || !['list', 'show', 'delete'].includes(command) || (!id && command !== 'list'))
  throw Error('Use inbox list, show <id> or delete <id> on the configured host')
const db = new DatabaseSync(file, { readOnly: command !== 'delete' })
try {
  if (command === 'list')
    console.table(db.prepare('SELECT id, created FROM inbox ORDER BY created DESC').all())
  if (command === 'show') {
    const row = db.prepare('SELECT payload FROM inbox WHERE id=?').get(id)
    if (!row) throw Error('Unknown order')
    console.log(JSON.stringify(JSON.parse(String(row.payload)), null, 2))
  }
  if (command === 'delete') {
    db.exec('PRAGMA secure_delete=ON; BEGIN IMMEDIATE')
    db.prepare('DELETE FROM inbox WHERE id=?').run(id)
    db.prepare('DELETE FROM receipts WHERE id=?').run(id)
    db.exec('COMMIT')
  }
} finally {
  db.close()
}
