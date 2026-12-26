import { label, rect, prepare, line, dot, grad, clamp, poly } from '../ui.js'
import { sol } from './intonation.js'
const W = 1040,
  H = 630
function clef(c, x, y, s) {
  c.save()
  c.translate(x, y)
  c.scale(s, s)
  c.strokeStyle = '#dcfff1'
  c.lineWidth = 3
  c.lineCap = 'round'
  c.beginPath()
  c.moveTo(5, 52)
  c.bezierCurveTo(18, 52, 14, 42, 12, 30)
  c.lineTo(-6, -51)
  c.bezierCurveTo(-9, -67, -6, -78, 2, -84)
  c.bezierCurveTo(15, -66, 11, -52, -1, -38)
  c.bezierCurveTo(-17, -20, -30, -10, -24, 6)
  c.bezierCurveTo(-16, 28, 17, 26, 24, 9)
  c.bezierCurveTo(30, -7, 15, -23, 1, -17)
  c.bezierCurveTo(-12, -12, -15, 2, -3, 9)
  c.stroke()
  c.beginPath()
  c.moveTo(-3, 9)
  c.bezierCurveTo(-19, 0, -10, -20, 3, -21)
  c.bezierCurveTo(22, -24, 31, -6, 25, 7)
  c.bezierCurveTo(25, -14, -9, -14, -3, 9)
  c.fillStyle = '#dcfff1'
  c.fill()
  c.beginPath()
  c.moveTo(2, -84)
  c.bezierCurveTo(29, -43, -27, -25, -23, 6)
  c.bezierCurveTo(-38, -30, 15, -42, 2, -84)
  c.fill()
  c.beginPath()
  c.moveTo(5, 52)
  c.bezierCurveTo(-10, 53, -13, 44, -10, 38)
  c.stroke()
  dot(c, -6, 38, 6, '#dcfff1')
  c.restore()
}
function rest(c, x, y, col) {
  c.save()
  c.translate(x, y)
  c.strokeStyle = col
  c.lineWidth = 4
  c.lineJoin = 'round'
  c.beginPath()
  c.moveTo(-5, -23)
  c.lineTo(7, -10)
  c.lineTo(-5, 1)
  c.lineTo(6, 13)
  c.quadraticCurveTo(-13, 7, -5, 23)
  c.stroke()
  c.restore()
}
const x1 = 125,
  x2 = 1009,
  sp = 21
const base = (j) => (j ? 414 : 139)
const rowY = (j) => base(j) + 46
const calcX = (score, beat) => x1 + ((x2 - x1) * beat) / (score.beats * 2)
function xFor(score, n) {
  return calcX(score, (n.bar % 2) * score.beats + n.beat + (n.len === 0.5 ? 0.25 : 0.5))
}
export function closestAt(sc, x, y, compact = false) {
  let row = y > (compact ? 257 : 295) ? 1 : 0
  const ns = sc.notes.filter((n) => Math.floor(n.bar / 2) === row)
  const beat = clamp((x - x1) / (x2 - x1), 0, 1) * sc.beats * 2
  return (ns.find((n) => beat < n.beat + (n.bar % 2) * sc.beats + n.len) || ns.at(-1)).index
}
function cloud(c, x, y, r, col) {
  const d = c.createRadialGradient(x, y, 0, x, y, r)
  d.addColorStop(0, col)
  d.addColorStop(1, '#15295500')
  rect(c, x - r, y - r, r * 2, r * 2, 0, d)
}
let background
function sky() {
  const canvas = document.createElement('canvas'),
    c = prepare(canvas, W, H, 1.6)
  rect(c, 0, 0, W, H, 0, grad(c, 0, H, '#151832', '#101937', '#17264a'))
  cloud(c, 110, 323, 540, '#273e79ae')
  cloud(c, 900, 100, 440, '#5a338e91')
  cloud(c, 735, 637, 420, '#14677999')
  for (let i = 0; i < 63; i++) {
    const a = Math.abs(Math.sin(731.1 * i)),
      b = Math.abs(Math.cos(13.03 * i))
    dot(c, W * a, H * b, i % 5 === 0 ? 1.8 : 0.95, '#c4feff35')
  }
  for (let j = 0; j < 17; j++) {
    let p = []
    for (let i = 0; i <= 100; i++)
      p.push([
        (i / 100) * W,
        593 + 39 * Math.sin(i / 14 + j * 0.037) + 12 * Math.cos(i / 8 - j * 0.12) + j * 2,
      ])
    line(c, p, '#88f4db20', 1.1)
  }
  return canvas
}
export const noteColor = (obs, n, focused) =>
  !n.degree
    ? '#babdd1'
    : focused
      ? '#ffe692'
      : obs?.diff == null
        ? '#fdf8e7'
        : Math.abs(obs.diff) > 35
          ? '#ffad79'
          : '#91f0da'
export function staff(canvas, state, play = -1) {
  const compact = canvas.id === 'stave'
  const c = prepare(canvas, W, compact ? 520 : H, 1.6)
  const { score, which, report, frames, offset, solfege } = state
  c.save()
  c.drawImage((background ??= sky()), 0, 0, W, H)
  const moving = play >= 0 && play <= score.length
  for (let row = 0; row < 2; row++) {
    const y = compact ? (row ? 375 : 119) : base(row),
      ns = score.notes.filter((n) => Math.floor(n.bar / 2) === row),
      lineEnd = y + sp * 2
    for (let l = -2; l <= 2; l++)
      line(
        c,
        [
          [26, y + l * sp],
          [x2, y + l * sp],
        ],
        '#d7efff95',
        2,
      )
    for (let k = 0; k <= 2; k++) {
      const x = k === 0 ? 26 : calcX(score, k * score.beats)
      line(
        c,
        [
          [x, y - 2 * sp],
          [x, lineEnd],
        ],
        '#d7efffbd',
        2,
      )
    }
    if (row === 1)
      line(
        c,
        [
          [x2 - 6, y - 2 * sp],
          [x2 - 6, lineEnd],
        ],
        '#e5ffffdb',
        4,
      )
    clef(c, 58, y + sp, 1.04)
    if (row === 0)
      for (let k = 0; k < 2; k++)
        label(c, k ? 4 : score.beats, 101, y + (k ? 20 : -21), 37, '#f1f5fe', 'center', 740)
    if (score.oct === -12) label(c, '8', 61, y + 87, 17, '#dae9fe', 'center')
    for (let j = 0; j < 2; j++) {
      const x = calcX(score, j * score.beats)
      label(c, '0' + (2 * row + j + 1), x + 12, y - 102, 19, '#b5c3db', 'center', 620)
    }
    for (let j = 0; j <= 2 * score.beats; j++) {
      const x = calcX(score, j)
      line(
        c,
        [
          [x, y + 106],
          [x, y + 128],
        ],
        '#b3c5dc5e',
        1.6,
      )
    }
    line(
      c,
      [
        [x1, y + 117],
        [x2, y + 117],
      ],
      '#ceffff5c',
      1.65,
      [5, 6],
    )
    const at = (n) => lineEnd - ((n.degree - 3) * sp) / 2
    ns.forEach((n, i) => {
      const x = xFor(score, n),
        b = at(n),
        hit = moving ? play >= n.at && play < n.at + n.duration : n.index === which,
        obs = report?.[n.index],
        col = noteColor(obs, n, hit),
        w = ((x2 - x1) * n.len) / (2 * score.beats),
        rx = calcX(score, score.beats * (n.bar % 2) + n.beat)
      const guess = state.picks?.indexOf(n.index) ?? -1
      if (guess >= 0) {
        rect(c, x - 21, y + 98, 42, 42, 12, '#f8ebbb')
        label(c, guess === 0 ? '↓' : '↑', x, y + 119, 35, '#173957', 'center', 750)
      }
      if (hit) {
        rect(c, rx + 4, y - 88, w - 8, 227, 13, '#f7c66b18')
        rect(c, rx + 5, y - 88, w - 10, 4, 2, '#fdda92')
      }
      if (n.degree === 0) {
        rest(c, x, y, col)
        return
      }
      if (n.degree === 1)
        line(
          c,
          [
            [x - 22, b],
            [x + 22, b],
          ],
          '#ddf2ff',
          2,
        )
      const tail = n.len === 0.5 ? ns[i + (n.beat % 1 ? -1 : 1)] : n
      const flip = Math.min(n.degree, tail.degree) >= 7,
        dir = flip ? 1 : -1,
        stemEnd = (flip ? Math.max(b, at(tail)) : Math.min(b, at(tail))) + dir * sp * 3
      const tip = x - 12 * dir
      line(
        c,
        [
          [tip, b],
          [tip, stemEnd],
        ],
        col,
        3.3,
      )
      if (n.len === 0.5 && !Number.isInteger(n.beat))
        line(
          c,
          [
            [xFor(score, tail) - dir * 12, stemEnd],
            [tip + 1.2, stemEnd],
          ],
          col,
          8.2,
        )
      c.save()
      c.translate(x, b)
      c.rotate(-0.33)
      c.beginPath()
      c.ellipse(0, 0, 14, 9, 0, 0, Math.PI * 2)
      c.shadowColor = col
      c.shadowBlur = hit ? 24 : 8
      if (n.len < 2) {
        c.fillStyle = col
        c.fill()
      } else {
        c.lineWidth = 4.8
        c.strokeStyle = col
        c.stroke()
      }
      c.restore()
      if (n.len === 3) dot(c, x + 26, b - 5, 3.5, col)
      if (solfege) label(c, sol[n.degree], x, y + 89, 23, col, 'center', 650)
      if (frames?.length && obs) {
        let path = []
        const send = () => {
          if (path.length > 1)
            line(
              c,
              path,
              obs.diff === null ? '#bac7d8' : Math.abs(obs.diff) > 35 ? '#ffab73' : '#74ead4',
              4.2,
            )
          path = []
        }
        for (const f of frames) {
          if (f.t < n.at + offset + 0.03 || f.t >= n.at + n.duration + offset - 0.025) continue
          if (f.m === null) {
            send()
            continue
          }
          path.push([
            rx + w * ((f.t - offset - n.at) / n.duration),
            y + 117 - clamp((f.m - n.midi) * 18, -27, 27),
          ])
        }
        send()
      }
    })
    if (
      moving &&
      play >= row * score.beats * score.spb * 2 &&
      play < (row + 1) * score.beats * score.spb * 2
    ) {
      const x = calcX(score, play / score.spb - row * score.beats * 2)
      line(
        c,
        [
          [x, y - 91],
          [x, y + 137],
        ],
        '#ffdf87',
        3,
      )
      dot(c, x, y - 92, 6, '#ffdf87')
    }
  }
  if (compact) {
    c.restore()
    return
  }
  label(
    c,
    state.source === 'demo' ? '合成試唱' : state.source === 'mine' ? '我的試唱' : '示範旋律',
    36,
    588,
    22,
    '#f9f5d7',
  )
  if (report) label(c, '虛線代表目標音高　·　橙色提示重聽', 1003, 588, 21, '#cae6ed', 'right', 480)
  else label(c, '按音符單獨聆聽', 1003, 588, 22, '#cae6ed', 'right', 510)
  c.restore()
}
