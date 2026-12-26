import { discs, scenes } from './catalog.js'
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
  photo,
  eq,
  choice,
  onOff,
  toast,
  sheet,
  closeSheet,
  isSheet,
  download,
  downText,
  sound,
  waveform,
  tickWave,
  unlock,
} from './core.js'
export const stage = {
  i: 0,
  trio: [0, 8, 2],
  key: 'swing-a',
  at: 0,
  heard: new Set(),
  dim: false,
  changing: false,
  game: null,
  wide: false,
}
const current = () => scenes[stage.i]
export function resetScene(i) {
  sound.stop()
  Object.assign(stage, {
    i,
    trio: [...scenes[i].trio],
    key: keyOf(scenes[i].trio[0]),
    at: 0,
    heard: new Set(),
    dim: false,
    game: null,
  })
}
function trackRow(i, n) {
  let d = discs[i]
  let active = discOf(stage.key) === d
  let k = active ? stage.key : keyOf(i)
  return `<button class="track${onOff(active)}" data-act="choose:${i}" ${choice(active)} style="--tone:${d.tone}">
 ${cover(i)}<span class="trackCopy"><small>${pad(n + 1)}　${d.name}</small><strong>${k === 'custom' ? '我的節拍' : d.song}</strong></span>
 <span class="tplay">${active && sound.playing && !isSheet() ? eq() : ic('Play', 15)}</span></button>`
}
function film() {
  return `<div class="filmbar"><div class="railLabel"><b>${ic('Film', 18)}選擇場景</b><span>${pad(stage.i + 1)} / 08</span></div>
 <div class="rail">${scenes.map((s, i) => `<button data-act="scene:${i}" class="still${onOff(i === stage.i)}" ${choice(i === stage.i)}>${photo(i)}<span>${s.place}</span></button>`).join('')}</div></div>`
}
export function renderScene() {
  const s = current()
  return `<div class="studio${stage.wide ? ' cinema' : ''}">
 <div class="deck"><section class="projector" aria-label="場景試映"><div class="picture">
     ${photo(stage.i, s.facts, 'projectImage')}<div class="vignette"></div>
     <div class="filmHeader"><span class="counter"><i></i>${pad(s.i + 1)} <em>/</em> 08　${s.place}</span><div class="liveLaunch">${stage.wide ? '' : btn('perform', '現場配樂', 'AudioLines', 'liveDoor')}${ib('toggleWide', stage.wide ? '離開放映模式' : '放大畫面', stage.wide ? 'Minimize' : 'Maximize', 18, 'icon glass')}</div></div>
     <div class="question"><h1>${s.title}</h1><p>${s.facts}</p></div></div>
  <div class="transport" id="stageTransport">${transport()}</div>
 </section>
 <section class="mixpanel">
 <div class="mixTop"><div><small class="eyebrow">配樂試映</small><h2>換一首，故事會改變嗎？</h2></div></div>
 <div class="tracks" id="tracks">${stage.trio.map(trackRow).join('')}</div>
 <div class="pickMore">${btn('pickScene', '其他配樂', 'Disc3', 'textBtn')}${btn('toFilm', '用這首剪片', 'Clapperboard', 'textBtn', 'aria-label="用這首剪片" title="用這首剪片"')}</div>
 <div class="goPanel">${btn('mood', '心情盲測', 'AudioLines', 'btn accent')}${btn('direct', '同學猜結局', 'UsersRound', 'btn groupBtn')}</div>
 </section></div>
 ${film()}<footer class="lessonLine">${ic('Ear', 19)}<span>${s.hint}</span>${btn('cueHere', '找出聲音線索', 'AudioLines', 'textBtn')}</footer>
 </div>`
}
function transport() {
  const k = stage.key,
    t = timeOf(k).duration
  return `${ib('stagePlay', sound.playing ? '暫停' : '播放配樂', sound.playing ? 'Pause' : 'Play', 22, 'icon mainPlay')}
 ${ib('stageStart', '從頭播放', 'RotateCcw', 18, 'icon startAgain')}
 <span id="stageWaveClock" class="digits">${clock(stage.at)}</span>
 ${waveform(k, stage.at, { id: 'stageWave' })}<span class="digits faded">${clock(t)}</span>
 ${ib('stageMute', stage.dim ? '恢復聲音' : '比較無聲畫面', stage.dim ? 'VolumeX' : 'Volume2', 20, 'icon' + (stage.dim ? ' muted' : ''))}
 `
}
function refresh() {
  if (!byId('stageTransport')) return
  byId('stageTransport').innerHTML = transport()
  byId('tracks').innerHTML = stage.trio.map(trackRow).join('')
}
export function sceneTick() {
  if (isSheet() || ui.view !== 'scene' || stage.changing || !sound.playing) return
  stage.at = sound.time
  tickWave('stageWave', stage.at)
}
export function haltScene() {
  if (sound.playing && sound.key === stage.key && !isSheet()) stage.at = sound.time
  sound.stop()
  sound.volume = 1
  stage.dim = false
  stage.changing = false
  refresh()
}
export async function runScene(start = stage.at) {
  stage.at = clamp(start, 0, timeOf(stage.key).duration - 0.01)
  sound.volume = stage.dim ? 0 : 1
  const ok = await sound.play(stage.key, {
    at: stage.at,
    onEnd: () => {
      stage.at = 0
      refresh()
    },
  })
  if (ok) {
    if (!stage.dim) stage.heard.add(stage.key)
    refresh()
  }
}
export async function setSong(k, { autoplay = true, restart = false } = {}) {
  const d = discOf(k)
  const t = !restart && sound.playing && !isSheet() ? sound.time : 0
  sound.stop()
  if (!stage.trio.includes(d.i))
    stage.trio[stage.trio.indexOf(discOf(stage.key).i) === -1 ? 2 : stage.trio.indexOf(discOf(stage.key).i)] =
      d.i
  stage.at = t > timeOf(k).duration - 3 ? 0 : t
  stage.key = k
  stage.dim = false
  refresh()
  if (autoplay) await runScene()
}
export function sceneInput(e) {
  if (e.target.closest('#stageWave')) {
    if (!stage.changing) {
      stage.changing = true
      stage.resume = sound.playing
      sound.stop()
    }
    stage.at = +e.target.value
    tickWave('stageWave', stage.at)
  }
}
export function sceneChange(e) {
  if (e.target.closest('#stageWave')) {
    stage.changing = false
    stage.at = +e.target.value
    if (stage.resume) return runScene()
    refresh()
  }
}
function clueHere() {
  haltScene()
  const d = discOf(stage.key),
    v = +stage.key.endsWith('b'),
    s = current()
  sheet(
    '聲音線索',
    `<div class="clueReveal">${cover(d.i)}<div><small>${d.name}</small><h3>${esc(trackName(stage.key))}</h3></div></div>
 <h3>${s.hint}</h3><p>${ui.level === 0 ? d.simple : d.clue}</p><p>${stage.key === 'custom' ? '可開關底鼓或和弦，比較節奏的改變。' : d.cues[v][1]}</p>
 <div class="actions">${btn('hearCue', '重聽這一句', 'Play', 'btn accent')}${btn('aboutDisc:' + d.i + ':' + v, '查看曲風卡', 'Disc3')}</div>`,
    { exit: () => sound.stop() },
  )
}
export async function chooseScene(a, b, controller) {
  if (a === 'scene') {
    const changing = stage.i !== +b
    const live = sound.playing
    if (changing) {
      resetScene(+b)
      controller.render()
      showStill()
      if (live) await runScene(0)
    }
  } else if (a === 'stagePlay') {
    if (sound.playing || sound.busy) {
      stage.at = sound.time
      sound.stop()
      refresh()
    } else await runScene()
  } else if (a === 'stageStart') {
    await runScene(0)
  } else if (a === 'stageMute') {
    stage.dim = !stage.dim
    sound.setVolume(stage.dim ? 0 : 1)
    refresh()
    toast(stage.dim ? '暫時關閉配樂，觀察畫面。' : '已恢復配樂。')
  } else if (a === 'toggleWide') {
    stage.wide = !stage.wide
    controller.render()
    showStill()
  } else if (a === 'choose') {
    if (discOf(stage.key).i === +b) {
      if (stage.dim) {
        stage.dim = false
        sound.setVolume(1)
        refresh()
        if (!sound.playing) await runScene()
      } else await chooseScene('stagePlay', 0, controller)
    } else await setSong(keyOf(+b))
  } else if (a === 'pickScene') {
    haltScene()
    controller.pick(stage.key, (k) => setSong(k, { restart: true }))
  } else if (a === 'toFilm') {
    haltScene()
    controller.toEditor(stage.i, stage.key)
  } else if (a === 'cueHere') clueHere()
  else if (a === 'hearCue') {
    let d = discOf(stage.key),
      v = +stage.key.endsWith('b')
    await sound.play(stage.key, { base: stage.key === 'custom' ? 0 : d.cues[v][0], limit: 6 })
  } else return false
  return true
}
export function showStill() {
  const rail = $('.rail')
  if (!rail) return
  const target = $('.still.on', rail)
  if (target) rail.scrollLeft = target.offsetLeft - (rail.clientWidth - target.clientWidth) / 2
}
// A director creates a three-way listening mystery. Only the director sees
// the brief. Listener responses are interpretations, never marked wrong.
const tags = ['速度', '強弱', '音色', '節奏', '旋律', '聲部厚薄']
const kids = ['快慢', '強弱', '聲音', '節拍']
const stampLabel = (g) => g.moment == null ? '標記此刻' : clock(g.moment) + ' 重新標記'
const canShare = (g) => g.goal != null && !!g.tag && g.listen
function directorHint(g) {
  if (g.goal == null) return '先選一個結局。'
  if (sound.busy && !g.listen) return '正在載入配樂。你可以先記下想法。'
  if (!g.listen) return '請按唱片試聽，再選一個聲音線索。'
  if (!g.tag) return '請選一個聲音線索。'
  return '同一裝置即可輪流作答。亦可以獨自試聽，再比較兩種解讀。'
}

// Audio can start or finish in the middle of typing, composing a Chinese
// character or pressing a cue. Keep the input, buttons and scroll position.
function updateDirector(g) {
  const dialog = $('#sheet.director[open]')
  if (!dialog || g !== stage.game) return
  for (const el of $$('button[aria-pressed]', dialog)) {
    const [kind, value] = el.dataset.act.split(':')
    const active = kind === 'intent' ? g.goal === +value : kind === 'reason' ? g.tag === value : g.key === value
    el.classList.toggle('on', active)
    el.setAttribute('aria-pressed', String(active))
    if (kind === 'try') {
      el.setAttribute('aria-busy', String(active && sound.busy))
      const icon = $('svg', el)
      if (icon) icon.outerHTML = ic(active && sound.playing ? 'Pause' : 'Play', 15)
    }
  }
  const stamp = $('#stamp', dialog)
  if (stamp.textContent !== stampLabel(g)) stamp.lastChild.textContent = stampLabel(g)
  $('[data-act="audience"]', dialog).disabled = !canShare(g)
  const hint = $('#directorHint', dialog)
  if (hint.textContent !== directorHint(g)) hint.textContent = directorHint(g)
}

function directPanel() {
  let g = stage.game,
    s = current()
  const rows = `<div class="briefChoices">${s.ends.map((t, n) => btn('intent:' + n, t, '', 'btn' + onOff(g.goal === n), choice(g.goal === n))).join('')}</div>`
  const tr = `<div class="miniTracks">${[...new Set([...stage.trio.map((i) => (i === discOf(stage.key).i ? stage.key : keyOf(i))), g.key])].map((k) => `<button data-act="try:${k}" class="miniTrack${onOff(g.key === k)}" ${choice(g.key === k)}>${cover(discOf(k).i)}<b>${esc(k === 'custom' ? '我的節拍' : discOf(k).song)}</b>${ic(sound.playing && g.key === k ? 'Pause' : 'Play', 15)}</button>`).join('')}</div>`
  const prompt = ui.level === 0 ? '你想同學聽到甚麼？' : '記下一個令你這樣想的聲音。'
  sheet(
    '導演任務',
    `<div class="directorSplit"><div class="directScene">${photo(stage.i)}<strong>${s.title}</strong></div>
 <div class="brief"><small class="eyebrow">01　只有導演知道</small><h3>你想說哪個故事？</h3>${rows}</div></div>
 <div class="brief step2"><small class="eyebrow">02　試聽後選一首</small>${tr}</div>
 <div class="brief"><div class="markHead"><h3>${prompt}</h3>${btn('stamp', stampLabel(g), 'MapPin', 'textBtn', 'id="stamp"')}</div>
 <div class="pills">${(ui.level === 0 ? kids : tags).map((t) => btn('reason:' + t, t, '', 'pill' + onOff(t === g.tag), choice(t === g.tag))).join('')}</div>
 <input id="reasonText" class="field" value="${esc(g.explain)}" placeholder="例如，低音像腳步一樣走近。（選填）" aria-label="補充配樂原因" maxlength="100"></div>
 <div class="actions end">${btn('audience', '隱藏答案，交給同學', 'EyeOff', 'btn accent', canShare(g) ? '' : 'disabled')}</div>
 <small class="hint" id="directorHint" aria-live="polite">${directorHint(g)}</small>`,
    {
      cls: 'director',
      exit: () => {
        sound.stop()
        stage.game = null
      },
    },
  )
}
function audience(reveal = false, hold = false) {
  const g = stage.game,
    s = current(),
    answers = [...s.ends, '我想到另一個故事']
  const voting = `<div class="votes">${answers.map((t, n) => btn('vote:' + n, esc(t) + (g.batch ? `<b>${g.votes[n]}</b>` : ''), '', 'btn' + onOff(!g.batch && g.vote === n), g.batch ? '' : choice(g.vote === n))).join('')}</div>`
  const results = g.batch
    ? `<div class="bars">${answers
        .map(
          (a, i) =>
            `<div><span>${esc(a)}</span><b>${g.votes[i]} 票</b><i style="width:${
              (100 * g.votes[i]) /
              Math.max(
                1,
                g.votes.reduce((x, y) => x + y, 0),
              )
            }%"></i></div>`,
        )
        .join('')}</div>`
    : `<div class="compareCols"><div><small>導演的構思</small><strong>${s.ends[g.goal]}</strong></div><div><small>觀眾的想像</small><strong>${answers[g.vote]}</strong></div></div>`
  const picture = `<div class="audiencePicture">${photo(stage.i, s.facts)}${ib('guessPlay', sound.playing ? '暫停' : '播放故事', sound.playing ? 'Pause' : 'Play', 24, 'icon mainPlay', 'id="guessPlay"')}</div>`
  const heard = g.replayed
  let done = heard && (g.batch ? g.votes.some(Boolean) : g.vote != null)
  sheet(
    reveal ? '一段配樂，兩種解讀' : '你聽到哪個故事？',
    `${picture}${
      reveal
        ? `${results}<div class="rationale"><small>導演選擇了《${esc(trackName(g.key))}》</small><h3>${g.batch ? s.ends[g.goal] + ' · ' : ''}${g.tag}${g.moment != null ? '　' + clock(g.moment) : ''}</h3>
 <p>${esc(g.explain || '請導演說明這個聲音如何配合畫面。')}</p><p>${s.hint} 觀眾有不同的理解嗎？</p></div>
 <div class="actions">${btn('replayStamp', '重聽線索', 'Ear')}${btn('changeStory', '換一首再試', 'RefreshCcw')}${btn('storyNote', '下載紀錄', 'Download')}${btn('filmStory', '剪成短片', 'Clapperboard', 'btn accent')}</div>`
        : `<div class="markHead"><h3>${heard ? '選出最接近你想像的結局。' : '按播放鍵，先看畫面和聽配樂。'}</h3>
 ${btn('voteMode', g.batch ? '改為二人' : '全班點票', 'UsersRound', 'textBtn')}</div>
 <fieldset ${heard ? '' : 'disabled'}>${voting}</fieldset>
 <div class="actions end">${g.batch ? btn('undoVote', '撤銷一票', 'Undo2', 'textBtn', g.order.length ? '' : 'disabled') : ''}${btn('guessReveal', '揭曉導演構思', 'Eye', 'btn accent', done ? '' : 'disabled')}</div>`
    }`,
    {
      cls: 'audience',
      hold,
      exit: () => {
        sound.stop()
        stage.game = null
      },
    },
  )
}
export async function direct(a, b, c) {
  if (a === 'direct') {
    haltScene()
    stage.game = {
      key: stage.key,
      goal: null,
      tag: '',
      explain: '',
      listen: false,
      batch: false,
      votes: [0, 0, 0, 0],
      order: [],
      replayed: false,
      vote: null,
      moment: null,
      reveal: false,
    }
    directPanel()
    return true
  }
  const g = stage.game
  if (!g || !isSheet()) return false
  if (a === 'intent') {
    g.goal = +b
    updateDirector(g)
  } else if (a === 'reason') {
    g.tag = b
    updateDirector(g)
  } else if (a === 'try') {
    if (g.key === b && sound.playing) {
      sound.stop()
      updateDirector(g)
      return true
    }
    if (g.key !== b) {
      g.moment = null
      g.listen = false
    }
    g.key = b
    const playing = sound.play(b, { limit: 15, onEnd: () => updateDirector(g) })
    updateDirector(g)
    const ok = await playing
    if (g.key === b && stage.game === g) {
      if (ok) g.listen = true
      updateDirector(g)
    }
  } else if (a === 'stamp') {
    if (!sound.playing) {
      toast('播放時按「標記此刻」，記下你聽到的聲音。')
      return true
    }
    g.moment = sound.time
    updateDirector(g)
  } else if (a === 'audience' && canShare(g)) {
    sound.stop()
    audience()
  } else if (a === 'guessPlay') {
    if (sound.playing) {
      sound.stop()
      audience(g.reveal, true)
    } else {
      let ok = await sound.play(g.key, {
        limit: 15,
        onEnd: () => {
          if (stage.game === g) audience(g.reveal, true)
        },
      })
      if (ok && stage.game === g) {
        g.replayed = true
        audience(g.reveal, true)
      }
    }
  } else if (a === 'voteMode') {
    g.batch = !g.batch
    audience(false, true)
  } else if (a === 'vote' && g.replayed) {
    if (g.batch) {
      g.order.push(+b)
      g.votes[+b]++
    } else g.vote = +b
    audience(false, true)
  } else if (a === 'undoVote' && g.order.length) {
    g.votes[g.order.pop()]--
    audience(false, true)
  } else if (a === 'guessReveal' && g.replayed && (g.batch ? g.order.length : g.vote != null)) {
    g.reveal = true
    const s = current()
    g.record = [
      s.place,
      s.ends[g.goal],
      trackName(g.key),
      g.tag + (g.moment == null ? '' : ' ' + clock(g.moment)),
      g.explain,
      g.batch
        ? [...s.ends, '其他'].map((t, i) => t + ' ' + g.votes[i] + ' 票').join('，')
        : [...s.ends, '另一個故事'][g.vote],
    ]
    ui.notes.push('配樂試映　' + g.record.join('　'))
    audience(true)
  } else if (a === 'changeStory') {
    sound.stop()
    Object.assign(g, {
      listen: false,
      replayed: false,
      reveal: false,
      vote: null,
      order: [],
      votes: [0, 0, 0, 0],
      tag: '',
      moment: null,
      explain: '',
    })
    directPanel()
  } else if (a === 'replayStamp') {
    await sound.play(g.key, {
      base: Math.max(0, (g.moment || 0) - 1.5),
      limit: 6,
      onEnd: () => {
        if (stage.game === g) audience(true, true)
      },
    })
    if (stage.game === g) audience(true, true)
  } else if (a === 'storyNote' && g.record)
    downText(
      'DD365 012　導演手記\n\n' +
        g.record
          .map(
            (v, i) =>
              ['場景', '導演構思', '配樂', '聲音線索', '選曲理由', '觀眾理解'][i] + '　' + (v || '________'),
          )
          .join('\n') +
        '\n\n如果再剪一次，我會 ____________________。',
      '導演手記.txt',
    )
  else if (a === 'filmStory') {
    const k = g.key
    closeSheet()
    await setSong(k, { autoplay: false })
    c.toEditor(stage.i, k)
  } else return false
  return true
}
