// Adapt a clean local copy of the owner's v6 frontend for static hosting.
// No server code, environment files, deployment metadata or database.
import { readFileSync, writeFileSync, cpSync, mkdirSync, existsSync } from 'node:fs'
import { resolve, join } from 'node:path'
if (!process.argv[2]) throw Error('Expected the path to the v6 source checkout')
const root = resolve(process.argv[2]),
  temp = resolve('.local/salon-export')
if (existsSync(temp)) throw Error('Use a clean .local/salon-export directory')
mkdirSync(temp, { recursive: true })
for (const name of ['src', 'public', 'index.html', 'tsconfig.json'])
  cpSync(join(root, name), join(temp, name), { recursive: true })
const edit = (name, fn) => {
  const file = join(temp, name)
  const before = readFileSync(file, 'utf8'),
    after = fn(before)
  if (before === after) throw Error('Unexpected v6 file ' + name)
  writeFileSync(file, after)
}
edit('src/App.tsx', (s) =>
  s
    .replace(/    fetch\('\x2fapi\x2fcontent'[\s\S]*?    if\(location.hash\)/, '    if(location.hash)')
    .replace(/  if\(!\['\x2f','\x2fprivacy'.*\n/, '')
    .replace(/  function analytics[\s\S]*?  return <Context/, '  return <Context')
    .replace(/    \{metrika&&.*\n/, ''),
)
edit('src/Chat.tsx', (s) =>
  s
    .replace(/    if\(consent&&provider[\s\S]*?    setLog/, '    setLog')
    .replaceAll('LASH AI', 'Справка')
    .replace(
      'Я Справка — виртуальный помощник Lash Мастерской.',
      'Это справка по каталогу Lash Мастерской.',
    ),
)
edit('src/Sections.tsx', (s) =>
  s
    .replace('Чат LASH AI', 'Справка по каталогу')
    .replace(/    <p>Для ограничения.*\n/, '')
    .replace(/При включении ИИ .*?ответа\. /, ''),
)
edit('src/ui.tsx', (s) => s.replace('href="/#home"', 'href="#home"'))
edit('src/Hero.tsx', (s) => s.replaceAll('"/bouquet', '"./bouquet'))
for (const name of ['masters', 'gallery'])
  edit('src/config/' + name + '.json', (s) => s.replaceAll('"/salon/', '"./salon/'))
edit('index.html', (s) =>
  s
    .replace('content="/share.jpg"', 'content="./share.jpg"')
    .replace(
      '<body>',
      '<body><style>.hero#home,main .hero{padding-top:0}</style><aside style="margin-top:var(--bar);background:#5b1830;color:#fff;text-align:center;padding:9px 14px;font:14px/1.45 Arial,sans-serif"><a style="color:inherit;text-decoration:underline" href="../lash.html">← KodBilalWeb</a> · Проект в разработке. Запись через YCLIENTS настоящая.</aside>',
    ),
)
// Build the static React app in isolation with the original lockfile's Vite.
const vite = await import('file://' + join(root, 'node_modules/vite/dist/node/index.js'))
await vite.build({
  root: temp,
  configFile: false,
  base: './',
  esbuild: { jsx: 'automatic' },
  resolve: {
    alias: ['react-dom', 'react', 'lucide-react', 'three', '@fontsource-variable', 'zod'].map(
      (find) => ({ find, replacement: join(root, 'node_modules', find) }),
    ),
  },
  build: { outDir: join(temp, 'static'), assetsInlineLimit: 0, chunkSizeWarningLimit: 700 },
})
const licenses = [
  'three',
  'react',
  'react-dom',
  'lucide-react',
  '@fontsource-variable/manrope',
  '@fontsource-variable/cormorant-garamond',
]
writeFileSync(
  join(temp, 'static/NOTICE.txt'),
  licenses
    .map((lib) => {
      const file = ['LICENSE', 'LICENSE.md', 'LICENSE.txt']
        .map((n) => join(root, 'node_modules', lib, n))
        .find((f) => existsSync(f))
      return lib + '\n' + readFileSync(file, 'utf8')
    })
    .join('\n\n'),
)
