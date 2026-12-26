import { forgetVideo } from './film-cache.js'
import { mixTake } from './scoring.js'
import { motion } from './films.js'
import { scenes } from './catalog.js'
import { fadeBracket, motionNames, locate, between, duration, validMime } from './timeline.js'
import { art, timeOf, decoded, audioContext } from './core.js'
const blank = () => Object.create(null)
export const pool = blank()
const built = blank()
function wait(el, ok, tag, limit = 11000) {
  return new Promise((yes, no) => {
    let timer
    const stop = () => {
      clearTimeout(timer)
      el.removeEventListener(ok, pass)
      el.removeEventListener('error', fail)
    }
    const pass = () => {
        stop()
        yes(el)
      },
      fail = () => {
        stop()
        no(new Error(tag))
      }
    timer = setTimeout(fail, limit)
    el.addEventListener(ok, pass, { once: true })
    el.addEventListener('error', fail, { once: true })
  })
}
function imageLoaded(src) {
  let img = new Image()
  img.decoding = 'async'
  const ready = wait(img, 'load', '裝置未能讀取相片。請選擇 PNG、JPEG 或 WebP 檔案。')
  img.src = src
  return ready
}
export function canvas(width, height) {
  const el = document.createElement('canvas')
  el.width = width
  el.height = height
  return el
}
export function dims(p, max = 1280) {
  const short = Math.round((max * 9) / 32) * 2
  return p.ratio === 'wide'
    ? [max, short]
    : p.ratio === 'tall'
      ? [short, max]
      : [Math.floor((max * 0.78125) / 2) * 2, Math.floor((max * 0.78125) / 2) * 2]
}
export function waveLevel(p, t) {
  const meta = timeOf(p.key)
  return meta.peaks[Math.floor((((p.offset + t) % meta.duration) / meta.duration) * meta.peaks.length)] || 0
}
function drawSource(ctx, img, w, h, shot) {
  const sw = img.videoWidth || img.naturalWidth,
    sh = img.videoHeight || img.naturalHeight
  if (!(sw && sh)) return
  const k = (shot.fit === 'fit' ? Math.min : Math.max)(w / sw, h / sh)
  const x = (w - sw * k) * (shot.fit === 'fit' ? 0.5 : shot.x),
    y = (h - sh * k) * (shot.fit === 'fit' ? 0.5 : shot.y)
  ctx.drawImage(img, x, y, sw * k, sh * k)
}
export const labelOf = (ref) =>
  ref[0] === 's'
    ? scenes[+ref[1]].place
    : ref[0] === 'm'
      ? motionNames[+ref[1]]
      : pool[ref]?.name || '本機素材'
export const mediaType = (ref) => (ref[0] === 'u' ? pool[ref]?.type : ref[0] === 'm' ? 'motion' : 'image')
export function thumb(ref) {
  if (ref[0] === 's') return art('scene', +ref[1])
  if (ref[0] === 'u') return pool[ref]?.thumb || ''
  if (!built[ref]) {
    const el = canvas(384, 216)
    motion(el.getContext('2d'), ref[1], 3, 384, 216, 70)
    built[ref] = { thumb: el.toDataURL('image/jpeg', 0.89) }
  }
  return built[ref].thumb
}
export async function prime(p) {
  await Promise.all(
    p.shots.map(async ({ ref }) => {
      if (ref.startsWith('s')) {
        if (!built[ref]) built[ref] = { pr: imageLoaded(thumb(ref)) }
        built[ref].el = await built[ref].pr
      }
    }),
  )
}
// WebKit can still request ranges from a detached player. Reset the media
// element before revoking the URL, including when the user closes it early.
export function detachClip(el) {
  el.pause()
  el.removeAttribute('src')
  el.load()
}
export function dispose(m) {
  if (!m) return
  forgetVideo()
  if (m.type === 'clip') detachClip(m.el)
  if (m.url) URL.revokeObjectURL(m.url)
}
export function pauseVideo(except = null) {
  for (let a of Object.values(pool)) if (a.type === 'clip' && a.el !== except && !a.el.paused) a.el.pause()
}
export async function loadAsset(blob, name) {
  if (!validMime(blob.type))
    throw Error('請選擇 JPEG、PNG、WebP 相片，或裝置可播放的 MP4、MOV 或 WebM 短片。')
  const type = blob.type.startsWith('video/') ? 'clip' : 'image'
  if (blob.size > (type === 'image' ? 16 : 60) * 1024 * 1024)
    throw Error(type === 'clip' ? '請選擇小於 60 MB 的短片。' : '請選擇小於 16 MB 的相片。')
  let url = URL.createObjectURL(blob),
    el,
    seconds = 0
  try {
    if (type === 'clip') {
      el = document.createElement('video')
      el.preload = 'auto'
      el.playsInline = true
      el.muted = true
      el.defaultMuted = true
      el.setAttribute('playsinline', '')
      const ready = wait(el, 'loadeddata', '這個裝置未能播放短片。請嘗試 H.264 的 MP4。')
      el.src = url
      el.load()
      await ready
      seconds = Math.floor(el.duration * 100) / 100
      if (!Number.isFinite(seconds) || seconds < 0.6 || seconds > 120)
        throw Error('請選擇 0.6 至 120 秒的短片。每個鏡頭最多使用其中 12 秒。')
    } else {
      el = await imageLoaded(url)
      if (el.naturalHeight * el.naturalWidth > 32e6)
        throw Error('相片尺寸過大。請使用 3,200 萬像素以下的相片。')
    }
    const tile = canvas(264, 148)
    drawSource(tile.getContext('2d'), el, 264, 148, { fit: 'fill', x: 0.5, y: 0.5 })
    return {
      type,
      el,
      url,
      blob,
      name: [...name.replace(/[\u0000-\u001f]/g, ' ')].slice(0, 100).join(''),
      seconds,
      thumb: tile.toDataURL('image/jpeg', 0.82),
    }
  } catch (e) {
    if (type === 'clip' && el) detachClip(el)
    URL.revokeObjectURL(url)
    throw e
  }
}
async function seek(el, t) {
  if (!el.seeking && el.readyState >= 2 && Math.abs(el.currentTime - t) < 0.0009) return
  const ready = wait(el, 'seeked', '短片未能定位，請改用另一段 MP4。', 7500)
  el.currentTime = t
  await ready
}
function caption(ctx, text, w, h) {
  if (!text.trim()) return
  ctx.save()
  const unit = Math.min(w, h)
  let fs = unit * 0.064
  let lines = []
  function format() {
    ctx.font = '650 ' + Math.round(fs) + 'px -apple-system,"PingFang HK","Noto Sans TC",sans-serif'
    lines = ['']
    for (const c of text.trim()) {
      let i = lines.length - 1
      if (ctx.measureText(lines[i] + c).width > w * 0.84) lines.push(c)
      else lines[i] += c
    }
  }
  format()
  while (lines.length > 2 && fs > unit * 0.035) {
    fs *= 0.92
    format()
  }
  let line = fs * 1.42,
    y = h - h * 0.097 - line * (lines.length - 1)
  const fade = ctx.createLinearGradient(0, y - fs * 1.8, 0, h)
  fade.addColorStop(0, 'rgba(1,3,15,0)')
  fade.addColorStop(1, 'rgba(1,3,15,.79)')
  ctx.fillStyle = fade
  ctx.fillRect(0, y - fs * 1.8, w, h - y + fs * 1.8)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#fffaf1'
  ctx.shadowColor = '#000c'
  ctx.shadowBlur = 8
  ctx.shadowOffsetY = 1
  for (let [i, string] of lines.entries()) ctx.fillText(string, w / 2, y + i * line, w * 0.88)
  ctx.restore()
}
export async function drawFrame(el, p, time, { play = false, exact = false, active = () => true } = {}) {
  const { shot, local, i } = locate(p, time)
  const ref = shot.ref,
    img = (pool[ref] || built[ref])?.el
  let clip = mediaType(ref) === 'clip'
  pauseVideo(play && clip ? img : null)
  if (clip) {
    let where = between(shot.in + local, 0, Math.max(0, img.duration - 0.042))
    if (play) {
      if (img.paused || Math.abs(img.currentTime - where) > 0.17) img.currentTime = where
      if (img.paused) img.play().catch(() => {})
    } else if (exact) await seek(img, where)
    else if (!img.seeking && Math.abs(img.currentTime - where) > 0.01) img.currentTime = where
  }
  if (!active()) return
  let ctx = el.getContext('2d', { alpha: false }),
    w = el.width,
    h = el.height
  ctx.fillStyle = '#090913'
  ctx.fillRect(0, 0, w, h)
  if (ref[0] === 'm') {
    // Compose a separate tall or wide shot using the same scene clock.
    const t = (local / shot.dur) * (+ref[1] === 0 ? 7 : 5)
    const anchor =
      ref[1] === '0'
        ? 0.5 + 0.38 * Math.sin((t - 3.7) * 0.21)
        : ref[1] === '1'
          ? 0.5 + 0.45 * Math.sin((t - 2.4) * 0.21)
          : 0.5
    motion(ctx, ref[1], t, w, h, waveLevel(p, time), anchor)
  } else if (img) drawSource(ctx, img, w, h, shot)
  caption(ctx, shot.caption, w, h)
  const next = p.shots[i + 1]
  const alpha = Math.min(
    shot.cut === 'fade' ? local / Math.min(0.26, shot.dur * 0.34) : 1,
    next?.cut === 'fade' ? (shot.dur - local) / Math.min(0.26, shot.dur * 0.34) : 1,
  )
  if (alpha < 1) {
    ctx.fillStyle = 'rgba(6,7,10,' + (1 - between(alpha, 0, 1)) + ')'
    ctx.fillRect(0, 0, w, h)
  }
}
export async function movieScore(p, version = p.score?.active) {
  const b = await decoded(p.key),
    rate = b.sampleRate
  const count = Math.round(duration(p) * rate),
    from = Math.round(rate * p.offset)
  const out = audioContext().createBuffer(2, count, rate)
  for (let ch = 0; ch < 2; ch++) {
    const dst = out.getChannelData(ch),
      src = b.getChannelData(Math.min(ch, b.numberOfChannels - 1))
    for (let j = 0; j < count; j++) {
      const sample = (j + from) % src.length
      const gain = Math.min(
        1,
        (count - j - 1) / (0.35 * rate),
        j / (0.018 * rate),
        sample / (0.032 * rate),
        (src.length - 1 - sample) / (0.1 * rate),
      )
      dst[j] = src[sample] * Math.max(0, gain)
    }
  }
  if (p.score) mixTake(out.getChannelData(0), out.getChannelData(1), rate, p.score.takes[version])
  return out
}

// Still-only view. Keep the exact cue/seek time, indicate why the centre
// would be black and show the actual frame on each side. Seek in series:
// the same uploaded video may be used on both sides of this cut.
export async function drawStudyFrame(el, p, t, opts = {}) {
  const pair = opts.play ? null : fadeBracket(p, t)
  if (!pair) {
    if (el.dataset.bracket) {
      delete el.dataset.bracket
      el.removeAttribute('aria-description')
    }
    return drawFrame(el, p, t, opts)
  }
  const active = opts.active || (() => true)
  const w = el.width,
    h = el.height,
    preview = canvas(w, h),
    g = preview.getContext('2d', { alpha: false })
  g.fillStyle = '#090A13'
  g.fillRect(0, 0, w, h)
  const labels = ['淡出前', '淡入後']
  const samples = canvas(Math.round(w * 0.52), Math.round(h * 0.52))
  for (const [i, at] of pair.entries()) {
    if (!active()) return
    await drawFrame(samples, p, at, { exact: true, active })
    if (!active()) return
    const cx = w * (i ? 0.745 : 0.255)
    g.save()
    g.beginPath()
    if (g.roundRect) g.roundRect(cx - w * 0.236, h * 0.157, w * 0.472, h * 0.472, w * 0.016)
    else g.rect(cx - w * 0.236, h * 0.157, w * 0.472, h * 0.472)
    g.clip()
    g.drawImage(samples, cx - w * 0.236, h * 0.157, w * 0.472, h * 0.472)
    g.restore()
    g.fillStyle = i ? '#93e7cf' : '#ffcc84'
    g.font = '650 ' + Math.round(0.038 * w) + 'px "PingFang HK", "Noto Sans TC",sans-serif'
    g.textBaseline = 'middle'
    g.textAlign = 'center'
    g.fillText(labels[i] + '  ' + at.toFixed(2) + ' 秒', cx, h * 0.72, 0.446 * w)
  }
  el.getContext('2d', { alpha: false }).drawImage(preview, 0, 0)
  el.dataset.bracket = pair.join(',')
  el.setAttribute(
    'aria-description',
    '此刻為黑畫面。淡出前 ' + pair[0].toFixed(2) + ' 秒，淡入後 ' + pair[1].toFixed(2) + ' 秒。',
  )
}
