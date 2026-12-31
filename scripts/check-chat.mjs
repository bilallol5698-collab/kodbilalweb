// Isolated one-shot deployment check. No access to orders, reviews or the shared DB.
import { consultant } from '../src/consultant.js'
let reserved = false
const ask = consultant(
  {
    YANDEX_CLOUD_API_KEY: process.env.YANDEX_CLOUD_API_KEY,
    AI_DAILY_REQUESTS: '1',
    AI_DAILY_RUB: '30',
  },
  fetch,
  (amount, input, output) => {
    if (input === null) {
      if (reserved || amount > 30000000) return false
      reserved = true
      console.info('KBW_CHECK reserve_micro_rub=' + amount)
      return true
    }
    console.info('KBW_CHECK input=' + input + ' output=' + output + ' micro_rub=' + amount)
    return amount <= 30000000
  },
)
if (!ask) console.warn('KBW_CHECK missing key')
else
  try {
    const text = await ask([
      {
        role: 'user',
        content: 'Какой сайт подойдёт салону красоты для онлайн-записи? Ответь одним предложением.',
      },
    ])
    console.info(
      'KBW_CHECK complete chars=' + text.length + ' relevant=' + /запис|салон|услуг|лендинг/i.test(text),
    )
  } catch (e) {
    console.warn(
      'KBW_CHECK failed status=' + Number(e.status || 0) + ' provider=' + Number(e.providerStatus || 0),
    )
  }
