// Standalone one-bar retry. Its audio is temporary and never replaces the
// original performance, even if playback, permission or import is interrupted.
import { $, $$, btn, sheet, getFile, clamp, coords } from './ui.js'
import { barExcerpt, clip, contour, estimateStart, review, synth, sol } from './engines/intonation.js'
import { hear, singNow, decode, halt } from './engines/recorder.js'
import { renderBar } from './engines/score-detail.js'
export function rehearse(a, source) {
  const n = a.score.notes[a.which]
  const score = barExcerpt(a.score, n.bar),
    demo = synth(score)
  if (!score.notes.some((n) => n.midi)) return
  const raw = clip(a.raw, score.start + a.offset, score.length)
  const original = raw ? { frames: a.frames, raw, offset: score.start + a.offset } : null
  let take = null,
    at = score.notes.findIndex((z) => z.parent === a.which),
    session = 0,
    busy = ''
  const d = sheet(
    '重練第 ' + (n.bar + 1) + ' 小節',
    `
  <div class="practiceIntro"><span>${score.bpm} BPM　·　${score.beats}/4 拍</span><b id="barStatus" role="status">先聆聽，再唱一小節。</b></div>
  <canvas id="barTrace" aria-label="小節音高比較。橫軸為拍子，縱軸為音分偏差。"></canvas>
  <div class="captionBar"><span>每個音以該音的目標音高為 0，範圍 ±100 音分。</span><span>綠帶 ±35 音分</span></div>
  <div id="barReport"></div>
  <div class="barControls">${btn('phrasePlay', '示範', 'Play')}${btn('phraseOld', '聽原唱', 'Headphones')}${btn('phraseBoth', '前後比較', 'Repeat2')}${btn('phraseStop', '停止', 'Square', 'dark')}</div>
  <p class="subtle">請獨自清唱，建議戴上耳機。選一拍，可比較兩次的音高變化。重唱只保留在本視窗。關閉視窗後，原有四小節保持不變。</p>`,
    btn('phraseLoad', '匯入一節', 'FileAudio') + btn('phraseRecord', '錄製這一節', 'Mic', 'primary'),
    'barPractice',
  )
  const chart = $('#barTrace', d),
    output = $('#barStatus', d)
  const key = (k) => $('[data-act=phrase' + k + ']', d)
  const summary = (o) => (!o ? '—' : o.diff == null ? o.status : (o.diff > 0 ? '+' : '') + o.diff)
  function paint(time = -1) {
    renderBar(chart, score, original, take, at, time)
  }
  function refresh() {
    if (!d.open) return
    key('Old').hidden = !raw
    key('Both').hidden = !take
    $('span', key('Both')).textContent = raw ? '前後比較' : '示範再重唱'
    $('span', key('Old')).textContent = source
    key('Stop').hidden = !busy
    for (let name of ['Play', 'Old', 'Both', 'Load', 'Record']) key(name).disabled = !!busy
    const row = (label, refs, cls) =>
      `<div class="barRow ${cls}" style="--nn:${score.notes.length}"><b>${label}</b>${score.notes.map((z, i) => `<button data-note="${i}" aria-pressed="${i === at}" aria-label="第 ${z.beat + 1} 拍 ${sol[z.degree]} ${label} 偏差 ${summary(refs[i])}">${summary(refs[i])}</button>`).join('')}</div>`
    const first = original ? review(score, original.frames, original.offset) : null
    $('#barReport', d).innerHTML =
      `<div class="barRow beatNames" style="--nn:${score.notes.length}"><b>音分</b>${score.notes.map((z) => `<span>${sol[z.degree]}</span>`).join('')}</div>` +
      (first ? row(source, first, 'phaseBefore') : '') +
      (take ? row('重唱', take.report, 'phaseAfter') : '')
    $$('[data-note]', d).forEach((b) => (b.onclick = () => select(+b.dataset.note)))
    paint()
  }
  function select(i) {
    if (busy) return
    at = i
    const n = score.notes[i]
    const a0 = original ? review(score, original.frames, original.offset)[i] : null
    output.textContent =
      '第 ' +
      (n.beat + 1) +
      ' 拍 ' +
      sol[n.degree] +
      (a0 ? '　' + summary(a0) : '') +
      (take ? ' → ' + summary(take.report[i]) : '')
    refresh()
  }
  chart.onclick = (e) => {
    const [x] = coords(e, chart, 920, 354)
    const t = clamp((x - 82) / 818, 0, 0.99999) * score.length
    select(
      Math.max(
        0,
        score.notes.findIndex((n) => n.at + n.duration > t),
      ),
    )
  }
  function stop(message = '已停止') {
    session++
    halt()
    busy = ''
    output.textContent = message
    refresh()
  }
  function fail(e, id) {
    if (!d.open || id !== session) return
    stop(e?.name === 'NotAllowedError' ? '未取得麥克風權限。可匯入一小節清唱錄音。' : '未能偵測聲音。請嘗試匯入一小節清唱錄音。')
  }
  async function play(which) {
    if (busy) return
    const parts = []
    if (which === 'play' || !raw) parts.push({ buf: demo, label: '示範' })
    if (which !== 'play' && raw) parts.push({ buf: raw, label: source })
    if (which === 'both' && take) parts.push({ buf: take.buf, label: '重唱' })
    busy = which
    refresh()
    const id = ++session
    let prior = -1
    try {
      await hear(
        parts,
        (p, t) => {
          if (id !== session || !d.open) return
          output.textContent =
            p.label + '　' + (1 + Math.min(score.beats - 1, Math.floor(t / score.spb))) + ' / ' + score.beats
          if (Math.abs(prior - t) > 0.024) {
            paint(t)
            prior = t
          }
        },
        () => {
          if (id === session && d.open) stop('再聽一次，留意起音。')
        },
      )
    } catch (e) {
      fail(e, id)
    }
  }
  function receive(buf, id) {
    if (!d.open || id !== session) return
    const frames = contour(buf)
    const offset = estimateStart(frames, score)
    const clip0 = clip(buf, offset, score.length)
    if (!clip0) return stop('未能對齊，請重唱。')
    take = { frames, offset, buf: clip0, report: review(score, frames, offset) }
    stop(take.report.some((o) => o.diff != null) ? '已加入重唱。請選一拍比較。' : '未能偵測穩定的音高。請再唱一次。')
  }
  key('Play').onclick = () => play('play')
  key('Old').onclick = () => play('old')
  key('Both').onclick = () => play('both')
  key('Stop').onclick = () => stop()
  key('Record').onclick = async () => {
    if (busy) return
    busy = 'record'
    refresh()
    const id = ++session
    output.textContent = '等候麥克風權限…'
    try {
      await singNow(
        score,
        (t) => {
          if (!d.open || session !== id) return
          output.textContent =
            t < 0
              ? '預備　' + clamp(Math.ceil(-t / score.spb), 1, score.beats)
              : '重唱　' + clamp(1 + Math.floor(t / score.spb), 1, score.beats) + ' / ' + score.beats
          if (t >= 0) paint(t)
        },
        (buf) => receive(buf, id),
        (e) => fail(e, id),
      )
    } catch (e) {
      fail(e, id)
    }
  }
  key('Load').onclick = () => {
    const token = ++session
    getFile(
      'audio/*,.wav,.m4a,.mp3',
      async (f) => {
        if (token !== session || !d.open) return
        busy = 'load'
        refresh()
        try {
          receive(await decode(f), token)
        } catch (e) {
          fail(e, token)
        }
      },
      16e6,
    )
  }
  const visibility = () => {
    if (document.hidden && d.open) stop('已暫停。')
  }
  document.addEventListener('visibilitychange', visibility)
  d.addEventListener(
    'close',
    () => {
      session++
      halt()
      take = null
      document.removeEventListener('visibilitychange', visibility)
    },
    { once: true },
  )
  refresh()
}
