import { groups, levels, discs } from './catalog.js'
import { round, result, marks } from './round.js'
import {
  sheet,
  closeSheet,
  sound,
  keyOf,
  byId,
  $,
  $$,
  ic,
  ib,
  btn,
  eq,
  ui,
  pad,
  clock,
  cover,
  choice,
  onOff,
  toast,
  downText,
  esc,
  renderMoment,
  isSheet,
} from './core.js'
const quiz = {
  custom: [],
  draft: [],
  group: 0,
  questions: [],
  phase: 'start',
  idx: 0,
  heard: false,
  offset: 0,
  serial: 0,
  level: -1,
}
const selected = () => quiz.questions[quiz.idx]
const total = () => quiz.questions.length
const label = (g) => ['混合挑戰', '流行四式', '中西器樂', '世界節拍', '自選圖卡'][g]
const sampleSeconds = 10
export function resetQuiz(group = ui.level === 3 ? 1 : 0) {
  if (quiz.level !== ui.level)
    quiz.custom = [
      [2, 5],
      [7, 8],
      [0, 9, 10, 11],
      [1, 2, 3, 4],
    ][ui.level]
  Object.assign(quiz, {
    group,
    phase: 'start',
    idx: 0,
    questions: [],
    level: ui.level,
    heard: false,
    offset: 0,
  })
  quiz.serial++
}
function prepare(c, group = quiz.group, again = null) {
  sound.stop()
  const qs = round(group, ui.level, again, Math.random, quiz.custom)
  quiz.phase = 'style'
  quiz.level = ui.level
  quiz.group = group
  quiz.idx = 0
  quiz.questions = qs
  quiz.heard = false
  quiz.offset = 0
  quiz.serial++
  c.render()
  return listen()
}
function intro() {
  return `<section class="startGame">
 <div class="gameHero"><div><small class="eyebrow">${ic('Headphones')} 聆聽挑戰　/　${levels[ui.level]}</small>
 <h1>十秒，聽出哪張唱片？</h1>
 <p>${['聽一小段音樂，選一幅圖，再找出你聽到的聲音。', '聽音樂選圖卡，再找出一個支持答案的聲音。', '先辨別曲風或音色，再選出最貼近的一句描述。', '先盲聽辨別風格，再選聽覺證據。揭曉後，比較同類作品的另一段錄音。'][ui.level]}</p>
 <div class="actions">${btn('begin', '開始挑戰', 'Play', 'btn accent big')}${btn('nav:library', '先聽唱片', 'Disc3', 'btn ghost')}</div>
 </div><div class="fan" aria-hidden="true">${(quiz.group === 4 ? quiz.custom.slice(0, 4) : quiz.group === 0 ? [6, 11, 0, 2] : groups[quiz.group].ids).map((id, k) => `<div style="--angle:${[-20, -8, 7, 21][k]}deg;--x:${[0, 20, 40, 58][k]}%"><span>${cover(id)}<b>${pad(id + 1)}　${discs[id].en}</b></span></div>`).join('')}</div></div>
 <div class="deckTitle"><h2>選擇題組</h2>${btn('customPack', quiz.group === 4 ? '自選圖卡　' + quiz.custom.length + ' 張' : '自選圖卡', 'SlidersHorizontal', 'textBtn' + onOff(quiz.group === 4))}</div>
 <div class="packs">${groups
   .map(
     (
       g,
       i,
     ) => `<button class="pack${onOff(i === quiz.group)}" data-act="pack:${i}" ${choice(i === quiz.group)}><div class="packArt">${(i ? g.ids : [0, 5, 8, 2]).map((id) => cover(id)).join('')}</div>
 <div><strong>${label(i)}</strong><span>${i || ui.level === 0 ? 4 : 6} 題　·　${[2, 3, 4, 4][ui.level]} 選 1</span></div>${ic(quiz.group === i ? 'CircleCheck' : 'Circle', 20)}</button>`,
   )
   .join('')}</div>
 <p class="footHint">${quiz.group === 4 ? '這一輪只使用 ' + quiz.custom.map((i) => pad(i + 1)).join('、') + ' 號圖卡。' : ui.level === 3 ? '「流行四式」對應高中課程列明的四種流行風格。其餘題組包括延伸聆聽活動。' : '答錯的卡可以再挑戰。第二次會播放同類型的另一段音樂。'}</p></section>`
}
function deckChoice(hold = false) {
  const ids = quiz.draft
  sheet(
    '自選圖卡',
    `<p>選擇 2 至 6 張圖卡。每張出題一次，答案和線索只來自這一組。卡號與可剪圖卡相同。</p>
 <div class="selectDiscs">${discs
   .map((d) => {
     const active = ids.includes(d.i)
     return `<button data-act="cardInDeck:${d.i}" class="miniDisc${onOff(active)}" ${choice(active)} ${ids.length === 6 && !active ? 'disabled' : ''}>${cover(d.i)}<span><small>${pad(d.i + 1)}</small>${d.name}</span>${ic(active ? 'CircleCheck' : 'Circle', 16)}</button>`
   })
   .join(
     '',
   )}</div><div class="actions end">${btn('clearDeck', '清除選擇', 'RotateCcw', 'textBtn')}${btn('playDeck', '開始挑戰　' + ids.length + ' 題', 'Play', 'btn accent', ids.length < 2 ? 'disabled' : '')}</div>`,
    { cls: 'deckChoices', hold },
  )
}
const clueOf = (d) => (ui.level === 0 ? d.simple : d.clue)
function questionHead() {
  const q = selected(),
    sum = quiz.questions.slice(0, quiz.idx)
  return `<div class="roundHead"><div><button class="textBtn" data-act="endRound">${ic('ChevronLeft')} 題組</button><span class="eyebrow">${label(quiz.group)}</span></div>
 <div class="dots">${quiz.questions.map((_, i) => `<i class="${i < quiz.idx ? (marks(sum[i]).style && marks(sum[i]).ear ? 'hit' : 'miss') : i === quiz.idx ? 'now' : ''}"></i>`).join('')}</div><b>${pad(quiz.idx + 1)} / ${pad(total())}</b></div>`
}
function blindPlayer() {
  let playing = sound.playing
  return `<div class="blind" id="blind">
 <div class="spool${onOff(playing)}" id="spool"><div class="vinyl realDisc"></div>${ib('listen', playing ? '暫停' : '播放十秒選段', playing ? 'Pause' : 'Play', 26, 'icon mainPlay', 'id="blindPlay"')}</div>
 <div class="blindTalk"><small class="eyebrow">${quiz.phase === 'style' ? '第一步　盲聽選卡' : '第二步　聆聽線索'}</small>
 <h1>${quiz.phase === 'style' ? (ui.level === 0 ? '哪幅圖最配合？' : '這段音樂最接近哪張卡？') : '哪一句最像剛才的聲音？'}</h1>
 <div class="blindLine"><div class="timeTrack"><i id="blindTime" style="width:${quiz.offset * 10}%"></i></div>
 <span id="blindSeconds" class="digits">${clock(quiz.offset)} / 00:10</span>${ib('again', '從頭重聽', 'RotateCcw', 17)}</div>
 </div></div>`
}
function question() {
  const q = selected()
  return `<section class="round">${questionHead()}${blindPlayer()}
 ${
   quiz.phase === 'style'
     ? `<div class="options count${q.options.length}">${q.options
         .map(
           (
             id,
             i,
           ) => `<button class="answer" data-id="${id}" data-act="answer:${id}" ${quiz.heard ? '' : 'disabled'}>
  <div>${cover(id)}<strong>${String.fromCharCode(65 + i)}</strong></div>
  <h2>${discs[id].name}</h2><small>${discs[id].en}</small></button>`,
         )
         .join('')}</div>`
     : `<div class="evidenceGrid">${q.clues.map((id, i) => btn('proof:' + id, `<b>${String.fromCharCode(65 + i)}</b><span>${clueOf(discs[id])}</span>${ic('ChevronRight')}`, '', 'evidence')).join('')}</div>`
 }
 <div class="footHint" id="earHint" aria-live="polite">${quiz.heard ? (quiz.phase === 'style' ? '已可選卡。想再聽一次，可按重聽鍵。' : '兩步完成後才揭曉答案。') : '先聆聽兩秒，然後選卡。'}</div>
 </section>`
}
function reveal() {
  const q = selected(),
    m = marks(q),
    d = discs[q.id],
    check = (y) => ic(y ? 'CircleCheck' : 'RotateCcw', 17)
  return `<section class="round">${questionHead()}<article class="flipResult" style="--tone:${d.tone}">
 <div class="resultVinyl">${cover(q.id)}<span>${d.song}　/　${q.v ? 'B' : 'A'} 面</span></div>
 <div class="recap"><small class="eyebrow">${m.ear && m.style ? '兩項吻合' : m.style ? '曲風吻合，再聽線索' : m.ear ? '聽到線索，再辨別風格' : '比較兩段音樂'}</small>
 <h1>${d.name} <span>${d.en}</span></h1>
 <div class="answerLine ${m.style ? 'correct' : 'review'}">${check(m.style)}你選的卡　${esc(discs[q.pick].name)}</div>
 <div class="answerLine ${m.ear ? 'correct' : 'review'}">${check(m.ear)}你選的線索　${clueOf(discs[q.proof])}</div>
 <div class="explanation"><h3>${clueOf(d)}</h3>${ui.level !== 0 ? renderMoment(d, q.v) : ''}<p>${ui.level >= 2 ? d.caution : '跟着聲音做一個動作，再聽另一個版本。'}</p></div>
 <div class="actions">${btn('repeatProof', '重聽線索', 'Ear')}${btn('contrast', m.style ? '另一版本' : '聽聽你選的卡', 'AudioLines')}${btn('nextQuiz', quiz.idx === total() - 1 ? '查看成果' : '下一題', 'ArrowRight', 'btn accent')}</div><div id="compareSaying" class="hint" aria-live="polite"></div></div>
 </article></section>`
}
function summary() {
  const { style, ear, n, missed } = result(quiz.questions)
  return `<section class="summary"><div class="deckTitle"><h1>${missed.length ? '還有 ' + missed.length + ' 張卡值得重聽' : '全套辨認成功'}</h1>${btn('receipt', '下載聆聽紀錄', 'Download', 'textBtn')}</div>
 <div class="results"><div><small>辨認圖卡</small><b>${style} / ${n}</b></div><div><small>找出聲音線索</small><b>${ear} / ${n}</b></div></div>
 <div class="resultList">${quiz.questions.map((q) => `<button data-act="aboutDisc:${q.id}:${q.v}">${cover(q.id)}<div><strong>${discs[q.id].name}</strong><span>${clueOf(discs[q.id])}</span></div><b class="${marks(q).style && marks(q).ear ? 'correct' : 'review'}">${marks(q).style && marks(q).ear ? '已掌握' : !marks(q).style ? '重聽曲風' : '重聽線索'}</b>${ic('ChevronRight')}</button>`).join('')}</div>
 <div class="actions end">${btn('endRound', '選擇題組', 'LayoutGrid')}${missed.length ? btn('retryQuiz', '換另一段再試', 'Repeat2', 'btn accent') : btn('begin', '再玩一輪', 'Play', 'btn accent')}</div></section>`
}
export function quizView() {
  if (quiz.level !== ui.level) resetQuiz()
  if (quiz.phase === 'start') return intro()
  if (quiz.phase === 'summary') return summary()
  if (quiz.phase === 'reveal') return reveal()
  return question()
}
export function quizTick() {
  if (!byId('blind') || isSheet() || ui.view !== 'quiz' || !sound.playing) return
  const t = sound.time
  quiz.offset = t
  byId('blindTime').style.width = t * 10 + '%'
  byId('blindSeconds').textContent = clock(t) + ' / 00:10'
  if (!quiz.heard && t >= 2) enableCards()
}
function enableCards() {
  quiz.heard = true
  $$('.answer').forEach((el) => (el.disabled = false))
  if (byId('earHint')) byId('earHint').textContent = '已可選卡。想再聽一次，可按重聽鍵。'
}
function changeSpool() {
  if (!byId('spool')) return
  byId('spool').classList.toggle('on', sound.playing)
  const p = byId('blindPlay')
  p.innerHTML = ic(sound.playing ? 'Pause' : 'Play', 26)
  p.title = sound.playing ? '暫停' : '播放十秒選段'
  p.setAttribute('aria-label', p.title)
}
async function listen(from = 0) {
  const q = selected(),
    epoch = quiz.serial
  let ok = await sound.play(keyOf(q.id, q.v), {
    at: from,
    limit: sampleSeconds,
    onEnd: () => {
      if (quiz.serial !== epoch || !byId('spool')) return
      quiz.offset = 0
      enableCards()
      changeSpool()
      byId('blindSeconds').textContent = '00:10 / 00:10'
      byId('blindTime').style.width = '100%'
    },
  })
  if (ok) changeSpool()
}
function report() {
  const outcome = result(quiz.questions)
  return [
    '聆聽紀錄　' + label(quiz.group) + '　' + levels[ui.level],
    '圖卡 ' + outcome.style + '/' + outcome.n + '　線索 ' + outcome.ear + '/' + outcome.n,
    ...quiz.questions.map((q, i) =>
      [
        i + 1 + '　' + discs[q.id].song + ' ' + (q.v ? 'B' : 'A') + '　' + discs[q.id].name,
        '選卡　' + discs[q.pick].name,
        '所選線索　' + clueOf(discs[q.proof]),
        '重聽重點　' + clueOf(discs[q.id]),
        discs[q.id].cues[q.v][1],
      ].join('\n'),
    ),
  ].join('\n\n')
}
export async function quizAct(a, b, c) {
  const q = selected()
  if (a === 'customPack') {
    quiz.draft = quiz.custom.slice()
    deckChoice()
  } else if (a === 'cardInDeck') {
    const id = +b
    if (quiz.draft.includes(id)) quiz.draft = quiz.draft.filter((i) => i !== id)
    else if (quiz.draft.length < 6) quiz.draft.push(id)
    deckChoice(true)
  } else if (a === 'clearDeck') {
    quiz.draft = []
    deckChoice(true)
  } else if (a === 'playDeck' && quiz.draft.length >= 2 && quiz.draft.length <= 6) {
    quiz.custom = quiz.draft.slice().sort((a, b) => a - b)
    closeSheet()
    await prepare(c, 4)
  } else if (a === 'pack') {
    quiz.group = +b
    c.render()
  } else if (a === 'begin') await prepare(c)
  else if (a === 'endRound') {
    sound.stop()
    resetQuiz(quiz.group)
    c.render()
  } else if (a === 'listen' && q) {
    if (sound.playing) {
      quiz.offset = sound.time
      sound.stop()
      changeSpool()
    } else await listen(quiz.offset)
  } else if (a === 'again' && q) await listen()
  else if (a === 'answer' && q && quiz.phase === 'style' && quiz.heard) {
    q.pick = +b
    quiz.phase = 'evidence'
    c.render()
  } else if (a === 'proof' && q && quiz.phase === 'evidence') {
    sound.stop()
    q.proof = +b
    quiz.phase = 'reveal'
    c.render()
  } else if (a === 'nextQuiz' && quiz.phase === 'reveal') {
    sound.stop()
    quiz.idx++
    quiz.serial++
    if (quiz.idx === total()) {
      quiz.phase = 'summary'
      ui.notes.push(report())
      c.render()
    } else {
      quiz.phase = 'style'
      quiz.heard = false
      quiz.offset = 0
      c.render()
      await listen()
    }
  } else if (a === 'repeatProof' || a === 'contrast') {
    const d = discs[q.id],
      id = a === 'repeatProof' ? q.id : q.pick,
      v = a === 'contrast' && q.pick === q.id ? 1 - q.v : q.v
    const target = byId('compareSaying')
    target.textContent = '播放中　' + discs[id].name + '　' + (v ? 'B' : 'A') + ' 面'
    await sound.play(keyOf(id, v), {
      limit: 6,
      base: a === 'repeatProof' ? d.cues[v][0] : 0,
      onEnd: () => (target.textContent = ''),
    })
  } else if (a === 'retryQuiz' && quiz.phase === 'summary') {
    const bad = result(quiz.questions).missed
    if (bad.length) await prepare(c, quiz.group, bad)
  } else if (a === 'receipt') downText(report(), 'DD365-012-聆聽紀錄.txt')
  else return false
  return true
}
