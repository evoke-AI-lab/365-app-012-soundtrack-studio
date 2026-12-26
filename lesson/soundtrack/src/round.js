import { discs, groups } from './catalog.js'
export function shuffled(list, rng = Math.random) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
export function round(group, level, again = null, rng = Math.random, chosen = null) {
  const pool = group === 4 ? [...new Set(chosen)] : groups[group].ids
  if (
    pool.length < 2 ||
    pool.some((id) => !Number.isInteger(id) || !discs[id]) ||
    (group === 4 && pool.length > 6)
  )
    throw Error('請選擇兩至六張圖卡。')
  const n = [2, 3, 4, 4][level]
  let ids = again
    ? again.map((q) => q.id)
    : shuffled(pool, rng).slice(0, group === 4 ? pool.length : group ? 4 : level === 0 ? 4 : 6)
  return shuffled([...new Set(ids)], rng).map((id) => {
    const prior = again?.find((q) => q.id === id)
    const v = prior ? 1 - prior.v : level === 0 ? 0 : level === 1 ? 1 : Math.floor(rng() * 2)
    const others = shuffled(
      pool.filter((i) => id !== i),
      rng,
    )
    if (level >= 2 && others.includes(discs[id].compare)) {
      others.splice(others.indexOf(discs[id].compare), 1)
      others.unshift(discs[id].compare)
    }
    const options = shuffled([id, ...others.slice(0, n - 1)], rng)
    return { id, v, options, clues: shuffled([id, ...others.slice(0, level === 0 ? 1 : 2)], rng) }
  })
}
export const marks = (q) => ({ style: q.pick === q.id, ear: q.proof === q.id })
export function result(rows) {
  let style = 0,
    ear = 0,
    missed = []
  for (let q of rows) {
    const m = marks(q)
    if (m.style) style++
    if (m.ear) ear++
    if (!(m.ear && m.style)) missed.push(q)
  }
  return { style, ear, missed, n: rows.length }
}
