import {
  ui,
  $,
  $$,
  byId,
  btn,
  ib,
  ic,
  esc,
  clock,
  pad,
  eq,
  clamp,
  choice,
  onOff,
  sheet,
  isSheet,
  layer,
  closeSheet,
  toast,
  download,
  keyOf,
  trackName,
  discOf,
  timeOf,
  sound,
  unlock,
  audioContext,
  customSong,
  cover,
  waveform,
  tickWave,
  handleError,
} from './core.js'
import { scenes, discs } from './catalog.js'
import {
  maxShot,
  maxSecs,
  maxBytes,
  validMime,
  usedRefs,
  duration,
  startOf,
  locate,
  maxDur,
  nearbyCut,
  makeShot,
  stockStory,
  validateMovie,
  projectFile,
  parseProject,
  motionNames,
  roundTime,
} from './timeline.js'
import {
  canvas,
  drawFrame,
  prime,
  movieScore,
  thumb,
  pool,
  pauseVideo,
  dims,
  labelOf,
  mediaType,
  detachClip,
  dispose,
  loadAsset,
} from './picture.js'
import { renderFilm } from './encode.js'
const edit = {
  p: stockStory(),
  t: 0,
  index: 0,
  loaded: false,
  changed: false,
  history: [],
  future: [],
  serial: 0,
  drag: null,
  loading: false,
}
let ctrl,
  serialId = 0,
  addMode = false,
  exportTask = null,
  paintSeq = 0,
  lastFrame = 0,
  cachedMovie,
  moveResume = false
const p = () => edit.p,
  shot = () => p().shots[edit.index],
  total = () => duration(p()),
  meta = () => pool[shot().ref]
const view = () => byId('movieCanvas')
const sec = (v) => Number(v.toFixed(2)) + ' 秒'
const fmt = (t) => String(Math.floor(t / 60)).padStart(2, '0') + ':' + (t % 60).toFixed(1).padStart(4, '0')
const fname = () =>
  ('DD365-' + (p().title.trim() || '我的配樂短片')).replace(/[\\/:*?"<>|\u0000-\u001F]/g, '_')
export const editorHasChanges = () => edit.changed
function snapshot() {
  return { p: structuredClone(p()), index: edit.index, t: edit.t }
}
function gc() {
  const used = () =>
    new Set([p(), ...edit.history.map((h) => h.p), ...edit.future.map((h) => h.p)].flatMap(usedRefs))
  // Keep the active project intact. Limit additional original files held solely by undo.
  let refs = used()
  while (
    edit.history.length > 1 &&
    [...refs].reduce((s, r) => s + (pool[r]?.blob.size || 0), 0) > maxBytes * 1.5
  ) {
    edit.history.shift()
    refs = used()
  }
  for (let ref of Object.keys(pool))
    if (!refs.has(ref)) {
      dispose(pool[ref])
      delete pool[ref]
    }
}
function keep() {
  edit.history.push(snapshot())
  edit.history = edit.history.slice(-30)
  edit.future = []
  edit.changed = true
}
function adopt(data) {
  if (data.p.key === 'custom' && JSON.stringify(ui.beat) !== JSON.stringify(data.p.beat))
    customSong(data.p.beat)
  edit.p = data.p
  edit.index = clamp(data.index, 0, data.p.shots.length - 1)
  edit.t = clamp(data.t, 0, total())
  edit.changed = true
  gc()
}
function setFilm(doc) {
  editorStop()
  if (edit.loaded) keep()
  edit.p = doc
  edit.loaded = true
  edit.changed = true
  edit.index = 0
  edit.t = 0
  gc()
}
function replaceOrAsk(doc, go) {
  if (!edit.loaded || !edit.changed) {
    setFilm(doc)
    go()
    return
  }
  const label = trackName(doc.key)
  edit.pending = { doc, go }
  sheet(
    '如何使用這段音樂？',
    `<p>《${esc(p().title)}》仍在剪輯中。可以沿用現有鏡頭，只把配樂改為《${esc(label)}》，或由所選場景開始剪輯。</p>
 <div class="stackActions">${btn('swapSong', '保留鏡頭，只換配樂', 'Music2', 'btn accent')}${btn('newStory', '改用新的三個鏡頭', 'Clapperboard')}${btn('close', '返回', 'ChevronLeft', 'textBtn')}</div>`,
    { exit: () => (edit.pending = null) },
  )
}
export function editorOpen(i, k, go, preset = null) {
  const doc = stockStory(i, k)
  if (preset) doc.shots = structuredClone(preset.shots)
  if (k === 'custom') doc.beat = structuredClone(ui.beat)
  replaceOrAsk(doc, go)
}
export function editorBeat(pattern, go) {
  editorStop()
  if (edit.loaded) keep()
  customSong(pattern)
  edit.p.key = 'custom'
  edit.p.beat = structuredClone(pattern)
  edit.p.offset = 0
  edit.t = 0
  edit.index = 0
  edit.loaded = true
  edit.changed = true
  go()
  toast('已使用你的節拍。可以在「更換配樂」切換其他樂段。')
}
function setMusic(k) {
  if (p().key === k && p().offset === 0) return
  keep()
  p().key = k
  p().offset = 0
  if (k === 'custom') p().beat = structuredClone(ui.beat)
  else delete p().beat
  edit.t = 0
  edit.index = 0
}
function checkLoop() {
  const dur = timeOf(p().key).duration
  return p().offset + total() > dur + 0.012 ? '配樂將循環' : '配樂長 ' + sec(dur)
}
function titleBar() {
  return `<div class="editTop"><div class="editName">
 <label><span class="eyebrow">我的短片</span><input id="filmTitle" type="text" value="${esc(p().title)}" aria-label="短片名稱" maxlength="40" placeholder="為作品命名"></label>${ic('Pencil', 15)}
 </div>
 <div class="tools">${ib('undo', '復原', 'Undo2', 19, 'icon', edit.history.length ? '' : 'disabled')}${ib('redo', '重做', 'Redo2', 19, 'icon', edit.future.length ? '' : 'disabled')}
 <i></i>${ib('files', '開啟或儲存工程', 'FolderOpen', 20, 'icon')}
 ${btn('exportMovie', '匯出影片', 'Download', 'btn accent')}</div></div>`
}
function frameBar() {
  return `<div class="frameBar"><div class="pills">${[
    ['wide', '16:9', '橫向'],
    ['tall', '9:16', '直向'],
    ['square', '1:1', '正方形'],
  ]
    .map(([k, t, n]) =>
      btn(
        'ratio:' + k,
        t,
        '',
        'ratio' + onOff(k === p().ratio),
        choice(k === p().ratio) + ' title="' + n + '"',
      ),
    )
    .join('')}</div>
 <span class="digits">${sec(total())} / 30 秒</span></div>`
}
function strip() {
  const add = total() <= maxSecs - 0.6 && p().shots.length < maxShot
  return `<div class="filmstrip">${p()
    .shots.map(
      (
        s,
        i,
      ) => `<button data-act="shot:${i}" class="shot${onOff(edit.index === i)}" ${choice(i === edit.index)} aria-label="鏡頭 ${i + 1}，${esc(labelOf(s.ref))}，${sec(s.dur)}">
 <img src="${thumb(s.ref)}" alt=""><span>${pad(i + 1)}</span><small>${sec(s.dur)}</small>
 ${s.caption ? ic('Captions', 16) : ''}</button>`,
    )
    .join('')}${btn('addShot', '加鏡頭', 'Plus', 'addShot', add ? '' : 'disabled')}</div>`
}
function songbar() {
  const k = p().key,
    d = discOf(k),
    dur = timeOf(k).duration
  const points = Array.from({ length: 154 }, (_, i) => {
    let t = (p().offset + (i * total()) / 154) % dur
    return Math.max(4, timeOf(k).peaks[Math.floor((t / dur) * 198)])
  })
  return `<div class="songline">
 <button class="currentSong" data-act="pickFilm" aria-label="更換配樂">${cover(d.i)}<span><b>${esc(trackName(k))}</b><small>更換配樂</small></span>${ic('ChevronDown', 16)}</button>
 <label class="filmSlider">
 <svg aria-hidden="true" viewBox="0 0 616 100" preserveAspectRatio="none"><path d="${points.map((v, i) => 'M' + (i * 4 + 1.6) + ' ' + (50 - v * 0.45) + 'v' + v * 0.9).join('')}" stroke="currentColor" stroke-linecap="round" stroke-width="2.6"/></svg>
 ${p()
   .shots.slice(1)
   .map((s, i) => `<i style="left:${(startOf(p(), i + 1) / total()) * 100}%"></i>`)
   .join('')}
 <b id="playhead" style="left:${(edit.t / total()) * 100}%"></b><input type="range" min="0" max="${total()}" value="${edit.t}" step=".01" id="editSeek" aria-label="短片播放位置"></label>
 ${ib('trimMusic', '設定配樂起點', 'Scissors', 20, 'icon')}
 </div><div class="filmSmall"><button data-act="trimMusic">配樂起點　${sec(p().offset)}</button><span>${checkLoop()}</span></div>`
}
function properties() {
  const i = edit.index,
    s = shot(),
    item = meta(),
    max = maxDur(p(), i, item),
    source = mediaType(s.ref)
  const next = p().shots[i + 1],
    atCut = next ? nearbyCut(p(), i, timeOf(p().key)) : null
  const target =
    atCut == null || Math.abs(atCut - startOf(p(), i + 1)) < 0.01 ? '' : '在 ' + sec(atCut) + ' 換鏡'
  return `<div class="propTop"><span class="eyebrow">鏡頭 ${pad(i + 1)} / ${pad(p().shots.length)}</span><div class="tools">
 ${ib('shift:-1', '向前移動', 'ArrowLeft', 18, 'icon', i ? '' : 'disabled')}${ib('shift:1', '向後移動', 'ArrowRight', 18, 'icon', next ? '' : 'disabled')}${ib('removeShot', '刪除鏡頭', 'Trash2', 17, 'icon', p().shots.length > 1 ? '' : 'disabled')}</div></div>
 <button class="sourceBtn" data-act="replace"><img src="${thumb(s.ref)}" alt=""><span><b>${esc(labelOf(s.ref))}</b><small>${source === 'clip' ? '短片 · 原聲已靜音' : source === 'motion' ? '動態鏡頭' : '圖片'}　·　更換素材</small></span>${ic('Replace', 18)}</button>
 <div class="prop"><label for="dur"><strong>鏡頭長度</strong><output id="durationLabel">${sec(s.dur)}</output></label>
 <input id="dur" type="range" min="0.6" max="${max}" step=".01" value="${s.dur}">
 ${next ? btn('syncCut', target || '已靠近聲音起點', 'AudioLines', 'textBtn snap', 'title="依照聲音強度或頻譜突然改變的位置微調兩個相鄰鏡頭" ' + (target ? '' : 'disabled')) : ''}</div>
 ${source === 'clip' ? `<div class="prop"><label for="clipIn"><strong>截取起點</strong><output id="inLabel">${sec(s.in)}</output></label><input type="range" id="clipIn" value="${s.in}" min="0" max="${Math.max(0, roundTime(item.seconds - s.dur))}" step=".01"></div>` : ''}
 <div class="prop"><label for="caption"><strong>畫面字幕</strong><small>選填</small></label>
 <input class="field" id="caption" value="${esc(s.caption)}" maxlength="42" placeholder="寫一句說話…"></div>
 <div class="prop dual"><b>入鏡方式</b><div class="pills">${[
   ['cut', '直接'],
   ['fade', '淡入'],
 ]
   .map(([k, n]) => btn('cut:' + k, n, '', 'pill' + onOff(s.cut === k), choice(s.cut === k)))
   .join('')}</div></div>
 ${source !== 'motion' ? `<div class="prop dual"><b>取景</b><div class="pills">${btn('crop', '調整構圖', 'Maximize', 'pill')}</div></div>` : ''}
 <div class="propFooter">${btn('localFiles', '加入相片或短片', 'Upload', 'textBtn', total() <= maxSecs - 0.6 && p().shots.length < maxShot ? '' : 'disabled')}${btn('beat', '編排節拍', 'SlidersHorizontal', 'textBtn')}</div>`
}
export function editorView() {
  edit.loaded = true
  return `<section class="editing">${titleBar()}
 <div class="editLayout"><div class="editLeft">
   <div class="monitor">${frameBar()}<div class="canvasFrame"><canvas id="movieCanvas" aria-label="音樂短片預覽"></canvas></div>
   <div class="playerTools">${ib('homeEdit', '從頭預覽', 'RotateCcw', 19)}${ib('playEdit', '播放短片', 'Play', 21, 'icon mainPlay', 'id="playEdit"')}<span class="digits" id="editClock">${fmt(edit.t)} / ${fmt(total())}</span>${btn('perform', p().score ? '配樂 ' + '甲乙'[p().score.active] : '現場配樂', 'AudioLines', 'editDesk')}${ib('watch', '放大預覽', 'Maximize', 18, 'icon expandEdit')}</div></div>
   <div class="timeline" id="timeline">${strip()}${songbar()}</div>
 </div>
 <div class="inspector" id="inspector">${properties()}</div></div>
 <div class="editFoot"><span>${ic('ShieldCheck', 16)}素材只在本機處理，離開前請儲存工程。</span>${btn('files', '儲存或繼續剪輯', 'Save', 'textBtn')}</div>
 <input id="userAsset" type="file" hidden multiple accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm"><input id="projectInput" type="file" hidden accept=".dd365,application/octet-stream">
 </section>`
}
function updateHistory() {
  const undo = $('[data-act=undo]'),
    redo = $('[data-act=redo]')
  if (undo) {
    undo.disabled = !edit.history.length
    redo.disabled = !edit.future.length
  }
}
function position() {
  if (!view()) return
  const t = edit.t
  const sel = $('.filmstrip .shot.on')
  if (sel && !sel.matches('[data-act="shot:' + edit.index + '"]')) {
    sel.classList.remove('on')
    sel.setAttribute('aria-pressed', 'false')
    let el = $('[data-act="shot:' + edit.index + '"]')
    if (el) {
      el.classList.add('on')
      el.setAttribute('aria-pressed', 'true')
    }
  }
  if (byId('editClock')) byId('editClock').textContent = fmt(t) + ' / ' + fmt(total())
  if (byId('playhead')) byId('playhead').style.left = (100 * t) / total() + '%'
  if (byId('editSeek') && !byId('editSeek').matches(':active')) byId('editSeek').value = t
  const live = sound.playing && sound.key === 'film'
  const play = byId('playEdit')
  if (play && play.dataset.live !== String(live)) {
    play.dataset.live = String(live)
    play.innerHTML = ic(live ? 'Pause' : 'Play', 21)
    play.title = live ? '暫停短片' : '播放短片'
    play.setAttribute('aria-label', play.title)
  }
}
function visibleShot() {
  const strip = $('.filmstrip'),
    card = $('.shot.on')
  if (
    strip &&
    card &&
    (card.offsetLeft < strip.scrollLeft ||
      card.offsetLeft + card.offsetWidth > strip.scrollLeft + strip.clientWidth)
  )
    strip.scrollLeft = card.offsetLeft - 10
}
function refresh() {
  if (!view()) return
  const old = $('.filmstrip')?.scrollLeft || 0
  byId('timeline').innerHTML = strip() + songbar()
  $('.filmstrip').scrollLeft = old
  byId('inspector').innerHTML = properties()
  updateHistory()
  position()
  visibleShot()
  $('.frameBar .digits').textContent = sec(total()) + ' / 30 秒'
}
function paint(exact = false, play = false) {
  if (!view()) return
  const seq = ++paintSeq
  const target = view()
  const shotTime = edit.t
  const doc = p()
  prime(doc)
    .then(() => {
      if (seq === paintSeq && target === view())
        return drawFrame(target, doc, shotTime, { exact, play, active: () => seq === paintSeq })
    })
    .catch((err) => {
      if (seq === paintSeq) handleError(err)
    })
}
export function editorAfter() {
  if (!view()) return
  const [w, h] = dims(p(), 960)
  view().width = w
  view().height = h
  paint(true)
  position()
  visibleShot()
}
export function editorStop(keepControls = false) {
  const wasPlaying = sound.playing && sound.key === 'film'
  if (wasPlaying) edit.t = sound.time
  edit.serial++
  sound.stop()
  pauseVideo()
  if (wasPlaying && view()) {
    // Preserve the input receiving a gesture, including Chinese IME composition.
    if (keepControls) position()
    else {
      edit.index = locate(p(), edit.t).i
      refresh()
    }
    paint(true)
  }
}
export function pauseForField(e) {
  if (ui.view !== 'editor' || ui.locked || !['caption', 'dur', 'clipIn', 'filmTitle'].includes(e.target.id))
    return
  if (sound.playing && sound.key === 'film') editorStop(true)
}
function focusShot(n, seek = true) {
  gc()
  edit.index = clamp(n, 0, p().shots.length - 1)
  if (seek) edit.t = roundTime(startOf(p(), edit.index) + Math.min(0.33, shot().dur / 2))
  refresh()
  paint(true)
}
async function play(start) {
  if (edit.loading || !view()) return
  const id = ++edit.serial
  edit.t = start >= total() - 0.02 ? 0 : start
  let [, buf] = await Promise.all([unlock(), movieScore(p()), prime(p())])
  if (edit.serial !== id || !view()) return
  const ok = await sound.play('film', {
    buffer: buf,
    at: edit.t,
    onEnd: () => {
      if (!view()) return
      pauseVideo()
      edit.t = total()
      edit.index = p().shots.length - 1
      refresh()
      paint(true)
    },
  })
  if (ok) {
    position()
    paint(false, true)
  }
}
export function editorTick() {
  if (ui.view !== 'editor' || !view() || !sound.playing || sound.key !== 'film') return
  if (performance.now() - lastFrame < 28) return
  lastFrame = performance.now()
  edit.t = sound.time
  const n = locate(p(), edit.t).i
  if (n !== edit.index) {
    edit.index = n
    byId('inspector').innerHTML = properties()
    position()
    visibleShot()
  } else position()
  paint(false, true)
}
function ensureDrag(el) {
  if (el.dataset.tracked) return
  editorStop(true)
  keep()
  el.dataset.tracked = '1'
  updateHistory()
}
export function editorInput(e) {
  if (ui.view !== 'editor') return
  const el = e.target,
    id = el.id
  if (id === 'editSeek') {
    if (!edit.drag) {
      moveResume = sound.playing && sound.key === 'film'
      edit.drag = 'seek'
      editorStop(true)
    }
    edit.t = +el.value
    edit.index = locate(p(), edit.t).i
    position()
    paint(true)
    return
  }
  if (['filmTitle', 'caption', 'dur', 'clipIn', 'intentNote'].includes(id)) {
    ensureDrag(el)
    if (id === 'filmTitle') p().title = el.value
    if (id === 'caption') {
      shot().caption = el.value
      if (edit.t === 0 || edit.t >= total() || edit.t - startOf(p(), edit.index) < 0.29)
        edit.t = startOf(p(), edit.index) + Math.min(shot().dur / 2, 0.4)
    }
    if (id === 'intentNote') p().note = el.value
    if (id === 'dur') {
      shot().dur = +el.value
      byId('durationLabel').textContent = sec(shot().dur)
      edit.t = startOf(p(), edit.index) + Math.min(0.36, shot().dur / 2)
    }
    if (id === 'clipIn') {
      shot().in = +el.value
      byId('inLabel').textContent = sec(shot().in)
      edit.t = startOf(p(), edit.index) + 0.003
    }
    paint(true)
    position()
  }
  if (id === 'musicStart') {
    sound.stop()
    edit.musicTemp = +el.value
    byId('musicPos').textContent = sec(edit.musicTemp)
    tickWave('trimWave', edit.musicTemp)
  }
  if (el.closest('#trimWave')) {
    sound.stop()
    const slider = byId('musicStart')
    slider.value = el.value
    edit.musicTemp = +slider.value
    byId('musicPos').textContent = sec(edit.musicTemp)
    tickWave('trimWave', edit.musicTemp)
  }
  if (id === 'posX' || id === 'posY') {
    cropPreview()
  }
}
export async function editorChange(e, c) {
  if (ui.view !== 'editor') return
  const el = e.target,
    id = el.id
  if (id === 'editSeek') {
    const focused = el === document.activeElement
    edit.drag = null
    refresh()
    paint(true)
    if (focused) byId(id).focus({ preventScroll: true })
    if (moveResume) await play(edit.t)
    return
  }
  if (['filmTitle', 'caption', 'dur', 'clipIn', 'intentNote'].includes(id)) {
    delete el.dataset.tracked
    if (['dur', 'clipIn'].includes(id)) {
      const focused = el === document.activeElement
      refresh()
      paint(true)
      if (focused) byId(id)?.focus({ preventScroll: true })
    } else if (id === 'caption') {
      const current = $('.filmstrip .shot.on')
      if (current) {
        current.querySelector('svg')?.remove()
        if (shot().caption) current.insertAdjacentHTML('beforeend', ic('Captions', 16))
      }
    }
  } else if (id === 'userAsset' || id === 'projectInput') {
    const files = Array.from(el.files || [])
    el.value = ''
    if (!files.length) return
    editorStop()
    if (id === 'userAsset') await addUploads(files)
    else await readProject(files[0], c)
  }
}

function assetPicker(add) {
  editorStop()
  addMode = add
  const list = [...motionNames.map((_, i) => 'm' + i), ...scenes.map((s) => 's' + s.i), ...usedRefs(p())]
  sheet(
    add ? '加入鏡頭' : '更換鏡頭',
    `<div class="uploadTop">${btn('upload', add ? '選擇相片或短片' : '選擇一個檔案', 'Upload', 'btn accent')}
 <small>JPEG、PNG、WebP、MP4、MOV 或 WebM</small></div>
 <p class="hint">素材留在這部裝置。影片最長兩分鐘，每個鏡頭可以截取 0.6 至 12 秒。短片原聲會靜音。</p>
 <div class="stock">${list.map((ref) => `<button data-act="use:${ref}"><div><img src="${thumb(ref)}" alt="">${mediaType(ref) !== 'image' ? ic('Video', 17) : ''}</div><span>${esc(labelOf(ref))}</span></button>`).join('')}</div>`,
    { cls: 'pickerSheet assets' },
  )
}
function insert(ref) {
  const asset = pool[ref]
  const remain = roundTime(maxSecs - total() + (addMode ? 0 : shot().dur))
  const length = roundTime(Math.min(asset?.seconds || 12, addMode ? 4 : shot().dur, remain))
  if (length < 0.6 || (addMode && p().shots.length >= maxShot))
    throw Error('短片最多有八個鏡頭，合共 30 秒。請縮短或更換現有鏡頭。')
  let i = edit.index
  if (addMode) {
    i = edit.index + 1
    p().shots.splice(i, 0, makeShot(ref, length))
  } else {
    Object.assign(shot(), { ref, dur: length, in: 0, x: 0.5, y: 0.5, fit: 'fill' })
  }
  edit.index = i
}
function busy(text) {
  ui.locked = true
  edit.loading = true
  sheet(text, '<div class="spinWait"><span></span><p>素材只在本機處理。</p></div>', {
    lock: true,
    cls: 'busyDialog',
  })
}
function ready() {
  ui.locked = false
  edit.loading = false
  closeSheet()
}
async function addUploads(files) {
  if (!addMode && files.length > 1) throw Error('更換鏡頭時，請只選擇一個檔案。')
  if (addMode && files.length + p().shots.length > maxShot)
    throw Error('短片最多有八個鏡頭。請減少所選檔案。')
  const remain = usedRefs(p())
    .filter((r) => addMode || r !== shot().ref || p().shots.filter((s) => s.ref === r).length > 1)
    .reduce((n, r) => n + pool[r].blob.size, 0)
  if (files.reduce((n, f) => n + f.size, remain) > maxBytes)
    throw Error('本機素材合計上限為 90 MB。請先縮小影片或圖片。')
  const items = [],
    saved = snapshot()
  busy('讀取素材')
  try {
    for (let f of files) items.push(await loadAsset(f, f.name))
    if (
      addMode &&
      items.length > 1 &&
      items.reduce((n, m) => n + Math.min(4, m.seconds || 4), total()) > maxSecs + 0.0001
    )
      throw Error('新增鏡頭後會超過 30 秒。請先縮短鏡頭，或每次加入一個檔案。')
    keep()
    for (let asset of items) {
      const label = 'u' + ++serialId
      pool[label] = asset
      insert(label)
    }
    ready()
    focusShot(edit.index)
    toast('已在本機加入 ' + items.length + ' 個素材。')
  } catch (e) {
    if (edit.history.length && items.some((x) => Object.values(pool).includes(x))) edit.history.pop()
    for (let m of items) {
      dispose(m)
      for (let key in pool) if (pool[key] === m) delete pool[key]
    }
    edit.p = saved.p
    edit.index = saved.index
    edit.t = saved.t
    ready()
    throw e
  }
}
function filesPanel() {
  editorStop()
  sheet(
    '儲存或繼續剪輯',
    `<p>工程檔會保留鏡頭、甲乙兩版的配樂設定、字幕和匯入的相片或短片。在另一部裝置開啟這個網頁，就可再讀取工程。</p>
 <label class="projectPrompt" for="intentNote">我想觀眾感受到甚麼？我怎樣運用音樂？</label><textarea id="intentNote" rows="3" maxlength="250" placeholder="選填。這段文字只保留在工程中。">${esc(p().note)}</textarea>
 <div class="stackActions">${btn('saveProject', '儲存工程 .dd365', 'Save', 'btn accent')}${btn('openProject', '讀取工程', 'FolderOpen')}${btn('stillImage', '下載這一格畫面', 'Image')}</div>
 <small class="hint">工程保留使用中的原始素材，可能包括短片未選取的部分。分享成品時，建議使用匯出的影片。</small>`,
  )
}
function saveProject() {
  const film = validateMovie(p(), pool, timeOf(p().key).duration)
  const file = projectFile(film, pool)
  download(file, fname() + '.dd365')
  edit.changed = false
  toast('已建立工程檔。')
}
export async function readProject(file, c) {
  const loaded = Object.create(null)
  busy('檢查工程和素材')
  try {
    const { p: doc, items } = await parseProject(file)
    for (let [key, info] of Object.entries(items)) loaded[key] = await loadAsset(info.blob, info.name)
    validateMovie(
      doc,
      loaded,
      doc.key === 'custom' ? (16 * 240) / (doc.beat?.bpm || 124) : timeOf(doc.key)?.duration,
    )
    const map = new Map()
    for (let key in loaded) map.set(key, 'u' + ++serialId)
    for (let s of doc.shots) if (map.has(s.ref)) s.ref = map.get(s.ref)
    for (let [k, id] of map) pool[id] = loaded[k]
    if (doc.key === 'custom') customSong(doc.beat)
    setFilm(doc)
    edit.changed = false
    ready()
    c.render()
    toast('已開啟工程。可按復原返回上一個版本。')
    return true
  } catch (e) {
    Object.values(loaded).forEach(dispose)
    ready()
    toast('未能讀取這個工程。請檢查檔案和素材格式。原有作品已保留。')
    return false
  }
}
function musicTrim() {
  editorStop()
  edit.musicTemp = p().offset
  const k = p().key,
    t = timeOf(k).duration
  sheet(
    '配樂由哪裏開始？',
    `<div class="clueReveal">${cover(discOf(k).i)}<div><small>${discOf(k).name}</small><h3>${esc(trackName(k))}</h3></div></div>
 <div class="transport">${ib('playTrim', '試聽起點', 'Play', 20, 'icon mainPlay')}${waveform(k, edit.musicTemp, { id: 'trimWave', label: '選擇配樂起點' })}</div>
 <div class="prop"><label for="musicStart"><strong>配樂起點</strong><output id="musicPos">${sec(p().offset)}</output></label>
 <input type="range" id="musicStart" min="0" max="${Math.max(0, t - 0.6).toFixed(2)}" step=".01" value="${p().offset}"></div>
 <p>配樂不足短片長度時，會由樂段起首繼續播放。</p>
 <div class="actions end">${btn('resetMusic', '從頭開始', 'RotateCcw', 'textBtn')}${btn('setTrim', '套用起點', 'Check', 'btn accent')}</div>`,
    { exit: () => sound.stop() },
  )
}
function cropPreview() {
  const doc = structuredClone(p()),
    s = doc.shots[edit.index],
    el = byId('cropCanvas')
  s.x = +byId('posX').value
  s.y = +byId('posY').value
  s.fit = edit.fit
  byId('posX').disabled = byId('posY').disabled = s.fit === 'fit'
  drawFrame(el, doc, startOf(doc, edit.index) + Math.min(0.34, s.dur * 0.5), { exact: true }).catch(
    handleError,
  )
}
function crop() {
  editorStop()
  edit.fit = shot().fit
  const [w, h] = dims(p(), 640)
  sheet(
    '調整構圖',
    `<div class="cropArea"><canvas id="cropCanvas" width="${w}" height="${h}"></canvas></div>
 <div class="pills cropChoices">${btn('fit:fill', '填滿畫面', '', 'pill' + onOff(shot().fit === 'fill'), choice(shot().fit === 'fill'))}${btn('fit:fit', '完整顯示', '', 'pill' + onOff(shot().fit === 'fit'), choice(shot().fit === 'fit'))}</div>
 <div class="prop"><label for="posX">左右位置</label><input type="range" min="0" max="1" step=".01" id="posX" value="${shot().x}"></div>
 <div class="prop"><label for="posY">上下位置</label><input type="range" min="0" max="1" step=".01" id="posY" value="${shot().y}"></div>
 <p class="hint">「填滿畫面」只會裁走超出畫框的部分，移動相應方向便可以重新取景。</p>
 <div class="actions end">${btn('keepCrop', '套用構圖', 'Check', 'btn accent')}</div>`,
    { exit: () => paint(true) },
  )
  cropPreview()
}
async function stillPicture() {
  const el = canvas(...dims(p(), 1920))
  await prime(p())
  await drawFrame(el, p(), edit.t, { exact: true })
  const blob = await new Promise((resolve) => el.toBlob(resolve, 'image/png'))
  if (blob) download(blob, fname() + '.png')
}
function exportPanel() {
  editorStop()
  sheet(
    '匯出影片',
    `<div class="shareHeader"><img src="${thumb(p().shots[0].ref)}" alt=""><div><h3>${esc(p().title || '我的配樂短片')}</h3><p>${p().shots.length} 個鏡頭　·　${sec(total())}</p><small>${esc(trackName(p().key))} · ${checkLoop()}</small></div></div>
 <p>影片包含畫面、字幕及所選配樂。${p().score ? '演奏使用' + '甲乙'[p().score.active] + '版。' : ''}預設使用 MP4，裝置不支援時會嘗試 WebM。匯出時請保持本頁在前景。</p>
 <div class="stackActions">${btn('render:hd', '匯出　' + dims(p(), 1280).join(' × '), 'Video', 'btn accent')}${btn('render:full', '高畫質　' + dims(p(), 1920).join(' × '), 'Video')}${btn('saveProject', '另存可編輯工程', 'Save', 'textBtn')}</div>
 <small class="hint">只分享已獲准使用的素材。配樂片段供課堂使用，請保留來源紀錄。</small>`,
  )
}
async function encode(high) {
  if (exportTask) return
  editorStop()
  validateMovie(p(), pool, timeOf(p().key).duration)
  const job = { aborted: false }
  exportTask = job
  ui.locked = true
  sheet(
    '正在製作短片',
    `<div class="exporting"><progress id="progress" max="1" value="0"></progress><div><b id="pct">0%</b><small id="format">檢查瀏覽器支援</small></div></div>
 <p>影片正在這部裝置上合成，請保持畫面開啟。</p><div class="actions end">${btn('cancelRender', '取消匯出', 'X', 'textBtn')}</div>`,
    { cls: 'busyDialog', lock: true },
  )
  try {
    let {
      blob,
      ext,
      reused = false,
    } = await renderFilm(
      p(),
      job,
      (v, fmt) => {
        byId('progress').value = v
        byId('pct').textContent = Math.round(v * 100) + '%'
        byId('format').textContent = fmt
      },
      high,
    )
    if (job.aborted) throw new DOMException('已取消', 'AbortError')
    const name = fname() + (p().score ? '-' + '甲乙'[p().score.active] : '') + '.' + ext,
      url = URL.createObjectURL(blob)
    const shareFile = new File([blob], name, { type: blob.type })
    const enabled = navigator.canShare?.({ files: [shareFile] })
    cachedMovie = { url, name, blob, shareFile }
    sheet(
      '短片已完成',
      `<video id="finalVideo" data-reuse="${reused}" playsinline controls src="${url}" preload="metadata"></video>
    <div class="markHead"><strong>${esc(p().title || '我的配樂短片')}</strong><small>${ext.toUpperCase()}　${sec(total())}　${(blob.size / 1e6).toFixed(1)} MB${reused ? '　·　沿用上次畫面' : ''}</small></div>
    <div class="actions end">${enabled ? btn('shareFilm', '分享', 'Share2') : ''}${btn('downloadFilm', '下載影片', 'Download', 'btn accent')}</div>`,
      {
        exit: () => {
          detachClip(preview)
          URL.revokeObjectURL(url)
          cachedMovie = null
          paint(true)
        },
      },
    )
    // closeSheet removes the DOM nodes before calling exit. Retain just this
    // player so closing it never invalidates the reusable picture track.
    const preview = byId('finalVideo')
  } catch (err) {
    if (err.name === 'AbortError') {
      closeSheet()
      toast('已取消匯出，工程已保留。')
    } else {
      console.error(err)
      sheet(
        '暫時未能匯出',
        `<p>${esc(/[\u4e00-\u9fa5]/.test(err.message) ? err.message : '請嘗試標準畫質，或儲存工程後使用新版 Chrome 再試。')}</p><div class="actions end">${btn('saveProject', '儲存工程', 'Save')}${btn('exportMovie', '再試一次', 'RotateCcw', 'btn accent')}</div>`,
      )
    }
    paint(true)
  } finally {
    exportTask = null
    ui.locked = false
  }
}

export async function editorAct(a, b, d, c, el) {
  if (a === 'newStory' || a === 'swapSong') {
    let { doc, go } = edit.pending
    closeSheet()
    editorStop()
    if (a === 'newStory') setFilm(doc)
    else setMusic(doc.key)
    go()
    return true
  }
  if (
    ui.view !== 'editor' &&
    !(
      ui.view === 'live' &&
      ['saveProject', 'exportMovie', 'render', 'cancelRender', 'downloadFilm', 'shareFilm'].includes(a)
    )
  )
    return false
  if (a === 'shot') {
    editorStop()
    focusShot(+b)
  } else if (a === 'addShot' || a === 'replace') assetPicker(a === 'addShot')
  else if (a === 'use') {
    closeSheet()
    keep()
    insert(b)
    focusShot(edit.index)
  } else if (a === 'localFiles' || a === 'upload') {
    if (a === 'localFiles') addMode = true
    editorStop()
    closeSheet()
    const target = byId('userAsset')
    target.multiple = addMode
    target.click()
  } else if (a === 'playEdit' || a === 'homeEdit') {
    if (a === 'playEdit' && (sound.playing || sound.busy)) editorStop()
    else {
      editorStop()
      await play(a === 'homeEdit' ? 0 : edit.t)
    }
  } else if (a === 'watch') {
    const editing = $('.editing')
    editing.classList.toggle('previewMode')
    const full = editing.classList.contains('previewMode')
    document.body.classList.toggle('watchFilm', full)
    el.innerHTML = ic(full ? 'Minimize' : 'Maximize', 18)
    el.title = full ? '離開放映模式' : '放大預覽'
    el.setAttribute('aria-label', el.title)
  } else if (a === 'undo' || a === 'redo') {
    editorStop()
    const fwd = a === 'redo',
      from = fwd ? edit.future : edit.history,
      to = fwd ? edit.history : edit.future
    if (from.length) {
      to.push(snapshot())
      adopt(from.pop())
      c.render()
    }
  } else if (a === 'shift') {
    editorStop()
    let i = edit.index,
      j = i + +b
    if (j < 0 || j >= p().shots.length) return true
    keep()
    ;[p().shots[i], p().shots[j]] = [p().shots[j], p().shots[i]]
    focusShot(j)
  } else if (a === 'removeShot' && p().shots.length > 1) {
    editorStop()
    keep()
    p().shots.splice(edit.index, 1)
    focusShot(edit.index)
  } else if (a === 'cut') {
    editorStop()
    keep()
    shot().cut = b
    focusShot(edit.index)
  } else if (a === 'ratio') {
    editorStop()
    if (p().ratio !== b) {
      keep()
      p().ratio = b
      c.render()
    }
  } else if (a === 'syncCut') {
    editorStop()
    const i = edit.index,
      cut = nearbyCut(p(), i, timeOf(p().key))
    if (cut == null) {
      toast('附近沒有明顯的聲音變化。')
      return true
    }
    const diff = roundTime(cut - startOf(p(), i + 1)),
      doc = structuredClone(p())
    doc.shots[i].dur = roundTime(shot().dur + diff)
    doc.shots[i + 1].dur = roundTime(p().shots[i + 1].dur - diff)
    try {
      validateMovie(doc, pool)
    } catch {
      toast('原短片長度不足，請更改截取起點。')
      return true
    }
    keep()
    edit.p = doc
    edit.t = Math.max(0, cut - 1.45)
    edit.index = locate(p(), edit.t).i
    refresh()
    toast('已將換鏡移至 ' + sec(cut) + '。試聽這次改動。')
    await play(edit.t)
  } else if (a === 'pickFilm') {
    editorStop()
    c.pick(p().key, (k) => {
      setMusic(k)
      refresh()
      paint(true)
    })
  } else if (a === 'trimMusic') musicTrim()
  else if (a === 'resetMusic') {
    sound.stop()
    edit.musicTemp = 0
    byId('musicStart').value = 0
    byId('musicPos').textContent = '0 秒'
    tickWave('trimWave', 0)
  } else if (a === 'playTrim') {
    if (sound.playing) sound.stop()
    else await sound.play(p().key, { base: edit.musicTemp, limit: 8 })
  } else if (a === 'setTrim') {
    closeSheet()
    keep()
    p().offset = edit.musicTemp
    edit.t = 0
    edit.index = 0
    refresh()
    paint(true)
  } else if (a === 'crop') crop()
  else if (a === 'fit') {
    edit.fit = b
    $$('.cropChoices .pill').forEach((t) => {
      const yes = t.dataset.act === 'fit:' + b
      t.classList.toggle('on', yes)
      t.setAttribute('aria-pressed', yes)
    })
    cropPreview()
  } else if (a === 'keepCrop') {
    keep()
    Object.assign(shot(), { fit: edit.fit, x: +byId('posX').value, y: +byId('posY').value })
    closeSheet()
    focusShot(edit.index)
  } else if (a === 'files') filesPanel()
  else if (a === 'saveProject') saveProject()
  else if (a === 'openProject') {
    closeSheet()
    byId('projectInput').click()
  } else if (a === 'stillImage') await stillPicture()
  else if (a === 'exportMovie') exportPanel()
  else if (a === 'render') await encode(b === 'full')
  else if (a === 'cancelRender' && exportTask) exportTask.aborted = true
  else if (a === 'downloadFilm' && cachedMovie) download(cachedMovie.blob, cachedMovie.name)
  else if (a === 'shareFilm' && cachedMovie) {
    try {
      await navigator.share({ files: [cachedMovie.shareFile], title: p().title })
    } catch (e) {
      if (e.name !== 'AbortError') toast('裝置未能分享，仍可下載影片。')
    }
  } else return false
  return true
}

// Live scoring edits the actual project. A single visit remains undoable in
// the editor, in addition to the finer undo stack on the instrument.
export const sharedMovie = () => edit.p
export function putLive(score, first) {
  if (first) keep()
  edit.p.score = structuredClone(score)
  edit.changed = true
  edit.loaded = true
}
export function createLive(doc) {
  const fromEmpty = !edit.loaded
  setFilm(doc)
  // Opening the built-in score and auditioning its two mixes does not create
  // student work. A replacement in an existing session must remain undoable.
  if (fromEmpty && doc.key !== 'custom') edit.changed = false
}
