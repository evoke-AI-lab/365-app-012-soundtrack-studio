import { discs } from './catalog.js'
import { generate, pcmBuffer, validateBeat } from './house.js'
import trackTable from './timings.json'
const folder = process.env.NEXT_PUBLIC_BASE_PATH + '/work/resources/'
const bank = {timings:trackTable, studioHouse:true, audio:Object.fromEntries(
  Object.keys(trackTable).map(k => [k,folder+'audio/'+k+'.mp3'])
)}
export const studioHouse = bank.studioHouse
export const art = (kind, i) => folder + 'art/' + kind + i + '.webp'
export const byId = (id) => document.getElementById(id)
export const $ = (s, e = document) => e.querySelector(s)
export const $$ = (s, e = document) => Array.from(e.querySelectorAll(s))
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
export const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '>': '&gt;', '<': '&lt;', '"': '&quot;', "'": '&#39;' })[c],
  )
export const pad = (n) => String(n).padStart(2, '0')
export const clock = (t) => pad(Math.floor(t / 60)) + ':' + pad(Math.floor(t % 60))
export const keyOf = (i, v = 0) => discs[i].id + '-' + (v ? 'b' : 'a')
export const discOf = (key) => (key === 'custom' ? discs[11] : discs.find((d) => key.startsWith(d.id + '-')))
export const trackName = (key) =>
  key === 'custom' ? '我的節拍' : discOf(key).song + ' · ' + (key.endsWith('b') ? 'B' : 'A')
export const timeOf = (k) => bank.timings[k]
export const timings = bank.timings
export const rawMusic = (k) => bank.audio[k]
export const ui = { view: 'scene', level: 1, locked: false, notes: [], beat: null, help: null }
const icons = __ICONS__
export function ic(n, size = 18) {
  if (!(n in icons)) throw new Error('圖示不存在 ' + n)
  return `<svg aria-hidden="true" viewBox="0 0 24 24" width="${size}" height="${size}" stroke="currentColor" stroke-width="1.85" fill="none" stroke-linecap="round" stroke-linejoin="round" class="ico i-${n}">${icons[n]}</svg>`
}
export const btn = (act, txt, icon = '', cls = 'btn', extra = '') =>
  `<button class="${cls}" data-act="${act}" ${extra}>${icon ? ic(icon) : ''}${txt}</button>`
export const ib = (act, label, icon, size = 19, cls = 'icon', extra = '') =>
  `<button class="${cls}" data-act="${act}" title="${esc(label)}" aria-label="${esc(label)}" ${extra}>${ic(icon, size)}</button>`
export function cover(i, cls = '', text = '') {
  return `<span class="sleeve ${cls}" style="--cover:${discs[i].tone}"><i class="vinyl"></i><img alt="${esc(text)}" src="${art('disc', i)}" draggable="false"></span>`
}
export const photo = (i, alt = '', cls = '') =>
  `<img class="${cls}" alt="${esc(alt)}" src="${art('scene', i)}" draggable="false">`
export function eq() {
  return '<span aria-hidden="true" class="meter"><i></i><i></i><i></i><i></i></span>'
}
export const choice = (yes) => 'aria-pressed="' + !!yes + '"'
export const onOff = (yes) => (yes ? ' on' : '')
let tipID
export function toast(msg) {
  const el = byId('toast')
  el.textContent = msg
  el.hidden = false
  clearTimeout(tipID)
  if (document.querySelector('dialog[open]')) byId('sheet').append(el)
  else document.body.append(el)
  tipID = setTimeout(() => (el.hidden = true), 3800)
}
export const layer = () => byId('sheet')
let focus, exitFn, restoreFocus
export const isSheet = () => layer().open
export function closeSheet({ silent = false } = {}) {
  let dlg = layer()
  if (!dlg.open) return
  const action = exitFn
  exitFn = null
  if (dlg.querySelector('#toast')) document.body.append(byId('toast'))
  dlg.close()
  document.documentElement.classList.remove('modal')
  dlg.innerHTML = ''
  if (!silent) action?.()
  if (restoreFocus?.isConnected) restoreFocus.focus({ preventScroll: true })
  restoreFocus = null
}
export function sheet(title, html, opts = {}) {
  const dlg = layer()
  focus = document.activeElement?.dataset?.act
  if (!dlg.open) restoreFocus = document.activeElement
  if (dlg.querySelector('#toast')) document.body.append(byId('toast'))
  const scroll = dlg.scrollTop
  dlg.className = opts.cls || ''
  dlg.setAttribute('aria-label', title)
  dlg.innerHTML = `<div class="sheetTop"><h2>${esc(title)}</h2>${opts.lock ? '' : ib('close', '關閉', 'X', 22, 'icon close')}</div>${html}`
  exitFn = opts.exit
  dlg.dataset.lock = opts.lock ? '1' : '0'
  if (!dlg.open) {
    dlg.showModal()
    document.documentElement.classList.add('modal')
  }
  dlg.scrollTop = opts.hold ? scroll : 0
  let el = opts.hold && focus && $$('button', dlg).find((x) => x.dataset.act === focus)
  if (el) el.focus({ preventScroll: true })
  else if (!opts.hold) {
    $('.sheetTop h2', dlg).tabIndex = -1
    $('.sheetTop h2', dlg).focus({ preventScroll: true })
  }
}
export function download(blob, name) {
  const a = document.createElement('a'),
    url = URL.createObjectURL(blob)
  a.href = url
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 90000)
}
export const downText = (text, name) =>
  download(new Blob(['\ufeff' + text], { type: 'text/plain;charset=utf-8' }), name)
export const toBytes = (b) => {
  let raw = atob(b),
    arr = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i)
  return arr
}
let ctx
// Bound decoded stereo on mobile. Keep the custom pattern available when
// the learner moves between the library and the editor.
const cache = new Map()
const maxAudioClips = 4
export function audioContext() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' })
  return ctx
}
export function unlock() {
  const ac = audioContext()
  if (ac.state !== 'running') return ac.resume()
  return Promise.resolve()
}
export async function decoded(key) {
  if (!cache.has(key)) {
    if (!Object.hasOwn(bank.audio, key)) throw new Error('找不到所選音訊。')
    const context = audioContext()
    const c = fetch(bank.audio[key], {mode:'same-origin',redirect:'error'}).then(async response=>{
      if(!response.ok) throw Error('未能載入樂段。請檢查連線後再試。')
      return context.decodeAudioData(await response.arrayBuffer())
    })
    cache.set(key, c)
    c.catch(() => {
      if (cache.get(key) === c) cache.delete(key)
    })
    const keys = [...cache.keys()].filter((k) => k !== 'custom')
    if (keys.length > maxAudioClips) cache.delete(keys[0])
  } else if (key !== 'custom') {
    const entry = cache.get(key)
    cache.delete(key)
    cache.set(key, entry)
  }
  return cache.get(key)
}
export function customSong(pattern) {
  if (!validateBeat(pattern)) throw Error('請至少保留一個發聲格。')
  let samples = generate(pattern)
  const ac = audioContext()
  const data = pcmBuffer(ac, samples)
  ui.beat = structuredClone(pattern)
  cache.set('custom', Promise.resolve(data))
  let peaks = []
  for (let i = 0; i < 198; i++) {
    let m = 0
    for (let j = Math.floor((samples.l.length * i) / 198); j < (samples.l.length * (i + 1)) / 198; j += 8)
      m = Math.max(m, Math.abs(samples.l[j]))
    peaks.push(Math.min(100, m * 183))
  }
  bank.timings.custom = {
    duration: samples.seconds,
    peaks,
    attacks: Array.from({ length: 128 }, (_, i) => (30 * i) / pattern.bpm).filter((_, i) =>
      pattern.rows.some((row) => row & (1 << (i % 8))),
    ),
  }
  return samples
}
export function audioSlice(buffer, start, duration, fade = 0.04) {
  const rate = buffer.sampleRate,
    c = audioContext()
  const len = Math.max(1, Math.round(rate * duration))
  const result = c.createBuffer(2, len, rate),
    from = Math.round(rate * start)
  for (let n = 0; n < 2; n++) {
    const input = buffer.getChannelData(Math.min(n, buffer.numberOfChannels - 1))
    const out = result.getChannelData(n)
    const end = Math.min(len, input.length - from)
    for (let j = 0; j < end; j++)
      out[j] =
        input[from + j] * Math.min(1, j / (rate * 0.009), (end - 1 - j) / (rate * Math.max(0.005, fade)))
  }
  return result
}
export class Sound {
  constructor() {
    this.epoch = 0
    this.offset = 0
    this.key = ''
    this.limit = 0
    this.base = 0
    this.loop = false
    this.busy = false
    this.playing = false
    this.volume = 1
  }
  get time() {
    if (!this.playing) return this.offset
    const elapsed = this.offset + Math.max(0, audioContext().currentTime - this.start)
    return this.loop ? elapsed % this.limit : Math.min(this.limit, elapsed)
  }
  stop(preserve = false) {
    const old = this.source,
      v = this.gain,
      was = this.time
    this.offset = preserve ? was : 0
    this.playing = false
    this.busy = false
    this.source = null
    this.epoch++
    if (old) {
      old.onended = () => {
        old.disconnect()
        v.disconnect()
      }
      const now = audioContext().currentTime
      v.gain.cancelScheduledValues(now)
      v.gain.setValueAtTime(v.gain.value, now)
      v.gain.linearRampToValueAtTime(0, now + 0.016)
      try {
        old.stop(now + 0.02)
      } catch {}
    }
    this.onState?.()
  }
  setVolume(v) {
    this.volume = clamp(v, 0, 1)
    if (this.source) this.gain.gain.setTargetAtTime(this.volume, audioContext().currentTime, 0.007)
  }
  async play(key, { at = 0, base = 0, limit = Infinity, loop = false, onEnd = null, buffer = null } = {}) {
    this.stop()
    this.busy = true
    let epoch = this.epoch
    this.key = key
    this.base = base
    this.offset = at
    this.loop = loop
    this.onState?.()
    try {
      const c = audioContext()
      let [, b] = await Promise.all([unlock(), buffer || decoded(key)])
      if (this.epoch !== epoch) return false
      const span = Math.min(limit, b.duration - base)
      if (span <= 0) throw Error('請從較早的位置開始播放。')
      at = at >= span - 0.012 ? 0 : clamp(at, 0, span)
      const source = c.createBufferSource(),
        g = c.createGain()
      this.source = source
      this.gain = g
      source.buffer = b
      source.connect(g).connect(c.destination)
      source.loop = loop
      if (loop) {
        source.loopStart = base
        source.loopEnd = base + span
      }
      this.limit = span
      this.offset = at
      this.start = c.currentTime
      g.gain.value = 0
      g.gain.setValueAtTime(0, this.start)
      g.gain.linearRampToValueAtTime(this.volume, this.start + 0.016)
      if (!loop && span - at > 0.1) {
        g.gain.setValueAtTime(this.volume, this.start + span - at - 0.044)
        g.gain.linearRampToValueAtTime(0, this.start + span - at)
      }
      this.playing = true
      this.busy = false
      source.onended = () => {
        source.disconnect()
        g.disconnect()
        if (epoch !== this.epoch) return
        this.playing = false
        this.source = null
        this.offset = 0
        this.onState?.()
        onEnd?.()
      }
      if (loop) source.start(this.start, base + at)
      else source.start(this.start, base + at, span - at)
      this.onState?.()
      return true
    } catch (e) {
      if (epoch === this.epoch) {
        this.stop()
        throw e
      }
      return false
    }
  }
}
export const sound = new Sound()
export function waveform(key, at = 0, { id = 'wave', start = 0, span = 0, label = '播放位置' } = {}) {
  let data = timeOf(key)
  const length = span || data.duration
  const peaks = data.peaks.slice(
    Math.floor((start / data.duration) * data.peaks.length),
    Math.ceil(((start + length) / data.duration) * data.peaks.length),
  )
  const path = peaks.map((v, i) => `M${i * 4 + 2} ${50 - v * 0.43}v${Math.max(5, v * 0.86)}`).join('')
  const bars = `<svg viewBox="0 0 ${peaks.length * 4} 100" preserveAspectRatio="none" aria-hidden="true"><path d="${path}" stroke="currentColor" stroke-width="2.25" stroke-linecap="round"></path></svg>`
  return `<label class="wave" id="${id}" style="--played:${(at / length) * 100}%">${bars}<i>${bars}</i><input type="range" aria-label="${label}" min="0" max="${length.toFixed(3)}" step="0.01" value="${at.toFixed(3)}"></label>`
}
export function tickWave(id, t) {
  const e = byId(id)
  if (!e) return
  const inp = $('input', e)
  e.style.setProperty('--played', clamp((t / inp.max) * 100, 0, 100) + '%')
  if (!inp.matches(':active')) inp.value = t
  const n = byId(id + 'Clock')
  if (n) n.textContent = clock(t)
}
export const renderMoment = (d, v) =>
  `<div class="moment"><b>${clock(d.cues[v][0])}</b><span>${d.cues[v][1]}</span></div>`
export const shuffled = (array, random = Math.random) => {
  let copy = [...array]
  for (let j = copy.length - 1; j > 0; j--) {
    let k = Math.floor(random() * (j + 1))
    ;[copy[j], copy[k]] = [copy[k], copy[j]]
  }
  return copy
}
export const handleError = (e) => {
  console.error(e)
  toast(
    e?.message?.match(/[\u4e00-\u9fa5]/) ? e.message : '操作未能完成。請重試，或開啟教師手記查看支援格式。',
  )
}
