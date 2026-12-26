// An optional controlled comparison. Never save, transmit, name or export
// the user's reference recording. The log contains only timecodes and observations.
import { discs } from './catalog.js'
import {
  ui,
  $,
  byId,
  esc,
  btn,
  ib,
  ic,
  clock,
  keyOf,
  trackName,
  cover,
  sheet,
  closeSheet,
  sound,
  decoded,
  audioContext,
  unlock,
  shuffled,
  downText,
  toast,
} from './core.js'
let study = null
const sides = ['甲', '乙']
const formOpts = (hold) => ({
  cls: 'compareDialog',
  hold,
  exit: () => {
    sound.stop()
    study = null
  },
})
const title = (q, id) => (id === 1 && q.local ? '課堂自選錄音' : trackName(q.keys[id]))
const atSecond = (t) => clock(t) + '.' + Math.round((t - Math.floor(t)) * 10)
const sourcePos = (q, i) =>
  title(q, i) + '　' + atSecond(q.starts[i]) + ' 至 ' + atSecond(Math.round((q.starts[i] + q.span) * 10) / 10)
function reset(q) {
  q.starts = [0, 0]
  q.phase = 'prepare'
  q.span = Math.min(10, ...q.buffers.map((b) => Math.floor(b.duration * 10) / 10))
  q.observations = ['', '']
  q.heard = [false, false]
  q.receipt = null
}
export async function compareTwo(i, v) {
  const q = { i, v, keys: [keyOf(i, v), keyOf(i, 1 - v)] }
  study = q
  sheet('對照兩段錄音', '<p>正在準備兩段錄音。</p>', formOpts(false))
  try {
    const [, a, b] = await Promise.all([unlock(), decoded(q.keys[0]), decoded(q.keys[1])])
    if (q !== study) return
    q.second = b
    q.buffers = [a, b]
    reset(q)
    prepare()
  } catch {
    if (q === study) {
      closeSheet()
      toast('未能讀取樂段，請再試一次。')
    }
  }
}
function prepare(hold = false) {
  const q = study,
    d = discs[q.i]
  sheet(
    '對照兩段錄音',
    `<div class="compareSource"><div class="clueReveal">${cover(q.i)}<div><small>${d.en}</small><h3>${d.name}</h3></div></div>
 <p>選好兩段的起點，再隱藏來源。學生只聽聲音，先說出一項相同之處，再找一項分別。</p>
 <div class="compareTracks">${q.buffers
   .map(
     (b, i) => `<div class="compareTrim">
   ${ib('listenTest:' + i, sound.playing && sound.key === 'test' + i ? '停止試聽' : '試聽' + title(q, i), sound.playing && sound.key === 'test' + i ? 'Pause' : 'Play', 17, 'icon')}
   <label>${title(q, i)}<input type="range" step=".1" id="compareAt${i}" aria-label="${title(q, i)}起點" max="${Math.max(0, Math.floor((b.duration - q.span) * 10) / 10)}" min="0" value="${q.starts[i]}"></label>
   <output id="compareClock${i}">${q.starts[i].toFixed(1)} 秒</output></div>`,
   )
   .join('')}</div>
 <div class="actions">${btn('selectReference', q.local ? '更換課堂錄音' : '以課堂錄音取代第二段', 'FolderOpen', 'textBtn')}${q.local ? btn('removeReference', '移除自選錄音', 'X', 'textBtn') : ''}</div>
 <input type="file" id="referenceFile" hidden accept="audio/mpeg,audio/wav,audio/mp4,audio/x-m4a,audio/ogg,.mp3,.wav,.m4a,.ogg">
 <small class="hint" role="status" id="compareHint">只選用獲准使用的錄音，最長 6 分鐘，最大 24 MB。關閉後便會移除自選錄音。請先調低音量試聽。</small>
 </div><div class="actions end">${btn('aboutDisc:' + q.i + ':' + q.v, '返回圖卡', 'ChevronLeft', 'textBtn')}${btn('compareBlind', '開始盲聽　每段 ' + q.span + ' 秒', 'EyeOff', 'btn accent')}</div>`,
    formOpts(hold),
  )
}
function timed(q, i) {
  return q.order[i]
}
function entry(q) {
  return [
    '雙段聆聽　' + discs[q.i].name,
    ...q.order.map((n, i) => sides[i] + '　' + sourcePos(q, n)),
    '相同之處　' + (q.observations[0].trim() || '＿＿＿＿'),
    '不同之處　' + (q.observations[1].trim() || '＿＿＿＿'),
    '哪一項證據仍需查考樂譜或演奏資料？',
  ].join('\n')
}
function blind(hold = false) {
  const q = study,
    shown = q.phase === 'shown'
  const ready = q.heard.every(Boolean)
  sheet(
    shown ? '比較聲音與來源' : '只聽聲音，你發現了甚麼？',
    `<div class="compareBlind">
 <div class="twoPlayers">${sides
   .map((s, i) => {
     const id = timed(q, i),
       playing = sound.playing && sound.key === 'test' + id
     return `<button data-act="listenSide:${i}" class="pairPlayer${playing ? ' on' : ''}">${ic(playing ? 'Pause' : 'Play', 24)}
     <b>錄音${s}</b><small>${shown ? sourcePos(q, id) : q.heard[i] ? '再聽一次' : q.span + ' 秒'}</small>
     <div class="timeTrack"><i id="pairTime${id}"></i></div></button>`
   })
   .join('')}</div>
 <p>${shown ? discs[q.i].caution : '先比較音色，再聽節奏、旋律或不同聲部。請指出哪一刻最清楚。'}</p>
 <label class="promptLine">我聽到的相同之處<input class="field" id="sameSound" maxlength="94" placeholder="可口述，或寫下觀察。" value="${esc(q.observations[0])}"></label>
 <label class="promptLine">我聽到的不同之處<input class="field" id="otherSound" maxlength="94" placeholder="在第幾秒？哪一個聲音？" value="${esc(q.observations[1])}"></label>
 ${shown ? `<small class="hint">${q.local ? '課堂自選錄音的來源和演奏者由教師補充。另一段是生成示例。' : '兩段均由 Suno 生成。'}錄音方法和音量都可能影響判斷。還需要甚麼證據才能確認你的推論？</small>` : ''}
 <div class="actions end">${btn('compareReset', '更改選段', 'ChevronLeft', 'textBtn')}${shown ? btn('compareLog', '下載比較紀錄', 'Download', 'btn accent') : btn('compareReveal', '揭曉來源', 'Eye', 'btn accent', ready ? '' : 'disabled')}</div>
 </div>`,
    formOpts(hold),
  )
}
export function comparisonTick() {
  const q = study
  if (!q || !sound.playing || q.phase === 'prepare') return
  const id = Number(sound.key.slice(4)),
    bar = byId('pairTime' + id)
  if (!bar) return
  bar.style.width = (100 * sound.time) / q.span + '%'
  if (sound.time >= Math.min(2, q.span * 0.6)) heard(q, id)
}
function heard(q, id) {
  const i = q.order.indexOf(id)
  if (i < 0 || q.heard[i]) return
  q.heard[i] = true
  const reveal = $('[data-act="compareReveal"]')
  if (reveal && q.heard.every(Boolean)) reveal.disabled = false
}
async function play(q, id) {
  const draw = () => (q.phase === 'prepare' ? prepare(true) : blind(true))
  if (sound.playing && sound.key === 'test' + id) {
    sound.stop()
    draw()
    return
  }
  const ok = await sound.play('test' + id, {
    buffer: q.buffers[id],
    base: q.starts[id],
    limit: q.span,
    onEnd: () => {
      if (study !== q) return
      if (q.phase !== 'prepare') heard(q, id)
      // Keep typing (including composition) uninterrupted at the end of a clip.
      const button = $('[data-act="listenSide:' + q.order?.indexOf(id) + '"]')
      if (button && q.phase !== 'prepare') {
        button.querySelector('svg').outerHTML = ic('Play', 24)
        button.classList.remove('on')
        byId('pairTime' + id).style.width = '100%'
        if (q.phase === 'blind') button.querySelector('small').textContent = '再聽一次'
      } else draw()
    },
  })
  if (ok && q === study) draw()
}
export function compareInput(e) {
  const q = study
  if (!q) return
  const t = e.target
  if (t.id === 'sameSound' || t.id === 'otherSound') {
    q.observations[t.id === 'sameSound' ? 0 : 1] = t.value
    if (q.receipt != null) ui.notes[q.receipt] = entry(q)
  }
  if (/^compareAt[01]$/.test(t.id)) {
    const i = +t.id.slice(-1)
    if (sound.playing) {
      sound.stop()
      for (let icon of document.querySelectorAll('.compareTrim button')) {
        icon.innerHTML = ic('Play', 17)
        icon.setAttribute('aria-label', '試聽選段')
        icon.title = '試聽選段'
      }
    }
    q.starts[i] = +t.value
    byId('compareClock' + i).textContent = q.starts[i].toFixed(1) + ' 秒'
  }
}
function inspectFile(file) {
  const audio = document.createElement('audio'),
    url = URL.createObjectURL(file)
  return new Promise((resolve, reject) => {
    const finish = (ok) => {
      clearTimeout(timer)
      audio.onloadedmetadata = audio.onerror = null
      audio.removeAttribute('src')
      audio.load()
      URL.revokeObjectURL(url)
      if (ok === true) resolve()
      else reject(Error('請選擇長度為 3 秒至 6 分鐘的 MP3、WAV 或裝置可播放的錄音。'))
    }
    const timer = setTimeout(() => finish(false), 12000)
    audio.preload = 'metadata'
    audio.onerror = () => finish(false)
    audio.onloadedmetadata = () =>
      finish(Number.isFinite(audio.duration) && audio.duration >= 3 && audio.duration <= 360.1)
    audio.src = url
  })
}
export async function compareChange(e) {
  if (e.target.id !== 'referenceFile' || !study) return
  const q = study,
    f = e.target.files[0]
  e.target.value = ''
  if (!f) return
  sound.stop()
  sheet('讀取課堂錄音', '<p>只在這部裝置處理。關閉即可取消。</p>', formOpts(false))
  try {
    if (!f.size || f.size > 24 * 1024 * 1024) throw Error('請選用最大 24 MB 的音訊檔案。')
    if (!f.type.startsWith('audio/') && !/\.(mp3|m4a|wav|ogg)$/i.test(f.name))
      throw Error('請選擇 MP3、WAV 或裝置可播放的錄音。')
    await inspectFile(f)
    if (study !== q) return
    const data = await audioContext().decodeAudioData(await f.arrayBuffer())
    if (q !== study) return
    if (data.duration < 3 || data.duration > 360.1) throw Error('錄音長度須為 3 秒至 6 分鐘。')
    q.buffers[1] = data
    q.local = true
    reset(q)
    prepare()
  } catch (error) {
    if (q !== study) return
    prepare()
    byId('compareHint').textContent = /[\u4e00-\u9fff]/.test(error.message)
      ? error.message
      : '未能讀取自選錄音，請改用 MP3 或 WAV。'
  }
}
export async function compareAct(a, b) {
  const q = study
  if (!q) return false
  if (a === 'listenTest') await play(q, +b)
  else if (a === 'listenSide') await play(q, timed(q, +b))
  else if (a === 'compareBlind') {
    sound.stop()
    q.order = shuffled([0, 1])
    q.heard = [false, false]
    q.observations = ['', '']
    q.receipt = null
    q.phase = 'blind'
    blind()
  } else if (a === 'compareReset') {
    sound.stop()
    q.phase = 'prepare'
    prepare()
  } else if (a === 'compareReveal' && q.heard.every(Boolean)) {
    sound.stop()
    q.phase = 'shown'
    q.receipt = ui.notes.push(entry(q)) - 1
    blind()
  } else if (a === 'compareLog') downText(entry(q), 'DD365-雙段聆聽.txt')
  else if (a === 'selectReference') {
    sound.stop()
    byId('referenceFile').click()
  } else if (a === 'removeReference') {
    sound.stop()
    q.local = false
    q.buffers[1] = q.second
    reset(q)
    prepare()
  } else return false
  return true
}
