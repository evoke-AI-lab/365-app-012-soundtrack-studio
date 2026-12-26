// Original animated Hong Kong inserts. Coordinates use a 1280 by 720 frame.
// Shapes, reflections, travel, weather and stage lights are rendered for
// every time sample. No photos, external assets or animation library.
const tau = Math.PI * 2,
  s = Math.sin,
  c = Math.cos
const fract = (n) => n - Math.floor(n)
const hash = (i) => fract(Math.sin(i * 127.1 + 31.7) * 43758.5453123)
const path = (ctx, col, points, stroke = 0) => {
  ctx.beginPath()
  for (let i = 0; i < points.length; i += 2) {
    if (i === 0) ctx.moveTo(points[i], points[i + 1])
    else ctx.lineTo(points[i], points[i + 1])
  }
  if (stroke) {
    ctx.lineWidth = stroke
    ctx.strokeStyle = col
    ctx.stroke()
  } else {
    ctx.closePath()
    ctx.fillStyle = col
    ctx.fill()
  }
}
function gradient(ctx, y1, y2, colors) {
  let g = ctx.createLinearGradient(0, y1, 0, y2)
  for (let [i, v] of colors.entries()) g.addColorStop(i / (colors.length - 1), v)
  return g
}
function rect(ctx, col, x, y, w, h) {
  ctx.fillStyle = col
  ctx.fillRect(x, y, w, h)
}
function orb(ctx, x, y, r, col) {
  ctx.fillStyle = col
  ctx.beginPath()
  ctx.arc(x, y, r, 0, tau)
  ctx.fill()
}
function glow(ctx, x, y, r, col) {
  let g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, col)
  g.addColorStop(1, 'transparent')
  rect(ctx, g, x - r, y - r, r * 2, r * 2)
}
function town(ctx, y, seed, col, lit, shift = 0) {
  for (let i = 0, x = -270; i < 62; i++) {
    let k = seed + i * 5,
      a = x - shift,
      w = 26 + Math.floor(hash(k) * 48),
      h = 30 + hash(k + 1) ** 2 * 196
    x += w + 1
    if (a > 1320 || a + w < -50) continue
    rect(ctx, col, a, y - h, w, h + 2)
    if (hash(k + 3) > 0.44) {
      rect(ctx, col, a + w * 0.24, y - h - 9, w * 0.46, 10)
      rect(ctx, col, a + w * 0.55, y - h - 31, 3, 32)
    }
    for (let j = 0; j < h / 11 - 1; j++)
      for (let l = 0; l < w / 11 - 1; l++) {
        if (hash(k * 9 + j * 4.31 + l * 0.27) > 0.61) rect(ctx, lit, a + 5 + l * 10, y - h + 6 + j * 11, 4, 5)
      }
    if (w > 56) rect(ctx, '#fff2c319', a + 1, y - h, 4, h)
  }
}
function boat(ctx, t) {
  const x = 640 + 396 * s((t - 3.7) * 0.21),
    y = 477 + s(t * 2.65) * 3
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(s(t * 1.87) * 0.008)
  for (let j = 0; j < 34; j++) {
    let u = fract(hash(j) - t * 0.37)
    rect(ctx, '#ffe1c963', -202 - u * 245, 39 + hash(81 + j) * 24, 11 + u * 90, 1 + u * 2)
  }
  path(ctx, '#0c2430', [-235, 0, 229, 0, 208, 37, 178, 46, -193, 46, -213, 32])
  path(ctx, '#0b6c64', [-234, -9, 229, -9, 223, 10, -229, 10])
  rect(ctx, '#ffe6ad', -205, -93, 405, 83)
  for (let j = 0; j < 18; j++) {
    const a = j * 22 - 199
    rect(ctx, '#092938', a, -86, 17, 30)
    rect(ctx, '#073b47', a, -40, 17, 29)
    rect(ctx, j % 3 ? '#ffc166' : '#ffde99', a + 2, -83, 13, 25)
    rect(ctx, j % 4 ? '#ed904c' : '#ffdf85', a + 3, -37, 12, 19)
    if (j % 3 === 1) {
      orb(ctx, a + 9, -69, 4, '#56253b')
      rect(ctx, '#56253b', a + 5, -66, 8, 8)
    }
  }
  rect(ctx, '#09414a', -214, -53, 423, 9)
  rect(ctx, '#0d303c', -211, -100, 416, 9)
  rect(ctx, '#fadd9e', -92, -114, 185, 14)
  rect(ctx, '#113040', -35, -148, 60, 39)
  rect(ctx, '#edb449', -33, -134, 56, 15)
  path(ctx, '#142c3d', [-133, -101, -133, -154, -131, -154, -131, -101])
  path(ctx, '#183240', [-133, -146, 30, -111], 1.8)
  path(ctx, '#c8554e', [-131, -151, -159, -146, -131, -139])
  for (const i of [-173, -108, -45, 46, 113, 180]) {
    orb(ctx, i, 8, 10, '#151c27')
    orb(ctx, i, 8, 4, '#276361')
  }
  for (const i of [-149, -51, 47, 143]) {
    orb(ctx, i, -50, 8, '#dd6041')
    orb(ctx, i, -50, 4, '#ffdbaa')
  }
  glow(ctx, 199, -86, 60, '#ffbd5852')
  orb(ctx, 202, -85, 4, '#fffbd7')
  ctx.restore()
  for (let i = 0; i < 80; i++) {
    let u = fract(hash(i * 11) - t * 0.64),
      h = hash(i * 3)
    rect(ctx, '#ffe1cf85', x + 201 - u * 394, y + 42 + Math.sin(i * 2.4 + t * 6) * h * 9, 2 + 16 * u, 1.5 + h)
  }
}
function harbour(ctx, t) {
  rect(ctx, gradient(ctx, 0, 410, ['#272766', '#9c527c', '#fb9465', '#ffc979']), 0, 0, 1280, 414)
  const x = 795 - 2 * t
  glow(ctx, x, 225, 227, '#ffbc617a')
  orb(ctx, x, 225, 70, '#ffe9a8')
  for (let j = 1; j < 37; j++) {
    let a = hash(j * 3) * 1560 - 280 + t * 3,
      y = hash(5 * j) * 278
    rect(ctx, '#f09c8336', a, y, 72 + hash(j + 1) * 250, 1 + hash(j) * 7)
  }
  path(
    ctx,
    '#654273',
    [
      0, 308, 102, 223, 195, 273, 345, 236, 447, 212, 566, 288, 717, 260, 824, 305, 978, 253, 1175, 213, 1280,
      257, 1280, 410, 0, 410,
    ],
  )
  town(ctx, 389, 92, '#573e66', '#ffa66f99', t * 1.7)
  // A tall, triangulated waterfront tower.
  path(ctx, '#263963', [325, 386, 325, 114, 360, 77, 393, 154, 393, 386])
  path(
    ctx,
    '#e7a89b',
    [325, 113, 360, 77, 360, 382, 325, 336, 392, 260, 325, 183, 360, 137, 392, 177, 325, 261, 393, 335],
    3,
  )
  rect(ctx, '#ffe89b', 359, 31, 2, 49)
  town(ctx, 414, 180, '#202e4e', '#ffbe7ba8', t * 2.5)
  rect(ctx, gradient(ctx, 413, 725, ['#59436d', '#24365b', '#132c43']), 0, 414, 1280, 306)
  for (let j = 0; j < 940; j++) {
    let yy = hash(j * 3) * 303,
      dx = hash(j * 7) * 1300,
      xx = dx + Math.sin(t * 2.8 + j * 0.31) * yy * 0.05
    let gold = Math.abs(xx - x) < hash(j) * 180
    rect(
      ctx,
      gold
        ? j % 2
          ? '#ffc267bb'
          : '#ffa659c0'
        : ['#ceb7d446', '#091c3a66', '#fbad8441', '#3274a471'][j % 4],
      xx,
      414 + yy,
      4 + hash(j * 4) * (11 + yy * 0.17),
      1 + yy * 0.006,
    )
  }
  boat(ctx, t)
  for (let j = 0; j < 5; j++) {
    let bx = 450 + t * 46 + j * 44,
      by = 130 - j * 11 + 11 * s(t + j * 0.32),
      w = 12,
      jy = s(t * 5 + j) * 7
    path(ctx, '#422b4c', [bx - w, by + jy, bx - 4, by - 2, bx, by + 2, bx + 4, by - 2, bx + w, by + jy], 2.65)
  }
  for (let j = 0; j < 8; j++) {
    const xx = j * 235 - 62 - t * 14
    rect(ctx, '#0a1e2e', xx, 614, 29, 135)
    rect(ctx, '#182a39', xx - 4, 610, 39, 9)
  }
  rect(ctx, '#0b1b2d', 0, 637, 1280, 18)
  rect(ctx, '#4c3a51', 0, 636, 1280, 2)
}
function tram(ctx, t) {
  rect(ctx, gradient(ctx, 0, 720, ['#152146', '#79426b', '#111c32']), 0, 0, 1280, 720)
  const u = t * 24
  town(ctx, 445, 11, '#262847', '#dfb49074', u * 0.32)
  rect(ctx, '#273252', 0, 426, 1280, 119)
  for (let i = 0; i < 12; i++) {
    let x = i * 172 - u - 100,
      top = 48 + hash(i) * 124
    const col = ['#c75a56', '#eb9d54', '#277a82', '#664c73'][i % 4]
    rect(ctx, i % 2 ? '#363356' : '#2b3153', x, top, 169, 518 - top)
    for (let k = 0; k < 4; k++)
      for (let j = 0; j < 3; j++) {
        let a = x + j * 52 + 12,
          b = top + 17 + 53 * k
        rect(ctx, '#101c36', a, b, 36, 42)
        if (hash(i * 13 + k + j * 7) > 0.48) {
          rect(ctx, '#f7ac6699', a + 4, b + 2, 27, 35)
          rect(ctx, '#141b37ad', a + 16, b, 3, 39)
        }
      }
    rect(ctx, col, x, 375, 165, 48)
    rect(ctx, '#0d1b35', x, 417, 163, 106)
    rect(ctx, i % 3 ? '#e7985d' : '#4b9caa', x + 12, 430, 140, 72)
    for (let j = 0; j < 4; j++) rect(ctx, '#201a33', x + 11 + 35 * j, 427, 6, 88)
    path(ctx, '#151d34', [x - 7, 428, x + 13, 405, x + 164, 405, x + 165, 426])
    glow(ctx, x + 77, 458, 86, col + 'b6')
    rect(ctx, '#f4bb73', x + 4, 423, 159, 3)
  }
  rect(ctx, gradient(ctx, 519, 720, ['#16243d', '#39355a', '#111b37']), 0, 519, 1280, 210)
  for (let j = 0; j < 510; j++) {
    const a = hash(53 + j) * 1500 - u * 0.55,
      b = hash(j) * 197
    rect(
      ctx,
      ['#f78d666b', '#228a985f', '#141434bf', '#a375a277'][Math.floor((a + 260) / 86) % 4],
      a,
      520 + b,
      3 + hash(2 * j) * 46,
      1 + hash(7 * j) * 4,
    )
  }
  for (let j = 0; j < 2; j++) rect(ctx, '#fdcf924d', 0, 550 + 30 * j, 1280, 3)
  path(ctx, '#0a1935', [0, 36, 1280, 77], 3)
  let x = 640 + 500 * s((t - 2.4) * 0.21)
  ctx.save()
  ctx.translate(x, 549 + Math.sin(t * 4))
  path(ctx, '#0e1930', [-34, -391, -140, 36 + ((x - 140) * 41) / 1280 - 549], 6)
  for (let j of [-190, 180]) {
    orb(ctx, j, -9, 24, '#091327')
    orb(ctx, j, -9, 11, '#45435a')
  }
  rect(ctx, '#12223c', -284, -392, 568, 377)
  rect(ctx, '#177474', -284, -385, 568, 365)
  rect(ctx, '#ffc55d', -283, -251, 566, 61)
  rect(ctx, '#1b3741', -286, -203, 572, 8)
  for (let k = 0; k < 2; k++)
    for (let j = 0; j < 9; j++) {
      let a = j * 62 - 275,
        b = -376 + k * 197
      rect(ctx, '#0f2537', a, b, 56, 116)
      rect(ctx, gradient(ctx, b, b + 108, ['#ffe6a2', '#ef9949', '#8b4952']), a + 4, b + 4, 48, 106)
      if (hash(j + k * 17) > 0.33) {
        const z = b + 61 - hash(j * 5) * 12
        orb(ctx, a + 24, z, 13, '#282037')
        path(ctx, '#282037', [a + 5, b + 110, a + 12, z + 18, a + 30, z + 9, a + 48, z + 24, a + 50, b + 110])
      }
      rect(ctx, '#31273e', a, b + 31, 55, 5)
      rect(ctx, '#ededdb40', a + 6, b + 9, 3, 95)
    }
  for (let j = 0; j < 3; j++) {
    orb(ctx, -255 + 257 * j, -224, 6, '#f9655a')
    rect(ctx, '#135354', -201 + j * 170, -232, 67, 16)
  }
  orb(ctx, 271, -53, 13, '#ffe896')
  glow(ctx, 268, -53, 100, '#ffc95587')
  for (let j = 0; j < 220; j++) {
    let a = hash(j) * 565 - 284,
      b = 24 + hash(j * 3) * 162
    rect(
      ctx,
      j % 3 ? '#ffcc734f' : '#10b3b541',
      a + s(b + t * 6) * 9,
      b,
      4 + 30 * hash(8 + j),
      1 + hash(j) * 3,
    )
  }
  ctx.restore()
  for (let j = 0; j < 3; j++) {
    let a = j * 762 - 175 * t + 67
    rect(ctx, '#080f27', a, 0, 15, 602)
    rect(ctx, '#0d1a32', a - 11, 467, 40, 147)
    orb(ctx, a + 7, 75, 20, '#ffdf96')
    glow(ctx, a + 7, 75, 120, '#e398599d')
  }
  for (let j = 1; j < 385; j++) {
    let z = 0.4 + hash(j + 11) * 0.76,
      y = fract(hash(j) + t * z * 1.55) * 825 - 64,
      x = fract(hash(j * 8.1) - 0.075 * t) * 1350 - 25
    path(ctx, '#d1dfff5f', [x, y, x - z * 5, y + 29 * z], 1.6 * z)
  }
}
function stage(ctx, t, level) {
  let strength = level / 100
  rect(ctx, '#130e2d', 0, 0, 1280, 720)
  glow(ctx, 645, 351, 520, '#622484')
  for (let j = 0; j < 8; j++) {
    const x = 99 + j * 156,
      to = x + 303 * s(0.94 * t + j)
    path(ctx, gradient(ctx, 0, 590, [j % 2 ? '#ff79e26e' : '#5bdaff99', '#40386d00']), [
      x - 7,
      0,
      x + 7,
      0,
      to + 138,
      590,
      to - 121,
      590,
    ])
  }
  ctx.save()
  ctx.translate(640, 320)
  for (let j = 0; j < 4; j++) {
    const p = 100 + j * 40 + 28 * strength
    ctx.beginPath()
    ctx.strokeStyle = ['#ffb76b', '#ff72c7', '#9a7bf2', '#55d2ff'][j]
    ctx.lineWidth = 3 + 3 * strength
    for (let i = 0; i <= 147; i++) {
      let a = (tau * i) / 147 + t * 0.08,
        r = p + (15 + strength * 28) * s(5 * a + t * 3 - j * 0.5) + 6 * c(a * 25 - t * 4)
      ctx.lineTo(c(a) * r, s(a) * r)
    }
    ctx.stroke()
  }
  ctx.restore()
  for (let i = 0; i < 109; i++) {
    let h = 7 + 105 * strength * (0.58 + 0.42 * s(7 * i + t * 6)) * (0.8 + 0.4 * c(t - i * 0.45))
    rect(ctx, gradient(ctx, 530 - h, 530, ['#ffb17d', '#ff4c9b']), i * 12, 530 - h, 6, h)
    rect(ctx, '#a045827a', i * 12, 534, 6, h * 0.81)
  }
  rect(ctx, gradient(ctx, 540, 720, ['#100e2400', '#0a081f']), 0, 540, 1280, 180)
  for (let j = 0; j < 72; j++) {
    let a = j * 19 - 30,
      h = 640 + 65 * hash(j * 3) + s(t * 6 + j) * 14
    orb(ctx, a, h, 14, '#0d0921')
    path(ctx, '#0d0921', [a - 32, 720, a - 21, h + 14, a, h + 6, a + 21, h + 14, a + 32, 720])
    if (j % 5 === 1) path(ctx, '#0d0921', [a, h + 24, a + 22, h - 24, a + 14 + 26 * s(t * 4 + j), h - 65], 10)
  }
}
export function motion(ctx, i, t, w, h, energy = 65, anchor = 0.5) {
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, 0, w, h)
  ctx.clip()
  const scale = Math.max(w / 1280, h / 720)
  ctx.translate((w - 1280 * scale) * anchor, (h - 720 * scale) / 2)
  ctx.scale(scale, scale)
  ;[harbour, tram, stage][+i](ctx, t, energy)
  ctx.restore()
}
