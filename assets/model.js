// Orthographic model. Horizontal slabs and storeys are rendered from the ground up.
// Each level is convex, so only its two camera-facing elevations are painted.
export function createModel(listen) {
  const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('scene'))
  const ctx = canvas.getContext('2d')
  const get = (id) => document.getElementById(id)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const houses = [
    {
      name: 'Дом у сосен',
      area: 184,
      detail:
        'Гостиная выходит к воде. Верхний этаж сдвинут к роще, а свес крыши прикрывает террасу от солнца.',
      wood: ['#c4905a', '#915a35'],
      floors: [
        [0, 0, 10, 5.6, 2.4],
        [-1, -0.28, 7.15, 5.3, 2.2],
      ],
    },
    {
      name: 'Белый мыс',
      area: 156,
      detail: 'Два этажа вокруг лестницы и открытая площадка на крыше с видом на залив.',
      wood: ['#f5f0e2', '#cbc4b1'],
      floors: [
        [0, 0, 7.3, 6.8, 2.25],
        [0.5, 0, 8.5, 4.2, 2.1],
        [-1, -0.5, 3.8, 2.4, 1.3],
      ],
    },
    {
      name: 'Тихий двор',
      area: 208,
      detail:
        'Загородная резиденция с тёмным фасадом. Две спальни наверху и крытая галерея вдоль кухни.',
      wood: ['#595553', '#282d30'],
      floors: [
        [0, 0, 11.3, 5.1, 2.1],
        [2, 0, 5.2, 6.3, 2.3],
      ],
    },
  ]
  let current = 0,
    angle = 0.62,
    spread = 0,
    exploded = false,
    frame = 0,
    idle = 0
  let cos = 0,
    sin = 0,
    scale = 1
  const project = ([x, y, z]) => [
    (x * cos - y * sin) * scale,
    ((x * sin + y * cos) * 0.44 - z * 0.898) * scale,
  ]
  function polygon(points, color, line = '', width = 1) {
    ctx.beginPath()
    points.forEach((point, i) => {
      const [x, y] = project(point)
      if (i) ctx.lineTo(x, y)
      else ctx.moveTo(x, y)
    })
    ctx.closePath()
    ctx.fillStyle = color
    ctx.fill()
    if (line) {
      ctx.strokeStyle = line
      ctx.lineWidth = width
      ctx.stroke()
    }
  }
  function box(x, y, z, w, d, h, colors, finish = false) {
    const corners = [
      [x - w / 2, y - d / 2],
      [x + w / 2, y - d / 2],
      [x + w / 2, y + d / 2],
      [x - w / 2, y + d / 2],
    ]
    for (let side = 0; side < 4; side++) {
      if ([-cos, sin, cos, -sin][side] <= 0) continue
      const a = corners[side],
        b = corners[(side + 1) % 4]
      const point = (u, v) => [a[0] * (1 - u) + b[0] * u, a[1] * (1 - u) + b[1] * u, z + h * v]
      function panel(left, bottom, right, top, color) {
        polygon([point(left, bottom), point(right, bottom), point(right, top), point(left, top)], color)
      }
      const shade = side % 2
      panel(0, 0, 1, 1, colors[shade])
      if (!finish) continue
      const count = Math.floor((shade ? d : w) * 6)
      for (let j = 1; j < count; j++) panel(j / count, 0, j / count + 0.003, 1, '#29180048')
      const left = (side + current) % 2 === 0 ? 0.12 : 0.35
      const right = shade ? 0.87 : 0.95
      panel(left, 0.03, right, 0.97, '#252620')
      const panes = shade ? 3 : 6
      for (let j = 0; j < panes; j++) {
        const u = left + (j * (right - left)) / panes + 0.006,
          v = left + ((j + 1) * (right - left)) / panes - 0.006
        panel(u, 0.06, v, 0.936, shade ? '#465453' : '#657573')
        panel(u, 0.06, v, 0.44, shade ? '#374341' : '#485759')
        if (j % 3 === 0) panel(u + 0.003, 0.06, u + 0.015, 0.93, '#c7bf9c75')
        polygon([point(u, 0.48), point(v, 0.67), point(v, 0.93), point(u, 0.93)], '#dce4e219')
        panel(u, 0.72, v, 0.736, '#303733')
      }
      panel(0, 0.84, 1, 1, '#12100e2e')
      panel(0, 0, 1, 0.04, '#17191245')
    }
    polygon(
      corners.map(([a, b]) => [a, b, z + h]),
      colors[2],
      '#26231d36',
      0.65,
    )
  }
  const stone = ['#e8e1d3', '#ada797', '#fcf8ee']
  function pine(x, y, height) {
    const ground = project([x, y, 0.04])
    ctx.save()
    ctx.translate(ground[0], ground[1])
    ctx.fillStyle = '#534839'
    ctx.fillRect(-scale * 0.038, -height * 0.7 * scale, 0.076 * scale, height * 0.7 * scale)
    for (let layer = 0; layer < 9; layer++) {
      const r = height * (0.18 - layer * 0.014)
      const z = height * (0.15 + layer * 0.079)
      for (let k = 0; k < 12; k++) {
        const rad = (k * Math.PI) / 6
        const light = (k + layer) % 4
        ctx.fillStyle = ['#344b38', '#557051', '#667855', '#405443'][light]
        ctx.beginPath()
        ctx.moveTo(0, -(z + 0.26 * height) * scale)
        ctx.lineTo(Math.cos(rad) * r * scale, -(z + 0.04 * height * Math.sin(rad)) * scale)
        ctx.lineTo(Math.cos(rad + 0.6) * r * scale, -(z + 0.03 * height * Math.sin(rad + 0.6)) * scale)
        ctx.fill()
      }
    }
    ctx.restore()
  }
  function paint() {
    const W = canvas.clientWidth,
      H = canvas.clientHeight
    const ratio = Math.min(devicePixelRatio || 1, 2)
    if (canvas.width !== Math.round(W * ratio) || canvas.height !== Math.round(H * ratio)) {
      canvas.width = Math.round(W * ratio)
      canvas.height = Math.round(H * ratio)
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    ctx.clearRect(0, 0, W, H)
    ctx.translate(W * 0.5, H * 0.59)
    cos = Math.cos(angle)
    sin = Math.sin(angle)
    scale = Math.min(W / 20, H / (15.5 + spread * 4))
    const house = houses[current]
    const trees = [
      [-6, -3.3, 5.1],
      [-6.5, -1.7, 3.4],
      [5.9, -4.2, 4.3],
      [6.35, -3.3, 3.1],
      [-5.8, 3.1, 2.45],
    ]
    const behind = (t) => t[0] * sin + t[1] * cos < 0
    const base = ['#b5ac97', '#867f71', '#d3d4bc']
    ctx.shadowColor = '#44391a2d'
    ctx.shadowBlur = scale * 0.6
    ctx.shadowOffsetY = scale * 0.35
    box(0, 0, -0.46, 15, 11, 0.46, base)
    ctx.shadowColor = 'transparent'
    for (const [x, y] of trees)
      polygon(
        [
          [x - 0.4, y, 0],
          [x - 0.2, y + 0.3, 0],
          [x + 1.6, y - 0.5, 0],
          [x + 0.25, y - 0.3, 0],
        ],
        '#2a36262a',
      )
    trees.filter(behind).forEach(([x, y, h]) => pine(x, y, h))
    box(0.5, 0, 0, 12.2, 7.9, 0.05, ['#867d6e', '#ab9f8b', '#b6aa90'])
    for (let j = 0; j < 3; j++) box(0.8, 4.92 - j * 0.36, 0, 3.2, 0.36, 0.065 * (j + 1), stone)
    box(0, 0.35, 0.08, 11.8, 7.5, 0.18, stone)
    for (let i = 0; i < 42; i++) {
      const x = -5.8 + i * 0.28
      polygon(
        [
          [x, 2.6, 0.27],
          [x + 0.016, 2.6, 0.27],
          [x + 0.016, 4, 0.27],
          [x, 4, 0.27],
        ],
        '#c5baa4',
      )
    }
    let z = 0.28
    house.floors.forEach(([x, y, w, d, h], i) => {
      if (i) z += spread * 1.7
      box(x, y, z, w, d, h, [...house.wood, '#d0c3ab'], true)
      z += h
      if (i === 0 && current === 0) {
        for (const x of [-4.85, -1.5, 1.75, 4.85])
          box(x, 3.45, 0.26, 0.095, 0.095, h, ['#343434', '#262526', '#484744'])
      }
      z += spread * 0.7
      box(x, y, z, w + 0.98, d + (i === 0 ? 1.7 : 0.8), 0.22, stone)
      z += 0.22
      box(x, y, z, w + 0.48, d + 0.38, 0.055, [
        '#d5cabb',
        '#a19381',
        current === 1 ? '#e4daca' : '#bcb8ae',
      ])
      z += 0.055
    })
    trees.filter((t) => !behind(t)).forEach(([x, y, h]) => pine(x, y, h))
  }
  function move(toAngle, toSpread, duration = 720) {
    cancelAnimationFrame(frame)
    const start = performance.now(),
      fromAngle = angle,
      fromSpread = spread
    function tick(now) {
      const t = reduced.matches ? 1 : Math.min(1, (now - start) / duration)
      const ease = 1 - (1 - t) ** 3
      angle = fromAngle + (toAngle - fromAngle) * ease
      spread = fromSpread + (toSpread - fromSpread) * ease
      paint()
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  }
  const toggle = document.querySelector('[data-action=explode]')
  function choose(i) {
    current = (i + 3) % 3
    const house = houses[current]
    get('house').textContent = house.name
    get('spec').textContent = house.area + ' м²  ·  ' + house.floors.length + ' этажа'
    get('counter').textContent = '0' + (current + 1) + ' / 03'
    exploded = false
    toggle.textContent = 'Разобрать по этажам'
    toggle.setAttribute('aria-pressed', 'false')
    move(angle + 0.55, 0)
  }
  get('items').innerHTML = houses
    .map(
      (h, i) => `<button data-house="${i}"><b>${h.name}</b><span>${h.detail}</span><em>↗</em></button>`,
    )
    .join('')
  listen('house', (i) => {
    choose(i)
    location.hash = 'top'
    canvas.focus({ preventScroll: true })
  })
  listen('next', () => choose(current + 1))
  listen('prev', () => choose(current - 1))
  listen('rotate', () => move(angle + Math.PI * 0.5, spread))
  listen('explode', () => {
    exploded = !exploded
    toggle.textContent = exploded ? 'Собрать дом' : 'Разобрать по этажам'
    toggle.setAttribute('aria-pressed', String(exploded))
    move(angle, exploded ? 1 : 0)
  })
  let previous = 0
  canvas.onpointerdown = (e) => {
    cancelAnimationFrame(frame)
    previous = e.clientX
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove = (e) => {
    if (!canvas.hasPointerCapture(e.pointerId)) return
    angle += (e.clientX - previous) * 0.012
    previous = e.clientX
    if (!idle)
      idle = requestAnimationFrame(() => {
        idle = 0
        paint()
      })
  }
  canvas.onlostpointercapture = () => move(angle, exploded ? 1 : 0, 240)
  canvas.onkeydown = (e) => {
    if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault()
      move(angle + (e.key === 'ArrowLeft' ? -0.5 : 0.5), spread, 350)
    }
  }
  new ResizeObserver(paint).observe(canvas)
  angle = 0.08
  choose(0)
  paint()
  return houses
}
