// Equal-amplitude sinusoids, phase-aligned at t=0. A classroom aid for the two
// generated notes only. Never transform or retain the pupil's recording.
import { SR, hz, earErrors, synth } from './intonation.js'
export function readPair(note, side, shift) {
  const before = earErrors[side]
  const residual = before + shift
  const exact = hz(note.midi)
  const target = hz(note.midi + residual / 100)
  return { exact, target, residual, before, shift, frequency: Math.abs(target - exact) }
}
export function together({ exact, target }, length = 3.2) {
  const raw = new Float32Array(Math.round(SR * length))
  const w = (2 * Math.PI) / SR
  for (let i = 0; i < raw.length; i++) {
    const fade = Math.min(1, i / (0.02 * SR), (raw.length - i - 1) / (0.055 * SR))
    raw[i] = 0.155 * fade * (Math.sin(w * exact * i) + Math.sin(w * target * i))
  }
  return raw
}
export function compareTakes(score, goals, shift) {
  const a = synth(score, true, goals),
    b = synth(score, true, goals, shift)
  const out = new Float32Array(2 * a.length + Math.floor(SR * 0.75))
  out.set(a)
  out.set(b, out.length - b.length)
  return out
}
export function bins(raw, n) {
  const peaks = []
  for (let i = 0; i < n; i++) {
    const j0 = Math.floor((i * raw.length) / n),
      j1 = Math.floor(((i + 1) * raw.length) / n)
    let m = 0
    for (let j = j0; j < j1; j++) m += raw[j] ** 2
    peaks.push(Math.sqrt(m / Math.max(1, j1 - j0)))
  }
  const max = Math.max(...peaks, 0.00001)
  return peaks.map((v) => v / max)
}
export function spot(n) {
  const b = Math.floor(n.beat)
  return n.bar + 1 + ' 節 ' + (b + 1) + ' 拍' + (n.beat % 1 ? '後半' : n.len === 0.5 ? '前半' : '')
}
