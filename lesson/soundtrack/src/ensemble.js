// A class submits cue lists, not the film. Select every field explicitly.
// In particular, the editor's title, notes, captions, user assets, embedded
// bytes, file names, song and group members never appear in the payload.
import { validScore, freshTake, sampleTake, secondPierTake, cueName } from './scoring.js'
import { duration } from './timeline.js'
import { audibleAt } from './listening.js'

export const limit = 40,
  packetType = 'DD365-PERFORMANCE-1'
export const cutGrid = (p) => p.shots.map((s) => Math.round(s.dur * 100))
export const roomKey = (p) => cutGrid(p).join('-')
export const signature = (p) => p.shots.length + ' 鏡　／　' + duration(p).toFixed(2) + ' 秒'
const good = (t) => validScore({ version: 1, active: 0, takes: [t, t] })
const alphabet = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'
export function code() {
  const raw = crypto.getRandomValues(new Uint8Array(5))
  return [...raw].map((v) => alphabet[v % alphabet.length]).join('')
}
function clean(t, span) {
  if (!good(t)) throw Error('演奏資料不完整，請重新匯出。')
  return {
    gain: t.gain,
    line: t.line.slice(),
    hits: t.hits
      .filter((h) => h.at < span)
      .map(({ at, k, g }) => ({ at, k, g }))
      .sort((a, b) => a.at - b.at || a.k - b.k || a.g - b.g),
  }
}
export function packet(p, t, id = code()) {
  if (!/^[2-9A-HJKMNP-Z]{5}$/.test(id)) throw Error('演奏代號不正確。')
  return { type: packetType, id, grid: cutGrid(p), take: clean(t, duration(p)) }
}
export function readRow(raw, p) {
  if (
    !raw ||
    raw.type !== packetType ||
    typeof raw.id !== 'string' ||
    !Array.isArray(raw.grid) ||
    !good(raw.take)
  )
    return 'invalid'
  if (JSON.stringify(raw.grid) !== JSON.stringify(cutGrid(p))) return 'cut'
  try {
    const compact = packet(p, raw.take, raw.id)
    if (compact.take.hits.length !== raw.take.hits.length) return 'invalid'
    return compact
  } catch {
    return 'invalid'
  }
}
export async function addRows(files, p, stored = []) {
  const list = [...stored]
  const result = { list, added: 0, repeat: 0, cut: 0, invalid: 0, full: 0 }
  for (const file of files) {
    if (list.length >= limit) {
      result.full++
      continue
    }
    if (!file || file.size > 8192 || file.size < 90) {
      result.invalid++
      continue
    }
    try {
      const row = readRow(JSON.parse(await file.text()), p)
      if (typeof row === 'string') {
        result[row]++
        continue
      }
      if (list.some((x) => x.id === row.id)) {
        result.repeat++
        continue
      }
      list.push(row)
      result.added++
    } catch {
      result.invalid++
    }
  }
  return result
}
export function checkSound(t, span) {
  const q = clean(t, span)
  // A flat muted track does not become a different performance just because
  // the hidden fader has changed. Ignore events beyond the end of the film.
  return JSON.stringify([q.line.map((v) => v * q.gain), q.hits])
}
export const isPair = (a, b, n) => !!(a && b && checkSound(a, n) !== checkSound(b, n))
export const performanceLabel = (id) => (id.length === 2 ? '示例 ' + id : id)
export function examples(p) {
  const t = duration(p)
  const cut = p.shots.length > 1 ? p.shots[0].dur : t / 2
  const gap = Math.min(0.55, cut * 0.6, (t - cut) * 0.6)
  const bell = (v) => ({
    ...freshTake(38),
    hits: [{ at: Math.round((cut + v * gap) * 100) / 100, k: 0, g: 96 }],
  })
  const response = secondPierTake()
  response.hits.forEach((h) => (h.at = Math.min(t - 0.01, Math.round(((h.at * t) / 12) * 100) / 100)))
  return [bell(-1), bell(1), sampleTake(0, t), response].map((take, i) => ({
    id: '0' + (i + 1),
    take: clean(take, t),
  }))
}
export function lineInfo(t, point, span) {
  const sample = audibleAt(t, point, span),
    h = sample.nearby[0]
  return { ...sample, time: h?.at ?? null, name: h ? cueName(h.k) : '', k: h?.k ?? -1 }
}
// Find a concrete listening contrast. A cue versus an empty onset window,
// timbre and timing are compared separately. This never scores a pupil.
export function contrast(rows, point, span) {
  const parts = rows.map((r) => lineInfo(r.take, point, span))
  const keys = rows.map((r) => checkSound(r.take, span))
  let best = null,
    distance = -1
  for (let i = 0; i < rows.length; i++)
    for (let j = i + 1; j < rows.length; j++) {
      if (keys[i] === keys[j]) continue
      const a = parts[i],
        b = parts[j]
      const delta = Math.abs(a.gain - b.gain)
      const separation = Math.abs((a.time ?? 0) - (b.time ?? 0))
      let why = '',
        weight = 0
      if (a.k >= 0 && a.k === b.k && separation >= 0.1) {
        weight = 600 + separation
        why = '同一種聲音，相距 ' + separation.toFixed(2) + ' 秒。'
      } else if ((a.k === -1) !== (b.k === -1)) {
        weight = 450 + delta
        why = '一段有新音效，另一段沒有。'
      } else if (a.k !== b.k) {
        weight = 300 + delta
        why = '最接近的聲音是' + a.name + '和' + b.name + '。'
      } else if (delta > 0) {
        weight = 100 + delta
        why = '此刻的原曲音量設定相差 ' + delta + ' 個百分點。'
      } else if (a.nearby.length !== b.nearby.length) {
        weight = 50
        why = '範圍內出現的音效數目不同。'
      } else if (a.k >= 0 && a.nearby[0].g !== b.nearby[0].g) {
        weight = 30
        why = '兩段加入相同聲音，力度不同。'
      } else {
        why = '此刻的線索相近，請比較整段演奏。'
      }
      if (weight > distance) {
        best = { pair: [i, j], why }
        distance = weight
      }
    }
  return best
}

// A teacher may pause a lesson and take the anonymous performances to another
// machine. Only accept a complete collection. No row is committed on failure.
const classType = 'DD365-EXHIBITION-1'
const maxCollectionSize = limit * 8192 + 4096
export function collection(p, { rows, point, selected }) {
  if (!Array.isArray(rows) || !rows.length || rows.length > limit) throw Error('請先加入本班演奏。')
  const items = rows.map((r) => packet(p, r.take, r.id))
  if (new Set(items.map((r) => r.id)).size !== items.length) throw Error('有重複的演奏代號。')
  const chosen = selected.map((i) => items[i].id)
  const centiseconds = Math.min(Math.round(duration(p) * 100) - 1, Math.max(0, Math.round(point * 100)))
  return {
    type: classType,
    grid: cutGrid(p),
    centiseconds,
    chosen,
    entries: items.map(({ id, take }) => ({ id, take })),
  }
}
export async function restoreCollection(file, p) {
  if (!file || file.size > maxCollectionSize || file.size < 90) return 'invalid'
  try {
    const raw = JSON.parse(await file.text())
    if (raw?.type !== classType) return null
    if (!Array.isArray(raw.grid)) return 'invalid'
    if (JSON.stringify(raw.grid) !== JSON.stringify(cutGrid(p))) return 'cut'
    const { centiseconds, chosen, entries } = raw
    if (
      !Number.isInteger(centiseconds) ||
      centiseconds < 0 ||
      centiseconds >= Math.round(duration(p) * 100) ||
      !Array.isArray(chosen) ||
      chosen.length > 2 ||
      new Set(chosen).size !== chosen.length ||
      !Array.isArray(entries) ||
      !entries.length ||
      entries.length > limit
    )
      return 'invalid'
    const rows = [],
      ids = new Map()
    for (const entry of entries) {
      const row = readRow({ type: packetType, grid: raw.grid, id: entry?.id, take: entry?.take }, p)
      if (typeof row === 'string' || ids.has(row.id)) return 'invalid'
      ids.set(row.id, rows.length)
      rows.push(row)
    }
    if (chosen.some((x) => !ids.has(x))) return 'invalid'
    return { rows, point: centiseconds / 100, selected: chosen.map((x) => ids.get(x)), demo: false }
  } catch {
    return 'invalid'
  }
}
