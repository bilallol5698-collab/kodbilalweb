import { mesh, viewport } from './geometry.js'

function trattoria(m, zone) {
  const { place, box, disc, lathe, ball } = m
  const walnut = 0x864531,
    brass = 0xc58b4d,
    linen = 0xffedcc,
    olive = 0x456641
  const seats = [2, 4, 6][zone],
    r = [1.17, 1.55, 1.89][zone]
  box(0, 0, -0.22, 7, 5.8, 0.22, walnut)
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 8; j++)
      box((i - 4.5) * 0.696, (j - 3.5) * 0.72, 0, 0.68, 0.702, 0.035, (i + j) % 2 ? 0xe6be94 : 0xce916e)
  box(0, -2.83, 0, 7, 0.14, 3.8, zone === 1 ? 0x7d3928 : 0xe9aa79)
  if (zone === 0) {
    box(0, -2.74, 0.58, 5.4, 0.09, 2.95, 0xb7d2ca)
    for (let i = -2; i <= 2; i++) box(i * 1.32, -2.66, 0.58, 0.08, 0.08, 3, walnut)
    for (const z of [0.58, 2.61, 3.5]) box(0, -2.64, z, 5.46, 0.11, 0.08, walnut)
    for (const side of [-1, 1])
      for (let i = 0; i < 5; i++)
        disc(side * (2.43 + i * 0.18), -2.52, 0.1, 0.132, 3.65, i % 2 ? 0xbb542e : 0xd36742, 10)
  } else if (zone === 1) {
    for (const x of [-2, 0, 2]) {
      box(x, -2.71, 1.6, 1.32, 0.16, 1.7, brass)
      box(x, -2.61, 1.69, 1.15, 0.06, 1.52, linen)
      box(x, -2.55, 1.84, 0.85, 0.07, 1.22, x ? olive : 0xd66f39)
      ball(x, -2.48, 2.52, 0.26, 0.05, 0.26, 0xffcf70)
    }
  } else {
    for (let i = 0; i < 2; i++) {
      box(0, -2.56, 1.5 + i, 6.6, 0.58, 0.09, walnut)
      for (let j = -7; j <= 7; j++) {
        lathe(
          j * 0.38,
          -2.48,
          1.59 + i,
          [
            [0.115, 0],
            [0.115, 0.42],
            [0.048, 0.5],
            [0.048, 0.71],
            [0, 0.71],
          ],
          j % 3 ? olive : 0x7e3729,
          10,
        )
        disc(j * 0.38, -2.48, 1.7 + i, 0.12, 0.19, linen, 10)
      }
    }
  }
  box(0, -2.66, 0, 7, 0.3, 0.28, walnut)
  disc(0, 0, 0.055, r * 0.65, 0.1, walnut)
  disc(0, 0, 0.13, 0.21, 1.13, brass)
  disc(0, 0, 1.22, r, 0.14, walnut, 52)
  disc(0, 0, 1.36, r - 0.06, 0.04, linen, 52)
  for (let i = 0; i < seats; i++) {
    const a = (2 * Math.PI * i) / seats
    place((r + 0.43) * Math.cos(a), (r + 0.43) * Math.sin(a), a)
    for (const x of [-0.31, 0.31])
      for (const y of [-0.37, 0.37]) box(x, y, 0.04, 0.075, 0.075, x > 0 ? 1.52 : 0.7, walnut)
    box(0, 0, 0.69, 0.89, 0.92, 0.16, 0x964124)
    box(0.31, 0, 1.24, 0.12, 0.95, 0.46, walnut)
    for (let j = -2; j <= 2; j++) box(0.31, j * 0.11, 0.8, 0.05, 0.05, 0.6, walnut)
    disc(-0.9, 0, 1.406, 0.33, 0.06, 0xffffff)
    disc(-0.9, 0, 1.468, 0.25, 0.013, 0xead8b8)
    box(-0.9, 0, 1.49, 0.38, 0.16, 0.03, olive)
    for (const y of [-0.39, 0.39]) box(-0.88, y, 1.413, 0.48, 0.04, 0.02, brass)
    lathe(
      -1.28,
      -0.23,
      1.412,
      [
        [0.08, 0],
        [0.01, 0.04],
        [0.01, 0.2],
        [0.09, 0.24],
        [0.08, 0.38],
        [0, 0.38],
      ],
      0xc47b54,
      12,
      70,
    )
  }
  place(0, 0)
  lathe(
    0,
    0,
    1.4,
    [
      [0.17, 0],
      [0.23, 0.22],
      [0.1, 0.4],
      [0.095, 0.56],
      [0, 0.56],
    ],
    0xad4f30,
  )
  for (let j = 0; j < 7; j++) {
    const x = 0.14 * Math.sin(j),
      y = 0.14 * Math.cos(j)
    box(x * 0.6, y * 0.6, 1.82, 0.024, 0.024, 0.4, olive)
    ball(x, y, 2.19 + 0.082 * (j % 3), 0.115, 0.115, 0.11, j % 2 ? 0xf9b135 : 0xfce6be)
  }
  return { width: 9.55, height: 8, center: 1.55, tilt: 0.53 }
}

function bag(m, variant) {
  const { box, point, surface } = m
  const cloth = [0x2545aa, 0x353639, 0xb55436][variant],
    tape = [0x14235e, 0x19191b, 0x722d20][variant],
    zip = 0xe6e1d7
  const pow = (x) => Math.sign(x) * Math.abs(x) ** 0.37
  function shell(w, d, start, h, col) {
    surface(
      48,
      12,
      (a, j) => {
        const t = j / 12,
          fold = 1 - 0.075 * Math.pow(2 * t - 1, 6)
        return point(
          w * pow(Math.cos(a)) * fold,
          d * pow(Math.sin(a)) * fold * (1 + 0.015 * Math.cos(a * 7 + j * 0.83)),
          start + h * t,
        )
      },
      col,
      10,
    )
    box(0, 0, start + h - 0.015, w * 1.77, d * 1.74, 0.014, col)
  }
  shell(2.15, 0.72, 0, 2.68, cloth)
  for (const side of [-1, 1]) {
    const y = side * 0.715
    for (const i of [-1, 1]) {
      const x = i * 0.99
      box(x, y, 0.045, 0.244, 0.09, 2.72, tape)
      for (const k of [-1, 1]) box(x + k * 0.095, y + side * 0.048, 0.055, 0.012, 0.012, 2.66, cloth)
      box(x, y, 2.68, 0.22, 0.11, 0.82, tape)
      box(i * 2.08, 0, 2.15, 0.16, 0.38, 0.26, tape)
      box(i * 2.15, 0, 2.27, 0.09, 0.19, 0.09, zip)
    }
    surface(
      12,
      40,
      (a, j) => {
        const b = (j / 40) * Math.PI
        const r = 0.99 + 0.118 * Math.cos(a)
        return point(r * Math.cos(b), y + 0.055 * Math.sin(a), 3.49 + r * Math.sin(b))
      },
      tape,
      16,
    )
  }
  box(0, 0, 2.68, 3.9, 0.16, 0.035, tape)
  box(0, 0, 2.718, 3.8, 0.033, 0.022, zip)
  box(-1.5, 0.075, 2.74, 0.12, 0.27, 0.08, zip)
  box(0, 0.749, 0.4, 1.63, 0.19, 1.28, tape)
  box(0, 0.86, 0.46, 1.52, 0.08, 1.13, cloth)
  box(0, 0.917, 1.42, 1.54, 0.04, 0.033, zip)
  box(0.55, 0.93, 1.31, 0.055, 0.085, 0.22, zip)
  box(-0.29, 0.916, 0.8, 0.53, 0.026, 0.29, 0xf6f5ee)
  for (let i = 0; i < 4; i++) box(-0.445 + i * 0.09, 0.934, 0.85, 0.05, 0.01, 0.16, tape)
  return { width: 6.1, height: 5.7, center: 2.22, tilt: 0.28 }
}

function apartment(m, i) {
  const { box, disc, ball } = m
  const wall = 0xfdf6e9,
    trim = 0xa98d6a,
    wood = 0xb98255
  const green = 0x526555,
    blue = 0x839d9c
  box(0, 0, -0.29, 9.3, 6.15, 0.28, trim)
  for (let j = 0; j < 24; j++)
    box((j - 11.5) * 0.378, 0, 0, 0.372, 5.98, 0.045, [0xe0c299, 0xe4cba2, 0xd7b88c][j % 3])
  // Rear glazing and low parapet leave the interior visible from all four sides.
  for (let j = -4; j <= 4; j++) {
    box(j, -2.92, 0.1, 1, 0.12, 2.02, 0xc0d7d1)
    box(j + 0.49, -2.84, 0.05, 0.072, 0.15, 2.26, green)
  }
  box(0, -2.91, 2.17, 9.16, 0.19, 0.18, wall)
  for (const k of [-1, 1]) {
    box(k * 4.52, 0, 0.05, 0.18, 6.02, 1.08, wall)
    box(k * 4.52, -2.16, 1.13, 0.18, 1.74, 1.24, wall)
  }
  box(0, 2.9, 0.05, 9.17, 0.18, 0.26, wall)
  function bed(x, y, w) {
    box(x, y, 0.05, w + 0.48, 2.24, 0.03, 0xbf9667)
    box(x, y, 0.09, w, 2.16, 0.38, wood)
    box(x, y, 0.47, w, 2.1, 0.18, 0xfffbee)
    box(x, y + 0.34, 0.66, w + 0.02, 1.42, 0.09, blue)
    for (const k of [-1, 1]) box(x + k * w * 0.24, y - 0.76, 0.65, w * 0.43, 0.48, 0.22, wall)
  }
  function plant(x, y) {
    disc(x, y, 0.05, 0.32, 0.49, 0x9e5e3a)
    for (let j = 0; j < 7; j++)
      ball(
        x + 0.19 * Math.cos(j),
        y + 0.2 * Math.sin(j),
        0.92 + 0.135 * (j % 4),
        0.15,
        0.15,
        0.41,
        j % 2 ? 0x849359 : green,
      )
  }
  const split = [0, -0.92, 0, -1.12, -1.53][i]
  box(split, -1, 0.05, 0.16, 3.94, 1.28, wall)
  if (i > 0) box(split, 2.46, 0.05, 0.16, 0.76, 1.28, wall)
  if (i !== 0 && i !== 2) {
    const x = i === 4 ? 2 : 2.03
    box(x, -1, 0.05, 0.16, 3.9, 1.5, wall)
    bed(3.21, -1.5, 1.81)
    if (i === 1) bed(-3.13, -1.5, 2.13)
    else bed(0.36, -1.5, 2.11)
    box(0.4, 0.36, 0.05, 2.93, 0.16, 1.11, wall)
  } else {
    bed(2.4, -1.52, 2.35)
    box(1.3, 0.12, 0.05, 2.6, 0.16, 1.1, wall)
  }
  if (i !== 1) {
    box(-3.95, -1, 0.05, 0.78, 3.5, 0.88, green)
    box(-3.95, -1, 0.93, 0.87, 3.5, 0.09, wall)
    for (let j = 0; j < 4; j++)
      box(-3.98, -2.14 + j * 0.81, 1.025, 0.58, 0.64, 0.04, j % 3 ? 0xe8ddca : green)
    disc(-2.51, -1.16, 0.06, 0.12, 0.69, wood)
    disc(-2.51, -1.16, 0.73, 0.68, 0.13, wood)
    for (const side of [-1, 1]) box(-2.51, -1.16 + side * 0.85, 0.05, 0.5, 0.5, 0.47, 0xad6d43)
  }
  box(-2.64, 1.4, 0.06, 3.12, 2.25, 0.04, 0xc4b491)
  box(-2.67, 2.36, 0.1, 2.76, 0.85, 0.37, green)
  box(-2.67, 2.7, 0.45, 2.76, 0.19, 0.49, green)
  for (let j = 0; j < 3; j++) box(-3.54 + j * 0.87, 2.26, 0.46, 0.83, 0.62, 0.18, 0xa0ae8d)
  disc(-2.6, 1, 0.09, 0.37, 0.31, trim)
  disc(-2.6, 1, 0.39, 0.62, 0.13, wall)
  box(3.98, 1.56, 0.05, 0.78, 2.15, 1.19, wood)
  box(3.98, 1.56, 1.25, 0.83, 2.21, 0.08, wall)
  plant(-0.49, -2.32)
  plant(3.11, 2.12)
  return { width: 11.95, height: 9, center: 0.69, tilt: 0.68 }
}

function crown(m, separated) {
  const { surface, point, lathe, disc } = m
  const metal = 0x97a8be,
    gap = separated ? 0.65 : 0
  lathe(
    0,
    0,
    0,
    [
      [0.02, 0],
      [0.27, 0.18],
      [0.4, 1.8],
      [0.48, 2.08],
      [0.48, 2.24],
      [0, 2.24],
    ],
    metal,
    48,
    98,
  )
  for (let j = 0; j < 11; j++) {
    const r = 0.256 + 0.014 * j
    lathe(
      0,
      0,
      0.18 + j * 0.16,
      [
        [r, 0],
        [r + 0.09, 0.07],
        [r, 0.14],
      ],
      0xbcc9da,
      44,
      106,
    )
  }
  lathe(
    0,
    0,
    2.21 + gap,
    [
      [0.35, 0],
      [0.48, 0.21],
      [0.6, 0.35],
      [0.36, 0.72],
      [0, 0.72],
    ],
    0xc9d2db,
    56,
    95,
  )
  disc(0, 0, 2.57 + gap, 0.46, 0.07, 0x71879f, 48)
  const profile = [
    [0.04, 0],
    [0.49, 0],
    [0.62, 0.06],
    [0.77, 0.25],
    [0.98, 0.63],
    [1, 0.94],
    [0.98, 1.2],
    [0.9, 1.38],
    [0.76, 1.47],
    [0.57, 1.45],
    [0.42, 1.39],
    [0.27, 1.34],
    [0.11, 1.28],
    [0, 1.26],
  ]
  surface(
    64,
    profile.length - 1,
    (a, j) => {
      const [radius, z] = profile[j],
        ridge = 0.5 + 0.5 * Math.cos(a * 4 + 0.7)
      const r = radius * (0.93 + 0.105 * ridge)
      return point(
        r * Math.cos(a),
        r * 0.91 * Math.sin(a),
        2.58 + 2 * gap + z + 0.22 * ridge * Math.min(1, Math.max(0, (j - 4) / 4)) * radius,
      )
    },
    0xfff9eb,
    66,
  )
  return { width: 4.7, height: 6.5, center: 2.18 + gap, tilt: 0.4 }
}

export function mount(canvas, kind) {
  const create = { sera: trattoria, bereg: apartment, smena: bag, legche: crown }[kind]
  const render = viewport(canvas),
    reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const initial = { sera: -0.42, bereg: -0.43, smena: 0.45, legche: 0.63 }[kind]
  let angle = initial,
    frame = 0,
    lastX = 0,
    model
  function draw(moving = false) {
    render(model, angle, moving)
  }
  function change(i) {
    const m = mesh()
    model = { ...create(m, i), faces: m.faces }
    draw()
  }
  function turn(delta) {
    cancelAnimationFrame(frame)
    if (reduced.matches) {
      angle += delta
      draw()
      return
    }
    const from = angle,
      start = performance.now()
    function tick(now) {
      const t = Math.max(0, Math.min(1, (now - start) / 510))
      angle = from + delta * (1 - (1 - t) ** 3)
      draw(t < 1)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  }
  document
    .querySelectorAll('[data-turn]')
    .forEach((el) =>
      el.addEventListener('click', () => turn((Number(el.getAttribute('data-turn')) * Math.PI) / 4)),
    )
  canvas.onkeydown = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      turn(((e.key === 'ArrowLeft' ? -1 : 1) * Math.PI) / 6)
    }
  }
  canvas.onpointerdown = (e) => {
    cancelAnimationFrame(frame)
    frame = 0
    lastX = e.clientX
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove = (e) => {
    if (!canvas.hasPointerCapture(e.pointerId)) return
    angle += (e.clientX - lastX) * 0.013
    lastX = e.clientX
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0
        draw(true)
      })
  }
  canvas.onlostpointercapture = () => {
    cancelAnimationFrame(frame)
    frame = 0
    draw()
  }
  new ResizeObserver(() => draw()).observe(canvas)
  change(0)
  return change
}
