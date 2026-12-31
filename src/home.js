import { readFileSync } from 'node:fs'
import { stages } from './content.js'
import { calculator, contacts } from './forms.js'
const partial = (name) => readFileSync(new URL('./' + name + '.html', import.meta.url), 'utf8')
import { works, catalog, niches, archive, directories } from './folders.js'
const processSection = `<section class="section" id="process"><div class="container">
<div class="section-head reveal"><span class="section-head__label">Как работаем</span><h2>От задачи <em>до запуска</em></h2><p>На каждом этапе обсуждаем результат и согласуем следующий шаг.</p></div>
<ol class="steps">${stages.map(([title, text], i) => `<li class="step reveal ${i === 2 ? 'step--key' : ''}" data-i="${i % 4}"><span class="step__num">0${i + 1}</span><div class="step-body"><h3>${title}</h3><p>${text}</p>${i === 2 ? '<span class="step__note">✓ Макет до оплаты</span>' : ''}</div></li>`).join('')}</ol>
</div></section>`
const about = `<section class="container faq-wrap studio-info" id="about">
<div class="faq-aside reveal"><div class="section-head"><span class="section-head__label">О студии</span><h2>Команда <span class="serif">KodBilalWeb</span></h2>
<p>Над проектом вместе работают разработчики и дизайнер. Мы обсуждаем задачу напрямую, показываем прототип и остаёмся на связи после запуска.</p></div>
<a class="link" href="#workspace">Наш продукт Workspace ↓</a>
<div class="founder-note"><h3>Обо мне</h3><p>Я Билал Гаджалиев. Основал KodBilalWeb, руковожу командой и сам разрабатываю сайты. Если у вас пока только идея, расскажите, как устроена ваша работа. Вместе определим, что стоит запустить первым.</p>
<a class="link" href="https://t.me/obscurantizm1" target="_blank" rel="noopener">Написать мне в Telegram ↗</a></div></div>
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
const workspaceSection = `<section class="studio-system section" id="workspace">
<div class="container">
<div><p class="kicker">Свой продукт</p><h2>KodBilalWeb <em>Workspace</em></h2>
<p>Внутри студии мы ведём проекты в одной системе. От первого обращения клиента до отчёта о выполненной работе.</p>
<dl>
<dt>Клиенты</dt><dd>Ведём потенциальных клиентов и отслеживаем обращения.</dd>
<dt>Проекты</dt><dd>Разбиваем работу на задачи и назначаем ответственных.</dd>
<dt>Отчёты</dt><dd>Сотрудники отмечают, что сделано по проектам.</dd>
</dl>
<a class="line-link" href="workspace.html">Подробнее о платформе ↗</a></div>
<figure><img loading="lazy" src="assets/workspace.webp" width="1280" height="840" alt="Вход в KodBilalWeb Workspace на фоне зелёных гор">
<figcaption>Экран входа · доступ по приглашению <a href="https://workspace.kodbilalweb.ru/" rel="noopener" target="_blank">Вход для команды ↗</a></figcaption></figure></div></section>`
export const homePage =
  partial('hero') +
  works +
  catalog +
  niches +
  calculator +
  processSection +
  about +
  workspaceSection +
  partial('reviews') +
  partial('faq') +
  contacts +
  archive +
  directories
export const socials = partial('socials')
export const help = `<button class="kb-fab" type="button" aria-expanded="false" aria-controls="helper" aria-label="Задать вопрос"><i aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M21 11.5a9 9 0 0 1-12.8 8.2L3 21l1.5-5A9 9 0 1 1 21 11.5Z"/><path d="M7.5 11.5h1.7m2 0h1.7m2 0h1.7"/></svg></i><span>Задать вопрос</span></button>
<aside id="helper" class="kb-chat ym-hide-content ym-disable-keys" role="dialog" aria-label="Консультант" inert>
<div class="kb-h"><span class="av" aria-hidden="true">K</span><span><b>ИИ-консультант</b><small>DeepSeek · Яндекс</small></span><button aria-label="Закрыть чат">×</button></div>
<div class="kb-ms" role="log" aria-label="Переписка"><div class="kb-m bot">Чем могу помочь?</div></div>
<div class="kb-bar"><button id="topics" aria-expanded="true" aria-controls="kb-topics">Быстрые ответы</button><a href="https://t.me/obscurantizm1" target="_blank" rel="noopener">Билал ↗</a><button id="transfer" hidden>В заявку ↗</button></div>
<div class="kb-q" id="kb-topics"></div>
<div id="chatStatus" role="status"></div>
<form id="chat"><textarea required rows="1" maxlength="900" aria-label="Вопрос консультанту" placeholder="Напишите вопрос…" aria-describedby="chatNote"></textarea><button disabled aria-label="Отправить"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V4m-7 7 7-7 7 7"/></svg></button></form>
<small id="chatNote">Не указывайте личные данные</small></aside>`
