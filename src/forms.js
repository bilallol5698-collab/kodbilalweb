import { studioHours } from './studio.js'
import { rules, types, deadlines } from '../pricing.js'
const options = (list) => list.map((x) => '<option>' + x + '</option>').join('')
export const calculator = `
<section id="price" class="band"><div class="wrap split">
<div class="intro reveal"><div class="section-head"><span class="section-head__label">Стоимость</span><h2>Сколько стоит <em>проект?</em></h2></div>
<p>Разработка сайта от 10 000 ₽. Калькулятор даёт ориентир для планирования бюджета. Финальную смету согласуем после обсуждения.</p>
<p class="fine">Оценка предварительная. Желаемый срок не меняет диапазон. Домен, хостинг, регулярное сопровождение и внешние подписки обсуждаются отдельно.</p></div>
<form id="calc" class="surface reveal ym-hide-content ym-disable-keys ym-disable-submit"><div class="calc-top"><b id="progress">Шаг 1 из 3</b><button type="button" class="link" id="clearCalc">Сбросить</button></div><progress id="steps" max="3" value="1" aria-label="Этап расчёта"></progress><p id="preset" hidden></p>
<fieldset><legend>Что разрабатываем?</legend><label>Тип проекта<select name="type">${options(Object.keys(rules.types))}</select></label>
<label for="pages">Количество страниц или экранов</label><span class="counter"><button type="button" aria-label="Уменьшить число страниц" data-count="-1">−</button><input id="pages" type="number" min="1" max="100" required value="1" name="pages"><button type="button" aria-label="Увеличить число страниц" data-count="1">+</button></span></fieldset>
<fieldset hidden><legend>Дизайн и возможности</legend><label>Сложность дизайна<select name="design">${options(Object.keys(rules.design))}</select></label>
<div class="checks">${Object.keys(rules.features)
  .map((x) => `<label class="check"><input type="checkbox" name="features" value="${x}">${x}</label>`)
  .join('')}</div></fieldset>
<fieldset hidden><legend>Когда нужен запуск?</legend><label>Желаемый срок<select name="deadline">${options(deadlines)}</select></label><p id="recap"></p></fieldset>
<p id="composition"></p><details class="bill"><summary>Из чего складывается оценка</summary><dl id="bill"></dl><small>Показаны составляющие до округления. Верхняя граница учитывает запас на уточнение задачи.</small></details><div class="estimate">Предварительная оценка<output aria-live="polite"></output></div>
<div class="actions"><button type="button" class="secondary" id="back" hidden>Назад</button><button id="next">Далее →</button></div>
</form></div></section>`
export const contacts = `<section class="band wrap split" id="order-section">
<div class="intro reveal"><div class="section-head"><span class="section-head__label">Заявка</span><h2>Расскажите<br> <span class="serif">о задаче</span></h2></div>
<p>Заполните форму или свяжитесь с нами напрямую. Если уже есть сайт, пришлите ссылку — посмотрим, что можно сохранить.</p>
${studioHours()}
<div class="contact"><a href="tel:+79207619963">+7 (920) 761-99-63</a><a href="https://t.me/obscurantizm1">Написать в Telegram ↗</a><a href="https://wa.me/79207619963">WhatsApp ↗</a></div>
<button class="btn btn--ghost" data-chat>ИИ-консультант ↗</button></div>
<form id="order" class="ym-hide-content ym-disable-keys ym-disable-submit" method="post" action="/api/order">
<div class="fields">
<label>Имя *<input name="name" autocomplete="given-name" required minlength="2" maxlength="70"></label>
<label>Название бизнеса<input name="business" autocomplete="organization" maxlength="120"></label>
<label class="wide">Телефон, почта или Telegram *<input name="contact" placeholder="+7 900 000-00-00 или @username" required maxlength="160"></label>
<label>Тип проекта *<select name="type" required><option value="">Выберите тип</option>${options(types)}</select></label>
<label>Бюджет<input name="budget" maxlength="80" placeholder="Например, до 80 000 ₽"></label>
<label>Желаемые сроки<input name="deadline" maxlength="80"></label>
<label>Текущий сайт<input name="site" type="url" pattern="https?://.+" maxlength="500" placeholder="https://"></label>
<label class="wide">Описание задачи *<textarea name="task" required minlength="10" maxlength="3000" rows="4" placeholder="Что вы предлагаете и что должен сделать посетитель?"></textarea></label>
<label class="wide">Дополнительные пожелания<textarea name="notes" rows="2" maxlength="1200"></textarea></label></div>
<label hidden>Оставьте пустым<input name="fax" autocomplete="off" tabindex="-1"></label>
<div id="attachment" hidden><p></p><a class="link" href="#price" id="amend">Изменить расчёт</a> <button class="link" type="button">Убрать расчёт</button></div>
<label class="check"><input type="checkbox" name="consent" required><span>Даю <a href="privacy.html#consent" target="_blank" rel="noopener">согласие на обработку персональных данных</a> для ответа на заявку *</span></label>
<p class="fine" id="availability">Для отправки через сайт нужен JavaScript и подключённый сервер. Также можно написать в Telegram.</p>
<div class="actions"><button type="submit" disabled>Отправить заявку ↗</button><button class="secondary" id="copy" type="button">Скопировать заявку</button></div>
<p role="status" id="feedback"></p><textarea aria-label="Текст для ручного копирования" hidden readonly id="manual"></textarea></form></section>`
