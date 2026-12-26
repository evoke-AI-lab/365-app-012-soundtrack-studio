import { SR, tone, resample } from './intonation.js'
// A single local graph. No MediaRecorder codec dependency, no automatic capture.
let audio,
  stream,
  input,
  node,
  muted,
  delay,
  head,
  raf,
  session = 0
const sources = new Set()
async function context() {
  audio ??= new AudioContext()
  if (audio.state === 'suspended') await audio.resume()
  return audio
}
export function halt() {
  session++
  clearTimeout(delay)
  cancelAnimationFrame(raf)
  stream?.getTracks().forEach((t) => t.stop())
  stream = null
  if (node) node.onaudioprocess = null
  node?.disconnect()
  node = null
  input?.disconnect()
  input = null
  muted?.disconnect()
  muted = null
  for (const s of sources) {
    try {
      s.stop()
    } catch {}
    s.disconnect()
  }
  sources.clear()
}
function play(buf, start) {
  const src = audio.createBufferSource(),
    data = audio.createBuffer(1, Math.max(buf.length, 1), SR)
  data.copyToChannel(buf, 0)
  src.buffer = data
  src.connect(audio.destination)
  sources.add(src)
  src.onended = () => {
    src.disconnect()
    sources.delete(src)
  }
  src.start(start)
}
export async function hear(parts, frame, done) {
  halt()
  const id = session,
    ctx = await context()
  if (id !== session) return
  const start = ctx.currentTime + 0.06
  let at = 0
  for (const part of parts) {
    part.begin = at
    play(part.buf, start + at)
    at += part.buf.length / SR
    part.end = at
    at += 0.25
  }
  function tick() {
    if (id !== session) return
    const t = ctx.currentTime - start
    if (t >= at - 0.2) {
      halt()
      done()
      return
    }
    const part = parts.find((x) => t >= x.begin && t < x.end)
    if (part) frame(part, t - part.begin)
    raf = requestAnimationFrame(tick)
  }
  tick()
}
export async function decode(file) {
  const ctx = await context()
  const raw = await ctx.decodeAudioData(await file.arrayBuffer())
  if (!raw.length || raw.duration > 36 || raw.duration < 0.24) throw Error('請選擇長度為 0.24 至 36 秒的聲音檔案。')
  return resample(raw.getChannelData(0), raw.sampleRate)
}
export async function singNow(score, progress, done, failure) {
  halt()
  const id = session
  if (!navigator.mediaDevices?.getUserMedia) throw Error('未能使用麥克風。可匯入聲音檔案，或以 HTTPS 開啟網頁。')
  const ctx = await context()
  if (id !== session) return
  const mic = await navigator.mediaDevices.getUserMedia({
    audio: { channelCount: 1, autoGainControl: false, echoCancellation: false, noiseSuppression: false },
  })
  if (id !== session) {
    mic.getTracks().forEach((t) => t.stop())
    return
  }
  stream = mic
  try {
    if (!ctx.createScriptProcessor) throw Error('這部裝置不支援即場錄音，可匯入聲音檔案。')
    input = ctx.createMediaStreamSource(stream)
    node = ctx.createScriptProcessor(2048, 1, 1)
    muted = ctx.createGain()
    muted.gain.value = 0
    const start = ctx.currentTime + 0.18,
      go = start + score.beats * score.spb,
      end = go + score.length + 0.52
    const buffer = new Float32Array(Math.ceil((score.length + 0.52) * ctx.sampleRate))
    node.onaudioprocess = (ev) => {
      if (id !== session) return
      const data = ev.inputBuffer.getChannelData(0)
      const at = Math.round((ctx.currentTime - data.length / ctx.sampleRate - go) * ctx.sampleRate)
      if (at < buffer.length && at + data.length > 0) {
        const lo = Math.max(0, -at),
          hi = Math.min(data.length, buffer.length - at)
        buffer.set(data.subarray(lo, hi), Math.max(0, at))
      }
    }
    input.connect(node)
    node.connect(muted)
    muted.connect(ctx.destination)
    for (let i = 0; i < score.beats; i++)
      play(tone({ duration: 0.12, midi: i === 0 ? 79 : 72 }, SR, 'tick'), start + score.spb * i)
    mic.getTracks()[0].onended = () => {
      if (id === session) {
        halt()
        failure('錄音已停止。')
      }
    }
    function tick() {
      if (id !== session) return
      const now = ctx.currentTime
      if (now >= end + 0.08) {
        halt()
        done(resample(buffer, ctx.sampleRate))
        return
      }
      progress(now - go)
      raf = requestAnimationFrame(tick)
    }
    delay = setTimeout(
      () => {
        if (id === session) {
          halt()
          failure('錄音中斷，請試匯入短聲檔。')
        }
      },
      (score.length + score.beats * score.spb + 5) * 1000,
    )
    tick()
  } catch (error) {
    halt()
    throw error
  }
}
