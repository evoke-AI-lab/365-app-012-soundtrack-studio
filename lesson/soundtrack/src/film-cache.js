// Keep one successful video track in this page's memory so A/B concerts
// can share the exact encoded pictures, even with a hardware encoder.
// Never retain an audio buffer, uploaded Blob or the editor object here.
const ids = new WeakMap()
let serial = 0,
  current = null,
  expiry = null
function identity(asset) {
  if (!asset) return null
  if (!ids.has(asset)) ids.set(asset, ++serial)
  return ids.get(asset)
}
export function visualKey(p, w, h, fps, codec, timing, assets) {
  const local = p.shots.filter((s) => s.ref.startsWith('u')).map((s) => identity(assets[s.ref]))
  if (local.some((x) => x === null)) return null
  // Only the light show moves in response to the music. The harbour,
  // tram and stills use their shot clock, crop and captions exclusively.
  const pulses = p.shots.some((s) => s.ref === 'm2')
    ? [p.key, p.offset, timing?.duration, Array.from(timing?.peaks || [])]
    : null
  return JSON.stringify([w, h, fps, codec, p.ratio, p.shots, local, pulses])
}
export function forgetVideo() {
  current = null
  clearTimeout(expiry)
  expiry = null
}
if (typeof window !== 'undefined') window.addEventListener('pagehide', forgetVideo)
export function findVideo(key) {
  if (!key || current?.key !== key || Date.now() >= current.until) {
    forgetVideo()
    return null
  }
  return current.packets
}
export function rememberVideo(key, packets) {
  forgetVideo()
  if (!key || !packets?.length) return
  const ttl = 5 * 60 * 1000
  current = { key, packets, until: Date.now() + ttl }
  expiry = setTimeout(forgetVideo, ttl)
  expiry.unref?.()
}
export function collectVideo(count, max = 16 * 1024 * 1024) {
  let packets = [],
    size = 0
  return {
    add(packet, meta) {
      if (!packets) return
      size += packet.data.byteLength + (meta?.decoderConfig?.description?.byteLength || 0)
      if (size > max || packets.length >= count || packet.sideData?.alpha) {
        packets = null
        return
      }
      try {
        // The muxer can change its own copy. Preserve the original chunks
        // and metadata in decode order, including per-chunk timestamps.
        packets.push([packet.clone({ data: packet.data.slice() }), meta && structuredClone(meta)])
      } catch {
        packets = null
      }
    },
    finish: () => (packets?.length === count && packets[0][1]?.decoderConfig ? packets : null),
  }
}
