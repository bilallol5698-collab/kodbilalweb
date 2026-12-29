/** @returns {any} */
const $ = (selector) => document.querySelector(selector)
const all = (selector) => Array.from(document.querySelectorAll(selector))
const modal = $('dialog'),
  panel = $('#panel'),
  items = $('#items')
const money = (n) => Math.round(n).toLocaleString('ru-RU') + ' ₽'
const image = (i) => `<div class="photo p${i}"></div>`
const options = (list) => list.map((x) => `<option>${x}</option>`).join('')
const select = (key, label, list) =>
  `<label>${label}<select name="${key}">${options(list)}</select></label>`
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const actions = new Map()
function listen(command, handler) {
  actions.set(command, handler)
}
function button(action, text) {
  return `<button data-action="${action}">${text}</button>`
}
function show(title, html) {
  panel.innerHTML = `<h2 id="modal-heading" tabindex="-1">${title}</h2>${html}`
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
  $('#modal-heading').focus({ preventScroll: true })
}
$('.close').onclick = () => modal.close()
listen('done', () => modal.close())
document.addEventListener('click', (e) => {
  if (!(e.target instanceof Element)) return
  const target = e.target.closest('button')
  if (!target) return
  for (const [key, value] of Object.entries(target.dataset)) {
    if (key === 'action') actions.get(value)?.()
    else actions.get(key)?.(Number(value), target)
  }
})
function tabs(render) {
  listen('tab', (index, el) => {
    for (const btn of all('[data-tab]')) btn.setAttribute('aria-pressed', String(btn === el))
    render(index)
  })
  render(0)
}
const kind = document.body.className
let variant = 0,
  paintModel
function configure(labels) {
  const choose = (i) => {
    variant = i
    for (const btn of all('[data-variant]'))
      btn.setAttribute('aria-pressed', String(+btn.dataset.variant === i))
    $('#selection').textContent = labels[i]
    paintModel?.(i)
  }
  listen('variant', choose)
  choose(0)
  const canvas = $('#scene')
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((x) => x.isIntersecting)) return
      observer.disconnect()
      import('./scenes.js')
        .then(({ mount }) => {
          paintModel = mount(canvas, kind)
          if (variant) paintModel(variant)
          canvas.dataset.ready = 'true'
        })
        .catch(() => {
          canvas.replaceWith('3D временно недоступно. Услуги и запись работают ниже.')
        })
    },
    { rootMargin: '500px' },
  )
  observer.observe(canvas)
  return choose
}
function dates(workdays = false) {
  const result = []
  for (let i = 1; result.length < 14; i++) {
    const d = new Date()
    d.setDate(d.getDate() + i)
    if (workdays && [0, 6].includes(d.getDay())) continue
    result.push(d.toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric', month: 'long' }))
  }
  return result
}
function simulation(title, fields, submit) {
  show(
    title,
    `<form>${fields}<p class="muted">Демонстрация. Запрос не отправляется, оплата не требуется.</p><button class="primary">Проверить выбор →</button></form>`,
  )
  const form = $('#panel form')
  form.onsubmit = (e) => {
    e.preventDefault()
    const text = submit(form.elements)
    show(
      'Ваш выбор',
      `<p id="summary"></p><p class="muted">Демо завершено. Заявка не отправлена, данные не переданы.</p>${button('edit', 'Изменить')}${button('save', 'Сохранить в файл')}${button('done', 'Готово')}`,
    )
    $('#summary').textContent = text
    listen('edit', () => {
      show(title, '')
      panel.append(form)
      form.querySelector('select').focus()
    })
    listen('save', () => {
      const note = ['Демонстрация · ' + document.title, title, text, 'Бронь и заказ не оформлены.'].join(
        '\n',
      )
      const url = URL.createObjectURL(new Blob([note], { type: 'text/plain;charset=utf-8' }))
      const a = document.createElement('a')
      a.href = url
      a.download = kind + '-demo.txt'
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 2000)
    })
  }
}
function offer(i) {
  const el = all('.rate-list button')[i]
  return (
    el.querySelector('strong').textContent + ' · ' + el.querySelector('b').textContent.replace(' ↗', '')
  )
}
function meeting(title, extra, details, times = ['11:00', '13:30', '16:00', '18:00']) {
  simulation(title, extra + select('day', 'Дата', dates()) + select('slot', 'Время', times), (f) =>
    [title, details(f), f.day.value + ' · ' + f.slot.value].filter(Boolean).join('\n'),
  )
}
function restaurant() {
  const dishes = [
    ['Паппарделле', 890, 'Томаты, базилик, выдержанный пармезан', 2],
    ['Буррата', 720, 'Мягкий сыр, сезонные томаты, бальзамик', 1],
    ['Равиоли', 940, 'Белые грибы, шалфей, сливочное масло', 2],
    ['Тирамису', 490, 'Эспрессо, маскарпоне, савоярди, какао', 3],
    ['Аранча', 430, 'Апельсин, тоник, лёд и розмарин', 4],
  ]
  let current = 0
  function slide(dir) {
    current = (current + dir + 3) % 3
    const photo = $('figure .photo')
    photo.className = 'photo p' + current
    photo.setAttribute('aria-label', dishes[current][0])
    if (!reduced.matches)
      photo.animate(
        [
          { opacity: 0.4, transform: 'scale(1.05)' },
          { opacity: 1, transform: 'scale(1)' },
        ],
        { duration: 480 },
      )
    $('figcaption').textContent = '0' + (current + 1) + ' / 03   ' + dishes[current][0]
  }
  listen('prev', () => slide(-1))
  listen('next', () => slide(1))
  tabs((index) => {
    items.innerHTML = dishes
      .map(([name, price, details, cat], i) =>
        index && index !== cat
          ? ''
          : `<article>${image(i)}<div><h3>${name}</h3><p>${details}</p></div><b>${money(price)}</b></article>`,
      )
      .join('')
  })
  configure(['У окна · на двоих', 'Центр зала · до 4 гостей', 'Открытая кухня · до 6 гостей'])
  function reserve(code = -1, zone = variant) {
    const fixed = [1, 2, 4][code]
    const times =
      code === 0
        ? ['12:00', '13:00', '14:00']
        : ['12:00', '13:30', '15:00', '17:00', '18:30', '20:00', '21:00']
    const title = code < 0 ? 'Ваш столик' : offer(code)
    simulation(
      title,
      select('day', 'Дата', dates(code === 0)) +
        select('time', 'Начало', code === 1 ? times.slice(4) : times) +
        select('guests', 'Гостей', fixed ? [fixed] : [1, 2, 3, 4, 5, 6]) +
        select('zone', 'В зале', ['У окна', 'В центре зала', 'У открытой кухни']),
      (f) =>
        title +
        '\n' +
        f.day.value +
        ' в ' +
        f.time.value +
        ' · Гостей — ' +
        f.guests.value +
        ' · ' +
        f.zone.value,
    )
    const guests = $('[name=guests]'),
      area = $('[name=zone]')
    area.selectedIndex = zone
    guests.value = String(fixed || [2, 4, 6][zone])
    guests.onchange = () => {
      const min = Math.floor((+guests.value - 1) / 2)
      Array.from(area.options).forEach((opt, i) => {
        opt.disabled = i < min
      })
      if (area.selectedIndex < min) area.selectedIndex = min
    }
    guests.onchange()
  }
  listen('table', () => reserve())
  listen('reserveZone', () => reserve())
  listen('occasion', (i) => reserve(i))
}
function fashion() {
  /** @type {Array<[string,number,number]>} */
  const products = [
    ['Ветровка «Вектор»', 12800, 1],
    ['Футболка «Пауза»', 3600, 1],
    ['Бомбер «Слой»', 21200, 1],
    ['Брюки «Линия»', 8900, 2],
    ['Джемпер «Тон»', 9900, 1],
    ['Сумка «Модуль»', 4500, 3],
  ]
  const colors = ['Индиго', 'Графит', 'Глина']
  configure(colors.map((color) => color + ' · ' + money(products[5][1])))
  listen('fitting', (i) =>
    meeting(
      offer(i),
      select('product', 'Вещь', [...(bag.length ? ['Вся корзина'] : []), ...products.map((x) => x[0])]),
      (f) => (f.product.value === 'Вся корзина' ? contents() : f.product.value),
    ),
  )
  const favorites = new Set()
  const bag = []
  const sizes = (i) => (i === 5 ? colors : ['XS', 'S', 'M', 'L', 'XL'])
  let category = 0
  function counts() {
    $('[data-action="saved"] span').textContent = favorites.size
    $('[data-action="saved"]').setAttribute('aria-label', 'Избранное, вещей ' + favorites.size)
    $('[data-action="cart"] span').textContent = bag.reduce((sum, row) => sum + row.qty, 0)
  }
  function render() {
    items.innerHTML = products
      .map(([name, price, cat], i) =>
        category && category !== cat
          ? ''
          : `<article><button data-buy="${i}">${image(i)}<span>${name}</span><b>${money(price)}</b></button><button data-like="${i}" aria-label="В избранное — ${name}" aria-pressed="${favorites.has(i)}">${favorites.has(i) ? '♥' : '♡'}</button></article>`,
      )
      .join('')
    counts()
  }
  tabs((index) => {
    category = index
    render()
  })
  listen('like', (i, btn) => {
    if (favorites.has(i)) favorites.delete(i)
    else favorites.add(i)
    btn.setAttribute('aria-pressed', String(favorites.has(i)))
    btn.textContent = favorites.has(i) ? '♥' : '♡'
    counts()
  })
  listen('saved', () =>
    show(
      'Избранное',
      [...favorites]
        .map((i) => `<button class="row" data-buy="${i}">${image(i)}${products[i][0]} ↗</button>`)
        .join('') || '<p>Нажмите на сердце рядом с вещью в коллекции.</p>',
    ),
  )
  listen('buy', (i) => {
    const [name, price] = products[i]
    show(
      name,
      `${image(i)}<p>${money(price)}</p>${select('size', i === 5 ? 'Цвет' : 'Размер', sizes(i))}${i === 5 ? '' : '<details><summary>Таблица размеров</summary><p>Грудь / талия, см<br>XS 82 / 64 · S 88 / 70 · M 94 / 76 · L 100 / 82 · XL 106 / 88</p></details>'}<button class="primary" data-add="${i}">Добавить в корзину</button>`,
    )
  })
  listen('addBag', () => add(5, colors[variant]))
  listen('add', (i) => add(i, $('[name=size]').value))
  function contents() {
    return bag.map((row) => products[row.i][0] + ' / ' + row.size + ' × ' + row.qty).join('\n')
  }
  function add(i, size) {
    const item = bag.find((el) => el.i === i && el.size === size)
    if (item) item.qty++
    else bag.push({ i, size, qty: 1 })
    cart()
  }
  function sum() {
    return bag.reduce((total, row) => total + products[row.i][1] * row.qty, 0)
  }
  function cart() {
    counts()
    show(
      'Корзина',
      bag.length
        ? bag
            .map(
              ({ i, size, qty }, k) =>
                `<div class="row">${image(i)}<div>${products[i][0]} / ${size}<br>${money(products[i][1] * qty)}<div class="quantity"><button aria-label="Уменьшить" data-minus="${k}">−</button>${qty}<button aria-label="Увеличить" data-plus="${k}">+</button></div></div></div>`,
            )
            .join('') + `<p>Итого: ${money(sum())}</p>${button('checkout', 'К оформлению →')}`
        : '<p>Здесь появятся выбранные вещи.</p>',
    )
  }
  listen('cart', cart)
  listen('plus', (k) => {
    bag[k].qty++
    cart()
  })
  listen('minus', (k) => {
    if (--bag[k].qty === 0) bag.splice(k, 1)
    cart()
  })
  listen('checkout', () => {
    simulation(
      'Оформление',
      select('delivery', 'Получение', ['Самовывоз · 0 ₽', 'Курьер · 450 ₽']) +
        '<output id="total"></output>',
      (f) => contents() + '\n' + f.delivery.value + ' · ' + $('#total').textContent,
    )
    const d = $('[name=delivery]')
    d.onchange = () => {
      $('#total').textContent = 'Итого: ' + money(sum() + d.selectedIndex * 450)
    }
    d.onchange()
  })
}
function property() {
  /** @type {Array<[string,string,number,number,number]>} */
  const flats = [
    ['Парк у реки', 'Студия', 29, 8, 11.8],
    ['Верхний берег', '3', 112, 17, 42.4],
    ['Сад воды', '1', 43, 6, 16.3],
    ['Дальний мыс', '2', 71, 11, 26.8],
    ['Маяк', '2', 64, 4, 23.1],
  ]
  $('#choices').innerHTML = select(
    'flatView',
    'Выберите квартиру',
    flats.map((f) => f[0] + ' · ' + f[2] + ' м²'),
  )
  const choose = configure(flats.map((f) => f[3] + ' этаж · ' + money(f[4] * 1e6)))
  const list = $('[name=flatView]')
  list.onchange = () => choose(list.selectedIndex)
  function tour(i = 0) {
    meeting(
      offer(i),
      select('object', 'Квартира', flats.map(label)) +
        select(
          'format',
          'Формат',
          i === 0 ? ['На объекте', 'По видеосвязи'] : ['В офисе', 'По видеосвязи'],
        ),
      (f) => f.object.value + ' · ' + f.format.value,
    )
    $('[name=object]').selectedIndex = variant
  }
  listen('agency', (i) => tour(i))
  listen('tour', () => tour())
  listen('walk', (i) => {
    modal.close()
    list.selectedIndex = i
    choose(i)
    location.hash = 'view'
    list.focus({ preventScroll: true })
  })
  const compare = new Set()
  const label = (f) => f[0] + ' · ' + f[2] + ' м²'
  function render() {
    const max = +$('#budget').value,
      rooms = $('#rooms').value,
      sort = $('#sort').selectedIndex
    $('#ceiling').textContent = max + ' млн ₽'
    items.innerHTML =
      flats
        .map((f, i) => ({ f, i }))
        .filter(({ f }) => (!rooms || rooms === f[1]) && f[4] <= max)
        .sort((a, b) => (sort === 2 ? a.f[2] - b.f[2] : (sort ? -1 : 1) * (a.f[4] - b.f[4])))
        .map(
          ({ f, i }) =>
            `<article>${image(i + 1)}<h3>${f[0]}</h3><p>${f[1] === 'Студия' ? f[1] : f[1] + ' комн.'} · ${f[2]} м² · ${f[3]} этаж</p><b>${money(f[4] * 1e6)}</b><div><button data-plan="${i}">Подробнее ↗</button><button data-pick="${i}" aria-pressed="${compare.has(i)}">${compare.has(i) ? '✓ В сравнении' : '+ Сравнить'}</button></div></article>`,
        )
        .join('') || '<p>Нет квартир с этими параметрами. Увеличьте бюджет или сбросьте фильтры.</p>'
    $('[data-action=compare] span').textContent = compare.size
  }
  for (const field of all('.search select,.search input')) field.oninput = render
  listen('reset', () => {
    $('#rooms').selectedIndex = 0
    $('#budget').value = 45
    $('#sort').selectedIndex = 0
    render()
  })
  listen('pick', (i) => {
    if (compare.has(i)) compare.delete(i)
    else compare.add(i)
    render()
    $('[data-pick="' + i + '"]').focus({ preventScroll: true })
  })
  function detail(i) {
    const f = flats[i]
    const partitions = [
      'M100 0V60H155',
      'M80 0V90M0 50H80M145 0V90',
      'M100 0V90M100 42H200',
      'M75 0V90M145 0V90M75 50H145',
      'M66 0V90M66 54H200M145 0V54',
    ][i]
    return `<article class="plan"><h3>${label(f)}</h3><svg viewBox="-4 -4 208 98" aria-label="Условная планировка"><rect width="200" height="90" fill="#efe9dd" stroke="currentColor" stroke-width="4"/><path d="${partitions}" stroke="currentColor" stroke-width="2" fill="none"/></svg><p>${f[3]} этаж · ${money(f[4] * 1e6)} · ${money((f[4] * 1e6) / f[2])}/м²</p><button data-loan="${i}">Рассчитать платёж ↓</button><button data-walk="${i}">3D и запись на показ ↗</button></article>`
  }
  listen('compare', () =>
    show(
      'Сравнение',
      compare.size ? [...compare].map(detail).join('') : '<p>Добавьте квартиры кнопкой «Сравнить».</p>',
    ),
  )
  listen('plan', (i) => show('Планировка', image(i + 1) + detail(i)))
  const selectFlat = $('#flat')
  selectFlat.innerHTML = options(flats.map(label))
  function update() {
    const inputs = all('#finance input')
    if (!inputs.every((input) => input.value && input.checkValidity())) {
      $('#payment').textContent = 'Проверьте значения'
      return
    }
    const principal = flats[selectFlat.selectedIndex][4] * 1e6 * (1 - $('#down').value / 100)
    const months = $('#years').value * 12,
      rate = $('#rate').value / 1200
    $('#payment').textContent = money(
      rate ? (principal * rate) / (1 - (1 + rate) ** -months) : principal / months,
    )
  }
  listen('loan', (i) => {
    modal.close()
    selectFlat.selectedIndex = i
    update()
    location.hash = 'finance'
    selectFlat.focus()
  })
  $('#finance').oninput = update
  render()
  update()
}
function clinic() {
  const services = [
    ['Знакомство и осмотр', 1500, 0],
    ['Профессиональная гигиена', 5800, 0],
    ['Лечение кариеса', 6800, 0],
    ['Консультация ортопеда', 1800, 1],
    ['Подбор коронки', 2200, 1],
  ]
  configure([
    'Консультация ортопеда · ' + money(services[3][1]),
    'Подбор коронки · ' + money(services[4][1]),
  ])
  listen('crown', () => book(3 + variant))
  const doctors = ['Анна Ветрова', 'Михаил Лесин']
  items.innerHTML = services
    .map(
      ([title, price], i) =>
        `<button class="service" data-service="${i}">${title}<span>${money(price)} ↗</span></button>`,
    )
    .join('')
  function book(index) {
    simulation(
      'Запись на приём',
      select(
        'service',
        'Услуга',
        services.map((x) => x[0]),
      ) +
        '<p id="chosen"></p>' +
        select('day', 'Дата', dates()) +
        select('slot', 'Свободное время', []),
      (f) => [f.service.value, $('#chosen').textContent, f.day.value, f.slot.value].join(' · '),
    )
    const field = $('[name=service]'),
      day = $('[name=day]')
    field.selectedIndex = index
    function change() {
      const [, price, doctor] = services[field.selectedIndex]
      $('#chosen').textContent = doctors[doctor] + ' · ' + money(price)
      $('[name=slot]').innerHTML = options(
        [
          ['09:30', '11:30', '15:00'],
          ['12:00', '14:30', '18:00'],
          ['11:00', '14:00', '16:30'],
        ][(day.selectedIndex + doctor) % 3],
      )
    }
    field.onchange = day.onchange = change
    change()
  }
  listen('appointment', () => book(0))
  listen('service', book)
  listen('doctor', (i) => book(i ? 3 : 0))
}
for (const btn of all('.arrows button'))
  btn.setAttribute('aria-label', btn.dataset.action === 'prev' ? 'Назад' : 'Вперёд')
if ($('.sera')) restaurant()
if ($('.smena')) fashion()
if ($('.bereg')) property()
if ($('.legche')) clinic()
if ($('.atlas'))
  import('./model.js').then(({ createModel }) => {
    const homes = createModel(listen)
    function brief(i) {
      meeting(
        offer(i),
        select(
          'villa',
          'Дом',
          homes.map((h) => h.name + ' · ' + h.area + ' м²'),
        ) + '<output id="cost"></output>',
        (f) => f.villa.value + ' · ' + $('#cost').textContent,
      )
      const field = $('[name=villa]')
      field.selectedIndex = Number($('#counter').textContent.split('/')[0]) - 1
      field.onchange = () => {
        $('#cost').textContent = i
          ? 'По площади — ' + money(homes[field.selectedIndex].area * [0, 1500, 3200][i])
          : 'Первая встреча без оплаты'
      }
      field.onchange()
    }
    listen('architect', brief)
    listen('brief', () => brief(0))
  })
