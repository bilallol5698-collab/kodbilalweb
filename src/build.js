import { renderDemo } from './demos.js'
import { homePage, socials, help } from './home.js'
import { writeFileSync as write, cpSync, mkdirSync, rmSync } from 'node:fs'
import { projects, workspace } from './content.js'

const origin = 'https://kodbilalweb.ru'
const logo =
  '<a class="logo" href="/" aria-label="KodBilalWeb — главная">Kod<span class="serif">Bilal</span>Web</a>'
const nav = [
  ['top', 'Главная'],
  ['works', 'Работы'],
  ['spheres', 'Кому подойдёт'],
  ['services', 'Услуги'],
  ['price', 'Стоимость'],
  ['process', 'Как работаю'],
  ['about', 'О студии'],
  ['team', 'Команда'],
  ['faq', 'Вопросы'],
  ['contacts', 'Контакты'],
]
const links = (mobile) =>
  nav
    .filter(([id]) => mobile || !['top', 'contacts', 'team'].includes(id))
    .map(([id, label]) => `<a href="/#${id}">${label}</a>`)
    .join('')
const arrow =
  '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M5 19 19 5M5 5h14v14"/></svg>'
const quote = `<a class="btn btn--primary" href="/#order-section">Обсудить проект ${arrow}</a>`
const demos = projects.filter((p) => p.url.startsWith('demo-'))
for (const p of demos) write(p.url, renderDemo(p))
const urls = []
function page(file, title, description, html) {
  const home = file === 'index.html'
  const url = origin + '/' + (home ? '' : file)
  urls.push(url)
  write(
    file,
    `<!doctype html>
<html lang="ru"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><meta name="description" content="${description}">
<link rel="canonical" href="${url}"><meta name="theme-color" content="#f6f4ef">
<link rel="icon" href="assets/icon.svg" type="image/svg+xml">
<meta property="og:url" content="${url}"><meta property="og:locale" content="ru_RU"><meta property="og:site_name" content="KodBilalWeb"><meta property="og:type" content="website">
<meta property="og:title" content="${title}"><meta property="og:description" content="${description}">
<meta property="og:image" content="${origin}/assets/share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="KodBilalWeb — сайты и приложения для бизнеса">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${origin}/assets/share.jpg"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${description}">
<link rel="preload" href="assets/manrope-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="style.css"><script type="module" src="app.js"></script>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Organization', name: 'KodBilalWeb', url: origin + '/', logo: origin + '/assets/icon.svg', telephone: '+79207619963', sameAs: ['https://t.me/kodbilalweb'] })}</script>
</head><body id="top"><a href="#main" class="skip">К содержанию</a>
<header class="header" id="header"><div class="container header__inner">${logo}
<nav class="nav" aria-label="Основная навигация">${links(false)}</nav>
<a class="btn btn--primary btn--sm header__cta" href="/#order-section">Обсудить проект</a>
<button class="burger" id="burger" aria-label="Открыть меню" aria-expanded="false" aria-controls="mobile-menu"><span></span></button></div></header>
<nav class="mobile-menu" aria-label="Мобильное меню" id="mobile-menu" inert>${links(true)}<a class="btn btn--primary" href="https://t.me/obscurantizm1" target="_blank" rel="noopener">Обсудить проект в Telegram</a></nav>
<main id="main">${html}</main>
<footer class="footer" id="contacts"><div class="container">${home ? socials : ''}
<div class="footer__bottom">${logo}<a href="#top">Наверх ↑</a><p class="kb-legal"><a href="privacy.html">Политика конфиденциальности</a><a href="privacy.html#cookies">Cookie</a><a href="${workspace}">Workspace ↗</a></p></div></div></footer>
${home ? help : ''}
<dialog aria-labelledby="consultant"><button class="close" aria-label="Закрыть">×</button><h2 id="consultant">ИИ-консультант</h2>
<p class="fine">Сообщения обрабатывает OpenAI. Не вводите личные данные и закрытую информацию. Проверяйте ответы с командой.</p>
<div id="messages" role="log"></div><p role="status" id="chatStatus"></p>
<form id="chat"><label>Вопрос о проекте<textarea maxlength="900" required rows="3" placeholder="Например, как принимать заказы из каталога?"></textarea></label>
<div class="actions"><button disabled>Спросить</button><button type="button" class="secondary" id="transfer" hidden>В заявку</button></div></form><a class="link" href="/#order-section">Связаться с командой ↗</a></dialog>
</body></html>\n`,
  )
}
function cover(p) {
  return p.id === 'workspace'
    ? `<div class="product"><div>Kod<span class="serif">Bilal</span>Web<br>Workspace</div></div>`
    : `<img loading="lazy" src="assets/${p.id}.webp" srcset="assets/${p.id}-preview.webp 720w, assets/${p.id}.webp 1440w" sizes="(max-width:640px) 90vw, 680px" width="1440" height="960" alt="Сайт — ${p.title}">`
}
function gallery() {
  return `<section class="wrap band" id="works">
 <div class="heading load"><h1>Порт<span class="serif accent">фолио</span></h1></div>
 <div class="filters" aria-label="Категории">${['Все', ...new Set(projects.map((p) => p.category))].map((c, i) => `<button aria-pressed="${!i}">${c}</button>`).join('')}</div>
 <div class="gallery">${projects.map((p) => `<a class="reveal work" href="${p.id}.html" data-category="${p.category}"><div class="cover">${cover(p)}</div><h2>${p.title} ${arrow}</h2><span>${p.industry} · ${p.kind}</span></a>`).join('')}</div></section>`
}
page(
  'index.html',
  'KodBilalWeb — разработка сайтов и веб-приложений для бизнеса',
  'Разрабатываем сайты от 10 000 ₽, интернет-магазины, CRM и веб-приложения. Посмотрите работы студии и оцените бюджет своего проекта.',
  homePage,
)
page(
  'portfolio.html',
  'Портфолио веб-студии KodBilalWeb',
  'Lash Мастерская, пять демосайтов и собственная платформа студии. Задачи, решения и реальные экраны.',
  gallery(),
)
for (const p of projects)
  page(
    p.id + '.html',
    p.title + ' — ' + p.industry + ' | KodBilalWeb',
    p.result,
    `
<article class="wrap case load"><div class="case-top"><a href="portfolio.html" class="link">← Портфолио</a>
${p.id === 'workspace' ? '' : `<a class="btn btn--primary btn--sm" href="${p.url}" target="_blank" rel="noopener">${p.id === 'lash' ? 'Открыть сайт' : 'Открыть демо'} ${arrow}</a>`}</div>
<small>${p.industry} · ${p.kind}</small><h1>${p.title}</h1>
<div class="split"><div><h2>Задача</h2><p>${p.goal}</p></div><div><h2>Решение</h2><p>${p.result}</p>${p.id === 'workspace' ? '<p>Node.js · Express · PostgreSQL</p>' : ''}</div></div>
${p.id === 'lash' ? '<a class="link" href="https://lash-masterskaya-v6.adaptableartichoke128.chatgpt.site/#reviews" target="_blank" rel="noopener">Отзывы на сайте салона ↗</a>' : ''}
${p.url.startsWith('demo-') ? `<a class="link" href="${p.url}#${p.id === 'atlas' ? 'top' : 'view'}" target="_blank" rel="noopener">Посмотреть в 3D ↗</a>` : ''}
<div class="devices">${cover(p)}${p.id === 'workspace' ? '' : `<img src="assets/${p.id}-mobile.webp" alt="${p.title} на телефоне" width="390" height="844">`}</div>
<div class="actions"><a class="btn btn--ghost" href="${p.url}" target="_blank" rel="noopener">${p.id === 'workspace' ? 'Вход для команды' : p.id === 'lash' ? 'Открыть сайт' : 'Открыть демо'} ${arrow}</a>${quote}</div></article>`,
  )
page(
  'privacy.html',
  'Обработка персональных данных | KodBilalWeb',
  'Политика конфиденциальности KodBilalWeb, согласие на обработку данных и контакты оператора.',
  `<article class="wrap policy"><h1>Политика конфиденциальности</h1><p>Оператор сайта kodbilalweb.ru — Гаджалиев Билал, физическое лицо. По вопросам обработки данных, получения копии, уточнения, удаления или отзыва согласия свяжитесь по телефону <a href="tel:+79207619963">+7 (920) 761-99-63</a> или в <a href="https://t.me/obscurantizm1">Telegram</a>.</p>
<h2 id="consent">Согласие на обработку данных</h2>
<p>Отмечая поле согласия и отправляя заявку, я разрешаю оператору собирать, записывать, хранить, уточнять, использовать и удалять мои имя, контакт, сведения о бизнесе, сайте, бюджете, сроках, задаче, пожеланиях и приложенном расчёте для связи со мной и подготовки предложения.</p>
<p>Обработка производится с применением средств автоматизации и без них, в том числе на сервере сайта и в закрытой системе студии уполномоченными участниками команды. Согласие действует до достижения указанной цели или отзыва по контактам выше. Затем данные удаляются, если закон не требует дальнейшего хранения.</p>
<h2>Внешние сервисы</h2><p>Копирование заявки не отправляет её студии. При самостоятельной отправке в мессенджер действуют правила выбранного сервиса. Вопросы в подключённом ИИ-чате передаются OpenAI для генерации ответа. Не указывайте там персональные или конфиденциальные сведения. История чата хранится в памяти вкладки. Поля заявки автоматически в чат не передаются.</p>
<h2 id="cookies">Cookie и безопасность</h2><p>Сайт не устанавливает рекламные или аналитические cookie. Для защиты от повторов и перегрузки сервер временно хранит хеши сетевых адресов и заявок, счётчики и время запросов. Содержимое заявок в технические журналы не записывается.</p></article>`,
)
write('robots.txt', 'User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ' + origin + '/sitemap.xml\n')
write(
  'sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.map((u) => '<url><loc>' + u + '</loc></url>').join('\n') +
    '</urlset>\n',
)
// Only rebuild our generated output. Retired case pages must not survive the next build.
rmSync(new URL('../dist/', import.meta.url), { recursive: true, force: true })
mkdirSync('dist', { recursive: true })
for (const file of [
  'assets',
  ...demos.map((p) => p.url),
  'CNAME',
  'style.css',
  'app.js',
  'pricing.js',
  'robots.txt',
  'sitemap.xml',
  ...urls.map((s) => s.slice(origin.length + 1) || 'index.html'),
])
  cpSync(file, 'dist/' + file, { recursive: true })
