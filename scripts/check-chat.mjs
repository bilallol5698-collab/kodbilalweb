import { consultant } from '../src/consultant.js'

const ask = consultant(process.env, fetch)
if (!ask) {
  console.error('Нет полной серверной конфигурации. Запрос не отправлен.')
  process.exitCode = 1
} else {
  try {
    const answer = await ask([{ role: 'user', content: 'Чем студия может помочь салону красоты?' }])
    console.log('Получен ответ Yandex AI Studio, символов', answer.length)
  } catch (error) {
    console.error('Проверка не пройдена', error.status || 'Ошибка соединения или формата')
    process.exitCode = 1
  }
}
