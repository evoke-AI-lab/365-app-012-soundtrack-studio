// Original movable-do exercises. One column = one beat, pairs = two quavers.
export const songs = [
  ['碼頭等船', 84, '1 2 3 - | 3 2 1 - | 1 3 5 3 | 2 - 1 -'],
  ['雨後見晴', 80, '3 2 1 - | 1 2 3 - | 2 3 4 2 | 3 - 1 -'],
  ['樹蔭下', 88, '1 3 2 1 | 2 3 5 - | 5 3 2 3 | 2 - 1 -'],
  ['搭叮叮', 92, '5 3 3 1 | 2 3 2 - | 3 5 5 2 | 3 2 1 -'],
  ['雲上散步', 76, '1 2 3 | 2 - 1 | 3 4 5 | 3 2 1'],
  ['花墟早晨', 83, '1 3 5 | 6 5 - | 5 3 2 | 1 - -'],
  ['渡輪慢舞', 92, '1 23 4 3 | 2 34 5 - | 6 5 43 2 | 3 2 1 -'],
  ['屋邨回聲', 96, '5 0 35 6 | 5 3 2 - | 3 0 23 5 | 3 2 1 -'],
  ['風箏線', 86, '3 4 56 | 5 6 - | 5 32 3 | 2 1 -'],
  ['紅綠燈', 100, '1 1 23 0 | 2 2 34 0 | 3 5 4 2 | 3 2 1 -'],
  ['長洲小巷', 94, '3 21 5 | 3 4 32 | 2 3 5 | 1 - -'],
  ['月落海面', 76, '5 6 5 3 | 21 2 3 - | 4 32 1 2 | 3 2 1 -'],
  ['大帽山的風', 88, '1 5 4 6 | 5 3 2 0 | 4 5 67 8 | 5 3 2 1'],
  ['天橋上的腳步', 102, '3 5 68 7 | 6 5 3 0 | 4 32 1 4 | 3 2 1 -'],
  ['最後一班車', 104, '5 0 5 67 | 8 7 6 5 | 3 5 2 34 | 5 3 1 -'],
  ['小船靠岸', 89, '1 5 6 | 8 76 5 | 6 5 32 | 1 - -'],
  ['石階上的貓', 108, '1 23 1 5 | 6 0 8 76 | 5 43 2 5 | 3 21 1 -'],
  ['海港夜曲', 80, '1 3 58 | 7 6 5 | 4 65 2 | 3 1 -'],
].map(([name, bpm, text], i) => ({
  id: 'M' + String(i + 1).padStart(2, '0'),
  name,
  bpm,
  text,
  level: ['級進與短句', '八分音符與休止', '跳進與高音'][Math.floor(i / 6)],
}))
export const sol = ['休', 'Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Ti', 'Do′']
export const degrees = [null, 60, 62, 64, 65, 67, 69, 71, 72]
export const hz = (m) => 440 * 2 ** ((m - 69) / 12)
export const noteName = (m) =>
  ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'][m % 12] + (Math.floor(m / 12) - 1)
export function parse(text, bpm, oct = 0) {
  if (
    typeof text !== 'string' ||
    text.length > 220 ||
    !Number.isInteger(bpm) ||
    bpm < 60 ||
    bpm > 140 ||
    ![0, -12].includes(oct)
  )
    throw Error('請檢查速度和音域。')
  const rows = text
    .trim()
    .split(/\s*[|｜\n]\s*/)
    .map((v) => v.trim().split(/\s+/))
  const beats = rows[0].length,
    spb = 60 / bpm,
    notes = []
  if (rows.length !== 4 || ![3, 4].includes(beats) || rows.some((r) => r.length !== beats))
    throw Error('請寫四個小節，每小節同樣有三拍或四拍，用空格分拍。')
  rows.forEach((bar, j) =>
    bar.forEach((v, k) => {
      if (v === '-') {
        const prev = notes.at(-1)
        if (!k || !prev?.degree || prev.len === 0.5 || prev.len >= 3)
          throw Error('延音須接在同一小節的單音後，最多延長至三拍。')
        prev.len += 1
        prev.duration += spb
        return
      }
      if (!/^([0-8]|[1-8]{2})$/.test(v))
        throw Error('每拍用一個 1 至 8 的數字，兩個數字連寫代表兩個八分音符。休止用 0。')
      for (let u = 0; u < v.length; u++) {
        const degree = +v[u],
          beat = k + u / v.length,
          len = 1 / v.length
        notes.push({
          degree,
          len,
          beat,
          index: notes.length,
          bar: j,
          midi: degree ? degrees[degree] + oct : null,
          at: (j * beats + beat) * spb,
          duration: len * spb,
        })
      }
    }),
  )
  if (notes.filter((n) => n.degree).length < 3) throw Error('至少要有三個可以唱的音。')
  return { text, bpm, oct, beats, spb, notes, length: beats * 4 * spb }
}
export const SR = 16000
export function tone(n, rate = SR, style = 'keys', cents = 0) {
  const a = new Float32Array(Math.ceil(n.duration * rate))
  if (!n.midi) return a
  const f = hz(n.midi + cents / 100),
    tap = style === 'tick'
  let phase = 0
  for (let i = 0; i < a.length; i++) {
    const t = i / rate,
      tail = n.duration - t,
      breathe = style === 'voice' ? 1 + 0.003 * Math.sin(2 * Math.PI * 5 * t) : 1
    phase += (2 * Math.PI * f * breathe) / rate
    const env =
      Math.min(1, t / (tap ? 0.003 : 0.021), tail / 0.05) *
      Math.exp(-(tap ? 34 : style === 'keys' ? 2 : 0.33) * t)
    a[i] =
      0.29 *
      env *
      (Math.sin(phase) +
        0.23 * Math.sin(2 * phase + 0.13) +
        0.1 * Math.sin(3 * phase) +
        0.07 * Math.sin(4 * phase))
  }
  return a
}
// Keep the first M01 pair reproducible for the worksheet. For custom music, skip rests.
export function earTargets(score, previous = null, random = Math.random) {
  const active = score.notes.filter((n) => n.midi).map((n) => n.index)
  if (!previous) {
    const low = active.includes(2) ? 2 : active[0]
    const last = score.notes.length - 3
    const high = active.includes(last) && last !== low ? last : active.findLast((i) => i !== low)
    return [low, high]
  }
  const choices = active.flatMap((i) =>
    active.filter((j) => i !== j && (!previous.includes(i) || !previous.includes(j))).map((j) => [i, j]),
  )
  return choices[Math.floor(random() * choices.length)]
}
export const earErrors = [-78, 57]
export function synth(
  score,
  example = false,
  targets = example ? earTargets(score) : null,
  adjustment = [0, 0],
) {
  const buf = new Float32Array(Math.ceil(score.length * SR))
  for (const n of score.notes) {
    const cents = example
      ? n.index === targets[0]
        ? earErrors[0] + adjustment[0]
        : n.index === targets[1]
          ? earErrors[1] + adjustment[1]
          : Math.sin(n.index) * 7
      : 0
    const wave = tone(n, SR, example ? 'voice' : 'keys', cents)
    const start = Math.round(n.at * SR)
    buf.set(wave.subarray(0, buf.length - start), start)
  }
  return buf
}
export function resample(raw, rate) {
  if (rate === SR) return new Float32Array(raw)
  const len = Math.floor((raw.length * SR) / rate)
  const a = new Float32Array(len),
    scale = rate / SR
  for (let i = 0; i < len; i++) {
    const f = i * scale,
      start = Math.floor(f)
    if (scale <= 1) a[i] = raw[start] + ((raw[start + 1] ?? raw[start]) - raw[start]) * (f - start)
    else {
      const end = f + scale
      let sum = 0
      for (let k = start; k < end && k < raw.length; k++)
        sum += raw[k] * (Math.min(k + 1, end) - Math.max(k, f))
      a[i] = sum / scale
    }
  }
  return a
}
// Difference function with cumulative mean normalisation, first credible
// minimum, sub-sample refinement. Reject quiet or unstructured windows.
export function contour(raw) {
  const a = resample(raw, SR * 2),
    rate = SR / 2,
    hop = 160,
    size = 320,
    max = 128,
    lo = 7
  const frames = [],
    d = new Float64Array(max + 2)
  for (let pos = 0; pos + size + max + 1 < a.length; pos += hop) {
    let energy = 0,
      mean = 0
    for (let i = 0; i < size; i++) {
      let x = a[pos + i]
      mean += x
      energy += x * x
    }
    const rms = Math.sqrt(Math.max(0, energy / size - (mean / size) ** 2))
    const t = (pos + size * 0.5 + 18) / rate
    let m = null,
      conf = 0
    if (rms > 0.005) {
      d[0] = 1
      let sum = 0
      for (let lag = 1; lag <= max + 1; lag++) {
        let e = 0
        for (let j = 0; j < size; j++) {
          const v = a[pos + j] - a[pos + j + lag]
          e += v * v
        }
        sum += e
        d[lag] = (e * lag) / (sum || 1)
      }
      for (let k = lo; k <= max; k++) {
        if (d[k] > 0.16 || d[k] > d[k - 1] || d[k] >= d[k + 1]) continue
        const dt = (d[k - 1] - d[k + 1]) / (2 * (d[k - 1] + d[k + 1] - 2 * d[k]) || 1)
        const f = rate / (k + Math.max(-0.5, Math.min(0.5, dt)))
        if (f >= 64 && f <= 1120) {
          m = 69 + 12 * Math.log2(f / 440)
          conf = 1 - d[k]
        }
        break
      }
    }
    frames.push({ t, m, rms, conf })
  }
  return frames
}
export function estimateStart(frames, score) {
  const at = frames.findIndex(
    (f, i) => f.m !== null && frames[i + 1]?.m != null && Math.abs(frames[i + 1].m - f.m) < 1.15,
  )
  return at < 0
    ? 0
    : Math.max(-1, Math.round((frames[at].t - 0.024 - score.notes.find((n) => n.midi).at) * 100) / 100)
}
function median(a) {
  const t = a.slice().sort((x, y) => x - y),
    i = Math.floor(t.length / 2)
  return t.length % 2 ? t[i] : (t[i] + t[i - 1]) / 2
}
export function review(score, frames, offset = 0) {
  return score.notes.map((n) => {
    const start = n.at + offset + n.duration * 0.14,
      stop = start + n.duration * 0.7
    const voiced = frames.filter((f) => f.t >= start && f.t < stop && f.m !== null).map((f) => f.m),
      need = Math.max(3, Math.floor(((n.duration * 0.7) / 0.02) * 0.4))
    const m = voiced.length ? median(voiced) : null
    if (!n.midi) return { diff: null, status: '休止', m: null }
    if (
      m === null ||
      voiced.length < need ||
      voiced.filter((v) => Math.abs(v - m) < 0.65).length < voiced.length * 0.55
    )
      return { diff: null, status: '未聽清', m: null }
    const diff = Math.round((m - n.midi) * 100)
    return { m, diff, status: diff > 35 ? '偏高' : diff < -35 ? '偏低' : '接近' }
  })
}
export function wav(samples) {
  const view = new DataView(new ArrayBuffer(44 + samples.length * 2))
  const tag = (at, v) => [...v].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)))
  const u32 = (at, n) => view.setUint32(at, n, true),
    u16 = (at, n) => view.setUint16(at, n, true)
  tag(0, 'RIFF')
  u32(4, view.byteLength - 8)
  tag(8, 'WAVE')
  tag(12, 'fmt ')
  u32(16, 16)
  u16(20, 1)
  u16(22, 1)
  u32(24, SR)
  u32(28, SR * 2)
  u16(32, 2)
  u16(34, 16)
  tag(36, 'data')
  u32(40, samples.length * 2)
  samples.forEach((n, i) => view.setInt16(44 + i * 2, Math.round(32767 * Math.max(-1, Math.min(n, 1))), true))
  return view.buffer
}

// Cut on notated bar boundaries. Keep leading rests and a final sustain intact.
export function barExcerpt(score, bar) {
  const length = score.spb * score.beats,
    start = bar * length
  return {
    ...score,
    start,
    length,
    notes: score.notes
      .filter((n) => n.bar === bar)
      .map((n, index) => ({ ...n, parent: n.index, bar: 0, index, at: n.at - start })),
  }
}
export function clip(raw, start, len, rate = SR) {
  const first = Math.round(start * rate),
    count = Math.round(len * rate)
  const lo = Math.max(0, first),
    hi = Math.min(raw?.length || 0, first + count)
  if (hi <= lo) return null
  const a = new Float32Array(count)
  a.set(raw.subarray(lo, hi), lo - first)
  const span = Math.min(Math.round(rate * 0.005), Math.floor((hi - lo) / 2))
  for (let i = 0; i < span; i++) {
    a[lo - first + i] *= i / span
    a[hi - first - i - 1] *= i / span
  }
  return a
}
