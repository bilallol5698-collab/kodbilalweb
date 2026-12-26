import { writeFileSync as write, cpSync, mkdirSync } from 'node:fs'
import { services, stages, projects, workspace } from './content.js'
import { calculator, contacts } from './forms.js'
const origin = 'https://kodbilalweb.ru'
const logo = '<a class="logo" href="/" aria-label="KodBilalWeb — главная">Kod<em>Bilal</em>Web</a>'
const nav = [
  ['top', 'Главная'],
  ['services', 'Услуги'],
  ['works', 'Портфолио'],
  ['price', 'Стоимость'],
  ['team', 'Команда'],
  ['about', 'О студии'],
  ['contacts', 'Контакты'],
]
const arrow =
  '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M5 19 19 5M5 5h14v14"/></svg>'
const quote = `<a class="btn" href="/#contacts">Обсудить проект ${arrow}</a>`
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
<link rel="canonical" href="${url}"><meta name="theme-color" content="#faf9f4">
<link rel="icon" href="assets/icon.svg" type="image/svg+xml">
<meta property="og:url" content="${url}"><meta property="og:locale" content="ru_RU"><meta property="og:site_name" content="KodBilalWeb"><meta property="og:type" content="website">
<meta property="og:title" content="${title}"><meta property="og:description" content="${description}">
<meta property="og:image" content="${origin}/assets/share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="KodBilalWeb — сайты и приложения для бизнеса">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${origin}/assets/share.jpg"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${description}">
<link rel="preload" href="assets/manrope-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="style.css"><script type="module" src="app.js"></script>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Organization', name: 'KodBilalWeb', url: origin + '/', logo: origin + '/assets/icon.svg', telephone: '+79207619963', sameAs: ['https://t.me/kodbilalweb'] })}</script>
</head><body id="top"><a href="#main" class="skip">К содержанию</a>
<header><div class="wrap bar">${logo}<nav id="nav" aria-label="Разделы">${nav.map(([id, text]) => `<a href="/#${id}">${text}</a>`).join('')}</nav>${quote}<button class="burger" aria-controls="nav" aria-expanded="false" aria-label="Меню"><span></span></button></div></header>
<main id="main">${html}</main>
<footer><div class="wrap">${logo}<a href="privacy.html">Конфиденциальность</a><a href="${workspace}">Workspace ↗</a><a href="#top">Наверх ↑</a></div></footer>
<dialog aria-labelledby="consultant"><button class="close" aria-label="Закрыть">×</button><h2 id="consultant">ИИ-консультант</h2>
<p class="fine">Сообщения обрабатывает OpenAI. Не вводите личные данные и закрытую информацию. Проверяйте ответы с командой.</p>
<div id="messages" role="log"></div><p role="status" id="chatStatus"></p>
<form id="chat"><label>Вопрос о проекте<textarea maxlength="900" required rows="3" placeholder="Например, как принимать заказы из каталога?"></textarea></label>
<div class="actions"><button disabled>Спросить</button><button type="button" class="secondary" id="transfer" hidden>В заявку</button></div></form><a class="link" href="/#contacts">Связаться с командой ↗</a></dialog>
</body></html>\n`,
  )
}
const slides = ['kolokolnya', 'blackline', 'time-out', 'velo'].map((id) =>
  projects.find((p) => p.id === id),
)
const hero = `<section class="wrap hero">
<div class="intro"><small class="tag">Веб-студия KodBilalWeb</small>
<h1>Создаём сайты<br>и приложения<br><em>для бизнеса</em></h1>
<p>Мы — команда веб-разработчиков и дизайнеров. Делаем лендинги, интернет-магазины и CRM, автоматизируем работу с клиентами.</p>
<div class="price">Разработка от <strong>10 000 ₽</strong></div>
<div class="actions">${quote}<a class="btn secondary" href="#works">Смотреть работы <span aria-hidden="true">↓</span></a></div></div>
<figure aria-label="Примеры работ"><div class="studio"><img src="assets/studio.webp" srcset="assets/studio-small.webp 800w, assets/studio.webp 1402w" sizes="(max-width:940px) 90vw, (max-width:1680px) 44vw, 760px" alt="" width="1402" height="1122" fetchpriority="high">
${slides.map(({ id, title }, i) => `<a class="screen" href="${id}.html" ${i ? 'hidden' : ''}><img ${i ? 'data-src' : 'src'}="assets/${i ? id : 'coffee'}.webp" width="1440" height="960" alt="Проект — ${title}"></a>`).join('')}</div>
<figcaption><div aria-live="polite">${slides.map(({ title, id, industry }, i) => `<a href="${id}.html" ${i ? 'hidden' : ''}><b>${title}</b><span> · &nbsp;${industry}</span></a>`).join('')}</div>
<div class="controls"><span>01 / 04</span><button aria-label="Предыдущий проект">←</button><button aria-label="Следующий проект">→</button></div></figcaption></figure></section>`
function cover(p) {
  return p.id === 'workspace'
    ? `<div class="product"><div>Kod<em>Bilal</em>Web<br>Workspace</div></div>`
    : `<img loading="lazy" src="assets/${p.id}.webp" width="1440" height="960" alt="Сайт — ${p.title}">`
}
function gallery(full = false) {
  return `<section class="wrap band" id="works">
<div class="heading">${full ? '<h1>Портфолио</h1>' : '<h2>Избранные <em>работы</em></h2><a class="link" href="portfolio.html">Все проекты ' + arrow + '</a>'}</div>
${full ? `<div class="filters" aria-label="Категории">${['Все', ...new Set(projects.map((p) => p.category))].map((c, i) => `<button aria-pressed="${!i}">${c}</button>`).join('')}</div>` : ''}
<div class="gallery">${projects
    .slice(0, full ? projects.length : 3)
    .map(
      (p) =>
        `<a href="${p.id}.html" data-category="${p.category}"><div class="cover">${cover(p)}</div><h3>${p.title} ${arrow}</h3><span>${p.industry} · ${p.kind}</span></a>`,
    )
    .join('')}</div></section>`
}
const rows = (list) =>
  list
    .map(
      ([name, desc], i) =>
        `<details><summary><span>${String(i + 1).padStart(2, '0')}</span>${name}</summary><p>${desc}</p></details>`,
    )
    .join('')
const about = `<section class="wrap split band" id="about"><div><small>О студии</small><h2>Kod<em>Bilal</em>Web</h2></div>
<div><p class="lead">Мы проектируем сайты и рабочие инструменты для бизнеса. На одной стороне — клиент, который хочет записаться или купить товар. На другой — команда, которой нужно обработать заказ.</p>
<p>Поэтому в начале проекта разбираем оба сценария. Обсуждаем, как человек попадёт на сайт, что увидит после отправки формы и кто внутри компании получит заявку.</p>
<a class="link" href="#process">Как проходит разработка ↓</a></div></section>
<section class="wrap band split" id="team"><h2>Команда</h2>
<div class="people">${[
  ['Билал', 'Основатель и руководитель KodBilalWeb, веб-разработчик'],
  ['Сеня', 'Веб-разработка и дизайн'],
  ['Глеб', 'Поиск клиентов и развитие клиентской базы'],
]
  .map(([n, r]) => `<div><h3>${n}</h3><span>${r}</span></div>`)
  .join('')}</div></section>
<section class="band wrap" id="process"><h2>Этапы <em>работы</em></h2><ol>${stages.map(([title, text], i) => `<li><em>0${i + 1}</em><h3>${title}</h3><p>${text}</p></li>`).join('')}</ol></section>
<section id="faq" class="wrap band split"><div><h2>Вопросы</h2><button class="secondary" data-chat>ИИ-консультант ↗</button></div><div>${rows(
  [
    [
      'Что подготовить к первой встрече?',
      'Расскажите о вашем продукте, клиентах и задаче сайта. Если есть логотип, фотографии, каталог или примеры — пригодятся и они.',
    ],
    [
      'Чем лендинг отличается от корпоративного сайта?',
      'Лендинг ведёт к одному действию на одной странице. Для нескольких направлений, филиалов и большой базы материалов стоит обсудить многостраничный сайт.',
    ],
    [
      'Как узнать сроки и стоимость?',
      'Для первой оценки используйте калькулятор. После обсуждения фиксируем стоимость, этапы и сроки в договоре.',
    ],
    [
      'У кого останутся доступы?',
      'Домен и хостинг оформляем на ваше имя. После сдачи проекта передаём вам доступы.',
    ],
  ],
)}</div></section>`
page(
  'index.html',
  'KodBilalWeb — разработка сайтов и веб-приложений для бизнеса',
  'Разрабатываем сайты от 10 000 ₽, интернет-магазины, CRM и веб-приложения. Посмотрите работы студии и оцените бюджет своего проекта.',
  hero +
    gallery() +
    `<section class="band wrap split" id="services"><div><small>Услуги</small><h2>Чем можем<br><em>помочь</em></h2><a class="link" href="#price">Рассчитать стоимость ↓</a></div><div>${rows(services)}</div></section>` +
    calculator +
    about +
    contacts,
)
page(
  'portfolio.html',
  'Портфолио веб-студии KodBilalWeb',
  'Сайты сферы услуг, каталоги, приложения и собственные продукты KodBilalWeb. Задачи, решения и реальные экраны.',
  gallery(true),
)
for (const p of projects)
  page(
    p.id + '.html',
    p.title + ' — ' + p.industry + ' | KodBilalWeb',
    p.result,
    `
<article class="wrap case"><a href="portfolio.html" class="link">← Портфолио</a>
<small>${p.industry} · ${p.kind}</small><h1>${p.title}</h1>
<div class="split"><div><h3>Задача</h3><p>${p.goal}</p></div><div><h3>Решение</h3><p>${p.result}</p>${p.id === 'workspace' ? '<p>Node.js · Express · PostgreSQL</p>' : ''}</div></div>
<div class="devices">${cover(p)}${p.id === 'workspace' ? '' : `<img src="assets/${p.id}-mobile.webp" alt="${p.title} на телефоне" width="390" height="844">`}</div>
<div class="actions"><a class="btn secondary" href="${p.url}" target="_blank" rel="noopener">${p.id === 'workspace' ? 'Вход для команды' : 'Открыть сайт'} ${arrow}</a>${quote}</div></article>`,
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
mkdirSync('dist', { recursive: true })
for (const file of [
  'assets',
  'CNAME',
  'style.css',
  'app.js',
  'pricing.js',
  'robots.txt',
  'sitemap.xml',
  ...urls.map((s) => s.slice(origin.length + 1) || 'index.html'),
])
  cpSync(file, 'dist/' + file, { recursive: true })
