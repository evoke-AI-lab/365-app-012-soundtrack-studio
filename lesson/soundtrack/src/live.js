import {
  $,
  $$,
  ui,
  byId,
  art,
  ic,
  btn,
  ib,
  toast,
  sheet,
  closeSheet,
  isSheet,
  sound,
  audioContext,
  unlock,
  timeOf,
  trackName,
  handleError,
  esc,
  choice,
  onOff,
  download,
  downText,
  clamp,
} from './core.js'
import { duration, startOf, stockStory, roundTime, makeShot } from './timeline.js'
import { stage } from './scene.js'
import { listenWindow, chosenPoint, audibleAt, cueSummary, evidenceRange } from './listening.js'
import { listeningCard } from './listening-card.js'
import { sharedMovie as movie, putLive, createLive, editorHasChanges } from './editor.js'
import { prime, drawFrame, drawStudyFrame, dims, pauseVideo, movieScore } from './picture.js'
import { pcmBuffer, waveFile } from './house.js'
import {
  pads,
  cueName,
  bankNames,
  maxHits,
  freshTake,
  freshScore,
  sampleTake,
  secondPierTake,
  paintCurve,
  levelAt,
  snap,
  voice,
} from './scoring.js'

import { openEnsemble, ensembleAction, submitTake } from './ensemble-room.js'
import { isPair } from './ensemble.js'
// A take belongs to the film. A/B keeps the visuals, original track and
// edit points fixed, isolating the pupil's decisions about timing and dynamics.
const names = ['甲', '乙'],
  s = (e) => Number(e).toFixed(2),
  which = () => names[score.active] + '版'
const total = () => duration(movie()),
  take = () => score.takes[score.active]
const live = () => ui.view === 'live' && !ui.locked
let score,
  chain,
  first,
  at = 0,
  bank = 0,
  follow = false,
  pen = false,
  rec = false,
  pending = false,
  serial = 0,
  frameNo = 0,
  last = 0,
  against = null,
  pendingPair = null
// The gallery is an audition overlay. Nothing in it mutates the editor score,
// its active take, the undo history, or an imported film's cues.
const inMix = () => against?.pair?.score || score
const labelFor = (key, x = against) => x?.pair?.names[key] || names[key] + '版'
export function classScreen() {
  if (against) finishTest()
  liveStop()
  pendingPair = null
  openEnsemble(movie(), take(), which(), startBlind)
}
const ringing = new Set(),
  pcm = new Map()
function establish() {
  score = structuredClone(movie().score || { ...freshScore(), takes: [freshTake(100), freshTake(100)] })
  chain = []
  first = true
  at = 0
  rec = pen = pending = false
  bank = 0
  against = null
}
export function initLive(duet = false, b = false) {
  const d = stockStory(stage.i, stage.key)
  if (stage.key === 'custom') d.beat = structuredClone(ui.beat)
  if (stage.i === 0)
    d.shots = [makeShot('s0', 2.75), makeShot('m0', 4.4), makeShot('s1', 1.8, 'fade'), makeShot('m1', 3.05)]
  d.score = freshScore()
  d.score.takes[0] = sampleTake(stage.i, duration(d))
  if (duet && stage.i === 0) {
    d.score.takes[1] = secondPierTake()
    d.score.active = +b
  }
  createLive(d)
  establish()
}
function edit(fn, mark = true) {
  if (mark) {
    chain.push(structuredClone(score))
    if (chain.length > 48) chain.shift()
  }
  fn(take())
  putLive(score, first)
  first = false
}
function padMarkup() {
  return pads
    .slice(bank * 6, bank * 6 + 6)
    .map(([n, icon, , color], i) => {
      const note = bank !== 0
      return `<button class="cuePad${note ? ' cueNote' : ''}" data-cue="${i}" aria-label="${cueName(i + bank * 6)}，數字鍵 ${i + 1}" style="--tone:${color};--px:${(i % 3) * 50}%;--py:${Math.floor(i / 3) * 100}%"><i>${i + 1}</i>${note ? `<span>${['do', 're', 'mi', 'sol', 'la', 'do′'][i]}</span>` : ''}<b>${n}</b></button>`
    })
    .join('')
}
function banks() {
  return bankNames
    .map((n, i) => btn('lvBank:' + i, n, '', 'toneTab' + onOff(bank === i), choice(bank === i)))
    .join('')
}
function versions() {
  return names
    .map((n, i) =>
      btn('lvTake:' + i, n + '版', '', 'toneTab' + onOff(i === score.active), choice(i === score.active)),
    )
    .join('')
}
const displayCanvas = (id) => {
  const [x, y] = dims(movie(), 960)
  return `<canvas aria-label="配樂畫面" id="${id}" width="${x}" height="${y}"></canvas>`
}
export function liveView() {
  return `<section class="scoreRoom">
 <header class="liveHead"><div class="lvIdentity"><h1>現場配樂</h1><span>${esc(movie().title || '我的短片')}</span></div>
 <div class="takeSwitch">${versions()}</div>
 <div class="liveLinks">${btn('lvBlind', '同學盲聽', 'Headphones', 'lvButton') + btn('lvFiles', '作品', 'Download', 'lvButton') + btn('nav:editor', '剪輯', 'Scissors', 'lvButton')}</div></header>
 <div class="mixDesk">
 <div class="mainMonitor">
  <div class="mixFilm" id="mixFilm">${displayCanvas('liveView')}<div class="liveClock" id="liveTag"></div></div>
  <div class="lvControls">${ib('lvBack', '回到開首', 'SkipBack', 17) + ib('lvPlay', '播放', 'Play', 22, 'icon mainPlay', 'id="lvPlay"')}<div class="lvScrub"><span id="liveSeconds"></span><input type="range" id="lvTime" min="0" max="${total()}" value="${at}" step=".01" aria-label="播放位置"></div>
  ${btn('lvRec', '錄下演奏', 'Circle', 'recordBtn', 'id="lvRec"')}</div>
 </div>
 <div class="instrument"><div id="bankSelect">${banks()}</div>
 <div class="cuePads" id="pads" style="--sheet:url('${art('pads', '')}')">${padMarkup()}</div>
 <div class="playingTip"><span id="lvHint">按圖試音。按「錄下演奏」後，跟隨畫面敲擊。</span>${ib('lvHelp', '演奏方法', 'CircleHelp', 18)}</div>
 <div class="padActions">${btn('lvPin', '逐格加聲', 'Plus', 'lvButton') + btn('lvSnap', '對齊重音', 'Magnet', 'lvButton' + onOff(follow), choice(follow))}</div></div>
 <div class="lvTimeline">
 <div class="lvRow"><div class="lvSong"><b>${ic('Music2', 16)}${esc(trackName(movie().key))}</b>
 <label>${ic('Volume2', 15)}<input type="range" min="0" max="100" value="${take().gain}" id="lvGain" aria-label="原配樂音量"><output for="lvGain" id="lvLevel">${take().gain}%</output></label></div>
 <div class="lvDraw">${btn('lvPen', '畫強弱', 'Pencil', 'lvButton') + ib('lvCurve', '強弱範例與調整', 'SlidersHorizontal', 18) + ib('lvUndo', '復原', 'Undo2', 18, 'icon', 'id="lvUndo"') + ib('lvMore', '複製版本或清除', 'Ellipsis', 20)}</div></div>
 <div class="lvGraph" id="lvGraph"><canvas id="lvWave" role="img" aria-label="原配樂及強弱線，下方為演奏位置"></canvas><i id="lvNeedle"></i></div>
 <div class="lvDetail">${btn('lvCues', '演奏清單', 'ListMusic', 'lvButton', 'id="lvCount"')}<small id="lvExplain"></small></div>
 </div>
 </div></section>`
}

function beats() {
  const m = movie(),
    t = timeOf(m.key),
    list = []
  for (let base = -m.offset; base < total(); base += t.duration)
    for (const x of t.attacks) if (base + x >= 0 && base + x < total()) list.push(base + x)
  return list
}
function graph() {
  const el = byId('lvWave')
  if (!el) return
  const w = el.clientWidth,
    h = el.clientHeight,
    y = h - 27,
    d = Math.min(2, devicePixelRatio || 1)
  if (!w || !h) return
  if (el.width !== Math.round(w * d) || el.height !== Math.round(h * d)) {
    el.width = Math.round(w * d)
    el.height = Math.round(h * d)
  }
  const g = el.getContext('2d'),
    t = take(),
    m = movie(),
    meta = timeOf(m.key),
    end = total()
  g.setTransform(d, 0, 0, d, 0, 0)
  g.clearRect(0, 0, w, h)
  for (let i = 0; i < m.shots.length; i++) {
    const x = (w * startOf(m, i)) / end
    g.fillStyle = i % 2 ? '#ffffff0d' : '#ffffff04'
    g.fillRect(x, 0, (w * m.shots[i].dur) / end, h)
    g.fillStyle = '#ffffff35'
    g.fillRect(x, 0, 1, h)
  }
  if (follow) {
    g.fillStyle = '#ffcc655c'
    for (const t of beats()) g.fillRect((t / end) * w, 0, 1, 9)
  }
  for (let x = 1; x < w; x += 4) {
    const r = x / w,
      a = ((m.offset + end * r) % meta.duration) / meta.duration
    const peak = meta.peaks[Math.floor(a * meta.peaks.length)] / 100,
      high = (y - 9) * Math.max(0.03, peak)
    const level = (t.gain / 100) * levelAt(t.line, r)
    g.fillStyle = '#748e9b3f'
    g.fillRect(x, (y - high) / 2, 2.5, high)
    g.fillStyle = '#64c2ad'
    g.fillRect(x, (y - high * level) / 2, 2.5, high * level)
  }
  g.beginPath()
  t.line.forEach((v, i) => g.lineTo((i / (t.line.length - 1)) * w, 5 + (1 - v / 100) * (y - 10)))
  g.lineWidth = pen ? 3 : 2
  g.strokeStyle = pen ? '#fff2ae' : '#efb462'
  g.stroke()
  if (pen)
    t.line.forEach((v, i) => {
      g.beginPath()
      g.arc((i / (t.line.length - 1)) * w, 5 + (1 - v / 100) * (y - 10), 2.8, 0, 7)
      g.fillStyle = '#ffca72'
      g.fill()
    })
  g.fillStyle = '#0c0d13b0'
  g.fillRect(0, y, w, h - y)
  for (const v of t.hits) {
    if (v.at >= end) continue
    const x = (v.at / end) * w,
      k = v.k,
      col = pads[k][3],
      cy = y + 18 - (k % 6) * 1.9
    g.fillStyle = col + '68'
    g.fillRect(x, cy - 2.5, Math.min(w - x, (w / end) * pads[k][2]), 5)
    g.beginPath()
    g.arc(x, cy, 2 + v.g / 28, 0, 7)
    g.fillStyle = col
    g.fill()
  }
}
function status() {
  const el = byId('lvPlay')
  if (!el) return
  const playing = pending || (sound.playing && sound.key === 'onset')
  const r = byId('lvRec')
  el.innerHTML = ic(playing ? 'Pause' : 'Play', 22)
  el.title = playing ? '暫停' : '播放'
  el.setAttribute('aria-label', el.title)
  r.innerHTML = ic(rec ? 'Square' : 'Circle') + (rec ? '停止錄奏' : '錄下演奏')
  r.classList.toggle('hot', rec)
  byId('liveTag').innerHTML = `<i></i>${rec ? '錄奏中' : which() + '　' + movie().shots.length + ' 鏡'}`
  byId('liveTag').classList.toggle('hot', rec)
  byId('lvUndo').disabled = chain.length === 0
  byId('lvCount').innerHTML = ic('ListMusic', 17) + '演奏清單 · ' + take().hits.length
  byId('lvHint').textContent = rec
    ? '正在疊錄。按圖或數字鍵 1 至 6 加入聲音。'
    : '按圖試音。按「錄下演奏」後，跟隨畫面敲擊。'
  byId('lvExplain').textContent = pen
    ? '在金線上拖動畫出強弱。下方圓點為演奏位置。'
    : follow
      ? '演奏會靠近相距 0.22 秒內的起音，不一定是拍子。'
      : '點按波形定位，圓點代表聲音，直線是換鏡位置。'
  $('#lvGraph').classList.toggle('drawing', pen)
  $('[data-act=lvPen]').setAttribute('aria-pressed', pen)
  $('[data-act=lvPen]').classList.toggle('on', pen)
  $('[data-act=lvSnap]').setAttribute('aria-pressed', follow)
  $('[data-act=lvSnap]').classList.toggle('on', follow)
  const gain = take().gain
  byId('lvGain').value = gain
  byId('lvLevel').textContent = gain + '%'
  $$('.takeSwitch button').forEach((b, i) => {
    b.classList.toggle('on', i === score.active)
    b.setAttribute('aria-pressed', i === score.active)
  })
  graph()
  position()
}
function position() {
  if (!byId('lvTime')) return
  byId('lvTime').value = at
  byId('liveSeconds').textContent = at.toFixed(1) + ' / ' + total().toFixed(1) + ' s'
  byId('lvNeedle').style.left = (100 * at) / total() + '%'
}
function paint(moving = false) {
  const el = byId(against ? 'blindView' : 'liveView'),
    now = at,
    doc = movie(),
    token = ++frameNo
  if (!el) return
  const active = () => token === frameNo && el.isConnected && live()
  const preview = against?.review ? drawStudyFrame : drawFrame
  prime(doc)
    .then(() => active() && preview(el, doc, now, { play: moving, exact: !moving, active }))
    .catch((e) => {
      if (active()) handleError(e)
    })
}
function quiet() {
  for (const src of ringing) {
    try {
      src.stop()
    } catch {}
  }
  ringing.clear()
}
export function liveStop() {
  ++serial
  ++frameNo
  if (sound.key === 'onset' && sound.playing) at = sound.time
  pending = rec = false
  sound.stop()
  pauseVideo()
  quiet()
  if (live() && byId('lvPlay')) {
    status()
    paint()
  }
}
async function play(record = false, side = score.active, stopAt = total()) {
  const start = at >= total() - 0.025 ? 0 : at
  liveStop()
  const ticket = ++serial
  try {
    at = start
    pending = true
    status()
    const [buffer] = await Promise.all([
      movieScore({ ...movie(), score: inMix() }, side),
      prime(movie()),
      unlock(),
    ])
    if (ticket !== serial || !live()) return
    sound.setVolume(1)
    await sound.play('onset', {
      buffer,
      at,
      limit: stopAt,
      onEnd: () => {
        if (ticket !== serial || !live()) return
        at = against?.review ? against.point : total()
        rec = false
        pending = false
        quiet()
        pauseVideo()
        status()
        paint()
        if (against) {
          if (!against.review) against.done[against.index] = true
          against.index = -1
          blindLabels()
        }
      },
    })
    if (ticket !== serial || !live()) return
    pending = false
    rec = record
    status()
  } catch (e) {
    if (ticket === serial) {
      liveStop()
      throw e
    }
  }
}
export function liveTick() {
  if (
    !live() ||
    !sound.playing ||
    sound.key !== 'onset' ||
    performance.now() - last < 27 ||
    (against && against.index === -1)
  )
    return
  last = performance.now()
  const pos = sound.time
  for (const h of inMix().takes[against ? against.order[against.index] : score.active].hits)
    if (h.at >= at && h.at < pos && !against) flash(h.k)
  at = pos
  position()
  paint(true)
  if (against) blindLabels()
}
function flash(k) {
  const cell = $('[data-cue="' + (k % 6) + '"]')
  if (!cell || bank !== Math.floor(k / 6)) return
  cell.classList.remove('firing')
  void cell.offsetWidth
  cell.classList.add('firing')
}
function audition(k, g = 90) {
  const a = audioContext()
  unlock().catch(handleError)
  if (!pcm.has(k)) pcm.set(k, pcmBuffer(a, voice(k, a.sampleRate)))
  const source = a.createBufferSource(),
    gain = a.createGain()
  source.buffer = pcm.get(k)
  gain.gain.value = g / 100
  source.connect(gain).connect(a.destination)
  if (ringing.size >= 12) ringing.values().next().value.stop()
  ringing.add(source)
  source.onended = () => {
    source.disconnect()
    gain.disconnect()
    ringing.delete(source)
  }
  source.start()
}
function strike(i) {
  const k = bank * 6 + i,
    t = sound.time
  flash(k)
  audition(k)
  if (rec && sound.playing && sound.key === 'onset') {
    if (take().hits.length >= maxHits) {
      toast('每版可加入 96 個聲音。可在清單刪除或更改。')
      return
    }
    const hit = { at: roundTime(snap(t, follow ? beats() : [], total())), g: 90, k }
    edit((x) => x.hits.push(hit))
    status()
  }
}

function mark(u) {
  liveStop()
  at = clamp(roundTime(u), 0, total())
  position()
  paint()
}
function setBank(n) {
  bank = n
  $('#bankSelect').innerHTML = banks()
  $('#pads').innerHTML = padMarkup()
}
window.addEventListener('resize', () => {
  if (live()) requestAnimationFrame(graph)
})
export function liveAfter() {
  const gain = byId('lvGain')
  let batch = false
  gain.oninput = () => {
    const v = +gain.value
    liveStop()
    edit((x) => (x.gain = v), !batch)
    batch = true
    status()
  }
  gain.onchange = () => (batch = false)
  byId('lvTime').oninput = (e) => mark(+e.target.value)
  const canvas = byId('lvWave')
  let action = null
  function move(e) {
    if (!action || e.pointerId !== action.pointer) return
    const r = canvas.getBoundingClientRect()
    const t = clamp((e.clientX - r.left) / r.width, 0, 1),
      y = clamp((r.height - 32 - (e.clientY - r.top)) / (r.height - 37), 0, 1) * 100
    const x = Math.round(t * (take().line.length - 1))
    if (!action.pen) {
      mark(t * total())
      return
    }
    edit((h) => paintCurve(h.line, action.x ?? x, action.y ?? y, x, y), action.x == null)
    Object.assign(action, { x, y })
    status()
  }
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return
    liveStop()
    action = { pointer: e.pointerId, pen: pen && e.offsetY <= canvas.clientHeight - 25 }
    canvas.setPointerCapture(e.pointerId)
    move(e)
  }
  canvas.onpointermove = move
  canvas.onpointercancel = canvas.onlostpointercapture = () => {
    action = null
  }
  canvas.onpointerup = (e) => {
    move(e)
    action = null
  }
  $('#pads').onpointerdown = (e) => {
    const pad = e.target.closest('button[data-cue]')
    if (!pad || e.button !== 0 || ui.locked) return
    e.preventDefault()
    strike(+pad.dataset.cue)
  }
  $('#pads').onclick = (e) => {
    const pad = e.target.closest('button[data-cue]')
    if (pad && e.detail === 0 && !ui.locked) strike(+pad.dataset.cue)
  }
  requestAnimationFrame(graph)
  status()
  paint()
}
document.addEventListener(
  'keydown',
  (e) => {
    if (
      !live() ||
      e.repeat ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      isSheet() ||
      e.target.closest('input,textarea,select')
    )
      return
    if (/^[1-6]$/.test(e.key)) {
      e.preventDefault()
      strike(+e.key - 1)
    }
    if (e.code === 'Space' && e.target.closest('.lvControls button')) {
      e.stopImmediatePropagation()
      e.preventDefault()
      byId('lvPlay').click()
    }
  },
  true,
)

function cues() {
  const hits = take().hits
  const list = hits.map((h, i) => ({ ...h, i })).sort((a, b) => a.at - b.at)
  sheet(
    which() + '演奏清單',
    `<p>選擇一個聲音，調整位置和力度。剪短影片後，超出片長的聲音會保留，但不會播放。</p><div class="cueList">${list.map((h) => btn('lvCue:' + h.i, `<i style="background:${pads[h.k][3]}"></i><b>${cueName(h.k)}</b> <small>${h.at >= total() ? '片外　' : ''}${s(h.at)} 秒 · ${h.g}%</small>${ic('ChevronRight', 16)}`, '', 'cueRow')).join('') || '<p>這一版尚未加入聲音。</p>'}</div><div class="actions">${btn('lvPin', '在 ' + s(at) + ' 秒加入聲音', 'Plus', 'btn accent', hits.length >= maxHits ? 'disabled' : '')}</div>`,
  )
}
function cueForm(i = -1) {
  const orig = take().hits[i],
    h = orig || { k: bank * 6, g: 90, at: roundTime(Math.min(total() - 0.01, at)) }
  const limit = roundTime(total() - 0.01)
  sheet(
    orig ? '調整聲音' : '逐格加聲',
    `<div class="cueForm">
 <label>聲音<select id="cueChoice">${pads.map((p, k) => `<option value="${k}" ${k === h.k ? 'selected' : ''}>${cueName(k)}</option>`).join('')}</select></label>
 <label>位置（秒）<input id="cueAt" type="number" min="0" step=".01" max="${limit}" value="${s(Math.min(h.at, limit))}"></label>
 <input id="cuePos" aria-label="調整聲音位置" type="range" min="0" step=".01" max="${limit}" value="${Math.min(h.at, limit)}">
 <div class="snapCuts">${movie()
   .shots.map((_, j) => btn('lvCut:' + j, '鏡 ' + (j + 1), '', 'lvButton'))
   .join('')}</div>
 <label>力度 <input type="range" id="cuePower" min="1" max="100" value="${h.g}"><output id="cueLoud">${h.g}%</output></label></div>
 <div class="actions end">${orig ? ib('lvDelete:' + i, '刪除此聲音', 'Trash2') : ''}${btn('lvTry', '試聽', 'Volume2')}${btn('lvKeep:' + i, orig ? '套用' : '加入', 'Check', 'btn accent')}</div>`,
    { exit: quiet },
  )
  $('#cueAt').oninput = (e) => ($('#cuePos').value = e.target.value)
  $('#cuePos').oninput = (e) => ($('#cueAt').value = s(e.target.value))
  $('#cuePower').oninput = (e) => ($('#cueLoud').textContent = e.target.value + '%')
}
function curveForm() {
  sheet(
    '背景音樂的強弱',
    `<p>曲線只改變原配樂。看看雨聲或鐘聲出現時，讓音樂退後有甚麼效果。</p>
 <div class="actions">${['平穩', '漸強', '漸弱', '中間留白'].map((v, k) => btn('lvPreset:' + k, v)).join('')}</div>
 <div class="cueForm">${[0, 8, 16, 24, 32].map((v, i) => `<label>${s((total() * i) / 4)} 秒<input type="range" class="curvePoint" value="${take().line[v]}" aria-label="第 ${i + 1} 個強弱點"><output>${take().line[v]}%</output></label>`).join('')}</div>
 <p>套用後以五點連線取代原曲線。選擇「畫強弱」可自由繪畫。</p><div class="actions end">${btn('lvSetCurve', '套用曲線', 'Check', 'btn accent')}</div>`,
  )
  for (const el of $$('.curvePoint')) el.oninput = () => (el.nextElementSibling.textContent = el.value + '%')
}
function options() {
  sheet(
    '管理' + which(),
    `<p>兩版共用影片及原配樂，演奏和強弱線各自獨立。更改後仍可復原。</p>
 <div class="stackActions">${btn('lvCopy', '以' + names[1 - score.active] + '版取代' + which(), 'Copy') + btn('lvClean', '清除' + which() + '的演奏和強弱線', 'Trash2') + btn('lvDemo', '套用這個場景的示範演奏', 'WandSparkles')}</div>`,
  )
}
function help() {
  sheet(
    '為同一段影片配上兩種心情',
    `<div class="lvSteps">
 <h3>1　聽一次，再回到開首</h3><p>從配樂試映進入時，甲版已有示範，乙版留給你。從第二週的碼頭示例進入時，兩版都可改編。兩版共用影片及原配樂。也可在剪輯室加入自己的相片、短片及字幕。</p>
 <h3>2　選一個聲音，找出它出現的一刻</h3><p>先試音，然後按「錄下演奏」。按圖或數字鍵 1 至 6 加聲，再次錄奏會疊加。電腦或觸控屏幕都可同時敲擊多個音。裝置只記下按鍵，不會使用咪高峰。合成音色模擬日常聲音。</p>
 <p>在「逐格加聲」精確選擇時間，在「演奏清單」修改。對齊重音會把按鍵移至 0.22 秒內接近的起音，回聽時才聽到調整。</p>
 <h3>3　留出空間</h3><p>選擇「畫強弱」並在波形上拖動。金線愈低，背景音樂愈輕。把原曲音量調至零，也可只用木琴和鐘琴。改動時會暫停播放。</p>
 <h3>4　請同學盲聽</h3><p>先選希望表達的氣氛。請同學看兩次，聽到關鍵聲音時按「記下這一刻」，再舉手表態。揭曉後重聽兩版的同一時段，下載聲畫筆記。感受可以不同。</p>
 <h3>5　全班配樂展</h3><p>在「作品」交出演奏檔。老師可以一次收集多份，重播相同一幕，再選兩份盲聽。演奏檔只保留目前版本的演奏設定和鏡頭長度，不會包含相片或影片。</p><p>在「作品」儲存工程可保留兩版，匯出影片只會使用目前版本。</p></div>`,
  )
}
function files() {
  sheet(
    '帶走你的作品',
    `<p>影片和聲軌使用<b>${which()}</b>。儲存工程可保留甲乙兩版，以及有使用的個人素材。請先確認分享許可。</p>
 <div class="stackActions">${btn('exportMovie', '匯出' + which() + '影片', 'Video', 'btn accent') + btn('lvWav', '下載' + which() + '聲軌 WAV', 'AudioLines') + btn('saveProject', '儲存兩版工程 .dd365', 'Save') + btn('lvSendCue', '交出' + which() + '演奏檔 · 不附影片', 'FileDown') + btn('lvExhibit', '全班配樂展', 'UsersRound') + btn('nav:editor', '剪輯或開啟另一個工程', 'Clapperboard')}</div>`,
  )
}
async function saveWave() {
  const tag = which(),
    b = await movieScore({ ...movie(), score })
  const bytes = waveFile({ rate: b.sampleRate, l: b.getChannelData(0), r: b.getChannelData(1) })
  download(new Blob([bytes], { type: 'audio/wav' }), 'DD365-012-配樂-' + tag + '.wav')
}

function startBlind(pair = null) {
  pendingPair = pair
  const [a, b] = (pair?.score || score).takes
  if (!isPair(a, b, total())) {
    sheet(
      '甲乙兩版暫時相同',
      '<p>請先改變其中一版的聲音或強弱線。也可以在全班配樂展選兩份不同的演奏。</p><div class="actions end">' +
        btn('lvExhibit', '全班配樂展', 'UsersRound') +
        btn('close', '回去改編', 'ArrowLeft', 'btn accent') +
        '</div>',
    )
    return
  }
  sheet(
    '這一幕想表達甚麼？',
    `<p>${pair ? '已選取全班配樂展中的兩份演奏。' : ''}遮起演奏紀錄，隨機安排兩個版本的次序。請同學選出較能表達這種感受的一段。</p>
 <div class="blindIdeas">${['期待', '緊張', '孤單', '安心', '神秘', '興奮'].map((n) => btn('lvIdea:' + n, n)).join('')}</div><div class="cueForm"><label>感受或情境<input id="theFeeling" maxlength="24" value="期待" autocomplete="off"></label></div>
 <div class="actions end">${btn('lvExhibit', pair ? '重選演奏' : '全班配樂展', 'UsersRound') + btn('lvBegin', '開始盲聽', 'Headphones', 'btn accent')}</div>`,
    {
      exit: () => {
        pendingPair = null
      },
    },
  )
}
const titles = ['第一段', '第二段', '兩段相若']
function startTest() {
  const prompt = byId('theFeeling').value.trim()
  if (!prompt) {
    toast('請先寫下希望表達的感受。')
    return
  }
  against = {
    pair: pendingPair,
    prompt,
    order: Math.random() < 0.5 ? [1, 0] : [0, 1],
    index: -1,
    done: [false, false],
    resume: [0, 0],
    counts: [0, 0, 0],
    marks: [null, null],
    lastPoint: null,
    review: false,
    back: at,
  }
  pendingPair = null
  at = 0
  $('#screen').classList.add('maskedFilm')
  sheet(
    '哪一段較能表達「' + prompt + '」？',
    `<div class="blindFilm">${displayCanvas('blindView')}</div><div class="auditionRow">${[0, 1].map((i) => btn('lvHear:' + i, titles[i], 'Play', 'btn mainPlay')).join('')}<span id="lvRemaining"></span></div>
 <div class="listenPin">${btn('lvMark', '記下這一刻', 'MapPin', 'btn markEar', 'disabled')}<span id="lvMoments" aria-live="polite">聽到關鍵聲音時，按一下留下時間。</span></div>
 <p class="blindWait" id="blindWait">請看完兩段影片，再分享感受。</p>
 <div id="ballot" hidden><div class="blindVotes">${titles.map((v, i) => `<div><b>${v}</b>${ib('lvSub:' + i, '減少一票，' + v, 'Minus', 16)}<output>0</output>${ib('lvAdd:' + i, '增加一票，' + v, 'Plus', 16)}</div>`).join('')}</div>
 <label class="lvReason">在哪一秒聽到甚麼？那個聲音如何改變你的感受？<textarea id="blindWhy" maxlength="240" rows="2" placeholder="例如第 4 秒響起長笛聲，讓我想起離別。"></textarea></label>
 <div class="actions end">${btn('lvReveal', '揭曉次序', 'Eye', 'btn accent')}</div></div>`,
    { cls: 'listenRoom', exit: finishTest },
  )
  paint()
  blindLabels()
}
function finishTest() {
  if (!against) return
  const back = against.back
  liveStop()
  against = null
  at = back
  $('#screen').classList.remove('maskedFilm')
  position()
  paint()
}
function blindLabels() {
  const data = against
  if (!data || !byId('blindView')) return
  if (data.review) {
    updateReview()
    return
  }
  $('[data-act=lvMark]').disabled = data.index < 0
  for (let i = 0; i < 2; i++) {
    const el = $('[data-act="lvHear:' + i + '"]'),
      active = data.index === i
    const key = active ? 'Pause' : data.done[i] ? 'RotateCcw' : 'Play'
    if (el.dataset.mode !== key) {
      el.dataset.mode = key
      el.innerHTML = ic(key) + titles[i] + (data.done[i] ? ' ✓' : '')
      el.classList.toggle('accent', active)
    }
  }
  byId('lvRemaining').textContent = at.toFixed(1) + ' / ' + total().toFixed(1) + ' s'
  const ready = data.done.every(Boolean)
  $('#ballot').hidden = !ready
  $('#blindWait').textContent = ready ? '按舉手人數記票。沒有標準答案。' : '請看完兩段影片，再分享感受。'
}
async function playTest(i) {
  const x = against,
    prev = x.index
  liveStop()
  if (prev !== -1) x.resume[prev] = at
  if (i === prev) {
    x.index = -1
    blindLabels()
    return
  }
  x.index = i
  at = x.resume[i]
  x.resume[i] = 0
  blindLabels()
  await play(false, x.order[i])
}
function reveal() {
  const x = against
  if (!x || !x.done.every(Boolean)) return
  const why = $('#blindWhy').value.trim()
  if (!x.counts.some(Boolean)) {
    toast('請記下至少一項選擇，或選擇「兩段相若」。')
    return
  }
  liveStop()
  x.index = -1
  x.review = true
  x.point = chosenPoint(x.lastPoint ?? x.pair?.point, total())
  x.why = why
  at = x.point
  const notes = x.order.map((key, i) => {
    const v = inMix().takes[key]
    const sounds =
      v.hits
        .filter((h) => h.at < total())
        .sort((a, b) => a.at - b.at)
        .map((h) => s(h.at) + ' 秒 ' + cueName(h.k) + ' ' + h.g + '%')
        .join('、') || '沒有新增聲音'
    return {
      title: titles[i] + '是' + labelFor(key),
      facts: '原曲 ' + v.gain + '%　·　強弱 ' + Math.min(...v.line) + '–' + Math.max(...v.line) + '%',
      sounds,
    }
  })
  const sum = titles.map((v, i) => v + ' ' + x.counts[i] + ' 票').join('，')
  const record = [
    x.pair ? '聲畫實驗室　全班配樂展' : '聲畫實驗室　同學盲聽',
    '《' + movie().title + '》　' + trackName(movie().key),
    '哪一段較能表達「' + x.prompt + '」？',
    sum,
    ...notes.map((z) => z.title + '　' + z.facts + '\n' + z.sounds),
    evidenceRange(x, inMix().takes, total()),
    '聆聽證據　' + (why || '口頭討論'),
  ].join('\n')
  ui.notes.push(record)
  x.slot = ui.notes.length - 1
  x.record = record
  x.origPoint = x.point
  sheet(
    '兩次試映，同一個畫面',
    `<h3>${esc(x.prompt)}</h3><p>${sum}</p>${reviewView(x)}<details class="allCues"><summary>兩版的全部音效及強弱設定</summary><div class="blindResults">${notes.map(({ title, facts, sounds }) => `<article><b>${title}</b><small>${facts}</small><p>${sounds}</p></article>`).join('')}</div></details><p>${esc(why || '你會保留哪個聲音，改動哪一個位置？請再試一次。')}</p>
 <small class="printWarning">圖卡會保留這一格畫面、票數及文字摘要。分享前請先確認使用許可。</small>
 <div class="actions end">${btn('log', '課堂紀錄', 'FileDown') + btn('lvPrint', '下載聲畫筆記', 'Image', 'btn accent') + (x.pair ? btn('lvExhibit', '返回配樂展', 'ArrowLeft') : btn('close', '返回演奏台', 'ArrowLeft'))}</div>`,
    { cls: 'listenRoom reviewListening', exit: finishTest },
  )
  byId('reviewTime').oninput = (e) => setReviewPoint(+e.currentTarget.value)
  setReviewPoint(x.point)
}

export async function liveAct(a, b, d, c, el) {
  if (a === 'perform') {
    if (ui.view === 'scene') {
      c.stop()
      if (editorHasChanges()) {
        sheet(
          '已有剪輯中的作品',
          `<p>可沿用目前的作品，或以「配樂試映」的場景和音樂重新開始。更換後可在剪輯室復原。</p><div class="stackActions">${btn('lvStay', '繼續目前作品', 'Clapperboard', 'btn accent') + btn('lvNew', '用所選場景重新開始', 'Film') + btn('close', '返回')}</div>`,
        )
        return true
      }
      initLive()
    } else establish()
    c.change('live')
    return true
  }
  if (a === 'lvStay' || a === 'lvNew') {
    if (a === 'lvNew') initLive()
    else establish()
    c.change('live')
    return true
  }
  if (!live()) return false
  if (a.startsWith('hall')) {
    await ensembleAction(a, b)
    return true
  }
  if (!a.startsWith('lv')) {
    if (['grade', 'guide', 'nav', 'weekHome', 'exportMovie', 'saveProject'].includes(a)) liveStop()
    return false
  }
  if (a === 'lvPlay' || a === 'lvRec') {
    if (pending || (sound.playing && (a === 'lvPlay' || rec))) liveStop()
    else {
      if (sound.playing) liveStop()
      await play(a === 'lvRec')
    }
  } else if (a === 'lvBack') mark(0)
  else if (a === 'lvBank') setBank(+b)
  else if (a === 'lvSnap') {
    follow = !follow
    status()
    toast(follow ? '回聽時會對齊接近的起音。' : '保留實際敲擊時間。')
  } else if (a === 'lvMark') rememberMoment()
  else if (a === 'lvLocate' && against?.review) setReviewPoint(against.marks[+b])
  else if (a === 'lvRepeat' && against?.review) await replayMoment(+b)
  else if (a === 'lvPrint' && against?.review) await printEvidence()
  else if (a === 'lvHear') await playTest(+b)
  else if (a === 'lvAdd' || a === 'lvSub') {
    const count = (against.counts[+b] = clamp(against.counts[+b] + (a === 'lvAdd' ? 1 : -1), 0, 999))
    $$('.blindVotes output')[+b].textContent = count
  } else if (a === 'lvReveal') reveal()
  else {
    const keepPlaying = a === 'lvTake' && !rec && sound.playing && sound.key === 'onset'
    liveStop()
    if (a === 'lvTake') {
      // Audition the exact same frame. Selecting a mix is a transport action,
      // not a score edit. A recording is stopped instead of recording over B.
      score.active = +b
      if (movie().score) movie().score.active = score.active
      if (at >= total() - 0.025) at = 0
      position()
      paint()
      if (keepPlaying) await play(false)
    } else if (a === 'lvUndo' && chain.length) {
      score = chain.pop()
      putLive(score, false)
    } else if (a === 'lvPen') pen = !pen
    else if (a === 'lvHelp') help()
    else if (a === 'lvMore') options()
    else if (['lvClean', 'lvCopy', 'lvDemo'].includes(a)) {
      closeSheet()
      edit(
        () =>
          (score.takes[score.active] =
            a === 'lvClean'
              ? freshTake()
              : a === 'lvCopy'
                ? structuredClone(score.takes[1 - score.active])
                : sampleTake(Number(movie().shots[0].ref.match(/^s(\d)/)?.[1] || 0), total())),
      )
      at = 0
      paint()
    } else if (a === 'lvCurve') curveForm()
    else if (a === 'lvPreset') {
      const values = [
        [100, 100, 100, 100, 100],
        [0, 25, 50, 75, 100],
        [100, 75, 50, 25, 0],
        [95, 66, 0, 66, 95],
      ][+b]
      $$('.curvePoint').forEach((el, i) => {
        el.value = values[i]
        el.oninput()
      })
    } else if (a === 'lvSetCurve') {
      const vals = $$('.curvePoint').map((v) => +v.value)
      edit((t) => {
        for (let i = 0; i < 4; i++) paintCurve(t.line, i * 8, vals[i], (i + 1) * 8, vals[i + 1])
      })
      closeSheet()
    } else if (a === 'lvCues') cues()
    else if (a === 'lvCue') cueForm(+b)
    else if (a === 'lvPin') {
      if (take().hits.length >= maxHits) toast('每版可加入 96 個聲音。')
      else cueForm()
    } else if (a === 'lvCut') {
      $('#cueAt').value = s(startOf(movie(), +b))
      $('#cueAt').oninput({ target: $('#cueAt') })
    } else if (a === 'lvTry') audition(+$('#cueChoice').value, +$('#cuePower').value)
    else if (a === 'lvDelete') {
      edit((t) => t.hits.splice(+b, 1))
      closeSheet()
    } else if (a === 'lvKeep') {
      const pos = $('#cueAt')
      if (!pos.value || !pos.checkValidity()) {
        toast('位置須在 0 至 ' + s(total() - 0.01) + ' 秒之間，最多兩位小數。')
        return true
      }
      const h = { at: roundTime(+pos.value), k: +$('#cueChoice').value, g: +$('#cuePower').value }
      edit((t) => {
        if (+b < 0) t.hits.push(h)
        else t.hits[+b] = h
      })
      closeSheet()
      mark(h.at)
      flash(h.k)
      audition(h.k, h.g)
    } else if (a === 'lvBlind') startBlind()
    else if (a === 'lvExhibit') classScreen()
    else if (a === 'lvSendCue') submitTake(movie(), take(), which())
    else if (a === 'lvIdea') $('#theFeeling').value = b
    else if (a === 'lvBegin') startTest()
    else if (a === 'lvFiles') {
      if (!movie().score) edit(() => {}, false)
      files()
    } else if (a === 'lvWav') await saveWave()
    status()
  }
  return true
}

function rememberMoment() {
  const x = against
  if (!x || x.review || x.index < 0 || pending || !sound.playing) return
  x.lastPoint = x.marks[x.index] = chosenPoint(sound.time, total())
  byId('lvMoments').textContent = x.marks
    .map((t, i) => (t == null ? '' : titles[i] + '　' + s(t) + ' 秒'))
    .filter(Boolean)
    .join('　／　')
}
function reviewView(x) {
  const marks = x.marks
    .map((t, i) =>
      t == null ? '' : btn('lvLocate:' + i, titles[i] + ' ' + s(t) + ' 秒', 'MapPin', 'btn lvLocate'),
    )
    .join('')
  return `<section class="momentLab"><div class="momentHead">
 <div class="blindFilm">${displayCanvas('blindView')}<b id="reviewClock"></b></div>
 <div class="momentInfo">
 <div class="momentRail"><label for="reviewTime">對照同一刻　<output id="reviewPoint"></output></label>
 <input type="range" id="reviewTime" min="0" max="${s(total() - 0.01)}" step=".01" value="${x.point}">
 <span id="reviewWindow"></span></div>
 <div class="momentMarks">${marks}</div>
 ${x.order
   .map(
     (
       v,
       i,
     ) => `<article class="momentItem">${btn('lvRepeat:' + i, titles[i] + ' · ' + labelFor(v), 'Play', 'btn mainPlay')}
 <p id="reviewCue${i}"></p></article>`,
   )
   .join('')}
 </div></div></section>`
}
function updateReview() {
  const x = against
  if (!x?.review || !byId('reviewClock')) return
  byId('reviewClock').textContent = s(at) + ' 秒'
  for (const [i, key] of x.order.entries()) {
    const el = $('[data-act="lvRepeat:' + i + '"]')
    const symbol = x.index === i ? 'Square' : 'Play'
    if (el.dataset.mode === symbol) continue
    el.dataset.mode = symbol
    el.innerHTML = ic(symbol, 18) + titles[i] + ' · ' + labelFor(key)
    el.classList.toggle('accent', x.index === i)
    el.setAttribute('aria-label', (x.index === i ? '停止' : '重播') + titles[i] + labelFor(key))
  }
}
function setReviewPoint(point) {
  const x = against
  if (!x?.review || point == null) return
  liveStop()
  x.index = -1
  const w = listenWindow(point, total())
  at = x.point = w.point
  byId('reviewPoint').textContent = s(x.point) + ' 秒'
  byId('reviewTime').value = x.point
  byId('reviewWindow').textContent = '重聽 ' + s(w.from) + '–' + s(w.to) + ' 秒　·　比較最接近的起音'
  for (let i = 0; i < 2; i++) {
    const item = audibleAt(inMix().takes[x.order[i]], x.point, total())
    byId('reviewCue' + i).textContent = cueSummary(item)
  }
  ui.notes[x.slot] =
    x.record + (x.origPoint === x.point ? '' : '\n調整後再聽\n' + evidenceRange(x, inMix().takes, total()))
  updateReview()
  position()
  paint()
}
async function replayMoment(i) {
  const x = against,
    prev = x.index
  liveStop()
  const w = listenWindow(x.point, total())
  x.index = prev === i ? -1 : i
  at = x.index < 0 ? x.point : w.from
  updateReview()
  position()
  paint()
  if (x.index >= 0) await play(false, x.order[i], w.to)
}
async function printEvidence() {
  const x = against
  if (x.printing) return
  x.printing = true
  setReviewPoint(x.point)
  const button = $('[data-act=lvPrint]')
  button.disabled = true
  try {
    const shot = { ...x }
    const file = await listeningCard(movie(), shot, inMix().takes, trackName(movie().key))
    if (against !== x) return
    download(file, 'DD365-012-聲畫筆記-' + s(shot.point) + 's.png')
  } finally {
    button.disabled = false
    x.printing = false
  }
}
