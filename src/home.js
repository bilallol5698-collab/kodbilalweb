import { readFileSync } from 'node:fs'
import { stages } from './content.js'
import { calculator, contacts } from './forms.js'
const partial = (name) => readFileSync(new URL('./' + name + '.html', import.meta.url), 'utf8')
import { works, catalog, niches, archive } from './folders.js'
const processSection = `<section class="section" id="process"><div class="container">
<div class="section-head reveal"><span class="section-head__label"><b>05</b> — Как работаем</span><h2>От задачи <em>до запуска</em></h2><p>На каждом этапе обсуждаем результат и согласуем следующий шаг.</p></div>
<ol class="steps">${stages.map(([title, text], i) => `<li class="step reveal ${i === 2 ? 'step--key' : ''}" data-i="${i % 4}"><span class="step__num">0${i + 1}</span><div class="step-body"><h3>${title}</h3><p>${text}</p>${i === 2 ? '<span class="step__note">✓ Макет до оплаты</span>' : ''}</div></li>`).join('')}</ol>
</div></section>`
const about = `<section class="container faq-wrap studio-info" id="about">
<div class="faq-aside reveal"><div class="section-head"><span class="section-head__label"><b>06</b> — О студии</span><h2>Команда <span class="serif">KodBilalWeb</span></h2>
<p>Мы проектируем и внешнюю часть сайта, и рабочие инструменты команды. Например, посетитель выбирает время, а администратор видит новую запись в расписании.</p></div>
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
  catalog +
  niches +
  calculator +
  processSection +
  about +
  partial('faq') +
  contacts +
  archive
export const socials = partial('socials')
export const help = `<button class="kb-fab" type="button" aria-expanded="false" aria-controls="helper" aria-label="Задать вопрос"><i aria-hidden="true">?</i><span>Задать вопрос</span></button>
<aside id="helper" class="kb-chat" role="dialog" aria-label="Консультант" inert>
<div class="kb-h"><span class="av">K</span><span><b>Консультант</b><small>Справка по частым вопросам</small></span><button aria-label="Закрыть справку">×</button></div>
<div class="kb-ms" role="log"><div class="kb-m bot">Здравствуйте! Выберите вопрос о работе студии или откройте ИИ-консультанта.</div></div>
<div class="kb-q"><button data-chat>ИИ-консультант ↗</button></div></aside>`
