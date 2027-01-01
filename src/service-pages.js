import { estimate, range, serviceExamples } from '../pricing.js'
import { arrow, preview } from './folders.js'
import { projects } from './content.js'

export const serviceNames = new Map([
  ['sites.html', 'Разработка сайтов под ключ'],
  ['telegram-bots.html', 'Разработка Telegram-ботов'],
])
const formats = [
  [
    'landing',
    'Одна услуга или акция. На одной странице посетитель видит предложение, примеры и форму заявки.',
  ],
  [
    'company',
    'Несколько направлений. У каждого своя страница с условиями, примерами работ и контактами специалиста.',
  ],
  [
    'shop',
    'Покупатель сравнивает товары, выбирает вариант и оформляет заказ. Оплату, доставку и обмен с системой учёта обсуждаем отдельно.',
  ],
]
const priceRows = formats
  .map(([key, copy]) => {
    const { type, pages } = serviceExamples.get(key)
    const cost = range(estimate({ type, pages, design: 'Базовый', features: [], deadline: 'Обсудим' }))
    return `<section class="offer-row"><h3>${type}</h3><p>${copy}</p><div><strong>${cost}</strong><a class="line-link" href="/?format=${key}#price">Изменить расчёт · ${pages} стр. ${arrow}</a></div></section>`
  })
  .join('')
const back = '<a class="line-link" href="/#services">← Все услуги</a>'
const botLink = '<a class="line-link" href="telegram-bots.html">Разработка Telegram-ботов ↗</a>'
const sitesLink = '<a class="line-link" href="sites.html">Сайты под ключ ↗</a>'
const botOrder =
  '<a class="btn btn--primary" href="/?format=bot#order-section">Обсудить бота ' + arrow + '</a>'
const webOrder = '<a class="btn btn--primary" href="/#order-section">Заказать сайт ' + arrow + '</a>'
export const servicePages = [
  {
    file: 'sites.html',
    title: 'Сайт под ключ от 10 000 ₽ — заказать в KodBilalWeb',
    description:
      'Сравните стоимость лендинга, корпоративного сайта и интернет-магазина. Примеры расчёта, этапы разработки и сайт салона с онлайн-записью.',
    html: `<article class="container inner-page offer">
 ${back}
 <div class="offer-lead">
 <div><h1>Сайты под ключ <em>для бизнеса</em></h1>
 <p>Разработка от 10 000 ₽. Проектируем путь от первого знакомства с услугой до заявки, собираем сайт и проверяем его на телефонах и компьютерах.</p>
 <div class="actions">${webOrder}<a class="line-link" href="#formats">Сравнить цены ↓</a></div></div>
 <a class="offer-work" href="lash.html">${preview(
   projects.find((p) => p.id === 'lash'),
   true,
 )}<span>Выбор мастера и онлайн-запись · Lash Мастерская ↗</span></a>
 </div>
 <section id="formats"><h2>Сколько стоит <em>сайт?</em></h2>
 <p>Три примера из калькулятора студии. В каждом выбран базовый дизайн без дополнительных функций. Меняйте число страниц и добавляйте нужные опции. Итоговую цену согласуем после обсуждения задачи.</p>
 ${priceRows}</section>
 <section class="offer-end"><h2>Что входит <em>в работу</em></h2><div>
 <p>Начинаем с ваших услуг и вопросов клиентов. Согласуем структуру и макет, затем разработаем страницы, настроим формы и проверим, куда приходят заявки.</p>
 <p>После вашего одобрения опубликуем сайт и передадим доступы. Домен и хостинг оформляем на вас. Расходы на них, сторонние сервисы и поддержку обсуждаем отдельно.</p>
 <p>Чтобы оценить срок, пришлите список услуг и укажите, какие материалы уже есть. Если нужен приём заявок в Telegram, добавьте это в описание.</p>
 <div class="actions">${webOrder}${botLink}</div></div></section></article>`,
  },
  {
    file: 'telegram-bots.html',
    title: 'Разработка Telegram-ботов для бизнеса — KodBilalWeb',
    description:
      'Закажите Telegram-бота для записи, приёма заказов и уведомлений. Показываем, как передавать заявки с сайта в Telegram и что нужно для оценки стоимости.',
    html: `<article class="container inner-page offer">
 ${back}
 <div class="offer-lead">
 <div><h1>Разработка <em>Telegram-ботов</em></h1>
 <p>Бот может уточнить детали заказа, принять запрос на запись или передать менеджеру заявку с сайта. Выбираем сценарий под работу вашей команды.</p>
 <div class="actions">${botOrder}<a class="line-link" href="#scope">Как оценить стоимость ↓</a></div></div>
 <section class="offer-flow"><h2>Как приходят заявки <em>в KodBilalWeb</em></h2>
 <ol><li><b>Сайт</b>Посетитель описывает задачу и при желании прикладывает расчёт.</li>
 <li><b>Сервер</b>Проверяет поля и передаёт заявку боту.</li>
 <li><b>Telegram</b>Билал получает сообщение в личном чате. Сайт показывает подтверждение после успешной отправки.</li></ol></section>
 </div>
 <section><h2>Где начать <em>диалог?</em></h2>
 <section class="offer-row"><h3>На сайте</h3><p>Если форма уже есть, клиенту не нужно переходить в мессенджер. Бот уведомит сотрудника о новой заявке.</p><div>${sitesLink}</div></section>
 <section class="offer-row"><h3>В Telegram</h3><p>Для записи на услугу бот уточнит филиал и желаемое время. Если свободные окна ведутся вручную, запись подтвердит администратор.</p><div><a class="line-link" href="/?format=bot#order-section">Описать сценарий ↗</a></div></section>
 </section>
 <section class="offer-end" id="scope"><h2>Цена <em>и сроки</em></h2><div>
 <p>Оцениваем разработку бота отдельно. На стоимость влияют число сценариев, роли сотрудников и интеграции с CRM, оплатой или календарём.</p>
 <p>Для расчёта опишите один типичный заказ. Где клиент начинает диалог? Какие данные нужно собрать? Кто получает результат и где его сохраняет?</p>
 <p>Пример задачи для заявки — «Клиент выбирает услугу и дату. Администратор получает запрос, проверяет расписание и подтверждает запись».</p>
 <div class="actions">${botOrder}<a class="line-link" href="https://t.me/obscurantizm1">Написать Билалу ↗</a></div></div></section></article>`,
  },
]
