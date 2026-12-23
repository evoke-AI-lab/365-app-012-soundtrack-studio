// The same image sequence is shown twice. Music is the sole changing input.
// No expected mood is coded. Every answer belongs to the listener.
import { scenes, discs } from './catalog.js'
import {
  byId,
  $,
  ui,
  clamp,
  esc,
  btn,
  ib,
  ic,
  sheet,
  closeSheet,
  sound,
  trackName,
  keyOf,
  discOf,
  pad,
  clock,
  download,
  choice,
  onOff,
  cover,
  toast,
  shuffled,
  unlock,
  art,
} from './core.js'
import { stage, haltScene, resetScene, setSong } from './scene.js'
import { prime, drawFrame, canvas, thumb } from './picture.js'
import { stockStory, locate } from './timeline.js'
const feelings = ['期待', '不安', '輕鬆', '孤單', '興奮', '平靜', '感動', '其他']
let draft = null,
  counter = 0,
  activeClock = 0
const feeling = (q, n) =>
  q.answers[n] === 7 && q.other[n].trim() ? q.other[n].trim() : feelings[q.answers[n]]
const side = (n) => (n ? '乙' : '甲')
function stop() {
  sound.stop()
  counter++
  draft = null
}
function update() {
  if (!draft || draft.finished) return
  const n = draft.n,
    t = sound.playing ? sound.time : draft.pos[n]
  const canvas = byId('moodPreview')
  if (!canvas) return
  const stamp = ++counter
  drawFrame(canvas, draft.doc, t, { active: () => counter === stamp })
  byId('moodClock').textContent = clock(t) + ' / 00:08'
  byId('moodTime').style.width = clamp((100 * t) / 8, 0, 100) + '%'
  if (!draft.heard[n] && t >= 2.0) {
    draft.heard[n] = true
    byId('feelingField').disabled = false
    byId('feelTip').textContent = '選出最接近你此刻感受的一項。'
  }
}
export function moodTick() {
  if (!draft || !sound.playing || draft.finished || performance.now() - activeClock < 33) return
  activeClock = performance.now()
  update()
}
function step(hold = false) {
  const q = draft,
    n = q.n,
    chosen = q.answers[n]
  const title = '同一段影片，兩種心情'
  sheet(
    title,
    `<div class="moodTest">
  <div class="moodScreen"><canvas id="moodPreview" width="880" height="495"></canvas>
   <div class="filmVersion">配樂${side(n)}　／　${n + 1} · 2</div>
   <div class="moodPlayer">${ib('feelPlay', sound.playing ? '暫停' : '播放這一段', sound.playing ? 'Pause' : 'Play', 21, 'icon mainPlay')}
   <div class="timeTrack"><i id="moodTime"></i></div>
   <span id="moodClock" class="digits"></span>${ib('feelStart', '從頭重聽', 'RotateCcw', 18)}</div>
  </div>
  <div class="markHead"><h3>${n ? '音樂換了，感受有變化嗎？' : '你覺得故事中的人有甚麼感受？'}</h3>
   ${btn('feelMark', q.marks[n] == null ? '標記此刻' : clock(q.marks[n]), 'MapPin', 'textBtn')}</div>
  <small id="feelTip">${q.heard[n] ? '選出最接近你此刻感受的一項。' : '先觀看兩秒。兩次放映的畫面完全相同。'}</small>
  <fieldset id="feelingField" ${q.heard[n] ? '' : 'disabled'}><div class="feels">${feelings.map((f, i) => btn('feel:' + i, f, '', 'btn' + onOff(chosen === i), choice(chosen === i))).join('')}</div></fieldset>
  ${chosen === 7 ? `<input class="field" style="margin-top:10px" id="otherFeeling" maxlength="6" aria-label="其他感受" placeholder="寫下你的感受（選填，最多六字）" value="${esc(q.other[n])}">` : ''}
  <div class="actions end">${n ? btn('prevFeel', '再看甲段', 'ChevronLeft', 'textBtn') : ''}${btn('nextFeel', n ? '揭開兩首配樂' : '觀看乙段', 'ArrowRight', 'btn accent', chosen == null ? 'disabled' : '')}</div></div>`,
    { cls: 'moodDialog', hold, exit: stop },
  )
  update()
}
async function play(pos = 0) {
  const q = draft,
    n = q.n
  if (!q || q.finished) return
  let ok = await sound.play(q.keys[n], {
    at: pos,
    limit: 8,
    onEnd: () => {
      if (draft !== q || q.finished) return
      q.pos[n] = 8
      q.heard[n] = true
      const field = byId('otherFeeling')
      if (field && document.activeElement === field) {
        update()
        const btn = $('[data-act="feelPlay"]')
        if (btn) {
          btn.innerHTML = ic('Play', 21)
          btn.title = '播放這一段'
          btn.setAttribute('aria-label', btn.title)
        }
      } else step(true)
    },
  })
  if (ok && draft === q && !q.finished) step(true)
}
function line(q, n) {
  return (
    side(n) +
    '　' +
    trackName(q.keys[n]) +
    '　' +
    feeling(q, n) +
    (q.marks[n] != null ? '　' + clock(q.marks[n]) : '')
  )
}
function reveal(hold = false) {
  const q = draft
  q.finished = true
  const same = feeling(q, 0) === feeling(q, 1)
  sheet(
    '揭開兩首配樂',
    `<p>${same ? '兩段音樂帶給你相似的感受。它們用了相同的手法嗎？' : '鏡頭和剪接都沒有改動。哪一個聲音改變了你的感受？'}</p>
 <div class="pairReveal">${q.keys
   .map((k, n) => {
     const d = discOf(k)
     return `<div><button class="pairSong" data-act="feelAgain:${n}">${cover(d.i)}<span><small>${side(n)}　${esc(trackName(k))}</small><b>${esc(feeling(q, n))}</b></span>${ic(sound.playing && sound.key === k ? 'Pause' : 'Play', 17)}</button>
 <p>${k === 'custom' ? '比較你安排的底鼓、低音和旋律。' : ui.level === 0 ? d.simple : d.clue}</p>
 <div>${btn('feelUse:' + n, '用這段剪片', 'Clapperboard', 'textBtn')}</div></div>`
   })
   .join('')}</div>
 <label class="promptLine">我聽到甚麼？這個聲音令我想到甚麼？<textarea id="feelNote" rows="2" maxlength="90" placeholder="可以比較兩段的節奏、音色或強弱。"></textarea></label>
 <div class="actions end">${btn('againFeel', '再看兩段', 'Repeat2', 'textBtn')}${btn('feelPoster', '下載心情卡', 'Download', 'btn accent')}</div>`,
    { cls: 'moodDialog', hold, exit: stop },
  )
  byId('feelNote').value = q.note
}
async function poster() {
  const q = draft
  const el = canvas(1200, 1460),
    ctx = el.getContext('2d')
  const put = (text, x, y, size, color = '#fff8ef', weight = 600) => {
    ctx.font = weight + ' ' + size + 'px -apple-system,"PingFang HK","Microsoft JhengHei",sans-serif'
    ctx.fillStyle = color
    ctx.fillText(text, x, y, 1090)
  }
  async function img(source, x, y, w, h) {
    const tile = new Image()
    tile.src = source
    await tile.decode()
    ctx.save()
    ctx.beginPath()
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, 22)
    else ctx.rect(x, y, w, h)
    ctx.clip()
    const scale = Math.max(w / tile.naturalWidth, h / tile.naturalHeight)
    const tw = tile.naturalWidth * scale,
      th = tile.naturalHeight * scale
    ctx.drawImage(tile, x + (w - tw) / 2, y + (h - th) / 2, tw, th)
    ctx.restore()
  }
  ctx.fillStyle = '#12131a'
  ctx.fillRect(0, 0, 1200, 1460)
  put('DD365    /    012      聲畫實驗室', 60, 79, 28, '#ffbe79')
  put('同一段影片，兩種心情', 60, 169, 61)
  put(scenes[stage.i].place, 977, 79, 29)
  await img(art('scene', stage.i), 60, 218, 1080, 510)
  for (let n of [0, 1]) {
    let k = q.keys[n],
      d = discOf(k),
      x = 60 + 548 * n
    await img(art('disc', d.i), x, 780, 166, 166)
    put(
      side(n) + '   /   ' + (q.marks[n] != null ? clock(q.marks[n]) : '未標記'),
      x + 194,
      816,
      24,
      '#ffbf80',
    )
    put(feeling(q, n), x + 194, 881, feeling(q, n).length > 4 ? 42 : 51)
    put(trackName(k), x + 194, 930, 28, '#dcdee7', 450)
    put(d.name, x, 1008, 31, '#c8cbd8')
  }
  put('我聽到的分別', 60, 1111, 31, '#ffbf80')
  const rows = []
  let line = ''
  ctx.font = '450 36px -apple-system,"PingFang HK",sans-serif'
  for (let c of q.note.replace(/\s+/g, ' ').trim() || '把兩首音樂互換，我還會想起同一個故事嗎？') {
    if (ctx.measureText(line + c).width > 1075 || c === '\n') {
      rows.push(line)
      line = ''
    }
    if (c !== '\n') line += c
  }
  rows.push(line)
  for (let [i, x] of rows.slice(0, 4).entries()) put(x, 60, 1173 + i * 52, 36, '#fff8ef', 450)
  put('聲音與感受　 ·　 兩段錄音可以有不同解讀', 60, 1390, 24, '#a7aabd', 400)
  const blob = await new Promise((yes) => el.toBlob(yes, 'image/png'))
  if (blob) download(blob, 'DD365-心情卡-' + scenes[stage.i].place + '.png')
}
export function moodInput(e) {
  if (e.target.id === 'otherFeeling' && draft) draft.other[draft.n] = e.target.value
  if (e.target.id === 'feelNote' && draft) {
    draft.note = e.target.value
    if (draft.log != null) ui.notes[draft.log] = draft.keyNote + '\n' + draft.note
  }
}
export async function moodAction(a, b, c) {
  if (a === 'mood') {
    haltScene()
    const i = stage.i,
      d = discOf(stage.key),
      other = stage.trio.find((id) => id !== d.i)
    const doc = stockStory(i)
    // Both passes use the very same picture clock, also for animated energy.
    doc.shots[0].dur = 3
    doc.shots[1].dur = 2.5
    doc.shots[2].dur = 2.5
    const keys = shuffled([stage.key, keyOf(other)])
    const hold = {
      doc,
      keys,
      n: 0,
      pos: [0, 0],
      marks: [null, null],
      answers: [null, null],
      heard: [false, false],
      other: ['', ''],
      note: '',
    }
    draft = hold
    await Promise.all([unlock(), prime(doc)])
    if (draft !== hold) return true
    step()
    await play()
    return true
  }
  let q = draft
  if (!q) return false
  if (a === 'feelPlay') {
    if (sound.playing) {
      q.pos[q.n] = sound.time
      sound.stop()
      step(true)
    } else await play(q.pos[q.n])
  } else if (a === 'feelStart') await play()
  else if (a === 'feelMark') {
    if (!sound.playing) {
      toast('播放時按下標記，記住改變感受的一刻。')
      return true
    }
    q.marks[q.n] = sound.time
    step(true)
  } else if (a === 'feel' && q.heard[q.n]) {
    q.answers[q.n] = +b
    step(true)
  } else if (a === 'prevFeel' || a === 'againFeel') {
    sound.stop()
    q.finished = false
    q.n = 0
    q.pos = [0, 0]
    step()
    await play()
  } else if (a === 'nextFeel' && q.answers[q.n] != null) {
    sound.stop()
    if (q.n === 1) {
      q.keyNote = '同片異樂　' + scenes[stage.i].place + '\n' + line(q, 0) + '\n' + line(q, 1)
      if (q.log == null) q.log = ui.notes.length
      ui.notes[q.log] = q.keyNote + '\n' + q.note
      reveal()
    } else {
      q.n = 1
      step()
      await play()
    }
  } else if (a === 'feelAgain') {
    const k = q.keys[+b]
    if (sound.playing && sound.key === k) {
      sound.stop()
      reveal(true)
    } else {
      await sound.play(k, {
        base: Math.max(0, (q.marks[+b] || 0) - 1.1),
        limit: 8,
        onEnd: () => {
          if (q === draft) reveal(true)
        },
      })
      if (q === draft) reveal(true)
    }
  } else if (a === 'feelUse') {
    const k = q.keys[+b]
    closeSheet()
    await setSong(k, { autoplay: false })
    c.toEditor(stage.i, k, q.doc)
  } else if (a === 'feelPoster') await poster()
  else return false
  return true
}
