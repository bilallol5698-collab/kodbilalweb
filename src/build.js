import {servicePages} from './service-pages.js'
import { renderDemo } from './demos.js'
import { homePage, socials, help } from './home.js'
import { writeFileSync as write, cpSync, mkdirSync, rmSync } from 'node:fs'
import { projects, workspace } from './content.js'

import { icons, origin, structured } from './metadata.js'
import { preview, arrow } from './folders.js'
// Optional public HTTPS origin of a separate order server for GitHub Pages.
const apiOrigin = process.env.PUBLIC_ORDER_ORIGIN ?? 'https://kodbilalweb-orders.onrender.com'
if (apiOrigin && (!apiOrigin.startsWith('https://') || new URL(apiOrigin).origin !== apiOrigin))
  throw Error('Expected an HTTPS origin without a trailing slash')
const logo =
  '<a class="logo" href="/" aria-label="KodBilalWeb — главная"><svg viewBox="0 0 70 66" aria-hidden="true" fill="currentColor"><path d="M1 2H18V64H1ZM22 28 45 2H67L39 32 68 64H45L22 38Z"/></svg>KodBilalWeb</a>'
const nav = [
  ['works', 'Портфолио'],
  ['services', 'Услуги'],
  ['price', 'Стоимость'],
  ['about', 'Студия'],
  ['contacts', 'Контакты'],
]
const links = (mobile) =>
  (mobile
    ? [
        ...nav.slice(0, 2),
        ['spheres', 'Решения по отраслям'],
        nav[2],
        ['process', 'Этапы'],
        ['workspace', 'Workspace'],
        nav[3],
        ['reviews', 'Отзывы'],
        ['faq', 'Вопросы'],
        nav[4],
      ]
    : [...nav.slice(0,4), ['reviews','Отзывы'], nav[4]]
  )
    .map(([id, label]) => `<a href="/#${id}">${label}</a>`)
    .join('')
const quote = `<a class="btn btn--primary" href="/#order-section">Обсудить проект ${arrow}</a>`
const demos = projects.filter((p) => p.url.startsWith('demo-'))
for (const p of demos) write(p.url, renderDemo(p))
const urls = []
function page(file, title, description, html) {
  const home = file === 'index.html'
  const url = origin + '/' + (home ? '' : file)
  const cardTitle = home ? 'KodBilalWeb — разработка сайтов для бизнеса' : title
  const cardDescription = home
    ? 'Современные сайты под ключ, Telegram-боты и цифровые решения для бизнеса. Разработка от 10 000 ₽.'
    : description
  const cardImage = origin + (home ? '/assets/kodbilalweb-og-v4.jpg' : '/assets/share.jpg')
  const consent = home || file === 'privacy.html'
  const missing = file === '404.html'
  if (!missing) urls.push(url)
  const markup = `<!doctype html>
<html lang="ru"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><meta name="description" content="${description}">
${missing ? '<meta name="robots" content="noindex,follow">' : `<link rel="canonical" href="${url}">`}<meta name="theme-color" content="${home ? '#fbf7ed' : '#f7f7f2'}">
${icons}
<meta property="og:url" content="${url}"><meta property="og:locale" content="ru_RU"><meta property="og:site_name" content="KodBilalWeb"><meta property="og:type" content="website">
<meta property="og:title" content="${cardTitle}"><meta property="og:description" content="${cardDescription}">
<meta property="og:image" content="${cardImage}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${home ? cardTitle : 'KodBilalWeb — сайты и приложения для бизнеса'}">${home ? '<meta property="og:image:type" content="image/jpeg">' : ''}
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${cardImage}"><meta name="twitter:title" content="${cardTitle}"><meta name="twitter:description" content="${cardDescription}">
<link rel="preload" href="assets/manrope-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/manrope-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
${
  home
    ? `<link rel="preload" href="assets/cormorant-garamond-cyrillic-wght-italic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/cormorant-garamond-latin-wght-italic.woff2" as="font" type="font/woff2" crossorigin>`
    : ''
}
${home && apiOrigin ? `<meta name="kbw-order-origin" content="${apiOrigin}">` : ''}<link rel="modulepreload" href="pricing.js">
${consent ? '<link rel="preload" as="script" href="assets/metrika.js">' : ''}<link rel="stylesheet" href="style.css"><script type="module" src="app.js"></script>${home?'<script type="module" src="assets/reviews.js"></script>':''}
${missing ? '' : `<script type="application/ld+json">${structured(file, title, description, projects)}</script>`}
</head><body id="top"${home ? ' class="studio-home"' : ''}><a href="#main" class="skip">К содержанию</a>
${consent ? `<aside hidden id="analytics-choice" aria-label="Настройки аналитики">
<div class="analytics-content"><p>Разрешить Яндекс Метрике использовать cookie и записывать действия на главной странице через Вебвизор? <a href="privacy.html#cookies">Подробнее</a></p>
<div><button type="button" data-choice="no">Отказаться</button><button type="button" data-choice="yes">Разрешить</button></div></div></aside><script src="assets/metrika.js"></script>` : ''}<header class="header" id="header"><div class="container header__inner">${logo}
<nav class="nav" aria-label="Основная навигация">${links(false)}</nav>
<a class="btn btn--primary btn--sm header__cta" href="https://t.me/obscurantizm1" target="_blank" rel="noopener">Написать в Telegram ${arrow}</a>
<button class="burger" id="burger" aria-label="Открыть меню" aria-expanded="false" aria-controls="mobile-menu"><span></span></button></div></header>
<nav class="mobile-menu" aria-label="Мобильное меню" id="mobile-menu" inert>${links(true)}<a class="btn btn--primary" href="/#order-section">Оставить заявку ${arrow}</a><a class="btn btn--primary" href="https://t.me/obscurantizm1" target="_blank" rel="noopener">Написать в Telegram ↗</a></nav>
<main id="main">${html}</main>
<footer class="footer" id="contacts"><div class="container">${home ? socials : ''}
${consent ? '<button hidden id="analytics-settings" aria-controls="analytics-choice" type="button">Настроить cookie</button>' : ''}<div class="footer__bottom">${logo}<a href="#top">Наверх ↑</a><p class="kb-legal"><a href="privacy.html">Политика конфиденциальности</a><a href="privacy.html#cookies">Cookie</a><a href="${workspace}">Workspace ↗</a></p></div></div></footer>
${home ? help : ''}
</body></html>\n`
  // 404 may be served for any nested URL. Root file references without a base element.
  write(file, missing ? markup.replace(/(src|href)="(?![a-z]+:|#|\/)/g, '$1="/') : markup)
}
function cover(p, eager = false) {
  return p.id === 'workspace'
    ? `<div class="product"><img ${eager ? '' : 'loading="lazy"'} src="assets/workspace.webp" width="1280" height="840" alt="Публичный экран входа KodBilalWeb Workspace"></div>`
    : preview(p, eager)
}
const tags = {
  pressure: ['Модель P-01 в 3D', 'Разборка по слоям', 'Выбор цветов и имени', 'Экспорт в PNG'],
  lash: ['Каталог и прайс', 'Выбор мастера', 'Запись в YCLIENTS', 'Букет в 3D'],
  atlas: ['Три модели домов', 'Разбор по этажам', 'Расчёт по площади', 'Выбор встречи'],
  sera: ['Меню с фильтрами', 'Трёхмерная рассадка', 'Подбор столика', 'Сохранение выбора'],
  smena: ['Варианты цвета в 3D', 'Избранное', 'Корзина и доставка', 'Запись на примерку'],
  bereg: ['Подбор жилья', 'Сравнение квартир', '3D-планировки', 'Расчёт ипотеки'],
  legche: ['Прайс', 'Расписание', 'Профили врачей', 'Учебная модель в 3D'],
  workspace: ['Проекты и задачи', 'Работа с клиентами', 'Отчёты сотрудников', 'Роли сотрудников'],
}
const art = {
  pressure: 'При прокрутке камера приближается к шнуровке, сетке и подошве. В конфигураторе модель можно вращать пальцем и сразу видеть, как меняется обувь.',
  lash: 'Светлый интерьер и живые фотографии работ дополняет объёмный букет. На телефоне запись доступна с первого экрана.',
  atlas:
    'Проект дома можно рассмотреть по этажам. Спокойный фон оставляет в центре внимания архитектуру и пропорции здания.',
  sera: 'Тёплый фон и крупные фотографии блюд задают тон меню. В модуле бронирования сервировка меняется вместе с числом гостей.',
  smena:
    'Сетка построена вокруг фотографий одежды. Цвета сумки можно примерить прямо на модели, не покидая страницу.',
  bereg:
    'Карточки квартир удобно сравнивать по площади и цене. Объёмная планировка помогает оценить, сколько места займёт мебель.',
  legche:
    'Информация о лечении и специалистах собрана рядом с записью. Объёмную модель можно повернуть пальцем на экране телефона.',
  workspace:
    'На публичном экране доступна только авторизация. Клиентские базы, задачи и отчёты видят сотрудники с соответствующими правами.',
}
function caseArt(p) {
  if (p.id === 'workspace') return cover(p, true)
  return `<div class="case-switch" role="group" aria-label="Вид проекта">${['Оба экрана', 'Компьютер', 'Телефон'].map((name, i) => `<button data-view="${i}" aria-pressed="${!i}" aria-controls="case-art">${name}</button>`).join('')}</div>
  <div id="case-art" data-mode="0">${cover(p, true)}</div>`
}
const group = (p) => (p.id === 'lash' ? 'Клиентские' : p.id === 'workspace' ? 'Продукты' : 'Демо')
function gallery() {
  return `<section class="container inner-page" id="works">
<div class="kicker">KodBilalWeb / Проекты</div><h1>Портфолио<sup>${String(projects.length + 1).padStart(2, '0')}</sup></h1>
<div class="filters" role="group" aria-label="Тип работы">${['Все', 'Клиентские', 'Демо', 'Продукты'].map((c, i) => `<button aria-pressed="${!i}">${c}</button>`).join('')}<label>Сфера<select id="industry"><option value="">Все направления</option>${projects.map((p) => `<option value="${p.id}">${p.industry}</option>`).join('')}<option value="obsidian">Автомобильный детейлинг</option></select></label></div>
<div class="gallery"><a class="work" href="/obsidian/" data-category="Демо" data-case="obsidian"><span class="mount tone-pressure"><span class="screen"><img loading="lazy" src="/obsidian/desktop.webp" width="1440" height="900" alt="OBSIDIAN DETAILING на компьютере"></span><span class="phone"><img loading="lazy" src="/obsidian/mobile.webp"  alt="OBSIDIAN DETAILING на телефоне" width="390" height="844"></span></span><h2>OBSIDIAN DETAILING ${arrow}</h2><small>Детейлинг · 3D-конфигуратор · Демонстрационная работа</small></a>${projects.map((p) => `<a class="work" href="${p.id}.html" data-category="${group(p)}" data-case="${p.id}">${cover(p)}<h2>${p.title} ${arrow}</h2><small>${p.industry} · ${p.kind}</small></a>`).join('')}</div>
</section>`
}
page(
  'index.html',
  'Разработка сайтов для бизнеса от 10 000 ₽ | KodBilalWeb',
  'Веб-студия KodBilalWeb создаёт сайты под ключ, интернет-магазины и Telegram-ботов. Посмотрите проекты, рассчитайте стоимость сайта и обсудите задачу с Билалом.',
  homePage,
)
for (const service of servicePages) page(service.file, service.title, service.description, service.html)
page(
  'portfolio.html',
  'Портфолио KodBilalWeb — сайты, магазины и веб-приложения',
  'Lash Мастерская, шесть демосайтов и собственная платформа студии. Задачи, решения и реальные экраны.',
  gallery(),
)
for (const p of projects)
  page(
    p.id + '.html',
    p.title + ' — ' + p.industry + ' | KodBilalWeb',
    p.result,
    `
<article class="container case inner-page"><div class="case-top"><a href="portfolio.html" class="link">← Все проекты</a>
${p.id === 'workspace' ? '' : `<a target="_blank" rel="noopener" class="btn btn--primary btn--sm" href="${p.url}">${p.id === 'lash' ? 'Открыть сайт' : 'Открыть демо'} ${arrow}</a>`}</div>
<p class="kicker">${p.kind}</p><h1>${p.title}</h1>
<p class="industry">${p.industry} · ${p.id === 'workspace' ? 'Node.js, Express, PostgreSQL' : ['lash', 'pressure'].includes(p.id) ? 'React, TypeScript, Three.js' : 'HTML, CSS, JavaScript, Canvas'}</p>
${caseArt(p)}
<div class="case-info"><div><h2>Задача</h2><p>${p.goal}</p></div><div><h2>Решение</h2><p>${p.result}</p></div><div><h2>Интерфейс</h2><p>${art[p.id]}</p></div></div>
<ul class="tags">${tags[p.id].map((t) => `<li>${t}</li>`).join('')}</ul>
${p.id === 'lash' ? `<p>Проект на согласовании. Внешняя запись через YCLIENTS настоящая. <a class="link" href="${p.url}#reviews" target="_blank" rel="noopener">Отзывы на сайте салона ↗</a></p>` : ''}
${p.url.startsWith('demo-') ? `<p>Учебный пример. Данные не отправляются, оплата и запись не выполняются. <a class="link" href="${p.url}#${p.id === 'atlas' ? 'top' : 'view'}" target="_blank" rel="noopener">Посмотреть в 3D ↗</a></p>` : ''}
<div class="actions"><a class="btn btn--ghost" href="${p.url}" target="_blank" rel="noopener">${p.id === 'workspace' ? 'Вход для команды' : p.id === 'lash' ? 'Открыть сайт' : 'Открыть демо'} ${arrow}</a>${quote}</div>
<a class="next-case" href="${projects[(projects.indexOf(p) + 1) % projects.length].id}.html"><small>Следующий проект</small> ${projects[(projects.indexOf(p) + 1) % projects.length].title} →</a></article>`,
  )
page(
  'privacy.html',
  'Обработка персональных данных | KodBilalWeb',
  'Политика конфиденциальности KodBilalWeb, согласие на обработку данных и контакты оператора.',
  `<article class="wrap policy"><h1>Политика конфиденциальности</h1><p>Оператор сайта kodbilalweb.ru — Гаджалиев Билал, физическое лицо. По вопросам обработки данных, получения копии, уточнения, удаления или отзыва согласия свяжитесь по телефону <a href="tel:+79207619963">+7 (920) 761-99-63</a> или в <a href="https://t.me/obscurantizm1">Telegram</a>.</p>
<h2 id="consent">Согласие на обработку данных</h2>
<p>Отмечая поле согласия и отправляя заявку, я разрешаю оператору собирать, записывать, хранить, уточнять, использовать и удалять мои имя, контакт, сведения о бизнесе, сайте, бюджете, сроках, задаче, пожеланиях и приложенном расчёте для связи со мной и подготовки предложения.</p>
<p>Обработка производится с применением средств автоматизации и без них, в том числе на сервере сайта и в закрытой системе студии уполномоченными участниками команды. Согласие действует до достижения указанной цели или отзыва по контактам выше. Затем данные удаляются, если закон не требует дальнейшего хранения.</p>
<h2>Внешние сервисы</h2><p>Если форма сообщает об отправке в Telegram, сервер передаёт поля заявки и расчёт через бота в личный чат руководителя студии. Копирование заявки не отправляет её студии. При самостоятельной отправке в мессенджер действуют правила выбранного сервиса. При отправке вопроса в ИИ-чате сервер передаёт до девяти последних сообщений диалога в Yandex AI Studio для генерации ответа DeepSeek. Не указывайте там персональные или конфиденциальные сведения. История чата хранится в памяти вкладки. Поля заявки автоматически в чат не передаются.</p>
<h2 id="reviews-policy">Отзывы</h2><p>Оставляя отзыв, вы разрешаете Билалу Гаджалиеву сохранить имя или псевдоним, оценку и текст в Supabase, передать их в личный чат руководителя через Telegram для проверки и после одобрения показать на сайте всем посетителям вместе с датой публикации. Не указывайте контакты, сведения о других людях и закрытые данные проекта. Можно использовать псевдоним.</p><p>До одобрения отзыв на сайте не отображается. Опубликованный отзыв доступен до удаления. Чтобы отозвать согласие или исправить отзыв, <a href="https://t.me/obscurantizm1">напишите Билалу в Telegram</a> и укажите подпись и текст отзыва.</p>
<h2 id="cookies">Cookie и безопасность</h2><p>На главной странице с вашего разрешения работает Яндекс Метрика (счётчик № 114915410). Cookie помогают оценить посещаемость, а Вебвизор записывает действия на странице, включая клики и прокрутку. Мы используем эти данные, чтобы улучшать сайт. Яндекс получает сведения о посещении, браузере и устройстве. Для форм и чатов включено скрытие содержимого. <a href="https://yandex.ru/legal/confidential/" rel="noopener" target="_blank">Политика Яндекса</a>.</p>
<p>Выбор хранится в этом браузере до его изменения или очистки данных сайта. Отказ не мешает пользоваться сайтом и отправлять заявки. Изменить решение можно внизу этой страницы или главной в настройках cookie. Отзыв согласия останавливает дальнейший сбор данных.</p><p> Для защиты от повторов и перегрузки сервер временно хранит хеши сетевых адресов и заявок, счётчики и время запросов. Содержимое заявок в технические журналы не записывается.</p></article>`,
)
page(
  '404.html',
  'Страница не найдена | KodBilalWeb',
  'Вернуться к проектам студии.',
  `<section class="inner-page container missing"><p class="kicker">Ошибка 404</p><h1>Папка не найдена</h1><p>Возможно, страница переехала или в ссылке опечатка.</p><div class="actions"><a class="btn btn--primary" href="/">На главную</a><a href="/portfolio.html" class="line-link">Портфолио ${arrow}</a></div></section>`,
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
  'obsidian',
  'salon',
  'pressure',
  ...demos.map((p) => p.url),
  'CNAME',
  'favicon.ico',
  'favicon.svg',
  '404.html',
  'style.css',
  'app.js',
  'pricing.js',
  'robots.txt',
  'sitemap.xml',
  ...urls.map((s) => s.slice(origin.length + 1) || 'index.html'),
])
  cpSync(file, 'dist/' + file, { recursive: true })
