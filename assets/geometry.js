// Orthographic projection with a software depth buffer. One frame on demand,
// including on devices where hardware WebGL is unavailable.
export function mesh() {
  const faces = []
  let dx = 0,
    dy = 0,
    c = 1,
    s = 0
  function place(x, y, a = 0) {
    dx = x
    dy = y
    c = Math.cos(a)
    s = Math.sin(a)
  }
  function point(x, y, z) {
    return [dx + x * c - y * s, dy + x * s + y * c, z]
  }
  function face(a, b, d, e, color, shine = 0) {
    const u = b.map((v, i) => v - a[i]),
      v = d.map((n, i) => n - a[i])
    const nx = u[1] * v[2] - u[2] * v[1],
      ny = u[2] * v[0] - u[0] * v[2],
      nz = u[0] * v[1] - u[1] * v[0]
    const len = Math.hypot(nx, ny, nz) || 1
    faces.push({ points: [a, b, d, e], normal: [nx / len, ny / len, nz / len], color, shine })
  }
  function box(x, y, z, w, l, h, col) {
    const corners = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([i, j]) => point(x + (i * w) / 2, y + (j * l) / 2, z))
    const top = corners.map(([a, b]) => [a, b, z + h])
    top.forEach((p, i) => {
      const j = (i + 1) % 4
      face(corners[i], corners[j], top[j], p, col)
    })
    face(top[0], top[1], top[2], top[3], col)
  }
  // Sweep a closed profile, counterclockwise, from its bottom to the top.
  function surface(n, rows, fn, color, shine = 0) {
    let prev
    for (let j = 0; j <= rows; j++) {
      const ring = Array.from({ length: n }, (_, i) => fn((i * 2 * Math.PI) / n, j))
      if (prev)
        for (let i = 0; i < n; i++) {
          const next = (i + 1) % n
          face(
            prev[i],
            prev[next],
            ring[next],
            ring[i],
            typeof color === 'function' ? color(j, i) : color,
            shine,
          )
        }
      prev = ring
    }
  }
  function lathe(x, y, z, profile, color, n = 24, shine = 0) {
    surface(
      n,
      profile.length - 1,
      (a, i) =>
        point(x + profile[i][0] * Math.cos(a), y + profile[i][0] * Math.sin(a), z + profile[i][1]),
      color,
      shine,
    )
  }
  function disc(x, y, z, r, h, color, n = 24) {
    lathe(
      x,
      y,
      z,
      [
        [r, 0],
        [r, h],
        [0, h],
      ],
      color,
      n,
    )
  }
  function ball(x, y, z, rx, ry, rz, col, n = 12) {
    surface(
      n,
      8,
      (a, j) => {
        const b = (j / 8 - 0.5) * Math.PI
        return point(
          x + rx * Math.cos(b) * Math.cos(a),
          y + ry * Math.cos(b) * Math.sin(a),
          z + rz * Math.sin(b),
        )
      },
      col,
    )
  }
  return { faces, place, point, box, lathe, disc, ball, surface }
}

export function viewport(canvas) {
  const ctx = canvas.getContext('2d')
  let pixels, depth, buffer
  let w = 0,
    h = 0
  function triangle([x0, y0, z0], [x1, y1, z1], [x2, y2, z2], rgb) {
    const ax = x1 - x0,
      bx = x2 - x0,
      ay = y1 - y0,
      by = y2 - y0
    const area = ax * by - bx * ay
    if (Math.abs(area) < 0.00001) return
    const minX = Math.max(0, Math.ceil(Math.min(x0, x1, x2))),
      maxX = Math.min(w - 1, Math.floor(Math.max(x0, x1, x2)))
    const minY = Math.max(0, Math.ceil(Math.min(y0, y1, y2))),
      maxY = Math.min(h - 1, Math.floor(Math.max(y0, y1, y2)))
    const du = by / area,
      dv = -ay / area
    for (let y = minY; y <= maxY; y++) {
      let u = (minX - x0) * du - ((y - y0) * bx) / area,
        v = (minX - x0) * dv + ((y - y0) * ax) / area
      for (let x = minX, k = y * w + x; x <= maxX; x++, k++, u += du, v += dv) {
        if (u < -0.00001 || v < -0.00001 || u + v > 1.00001) continue
        const z = z0 + u * (z1 - z0) + v * (z2 - z0)
        if (z > depth[k]) {
          depth[k] = z
          pixels[k] = rgb
        }
      }
    }
  }
  return (model, angle, moving = false) => {
    const width = canvas.clientWidth,
      height = canvas.clientHeight
    const ratio = Math.min(moving ? 1.05 : 2, (moving ? 650 : 1100) / Math.max(width, height))
    if (w !== Math.round(width * ratio) || h !== Math.round(height * ratio)) {
      canvas.width = w = Math.max(1, Math.round(width * ratio))
      canvas.height = h = Math.max(1, Math.round(height * ratio))
      buffer = ctx.createImageData(w, h)
      depth = new Float32Array(w * h)
      pixels = new Uint32Array(buffer.data.buffer)
    }
    pixels.fill(0)
    depth.fill(-Infinity)
    const c = Math.cos(angle),
      s = Math.sin(angle),
      sin = Math.sin(model.tilt),
      cos = Math.cos(model.tilt)
    const scale = Math.min(w / model.width, h / model.height)
    /** @returns {[number,number,number]} */
    function project([x, y, z]) {
      const d = x * s + y * c
      return [
        w / 2 + scale * (x * c - y * s),
        h / 2 + scale * (d * sin - (z - model.center) * cos),
        d * cos + z * sin,
      ]
    }
    for (const f of model.faces) {
      const [x, y, z] = f.normal
      const nx = x * c - y * s,
        ny = x * s + y * c
      const light = Math.max(0, -nx * 0.54 + ny * 0.27 + z * 0.795)
      const brightness = 0.65 + 0.4 * light + 0.045 * z
      const shine = f.shine * Math.pow(Math.max(0, -nx * 0.36 + ny * 0.67 + z * 0.65), 18)
      const channel = (shift) => Math.min(255, ((f.color >> shift) & 255) * brightness + shine) | 0
      const color = 0xff000000 | channel(16) | (channel(8) << 8) | (channel(0) << 16)
      const a = project(f.points[0]),
        b = project(f.points[1]),
        d = project(f.points[2]),
        e = project(f.points[3])
      triangle(a, b, d, color)
      triangle(a, d, e, color)
    }
    ctx.putImageData(buffer, 0, 0)
  }
}
