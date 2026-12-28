import { readFileSync } from 'node:fs'
import { projects, services, stages } from './content.js'
import { calculator, contacts } from './forms.js'
const partial = (name) => readFileSync(new URL('./' + name + '.html', import.meta.url), 'utf8')
const featured = [
  ['lash', 'xl', 'Lash Мастерская', 'Салон красоты · Онлайн-запись'],
  ['atlas', 'l', 'АТЛАС', '3D · Проекты домов'],
  ['sera', 'l', 'Sera', 'Меню · Зал в 3D · Бронь'],
  ['smena', 'xl', 'Смена', 'Каталог · Сумка в 3D · Примерка'],
  ['bereg', 'xl', 'Берег', 'Квартиры в 3D · Ипотека'],
  ['legche', 'l', 'Легче', 'Врачи · Модель в 3D · Запись'],
]
const works = `<section class="section" id="works"><div class="container">
<div class="section-head reveal"><span class="section-head__label"><b>01</b> — Мои работы</span>
<h2>Сайты, которые <span class="serif">можно попробовать</span></h2>
<p>Клиентский проект в разработке и пять демосайтов. В демо можно выбрать квартиру, покрутить дом или собрать заказ. Данные не отправляются.</p></div>
<div class="works" id="works-grid">${featured
  .map(([id, size, title, chips], i) => {
    const p = projects.find((item) => item.id === id)
    return `<article class="work reveal ${size ? 'work--' + size : ''}" data-i="${i % 3}">
 <a class="work__cover" href="${p.url}" target="_blank" rel="noopener" aria-label="Открыть сайт — ${title}${i ? '' : ', в разработке'}">
 <img src="assets/${id}-preview.webp" srcset="assets/${id}-preview.webp 720w, assets/${id}.webp 1440w" sizes="(max-width: 639px) 90vw, (max-width: 899px) 44vw, 640px" width="1440" height="960" loading="lazy" decoding="async" alt="">
 ${i ? '' : '<span class="work__tag-top work__tag-top--accent">В разработке</span>'}</a>
 <div class="work__body"><span class="work__meta">${p.industry} · ${p.id === 'lash' ? 'Клиентский проект' : 'Демо'}</span><h3 class="work__title">${title}</h3>
 <p class="work__desc">${p.result}</p><ul class="chips">${chips
   .split(' · ')
   .map((x) => '<li>' + x + '</li>')
   .join('')}</ul>
 <div class="work__foot"><a class="link-btn" href="${p.url}" target="_blank" rel="noopener">${p.id === 'lash' ? 'Посмотреть сайт' : 'Открыть демо'} <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg></a>
 <a href="${id}.html" class="link" aria-label="Подробнее о проекте ${title}">Подробнее</a></div></div></article>`
  })
  .join('')}</div>
<div class="more"><a class="btn btn--ghost" href="portfolio.html">Все проекты и Workspace →</a></div></div></section>`
const catalog = `<section id="services" class="section"><div class="container faq-wrap">
<div class="faq-aside reveal"><div class="section-head"><span class="section-head__label"><b>03</b> — Услуги</span>
<h2>Чем можем <span class="serif">помочь</span></h2><p>От первой страницы о вашем бизнесе до системы, в которой команда ведёт заказы.</p></div>
<a class="btn btn--primary" href="#price">Рассчитать стоимость ↓</a></div>
<div class="faq">${services.map(([title, text], i) => `<div class="faq__item reveal"><button class="faq__q" aria-expanded="false" aria-controls="service-${i}">${title}<span class="faq__icon" aria-hidden="true"></span></button><div class="faq__a" id="service-${i}"><div><p>${text}</p></div></div></div>`).join('')}</div>
</div></section>`
const processSection = `<section class="section" id="process"><div class="container">
<div class="section-head reveal"><span class="section-head__label"><b>05</b> — Как я работаю</span><h2>Восемь шагов <span class="serif">без сюрпризов</span></h2><p>Вы всегда знаете, что происходит с проектом и что получите на каждом этапе.</p></div>
<ol class="steps">${stages.map(([title, text], i) => `<li class="step reveal ${i === 2 ? 'step--key' : ''}" data-i="${i % 4}"><span class="step__num">0${i + 1}</span><div class="step-body"><h3>${title}</h3><p>${text}</p>${i === 2 ? '<span class="step__note">✓ Макет до оплаты</span>' : ''}</div></li>`).join('')}</ol>
</div></section>`
const about = `<section class="container faq-wrap studio-info" id="about">
<div class="faq-aside reveal"><div class="section-head"><span class="section-head__label"><b>06</b> — О студии</span><h2>Команда <span class="serif">KodBilalWeb</span></h2>
<p>Я собрал команду, чтобы заниматься обеими сторонами проекта. Для клиента — удобная запись или покупка. Для бизнеса — инструменты, чтобы вести заказы и отвечать вовремя.</p></div>
<a class="link" href="workspace.html">Наш продукт Workspace →</a></div>
<div id="team">${[
  ['Билал', 'Основатель и руководитель KodBilalWeb, веб-разработчик'],
  ['Сеня', 'Веб-разработка и дизайн'],
  ['Глеб', 'Поиск клиентов и развитие клиентской базы'],
]
  .map(
    ([name, role], i) =>
      `<div class="member reveal" data-i="${i}"><h3 class="serif">${name}</h3><p>${role}</p></div>`,
  )
  .join('')}</div></section>`
export const homePage =
  partial('hero') +
  works +
  partial('spheres') +
  catalog +
  calculator +
  processSection +
  about +
  partial('faq') +
  contacts
export const socials = partial('socials')
export const help = `<button class="kb-fab" type="button" aria-expanded="false" aria-controls="helper" aria-label="Задать вопрос"><i aria-hidden="true">?</i><span>Задать вопрос</span></button>
<aside id="helper" class="kb-chat" role="dialog" aria-label="Консультант" inert>
<div class="kb-h"><span class="av">K</span><span><b>Консультант</b><small>Справка по частым вопросам</small></span><button aria-label="Закрыть справку">×</button></div>
<div class="kb-ms" role="log"><div class="kb-m bot">Здравствуйте! Выберите вопрос о работе студии или откройте ИИ-консультанта.</div></div>
<div class="kb-q"><button data-chat>ИИ-консультант ↗</button></div></aside>`
