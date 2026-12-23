// icons: SlidersVertical Headphones AudioWaveform AudioLines Repeat2 ChevronsLeft Music2 FileAudio
import {
  $,
  $$,
  btn,
  ico,
  press,
  sheet,
  clamp,
  esc,
  paper,
  prepare,
  rect,
  line,
  dot,
  label,
  grad,
  download,
  reduce,
} from '../ui.js'
import { SR, tone, sol, synth, wav } from '../engines/intonation.js'
import { readPair, together, compareTakes, spot, bins } from '../engines/beat.js'
import { hear, halt } from '../engines/recorder.js'

const mint = '#7ef7d4',
  peach = '#ffc585',
  blue = '#93bbff',
  white = '#f7fcff'
const signed = (x) => (x > 0 ? '+' : '') + x
export function waveStrip(el, raw, colour) {
  const c = prepare(el, 224, 40, 1.6)
  for (const [i, v] of bins(raw, 56).entries()) rect(c, 4 * i, 20 - v * 17 - 1, 2.5, 2 + v * 34, 1.25, colour)
}
const length = 0.5
// The display is the sum of two pure tones, not the single voice's pitch trace.
// Draw the analytic envelope and min/max range of the *audible* PCM samples.
function oscilloscope(can, pair, samples, t = -1) {
  const w = 940,
    h = 430,
    m = 50,
    n = 840,
    center = 194,
    amp = 127,
    span = length * SR
  const c = prepare(can, w, h, 1.6)
  rect(c, 0, 0, w, h, 0, grad(c, 0, h, '#101c3e', '#18284b', '#0e1b36'))
  const light = c.createRadialGradient(435, 210, 15, 435, 210, 480)
  light.addColorStop(0, '#3575b441')
  light.addColorStop(1, '#0c1b4c00')
  rect(c, 0, 0, w, h, 0, light)
  const start = Math.max(
    0,
    Math.min(samples.length / SR - length, Math.floor(Math.max(t, 0) / length) * length),
  )
  for (let k = 0; k <= 40; k++) {
    const x = m + (n * k) / 40
    line(
      c,
      [
        [x, 40],
        [x, 356],
      ],
      k % 4 === 0 ? '#c3d4fd38' : '#c3d4fd15',
      1.15,
    )
  }
  for (let j = -4; j <= 4; j++)
    line(
      c,
      [
        [m, center + j * 38],
        [m + n, center + j * 38],
      ],
      j ? '#c3d4fd1a' : '#b0d3f984',
      1,
    )
  const top = [],
    bottom = []
  const bars = c.createLinearGradient(m, 0, m + n, 0)
  bars.addColorStop(0, '#74edcf')
  bars.addColorStop(0.4, '#8fb7ff')
  bars.addColorStop(1, '#dfa0fd')
  c.beginPath()
  for (let i = 0; i < n; i++) {
    const a = Math.round(start * SR + (span * i) / n),
      b = Math.round(start * SR + (span * (i + 1)) / n)
    let lo = 0,
      hi = 0
    for (let j = a; j < b; j++) {
      const value = samples[j] || 0
      lo = Math.min(lo, value)
      hi = Math.max(hi, value)
    }
    c.moveTo(m + i, center + (amp * lo) / 0.31)
    c.lineTo(m + i, center + (amp * hi) / 0.31)
    const env = amp * Math.abs(Math.cos(Math.PI * pair.frequency * ((i / n) * length + start)))
    top.push([m + i, center - env])
    bottom.push([m + i, center + env])
  }
  c.strokeStyle = bars
  c.lineWidth = 1.1
  c.globalAlpha = 0.94
  c.stroke()
  c.globalAlpha = 1
  c.save()
  c.shadowBlur = 13
  c.shadowColor = '#85efde'
  line(c, top, '#93e9ff', 2)
  line(c, bottom, '#a7f9d3', 2)
  c.restore()
  for (let k = 0; k <= 5; k++) {
    label(c, (start + (length * k) / 5).toFixed(1) + ' s', m + (n * k) / 5, 389, 23, '#c8e0fb', 'center', 500)
  }
  if (t >= 0) {
    const x = m + n * clamp((t - start) / length, 0, 1)
    line(
      c,
      [
        [x, 42],
        [x, 350],
      ],
      peach,
      3,
    )
    dot(c, x, 42, 7, peach)
  }
}
export function pitchRoom(score, song, goals, onBack, previous) {
  const d = sheet(
    '把兩個音調回來',
    `<div class="pitchRoom"><div class="tuneDisplay">
  <div class="targetPicks">${goals.map((id, j) => `<button class="targetPick" data-goal="${j}"><div>${j ? '偏高' : '偏低'} <strong>${sol[score.notes[id].degree]}</strong></div><span>${spot(score.notes[id])}</span></button>`).join('')}</div>
  <div class="oscStage"><canvas id="beatsWave" role="img" aria-label="兩個純音疊合半秒的波形。高低起伏越慢，兩個音越接近。"></canvas>
  <div class="tuningBar">${btn('pairHear', '聽疊音', 'AudioLines', 'primary')}${btn('singleHear', '分開聽', 'Headphones')}</div></div>
  <div class="shiftBox"><div class="between"><span>降低</span><label for="pitchShift" id="shiftDesc"></label><span>升高</span></div>
    <div class="line">${btn('slower', '降低一音分', 'Minus', 'square')}<input type="range" min="-100" max="100" step="1" id="pitchShift" aria-label="調整合成試唱的音高，單位為音分">${btn('faster', '升高一音分', 'Plus', 'square')}</div></div>
  </div>
  <div class="tuneGuide">
   <div class="mixHead"><span>${esc(song.name)}　/　${song.id}</span><h3>讓強弱起伏慢下來</h3><p>目標音和試唱音改用純音疊播。拖動滑桿，聽兩個音接近時的變化。兩個音都可調整。</p></div>
   <div class="mixReply" id="mixReply" role="status"></div>
   <div class="mixActions">${btn('mixCheck', '核對兩個音', 'Check', 'primary') + btn('mixListen', '比較全句', 'Repeat2') + btn('saveMix', '下載前後對照', 'FileAudio', '', 'hidden')}</div>
   <div class="mixFoot">100 音分為一個半音。只調整合成試唱，沒有使用麥克風。</div>
  </div></div>`,
    '',
    'pitchSheet',
  )
  const pick = (name) => $('[data-act="' + name + '"]', d)
  const choices = $$('.targetPick', d),
    slider = $('#pitchShift', d),
    can = $('#beatsWave', d),
    reply = $('#mixReply', d)
  let side = previous?.side ?? 0,
    shifts = previous?.shifts ? [...previous.shifts] : [0, 0],
    pair,
    raw,
    playing = '',
    stamp = -1,
    run = 0
  let checked = !!previous?.checked
  const data = (j) => readPair(score.notes[goals[j]], j, shifts[j])
  function silent() {
    halt()
    playing = ''
    run++
    for (const key of ['pairHear', 'singleHear', 'mixListen']) press(pick(key), false)
  }
  function details() {
    if (playing) {
      reply.innerHTML = `<b id="heardPart">${playing === 'pairHear' ? '純音疊播' : playing === 'singleHear' ? '目標音 → 調整音' : '原句 → 調整後'}</b><p>再按一次可停止。</p>`
    } else if (checked) {
      const report = [data(0), data(1)]
      reply.innerHTML = `<b>原來 → 調整後（音分）</b>${report.map((r, i) => `<div class="mixLine"><span>${i ? '偏高' : '偏低'}音</span><strong>${signed(r.before)} → ${signed(r.residual)}</strong></div>`).join('')}
    <p>${report.every((a) => a.residual === 0) ? '兩個音已對準。請聽全句的分別。' : report.every((a) => Math.abs(a.residual) <= 10) ? '兩音都相差不多於 10 音分。重聽原句和調整後的版本。' : '負數表示偏低，正數表示偏高。比較兩次與 0 的距離。'}</p>`
    } else
      reply.innerHTML = `<b>${side ? '第二個音' : '第一個音'}　·　${sol[score.notes[goals[side]].degree]}</b><p>${side ? '原本偏高，嘗試降低。' : '原本偏低，嘗試升高。'}放開滑桿可聽疊音，按「分開聽」先聽目標音。</p>`
    pick('saveMix').hidden = !checked
    pick('mixCheck').disabled = checked
    $('span', pick('mixCheck')).textContent = checked ? '已核對' : '核對兩個音'
  }
  function paint() {
    const amount = shifts[side]
    slider.value = amount
    slider.setAttribute('aria-valuetext', signed(amount) + ' 音分')
    $('#shiftDesc', d).textContent = '調整 ' + signed(amount) + ' 音分'
    choices.forEach((b, i) => press(b, i === side))
    pick('slower').disabled = amount === -100
    pick('faster').disabled = amount === 100
    pair = data(side)
    raw = together(pair)
    const desc =
      '兩個純音疊合半秒的波形。' +
      (checked ? '每秒約有 ' + pair.frequency.toFixed(2) + ' 次強弱起伏。' : '強弱起伏越慢，兩音越接近。')
    can.setAttribute('aria-label', desc)
    oscilloscope(can, pair, raw)
    details()
  }
  function pause() {
    silent()
    oscilloscope(can, pair, raw)
    details()
  }
  async function play(key) {
    const stop = playing === key
    pause()
    if (stop) return
    const ticket = run
    const note = { ...score.notes[goals[side]], duration: 0.95 }
    const list =
      key === 'pairHear'
        ? [{ text: '純音疊播', buf: raw }]
        : key === 'singleHear'
          ? [
              { text: '目標音', buf: tone(note, SR, 'voice') },
              { text: '調整音', buf: tone(note, SR, 'voice', pair.residual) },
            ]
          : [
              { text: '原句', buf: synth(score, true, goals) },
              { text: '調整後', buf: synth(score, true, goals, shifts) },
            ]
    playing = key
    press(pick(key), true)
    stamp = -1
    details()
    try {
      await hear(
        list,
        (part, t) => {
          if (ticket !== run || !d.open) return
          const txt = $('#heardPart', d)
          if (txt && txt.textContent !== part.text) txt.textContent = part.text
          if (key === 'pairHear' && !reduce() && t - stamp > 1 / 24) {
            stamp = t
            oscilloscope(can, pair, raw, t)
          }
        },
        () => {
          if (ticket === run) pause()
        },
      )
    } catch {
      if (ticket === run) {
        pause()
        reply.textContent = '未能播放，請開啟聲音後重試。'
      }
    }
  }
  function setShift(n) {
    silent()
    checked = false
    shifts[side] = clamp(n, -100, 100)
    paint()
  }
  choices.forEach(
    (b, i) =>
      (b.onclick = () => {
        silent()
        side = i
        paint()
      }),
  )
  slider.oninput = () => setShift(Number(slider.value))
  slider.onchange = () => {
    if (!playing) play('pairHear')
  }
  pick('slower').onclick = () => setShift(shifts[side] - 1)
  pick('faster').onclick = () => setShift(shifts[side] + 1)
  for (const key of ['pairHear', 'singleHear', 'mixListen']) pick(key).onclick = () => play(key)
  pick('mixCheck').onclick = () => {
    silent()
    checked = true
    paint()
  }
  pick('saveMix').onclick = () =>
    download(song.id + '-合成試唱-原句與調整後.wav', wav(compareTakes(score, goals, shifts)), 'audio/wav')
  function hide() {
    if (document.hidden) pause()
  }
  document.addEventListener('visibilitychange', hide)
  d.addEventListener(
    'close',
    () => {
      silent()
      document.removeEventListener('visibilitychange', hide)
      onBack({ side, shifts, checked })
    },
    { once: true },
  )
  paint()
}
