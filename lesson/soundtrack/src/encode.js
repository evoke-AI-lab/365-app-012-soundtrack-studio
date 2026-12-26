import {
  AudioBufferSource,
  CanvasSource,
  EncodedVideoPacketSource,
  Output,
  BufferTarget,
  Mp4OutputFormat,
  WebMOutputFormat,
  canEncodeVideo,
  canEncodeAudio,
} from 'mediabunny'
import { visualKey, collectVideo, rememberVideo, forgetVideo, findVideo } from './film-cache.js'
import { audioContext, unlock, timeOf } from './core.js'
import { duration } from './timeline.js'
import { canvas, drawFrame, prime, movieScore, dims, pauseVideo, pool } from './picture.js'

function check(task) {
  if (task.aborted) throw new DOMException('已取消匯出。', 'AbortError')
}
// Some AAC encoders reject the synthesizer's 32 kHz PCM. Resample the final
// mix, not the instrument or the saved WAV. Keep the original if unavailable.
async function videoMix(buffer) {
  if ([44100, 48000].includes(buffer.sampleRate) || !window.OfflineAudioContext) return buffer
  try {
    const rate = 48000
    const ctx = new OfflineAudioContext(buffer.numberOfChannels, Math.round(buffer.duration * rate), rate)
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.connect(ctx.destination)
    source.start(0)
    return await ctx.startRendering()
  } catch {
    return buffer
  }
}
async function support(w, h, b, fps) {
  if (!window.VideoEncoder || !window.AudioEncoder) return []
  const rows = []
  for (let [vc, ac] of [
    ['avc', 'aac'],
    ['vp9', 'opus'],
    ['vp8', 'opus'],
  ]) {
    try {
      if (
        (await canEncodeVideo(vc, { width: w, height: h, bitrate: 4e6, frameRate: fps })) &&
        (await canEncodeAudio(ac, { numberOfChannels: 2, sampleRate: b.sampleRate, bitrate: 160000 }))
      )
        rows.push([vc, ac])
    } catch {}
  }
  return rows
}
const turn = () => new Promise((r) => setTimeout(r, 0))
async function renderFrames(p, el, b, codec, task, update, allowCache = true) {
  const [vc, ac] = codec,
    mp4 = vc === 'avc',
    target = new BufferTarget()
  const out = new Output({
    format: mp4 ? new Mp4OutputFormat({ fastStart: 'in-memory' }) : new WebMOutputFormat(),
    target,
  })
  const fps = 24,
    seconds = duration(p),
    count = Math.ceil(fps * seconds)
  const key = visualKey(p, el.width, el.height, fps, vc, timeOf(p.key), pool)
  const existing = allowCache && findVideo(key)
  const capture = collectVideo(count)
  const v = existing
    ? new EncodedVideoPacketSource(vc)
    : new CanvasSource(el, {
        codec: vc,
        bitrate: el.width * el.height > 1.5e6 ? 8000000 : 4140000,
        keyFrameInterval: 2,
        onEncodedPacket: capture.add,
      })
  const a = new AudioBufferSource({ codec: ac, bitrate: 160000 })
  out.addVideoTrack(v, { frameRate: fps })
  out.addAudioTrack(a)
  try {
    await out.start()
    await a.add(b)
    a.close()
    for (let i = 0; i < count; i++) {
      check(task)
      if (existing) {
        const [chunk, meta] = existing[i]
        await v.add(chunk.clone(), meta && structuredClone(meta))
      } else {
        await drawFrame(el, p, i / fps, { exact: true })
        await v.add(i / fps, Math.min(1 / fps, seconds - i / fps), { keyFrame: i % (fps * 2) === 0 })
      }
      if (i % (existing ? 32 : 4) === 0) {
        update((i + 1) / count, mp4 ? 'MP4' : 'WebM')
        await turn()
      }
    }
    check(task)
    v.close()
    await out.finalize()
    if (!target.buffer || target.buffer.byteLength < 8192) throw Error('影片編碼未完成。')
    const type = mp4 ? 'video/mp4' : 'video/webm'
    check(task)
    if (!existing) rememberVideo(key, capture.finish())
    return { ext: mp4 ? 'mp4' : 'webm', blob: new Blob([target.buffer], { type }), reused: !!existing }
  } catch (e) {
    if (out.state === 'started') await out.cancel().catch(() => {})
    if (existing && e.name !== 'AbortError') {
      forgetVideo()
      check(task)
      return renderFrames(p, el, b, codec, task, update, false)
    }
    throw e
  }
}
async function recorded(p, el, b, task, update) {
  const mime = [
    'video/mp4;codecs=avc1.42E01F,mp4a.40.2',
    'video/mp4',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ].find((x) => window.MediaRecorder?.isTypeSupported(x))
  if (!el.captureStream || !mime)
    throw Error('裝置沒有可用的影片編碼器。請先儲存工程，再在新版 Chrome 或 Safari 開啟本頁匯出。')
  const ac = audioContext()
  await unlock()
  const dest = ac.createMediaStreamDestination(),
    src = ac.createBufferSource()
  src.buffer = b
  src.connect(dest)
  const stream = el.captureStream(24)
  stream.addTrack(dest.stream.getAudioTracks()[0])
  const recorder = new MediaRecorder(stream, {
    mimeType: mime,
    videoBitsPerSecond: 4600000,
    audioBitsPerSecond: 160000,
  })
  let blobs = [],
    kind = mime.startsWith('video/mp4') ? 'mp4' : 'webm',
    error
  recorder.ondataavailable = (e) => {
    if (e.data.size) blobs.push(e.data)
  }
  const stopped = new Promise((res) => {
    recorder.onstop = () => res()
    recorder.onerror = (e) => {
      error = e.error || Error('錄製失敗。')
      res()
    }
  })
  try {
    await drawFrame(el, p, 0, { exact: true })
    recorder.start(1000)
    const start = ac.currentTime
    src.start(start)
    while (ac.currentTime - start < b.duration) {
      check(task)
      if (document.hidden) throw Error('請保持本頁在前景，再次匯出影片。')
      if (error) throw error
      const t = ac.currentTime - start
      await drawFrame(el, p, t, { play: true })
      update(t / b.duration, '即時錄製 · 請保留本頁')
      await new Promise((r) => setTimeout(r, 23))
    }
    recorder.stop()
    await stopped
    if (error || !blobs.length) throw error || Error('未有錄得影片。')
    return { blob: new Blob(blobs, { type: 'video/' + kind }), ext: kind }
  } finally {
    if (recorder.state === 'recording') recorder.stop()
    try {
      src.stop()
    } catch {}
    src.disconnect()
    stream.getTracks().forEach((track) => track.stop())
    pauseVideo()
  }
}
export async function renderFilm(p, task, update, high = false) {
  await unlock()
  const [, b] = await Promise.all([prime(p), movieScore(p).then(videoMix)])
  check(task)
  const [w, h] = dims(p, high ? 1920 : 1280),
    el = canvas(w, h)
  const formats = await support(w, h, b, 24)
  check(task)
  for (const fmt of formats) {
    try {
      return await renderFrames(p, el, b, fmt, task, update)
    } catch (e) {
      if (e.name === 'AbortError') throw e
      console.warn('用其他編碼格式再試', e)
    }
  }
  return recorded(p, el, b, task, update)
}
