// The portfolio preview is a separate, subdirectory-safe build. Never copy
// production domain settings, API routes, source files or local state to it.
import { cpSync, readFileSync, readdirSync, writeFileSync, rmSync, mkdirSync, existsSync } from 'node:fs'
const root = '.local/pages/'
const salon = '.local/salon-export/static'
if (!existsSync(salon + '/index.html'))
  throw Error('Build the static salon first with scripts/salon.mjs')
rmSync(root, { recursive: true, force: true })
mkdirSync(root, { recursive: true })
for (const file of ['assets', 'favicon.ico', 'favicon.svg', 'app.js', 'style.css', 'pricing.js'])
  cpSync('dist/' + file, root + file, { recursive: true })
for (const file of readdirSync('dist').filter((f) => f.endsWith('.html'))) {
  const html = readFileSync('dist/' + file, 'utf8')
    .replace(/href="\/(?=#|")/g, 'href="index.html')
    .replace(/(href|src)="\//g, '$1="')
    .replaceAll('https://lash-masterskaya-v6.adaptableartichoke128.chatgpt.site/', 'salon/index.html')
    .replace(
      '<link rel="canonical"',
      '<meta name="robots" content="noindex,nofollow"><link rel="canonical"',
    )
  if (html.includes('chatgpt.site') || html.includes('href="/'))
    throw Error('Invalid public link ' + file)
  writeFileSync(root + file, html)
}
writeFileSync(
  root + 'style.css',
  readFileSync(root + 'style.css', 'utf8').replaceAll("href='/#", "href='index.html#"),
)
cpSync(salon, root + 'salon', { recursive: true })
writeFileSync(root + '.nojekyll', '')
