import { label, rect, prepare, line, dot, clamp, grad } from '../ui.js'
import { hz, sol } from './intonation.js'
// The full-height orange/teal trace is the singer, the dashed line is the
// current written pitch. Do not connect unvoiced islands or display fabricated zeros.
function segment(c, n, frames, offset, x0, x1, y0, h, margin, col, width, clipMark = false) {
  if (!n.midi) return
  let points = [],
    last = -1
  function send() {
    if (points.length >= 2) line(c, points, col, width)
    else if (points.length === 1) dot(c, ...points[0], width * 0.5, col)
    points = []
  }
  for (const { m, t } of frames) {
    const u = (t - offset - n.at) / n.duration
    if (u < 0 || u >= 1) continue
    if (m === null) {
      send()
      continue
    }
    if (t - last > 0.03) send()
    const d = (m - n.midi) * 100
    const x = x0 + (x1 - x0) * u,
      y = y0 - h * clamp(d / margin, -1, 1)
    if (clipMark && Math.abs(d) > margin) dot(c, x, y, width * 0.71, '#b44123')
    points.push([x, y])
    last = t
  }
  send()
}
export function closePitch(canvas, a) {
  const n = a.score.notes[a.which],
    report = a.report?.[a.which]
  const wrap = canvas.parentElement
  wrap.hidden = !n.midi || !a.frames.length
  if (wrap.hidden) return
  const c = prepare(canvas, 570, 205, 1.5),
    good = report?.diff != null && Math.abs(report.diff) <= 35
  const limit = 100 * Math.max(1, Math.ceil(Math.abs(report?.diff || 0) / 100))
  const color = report?.diff == null ? '#b5bfd1' : good ? '#73ebcf' : '#ffae67'
  const h = 58
  rect(c, 0, 0, 570, 205, 19, grad(c, 0, 205, '#24274e', '#142447'))
  rect(c, 84, 84 - (h * 35) / limit, 462, (h * 70) / limit, 5, '#6ffff41e')
  const left = 84,
    right = 546
  for (const sign of [1, 0, -1]) {
    const y = 84 - sign * h
    label(
      c,
      sign ? (sign > 0 ? '+' : '−') + limit : '目標',
      71,
      y,
      19,
      !sign ? '#8cf3da' : '#bec6e0',
      'right',
      600,
    )
    line(
      c,
      [
        [left, y],
        [right, y],
      ],
      !sign ? '#88f8df' : '#d1dbff35',
      sign ? 1 : 2,
      sign ? [] : [8, 5],
    )
  }
  for (const t of [0.14, 0.84])
    line(
      c,
      [
        [left + t * 462, 24],
        [left + t * 462, 144],
      ],
      '#dae2fd45',
      1.8,
      [4, 4],
    )
  c.lineJoin = 'round'
  c.lineCap = 'round'
  segment(c, n, a.frames, a.offset, left, right, 84, h, limit, color, 5, true)
  label(c, '目標 ' + hz(n.midi).toFixed(1) + ' Hz', 24, 177, 22, '#a1f3e8', 'left', 600)
  label(
    c,
    report?.m == null ? '未有穩定音高' : '試唱 ' + hz(report.m).toFixed(1) + ' Hz',
    544,
    177,
    22,
    color,
    'right',
    600,
  )
  canvas.setAttribute(
    'aria-label',
    report?.m == null
      ? '未有穩定音高'
      : '目標 ' + hz(n.midi).toFixed(1) + ' Hz，試唱中位數 ' + hz(report.m).toFixed(1) + ' Hz',
  )
}
export function renderBar(canvas, score, original, attempt, which, time = -1) {
  const c = prepare(canvas, 920, 354, 1.42)
  rect(c, 0, 0, 920, 354, 0, grad(c, 0, 354, '#111c39', '#20254b'))
  const x = (t) => 82 + (t / score.length) * 818
  for (let j = 0; j < score.beats; j++)
    label(c, '0' + (j + 1), x(j * score.spb) + 9, 27, 20, '#c2d1ff', 'left', 660)
  for (const sign of [1, 0, -1]) {
    const y = 169 - sign * 93
    label(c, sign === 1 ? '+100' : sign === -1 ? '−100' : '目標', 68, y, 19, '#d5e1ed', 'right', 650)
    line(
      c,
      [
        [79, y],
        [899, y],
      ],
      sign ? '#778fbd55' : '#f8fae9a8',
      2,
      sign ? [] : [5, 8],
    )
  }
  rect(c, 82, 169 - 93 * 0.35, 818, 186 * 0.35, 3, '#9ee8d627')
  c.lineCap = c.lineJoin = 'round'
  for (let n of score.notes) {
    const a = x(n.at),
      b = x(n.at + n.duration)
    const chosen = time < 0 ? n.index === which : time >= n.at && time < n.at + n.duration
    if (chosen) rect(c, a, 46, b - a, 284, 8, '#f9faff15')
    if (chosen) rect(c, a + 2, 44, b - a - 4, 4, 2, '#ffffffcc')
    line(
      c,
      [
        [a, 46],
        [a, 328],
      ],
      '#a1bbe644',
      1.4,
    )
    for (let [take, col] of [
      [original, '#ffb570'],
      [attempt, '#62eed1'],
    ]) {
      if (!take) continue
      segment(c, n, take.frames, take.offset, a, b, 169, 93, 100, col, 4.2)
    }
    label(c, sol[n.degree], (a + b) / 2, 303, 26, chosen ? '#fff2a9' : '#e7f1ff', 'center', 670)
  }
  if (time >= 0 && time <= score.length) {
    line(
      c,
      [
        [x(time), 45],
        [x(time), 325],
      ],
      '#ffe393',
      3,
    )
    dot(c, x(time), 42, 5, '#ffe393')
  }
}
