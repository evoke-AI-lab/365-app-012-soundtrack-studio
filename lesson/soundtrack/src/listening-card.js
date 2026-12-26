import { audibleAt, cueSummary } from './listening.js'
import { pads } from './scoring.js'
import { canvas, drawStudyFrame, dims, prime } from './picture.js'
import { duration } from './timeline.js'

const ink = '#FAF7EE',
  apricot = '#FFC576',
  mint = '#8DE5D3',
  gray = '#BFBDCD'
const type = '-apple-system,"PingFang HK","Microsoft JhengHei",sans-serif'
function lines(c, t, width, rows) {
  let a = ['']
  for (const ch of [...t.replace(/\s+/g, ' ')]) {
    let i = a.length - 1
    if (c.measureText(a[i] + ch).width > width && !/^[，。！？；、」》]$/.test(ch)) {
      if (a.length === rows) {
        a[i] = a[i].slice(0, -1) + '…'
        break
      }
      a.push(ch)
    } else a[i] += ch
  }
  return a
}
export async function listeningCard(film, x, takes, song) {
  const span = duration(film)
  const output = canvas(1440, 1800),
    g = output.getContext('2d')
  const text = (t, x, y, size, c = ink, w = 600, max = 1296, align = 'left') => {
    g.font = w + ' ' + size + 'px ' + type
    g.textAlign = align
    g.textBaseline = 'middle'
    g.fillStyle = c
    g.fillText(t, x, y, max)
  }
  const box = (x, y, w, h, color, r = 0) => {
    g.fillStyle = color
    g.beginPath()
    if (r && g.roundRect) g.roundRect(x, y, w, h, r)
    else g.rect(x, y, w, h)
    g.fill()
  }
  const grad = g.createLinearGradient(100, 30, 1440, 1770)
  grad.addColorStop(0, '#312338')
  grad.addColorStop(0.48, '#111322')
  grad.addColorStop(1, '#152B31')
  box(0, 0, 1440, 1800, grad)
  const [fw, fh] = dims(film, 1536)
  const image = canvas(fw, fh)
  await prime(film)
  await drawStudyFrame(image, film, x.point, { exact: true })
  const z = Math.min(1296 / fw, 660 / fh)
  g.save()
  box(72, 220, 1296, 660, '#090A12', 30)
  g.clip()
  g.drawImage(image, (1440 - fw * z) / 2, 550 - (fh * z) / 2, fw * z, fh * z)
  g.restore()
  text('DD365     /     012         聲畫實驗室', 72, 74, 32, apricot, 740)
  text(
    (x.pair ? '全班配樂展     ·     ' : '同學盲聽     ·     ') + x.counts.reduce((a, b) => a + b, 0) + ' 票',
    1368,
    74,
    32,
    ink,
    610,
    630,
    'right',
  )
  text('哪一段較能表達「' + x.prompt + '」？', 70, 153, 56, ink, 740)
  box(94, 242, 212, 66, '#090913df', 18)
  text(x.point.toFixed(2) + ' 秒', 200, 275, 33, mint, 760, 188, 'center')
  text('《' + film.title + '》   /   ' + song, 68, 934, 32, ink, 660, 900)
  text('兩段相若　' + x.counts[2] + ' 票', 1366, 934, 29, gray, 600, 372, 'right')
  for (const [i, v] of x.order.entries()) {
    const track = takes[v],
      y = 988 + i * 220
    const hue = i ? mint : apricot,
      row = audibleAt(track, x.point, span)
    box(72, y, 1296, 200, '#FFFFFF0C', 24)
    text(
      (i === 0 ? '第一段' : '第二段') + '  /  ' + (x.pair?.names[v] || ['甲', '乙'][v] + '版'),
      108,
      y + 54,
      35,
      hue,
      750,
      364,
    )
    text(x.counts[i] + ' 票', 108, y + 127, 46, ink, 730, 246)
    const start = 463,
      w = 852
    const xpos = (t) => start + (w * t) / span
    box(start, y + 23, w, 93, '#070C1555', 10)
    box(xpos(row.from), y + 23, (w * (row.to - row.from)) / span, 93, hue + '28', 4)
    let elapsed = 0
    for (const p of film.shots.slice(0, -1)) {
      elapsed += p.dur
      box(xpos(elapsed), y + 23, 2, 93, '#ffffff50')
    }
    g.strokeStyle = hue
    g.lineWidth = 4
    g.beginPath()
    track.line.forEach((k, j) => {
      const xx = start + (w * j) / (track.line.length - 1),
        yy = y + 85 - k * track.gain * 0.0048
      if (!j) g.moveTo(xx, yy)
      else g.lineTo(xx, yy)
    })
    g.stroke()
    track.hits
      .filter((h) => h.at < span)
      .forEach((h) => {
        g.fillStyle = pads[h.k][3]
        g.beginPath()
        g.arc(xpos(h.at), y + 99, 7, 0, Math.PI * 2)
        g.fill()
      })
    box(xpos(x.point) - 2, y + 14, 4, 110, ink)
    text(cueSummary(row), start, y + 154, 30, ink, 540, w)
  }
  text('色線表示原曲的音量設定，圓點是音效起點。白線是兩版的同一刻。', 76, 1458, 26, gray, 540)
  const why = x.why || '重聽畫面前後的聲音。你想把哪一個聲音移前或延後？為甚麼？'
  text(x.why ? '我們聽到的線索' : '下一次試映', 76, 1539, 34, mint, 740)
  g.font = '550 33px ' + type
  const response = lines(g, why, 1284, 3)
  for (const [i, t] of response.entries()) text(t, 76, 1600 + i * 48, 33, ink, 550)
  text('同一個畫面，可以有不同感受。', 76, 1755, 26, gray, 520)
  text('DD365     /     2027', 1366, 1755, 24, gray, 600, 490, 'right')
  return new Promise((ok, bad) =>
    output.toBlob((b) => (b ? ok(b) : bad(Error('未能建立圖卡。'))), 'image/png'),
  )
}
