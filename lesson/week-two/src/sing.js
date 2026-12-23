// icons: Music2 Mic Volume2 FileAudio Headphones Piano SlidersHorizontal Ear Music AudioLines Timer Undo2 CircleStop
import {
  $,
  $$,
  btn,
  ico,
  sheet,
  board,
  tasks,
  shell,
  clamp,
  say,
  taskId,
  press,
  download,
  esc,
  getFile,
  coords,
  shareImage,
} from './ui.js'
import {
  parse,
  songs,
  SR,
  sol,
  hz,
  noteName,
  review,
  contour,
  estimateStart,
  tone,
  wav,
  synth,
} from './engines/intonation.js'
import { staff, closestAt } from './engines/staff.js'
import { listenFirst } from './ear.js'
import { demoSearch } from './demos.js'
import { earTargets } from './engines/intonation.js'
import { pitchRoom } from './labs/pitch-room.js'
import { hear, decode, singNow, halt } from './engines/recorder.js'
import { piano } from './engines/keybed.js'
import { closePitch } from './engines/score-detail.js'
import { rehearse } from './rehearsal.js'
let drawKeys = null
function instrument() {
  if (!drawKeys) drawKeys = piano($('#keyboard'), strike)
  return drawKeys
}
async function strike(midi) {
  stop()
  arm('piano')
  instrument()(current().midi, midi, a.score.oct)
  $('#audioStatus').textContent = noteName(midi) + '　' + hz(midi).toFixed(1) + ' Hz'
  try {
    await hear([{ buf: tone({ midi, duration: 1.223 }) }], () => {}, stop)
  } catch (e) {
    error(e)
  }
}
function showScore(t = -1) {
  staff($('#stave'), a, t)
  const active = t < 0 ? null : a.score.notes.find((n) => t >= n.at && t < n.at + n.duration)
  const midi = active ? active.midi : current().midi
  instrument()(midi, active?.midi, a.score.oct)
}
let a = {},
  mode = '',
  before = null,
  cycle = 0
const songFor = (id) => songs.find((x) => x.id === id) || songs[0],
  current = () => a.score.notes[a.which]
const key = (k) => $('[data-act="' + k + '"]')
const loc = (n) => '第 ' + (n.bar + 1) + ' 節 · 第 ' + (1 + n.beat) + ' 拍'
const mark = (i) => {
  const n = a.score.notes[i]
  return n.bar + 1 + ' 小節 / ' + (1 + n.beat) + ' 拍'
}
const body = `<div class="lead"><div class="flex"><span id="mTitle" class="kicker"></span><h2 id="mName"></h2></div><div class="line">
${btn('tune', '速度音域', 'SlidersHorizontal', 'tuneChip')}${btn('labels', '唱名', 'Music2', 'square')}</div></div>
<div class="work">
<div class="musicStage">
<div class="scoreFrame">
<canvas id="stave" tabindex="0" aria-label="四小節樂譜。點按音符聆聽。左右鍵可換音，按空白鍵重聽。"></canvas>
<canvas id="keyboard" tabindex="0" aria-label="試彈琴鍵。綠色代表樂譜的目標音高。用左右鍵逐個半音試聽，按空白鍵重播。"></canvas><button id="stopNow" hidden data-act="stop">${ico('Square')} 取消</button>
<div class="scoreKeys"><div class="line">${btn('play', '聽示範', 'Play')}${btn('listen', '聽試唱', 'Headphones')}${btn('record', '自己唱', 'Mic', 'primary')}</div>
<div id="audioStatus" role="status">按一個音符重聽</div></div></div>
<div class="control-note"><div class="line">${btn('prev', '上一個音', 'ChevronLeft', 'square')}${btn('next', '下一個音', 'ChevronRight', 'square')}</div>
<div><div id="single" class="note-name"></div><div id="singleInfo" class="muted"></div></div>${btn('contrast', '示範再試唱', 'Repeat2', 'primary')}</div>
</div>
<aside class="side card">
<div class="full subbar"><h3>逐拍重聽</h3>${btn('load', '匯入聲檔', 'FileAudio', 'small')}</div>
<section class="tight">
<div class="summaryHead"><div class="between"><div id="accuracy"></div><small id="origin" class="pill"></small></div>
<div id="dial"><canvas id="pitchDetail"></canvas></div>
<p class="muted" id="noteHint" style="margin-top:7px"></p></div>
${btn('practiceBar', '重練這一節', 'Repeat2', 'stretch dark')}<div class="between" id="offsetrow"><span class="muted" id="alignText"></span>${btn('align', '對齊起拍', 'Timer', 'small')}</div></section>
<section class="tight"><h3 id="againTitle"></h3><div class="problemBar" id="again"></div><p class="feedback" id="lessonTip"></p></section>
<div class="full tight divider">
<div class="quick">${btn('newTune', '自訂樂句', 'Pencil')}${btn('sample', '合成示例', 'AudioLines')}${btn('ear', '先聽後判斷', 'Ear')}</div>
<div class="btnrow" id="afterTry">${btn('prior', '上次試唱', 'History', 'small')}${btn('clear', '清除錄音', 'Trash2', 'small')}</div>
<p class="muted">錄音只保留在本頁，關閉後即會清除。請戴耳機獨自清唱。分析結果只作重聽提示。</p></div></aside></div>`
function assign(song, oct = 0, bpm = song.bpm, example = true) {
  stop()
  a = {
    song,
    score: parse(song.text, bpm, oct),
    which: 0,
    solfege: true,
    offset: 0,
    frames: [],
    report: null,
    raw: null,
    source: 'none',
  }
  before = null
  if (example) analyse(synth(a.score, true), 'demo', 0)
  else draw()
}
function source() {
  return a.source === 'demo' ? '合成試唱' : a.source === 'mine' ? '我的試唱' : '未錄音'
}
function mistakes() {
  return a.report?.flatMap((o, i) => (o.diff != null && Math.abs(o.diff) > 35 ? [i] : [])) ?? []
}
function analyse(raw, type, offset) {
  if (a.source === 'mine' && a.raw && type === 'mine')
    before = { raw: a.raw, frames: a.frames, offset: a.offset }
  else if (type === 'demo') before = null
  a.raw = raw
  a.source = type
  a.frames = contour(raw)
  a.offset = offset ?? estimateStart(a.frames, a.score)
  a.report = review(a.score, a.frames, a.offset)
  a.which = mistakes()[0] ?? a.score.notes.findIndex((n) => n.degree)
  draw()
}
function draw() {
  const t = a.song,
    s = a.score,
    n = current(),
    rep = a.report?.[a.which],
    miss = mistakes()
  $('#mTitle').textContent = t.id + '　/　' + t.level
  $('#mName').textContent = t.name
  press(key('labels'), a.solfege)
  $('span', key('tune')).textContent = s.bpm + ' BPM · ' + (s.oct ? '低八度' : '原調')
  $('#single').textContent = loc(n)
  $('#singleInfo').textContent = n.midi
    ? sol[n.degree] + '　' + noteName(n.midi) + '　' + Math.round(hz(n.midi)) + ' Hz　' + n.len + ' 拍'
    : '休止一拍'
  $('#accuracy').textContent = !rep
    ? n.degree
      ? '等你試唱'
      : '休止'
    : rep.status + (rep.diff === null || Math.abs(rep.diff) < 3 ? '' : ' ' + Math.abs(rep.diff) + ' 音分')
  $('#origin').textContent = source()
  closePitch($('#pitchDetail'), a)
  key('practiceBar').disabled = !s.notes.some((o) => o.bar === n.bar && o.midi)
  $('#noteHint').textContent = !n.midi
    ? '這一拍是休止符，不判斷音高。'
    : !rep
      ? '先聽旋律，再錄低自己唱。'
      : rep.diff === null
        ? '這一拍的聲音不夠穩定。請檢查起拍，或戴上耳機再唱一次。'
        : Math.abs(rep.diff) > 950
          ? '可能差一個八度。試轉音域，再聽示範。'
          : Math.abs(rep.diff) > 35
            ? '先聽目標，再聽試唱。100 音分等於一個半音。'
            : '中段音高接近目標。請再聽起音和收音。'
  $('#offsetrow').hidden = a.source !== 'mine'
  $('#alignText').textContent = '起點 ' + a.offset.toFixed(2) + ' s'
  $('#againTitle').textContent = a.report ? (miss.length ? '重聽這幾拍' : '重聽樂句') : '準備好了嗎？'
  $('#again').innerHTML = miss
    .slice(0, 12)
    .map((i) =>
      btn(
        'review',
        mark(i) + '　' + a.report[i].status,
        'Headphones',
        '',
        `data-k="${i}" aria-pressed="${i === a.which}"`,
      ),
    )
    .join('')
  const quiet = a.report?.filter((o) => o.status === '未聽清').length || 0
  $('#lessonTip').textContent =
    a.source === 'demo'
      ? '橙色標示刻意唱偏的合成音。按其中一個音符比較示範和試唱。'
      : a.source === 'mine'
        ? quiet
          ? quiet + ' 個音未能辨識。請先對齊第一拍，再逐一重聽。'
          : miss.length
            ? '選一個音，重聽後再錄一次。'
            : '接近目標音高的音以綠色標示。可再聽一次完整樂句。'
        : '聽示範後按「自己唱」。倒數結束後開始唱，無須填寫真名。'
  key('ear').hidden = a.source !== 'demo'
  key('sample').hidden = a.source === 'demo'
  key('listen').disabled = !a.raw
  key('prev').disabled = a.which <= 0
  key('next').disabled = a.which >= s.notes.length - 1
  $('span', key('contrast')).textContent = a.raw ? '示範 → 試唱' : '聽這一拍'
  $('#afterTry').hidden = a.source !== 'mine'
  key('prior').hidden = !before
  showScore()
}
function stop() {
  cycle++
  halt()
  mode = ''
  if (!$('#stave')) return
  $('#stopNow').hidden = true
  $('#audioStatus').textContent = '按一個音符重聽'
  for (let k of ['play', 'listen', 'record']) press(key(k), false)
  if (a.score) showScore()
}
function error(err) {
  stop()
  const msg =
    err.name === 'NotAllowedError'
      ? '未取得麥克風權限。可直接匯入一段清唱錄音。'
      : err.name === 'NotFoundError'
        ? '找不到麥克風。可匯入聲音檔案。'
        : err.name === 'EncodingError'
          ? '裝置無法讀取這種音訊格式。請嘗試 WAV 格式。'
          : err.message
  say(msg || '音訊未能使用，請再試。')
  $('#audioStatus').textContent = '音訊未能使用'
}
function arm(which) {
  mode = which
  $('#stopNow').hidden = false
  if (['play', 'listen', 'record'].includes(which)) press(key(which), true)
}
async function listen(which, idx = a.which) {
  const was = mode
  stop()
  if (was === which && idx === a.which && which !== 'contrast') return
  a.which = idx
  draw()
  const n = current(),
    s = a.score
  const delta = Math.round(a.offset * SR),
    parts = []
  function addSample(start = 0, len = s.length) {
    if (!a.raw) return
    const from = Math.round(start * SR) + delta,
      span = Math.round(len * SR),
      lo = Math.max(0, from),
      hi = Math.min(a.raw.length, from + span)
    if (hi <= lo) {
      say('這一拍超出聲音檔案的範圍，請檢查起點。')
      return
    }
    let buf = new Float32Array(span)
    buf.set(a.raw.subarray(lo, hi), lo - from)
    parts.push({ buf, start, label: source() })
  }
  if (which === 'play') parts.push({ buf: synth(s), start: 0, label: '示範旋律' })
  else if (which === 'listen') addSample()
  else {
    parts.push({ buf: tone(n), start: n.at, label: n.midi ? '示範 ' + sol[n.degree] : '休止' })
    addSample(n.at, n.duration)
  }
  if (!parts.length) return
  arm(which)
  let last = '',
    time = -1,
    id = cycle
  try {
    await hear(
      parts,
      (part, t) => {
        if (id !== cycle) return
        if (last !== part.label) {
          last = part.label
          $('#audioStatus').textContent = last
        }
        if (Math.abs(part.start + t - time) > 0.033) {
          time = part.start + t
          showScore(time)
        }
      },
      stop,
    )
  } catch (err) {
    error(err)
  }
}
async function record() {
  const was = mode
  stop()
  if (was === 'record') return
  arm('record')
  $('#audioStatus').textContent = '等候麥克風權限⋯'
  let last = -1
  try {
    await singNow(
      a.score,
      (t) => {
        if (t - last < 0.036 && last > 0) return
        last = t
        $('#audioStatus').textContent =
          t < 0
            ? '預備　' + clamp(Math.ceil(-t / a.score.spb), 1, a.score.beats)
            : '錄音中　' + Math.max(0, Math.ceil(a.score.length - t)) + ' s'
        if (t >= 0) showScore(t)
      },
      (raw) => {
        stop()
        analyse(raw, 'mine')
        say('錄音完成。按音符可逐拍重聽。')
      },
      (msg) => {
        stop()
        say(msg)
      },
    )
  } catch (err) {
    error(err)
  }
}
function importSound() {
  stop()
  const id = cycle
  getFile(
    'audio/*,.wav,.m4a,.mp3',
    async (f) => {
      if (id !== cycle) return
      try {
        const raw = await decode(f)
        if (id !== cycle) return
        analyse(raw, 'mine')
        say('已對齊第一個穩定的音。請重聽，必要時調整起點。')
      } catch (e) {
        if (id === cycle) error(e)
      }
    },
    16e6,
  )
}
function offsetSheet() {
  stop()
  const d = sheet(
    '對齊起拍',
    `<div class="flow"><p>若試唱比樂譜遲開始，請向右移動。將「第 1 拍」對準開始唱的時刻，再觀察旋律線。</p><div class="between"><b>第 1 拍起點</b><b id="offText">${a.offset.toFixed(2)} s</b></div>
<input type="range" min="-1" max="${Math.max(1, a.raw.length / SR - 0.18)}" step="0.01" id="offset" aria-label="第一拍起點" value="${a.offset}">
<div class="btnrow">${btn('moveOff', '−0.05 s', '', '', 'data-k="-0.05"')}${btn('moveOff', '自動', '', '', 'data-k="0"')}${btn('moveOff', '＋0.05 s', '', '', 'data-k="0.05"')}</div><p class="muted">只改變播放起點，不會修正音高或延長錄音。</p></div>`,
    btn('okOff', '重新分析', 'Check', 'primary'),
  )
  $('#offset', d).oninput = (ev) => ($('#offText').textContent = (+ev.target.value).toFixed(2) + ' s')
}
function custom() {
  stop()
  sheet(
    '自訂四小節',
    `<div class="flow"><p>每拍以空格分開，每小節用「|」分開。支援 3/4 和 4/4 拍。1 至 8 依次代表低 Do 至高 Do。兩個數字連寫代表兩個八分音符。0 表示休止，- 表示延音。</p>
<textarea id="writeSong" rows="4" aria-label="簡譜" maxlength="220">${esc(a.song.text)}</textarea><p class="muted">試用　1 23 4 5 | 6 5 4 0 | 3 4 5 2 | 3 2 1 -</p>
<p class="warm" role="alert" id="writeErr"></p><p class="muted">更換樂曲會清除原有聲音和回饋，請先匯出。</p></div>`,
    btn('applySong', '試新樂句', 'Check', 'primary'),
  )
}
function changeSettings() {
  stop()
  const d = sheet(
    '速度同音域',
    `<div class="flow"><label class="between">每分鐘拍數<b id="bpmText">${a.score.bpm} BPM</b></label><input type="range" min="60" max="140" id="bpm" value="${a.score.bpm}" aria-label="速度">
<label class="field-pair">播放及分析音域 <select id="register"><option value="0">原調　C4 至 C5</option><option value="-12" ${a.score.oct ? 'selected' : ''}>低八度　C3 至 C4</option></select></label>
<p class="muted">五線譜以 C 大調記譜。低八度時譜號下方會加 8。改速度會重新對齊原有試唱，請跟新速度重錄。</p></div>`,
    btn('applyTune', '套用', 'Check', 'primary'),
  )
  $('#bpm', d).oninput = (e) => ($('#bpmText').textContent = e.target.value + ' BPM')
}

function playPractice(id) {
  assign(songFor(id))
}
const titleSong = () => a.song.name + '-' + a.score.bpm + 'bpm'
function writeWav(buf, tag) {
  download(titleSong() + '-' + tag + '.wav', wav(buf), 'audio/wav')
}
function exportTable() {
  const head = '小節,拍,目標,音高Hz,偏差音分,狀態'
  download(
    titleSong() + '-覆聽.csv',
    '\ufeff' +
      head +
      '\r\n' +
      a.score.notes
        .map((n, i) =>
          [
            n.bar + 1,
            n.beat + 1,
            n.midi ? noteName(n.midi) : '休止',
            n.midi ? Math.round(hz(n.midi) * 100) / 100 : '',
            a.report[i].diff ?? '',
            a.report[i].status,
          ].join(','),
        )
        .join('\r\n') +
      '\r\n' +
      source() +
      ',速度,' +
      a.score.bpm +
      ',起拍秒數,' +
      a.offset,
    'text/csv',
  )
}
function saveSheet() {
  const score = a.score
  const data = { id: a.song.id, t: score.text, bpm: score.bpm, oct: score.oct }
  download(titleSong() + '-樂句.json', JSON.stringify({ type: 'dd365.ear.1', ...data }), 'application/json')
}
function loadSheet() {
  const id = cycle
  getFile('.json,application/json', async (f) => {
    const o = JSON.parse(await f.text())
    if (id !== cycle) return
    if (o?.type !== 'dd365.ear.1') throw Error('請選取音樂課的樂句檔。')
    parse(o.t, o.bpm, o.oct)
    const song = songs.find((s) => s.id === o.id && s.text === o.t) || {
      id: 'M00',
      name: '自訂樂句',
      text: o.t,
      level: '自由創作',
    }
    assign(song, o.oct, o.bpm, false)
  })
}
shell({
  body,
  before: stop,
  draw: () => {
    const id = taskId(),
      quiz = /^M(0[1-9]|1[0-8])Q$/.test(id)
    playPractice(quiz ? id.slice(0, 3) : id)
    if (quiz) listenFirst(a.score, a.song, a.solfege)
  },
  demo: ['M01', () => pitchRoom(a.score, a.song, earTargets(a.score), () => {})],
  listName: '曲庫',
  choices: () =>
    tasks(
      '四小節曲庫',
      songs.map((t) => [
        t.id,
        t.name,
        t.level + '　·　' + parse(t.text, t.bpm).beats + '/4 拍　·　' + t.bpm + ' BPM',
      ]),
      a.song.id,
      playPractice,
      '更換樂曲會清除聲音和回饋。如需保留，請先匯出。',
    ),
  project: () =>
    a.song.id === 'M00'
      ? sheet(
          '派自訂樂句',
          '<p>匯出「樂句檔」派發給學生。請學生在匯出選單中選擇「開啟樂句」。工作檔只包含樂譜、音域和拍子，不含錄音。</p>',
        )
      : taskId() === a.song.id + 'Q' || (location.search === demoSearch && taskId() === a.song.id)
        ? board(
            a.song.id,
            a.song.name + '　·　哪兩個音偏離了示範？',
            '先聽 A 和 B，分別標記一個偏低和一個偏高的音。核對後再調校兩個音，比較整段樂句。',
            '自行開題時，請選同一首樂曲，再按「先聽後判斷」。',
            a.song.id + 'Q',
          )
        : board(
            a.song.id,
            a.song.name + '　·　哪一拍需要重唱？',
            '先聆聽示範，再試唱四小節。選出最想重練的一個音，交替聆聽示範和自己的試唱，然後再唱一次。',
            '題號使用原調和預設速度。',
          ),
  actions: {
    practiceBar() {
      stop()
      rehearse(a, source())
    },
    ear() {
      stop()
      listenFirst(a.score, a.song, a.solfege)
    },
    play: () => listen('play'),
    listen: () => listen('listen'),
    contrast: () => listen('contrast'),
    prev() {
      stop()
      a.which = Math.max(0, a.which - 1)
      draw()
    },
    next() {
      stop()
      a.which = Math.min(a.score.notes.length - 1, a.which + 1)
      draw()
    },
    review: (k) => listen('contrast', +k),
    stop,
    record,
    load: importSound,
    tune: changeSettings,
    labels() {
      stop()
      a.solfege = !a.solfege
      draw()
    },
    newTune: custom,
    clear() {
      stop()
      before = null
      a.raw = null
      a.frames = []
      a.report = null
      a.source = 'none'
      a.offset = 0
      draw()
      say('已經清除本頁試唱。')
    },
    prior() {
      stop()
      if (!before) return
      const old = { raw: a.raw, frames: a.frames, offset: a.offset }
      Object.assign(a, before)
      before = old
      a.report = review(a.score, a.frames, a.offset)
      draw()
      say('已切換到上一次試唱。')
    },
    sample() {
      stop()
      if (a.source === 'mine')
        sheet(
          '轉用合成示例？',
          '<p>示例會取代本次試唱。如需保留，請先匯出。</p>',
          btn('_close', '保留') + btn('example', '開示例', 'AudioLines', 'primary'),
        )
      else analyse(synth(a.score, true), 'demo', 0)
    },
    example(k, b, d) {
      d.close()
      analyse(synth(a.score, true), 'demo', 0)
    },
    align: offsetSheet,
    moveOff(k) {
      const s = $('#offset')
      s.value = +k ? +s.value + Number(k) : estimateStart(a.frames, a.score)
      s.oninput({ target: s })
    },
    okOff(k, b, d) {
      a.offset = +$('#offset').value
      a.report = review(a.score, a.frames, a.offset)
      d.close()
      draw()
    },
    applySong(k, b, d) {
      const text = $('#writeSong').value.trim()
      try {
        const song = { text, name: '自訂樂句', id: 'M00', level: '自由創作' }
        parse(text, a.score.bpm, a.score.oct)
        assign(song, a.score.oct, a.score.bpm, false)
        d.close()
      } catch (err) {
        $('#writeErr').textContent = err.message
      }
    },
    applyTune(k, b, d) {
      a.score = parse(a.song.text, +$('#bpm').value, +$('#register').value)
      if (a.source === 'demo') analyse(synth(a.score, true), 'demo', 0)
      else if (a.raw) {
        a.report = review(a.score, a.frames, a.offset)
        say('已按新設定重新分析。')
      }
      draw()
      d.close()
    },
  },
  outputs: () => [
    [
      '樂譜圖片',
      'PNG · 包含畫面上的重聽提示，不含錄音',
      'Image',
      () =>
        shareImage(
          $('#stave'),
          a.song.name + '  ·  ' + a.score.bpm + ' BPM',
          source() + '　·　只供單旋律教學使用，音高提示不代表成績。',
        ),
    ],
    ['示範聲檔', 'WAV · 根據樂譜合成', 'Music2', () => writeWav(synth(a.score), '示範')],
    a.raw && [
      '下載' + source(),
      'WAV · 包括本頁試唱聲音，請自行保管',
      'FileAudio',
      () => writeWav(a.raw, source()),
    ],
    a.report && ['逐拍重聽表', 'CSV · 包括音高偏差，不含錄音', 'FileDown', exportTable],
    ['樂句檔', 'JSON · 只留音符、速度同音域', 'Save', saveSheet],
    ['開啟樂句', '開啟 JSON，會清空現有試唱', 'FolderOpen', loadSheet],
  ],
  help: [
    [
      '聆聽、標記和調校',
      '按「先聽後判斷」進入練習。A 是示範，B 是合成試唱。按譜上的音符先後播放兩個版本，選出偏低和偏高的音再揭曉。選「親手調校兩個音」，輪流調整試唱中這兩個音的音高。',
    ],
    [
      '聽見強弱起伏',
      '「聽疊音」以兩個等振幅的純音示範，波形顯示半秒內的疊加訊號。兩音頻率越接近，起伏越慢。按「分開聽」先聽目標音，再聽調整後的合成音。示意波形不代表人聲的音量。',
    ],
    [
      '重聽作品',
      '按「核對兩個音」比較音分差距，100 音分等於一個半音。按「比較全句」或下載 WAV，先聽原句，稍後聽調整後的版本。這項練習只處理合成試唱，沒有使用錄音，也不會改動學生的聲音。',
    ],
    [
      '先聽，再重唱一節',
      '綠色琴鍵代表所選的音。按琴鍵可逐個半音試聽。按音符後選「重練這一節」，聆聽示範和原有試唱。倒數結束後，只會錄製該小節。重唱不會覆蓋原有四小節的錄音。離開小節視窗時，重唱錄音會清除。',
    ],
    [
      '如何閱讀音高圖？',
      '橫軸代表時間，縱軸代表與目標音高相差的音分。綠帶代表目標上下 35 音分的範圍。兩條垂直虛線之間是計算中位數的區段。缺少音高資料時，線條會中斷。逐音圖的上下限會自動調整，超出範圍的音高會顯示在邊界。',
    ],
    [
      '先聽後判斷',
      '合成試唱中有一個音偏低，另一個偏高。按「先聽後判斷」聽完整段，再按音符逐一比較。標記兩個音後揭曉答案。你可更換另一對音再試，無須開啟麥克風。',
    ],
    [
      '逐拍比較',
      '先按橙色音符。系統會先播放標準音，再播放同一拍的試唱。合成示例刻意把部分音唱偏，試用時無須開啟麥克風。按「唱名」圖示可隱藏 Do、Re、Mi。',
    ],
    [
      '自己唱',
      '戴上耳機聆聽一次示範，再按「自己唱」。倒數一小節後開始清唱，可唱 la 音。系統會自動停止錄音，切換分頁也會停止錄音。請以支援麥克風的瀏覽器在安全連線下開啟，或直接匯入聲音檔案（最多 36 秒、16 MB）。',
    ],
    [
      '起拍未能對齊',
      '系統以第一個穩定的音估計起點。按「對齊起拍」手動校正。對唱、伴奏、回音、裝置延遲、換氣或八度錯配都可能影響結果。系統不會自動校正拍子速度。',
    ],
    [
      '橙線代表甚麼？',
      '系統分析單人演唱的單一旋律，取每個音中段音高的中位數。100 音分等於一個半音。相差超過 35 音分的音以橙色標示，虛線代表目標音高。樂譜下方的小圖顯示範圍約為正負一個半音。請自行重聽未能辨識的部分。系統不會自動評分。',
    ],
    [
      '來源',
      '18 首原創練習。以 A4 = 440 Hz、十二平均律計音高。參考 de Cheveigné 與 Kawahara（2002）YIN 音高估算方法。',
    ],
  ],
})
const staffCanvas = $('#stave')
staffCanvas.onclick = (e) => {
  const n = closestAt(a.score, ...coords(e, staffCanvas, 1040, 520), true)
  listen('contrast', n)
}
staffCanvas.onkeydown = (e) => {
  if (['ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
    e.preventDefault()
    key(e.key === 'ArrowLeft' ? 'prev' : e.key === 'ArrowRight' ? 'next' : 'contrast').click()
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop()
})
window.addEventListener('pagehide', stop)
