// Standalone demo pages. No back-end or third-party requests.
const photo = (i, label) => `<div class="photo p${i}" role="img" aria-label="${label}"></div>`
const control = (key, label) => `<button data-action="${key}">${label}</button>`
const header = (brand, links, cta) =>
  `<header><a class="brand" href="#top">${brand}</a><nav>${links}</nav>${cta}</header>`
const section = (id, title, body) =>
  `<section class="block" id="${id}"><h2>${title}</h2>${body}</section>`
const tabs = (list) =>
  `<div class="tabs">${list.map((c, i) => `<button data-tab="${i}" aria-pressed="${!i}">${c}</button>`).join('')}</div>`
const reserve = control('table', 'Забронировать стол ↗')
const consult = control('appointment', 'Записаться ↗')
const pages = {
  sera: `${header('Sera<span>.</span>', '<a href="#menu">Меню</a><a href="#about">Траттория</a><a href="#visit">Как попасть</a>', reserve)}
<section class="feast"><div class="copy"><small>Trattoria italiana &nbsp; / &nbsp; с 12 до 23</small>
<h1>Паста <i>ручной</i><br>работы</h1><p>Замешиваем тесто каждое утро. Раскатываем, режем и подаём с соусом из печёных томатов.</p><a class="button" href="#menu">Смотреть меню ↓</a></div>
<figure>${photo(0, 'Паппарделле с томатами')}<figcaption>01 / 03 &nbsp; Паппарделле</figcaption><div class="arrows">${control('prev', '←')}${control('next', '→')}</div></figure></section>
${section('menu', 'К столу', tabs(['Всё меню', 'Закуски', 'Паста', 'Десерты', 'Напитки']) + '<div class="dishes" id="items"></div>')}
<section id="about" class="room">${photo(5, 'Зал траттории')}<div><small>За одним столом</small><h2>Добрый вечер, <i>buona sera!</i></h2><p>У окна — столики на двоих, в центре зала — длинный стол для друзей. Выберите любимое место заранее.</p>
<p id="visit">Пн — Вс &nbsp; 12:00–23:00<br>Москва, переулок Солнца, 8 · демоадрес</p>${reserve}</div></section>`,
  smena: `${header('СМЕНА<span>®</span>', '<a href="#collection">Коллекция</a><a href="#delivery">Доставка</a>', `<div class="shop-actions">${control('saved', '♡ <span>0</span>')}${control('cart', 'Корзина [<span>0</span>]')}</div>`)}
<section class="look">${photo(0, 'Ветровка из синего нейлона')}<div class="type"><small>DROP 01 &nbsp; / &nbsp; ГОРОДСКАЯ ФОРМА</small><h1>ВЕТЕР<br>В ЛИЦО</h1>
<p>Шесть вещей для прохладных утр, пересадок и длинных прогулок.</p><a class="button" href="#collection">К КОЛЛЕКЦИИ ↘</a><button class="sku" data-buy="0">01 &nbsp; / &nbsp; Ветровка «Вектор» &nbsp; +</button></div></section>
${section('collection', 'ВЕЩИ <sup>06</sup>', tabs(['Всё', 'Верх', 'Низ', 'Аксессуары']) + '<div class="products" id="items"></div>')}
${section('delivery', 'ДОСТАВКА', `<details><summary>Как получить заказ?</summary><p>Самовывоз — бесплатно. Доставка курьером по городу — 450 ₽. Выберите способ в корзине.</p></details><details><summary>Как выбрать размер?</summary><p>Измерьте обхват груди и талии. Таблица размеров доступна в карточке каждой вещи. Все модели свободного кроя.</p></details>`)}`,
  bereg: `${header('<span>◒</span> Берег', '<a href="#flats">Квартиры</a><a href="#finance">Ипотека</a>', control('compare', 'Сравнение · <span>0</span>'))}
<section class="estate"><div><small>Агентство недвижимости &nbsp; / &nbsp; Москва</small><h1>Жить <i>ближе</i><br>к воде</h1><p>От компактной студии у парка до пентхауса с террасой. Подберите квартиру рядом с набережной.</p><a href="#flats" class="button">Выбрать квартиру ↓</a></div>${photo(0, 'Жилой дом с панорамными окнами')}</section>
${section(
  'flats',
  'Квартиры в продаже',
  `<div class="search"><label>Комнаты<select id="rooms"><option value="">Все варианты</option><option>Студия</option><option>1</option><option>2</option><option>3</option></select></label>
<label>Бюджет до <output id="ceiling">45 млн ₽</output><input type="range" min="10" max="45" value="45" id="budget"></label>
<label>Сортировка<select id="sort"><option>Сначала дешевле</option><option>Сначала дороже</option><option>По площади</option></select></label>${control('reset', 'Сбросить')}</div><div class="apartments" id="items"></div>`,
)}
${section('finance', 'План покупки', `<div class="loan"><div><label>Квартира<select id="flat"></select></label><label>Первый взнос, %<input id="down" type="number" value="25" min="0" max="99"></label><label>Ставка в год, %<input id="rate" type="number" min="0" max="50" step=".1" value="12"></label><label>Срок, лет<input id="years" type="number" value="20" min="1" max="40"></label></div><div><small>Ежемесячный платёж</small><output id="payment"></output><p>Пример расчёта равными платежами без страховки и комиссий. Условия банка могут отличаться.</p></div></div>`)}`,
  legche: `${header('<span>◡</span> легче', '<a href="#services">Услуги и цены</a><a href="#team">Врачи</a><a href="#office">Клиника</a>', consult)}
<section class="smile"><div><small>Стоматология для взрослых</small><h1>Улыбаться<br>станет <i>легче</i></h1><p>На первой встрече выслушаем, расскажем о вариантах лечения и вместе составим план.</p>${control('appointment', 'Выбрать время ↗')}<a href="#services">Смотреть цены ↓</a></div>${photo(0, 'Портрет улыбающейся девушки')}</section>
${section('services', 'Услуги <i>и цены</i>', '<div id="items"></div>')}
${section('team', 'Знакомьтесь, <i>врачи</i>', `<div class="team">${['Анна Ветрова', 'Михаил Лесин'].map((name, i) => `<article>${photo(i + 1, 'Демонстрационный портрет специалиста')}<div><h3>${name}</h3><p>${i ? 'Стоматолог-ортопед' : 'Стоматолог-терапевт'}</p><button data-doctor="${i}">На приём ↗</button></div></article>`).join('')}</div>`)}
<section id="office" class="office">${photo(3, 'Кабинет стоматолога')}<div><h2>Первый визит</h2><p>Заложите полчаса на знакомство с врачом. Если у вас есть снимки и прошлый план лечения, возьмите их с собой.</p>${consult}</div></section>`,
  atlas: `${header('АТЛАС<span>⁺</span>', '<a href="#projects">Проекты</a><a href="#bureau">Бюро</a>', '<a href="#projects">Все дома ↓</a>')}
<section class="drawing"><div class="caption"><small>Бюро частной архитектуры</small><h1 id="house">Дом<br>у сосен</h1><p id="spec"></p><div class="arrows">${control('prev', '←')}<span id="counter">01 / 03</span>${control('next', '→')}</div></div>
<div class="model"><canvas id="scene" tabindex="0" aria-label="3D-модель дома. Вращайте перетаскиванием или стрелками влево и вправо."></canvas>
<div class="tools">${control('explode', 'Разобрать по этажам')}${control('rotate', 'Повернуть ↻')}</div></div></section>
<div class="ruler"><span>Аксонометрия &nbsp; / &nbsp; 3D</span><span>Вращайте модель пальцем или мышью ↔</span></div>
${section('projects', 'Три дома', '<div id="items"></div>')}
${section('bureau', 'Бюро АТЛАС', '<p>Проектируем дома вокруг участка. Наблюдаем за светом, отмечаем деревья и видовые точки. Затем собираем объём, находим место для каждой комнаты и проверяем, как меняется вид из окна.</p>')}`,
}
export function renderDemo({ id, title, industry }) {
  return `<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} — ${industry} | Демо KodBilalWeb</title><meta name="robots" content="noindex,follow">
<link rel="icon" href="assets/icon.svg"><link rel="stylesheet" href="assets/demos.css"><script type="module" src="assets/demos.js"></script>
</head><body class="${id}" id="top"><div class="notice" role="banner"><a href="${id}.html">← KodBilalWeb</a><span>Демо · без отправки данных</span></div>
<main>${pages[id]}</main>
<footer><span>${title} · Демонстрационный проект<br>Все цены, имена и предложения условны.</span><a href="portfolio.html">Ещё работы студии ↗</a></footer>
<dialog aria-labelledby="modal-heading"><button aria-label="Закрыть" class="close">×</button><div id="panel"></div></dialog>
</body></html>`
}
