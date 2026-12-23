import { takeIn } from './transfer.js'
import { moodAction, moodTick, moodInput } from './reflection.js'
import {
  ui,
  byId,
  $,
  $$,
  esc,
  btn,
  ib,
  ic,
  choice,
  pad,
  layer,
  isSheet,
  sheet,
  closeSheet,
  download,
  downText,
  toast,
  sound,
  handleError,
  customSong,
} from './core.js'
import { levels, ranges, resources, discs } from './catalog.js'
import {
  stage,
  resetScene,
  renderScene,
  haltScene,
  sceneTick,
  sceneInput,
  sceneChange,
  chooseScene,
  direct,
  setSong,
  showStill,
} from './scene.js'
import { quizView, quizTick, quizAct, resetQuiz } from './quiz.js'
import { libAct, libraryView, libraryTick, libInput, libChange, libUpdate, pick } from './library.js'
import {
  editorView,
  readProject,
  editorAfter,
  editorStop,
  editorAct,
  editorInput,
  editorChange,
  editorTick,
  editorOpen,
  editorBeat,
  editorHasChanges,
  pauseForField,
} from './editor.js'
import { stopRelay } from './ensemble-room.js'
import { classScreen, initLive, liveView, liveAfter, liveAct, liveStop, liveTick } from './live.js'
const pages = {
  live: ['現場配樂', 'AudioLines'],
  scene: ['配樂試映', 'Film'],
  quiz: ['聆聽挑戰', 'Headphones'],
  library: ['唱片架', 'Disc3'],
  editor: ['剪輯室', 'Clapperboard'],
}
const inWeek =
  false
const root = byId('screen')
const fragment = location.hash.slice(1).split('-')
if (Object.hasOwn(pages, fragment[0])) ui.view = fragment[0]
if (['duet', 'ensemble'].includes(fragment[0])) ui.view = 'live'
if (/^[0-3]$/.test(fragment[1])) ui.level = +fragment[1]
if (/^[0-7]$/.test(fragment[2])) resetScene(+fragment[2])
const badge = `<span class="logoIcon" aria-hidden="true"><svg viewBox="0 0 42 42"><circle cx="21" cy="21" r="20" fill="currentColor"/><path stroke="#121015" stroke-linecap="round" stroke-width="3.2" d="M10 19v5m5.5-11v16m5.5-20v24m5.5-17v10m5.5-8v5"/></svg></span>`
const top = byId('top')
function header() {
  top.innerHTML = `<button class="brand" ${inWeek ? 'data-act="weekHome" title="返回第二週" aria-label="返回第二週"' : 'data-act="nav:scene"'}>${badge}<span><b>聲畫實驗室</b><small>${inWeek ? '‹ 第二週' : 'DD365'} <i></i> 012</small></span></button>
 <nav aria-label="活動">${Object.entries(pages)
   .filter(([k]) => k !== 'live')
   .map(([k, [label, icon]]) =>
     btn(
       'nav:' + k,
       label,
       icon,
       'tab' + ((ui.view === 'live' ? 'editor' : ui.view) === k ? ' selected' : ''),
       (ui.view === 'live' ? 'editor' : ui.view) === k ? 'aria-current="page"' : '',
     ),
   )
   .join('')}</nav>
 <div class="settings">${btn('grade', '<span>' + levels[ui.level] + '</span>' + ic('ChevronDown', 14), '', 'grade', 'aria-label="選擇學習階段，目前為' + levels[ui.level] + '"')}${btn('guide', '<span>教師手記</span>', 'BookOpen', 'guide', 'aria-label="教師手記"')}</div>`
}
function render() {
  if (ui.locked) return
  const current = document.activeElement?.dataset?.act
  const focus = document.activeElement?.matches?.(':focus-visible')
  const old = $('.rail')?.scrollLeft || 0
  header()
  document.body.dataset.view = ui.view
  document.body.classList.toggle('large', ui.view === 'scene' && stage.wide)
  root.innerHTML = {
    live: liveView,
    scene: renderScene,
    library: libraryView,
    editor: editorView,
    quiz: quizView,
  }[ui.view]()
  if (ui.view === 'editor') editorAfter()
  if (ui.view === 'live') liveAfter()
  if (ui.view === 'scene' && $('.rail')) $('.rail').scrollLeft = old
  if (current && focus)
    $$('button')
      .find((e) => e.dataset.act === current)
      ?.focus({ preventScroll: true })
  document.title = pages[ui.view][0] + '｜聲畫實驗室 · DD365 012'
}
function stop() {
  if (ui.view === 'scene') haltScene()
  else if (ui.view === 'editor') editorStop()
  else if (ui.view === 'live') liveStop()
  else sound.stop()
  if (ui.view === 'library') libUpdate()
  if (ui.view === 'quiz' && byId('blind')) render()
}
function change(v) {
  if (ui.locked || !Object.hasOwn(pages, v)) return
  if (isSheet()) closeSheet()
  stop()
  stage.wide = false
  ui.view = v
  render()
  if (v === 'scene') showStill()
  scrollTo(0, 0)
}
function film(i, k, preset) {
  editorOpen(i, k, () => change('editor'), preset)
}
function beat(p) {
  editorBeat(p, () => change('editor'))
}
const controller = {
  render,
  change,
  stop,
  pick,
  toEditor: film,
  useBeat: beat,
  jumpScene: async (k) => {
    change('scene')
    await setSong(k, { restart: true })
  },
}
const goals = [
  [
    '用動作表示快慢',
    '先聽兩張卡，用手畫一條旋律線，再選一幅圖。教師可以代學生讀出故事結局。',
    '我聽到＿＿，所以我覺得＿＿。',
  ],
  [
    '把聲音和故事連起來',
    '聽兩段配樂，指出樂器、強弱或節奏的分別。二人輪流當導演與觀眾。',
    '我把＿＿放在這個畫面，因為第＿＿秒的＿＿。',
  ],
  [
    '用兩條線索支持選擇',
    '試用同一畫面傳達兩個相反的意思。比較音色和節奏，解釋樂器在畫面中的作用。',
    '如果改用＿＿，觀眾可能會以為＿＿。',
  ],
  [
    '從聽覺證據作推論',
    '先做流行四式，再比較兩張卡的節奏、音色與織體。找出一個不足以確定風格的線索，並用真實錄音核對。',
    '在＿＿秒，＿＿聲部以＿＿進入，與另一段的＿＿形成對照。',
  ],
]
function grade() {
  stop()
  sheet(
    '選擇學習階段',
    `<p>選擇後會調整聆聽題組、選項數目和提示。已開始的挑戰將重新開始。</p><div class="gradeOptions">${levels.map((t, i) => `<button data-act="gradeSet:${i}" class="gradeOption${ui.level === i ? ' on' : ''}" ${choice(i === ui.level)}><strong>${t}</strong><span><b>${goals[i][0]}</b><small>${ranges[i]}　·　${[2, 3, 4, 4][i]} 選 1</small></span>${ic(ui.level === i ? 'CircleCheck' : 'Circle', 21)}</button>`).join('')}</div>`,
  )
}
function guide() {
  stop()
  const l = ui.level
  sheet(
    '教師手記',
    `<div class="notes">
 <div class="lessonBadge"><div><small class="eyebrow">${levels[l]}　/　${ranges[l]}</small><h3>${goals[l][0]}</h3></div>${btn('grade', '轉換階段', 'ChevronDown', 'textBtn')}</div>
 <p>${goals[l][1]}</p>
 ${__CLASS_PDF__ ? `<a class="btn guidePdf" href="${process.env.NEXT_PUBLIC_BASE_PATH}/work/resources/${__CLASS_PDF__}" target="_blank" rel="noopener noreferrer">${ic('BookOpen')}開啟圖卡及工作紙　PDF</a><small class="hint">每組列印第 3 至 5 頁。按「聆聽挑戰」的「自選圖卡」選擇已派發的卡號。</small>` : ''}<blockquote>${goals[l][2]}</blockquote>
 <div class="lessonPlan">${[
   [
     '03',
     '無聲開場',
     '展示碼頭，請學生先猜她在等誰。打開「心情盲測」，看兩次畫面相同的短片，比較感受。',
     'scene',
   ],
   ['07', '先聽後選', '每組投票選卡，說出一項可以重聽核實的線索，再比較另一個版本。', 'quiz'],
   ['08', '二人導演', '一人選結局和配樂，標記關鍵一秒。另一人只看畫面、聽音樂，解說自己的推斷。', 'scene'],
   [
     '12',
     '剪出新意思',
     '用三個鏡頭剪一段短片。在樂器進入的位置換鏡，再把換鏡提前兩秒，請同學比較。',
     'editor',
   ],
   ['05', '回看與修訂', '請學生說出一個可核對的聲音、它與畫面的關係，以及下一次會改動的地方。', null],
 ]
   .map(
     ([n, h, p, view]) =>
       `<div><time>${n} 分</time><div><b>${h}</b><p>${p}</p></div>${view ? ib('nav:' + view, '進入' + pages[view][0], 'ArrowUpRight') : ''}</div>`,
   )
   .join('')}</div>
 <details><summary>香港課程與文憑試的關係</summary>
 <p>初小可辨認快慢、強弱和音色，並以動作或圖畫表達感受。高小可用音樂元素評論情緒。《音樂科課程指引》附錄六以電影配樂和故事創作示範第二學習階段的教學。</p>
 <p>初中可討論曲風、文化、電影音樂和音響效果。高中一般音樂活動的建議亦涉及影像與歌曲的關係。</p>
 <p>高中選修科的本地及西方流行音樂列明當代節奏藍調、硬搖滾、嘻哈、流行抒情歌曲。其餘卡片中，鋼琴圓舞曲、弦樂四重奏、古箏及二胡可協助入門比較。爵士樂、巴薩諾瓦、雷鬼樂和浩室舞曲用於延伸聆聽。</p>
 <p>2027 年文憑試卷一佔全科 50%，包括西方古典音樂 24%、中國器樂 12%、粵劇音樂 6%、本地及西方流行音樂 8%。卷二演奏佔 30%，卷三創作佔 20%。本室沒有涵蓋粵劇、所有指定曲目或完整演奏要求。剪輯活動屬課堂延伸，請勿將生成樂段當作學生原創作品提交。</p>${resources.map(([t, url, summary]) => `<a target="_blank" rel="noopener noreferrer" href="${url}">${t} ${ic('ArrowUpRight', 14)}<small>${summary}</small></a>`).join('')}</details>
 <details><summary>評賞準則與生成音樂的限制</summary>
 <p>每項 0 至 2 分。0 分代表未展示，1 分代表提及但未能說明，2 分代表能用例子支持。三項分別是聽到的音樂證據、聲音如何改變故事、根據回饋作出有理據的修訂。情緒選擇沒有標準答案。</p>
 <p>曲風、樂種和音色可以重疊。挑戰的配對代表這批選段的主要特徵。若學生能提出合適的替代理解，應聽取理據。生成式人工智能可能混合編制或加入人聲。請用樂譜及具來歷的演奏錄音核對音色和風格。</p>
 <p>例如二胡卡有撥弦伴奏，弦樂卡未能證明演奏人數，抒情歌以伴奏呈現，當代節奏藍調和嘻哈可有人聲片段。可在唱片架打開每張卡的延伸資料。</p><p>開啟唱片圖卡底部的雙段盲聽，選擇兩段的起點。可用獲准使用的課堂錄音取代其中一段。收集兩項聆聽證據後才展示來源。錄音暫存於本頁，關閉對照視窗便會移除。</p></details>
 <details><summary>全班配樂展</summary><p>演奏台的「作品」可以交出演奏檔。每組只交一份，無須把相片和影片交給老師。點選「同學盲聽」中的「全班配樂展」，一次選取最多 40 份演奏。先用示例 01 和 02 比較電車鈴是在換鏡前還是換鏡後響起。</p><p>所有人須使用相同的鏡頭長度。各份演奏會配上老師的畫面及原曲。將白線移到關鍵一刻，接力試聽同一段，再選兩份讓全班盲聽。</p><p>下課前按「另存全班」，把本班演奏、選取的代號和試聽位置合併成一份 JSON 檔。下一課開啟同一段短片，在空白的全班配樂展按「收集演奏」，只選該檔案。已有作品時不會自動覆蓋或合併。全班檔不含投票或影片，請另存聲畫筆記及自製的剪輯工程。</p></details>
 <details><summary>現場配樂及同學盲聽</summary><p>從配樂試映按「現場配樂」。先看甲版，再由乙版選取一個畫面轉折。試在轉折前後各放一次聲音，畫出原曲的強弱線，比較兩次效果。亦可在剪輯室使用自己的素材。</p><p>請兩人交換作品，一人盲聽，另一人記錄證據。可用「第幾秒聽到甚麼？假如遲一秒才響起，畫面有何不同？」引導討論。原曲和鏡頭保持一致，兩版只改變演奏與強弱。演奏台不會錄取麥克風聲音。</p><p>聽到影響感受的聲音時，按「記下這一刻」。每段保留最後一次標記。揭曉後點選時間，兩版可重聽同一小段。顯示的只是最接近的起音和原曲音量設定，學生亦可指出持續聲、休止或畫面造成的感受。</p><p>「下載聲畫筆記」把定格、班級票數、聲音和文字摘要放到同一張圖卡。課堂紀錄會保留完整文字。</p></details>
 <details><summary>離線使用及檔案處理</summary><p>使用電腦、平板或手機的瀏覽器開啟。若裝置的檔案預覽不能執行網頁，可由校內靜態網站提供本頁。首次播放需按鍵。電腦可按空格鍵播放或暫停，按 ESC 關閉對話框。</p>
 <p>只有點選參考連結時才會開啟外部網頁。學生素材、答題記錄及剪輯只在瀏覽器記憶體處理。第二週合輯可按指示從光學暗房或夜航紙鳥接收作品。重新整理前請匯出作品或儲存工程。只選用獲准使用的圖片及影片，避免包含學生個人資料。</p>
 <p>24 段示範音樂由 Suno 生成，經 Studio 匯出。「我的四拍循環」在本機合成。程式碼採用 MIT 授權，音樂、插畫、標誌及第三方元件另列。分享前請核實素材的使用權。</p></details>
 <div class="actions">${__TUNER__ ? `<a class="btn" href="${process.env.NEXT_PUBLIC_BASE_PATH || '/'}?view=tuner#M01Q" target="_blank" rel="noopener noreferrer">${ic('Music2')}重聽那一拍</a>` : ''}${btn('log', '下載本課紀錄', 'FileDown', 'btn', ui.notes.length ? '' : 'disabled')}</div>
 <small class="hint">已完成的聆聽挑戰、心情盲測、雙段盲聽、導演任務及同學盲聽會列入本課紀錄。</small>
 </div>`,
    { cls: 'guideSheet' },
  )
}
async function act(cmd, el) {
  const [a, b, d] = cmd.split(':')
  if (ui.locked && !['cancelRender'].includes(a)) return
  if (await liveAct(a, b, d, controller, el)) return
  if (a === 'weekHome') {
    if (editorHasChanges() || ui.notes.length) {
      sheet(
        '返回第二週？',
        '<p>返回後會離開本頁。請先儲存工程及下載需要的課堂紀錄。</p><div class="actions end">' +
          btn('close', '留在本頁', 'ChevronLeft', 'btn') +
          btn('leaveWeek', '返回第二週', 'ArrowRight', 'btn accent') +
          '</div>',
      )
    } else location.assign('/')
    return
  }
  if (a === 'leaveWeek') {
    location.assign('/')
    return
  }
  if (a === 'close') {
    closeSheet()
    return
  }
  if (a === 'nav') {
    change(b)
    return
  }
  if (a === 'grade') {
    grade()
    return
  }
  if (a === 'gradeSet') {
    if (ui.level !== +b) {
      ui.level = +b
      resetQuiz()
    }
    closeSheet()
    render()
    return
  }
  if (a === 'guide') {
    guide()
    return
  }
  if (a === 'log') {
    downText(ui.notes.join('\n\n———\n\n'), 'DD365-012-本課紀錄.txt')
    return
  }
  if (await libAct(a, b, d, controller)) return
  if (await editorAct(a, b, d, controller, el)) return
  if (ui.view === 'scene') {
    if (await moodAction(a, b, controller)) return
    if (await direct(a, b, controller)) return
    await chooseScene(a, b, controller)
  }
  if (ui.view === 'quiz') await quizAct(a, b, controller)
}
document.addEventListener('click', (e) => {
  const button = e.target.closest('[data-act]')
  if (button && !button.disabled) {
    act(button.dataset.act, button).catch(handleError)
  }
  if (e.target === layer() && layer().dataset.lock !== '1') {
    let rect = layer().getBoundingClientRect()
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)
      closeSheet()
  }
})
layer().addEventListener('cancel', (e) => {
  e.preventDefault()
  if (layer().dataset.lock !== '1') closeSheet()
})
document.addEventListener('pointerdown', pauseForField)
document.addEventListener('focusin', pauseForField)
document.addEventListener('input', (e) => {
  if (ui.locked) return
  if (e.target.id === 'reasonText' && stage.game) stage.game.explain = e.target.value
  sceneInput(e)
  moodInput(e)
  libInput(e)
  editorInput(e)
})
document.addEventListener('change', (e) => {
  if (ui.locked) return
  Promise.all([sceneChange(e), libChange(e), editorChange(e, controller)]).catch(handleError)
})
document.addEventListener('keydown', (e) => {
  if (
    e.repeat ||
    ui.locked ||
    e.metaKey ||
    e.altKey ||
    e.ctrlKey ||
    e.target.closest('button,input,select,textarea,summary,a')
  )
    return
  if (e.key === 'Escape' && document.body.classList.contains('watchFilm')) $('[data-act=watch]')?.click()
  if (e.key === 'Escape' && stage.wide && !isSheet()) act('toggleWide').catch(handleError)
  if (e.code !== 'Space') return
  const player = isSheet() ? $('#sheet .mainPlay,#sheet #beats [data-act="hearBeat"]') : $('.mainPlay', root)
  if (player) {
    e.preventDefault()
    player.click()
  }
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden && byId('enStage')) return stopRelay()
  if (document.hidden && !ui.locked && sound.playing) {
    if (ui.view === 'live' && isSheet() && byId('blindView')) {
      $('#sheet .mainPlay[data-mode=Pause]')?.click()
      return
    }
    if (!isSheet()) stop()
    else {
      let p = $('#sheet .mainPlay,#sheet #beats [data-act="hearBeat"]')
      if (p) p.click()
      else sound.stop()
    }
  }
})
function frame() {
  if (!ui.locked) {
    sceneTick()
    moodTick()
    libraryTick()
    quizTick()
    editorTick()
    liveTick()
  }
  requestAnimationFrame(frame)
}
if (ui.view === 'live') initLive(['duet', 'ensemble'].includes(fragment[0]), fragment[1] === 'b')
render()
if (fragment[0] === 'ensemble') classScreen()
if (ui.view === 'scene') showStill()
if (process.env.NEXT_PUBLIC_BASE_PATH && ui.view === 'editor') {
  const fromLesson = takeIn(
    ['night', 'light'],
    async (file, kind) => {
      if (!(await readProject(file, controller))) throw Error()
      await act('perform')
      toast(
        kind === 'night'
          ? '已接收星光航線。切換甲乙版，比較鐘琴和木琴。'
          : '已接收放映室的兩幅像。試把聲音移到換鏡之前。',
      )
    },
    (message) => {
      ui.locked = false
      toast(message)
    },
  )
  if (fromLesson) {
    ui.locked = true
    toast('正在接收上一節的作品…')
  }
}
requestAnimationFrame(frame)
