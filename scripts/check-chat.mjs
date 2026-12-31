// Isolated one-shot deployment check. No access to orders, reviews or the shared DB.
import { consultant } from '../src/consultant.js'
let reserved = false
const ask = consultant(
  {
    YANDEX_CLOUD_API_KEY: process.env.YANDEX_CLOUD_API_KEY,
    AI_DAILY_REQUESTS: '1',
    AI_DAILY_RUB: '30',
  },
  async (url, opts) => {
    try {
      const r=await fetch(url, opts)
      const data=await r.clone().json().catch(()=>null)
      const code=String(data?.error?.code||'none').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,40)
      const message=String(data?.error?.message||data?.message||'').toLowerCase()
      const tags=['permission','scope','forbidden','denied','quota','token','limit','billing','balance','instruct','not supported','model','folder','invalid','signature','access','authorization','api key','role','unsupported','required','organization','expired','project','account','disabled','reasoning','stream','parameter','store','temperature','input','unknown','json','moderation'].filter(k=>message.includes(k))
      console.info('KBW_CHECK http='+r.status+' state='+(['failed','incomplete','completed','queued'].includes(data?.status)?data.status:'other')+' usage='+Boolean(data?.usage)+' error='+code+' hints='+tags.join(','))
      return r
    } catch(e) {
      console.warn('KBW_CHECK transport='+String(e.cause?.code||'unknown').replace(/[^A-Z_0-9]/g,'').slice(0,40))
      throw e
    }
  },
  (amount, input, output) => {
    if (input === null) {
      if (reserved || amount > 26676700) return false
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
        content: 'Какой сайт выбрать для одной услуги? Ответь кратко.',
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
