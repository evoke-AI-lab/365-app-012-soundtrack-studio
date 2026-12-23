import {
  $,
  $$,
  byId,
  esc,
  ic,
  ib,
  btn,
  choice,
  sheet,
  sound,
  unlock,
  audioSlice,
  toast,
  download,
  handleError,
  trackName,
} from './core.js'
import { duration, startOf } from './timeline.js'
import { dims, drawStudyFrame, prime, movieScore, pauseVideo } from './picture.js'
import { listenWindow } from './listening.js'
import { pads } from './scoring.js'
import {
  signature,
  roomKey,
  packet,
  limit,
  examples,
  contrast,
  lineInfo,
  addRows,
  collection,
  restoreCollection,
  isPair,
  performanceLabel,
} from './ensemble.js'

// Kept in memory only. A return to the same edit grid can reuse the collected
// scores, but the gallery never becomes an editor history item.
const shelves = new Map()
let now,
  draw = 0,
  epoch = 0,
  lastFrame = 0,
  writerIdentity
const active = () => !!byId('enStage')
const seconds = (t) => t.toFixed(2)
const roster = () => (now.store.demo ? now.samples : now.store.rows)
const selected = () => now.store.selected
const span = () => duration(now.film)
const point = () => now.store.point
const marks = () => now.film.shots.slice(1).map((_, i) => startOf(now.film, i + 1))
const label = (r) => performanceLabel(r.id)
const source = () => (now.store.demo ? '示例' : '本班')
const color = (i) => ['#91e6d0', '#ffc679', '#cbb1fa', '#88bdff', '#ffa8af', '#e6ea8e'][i % 6]
const message = (s) => {
  if (byId('enNote')) byId('enNote').textContent = s
}
const info = (v, t) => lineInfo(v.take, t, span())
const mainCue = (v) => (v.name ? seconds(v.time) + ' 秒　' + v.name : '這段沒有新音效')
const titleOf = (k) => (k === '甲版' || k === '乙版' ? k : '本版')
function slip(film, take) {
  const id = JSON.stringify([roomKey(film), take])
  const compact = packet(film, take, writerIdentity?.key === id ? writerIdentity.id : undefined)
  writerIdentity = { key: id, id: compact.id }
  return compact
}
export function submitTake(film, take, title) {
  const compact = slip(film, take)
  download(
    new Blob([JSON.stringify(compact)], { type: 'application/json' }),
    'DD365-012-演奏-' + compact.id + '.json',
  )
  toast(titleOf(title) + '演奏代號 ' + compact.id + '。只含時間和演奏設定，請自行交給老師。')
}
function scene(t, moving = false) {
  const el = byId('enStage')
  if (!el) return
  const mark = ++draw,
    doc = now.film
  const good = () => draw === mark && el.isConnected
  byId('enPosition').textContent = seconds(t) + ' 秒'
  byId('enList').style.setProperty('--needle', (100 * t) / span() + '%')
  prime(doc)
    .then(() => good() && drawStudyFrame(el, doc, t, { play: moving, exact: !moving, active: good }))
    .catch((e) => {
      if (good()) handleError(e)
    })
}
function playingLine(i) {
  if (!active()) return
  now.playing = i
  $$('.enLine').forEach((el, k) => {
    const play = el.querySelector('.enHear')
    el.classList.toggle('audible', k === i)
    const hot = k === i
    play.innerHTML = ic(hot ? 'Square' : 'Play', 17)
    play.setAttribute('aria-label', (hot ? '停止' : '試聽') + label(roster()[k]))
    play.setAttribute('aria-pressed', hot)
  })
  byId('enRelay').innerHTML =
    ic(now.relay ? 'Square' : 'ListMusic', 18) + (now.relay ? '停止接力' : '接力試聽')
  byId('enRelay').setAttribute('aria-pressed', !!now.relay)
  byId('enPlaying').textContent =
    i < 0 ? '同一時刻' : (now.relay ? i + 1 + ' / ' + roster().length + '　' : '') + label(roster()[i])
  if (i >= 0) {
    const rows = byId('enList'),
      el = rows.children[i]
    const rect = rows.getBoundingClientRect(),
      child = el.getBoundingClientRect()
    if (child.top < rect.top || child.bottom > rect.bottom) rows.scrollTop += child.top - rect.top
  }
}
export function stopRelay(restore = true) {
  ++epoch
  ++draw
  if (sound.key === 'ensemble') sound.stop()
  pauseVideo()
  if (!now) return
  now.relay = false
  now.playing = -1
  if (active() && restore) {
    playingLine(-1)
    scene(point())
  }
}
async function listen(i, relay = false) {
  const doc = now.film
  if (!roster()[i]) return
  const n = ++epoch
  now.relay = relay
  if (!relay || i === 0) byId('sheet').scrollTop = 0
  const { from, to } = listenWindow(point(), span())
  playingLine(i)
  const row = roster()[i],
    fixed = { version: 1, active: 0, takes: [row.take, row.take] }
  try {
    const [buffer] = await Promise.all([movieScore({ ...doc, score: fixed }, 0), prime(doc), unlock()])
    if (n !== epoch || !active()) return
    sound.setVolume(1)
    const ok = await sound.play('ensemble', {
      buffer: audioSlice(buffer, from, to - from, 0.033),
      onEnd: () => {
        if (n !== epoch || !active()) return
        if (relay && i + 1 < roster().length) listen(i + 1, true).catch(handleError)
        else stopRelay()
      },
    })
    if (n !== epoch || !active()) return
    if (!ok) return stopRelay()
    const animate = (t) => {
      if (n !== epoch || !active()) return
      if (!sound.playing || sound.key !== 'ensemble') {
        stopRelay()
        return
      }
      if (t - lastFrame >= 26) {
        lastFrame = t
        scene(Math.min(to, from + sound.time), true)
      }
      requestAnimationFrame(animate)
    }
    scene(from, true)
    requestAnimationFrame(animate)
  } catch (e) {
    if (n === epoch && active()) {
      stopRelay()
      throw e
    }
  }
}
function trace(take, hue) {
  const x = (t) => Number(((t * 500) / span()).toFixed(2))
  const path = take.line
    .map(
      (v, i) =>
        (i ? 'L' : 'M') +
        ((i * 500) / (take.line.length - 1)).toFixed(2) +
        ' ' +
        (38 - v * take.gain * 0.0033).toFixed(1),
    )
    .join('')
  return `<svg class="enTrace" viewBox="0 0 500 51" preserveAspectRatio="none" aria-hidden="true">
  <path d="${path}L500 51H0Z" fill="${hue}" opacity=".12"/><path d="${path}" stroke="${hue}" stroke-width="2.4" stroke-linecap="round" fill="none"/>
  ${marks()
    .map((t) => `<path d="M${x(t)} 0v51" stroke="#ffffff5d" stroke-width="1.7" stroke-dasharray="3,4"/>`)
    .join('')}
  ${take.hits.map((h) => `<circle cx="${x(h.at)}" cy="${45 - 7 * (h.k % 3)}" r="${2.9 + h.g * 0.039}" stroke="#14202d" stroke-width="1.1" fill="${pads[h.k][3]}"/>`).join('')}</svg>`
}
function readout() {
  const t = point(),
    { from, to } = listenWindow(t, span())
  byId('enSeconds').value = t
  byId('enSeconds').setAttribute('aria-valuetext', seconds(t) + ' 秒')
  byId('enWindow').textContent = seconds(from) + '–' + seconds(to) + ' 秒'
  const list = byId('enList')
  list.style.setProperty('--from', (100 * from) / span() + '%')
  list.style.setProperty('--span', (100 * (to - from)) / span() + '%')
  $$('.enLine').forEach((el, i) => {
    const v = info(roster()[i], t)
    $('.enCue', el).textContent = mainCue(v)
    $('.enVol', el).textContent = '原曲 ' + v.gain + '%'
  })
  $$('.enMarks button').forEach((el) => el.setAttribute('aria-pressed', +el.dataset.act.split(':')[1] === t))
  scene(t)
}
function update() {
  const list = roster(),
    pair = selected(),
    demo = now.store.demo
  const headline = byId('enCount')
  headline.textContent = source() + '　' + list.length + ' 份'
  byId('enTabs').innerHTML = now.store.rows.length
    ? btn('hallShow', demo ? '本班 ' + now.store.rows.length + ' 份' : '示例 4 份', 'Repeat2', 'enFlat')
    : ''
  byId('enList').innerHTML = list
    .map(
      (r, i) => `<div class="enLine" style="--hue:${color(i)}">
  ${ib('hallHear:' + i, '試聽' + label(r), 'Play', 17, 'enHear icon')}
  <button class="enWork" data-act="hallChoose:${i}" aria-label="選取${label(r)}" ${choice(pair.includes(i))}>
    <span class="enKey"><b>${label(r)}</b><i></i></span>
    <span class="enPlot">${trace(r.take, color(i))}</span>
    <span class="enHints"><span class="enCue"></span><span class="enVol"></span></span>
  </button></div>`,
    )
    .join('')
  byId('enManage').hidden = demo
  byId('enContrast').disabled = list.length < 2
  byId('enRelay').disabled = !list.length
  readout()
  selection()
}
function selection() {
  const pair = selected(),
    all = roster()
  $$('.enWork').forEach((el, i) => {
    const z = pair.indexOf(i)
    el.setAttribute('aria-pressed', z !== -1)
    $('.enKey i', el).textContent = z === -1 ? '＋' : '✓'
  })
  const different = pair.length === 2 && isPair(all[pair[0]].take, all[pair[1]].take, span())
  byId('enCompare').disabled = !different
  byId('enChips').textContent =
    pair.length === 2 && !different
      ? '兩份演奏相同，請另選一份。'
      : pair.length
        ? '已選 ' + pair.map((i) => label(all[i])).join('  ＋  ')
        : '點選兩行，再交給同學盲聽。'
}
function move(t) {
  stopRelay(false)
  now.store.point = listenWindow(t, span()).point
  readout()
  playingLine(-1)
  message('')
}
async function load(files) {
  if (!files.length) return
  stopRelay()
  const owner = now,
    el = byId('enStage')
  const set = owner.store
  byId('enIn').disabled = true
  message('正在核對各鏡長度…')
  try {
    if (files.length === 1) {
      const saved = await restoreCollection(files[0], owner.film)
      if (owner !== now || !el.isConnected) return
      if (saved === 'invalid') return message('檔案格式不符。請選取演奏檔或全班檔。')
      if (saved === 'cut') return message('剪接時間不同。請先開啟原本的短片工程。')
      if (saved) {
        if (set.rows.length) return message('這裏已有本班演奏。請在新分頁開啟同一短片，再收取全班檔。')
        Object.assign(set, saved)
        update()
        playingLine(-1)
        const box = byId('enList'),
          target = box.children[set.selected[0] ?? 0]
        box.scrollTop += target.getBoundingClientRect().top - box.getBoundingClientRect().top
        message('已開啟全班檔，共 ' + set.rows.length + ' 份。已回到第 ' + seconds(set.point) + ' 秒。')
        return
      }
    }
    const result = await addRows(files, owner.film, set.rows)
    if (owner !== now || !el.isConnected) return
    stopRelay()
    set.rows = result.list
    if (result.added > 0) {
      set.demo = false
      set.selected = result.list.slice(0, 2).map((_, i) => i)
      update()
    }
    const messages = [
      '已收 ' + result.added + ' 份',
      result.repeat ? '重複代號 ' + result.repeat + ' 份' : '',
      result.cut ? '剪接時間不同 ' + result.cut + ' 份' : '',
      result.invalid ? '格式不符 ' + result.invalid + ' 份' : '',
      result.full ? '超出 ' + limit + ' 份上限 ' + result.full + ' 份' : '',
    ]
    message(messages.filter(Boolean).join('，') + '。')
  } finally {
    if (owner === now && el.isConnected) byId('enIn').disabled = false
  }
}
function remove() {
  const store = now.store
  const picked = new Set(selected())
  store.rows = store.rows.filter((_, i) => !picked.has(i))
  store.demo = !store.rows.length
  store.selected = [0, 1].slice(0, roster().length)
  update()
  message('已從展覽移除 ' + picked.size + ' 份。原檔不變。')
}
function open(view) {
  const [w, h] = dims(view.film, 960)
  const cuts = marks()
  sheet(
    '全班配樂展',
    `<div class="enBody">
 <div class="enMonitor">
  <div class="enFilm"><canvas id="enStage" width="${w}" height="${h}" aria-label="全班共用的畫面"></canvas><div><b id="enPlaying">同一時刻</b><output id="enPosition"></output></div></div>
  <div class="enBar">
   <div><b>同一幕，各組加入了甚麼？</b><span id="enWindow"></span></div>
   <input type="range" id="enSeconds" aria-label="選擇全班共同試聽的時刻" step=".01" min="0" max="${seconds(span() - 0.01)}" value="${point()}">
   ${cuts.length ? `<div class="enMarks"><small>換鏡</small>${cuts.map((t) => btn('hallMark:' + t, seconds(t) + ' 秒', '', 'enMark')).join('')}</div>` : ''}
  </div>
  <div class="enActions">${btn('hallRelay', '接力試聽', 'ListMusic', 'btn enRelay', 'id="enRelay"') + btn('hallContrast', '找出對比', 'AudioLines', 'btn', 'id="enContrast"')}</div>
  <div class="enStatus" role="status" id="enNote"></div>
 </div>
 <div class="enClass">
  <div class="enTitle"><b id="enCount"></b><span id="enTabs"></span>${btn('hallIn', '收集演奏', 'FolderInput', 'btn', 'id="enIn"')}</div>
  <input type="file" hidden id="enFiles" multiple accept=".json,application/json">
  <div id="enList"></div>
  <div class="enFoot"><b id="enChips" aria-live="polite"></b>${btn('hallBlind', '兩份盲聽', 'Headphones', 'btn accent', 'id="enCompare"')}</div>
  <div id="enManage">${btn('hallSave', '另存全班', 'Download', 'enFlat')}${btn('hallRemove', '移除所選', 'Trash2', 'enFlat')}</div>
 </div>
 </div>
 <div class="enSend"><p><b>演奏台 · ${titleOf(view.title)}</b>　${signature(view.film)}　·　${esc(trackName(view.film.key))}<br>只交出按鍵時間、音色、力度及強弱設定。無須附上姓名或影片。</p>
 <div>${btn('hallKeep', '加入本班', 'Plus', 'btn') + btn('hallShare', '下載演奏檔', 'Download', 'btn')}</div></div>
 <details><summary>怎樣收集和比較演奏？</summary>
 <p>共用裝置時，每組完成演奏便按「加入本班」，輪流改編。若使用多部裝置，請全班開啟同一段短片。每組在演奏台選好甲版或乙版，在「作品」下載演奏檔，再經校內途徑交給老師。老師可一次選取最多 ${limit} 份 JSON 檔。代號只用作識別演奏，不能核實身分。</p>
 <p>這裏只核對每個鏡頭的長度。放映時一律使用這部裝置目前的畫面、原曲及起點。重新剪輯後，請用相同的剪接時間繼續比較。展覽只留在此頁的記憶體。按「另存全班」可下載所有演奏、選取的代號和試聽位置，檔案不含影像、原曲或票數。下一課先開啟同一短片，按「收集演奏」只選該全班檔。自製的影片請另存剪輯工程。</p>
 <p>在淡出和淡入的交界暫停時，畫面會並列前後兩格。播放和匯出時保留原來的轉場。白線是試聽位置，虛線是換鏡，彩點是音效起點，色線是原曲音量設定。「找出對比」會優先選出同一音色但落點不同的兩份，再考慮留白、音色和強弱。按行可改選，接力試聽會依次播放同一時段。揭曉後才顯示盲聽次序。</p></details>`,
    { cls: 'ensembleRoom', exit: () => stopRelay(false) },
  )
  byId('enFiles').onchange = (e) => {
    const files = Array.from(e.currentTarget.files)
    e.currentTarget.value = ''
    load(files).catch(handleError)
  }
  byId('enSeconds').oninput = (e) => move(+e.target.value)
  update()
  message(
    view.store.demo ? '示例 01 和 02 的電車鈴在換鏡前還是之後？' : '按播放鍵聽一份，或按接力試聽逐一比較。',
  )
}
export function openEnsemble(film, take, title, hook) {
  const key = roomKey(film)
  const store = shelves.get(key) || {
    rows: [],
    selected: [0, 1],
    demo: true,
    point: film.shots.length > 1 ? film.shots[0].dur : duration(film) / 2,
  }
  shelves.set(key, store)
  now = { store, film, take, title, samples: examples(film), hook, playing: -1, relay: false }
  open(now)
}
export async function ensembleAction(a, b) {
  if (!active()) return
  const i = +b,
    store = now.store,
    rows = roster()
  if (byId('enIn').disabled) return
  if (a === 'hallHear' || a === 'hallRelay') {
    const toggle = a === 'hallRelay' ? now.relay : i === now.playing
    stopRelay()
    if (!toggle) await listen(a === 'hallRelay' ? 0 : i, a === 'hallRelay')
    return
  }
  stopRelay()
  if (a === 'hallChoose') {
    const sel = selected()
    if (sel.includes(i)) store.selected = sel.filter((j) => j !== i)
    else store.selected = [...sel.slice(-1), i]
    selection()
    message('')
  } else if (a === 'hallMark') move(i)
  else if (a === 'hallIn') byId('enFiles').click()
  else if (a === 'hallKeep') {
    const entry = slip(now.film, now.take)
    if (store.rows.length >= limit) return toast('展覽已收滿 40 份。')
    if (store.rows.some((row) => row.id === entry.id)) return toast('這一版已經加入本班。請先改編再試。')
    store.rows.push(entry)
    store.demo = false
    store.selected = store.rows.slice(-2).map((row) => store.rows.indexOf(row))
    update()
    byId('enList').scrollTop = byId('enList').scrollHeight
    message('已加入 ' + entry.id + '。可關閉配樂展，讓下一組改編。')
    toast('已加入本班，代號 ' + entry.id + '。關頁後清除。')
  } else if (a === 'hallShare') submitTake(now.film, now.take, now.title)
  else if (a === 'hallSave') {
    if (store.demo || !store.rows.length) return
    const data = collection(now.film, store)
    download(
      new Blob([JSON.stringify(data)], { type: 'application/json' }),
      'DD365-012-全班配樂展-' + store.rows.length + '份.json',
    )
    message('已整理 ' + store.rows.length + ' 份演奏。下次開啟同一短片，再按「收集演奏」選取此檔。')
  } else if (a === 'hallRemove') {
    if (!selected().length) return message('請先選取一份或兩份演奏。')
    remove()
  } else if (a === 'hallShow') {
    store.demo = !store.demo
    store.selected = [0, 1].slice(0, roster().length)
    update()
    message('')
  } else if (a === 'hallContrast') {
    const result = contrast(rows, point(), span())
    if (!result) return message('請先收集兩份不同的演奏。')
    store.selected = result.pair
    selection()
    message(result.why)
    const list = byId('enList')
    list.scrollTop +=
      list.children[result.pair[0]].getBoundingClientRect().top - list.getBoundingClientRect().top
  } else if (a === 'hallBlind') {
    const chosen = selected().map((i) => rows[i])
    if (chosen.length !== 2 || !isPair(chosen[0].take, chosen[1].take, span())) return
    now.hook({
      names: chosen.map(label),
      score: { version: 1, active: 0, takes: chosen.map((r) => r.take) },
      point: point(),
    })
  }
}
