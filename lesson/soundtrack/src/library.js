import { compareTwo, compareAct, compareInput, compareChange, comparisonTick } from './comparison.js'
import {
  byId,
  $,
  $$,
  clamp,
  ui,
  esc,
  pad,
  clock,
  keyOf,
  timeOf,
  trackName,
  discOf,
  ic,
  btn,
  ib,
  cover,
  eq,
  choice,
  onOff,
  toast,
  sheet,
  closeSheet,
  isSheet,
  download,
  sound,
  waveform,
  tickWave,
  unlock,
  renderMoment,
  customSong,
  handleError,
  audioContext,
} from './core.js'
import { discs, groups, resources } from './catalog.js'
import { generate, initialBeat, beatB, parts, pcmBuffer, waveFile } from './house.js'

const popSource =
  'https://www.edb.gov.hk/attachment/tc/curriculum-development/kla/arts-edu/resources/mus-curri/ssmus/ssmus_AoS4_pm.pdf'
export const reading = [
  ['史密森尼學會', 'https://americanhistory.si.edu/explore/projects/smithsonian-jazz/education/what-is-jazz'],
  [
    '美國國會圖書館',
    'https://www.loc.gov/collections/songs-of-america/articles-and-essays/musical-styles/popular-songs-of-the-day/rhythm-and-blues',
  ],
  ['教育局流行音樂教材', popSource + '#page=3'],
  ['美國國家非裔歷史文化博物館', 'https://nmaahc.si.edu/explore/stories/hip-hop-bronx'],
  ['教育局流行音樂教材', popSource],
  ['溫哥華蕭邦協會', 'https://chopinsociety.org/chopins-info/chopin-works'],
  [
    '拿索斯古典音樂教育',
    'https://www.naxosforeducation.com/pdf/NAXOS_Introduction_to_Classical_Music.pdf#page=8',
  ],
  ['香港中樂團', 'https://ww2.hkco.org/tc/Instrument-Rd/Chinese-Instruments/Plucked-String-Instruments.html'],
  ['香港中樂團', 'https://www.hkco.org/tc/Instrument-Rd/Chinese-Instruments/Bowed-String-Instruments.html'],
  ['布朗大學', 'https://library.brown.edu/create/fivecenturiesofchange/chapters/chapter-6/bossa-nov/'],
  ['聯合國教科文組織', 'https://ich.unesco.org/en/RL/reggae-music-of-jamaica-01398'],
  ['芝加哥旅遊局', 'https://www.choosechicago.com/blog/music/the-history-of-house-music-in-chicago/'],
]
let filter = 0,
  detail = null,
  picker = null,
  mixer = null,
  stamp = 0
const ids = () => groups[filter].ids
export function libraryView() {
  return `<section class="library"><div class="libraryHeading"><div><small class="eyebrow">12 張圖卡　/　24 段錄音</small><h1>唱片架</h1></div>
 <div class="actions">${btn('beat', '編排節拍', 'SlidersHorizontal')}${btn('nav:quiz', '聆聽挑戰', 'Headphones', 'btn accent')}</div></div>
 <div class="pills filter">${groups.map((g, i) => btn('filter:' + i, g.name, '', 'pill' + onOff(i === filter), choice(i === filter))).join('')}</div>
 <div class="collection">${ids()
   .map((i) => {
     let d = discs[i],
       live = sound.playing && sound.key === keyOf(i)
     return `<article class="album" style="--tone:${d.tone}"><button class="flip" data-act="aboutDisc:${i}" aria-label="翻閱圖卡　${d.name}">${cover(i)}
   <span class="number">${pad(i + 1)}</span><b>${d.name}</b><small>${d.en}</small></button>
   ${ib('sample:' + i, (live ? '暫停' : '試聽') + d.name, live ? 'Pause' : 'Play', 18, 'icon playRound' + onOff(live))}</article>`
   })
   .join('')}</div>
 <p class="footHint">圖卡分為曲風、樂種和樂器音色。每張卡備有兩段不同的模擬錄音。實際的作品可能兼有幾種風格。</p></section>`
}
export function libUpdate() {
  if (!isSheet() && ui.view === 'library')
    $$('.playRound').forEach((btn) => {
      let i = +btn.dataset.act.split(':')[1],
        on = sound.playing && sound.key === keyOf(i)
      btn.classList.toggle('on', on)
      btn.innerHTML = ic(on ? 'Pause' : 'Play', 18)
      btn.title = (on ? '暫停' : '試聽') + discs[i].name
      btn.setAttribute('aria-label', btn.title)
    })
}
function nowDetail(hold = false) {
  const { i, v } = detail,
    d = discs[i],
    k = keyOf(i, v),
    t = detail.at,
    ref = reading[i]
  sheet(
    d.name,
    `<div class="recordFace" style="--tone:${d.tone}"><div class="recordTop">
  <div class="recordImg">${cover(i)}</div>
  <div class="recordInfo"><small class="eyebrow">${pad(i + 1)}　${d.en}</small><h3>${d.song}</h3>
  <p>${ui.level === 0 ? d.simple : d.clue}</p><div class="pills">${[0, 1].map((n) => btn('take:' + n, n ? 'B 版' : 'A 版', '', 'pill' + onOff(n === v), choice(n === v))).join('')}</div></div></div>
 <div class="transport">${ib('audition', sound.playing ? '暫停' : '播放錄音', sound.playing ? 'Pause' : 'Play', 21, 'icon mainPlay')}<span class="digits" id="detailWaveClock">${clock(t)}</span>${waveform(k, t, { id: 'detailWave' })}<span class="digits faded">${clock(timeOf(k).duration)}</span></div>
 <button class="stampBox" data-act="cue">${ic('Ear', 20)}${renderMoment(d, v)}${ic('Play', 14)}</button>
 <div class="theory"><p>${d.detail}</p><p class="challenge">${d.caution}</p><details><summary>風格背景與參考資料</summary><p>${d.culture}</p><p>以 Suno 生成並經 Studio 匯出，供聆聽比較。核對實際樂器、演奏編制或歷史風格時，請參考真實錄音和樂譜。</p><a href="${ref[1]}" target="_blank" rel="noopener noreferrer">${ref[0]} ${ic('ArrowUpRight', 16)}</a></details></div>
 <div class="actions">${btn('cross', '比較' + discs[d.compare].name, 'Repeat2', 'textBtn')}${i === 11 ? btn('beat', '編排節拍', 'SlidersHorizontal', 'textBtn') : ''}${btn('takeScene', '放入場景', 'Film', 'btn accent')}</div><div class="pairLink">${btn('compareAudio:' + i + ':' + v, '盲聽兩個版本或對照課堂錄音', 'Headphones', 'textBtn')}</div></div>`,
    {
      cls: 'recordSheet',
      hold,
      exit: () => {
        sound.stop()
        detail = null
        libUpdate()
      },
    },
  )
}
async function playDetail(from = 0, limit = null) {
  const target = detail
  if (!target) return
  target.at = from
  let ok = await sound.play(keyOf(target.i, target.v), {
    at: from,
    limit: limit ? limit + from : Infinity,
    onEnd: () => {
      if (detail === target) {
        target.at = 0
        nowDetail(true)
      }
    },
  })
  if (ok && detail === target) nowDetail(true)
}
export function libraryTick() {
  comparisonTick()
  if (!isSheet() || !sound.playing) return
  if (detail && byId('detailWave')) {
    detail.at = sound.time
    tickWave('detailWave', sound.time)
  }
  if (mixer && byId('beats')) {
    const ix = Math.floor((sound.time * mixer.bpm) / 30) % 8
    if (mixer.ix !== ix) {
      mixer.ix = ix
      $$('.beatgrid [data-step]').forEach((e) => e.classList.toggle('now', +e.dataset.step === ix))
    }
  }
}
export function libInput(e) {
  compareInput(e)
  if (e.target.id === 'tempo') {
    mixer.bpm = +e.target.value
    updateTempo()
  }
  if (e.target.closest('#detailWave') && detail) {
    if (!detail.drag) {
      detail.drag = true
      detail.resume = sound.playing
      sound.stop()
    }
    detail.at = +e.target.value
    tickWave('detailWave', detail.at)
  }
}
export async function libChange(e) {
  if (e.target.id === 'referenceFile') return compareChange(e)
  if (e.target.closest('#detailWave') && detail) {
    detail.drag = false
    detail.at = +e.target.value
    if (detail.resume) await playDetail(detail.at)
  }
  if (e.target.id === 'tempo' && mixer && sound.playing) await previewBeat(true)
}
function drawPicker() {
  const keys = [...(ui.beat ? ['custom'] : []), ...discs.map((d) => keyOf(d.i, picker.v))]
  const k = picker.k
  const size = timeOf(k).duration
  sheet(
    '選擇配樂',
    `<div class="markHead"><h3>每首有兩種演繹</h3><div class="pills">${[0, 1].map((n) => btn('setSide:' + n, n ? 'B 版' : 'A 版', '', 'pill' + onOff(n === picker.v), choice(n === picker.v))).join('')}</div></div>
 <div class="recordPicker">${keys
   .map((x) => {
     let item = discOf(x)
     return `<button class="pickTrack${onOff(x === k)}" data-act="previewPick:${x}" ${choice(x === k)}>${cover(item.i)}<span><b>${x === 'custom' ? '我的節拍' : item.song}</b><small>${x === 'custom' ? '自行編排' : item.name}　${clock(timeOf(x).duration)}</small></span>${sound.playing && x === k ? eq() : ic('Play', 14)}</button>`
   })
   .join('')}</div>
 <div class="applyBar"><small>${esc(trackName(k))} · ${size.toFixed(1)} 秒</small>${btn('applyPick', '使用這段配樂', 'Check', 'btn accent')}</div>`,
    {
      cls: 'pickerSheet',
      exit: () => {
        picker = null
        sound.stop()
      },
    },
  )
}
// Retain the same touch and focus targets while a preview is being decoded.
// Replacing the dialog between pointerdown and click can lose a fast choice.
function syncPicker() {
  if (!picker) return
  const { v, k } = picker
  const press = (node, yes) => {
    node.classList.toggle('on', yes)
    node.setAttribute('aria-pressed', String(yes))
  }
  for (const el of $$('.pickerSheet [data-act^="setSide:"]'))
    press(el, el.dataset.act === 'setSide:' + v)
  for (const el of $$('.pickerSheet .pickTrack')) {
    const previous = el.dataset.act.slice('previewPick:'.length)
    const item = discOf(previous)
    const next = previous === 'custom' ? previous : keyOf(item.i, v)
    if (next !== previous) {
      el.dataset.act = 'previewPick:' + next
      $('small', el).textContent = item.name + '　' + clock(timeOf(next).duration)
    }
    press(el, next === k)
    const playing = sound.playing && sound.key === next
    if (el.lastElementChild.classList.contains('meter') !== playing)
      el.lastElementChild.outerHTML = playing ? eq() : ic('Play', 14)
  }
  $('.pickerSheet .applyBar small').textContent = trackName(k) + ' · ' + timeOf(k).duration.toFixed(1) + ' 秒'
}
export function pick(k, fn) {
  sound.stop()
  picker = { v: k.endsWith('-b') ? 1 : 0, k, fn }
  drawPicker()
}
async function tryPick(k) {
  if (k === picker.k && (sound.playing || sound.busy)) {
    sound.stop()
    syncPicker()
    return
  }
  picker.k = k
  const who = picker
  const started = sound.play(k, {
    onEnd: () => {
      if (picker === who) syncPicker()
    },
  })
  syncPicker()
  if ((await started) && picker === who) syncPicker()
}
function pattern() {
  return { rows: [...mixer.rows], bpm: mixer.bpm, v: mixer.v }
}
function updateTempo() {
  byId('bpm').textContent = mixer.bpm + ' BPM'
  byId('beatLength').textContent = ((16 * 240) / mixer.bpm).toFixed(1)
}
function updateBeat() {
  const el = byId('beats')
  if (!mixer || !el) return
  const listening = sound.playing && sound.key === 'beat-preview'
  for (const key of $$('.cell', el)) {
    const [, r, c] = key.dataset.act.split(':')
    const active = !!(mixer.rows[+r] & (1 << +c))
    if (active === key.classList.contains('on')) continue
    key.classList.toggle('on', active)
    key.setAttribute('aria-pressed', String(active))
    key.innerHTML = active ? '<i></i>' : ''
  }
  for (const key of $$('[data-act^="chords:"]', el)) {
    const active = key.dataset.act === 'chords:' + mixer.v
    key.classList.toggle('on', active)
    key.setAttribute('aria-pressed', String(active))
  }
  byId('tempo').value = mixer.bpm
  updateTempo()
  const control = $('[data-act="hearBeat"]', el)
  if (listening !== !!$('.i-Pause', control))
    control.innerHTML = ic(listening ? 'Pause' : 'Play') + (listening ? '暫停' : '試聽')
  for (const button of [control, ...$$('.actions button', el)]) button.disabled = !mixer.rows.some(Boolean)
  if (!listening) {
    mixer.ix = -1
    for (const marker of $$('.beatgrid .now', el)) marker.classList.remove('now')
  }
}
function drumDialog() {
  const notes = ['1', '＋', '2', '＋', '3', '＋', '4', '＋']
  const off = !mixer.rows.some(Boolean)
  sheet(
    '我的四拍循環',
    `<div id="beats"><p>每一橫行代表一個聲部。按方格增減聲音，試試移走第一拍的底鼓。每兩格合共一拍。</p>
 <div class="beatgrid"><div></div>${notes.map((t, i) => `<small data-step="${i}">${t}</small>`).join('')}
 ${parts
   .map(
     (name, r) =>
       `<div class="rowName">${name}</div>${notes
         .map((_, i) => {
           const on = !!(mixer.rows[r] & (1 << i))
           return btn(
             'cell:' + r + ':' + i,
             on ? '<i></i>' : '',
             '',
             'cell r' + r + onOff(on),
             choice(on) +
               ' data-step="' +
               i +
               '" aria-label="' +
               name +
               ' 第' +
               (Math.floor(i / 2) + 1) +
               '拍' +
               (i % 2 ? '後半' : '前半') +
               '"',
           )
         })
         .join('')}`,
   )
   .join('')}</div>
 <div class="tempo"><span class="digits" id="bpm">${mixer.bpm} BPM</span><input id="tempo" type="range" min="90" max="145" value="${mixer.bpm}" aria-label="速度，每分鐘拍數">
 ${btn('hearBeat', sound.playing ? '暫停' : '試聽', sound.playing ? 'Pause' : 'Play', 'btn accent', off ? 'disabled' : '')}</div>
 <div class="beatOptions"><b>和弦走向</b>${btn('chords:0', 'A', '', 'pill' + onOff(!mixer.v), choice(!mixer.v))}${btn('chords:1', 'B', '', 'pill' + onOff(mixer.v), choice(mixer.v))}${btn('resetBeat', '還原節拍', 'RotateCcw', 'textBtn')}</div>
 <div class="hint">試聽時循環播放 4 小節。匯出 16 小節，共 <span id="beatLength">${((16 * 240) / mixer.bpm).toFixed(1)}</span> 秒。</div>
 <div class="actions end">${btn('beatFile', '下載 WAV', 'Download', 'btn', off ? 'disabled' : '')}${btn('beatMV', '用我的節拍剪片', 'Clapperboard', 'btn accent', off ? 'disabled' : '')}</div></div>`,
    {
      cls: 'beatSheet',
      exit: () => {
        stamp++
        mixer = null
        sound.stop()
        libUpdate()
      },
    },
  )
  if (mixer) mixer.ix = -1
}
async function previewBeat(hold) {
  const id = ++stamp
  let frac = hold && sound.playing ? sound.time / (sound.limit || 1) : 0
  if (!mixer.rows.some(Boolean)) {
    sound.stop()
    updateBeat()
    return
  }
  await unlock()
  if (stamp !== id || !mixer) return
  const p = generate(pattern(), 4, 24000)
  // Include the entire four-chord cycle. Keep the playhead on the beat
  // even when the previous loop crossed its end during synthesis.
  if (hold && sound.playing) frac = sound.time / sound.limit
  const ok = await sound.play('beat-preview', {
    buffer: pcmBuffer(audioContext(), p),
    at: frac * p.seconds,
    loop: true,
  })
  if (ok && stamp === id && mixer) updateBeat()
}
export async function libAct(a, b, v, c) {
  if (await compareAct(a, b)) return true
  if (a === 'compareAudio') {
    closeSheet()
    await compareTwo(+b, +v)
  } else if (a === 'filter') {
    sound.stop()
    filter = +b
    c.render()
  } else if (a === 'sample') {
    let k = keyOf(+b)
    if (sound.playing && sound.key === k) sound.stop()
    else await sound.play(k, { onEnd: libUpdate })
    libUpdate()
  } else if (a === 'aboutDisc') {
    closeSheet()
    c.stop()
    detail = { i: +b, v: +v || 0, at: 0 }
    nowDetail()
  } else if (a === 'audition') {
    if (sound.playing) {
      detail.at = sound.time
      sound.stop()
      nowDetail(true)
    } else await playDetail(detail.at)
  } else if (a === 'take' || a === 'cross') {
    sound.stop()
    detail = a === 'take' ? { i: detail.i, v: +b, at: 0 } : { i: discs[detail.i].compare, v: detail.v, at: 0 }
    await playDetail(0)
  } else if (a === 'cue') await playDetail(discs[detail.i].cues[detail.v][0], 6)
  else if (a === 'takeScene') {
    let k = keyOf(detail.i, detail.v)
    closeSheet()
    await c.jumpScene(k)
  } else if (a === 'setSide') {
    const k = picker.k
    picker.v = +b
    let next = k === 'custom' ? k : keyOf(discOf(k).i, +b)
    if ((sound.playing || sound.busy) && k !== next) await tryPick(next)
    else {
      picker.k = next
      syncPicker()
    }
  } else if (a === 'previewPick') await tryPick(b)
  else if (a === 'applyPick') {
    const { k, fn } = picker
    closeSheet()
    await fn(k)
  } else if (a === 'beat') {
    closeSheet()
    c.stop()
    mixer = structuredClone(ui.beat || initialBeat())
    drumDialog()
  } else if (a === 'hearBeat') {
    if (sound.playing) {
      sound.stop()
      updateBeat()
    } else await previewBeat(false)
  } else if (a === 'cell' || a === 'chords' || a === 'resetBeat') {
    if (a === 'cell') mixer.rows[+b] ^= 1 << +v
    if (a === 'chords') mixer.v = +b
    if (a === 'resetBeat') mixer = initialBeat()
    let play = sound.playing
    updateBeat()
    if (play) await previewBeat(true)
  } else if (a === 'beatFile' || a === 'beatMV') {
    const p = pattern()
    sound.stop()
    if (a === 'beatFile') {
      const buf = waveFile(generate(p))
      download(new Blob([buf], { type: 'audio/wav' }), 'DD365-我的四拍循環.wav')
      updateBeat()
    } else {
      closeSheet()
      c.useBeat(p)
    }
  } else return false
  return true
}
