import { cueName, levelAt } from './scoring.js'

// Centiseconds avoid divergent windows and rounding across the two players.
export function listenWindow(point, duration) {
  const end = Math.max(1, Math.round(duration * 100))
  const focus = Math.min(end - 1, Math.max(0, Math.round(point * 100)))
  const size = Math.min(320, end)
  const left = Math.min(end - size, Math.max(0, focus - Math.floor(size / 2)))
  return { from: left / 100, to: (left + size) / 100, point: focus / 100 }
}
export function audibleAt(take, point, duration) {
  const part = listenWindow(point, duration)
  const gain = Math.round(take.gain * levelAt(take.line, part.point / duration))
  // Report onsets, not an assertion that the listener heard a specific sound.
  const nearby = take.hits
    .filter((h) => h.at >= part.from && h.at < part.to)
    .sort((a, b) => Math.abs(a.at - part.point) - Math.abs(b.at - part.point) || a.at - b.at)
  return { ...part, gain, nearby }
}
export function cueSummary(item) {
  const h = item.nearby[0]
  const sound = h ? soundLabel(h) : '這段時間沒有新音效開始'
  return '原曲設定 ' + item.gain + '%　·　' + sound
}
const soundLabel = (h) => h.at.toFixed(2) + ' 秒 ' + cueName(h.k)
export function chosenPoint(mark, total) {
  return listenWindow(mark ?? total / 2, total).point
}
export function evidenceRange(x, takes, duration) {
  const { from, to } = listenWindow(x.point, duration)
  return [
    '對照位置　' + x.point.toFixed(2) + ' 秒　／　重聽 ' + from.toFixed(2) + ' 至 ' + to.toFixed(2) + ' 秒',
    ...x.order.map((v, i) => {
      const row = audibleAt(takes[v], x.point, duration)
      const mark = x.marks[i]
      return (
        (i === 0 ? '第一段' : '第二段') +
        (mark == null ? '（沒有標記）' : '（標記 ' + mark.toFixed(2) + ' 秒）') +
        '　' +
        cueSummary(row)
      )
    }),
  ].join('\n')
}
