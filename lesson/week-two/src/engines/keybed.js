// One playable C-to-C octave. Sound comes from the same MIDI values used for
// parsing and review. The mesh is redrawn only when the sounding key changes.
import * as T from 'three'
import { studio, studioLights, fitCamera, v3, atScreen, ink } from './workshop.js'
import { prepare, grad, label, rect, coords } from '../ui.js'
import { sol, degrees } from './intonation.js'
const W = 1040,
  H = 174
const naturals = degrees.slice(1)
const accidentals = [1, 3, 6, 8, 10]
const keys = [
  ...naturals.map((m, i) => ({ x: (i - 3.5) * 1.11, m, name: sol[i + 1], i, acc: false })),
  ...accidentals.map((o) => ({ x: (naturals.indexOf(59 + o) - 3) * 1.11, m: 60 + o, acc: true })),
]
function concert(repaint) {
  const s = studio(1664, 278, { repaint })
  if (!s) return
  const camera = new T.PerspectiveCamera(7.3, W / H, 0.1, 50)
  fitCamera(camera, v3(0, 0.047, 0.044), 0, 0.872, 12.98)
  const { key } = s.lights(0xfff8f0, 0x42618e, 1.216, 2.15)
  key.position.set(-4, 8, -4.1)
  studioLights(s.scene, 0.71)
  const dark = new T.MeshStandardMaterial({ color: 0x192332, roughness: 0.4, metalness: 0.47 })
  const trim = new T.MeshStandardMaterial({ color: 0xd39d5d, roughness: 0.23, metalness: 0.43 })
  const ivory = new T.MeshStandardMaterial({ color: 0xf4f4ef, roughness: 0.42 })
  const ebony = new T.MeshStandardMaterial({ color: 0x101323, roughness: 0.39, metalness: 0.17 })
  const mint = new T.MeshStandardMaterial({ color: 0x82f0da, roughness: 0.4, emissive: 0x0b453d })
  const down = new T.MeshStandardMaterial({ color: 0xefa947, roughness: 0.27, emissive: 0x924411 })
  const piano = s.group()
  s.box(piano, dark, 0, -0.212, 0, 9.639, 0.66, 2.19, 0.088)
  s.box(piano, ink('#06091a'), 0, 0.029, 0, 9.15, 0.246, 1.93)
  s.box(piano, dark, 0, 0.235, -0.992, 9.45, 0.376, 0.215, 0.045)
  s.box(piano, trim, 0, 0.359, -0.801, 9.22, 0.03, 0.048, 0.012)
  s.box(piano, '#881333', 0, 0.338, -0.731, 9.13, 0.046, 0.133)
  s.box(piano, trim, 0, -0.049, 1.094, 9.31, 0.016, 0.058)
  for (const i of [-1, 1]) {
    s.box(piano, dark, i * 4.604, 0.123, -0.01, 0.296, 0.602, 2.081, 0.058)
    s.box(piano, trim, i * 4.704, 0.417, 0, 0.018, 0.012, 1.96, 0.009)
    for (let j = 0; j < 6; j++)
      s.box(piano, ink('#080c21'), i * 4.556, 0.423, -0.24 + 0.113 * j, 0.109, 0.019, 0.035, 0.004)
  }
  const items = []
  for (const { x, m, acc, name } of keys) {
    const pivot = s.group(piano, x, acc ? 0.407 : 0.205, -0.721)
    const obj = s.box(
      pivot,
      acc ? ebony : ivory,
      0,
      0,
      acc ? 0.468 : 0.821,
      acc ? 0.495 : 1.085,
      acc ? 0.279 : 0.263,
      acc ? 1.004 : 1.726,
      acc ? 0.054 : 0.036,
    )
    if (acc) s.box(pivot, ink('#324053'), 0, 0.116, 0.948, 0.419, 0.027, 0.019)
    else s.box(pivot, '#c3bcb4', 0, -0.091, 1.682, 1.067, 0.015, 0.022)
    obj.userData.m = m
    items.push({ obj, pivot, acc, name, m })
  }
  const raycaster = new T.Raycaster()
  return {
    draw(c, target, key) {
      for (const { obj, pivot, acc, m } of items) {
        obj.material = m === key ? down : m === target ? mint : acc ? ebony : ivory
        pivot.rotation.x = m === key ? (acc ? 0.148 : 0.079) : 0
      }
      if (!s.frame(camera, c, W, H)) return false
      for (const { obj, pivot, acc, name, m } of items) {
        if (acc) continue
        const [x, y] = atScreen(pivot.localToWorld(v3(0, 0.136, 1.395)), camera, W, H)
        label(c, name, x, y, 23, key === m ? '#632b12' : target === m ? '#114d4c' : '#485460', 'center', 700)
      }
      return true
    },
    pick(x, y) {
      raycaster.setFromCamera(new T.Vector2((x / W) * 2 - 1, 1 - (2 * y) / H), camera)
      return raycaster.intersectObjects(
        items.map((i) => i.obj),
        false,
      )[0]?.object.userData.m
    },
  }
}
function flat(c, target, key) {
  for (const { x, m, acc, name } of keys) {
    const u = W / 2 + x * 111,
      w = acc ? 59 : 120,
      h = acc ? 97 : 152
    rect(
      c,
      u - w / 2,
      5,
      w,
      h,
      6,
      key === m ? '#f8bc60' : target === m ? '#86e7d7' : acc ? '#101936' : '#f9f9f4',
    )
    if (!acc) label(c, name, u, 128, 25, '#243948', 'center', 670)
  }
}
export function piano(canvas, play) {
  let live = null,
    oct = 0,
    last = '',
    manual = 60,
    in3d = false,
    previous = null
  try {
    live = concert(() => {
      if (!previous) return
      last = ''
      draw(...previous)
    })
  } catch (e) {
    console.warn(e.message)
  }
  function draw(t, m, register = 0) {
    oct = register
    if (last === [t, m, oct].join()) return
    previous = [t, m, oct]
    last = previous.join()
    const c = prepare(canvas, W, H, 1.6)
    rect(c, 0, 0, W, H, 0, grad(c, 0, H, '#101d33', '#081423', '#101832'))
    const target = t == null ? -1 : t - oct,
      pressed = m == null ? -1 : m - oct
    try {
      in3d = live?.draw(c, target, pressed)
      if (in3d) return
    } catch (e) {
      console.warn(e.message)
      in3d = false
      live = null
    }
    flat(c, target, pressed)
  }
  function strike(m) {
    if (!m) return
    manual = m
    play(m + oct)
  }
  canvas.onclick = (e) => {
    const [x, y] = coords(e, canvas, W, H)
    const key = in3d
      ? live.pick(x, y)
      : keys.findLast((o) => Math.abs(x - W / 2 - o.x * 111) < (o.acc ? 30 : 61) && y < (o.acc ? 102 : 159))
          ?.m
    strike(key)
  }
  canvas.onkeydown = (e) => {
    if (['ArrowLeft', 'ArrowRight', ' ', 'Enter'].includes(e.key)) {
      e.preventDefault()
      strike(
        Math.max(60, Math.min(72, manual + (e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0))),
      )
    }
  }
  return draw
}
