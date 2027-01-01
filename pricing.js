// Модель для планирования, коэффициенты требуют утверждения перед запуском.
export const rules = {
  minimum: 10000,
  types: {
    Лендинг: 1,
    'Корпоративный сайт': 1.6,
    'Интернет-магазин': 2.3,
    'Веб-приложение': 2.5,
    'CRM-система': 2.6,
    'Внутренняя платформа': 2.6,
    Редизайн: 1,
  },
  design: { Базовый: 1, Индивидуальный: 1.35, Сложный: 1.7 },
  features: {
    'Онлайн-запись': 0.35,
    'Личный кабинет': 0.6,
    'База данных': 0.4,
    'ИИ-ассистент': 0.6,
    Интеграции: 0.4,
    'Техническая поддержка': 0.25,
  },
  extraPage: 0.12,
  spread: 0.35,
}
export const types = [
  ...Object.keys(rules.types),
  'Telegram-бот',
  'ИИ-ассистент',
  'Автоматизация',
  'Техническая поддержка',
  'Домены и хостинг',
  'Интеграции',
  'Нужна консультация',
]
export const deadlines = ['Обсудим', 'В течение месяца', 'Через 1–3 месяца', 'Позже']
export function estimate({ type, pages, design, features, deadline }) {
  if (
    !Object.hasOwn(rules.types, type) ||
    !Object.hasOwn(rules.design, design) ||
    !Number.isInteger(pages) ||
    pages < 1 ||
    pages > 100 ||
    !deadlines.includes(deadline) ||
    !Array.isArray(features) ||
    new Set(features).size !== features.length ||
    !features.every((k) => typeof k === 'string' && Object.hasOwn(rules.features, k)) ||
    typeof type !== 'string' ||
    typeof design !== 'string'
  )
    throw new Error('Проверьте параметры расчёта')
  const sum = priceLines({ type, pages, design, features }).reduce((n, [, cost]) => n + Number(cost), 0)
  const low = Math.max(rules.minimum, Math.round(sum / 500) * 500)
  return { low, high: Math.ceil((low * (1 + rules.spread)) / 500) * 500 }
}
// Shared with the itemised preview. Only estimate() accepts untrusted input.
export function priceLines({ type, pages, design, features }) {
  const base = rules.minimum * rules.types[type],
    extra = (pages - 1) * rules.extraPage * rules.minimum
  const lines = [[type, base]]
  if (extra) lines.push(['Дополнительные страницы', extra])
  if (rules.design[design] > 1)
    lines.push([design + ' дизайн', Math.round((base + extra) * (rules.design[design] - 1))])
  for (const feature of features)
    lines.push([feature, Math.round(rules.features[feature] * rules.minimum)])
  return lines
}
export const range = ({ low, high }) =>
  [low, high].map((v) => v.toLocaleString('ru-RU')).join(' – ') + ' ₽'
export function breakdown(data) {
  return [
    data.type,
    'Страниц — ' + data.pages,
    'Дизайн — ' + data.design,
    ...data.features,
    'Срок — ' + data.deadline,
    range(estimate(data)),
  ].join(' · ')
}
export function validContact(value) {
  return (
    /^(?:@[a-zA-Z][\w]{4,31}|https:\/\/t\.me\/[a-zA-Z]\w{4,31}|[^@\s<>]+@[^@\s<>]+\.[^@\s<>]+)$/.test(
      value,
    ) ||
    (/^\+?[\d ()-]+$/.test(value) && /^\d{10,15}$/.test(value.replace(/\D/g, '')))
  )
}

export const serviceExamples = new Map([
  ['landing', { type: 'Лендинг', pages: 1 }],
  ['company', { type: 'Корпоративный сайт', pages: 5 }],
  ['shop', { type: 'Интернет-магазин', pages: 8 }],
])
