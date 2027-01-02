import { projects, services } from './content.js'
export const showcase = projects.filter((p) => p.id !== 'workspace')
export const arrow =
  '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 19 19 5M5 5h14v14"/></svg>'
const tab =
  '<svg viewBox="0 0 32 25" width="26" height="21" aria-hidden="true"><path d="M1 22V3q0-2 2-2h10l4 4h12q2 0 2 2v15q0 2-2 2H3q-2 0-2-2Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M2 23 1 11q0-1 1-1h28q1 0 1 1l-1 12z" fill="none" stroke="currentColor" stroke-width="2"/></svg>'
const caption = (title) => `<div class="kicker">${tab} ${title}</div>`
export function preview(p, eager = false) {
  const loading = eager ? '' : 'loading="lazy"'
  return `<span class="mount tone-${p.id}"><span class="screen"><img ${loading} src="assets/${p.id}-preview.webp" srcset="assets/${p.id}-preview.webp 720w, assets/${p.id}.webp 1440w" sizes="(max-width:760px) 80vw, 55vw" width="1440" height="960" alt="${p.title} на компьютере"></span><span class="phone"><img ${loading} src="assets/${p.id}-mobile.webp" ${p.id === 'lash' ? 'srcset="assets/lash-phone.webp 160w, assets/lash-mobile.webp 390w" sizes="(max-width:760px) 18vw, 15vw"' : ''} alt="${p.title} на телефоне" width="390" height="844"></span></span>`
}
const types = [
  'Спортивная обувь',
  'Салон красоты',
  'Архитектура',
  'Ресторан',
  'Магазин одежды',
  'Недвижимость',
  'Стоматология',
]
export const works = `<section class="container section" id="works">
<div class="section-top"><div>${caption('Портфолио')}<h2>Семь <em>проектов</em></h2></div>
<a class="line-link" href="portfolio.html">Все кейсы ${arrow}</a></div>
<div class="showroom">
<div class="exhibits">${showcase
  .map(
    (p, i) => `<article id="project-${i}" class="exhibit" ${i ? 'hidden' : ''}>
<a class="display-link" href="${p.id}.html" aria-label="Кейс ${p.title}">${preview(p)}</a>
<div class="exhibit-notes"><div><small>${p.kind}</small><h3>${p.title}</h3></div>
<a class="line-link" target="_blank" rel="noopener" href="${p.url}">На сайт ${arrow}</a></div>
<p>${p.result}</p>
<a class="line-link" href="${p.id}.html">Открыть кейс ${arrow}</a></article>`,
  )
  .join('')}</div>
<div class="archive-list" role="group" aria-label="Выбрать проект">
${showcase.map((p, i) => `<button data-project="${i}" aria-controls="project-${i}" aria-pressed="${!i}"><span>0${i + 1}</span><span>${p.title}<small>${types[i]} · ${p.id === 'lash' ? 'Клиентский проект' : 'Демо'}</small></span>${arrow}</button>`).join('')}
<a class="line-link" href="/obsidian/">OBSIDIAN DETAILING · 3D-демо ↗</a>
<a class="line-link" data-archive aria-haspopup="dialog" href="portfolio.html">${tab} Открыть папку проектов</a>
</div></div></section>`
export const archive = `<dialog id="archive" aria-labelledby="archive-title">
<div class="viewer-head"><div class="kicker">${tab} Портфолио <span id="position"></span></div><button aria-label="Закрыть папку" class="dismiss">×</button></div>
<div id="slide" aria-live="polite"></div>
<div class="viewer-controls"><button data-shift="-1" aria-label="Предыдущий проект">←</button><div class="thumbs">${showcase.map((p, i) => `<button data-thumb="${i}" aria-label="${p.title}"><img width="720" height="480" loading="lazy" src="assets/${p.id}-preview.webp" alt=""></button>`).join('')}</div><button data-shift="1" aria-label="Следующий проект">→</button></div>
</dialog>`

const groups = [
  ['Сайты под ключ', 'Представить услугу и получать заявки', [0, 1, 11], 'Лендинг'],
  ['Интернет-магазины', 'Дать покупателю пройти от каталога до заказа', [2, 12], 'Интернет-магазин'],
  ['Веб-приложения', 'Запустить личный кабинет или онлайн-сервис', [3], 'Веб-приложение'],
  ['Автоматизация', 'Сократить ручную работу с заказами', [8, 6], 'Автоматизация'],
  ['ИИ-ассистенты', 'Отвечать на вопросы по базе знаний', [7], 'ИИ-ассистент'],
  ['CRM и внутренние системы', 'Собрать клиентов и задачи в одном месте', [4, 5], 'CRM-система'],
  ['Редизайн и поддержка', 'Упростить путь к покупке и обновить сайт', [9, 10], 'Редизайн'],
]
export const catalog = `<section class="service-room section" id="services"><div class="container">
${caption('Услуги')}<h2>Что мы <em>разрабатываем</em></h2>
<div class="actions service-paths"><a class="line-link" href="sites.html">Сайты под ключ от 10 000 ₽ ${arrow}</a><a class="line-link" href="telegram-bots.html">Разработка Telegram-ботов ${arrow}</a></div>
<div class="files">${groups
  .map(
    (
      [name, benefit, sections, type],
      i,
    ) => `<div class="faq__item service-file"><h3><button class="faq__q" aria-controls="service-${i}" aria-expanded="false">${tab}<span>${name}</span><small>${benefit}</small><span class="faq__icon" aria-hidden="true"></span></button></h3>
<div id="service-${i}" class="faq__a"><div><div class="details">${Array.isArray(sections) ? sections.map((i) => `<p><b>${services[i][0]}</b>${services[i][1]}</p>`).join('') : ''}</div><a class="line-link" data-inquiry="${type}" href="#order-section">Обсудить задачу ${arrow}</a></div></div></div>`,
  )
  .join('')}</div></div></section>`

const sectors = [
  [
    'Красота',
    'lash',
    'Запись к мастеру',
    'Покажите работы и стоимость процедур. Клиент сам подберёт мастера и перейдёт к свободным окнам в вашем сервисе записи.',
    'Лендинг',
    1,
    ['Онлайн-запись'],
  ],
  [
    'Рестораны',
    'sera',
    'Выбор столика',
    'Соберите меню с ценами, фотографии зала и выбор времени на одной странице. Гость заранее укажет число человек.',
    'Лендинг',
    1,
    ['Онлайн-запись'],
  ],
  [
    'Торговля',
    'smena',
    'Заказ из каталога',
    'Фильтры, карточки с вариантами товара, корзина и доставка. Свяжем остатки с вашей системой учёта.',
    'Интернет-магазин',
    5,
    ['Интеграции'],
  ],
  [
    'Недвижимость',
    'bereg',
    'Подбор квартиры',
    'Дайте покупателю сравнить планировки, посчитать платёж и выбрать время показа.',
    'Веб-приложение',
    4,
    ['База данных', 'Онлайн-запись'],
  ],
  [
    'Медицина',
    'legche',
    'Выбор специалиста',
    'Свяжите перечень услуг и прайс с профилями врачей и расписанием приёмов.',
    'Корпоративный сайт',
    4,
    ['Онлайн-запись'],
  ],
  [
    'Архитектура',
    'atlas',
    'Знакомство с проектом',
    'Покажите дома в объёме. Дайте сравнить решения, узнать состав проекта и договориться о встрече.',
    'Корпоративный сайт',
    4,
    [],
  ],
  [
    'Услуги для бизнеса',
    'workspace',
    'Работа с заявками',
    'Свяжите входящие обращения с задачами команды. Менеджер видит историю переговоров, руководитель — загрузку сотрудников.',
    'CRM-система',
    3,
    ['База данных', 'Личный кабинет'],
  ],
]
export const niches = `<section class="container section" id="spheres">${caption('Решения по отраслям')}<h2>Ваша <em>сфера</em></h2>
<div class="sectors" role="group" aria-label="Направление бизнеса">${sectors.map(([name], i) => `<button data-sector="${i}" aria-pressed="${!i}" aria-controls="sector-${i}">${name}</button>`).join('')}</div>
${sectors
  .map(([name, projectId, title, description, type, pages, features], i) => {
    const project = projects.find((item) => item.id === projectId)
    if (!project) throw Error('Unknown sector project ' + projectId)
    return `<article class="solution" id="sector-${i}" ${i ? 'hidden' : ''}>
<div><h3>${title}</h3><p>${description}</p><small>В расчёте · ${type}</small>
<a class="btn btn--primary" href="#price" data-preset="${type}" data-pages="${pages}" data-features="${Array.isArray(features) ? features.join('|') : ''}" data-name="${name}">Рассчитать проект ${arrow}</a></div>
<a class="sample tone-${project.id}" href="${project.id}.html">${project.id === 'workspace' ? '<img loading="lazy" src="assets/workspace.webp" alt="Экран входа в Workspace" width="1280" height="840">' : `<img loading="lazy" width="720" height="480" src="assets/${project.id}-preview.webp" alt="">`}<span>Кейс · ${project.title} ${arrow}</span></a></article>`
  })
  .join('')}</section>`

const panel = (
  id,
  name,
  content,
) => `<dialog class="directory" id="${id}" aria-labelledby="${id}-heading">
<div class="viewer-head"><h2 id="${id}-heading">${tab} ${name}</h2><button class="dismiss" aria-label="Закрыть папку">×</button></div>
${content}</dialog>`
export const directories =
  panel(
    'capabilities',
    'Услуги',
    groups
      .map(
        ([name, benefit], i) =>
          `<a href="#service-${i}" data-jump="${i}"><span>${name}<small>${benefit}</small></span>${arrow}</a>`,
      )
      .join('') + '<a href="#spheres">Подобрать по отрасли ↓</a>',
  ) +
  panel(
    'people',
    'Студия',
    [
      ['about', 'Команда', 'Кто отвечает за ваш проект'],
      ['workspace', 'Workspace', 'Как мы организуем работу'],
      ['process', 'Этапы', 'От первого разговора до поддержки'],
      ['faq', 'Вопросы', 'Стоимость, сроки и условия'],
      ['order-section', 'Обсудить проект', 'Оставить заявку или написать напрямую'],
    ]
      .map(
        ([id, title, sub]) => `<a href="#${id}"><span>${title}<small>${sub}</small></span>${arrow}</a>`,
      )
      .join(''),
  )
