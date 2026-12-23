import { pitchRoom, waveStrip } from './labs/pitch-room.js'
import { spot } from './engines/beat.js'
import { $, btn, sheet, coords, press, ico } from './ui.js'
import { staff, closestAt } from './engines/staff.js'
import { SR, earTargets, synth, tone, sol, review, contour } from './engines/intonation.js'
import { hear, halt } from './engines/recorder.js'

// A listening round exists only while the sheet is open. No access to the
// learner's audio or pitch report is necessary, including for custom phrases.
export function listenFirst(score, song, solfege) {
  const deck = (name, title, letter) =>
    `<button data-act="eq${name}" class="deck" aria-label="${title}"><span class="deckShape">${ico('Play')}${ico('Square')}</span><span><b>${letter}</b> ${title}</span><canvas class="waveSample" aria-hidden="true"></canvas><i class="deckHead"></i></button>`
  const d = sheet(
    '重聽那一拍　·　' + song.name,
    `<div id="ear">
      <div class="earStudio">
      <div class="earMeta"><span>DD365　012　/　音樂</span><span>${song.id}　·　${score.beats}/4　·　${score.bpm} BPM</span></div>
      <canvas id="blindScore" tabindex="0" aria-label="樂譜。按音符或用左右鍵選拍，按空白鍵比較聲音。"></canvas>
      <div class="decks">${deck('Exact', '示範', 'A')}${deck('Test', '合成試唱', 'B')}</div>
      </div>
      <div class="earConsole">
      <div class="earTop"><h3>哪兩個音不準確？</h3><p>先聽 A 和 B，再按音符逐一比較。選出一個偏低和一個偏高的音。</p></div>
      <div class="earNav">${btn('eqBack', '上一個音', 'ChevronLeft', 'square')}<button data-act="eqOne" aria-label="先聽示範再聽試唱"><b id="earAt"></b>${ico('Volume2')}</button>${btn('eqNext', '下一個音', 'ChevronRight', 'square')}</div>
      <div class="earGuess">
       ${btn('eqLow', '偏低', 'ArrowDown') + btn('eqHigh', '偏高', 'ArrowUp')}
      </div>
      <div class="earReply" role="status"><b id="earStatus"></b><span id="earReport"></span></div>
      <div class="earContinue">${btn('eqTune', '親手調校兩個音', 'SlidersVertical', 'primary', 'hidden') + btn('eqReveal', '揭曉', '', 'primary')}</div>
      </div>
     </div>`,
    '',
    'earSheet',
  )
  const canvas = $('#blindScore', d),
    k = (id) => $('[data-act=eq' + id + ']', d),
    out = $('#earStatus', d),
    info = $('#earReport', d)
  const label = (i) => {
    const n = score.notes[i]
    return spot(n)
  }
  const show = (i) => (i === -1 ? '未選' : label(i))
  let goals,
    raw,
    picks,
    revealed,
    view,
    playing = '',
    last = -1,
    round = 0,
    mixed = null,
    boot = 0
  function reset() {
    halt()
    boot++
    playing = ''
    for (const id of ['Test', 'Exact']) k(id).style.setProperty('--played', '0%')
    round++
    goals = earTargets(score, goals)
    picks = [-1, -1]
    revealed = false
    raw = synth(score, true, goals)
    mixed = null
    waveStrip($('.waveSample', k('Exact')), synth(score), '#95efe0')
    waveStrip($('.waveSample', k('Test')), raw, '#ffda96')
    view = { score, solfege, source: 'demo', offset: 0, which: score.notes.findIndex((n) => n.degree) }
    render()
  }
  function render() {
    const i = view.which,
      n = score.notes[i]
    $('#earAt', d).textContent = label(i) + '　' + sol[n.degree]
    k('Back').disabled = i === 0
    k('Next').disabled = i === score.notes.length - 1
    for (const [j, id] of ['Low', 'High'].entries()) {
      k(id).hidden = revealed
      k(id).disabled = !n.degree
      press(k(id), picks[j] === i)
    }
    k('One').disabled = !n.degree
    k('Tune').hidden = !revealed
    d.classList.toggle('answered', revealed)
    $('.earTop h3', d).textContent = revealed ? '重聽橙色的音' : '哪兩個音不準確？'
    $('.earTop p', d).textContent = revealed
      ? '按橙色音符比較示範和試唱，再親手調整兩個音，重聽完整樂句。'
      : '先聽 A 和 B，再按音符逐一比較。選出一個偏低和一個偏高的音。'
    k('Reveal').setAttribute('aria-label', revealed ? '換兩個音' : '揭曉')
    k('Reveal').disabled = !revealed && picks.includes(-1)
    $('span', k('Reveal')).textContent = revealed ? '換兩個音' : '揭曉'
    for (const id of ['Exact', 'Test']) press(k(id), playing === id)
    out.textContent =
      playing === 'Exact'
        ? '播放示範'
        : playing === 'Test'
          ? '播放試唱'
          : playing === 'One'
            ? '示範 → 試唱'
            : revealed
              ? '聽中 ' + goals.filter((v, i) => picks[i] === v).length + ' / 2'
              : '第 ' + round + ' 回'
    info.textContent = revealed
      ? '偏低 ' + label(goals[0]) + '　偏高 ' + label(goals[1]) + '。按橙色音符重聽。'
      : '↓ ' + show(picks[0]) + '　　↑ ' + show(picks[1])
    view.picks = revealed ? null : picks
    staff(canvas, revealed && !playing ? { ...view, which: -1 } : view)
  }
  function silence() {
    halt()
    boot++
    playing = ''
    for (const id of ['Test', 'Exact']) k(id).style.setProperty('--played', '0%')
    render()
  }
  async function listen(id) {
    const toggle = playing === id && id !== 'One'
    silence()
    if (toggle) return
    const n = score.notes[view.which]
    if (id === 'One' && !n.midi) {
      out.textContent = '這一拍是休止符'
      return
    }
    const run = boot
    const parts =
      id === 'One'
        ? [
            { buf: tone(n), start: n.at },
            { buf: raw.subarray(Math.round(n.at * SR), Math.round((n.at + n.duration) * SR)), start: n.at },
          ]
        : [{ buf: id === 'Exact' ? synth(score) : raw, start: 0 }]
    playing = id
    last = -1
    render()
    try {
      await hear(
        parts,
        (part, t) => {
          if (run !== boot || !d.open) return
          if (id !== 'One') k(id).style.setProperty('--played', (100 * t) / score.length + '%')
          if (t + part.start < last || t + part.start - last > 1 / 30) {
            last = t + part.start
            staff(canvas, view, last)
          }
        },
        () => {
          if (run === boot) silence()
        },
      )
    } catch {
      silence()
      out.textContent = '未能播放，請開啟聲音後重試。'
    }
  }
  function select(i) {
    view.which = Math.max(0, Math.min(score.notes.length - 1, i))
    listen('One')
  }
  function mark(j) {
    silence()
    const i = view.which
    if (revealed || !score.notes[i].degree) return
    if (picks[1 - j] === i) picks[1 - j] = -1
    picks[j] = picks[j] === i ? -1 : i
    render()
  }
  k('Tune').onclick = () => {
    if (!revealed) return
    silence()
    pitchRoom(
      score,
      song,
      goals,
      (x) => {
        mixed = x
        render()
      },
      mixed,
    )
  }
  k('One').onclick = () => listen('One')
  k('Exact').onclick = () => listen('Exact')
  k('Test').onclick = () => listen('Test')
  k('Next').onclick = () => select(view.which + 1)
  k('Back').onclick = () => select(view.which - 1)
  k('Low').onclick = () => mark(0)
  k('High').onclick = () => mark(1)
  k('Reveal').onclick = () => {
    if (revealed) {
      reset()
      return
    }
    if (picks.includes(-1)) return
    silence()
    revealed = true
    view.which = goals[0]
    view.frames = contour(raw)
    view.report = review(score, view.frames)
    // The selected note highlight should not hide either correct answer.
    render()
  }
  canvas.onclick = (e) => select(closestAt(score, ...coords(e, canvas, 1040, 630)))
  canvas.onkeydown = (e) => {
    if (!['ArrowLeft', 'ArrowRight', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) return
    e.preventDefault()
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') mark(Number(e.key === 'ArrowUp'))
    else select(view.which + (e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0))
  }
  document.addEventListener('visibilitychange', hide)
  function hide() {
    if (document.hidden) silence()
  }
  d.addEventListener(
    'close',
    () => {
      boot++
      halt()
      document.removeEventListener('visibilitychange', hide)
    },
    { once: true },
  )
  reset()
}
