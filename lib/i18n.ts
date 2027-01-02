import type { KeptButton, KeptState } from './kept-work'

// Every string the app shows, in both languages. Add a key to both; TypeScript reports one that is missing.

export type Locale = 'zh-HK' | 'en'

const zhHK = {
  loading: '正在準備課堂材料…', loadFailed: '未能載入課堂材料，請檢查連線。', retry: '重新載入', needsJs: '請啟用 JavaScript 再試。',
  back: '返回 {brand}',
  credit: 'AI 額度 剩 {percent}%',
  source: '在 GitHub 查看原始碼',
  newTab: '（在新分頁開啟）',
  promptLabel: '想問 AI 甚麼？',
  send: '傳送',
  stop: '停止',
  answer: '回應',
  aiCheck: 'AI 可能會出錯，使用前請先核對。',
  noCredit: '你現在沒有可用的 AI 額度',
  creditPage: '查看你的額度和原因',
  copyApp: '你可以在 GitHub 複製這個 App，用自己的 AI 服務（網址、金鑰和模型）執行。',
  aiPaused: 'AI 暫時停用',
  aiPausedWhy: '本網站這個月的 AI 預算已經用完，下個月會恢復。',
  aiOff: '這裏尚未開通 AI。',
  answerUnusable: 'AI 的回應不完整或不合用，請再試一次。',
  rateLimited: '太頻密，請稍後再試',
  usageUnavailable: '用量服務暫時未能使用，請稍後再試。',
  accountInactive: '這個帳戶已停用。',
  reload: '登入已過期，請重新載入頁面。',
  checkInput: '請檢查你輸入的內容：可能沒有填寫，或者太長。',
  error: '出現問題，請再試一次。',
  filesLabel: '附加檔案（可以不加）',
  filesKinds: '圖片、PDF、Word、PowerPoint 和 Excel（新舊版本）、RTF、OpenDocument、Pages、Keynote、Numbers、影片、文字檔，或整個資料夾。大小和數目不限。影片只看畫面，不聽聲音。',
  filesPrivacy: '檔案內容會傳送到 AI 服務。請先遮蓋學生的姓名和其他個人資料。',
  chooseFiles: '選擇檔案',
  chooseFolder: '選擇資料夾',
  dropFiles: '也可以把檔案或資料夾拖到這裏。',
  filesChosen: '已選 {count} 個檔案。AI 只知道編號，不知道檔案名稱，除非你在問題中寫出名稱。',
  removeFile: '移除 {name}',
  removeAllFiles: '全部移除',
  readingFiles: '正在讀第 {file} 個檔案，共 {files} 個。',
  notesOnFiles: '檔案較多，AI 會分開閱讀，已讀完 {notes} 部分。',
  filesUnreadable: '所選的檔案全部未能讀取，所以沒有問 AI。原因寫在每個檔案旁邊。',
  whyEmpty: '在這個檔案裏找不到可以讀取的文字或圖片。',
  whyUnsupported: '不支援這種檔案。如果是文件，請先存成 PDF；如果是壓縮檔，請先解壓，再加入裏面的檔案。',
  whyOldOffice: '這個檔案用了 1997 年之前的 Office 格式。請先用 Word、Excel 或 PowerPoint 開啟，再另存為新的格式或 PDF。',
  whyPassword: '這個檔案有密碼。請先移除密碼。',
  whyDamaged: '檔案損壞，或未能讀完。',
  whyPicture: '這個瀏覽器打不開這種圖片。請先存成 JPEG 或 PNG。',
  whyVideo: '這個瀏覽器播放不到這段影片。請先轉成 MP4（H.264）。',
  openFrom: '請由 {brand} 進入',
  openLink: '前往 {brand} 打開這個 App',
  notConfigured: '這個 App 尚未完成設定',
  whyNoText: '在這個檔案裏找不到文字，而這種檔案裏的圖片不會讀。如果有圖片，請先存成 PDF。',
  whyOldIwork: '這個檔案用了 2013 年之前的 Pages、Keynote 或 Numbers 格式。請先用較新的版本開啟並儲存，或者存成 PDF。',
  whySound: '這是錄音或音樂。這裏的 AI 只會讀和看，不會聽。',
  whyGoogle: '這只是 Google 文件的連結，裏面沒有內容。請先在 Google 下載為 Word、Excel、PowerPoint 或 PDF。',
  whyGoogleLink: '這只是 Google 服務的連結，裏面沒有內容。請先在 Google 開啟，再把需要的內容存成 PDF 或截圖。',
  whyTooLong: '這個檔案的文字太多，未能讀完。請先分成幾個較小的檔案。',
}

export type Key = keyof typeof zhHK

const en: Record<Key, string> = {
  loading: 'Preparing the activity…', loadFailed: 'Check the connection and try again.', retry: 'Reload', needsJs: 'Enable JavaScript and try again.',
  back: 'Back to {brand}',
  credit: 'AI credit {percent}% left',
  source: 'View the source on GitHub',
  newTab: ' (opens in a new tab)',
  promptLabel: 'What would you like to ask the AI?',
  send: 'Send',
  stop: 'Stop',
  answer: 'Answer',
  aiCheck: 'AI can be wrong. Check the answer before you use it.',
  noCredit: 'You have no AI credit to use at the moment',
  creditPage: 'See your credit, and why',
  copyApp: 'You can copy this app from GitHub and run it with your own AI service (its address, key and model).',
  aiPaused: 'AI is paused for now',
  aiPausedWhy: 'This site\'s AI budget for this month is used up; it comes back next month.',
  aiOff: 'AI is not switched on here yet.',
  answerUnusable: 'The AI\'s answer was incomplete or could not be used. Please try again.',
  rateLimited: 'Too many requests. Please try again shortly.',
  usageUnavailable: 'The usage service is not available at the moment. Please try again shortly.',
  accountInactive: 'This account is not active.',
  reload: 'Your session has expired. Please reload the page.',
  checkInput: 'Please check what you entered: something is missing or too long.',
  error: 'Something went wrong. Please try again.',
  filesLabel: 'Add files (optional)',
  filesKinds: 'Pictures, PDF, Word, PowerPoint and Excel (old and new), RTF, OpenDocument, Pages, Keynote, Numbers, videos, text files, or a whole folder. Any size and any number. A video is watched, not listened to.',
  filesPrivacy: 'What is in the files is sent to the AI service. Cover the names and other personal details of pupils first.',
  chooseFiles: 'Choose files',
  chooseFolder: 'Choose a folder',
  dropFiles: 'You can also drop files or a folder here.',
  filesChosen: 'Files chosen: {count}. The AI knows them by their numbers, and by name only if you write the name in your question.',
  removeFile: 'Remove {name}',
  removeAllFiles: 'Remove all',
  readingFiles: 'Reading file {file} of {files}.',
  notesOnFiles: 'There is a lot to read, so the AI reads it in parts. Parts read so far: {notes}.',
  filesUnreadable: 'None of the files could be read, so the AI was not asked. The reason is beside each file.',
  whyEmpty: 'No text or picture that can be read was found in this file.',
  whyUnsupported: 'This kind of file cannot be read. If it is a document, save it as a PDF first. If it is a zip or another archive, unpack it first and add the files in it.',
  whyOldOffice: 'This file is in a format of Office from before 1997. Open it in Word, Excel or PowerPoint first, and save it in the new format or as a PDF.',
  whyPassword: 'This file has a password. Remove the password first.',
  whyDamaged: 'The file is damaged, or could not be read to its end.',
  whyPicture: 'This browser cannot open this kind of picture. Save it as JPEG or PNG first.',
  whyVideo: 'This browser cannot play this video. Convert it to MP4 (H.264) first.',
  openFrom: 'Please open this app from {brand}',
  openLink: 'Open this app from {brand}',
  notConfigured: 'This app is not set up yet',
  whyNoText: 'No text was found in this file, and pictures in this kind of file are not read. If it has some, save it as a PDF first.',
  whyOldIwork: 'This file is in a format of Pages, Keynote or Numbers from before 2013. Open and save it in a newer version first, or save it as a PDF.',
  whySound: 'This is a sound recording or music. The AI here reads and looks, but does not listen.',
  whyGoogle: 'This is only a link to a Google file, with nothing in it. Download it from Google as Word, Excel, PowerPoint or PDF first.',
  whyGoogleLink: 'This is only a link to something at Google, with nothing in it. Open it there first, and save what you need as a PDF or a screenshot.',
  whyTooLong: 'There is more text in this file than can be read. Split it into smaller files first.',
}

const messages: Record<Locale, Record<Key, string>> = { 'zh-HK': zhHK, en }

/**
 * The first language in an Accept-Language header (browsers list them by preference) that the app knows, else Chinese.
 * Cantonese, which has a tag of its own (`yue`), is Chinese here.
 */
export function localeFrom(acceptLanguage: string | null): Locale {
  const known = (acceptLanguage ?? '').split(',').map((s) => /^\s*(zh|yue|en)\s*(?:[-;]|$)/i.exec(s)?.[1].toLowerCase())
  return known.find(Boolean) === 'en' ? 'en' : 'zh-HK'
}

/** The text for `key` in `locale`, with `{name}` placeholders filled from `values`. */
export function t(locale: Locale, key: Key, values: Record<string, string> = {}): string {
  return messages[locale][key].replace(/\{(\w+)\}/g, (m, name: string) => values[name] ?? m)
}

/**
 * What an app that keeps work (lib/kept-work.ts) says of it: each state, each button with what it asks first, and the two of the choice
 * in `two`. The button is the one that `button()` gives.
 */
export const keptWords: Record<KeptState | KeptButton | `${KeptButton}Ask` | 'elsewhereAsk' | 'chooseHere' | 'chooseAccount', Record<Locale, string>> = {
  off: { 'zh-HK': '作品只留在本頁。離開前請儲存作品檔。', en: 'Work stays on this page. Save a file before leaving.' },
  unseen: {
    'zh-HK': '你的 365 帳戶內有這個 App 的作品，但暫時未能載入，本頁會再嘗試。如已在本頁開始寫，請先儲存作品檔。',
    en: 'Your 365 account has work from this app, but it could not be loaded yet. This page will try again. If you have already started writing here, save a file first.',
  },
  left: {
    'zh-HK': '你的 365 帳戶內仍有這個 App 的作品。本頁之後的更改不再保留，離開前請儲存作品檔。',
    en: 'Your 365 account still has work from this app. Changes on this page are no longer kept. Save a file before leaving.',
  },
  saving: { 'zh-HK': '正在保留…', en: 'Keeping…' },
  kept: { 'zh-HK': '已保留在這部裝置。請不時儲存作品檔作備份。', en: 'Kept on this device. Save a file now and then as a backup.' },
  both: { 'zh-HK': '已保留在這部裝置和你的 365 帳戶。請不時儲存作品檔作備份。', en: 'Kept on this device and in your 365 account. Save a file now and then as a backup.' },
  account: { 'zh-HK': '已保留在你的 365 帳戶，這部裝置沒有副本。', en: 'Kept in your 365 account, with no copy on this device.' },
  two: {
    'zh-HK': '這裏的作品與 365 帳戶內的不同。請選擇繼續使用哪一份；另一份會被取代，請先儲存作品檔。',
    en: 'The work here and the work in your 365 account differ. Choose which one to go on with. It replaces the other, so save a file first.',
  },
  failed: { 'zh-HK': '未能保留。離開前請儲存作品檔。', en: 'Your work could not be kept. Save a file before leaving.' },
  elsewhere: {
    'zh-HK': '保留的作品已在另一個分頁改動，本頁不再自動保留。請儲存作品檔，或重新載入。',
    en: 'The kept work was changed in another tab, so this page keeps no more. Save a file, or reload.',
  },
  elsewhereAsk: {
    'zh-HK': '這個瀏覽器保留的可能是另一分頁較新的作品。要刪除那份作品嗎？請先儲存本頁的作品檔。',
    en: 'This browser may have newer work from another tab. Delete that copy? Save a file of this page first.',
  },
  unreadable: {
    'zh-HK': '未能讀取之前保留的作品。如要重新保留，請先刪除它。',
    en: 'The work that was kept cannot be read. To start again, delete it first.',
  },
  keep: { 'zh-HK': '在這部裝置保留', en: 'Keep on this device' },
  keepAsk: {
    'zh-HK': '請只在自己的裝置上保留。下次在這個瀏覽器開啟時，作品會自動出現。使用同一帳戶的人會看到它，這個網站的其他 App 亦可讀取，所以不要寫下私人資料。瀏覽器可能會清除作品，請另存作品檔作備份。',
    en: 'Only on your own device. Your work will be here the next time you open this page in this browser. Anyone who uses the same account will see it, and other apps on this website can read it, so write nothing private. The browser may clear it: save a file as a backup.',
  },
  keepBoth: { 'zh-HK': '在這部裝置及 365 帳戶保留', en: 'Keep here and in my 365 account' },
  keepBothAsk: {
    'zh-HK': '作品會保留在這部裝置，並存入你的 365 帳戶，讓你在其他裝置繼續。請只在自己的裝置上這樣做。使用同一帳戶的人會看到並可更改它，這個網站的其他 App 亦可讀取，營運 365 的人員技術上亦能讀取，所以不要寫下私人資料。作品會一直保留，直至你在這裏或 365 的「設定」刪除。請另存作品檔作備份。',
    en: 'Your work is kept on this device and in your 365 account, so that you can go on with it on another one. Only on your own device. Anyone who uses the same account can see and change it, other apps on this website can read it, and so can the people who run 365, so write nothing private. It stays until you delete it here or in the settings of 365. Save a file as a backup.',
  },
  forget: { 'zh-HK': '不再保留', en: 'Stop keeping' },
  forgetAsk: {
    'zh-HK': '要刪除這部裝置上保留的作品嗎？本頁的作品不受影響，離開前請儲存作品檔。',
    en: 'Delete the work kept on this device? What is on this page stays. Save a file before leaving.',
  },
  forgetHere: { 'zh-HK': '從這部裝置移除', en: 'Remove from this device' },
  forgetHereAsk: {
    'zh-HK': '要移除這部裝置上的副本嗎？365 帳戶內的作品會保留。',
    en: 'Remove the copy on this device? The work in your 365 account stays.',
  },
  forgetAccount: { 'zh-HK': '從 365 帳戶刪除', en: 'Delete from my 365 account' },
  forgetAccountAsk: {
    'zh-HK': '要刪除 365 帳戶內的作品嗎？本頁的作品不受影響，離開前請儲存作品檔。',
    en: 'Delete the work in your 365 account? What is on this page stays. Save a file before leaving.',
  },
  chooseHere: { 'zh-HK': '用這裏的作品', en: 'Use the work here' },
  chooseAccount: { 'zh-HK': '用 365 帳戶的作品', en: 'Use the one in my account' },
}

// The two languages of the shared desk and the authored task prompts.
export const dd365Texts = {
  'zh-HK': {
    leadIn: '課堂安排',
    clarify: '學生卡住時',
    exitCheck: '離堂前',
    planExtra: '按時長帶領、追問及評估',
    overlayTrial: '開啟疊圖實驗',
    notebookName: '我的練習',
    bookName: '插圖冊',
    practiceHint: '插圖冊與練習答案分開儲存。核對和解析不會傳給老師。',
    numberScope: '派題會帶入這組數值。筆畫、練習和答案不會傳送。',
    customActivity: '按題目所示的數值推算，只改一項數值再比較。',
    storyName: '紙偶故事',
    filmName: '剪接室電影',
    storySeparate: '故事和電影分開儲存。請返回相應的片場開啟作品。',
    alsoOpen: '還有另一份作品未儲存',
    evidenceFull: '證據欄空間不足。請先縮短原有文字。',
    useReading: '帶入這次觀察',
    quick: '回答',
    lab: '探究',
    labTitle: '我的探究',
    lessonPlan: '教師教案',
    planPrint: '預覽及下載教案',
    coaching: '帶領方法',
    tryLocal: '另開學生頁試做',
    openPrompt: '回到題目',
    drafts: '尚未儲存的回答',
    myTask: '老師的題目',
    otherStep: '切換題目',
    optional: '選填',
    moreEvidence: '補充做法和證據',
    returnFile: '請經老師指定的渠道交回這份 PDF。',
    checkProject: '請到「下載項目」查看最新的作品檔。若已取消，請重新儲存。',
    checkResponse: '請先在「下載項目」找到這份功課 PDF。取消了下載？請再試一次。',
    confirmed: '已找到作品檔',
    confirmPdf: '已找到這份 PDF',
    stillWorking: '尚未儲存',
    checked: '已確認保留這個版本。',
    returnNotice: '請將這份 PDF 交給老師。',
    noAuto: '離開前請儲存進度。下次按「開啟舊作」選取作品檔。',
    privateReturn: '只會下載這一題的回答。其他題目的草稿保留在本頁。',
    startHere: '開始試驗',
    labWrite: '記下發現',
    typeGame: '遊戲',
    typeStudio: '創作實驗',
    typeTool: '學習工具',
    typeLab: '探究實驗室',
    caseLabel: '題號',
    answersOnly: '作品和功課分開儲存。',
    checkEdit: '這份回答有新改動，請重新下載。',
    again: '稍後確認',
    reviewOnly: '這份功課只供閱讀比較。',
    privateSave: '作品檔留給自己，下次可在這裏繼續。',
    pendingHint: '尚有未儲存的內容。離開前請保留最新版本。',
    typedTask: '以下是舊作的題目，活動畫面維持不變。',
    outOfStep: '另一個題目',
    legacyPrompt: '舊作沒有題目。開啟後請核對目前題目。',
    assignmentNote: '學生頁會固定顯示這一步。投影轉頁不會替學生更改功課。',
    previewTitle: '列印預覽',
    printBack: '返回',
    saveHTML: '下載 HTML',
    noPrint: '未能開啟列印視窗。請直接下載 PDF。',
    printHint: '可直接下載圖像版 PDF。如需選取文字，請下載 HTML 或使用系統列印。',
    systemPrint: '系統列印',
    savePDF: '下載 PDF',
    pdfError: '未能建立 PDF。請下載 HTML，以瀏覽器開啟後列印。',
    moveHere: '轉至本頁',
    moveHint: '將投影移至本頁，保留步驟、計時及筆畫。',
    circleTopic: '預設課題 · 圓與直線（弦長）',
    presetScope: '按目前題號的原始設定派題。自訂數值、筆畫和學生答案會留在本頁。',
    graphics: '繪圖方式',
    flat: '另開輕量版',
    depth: '另開立體版',
    alternate: '從示例開始，本頁保留。立體效果視裝置的圖像處理能力而定。',
    flatOn: '正在使用輕量繪圖。學習任務及計算方式維持不變。',
    chapters: '章節',
    back: '返回作品目錄',
    about: '作品資料',
    native: '顯示原有工具列',
    nativeOff: '收起原有工具列',
    home: '活動',
    common: '課堂工具',
    actions: '學科操作',
    undo: '復原',
    redo: '重做',
    restart: '另開一次活動',
    retry: '重新開始',
    retryBody: '另開一頁由示例開始，本頁的進度會保留至關閉為止。',
    fresh: '開啟新分頁',
    cancel: '取消',
    disabled: '目前沒有可以復原的步驟。',
    original: '原有工具',
    files: '檔案',
    desk: '教師備課',
    close: '關閉',
    return: '返回活動',
    done: '完成',
    lang: '切換課堂工具語言至英文',
    language: 'EN',
    frameOnly: '課堂工具已切換為繁體中文，原有教材保留原文。',
    fullLang: '已切換至繁體中文。',
    room: '教師桌',
    plan: '教案',
    send: '派題',
    review: '看功課',
    team1: '個人',
    team2: '二人一組',
    team3: '小組',
    length: '課堂時間',
    minutes: '分鐘',
    timed: '建議時間',
    step0: '想一想',
    step1: '動手做',
    step2: '說明發現',
    step: '步驟',
    next: '下一步',
    prev: '上一步',
    board: '投影題目',
    boardNow: '在本頁投影',
    second: '另開投影視窗',
    otherWindow: '投影視窗已開啟。請只分享題目視窗。',
    focus: '顯示投影視窗',
    end: '結束投影',
    hide: '遮蓋題目',
    reveal: '顯示題目',
    covered: '已暫停投影',
    free: '請看老師示範',
    start: '開始計時',
    pause: '暫停計時',
    clearTime: '重新計時',
    timeEnd: '時間到',
    pen: '畫筆',
    rubber: '清除筆畫',
    hideToolbar: '隱藏工具列',
    view: '檢視',
    question: '本節問題',
    penHint: '在題目上畫線，或點選起點和終點。切換步驟後可返回查看。',
    presentHint: '投影只顯示預設題目和課堂筆畫。請在返回教學頁前停止分享螢幕。',
    blocked: '視窗未能開啟。請選「投影題目」在本頁投影。',
    onPage: '結束後返回本頁活動。',
    showWork: '示範目前作品',
    showWorkHint: '這會顯示作品現有內容。請先檢查姓名、相片和答案。',
    nativeGuide: '原有教學指引',
    more: '教學提示與資料',
    expected: '學習成果',
    check: '課前留意',
    choose: '指定學生步驟',
    handout: '另存網頁版任務紙',
    print: '預覽任務紙與 PDF',
    assignBody: '學生開啟後會看見所選步驟，然後進入相同的活動示例。',
    link: '複製題目連結',
    qr: '學生題目二維碼',
    noLink: '本機版可另開學生頁試做，或下載任務紙。其他裝置請使用學校入口。',
    noState: '只分享活動、題號和步驟。學生不會看到這裏的作品或回答。',
    copied: '已複製題目連結。',
    selectLink: '請複製已選取的網址。',
    openTask: '開始活動',
    safety: '不含作答資料',
    taskHint: '先完成活動，再按「回答」寫下發現。下載功課 PDF 後，按老師指定的方法交回。',
    filesTitle: '我的作品與功課',
    work: '匯出作品',
    continue: '留給自己，下次繼續',
    save: '儲存進度',
    open: '開啟舊作',
    solo: '交給老師',
    card: '回答與交功課',
    cardHint: '看題目，寫下發現，下載功課 PDF。',
    fileHint: '作品檔可在這裏重新編輯，可能包含私人資料。功課 PDF 只收錄題目和回答。',
    noFile: '這個活動可下載書面回答。',
    tip: '本頁不會自動儲存或交功課。',
    safe: '請勿填寫姓名或個人資料。',
    a0: '我的回答',
    a1: '我怎樣試',
    a2: '我看到的證據',
    ph0: '我認為……因為……',
    ph1: '我試過……',
    ph2: '我看到……',
    openCard: '開啟之前的回答',
    downloadCard: '下載功課 PDF',
    printCard: '預覽',
    workCard: '請自行將原來的 PDF 交給老師。它不包含相片、錄音或可編輯的作品。',
    numberedCard: 'Safari 加上編號的副本（如 .dd365card-2）可直接開啟，毋須改名。',
    nothing: '請先寫下你的回答。',
    wrong: '請選取本活動下載的功課 PDF 或舊版回答檔。',
    replace: '取代這一題的回答？',
    replaceHint: '未儲存的文字將被取代。其他題目和作品不會改變。',
    confirm: '確認取代',
    ready: '已建立下載，請檢查下載資料夾。',
    opened: '已開啟回答。',
    reviewStudents: '比較學生的回答',
    unrecordedPrompt: '這份舊作沒有記錄題目。',
    restoreStepHint: '將開啟以下題目和回答。活動畫面維持不變。',
    reviewTitle: '比較學生的回答',
    collect: '開啟學生功課',
    moreCards: '再加入',
    how: '學生按「回答」下載功課 PDF，經學校原有渠道交回。可直接閱讀 PDF，或一次選取多份在這裏比較。',
    accepts: '可讀取本活動的原始功課 PDF 和舊版回答檔，最多 50 份。列印或轉存後的 PDF 只能閱讀。關閉分頁後清除。',
    loaded: '已讀取',
    omit: '未能加入',
    badGroup: '請核對活動和檔案。每次最多 50 份，請使用原始功課 PDF。',
    clearGroup: '清除這批回應',
    areYouSure: '從本頁清除全部回應？',
    stillThere: '原來下載的檔案不會刪除。',
    clear: '清除',
    blank: '未填寫',
    side: '選兩份並排閱讀',
    response: '回答',
    prevCard: '上一份',
    nextCard: '下一份',
    error: '這個操作暫時未能使用，請查看原有工具。',
    challenge: '課堂任務紙',
    demo: '放大示範',
    stop: '停止',
    status: '投影中',
    notice: '資料只在本機處理',
    guide: '操作說明',
    shortcuts: '投影時可用左右鍵轉頁、空白鍵計時、P 鍵畫線、Esc 鍵離開。',
    fileClass: '下載及分享',
    report: '功課摘要',
    take: '用此步驟開始',
    join: '學生預覽',
    manual: '返回教師桌',
    nativeTip: '學科工具可在原有工作區使用。',
    mode: '顯示選項',
    tag: '課堂',
  },
  en: {
    leadIn: 'How to run it',
    clarify: 'If pupils get stuck',
    exitCheck: 'Before pupils leave',
    planExtra: 'Pacing, prompts and assessment',
    overlayTrial: 'Open overlay experiment',
    notebookName: 'My practice',
    bookName: 'Diagram book',
    practiceHint: 'Save diagram books and practice answers separately. Checking and explanations stay private.',
    numberScope: 'The task includes these values. Drawings, practice and answers stay private.',
    customActivity: 'Use the values on this question. Change one variable at a time.',
    storyName: 'Puppet story',
    filmName: 'Edited film',
    storySeparate: 'Save the story and edited film separately. Open each in the studio where you made it.',
    alsoOpen: 'Another project still needs saving',
    evidenceFull: 'Shorten your existing evidence to make room.',
    useReading: 'Include this observation',
    quick: 'Answer',
    lab: 'Explore',
    labTitle: 'My investigation',
    lessonPlan: 'Teaching plan',
    planPrint: 'Preview lesson plan',
    coaching: 'How to lead',
    tryLocal: 'Try in a student tab',
    openPrompt: 'Back to question',
    drafts: 'Unsaved responses',
    myTask: 'My task',
    otherStep: 'Change question',
    optional: 'Optional',
    moreEvidence: 'Add method and evidence',
    returnFile: 'Return this PDF through your usual school channel.',
    checkProject: 'Check Downloads for the latest project. Save again if you cancelled.',
    checkResponse: 'Find this PDF in Downloads. If you cancelled, try again.',
    confirmed: 'I found the file',
    confirmPdf: 'I found the PDF',
    stillWorking: 'Unsaved',
    checked: 'This copy is confirmed.',
    returnNotice: 'Now send the file to your teacher.',
    noAuto: 'Save before leaving. Use Open project next time.',
    privateReturn: 'Only this question is downloaded. Other drafts stay in the tab.',
    startHere: 'Try it',
    labWrite: 'Record a finding',
    typeGame: 'Game',
    typeStudio: 'Creative studio',
    typeTool: 'Learning tool',
    typeLab: 'Learning lab',
    caseLabel: 'Case',
    answersOnly: 'Project and response are saved separately.',
    checkEdit: 'The response changed. Download a new copy.',
    again: 'Later',
    reviewOnly: 'Review only.',
    privateSave: 'Keep the project file for your next visit.',
    pendingHint: 'Save your latest changes before leaving.',
    typedTask: 'Showing the prompt from a saved response. The activity stays as it was.',
    outOfStep: 'Different question',
    legacyPrompt: 'This old file has no question. Verify the current task after opening.',
    assignmentNote: 'Student tabs keep the assigned step when the board advances.',
    previewTitle: 'Print preview',
    printBack: 'Back',
    saveHTML: 'Save HTML',
    noPrint: 'Could not open a print dialog. Save the PDF instead.',
    printHint: 'The PDF is an image. For selectable text, save HTML or use system print.',
    systemPrint: 'Print',
    savePDF: 'Save PDF',
    pdfError: 'Could not create a PDF. Open the saved HTML in a browser to print it.',
    moveHere: 'Move here',
    moveHint: 'Move the board here with its step, timer and marks.',
    circleTopic: 'Preset · Circle and line (chord length)',
    presetScope: 'Assigns the original case. Custom values, drawing and responses stay here.',
    graphics: 'Rendering',
    flat: 'Open a lighter view',
    depth: 'Open the 3D view',
    alternate: 'The example opens in a new tab. The current tab stays open. 3D depends on device support.',
    flatOn: 'The lighter view keeps the same task and calculations.',
    chapters: 'Chapters',
    back: 'Back to the collection',
    about: 'About this activity',
    native: 'Show original toolbar',
    nativeOff: 'Hide original toolbar',
    home: 'Activity',
    common: 'Class tools',
    actions: 'Activity controls',
    undo: 'Undo',
    redo: 'Redo',
    restart: 'Open a fresh activity',
    retry: 'Start over',
    retryBody: 'A fresh example will open in a new tab. Work in this tab stays here until you close it.',
    fresh: 'Open in a new tab',
    cancel: 'Cancel',
    disabled: 'There is nothing to undo yet.',
    original: 'Original tools',
    files: 'Files',
    desk: 'For teachers',
    close: 'Close',
    return: 'Back to activity',
    done: 'Done',
    lang: 'Switch class tools to Traditional Chinese',
    language: '繁',
    frameOnly: 'Class tools are now in English. The lesson retains its original language.',
    fullLang: 'Switched to English.',
    room: 'Teacher desk',
    plan: 'Plan',
    send: 'Assign',
    review: 'Review',
    team1: 'Individual',
    team2: 'Pairs',
    team3: 'Groups',
    length: 'Lesson time',
    minutes: 'min',
    timed: 'Suggested time',
    step0: 'Think',
    step1: 'Try',
    step2: 'Explain',
    step: 'Step',
    next: 'Next',
    prev: 'Back',
    board: 'Present',
    boardNow: 'Present here',
    second: 'Open board window',
    otherWindow: 'Board open. Share only the question window.',
    focus: 'Show board window',
    end: 'End presentation',
    hide: 'Cover',
    reveal: 'Reveal',
    covered: 'Screen covered',
    free: 'Watch the demonstration',
    start: 'Start timer',
    pause: 'Pause timer',
    clearTime: 'Restart timer',
    timeEnd: 'Time is up',
    pen: 'Pen',
    rubber: 'Clear marks',
    hideToolbar: 'Hide tools',
    view: 'View',
    question: 'Lesson question',
    penHint: 'Draw, or tap two endpoints. Your marks stay with this step.',
    presentHint: 'The board shows preset prompts and marks only. Stop sharing before you return to the desk.',
    blocked: 'Window unavailable. Choose Present to use this page.',
    onPage: 'Return to this activity after presenting.',
    showWork: 'Show current work',
    showWorkHint: 'The current work will be visible. Check names, photos and answers first.',
    nativeGuide: 'Activity guide',
    more: 'Notes and sources',
    expected: 'Outcome',
    check: 'Before class',
    choose: 'Start at',
    handout: 'Save HTML sheet',
    print: 'Preview task sheet',
    assignBody: 'Students see the chosen prompt, then enter the same example.',
    link: 'Copy task link',
    qr: 'Student task QR code',
    noLink: 'Try a student tab or save a sheet here. Use the school site on other devices.',
    noState: 'Only the activity, case and step are shared. Work and responses stay private.',
    copied: 'Link copied.',
    selectLink: 'Copy the selected address.',
    openTask: 'Start activity',
    safety: 'No responses included',
    taskHint: 'Try the activity, then open Answer. Download your PDF and return it as instructed.',
    filesTitle: 'My work',
    work: 'Export work',
    continue: 'Continue later',
    save: 'Save progress',
    open: 'Open project',
    solo: 'For my teacher',
    card: 'My response',
    cardHint: 'Read the question, respond and save a PDF.',
    fileHint: 'Projects may contain private media. Response PDFs include only the question and your answers.',
    noFile: 'You can download a written response.',
    tip: 'No autosave or automatic submission.',
    safe: 'Leave out names and personal details.',
    a0: 'My answer',
    a1: 'What I tried',
    a2: 'My evidence',
    ph0: 'I think … because …',
    ph1: 'I tried …',
    ph2: 'I observed …',
    openCard: 'Open a response',
    downloadCard: 'Download PDF',
    printCard: 'Preview',
    workCard: 'Return the original PDF yourself. It contains no project, photos or voice recordings.',
    numberedCard: 'You can open numbered Safari copies such as .dd365card-2 without renaming them.',
    nothing: 'Write your answer first.',
    wrong: 'Choose a response PDF or legacy response from this activity.',
    replace: 'Replace this answer?',
    replaceHint: 'Unsaved text for this question will be replaced. Other tasks and projects stay intact.',
    confirm: 'Replace',
    ready: 'Download started. Check your Downloads.',
    opened: 'Response opened.',
    reviewStudents: 'Compare student responses',
    unrecordedPrompt: 'The original question was not recorded.',
    restoreStepHint: 'Open these answers with the following prompt. The activity itself stays in place.',
    reviewTitle: 'Compare responses',
    collect: 'Open student work',
    moreCards: 'Add more',
    how: 'Pupils download a PDF in Answer and return it through the usual school channel. Read the PDF or select several originals here to compare.',
    accepts:
      'Up to 50 original response PDFs or older responses from this activity. Reprinted PDFs are for reading only. Cleared when the tab closes.',
    loaded: 'Loaded',
    omit: 'Skipped',
    badGroup: 'Check activity and original files. Up to 50 responses per session.',
    clearGroup: 'Clear these cards',
    areYouSure: 'Remove all responses from this tab?',
    stillThere: 'Your downloaded files will be untouched.',
    clear: 'Clear',
    blank: 'No response',
    side: 'Choose two to compare',
    response: 'Response',
    prevCard: 'Previous card',
    nextCard: 'Next card',
    error: 'This action is unavailable. Check the original toolbar.',
    challenge: 'Task sheet',
    demo: 'Enlarge activity',
    stop: 'Stop',
    status: 'Presenting',
    notice: 'Processed on this device',
    guide: 'Controls',
    shortcuts: 'On the board, use arrows to step, Space for the timer, P to mark and Esc to exit.',
    fileClass: 'Download and share',
    report: 'Response summary',
    take: 'Use this step',
    join: 'Preview as a student',
    manual: 'Return to desk',
    nativeTip: 'Use subject tools on the original stage.',
    mode: 'Display options',
    tag: 'Class',
  },
}


// Author the two presets here. A public day is presentation, the stable key travels in saved work.
import slot from '../lesson/release.json'

type Pair = Record<Locale, string>
type Task = {
  code: string, topic: Pair, ask: Pair, doIt: Pair, explain: Pair, expect: Pair, coach: Pair[],
  timing: Record<'5'|'10'|'20'|'probe'|'exit', Pair>
}
type Profile = {
  title: Pair, description: Pair, accent: string, subjectKey: string, subject: Pair, team: 1|2|3,
  limit: Pair, words: Record<string, Pair>, tasks: Task[]
}
export const activity: Profile = {
  "title": {
    "zh-HK": "電路急修室",
    "en": "Circuit Bench"
  },
  "description": {
    "zh-HK": "由亮起一盞燈開始。看電流、測材料、比較分流，再用兩支探針找出故障。",
    "en": "Light a lamp, trace current, test materials and compare branches. Then use two probes to diagnose a fault."
  },
  "subjectKey": "stem",
  "subject": {
    "zh-HK": "科學 · 電路探究",
    "en": "Science · Circuits"
  },
  "accent": "#8ce7ca",
  "team": 2,
  "limit": {
    "zh-HK": "低壓直流模擬。燈泡作固定電阻，光暈表示相對功率。不可用作實物接線指引。",
    "en": "A DC model with fixed lamp resistances. Glow represents relative power. Not instructions for wiring hardware."
  },
  "words": {},
  "tasks": [
    {
      "code": "Glow",
      "topic": {
        "zh-HK": "點亮一盞燈",
        "en": "Light a lamp"
      },
      "ask": {
        "zh-HK": "燈泡和電池已接好，為何仍不亮？",
        "en": "Why is the wired lamp still dark?"
      },
      "doIt": {
        "zh-HK": "按下開關，再拔去右邊的回線。在「找通路」指出斷口，再接好導線。",
        "en": "Close the switch, unplug the return, use Trace to spot the gap and reconnect it."
      },
      "explain": {
        "zh-HK": "沿亮點指出電流的完整路徑，找出斷口。",
        "en": "Trace the complete path and locate the break."
      },
      "expect": {
        "zh-HK": "畫一個閉合迴路，標示斷口。",
        "en": "Sketch a loop and mark the break."
      },
      "coach": [
        {
          "zh-HK": "只按一次開關，說出看見的改變。",
          "en": "Close once and describe the change."
        },
        {
          "zh-HK": "回線斷開時，靠近電池的亮點仍會移動嗎？",
          "en": "Do dots near the cell still move with the return disconnected?"
        },
        {
          "zh-HK": "開關要怎樣才可以讓燈持續發光？",
          "en": "What conditions keep the lamp on?"
        }
      ],
      "timing": {
        "5": {
          "zh-HK": "只按一次開關，說出看見的改變。",
          "en": "Close once and describe the change."
        },
        "10": {
          "zh-HK": "按下開關，再拔去右邊的回線。在「找通路」指出斷口，再接好導線。",
          "en": "Close the switch, unplug the return, use Trace to spot the gap and reconnect it."
        },
        "20": {
          "zh-HK": "比較開關斷開和回線斷開，指出共同條件。",
          "en": "Test both breaks and name what they have in common."
        },
        "probe": {
          "zh-HK": "不先講電壓。由正極沿亮點找到負極，再斷開一處。",
          "en": "Trace the path from positive to negative before naming voltage."
        },
        "exit": {
          "zh-HK": "讓同學用手指從兩邊指出缺口，解釋開關閉合仍不亮的原因。",
          "en": "Explain the gap even with the switch closed."
        }
      }
    },
    {
      "code": "Bridge",
      "topic": {
        "zh-HK": "材料測試",
        "en": "Test materials"
      },
      "ask": {
        "zh-HK": "哪一件文具可以代替一小段導線？",
        "en": "Which object can bridge a gap?"
      },
      "doIt": {
        "zh-HK": "先預測，再輪流測試萬字夾、擦膠、鋁箔和塑膠尺。",
        "en": "Predict first. Then try a clip, eraser, foil and ruler."
      },
      "explain": {
        "zh-HK": "找出兩種能使燈泡亮起的材料。",
        "en": "Name two materials that light the lamp."
      },
      "expect": {
        "zh-HK": "兩次測試結果和一項公平比較的條件。",
        "en": "Two results and a fair-test condition."
      },
      "coach": [
        {
          "zh-HK": "對比萬字夾和擦膠，說出觀察所得。",
          "en": "Compare the clip and eraser."
        },
        {
          "zh-HK": "改變的是材料還是電池？",
          "en": "Did we change the cell or the material?"
        },
        {
          "zh-HK": "為何只憑燈不亮仍要檢查接觸位置？",
          "en": "Why check the contacts too?"
        }
      ],
      "timing": {
        "5": {
          "zh-HK": "對比萬字夾和擦膠，說出觀察所得。",
          "en": "Compare the clip and eraser."
        },
        "10": {
          "zh-HK": "先預測，再輪流測試萬字夾、擦膠、鋁箔和塑膠尺。",
          "en": "Predict first. Then try a clip, eraser, foil and ruler."
        },
        "20": {
          "zh-HK": "交換預測，逐一測試四件物件，再解釋模型的限制。",
          "en": "Test all four and explain one limit of this dry-material model."
        },
        "probe": {
          "zh-HK": "保持燈泡、電池及接點不變。交替試一件金屬和一件非金屬。",
          "en": "Keep the cell, lamp and contacts fixed. Alternate the objects."
        },
        "exit": {
          "zh-HK": "請學生說出模型假設接觸良好且物料乾燥，不能據此測試家居電源。",
          "en": "State the dry, ideal contacts assumption. Never test mains electricity."
        }
      }
    },
    {
      "code": "Paths",
      "topic": {
        "zh-HK": "分岔的路",
        "en": "Two paths"
      },
      "ask": {
        "zh-HK": "拿走 A，怎樣讓 B 繼續亮？",
        "en": "Can B stay on when A is removed?"
      },
      "doIt": {
        "zh-HK": "比較串聯和並聯，各取下 A 一次。按「找通路」，試從正極經 B 回到負極。",
        "en": "Take A out in each circuit. Choose Trace and try to reach − via B from +."
      },
      "explain": {
        "zh-HK": "指出 B 的回路是否需要經過 A。",
        "en": "Trace whether B needs a path through A."
      },
      "expect": {
        "zh-HK": "同一個動作，兩個結果和一個原因。",
        "en": "Same action, two results and a reason."
      },
      "coach": [
        {
          "zh-HK": "先看串聯，取下 A，再切到並聯。",
          "en": "Remove A in series and switch to parallel."
        },
        {
          "zh-HK": "哪一段是兩盞燈共用的？",
          "en": "Which part is shared?"
        },
        {
          "zh-HK": "指出電流分開與匯合的兩點。",
          "en": "Mark the split and reunion."
        }
      ],
      "timing": {
        "5": {
          "zh-HK": "先看串聯，取下 A，再切到並聯。",
          "en": "Remove A in series and switch to parallel."
        },
        "10": {
          "zh-HK": "比較串聯和並聯，各取下 A 一次。按「找通路」，試從正極經 B 回到負極。",
          "en": "Take A out in each circuit. Choose Trace and try to reach − via B from +."
        },
        "20": {
          "zh-HK": "比較 B 在兩種接法的變化，再到並聯工作台核對讀數。",
          "en": "Compare both versions and check the reading on the parallel bench."
        },
        "probe": {
          "zh-HK": "先遮住讀數，用手描出 B 的迴路。再切換兩種接法。",
          "en": "Hide numbers and trace the path through B in both arrangements."
        },
        "exit": {
          "zh-HK": "取走 A，讓學生指出仍能從正極經 B 返回負極的路徑。",
          "en": "Remove A and trace a surviving route through B to the negative terminal."
        }
      }
    },
    {
      "code": "P",
      "topic": {
        "zh-HK": "並聯",
        "en": "Parallel"
      },
      "ask": {
        "zh-HK": "鬆開 A 後，B 的功率會改變嗎？",
        "en": "If A is removed, what happens to the power at B?"
      },
      "doIt": {
        "zh-HK": "先保留快照，按 A 使它斷路。比較兩次 B 的電壓與電流。",
        "en": "Capture the original circuit, disconnect A and compare B’s voltage and current."
      },
      "explain": {
        "zh-HK": "哪一條完整通路仍然存在？",
        "en": "Which complete path is still available?"
      },
      "expect": {
        "zh-HK": "理想電源下，完好的支路仍接在相同電壓上。",
        "en": "An intact branch still spans the same ideal supply."
      },
      "coach": [
        {
          "zh-HK": "先指認分支點，再看電源讀數。",
          "en": "Locate a branch point and inspect the source."
        },
        {
          "zh-HK": "總電流也保持不變嗎？",
          "en": "Does the total current stay the same?"
        },
        {
          "zh-HK": "描出一條不經過 A 的閉合通路。",
          "en": "Trace one closed route avoiding A."
        }
      ],
      "timing": {
        "5": {
          "zh-HK": "先指認分支點，再看電源讀數。",
          "en": "Locate a branch point and inspect the source."
        },
        "10": {
          "zh-HK": "先保留快照，按 A 使它斷路。比較兩次 B 的電壓與電流。",
          "en": "Capture the original circuit, disconnect A and compare B’s voltage and current."
        },
        "20": {
          "zh-HK": "固定電壓和電阻，交替移除 A、B，記錄總電流與支路電流，再解釋。",
          "en": "Hold voltage and resistance fixed. Remove each lamp in turn and compare source and branch currents."
        },
        "probe": {
          "zh-HK": "請用手指由電源正極沿 B 支路回到負極。再把總電流和 B 的電流分開看。",
          "en": "Trace a complete path through B from positive to negative. Distinguish source current from branch current."
        },
        "exit": {
          "zh-HK": "固定 3 V、18 Ω。移去 A 前後，請用 B 的 3 V 和約 167 mA 解釋亮度未變。",
          "en": "At 3 V and 18 Ω, use B’s 3 V and about 167 mA before and after removing A to explain the steady brightness."
        }
      }
    },
    {
      "code": "S",
      "topic": {
        "zh-HK": "串聯",
        "en": "Series"
      },
      "ask": {
        "zh-HK": "兩個不同的電阻，哪一個電流較大？",
        "en": "Do two unequal series resistances carry different currents?"
      },
      "doIt": {
        "zh-HK": "只改 B 的電阻，保留快照，再比較兩支燈的電流及功率。",
        "en": "Change only B’s resistance, capture a snapshot and compare currents and powers."
      },
      "explain": {
        "zh-HK": "電流相同，亮度也一定相同嗎？",
        "en": "Does equal current mean equal brightness?"
      },
      "expect": {
        "zh-HK": "串聯電流相同；在此固定電阻模型中，功率與電阻成正比。",
        "en": "Series currents match. At a common current the larger resistance dissipates more power."
      },
      "coach": [
        {
          "zh-HK": "比較兩支燈的毫安讀數。",
          "en": "Compare the two milliamp readings."
        },
        {
          "zh-HK": "兩端電壓相加與電源電壓有何關係？",
          "en": "How do the voltage drops add up?"
        },
        {
          "zh-HK": "用一組讀數解釋兩燈功率的差異。",
          "en": "Use readings to explain different powers."
        }
      ],
      "timing": {
        "5": {
          "zh-HK": "比較兩支燈的毫安讀數。",
          "en": "Compare the two milliamp readings."
        },
        "10": {
          "zh-HK": "只改 B 的電阻，保留快照，再比較兩支燈的電流及功率。",
          "en": "Change only B’s resistance, capture a snapshot and compare currents and powers."
        },
        "20": {
          "zh-HK": "先改變電阻收集兩組讀數，再切斷電路，分開檢視電壓和電流。",
          "en": "Compare two resistances. Then open the loop and distinguish voltage from current."
        },
        "probe": {
          "zh-HK": "保持 A 為 18 Ω，B 調至 36 Ω。讀兩個電流值，再找出不同的電壓。",
          "en": "Set A to 18 Ω and B to 36 Ω. Compare the two currents, then the voltage drops."
        },
        "exit": {
          "zh-HK": "以相同的電流和兩倍的電阻說明 B 的功率為 A 的兩倍，指出這是固定電阻模型。",
          "en": "Explain the twofold power ratio at equal current, noting the fixed-resistance assumption."
        }
      }
    },
    {
      "code": "F",
      "topic": {
        "zh-HK": "故障挑戰",
        "en": "Repair"
      },
      "ask": {
        "zh-HK": "兩燈都不亮，一定是電池沒有電嗎？",
        "en": "Do two dark lamps mean a flat battery?"
      },
      "doIt": {
        "zh-HK": "從量度模式開始，分別量度兩燈端電壓，再指出故障。",
        "en": "Measure across both lamps before identifying the fault."
      },
      "explain": {
        "zh-HK": "你的讀數排除了甚麼可能？",
        "en": "What did the readings rule out?"
      },
      "expect": {
        "zh-HK": "在單一斷路的串聯電路，斷開元件兩端承受電源電壓。",
        "en": "For one series break the supply voltage appears across the open component."
      },
      "coach": [
        {
          "zh-HK": "請學生選擇第一次探測位置。",
          "en": "Choose the first two probe positions."
        },
        {
          "zh-HK": "電流為零是否代表處處電壓相同？",
          "en": "Does zero current mean no potential difference?"
        },
        {
          "zh-HK": "指出兩個探針位置和讀數。",
          "en": "Name your probe positions and reading."
        }
      ],
      "timing": {
        "5": {
          "zh-HK": "請學生選擇第一次探測位置。",
          "en": "Choose the first two probe positions."
        },
        "10": {
          "zh-HK": "從量度模式開始，分別量度兩燈端電壓，再指出故障。",
          "en": "Measure across both lamps before identifying the fault."
        },
        "20": {
          "zh-HK": "輪流設計一次檢測，用最少次數排除故障，修復後再量度。",
          "en": "Alternate diagnostic plans. Minimise measurements and check the repair."
        },
        "probe": {
          "zh-HK": "先驗證電源電壓。找出哪一個元件兩端承受全部電壓，再選擇要修復的元件。",
          "en": "Verify the supply, then find which component drops its full voltage before attempting repair."
        },
        "exit": {
          "zh-HK": "交換紅黑探針。說出電壓讀數的正負如何改變，以及故障判斷有否改變。",
          "en": "Swap the probes. Explain how the sign changes and whether the diagnosis changes."
        }
      }
    },
    {
      "code": "W",
      "topic": {
        "zh-HK": "自由接線",
        "en": "Build"
      },
      "ask": {
        "zh-HK": "怎樣用一個開關同時控制兩盞燈？",
        "en": "How can one switch control two lamps?"
      },
      "doIt": {
        "zh-HK": "把兩個端子接在一起。依次連接，令兩盞燈都能亮起。",
        "en": "Join pairs of terminals. Make both lamps light."
      },
      "explain": {
        "zh-HK": "還能設計另一種符合條件的接法嗎？",
        "en": "Can you design a different solution?"
      },
      "expect": {
        "zh-HK": "至少有一個完整回路，開關切斷所有供電路徑。",
        "en": "Complete paths must all be interrupted by the switch."
      },
      "coach": [
        {
          "zh-HK": "示範選一個端子，再選另一端。",
          "en": "Demonstrate selecting two terminals."
        },
        {
          "zh-HK": "如何判斷交叉的導線是否相連？",
          "en": "Do crossed wires connect?"
        },
        {
          "zh-HK": "交出開關閉合和打開時的快照。",
          "en": "Save one snapshot with each switch position."
        }
      ],
      "timing": {
        "5": {
          "zh-HK": "示範選一個端子，再選另一端。",
          "en": "Demonstrate selecting two terminals."
        },
        "10": {
          "zh-HK": "把兩個端子接在一起。依次連接，令兩盞燈都能亮起。",
          "en": "Join pairs of terminals. Make both lamps light."
        },
        "20": {
          "zh-HK": "先完成串聯，再改為並聯。同伴按電路圖重建，驗證能否在開關斷開後切斷兩燈。",
          "en": "Build both arrangements, swap diagrams and test whether the switch interrupts both lamps."
        },
        "probe": {
          "zh-HK": "先只接一盞燈和一個開關。確定開關有效後，再加入第二盞燈。",
          "en": "Start with one lamp and one switch. Test it, then add the other lamp."
        },
        "exit": {
          "zh-HK": "留下開關閉合和斷開兩張快照。用手指出開關斷開後哪裏不再連通。",
          "en": "Capture the closed and open circuit. Point to the interrupted path."
        }
      }
    }
  ]
}
const choices = Object.fromEntries(activity.tasks.map(task => [
  task.code, { ...task, start: '#' + task.code },
]))
const facilitation = {
  byCode: Object.fromEntries(activity.tasks.map(t => [t.code,t.code])),
  library: Object.fromEntries(activity.tasks.map(t => [t.code,t.timing])),
}
export const dd365Lessons = {
  main: {
    id:slot.workKey, day:slot.day ?? '◇', view:'main', slug:slot.slug, type:slot.type,
    subject:activity.subject, team:activity.team, title:activity.title,
    accent:activity.accent, dark:true, limit:activity.limit, facilitation, choices,
    ...choices[slot.preset],
  },
}
export const workWords: Record<string,Pair> = {
  intro:{'zh-HK':'挑戰',en:'Challenge'}, evidence:{'zh-HK':'把觀察加入回應',en:'Add observation to response'},
  draft:{'zh-HK':'尚未儲存',en:'Unsaved work'}, save:{'zh-HK':'儲存作品',en:'Save work'},
  open:{'zh-HK':'開啟作品',en:'Open work'}, undo:{'zh-HK':'復原',en:'Undo'}, redo:{'zh-HK':'重做',en:'Redo'},
  saved:{'zh-HK':'已確認取得作品檔',en:'File confirmed'}, restored:{'zh-HK':'已開啟作品',en:'Work opened'},
  reset:{'zh-HK':'再試一次',en:'Try again'}, help:{'zh-HK':'玩法',en:'How it works'},
  local:{'zh-HK':'作品只留在本頁。離開前請儲存作品檔。',en:'Work stays on this page. Save a file before leaving.'},
  invalid:{'zh-HK':'無法開啟這份作品，原有進度已保留。請選擇本活動的作品檔。',en:'Choose a work file from this activity. Your work has not changed.'},
  clearTask:{'zh-HK':'要重新開始這道題目嗎？你可以按「復原」取回這一步。',en:'Start this task again? Undo will bring this step back.'},
  replace:{'zh-HK':'開啟作品會取代目前未儲存的進度。仍要開啟嗎？',en:'Open this file and replace unsaved work?'},
  changes:{'zh-HK':'選取檔案期間作品有改動，請再選一次。',en:'Your work changed while opening the file. Please choose it again.'},
  fileHint:{'zh-HK':'作品檔可繼續編輯。回應 PDF 只供分享你填寫的答案。',en:'The work file is editable. A response PDF shares the answers you enter.'},
  more:{'zh-HK':'下一題',en:'Next task'}, previous:{'zh-HK':'上一題',en:'Previous task'},
  ...activity.words,
}

// DD365 012 • Student-facing lighthouse prompts and printed observations.
const beacon = (zh: string, en: string): Pair => ({'zh-HK':zh,en})
export const beaconWords: Record<string, Pair> = {
  name: beacon('燈塔的兩種斷口','Two breaks at the lighthouse'),
  time: beacon('約 10 分鐘','10 min'),
  question: beacon('霧夜，燈塔的 A 燈熄了，B 燈仍亮。是導線鬆脫，還是燈泡不在燈座上？怎樣量度才能分辨？','In the fog, beacon A goes dark while B stays lit. Is a wire loose or is the bulb missing? What could you measure to tell?'),
  stages: beacon('調查進度','Investigation progress'),
  switch: beacon('開關','Switch'),
  shots: beacon('快照','Capture'),
  meter: beacon('探針','Probe'),
  paths: beacon('分流','Trace'),
  report: beacon('結論','Report'),
  finish: beacon('紀錄完成','Report saved'),
  find: beacon('定位','Find'),
  tip: beacon('提示','Hint'),
  explore: beacon('自由探索','Explore freely'),
  resume: beacon('繼續調查','Resume'),
  safety: beacon('只在低壓直流模型內操作。切勿以市電做實驗。','Only use the low-voltage DC simulation. Never experiment with mains electricity.'),
  start: beacon('先按下開關，讓一盞燈亮起。留意白色亮點經過哪些地方。','Close the switch to light one lamp. Follow the moving dots around the circuit.'),
  lens: beacon('保持開關閉合，按「看電壓」。看看回線兩端的讀數。','Leave the switch closed. Select Volts and read across the return wire.'),
  guess: beacon('若只拔去回線，燈會怎樣？請在圖旁選一項預測。','What if you unplug only the return wire? Choose a prediction beside the circuit.'),
  forecast: beacon('只拔去回線，燈會怎樣？','Unplug just the return. What will happen?'),
  lit: beacon('仍會亮','Stay lit'),
  dark: beacon('會熄滅','Go dark'),
  unplug: beacon('按「拔去回線」，比較回線兩端的電壓和電路的電流。','Unplug the return wire. Compare the voltage across the gap and the current.'),
  replug: beacon('先接回導線，讓燈亮起，再預測只拔去回線的結果。','Plug the return wire back in. Light the lamp, then predict what unplugging it will do.'),
  gapLens: beacon('開關仍閉合。按「看電壓」，查看回線斷口兩端的讀數。','With the switch still closed, press Volts and read across the gap.'),
  agree: beacon('和預測相符。','Your prediction matched. '),
  differ: beacon('結果和預測不同。','The result differed from your prediction. '),
  nextP: beacon('回線斷口有 3 V，電流卻是 0 mA。到第 4 站「並聯」，調查兩盞燈。','The gap has 3 V across it, yet the current is 0 mA. Go to 4 · Parallel to test two lamps.'),
  toGlow: beacon('到第 1 站「開關」，先用一盞燈找出斷口。','Start with one lamp in 1 · Switch.'),
  toP: beacon('回到第 4 站「並聯」，繼續比較拆線前後的電路。','Return to 4 · Parallel to compare the circuit before and after disconnecting one wire.'),
  toPaths: beacon('到第 3 站「分流」。這次要取下燈泡 A，看看 B 會怎樣。','Go to 3 · Paths. This time remove bulb A and observe B.'),
  toReport: beacon('回到第 4 站「並聯」，在實驗紀錄解釋兩種斷口。','Return to 4 · Parallel and explain both breaks in Records.'),
  r0: beacon('1 開關','1 Switch'),
  r2: beacon('3 分流','3 Paths'),
  r3: beacon('4 並聯','4 Parallel'),
  predict: beacon('開啟「實驗紀錄」，預測只拆去 A2 至 B2 的導線後，A 和 B 會怎樣。','Open Records. Predict what happens to A and B if only the wire from A2 to B2 is removed.'),
  predictNote: beacon('只拆去 A2 至 B2 的導線，兩燈會怎樣？在下方寫下預測，然後返回電路圖。','What will happen to each lamp if only the A2–B2 wire is removed? Write a prediction below, then return to the circuit.'),
  back: beacon('返回電路圖','Back to circuit'),
  photo1: beacon('保持兩燈亮着，按「拍快照」記下原來的電路。','With both lamps lit, use Capture to record the original circuit.'),
  retake1: beacon('原來的快照不合用。按「拍快照」，把目前的電路存入快照 1。','Use Capture and replace capture 1 with the current circuit.'),
  photo2: beacon('只拆去了一條線。按「拍快照」，保留第二張作比較。','One wire is out. Use Capture to keep this second circuit for comparison.'),
  retake2: beacon('按「拍快照」並取代快照 2，只保留拆去一條線的結果。','Use Capture and replace capture 2 with this one-wire change.'),
  wire: beacon('切換至「接線」，準備只改一條導線。','Select Wire to change a single connection.'),
  detach: beacon('在接點按鈕依次按 A2、B2。不要按「拆線」，那會移除所有導線。','Tap A2 then B2 on the terminal pad. Avoid Clear. It removes every wire.'),
  detachNext: beacon('再按 {x}，只拆去 A2 至 B2 的導線。請勿按「拆線」。','Now tap {x} to remove only the A2–B2 wire. Avoid Clear.'),
  add: beacon('修正接線。依次按 {x}、{y} 補回導線。','Restore the missing wire by tapping {x} then {y}.'),
  remove: beacon('多了一條導線。依次按 {x}、{y} 來移除它。','There is an extra wire. Tap {x} then {y} to remove it.'),
  finishWire: beacon('再按 {x}，完成這次接線修正。','Tap {x} to finish the wiring correction.'),
  cancel: beacon('先再按一次 {x}，取消剛才選擇的接點。','Tap {x} again to cancel that selection.'),
  fit: beacon('這次只改導線。請先裝回燈泡 {x}。','Only the wiring should change. Refit bulb {x} first.'),
  closeS: beacon('先閉合開關 S，讓兩張快照使用同一個開關設定。','Close switch S so both captures have the same switch setting.'),
  power: beacon('把電源調回 3 V，才可以公平比較。','Set the supply back to 3 V for a fair comparison.'),
  ohms: beacon('把燈泡 {x} 的電阻調回 18 Ω。','Return lamp {x} to 18 Ω.'),
  probe: beacon('選「量度」，用兩支探針找出電壓落在哪裏。','Choose Probe. Use the two probes to find where the voltage drops.'),
  red: beacon('先按 {x} 放紅探針，再按 {y} 放黑探針。','Tap {x} for red, then {y} for black.'),
  black: beacon('紅探針已在 {x}。按 {y} 放黑探針。','Red is at {x}. Tap {y} for black.'),
  reverse: beacon('兩支探針次序相反。按「對調探針」，再看讀數。','The probes are reversed. Swap probes and read again.'),
  flip: beacon('按「對調探針」。比較同一斷口兩次讀數的正負號。','Swap probes. Compare the signs of the two readings across the same gap.'),
  testB: beacon('打開「實驗紀錄」，比較兩張快照中流經 B 的電流，選出觀察結果。','Open Records. Compare the current through B in both captures and select what you observe.'),
  compare: beacon('拆線後，流經 B 的電流怎樣改變？','How did the current through B change?'),
  less: beacon('減少','Lower'),
  same: beacon('不變','Same'),
  more: beacon('增加','Higher'),
  retry: beacon('再看看兩張快照中 B 那一行的電流。請把它和電源總電流分開比較。','Check the B row in both captures. Compare it separately from the total supply current.'),
  correct: beacon('B 兩端的電壓和電阻都沒有改變。B 的電流不變，電源總電流卻減少了。','Voltage across B and its resistance stayed the same. Its current was unchanged even though total current fell.'),
  probes: beacon('拆線後的探針讀數','Probe readings with the wire removed'),
  original: beacon('拍攝前的預測','Prediction before capture'),
  series: beacon('選「一條路 · 串聯」，準備比較兩種接法。','Choose One · series to compare the two arrangements.'),
  take: beacon('在串聯電路取下燈泡 A。留意空燈座兩端的電壓和 B 的亮暗。','Take out A in series. Observe the voltage across its empty socket and whether B lights.'),
  takeAgain: beacon('保持並聯，取下 A，看看 B 還有沒有通路。','Keep the circuit in parallel. Take out A and check for a path through B.'),
  parallel: beacon('保持 A 的燈座空着，選「兩條路 · 並聯」。B 有甚麼變化？','Leave socket A empty. Choose Two · parallel. What changes for B?'),
  pathLens: beacon('按「看電壓」。稍後會比較 A 燈座和 B 兩端的讀數。','Select Volts to compare readings across socket A and lamp B.'),
  trace: beacon('按「找通路」，從正極沿可通電的支路走到負極。','Choose Trace. Follow a conducting path from the positive to the negative terminal.'),
  explain: beacon('到「實驗紀錄」寫下兩種斷口的證據，並解釋 B 為何仍亮。','Use Records to explain how to tell the breaks apart and why B still lights.'),
  prompt: beacon('同樣是 A 不亮、B 亮，怎樣分辨鬆脫的導線和空燈座？引用讀數，再說明 B 的通路。','A is dark and B is lit in both cases. How can you tell a loose wire from an empty socket? Cite readings and explain B’s path.'),
  model: beacon('比較兩種斷口','Compare the breaks'),
  emptySeries: beacon('串聯 · 空燈座','Series · empty socket'),
  emptyParallel: beacon('並聯 · 空燈座','Parallel · empty socket'),
  missingWire: beacon('並聯 · 拆去導線','Parallel · wire out'),
  across: beacon('A1 至 A2','A1 to A2'),
  through: beacon('流經 B','Through B'),
  walked: beacon('已找出的並聯通路　＋ → B → −','Parallel path traced　+ → B → −'),
  save: beacon('儲存作品','Save work'),
  samePotential: beacon('A1 和 A2 等電位，流經燈泡 A 的電流為零。這不代表兩點相對於負極都是 0 V。','A1 and A2 have the same potential. No current flows in A. This does not mean both points are at 0 V relative to the negative terminal.'),
  voltageGap: beacon('斷口兩端有電勢差，但電流不能越過斷口。','There is a potential difference across the gap. Current cannot cross the gap.'),
  oppositeSign: beacon('讀數是紅探針的電勢減去黑探針的電勢。對調探針會改變正負號，電流方向不變。','The reading is red potential minus black potential. Swapping probes changes its sign. The current keeps its direction.'),
  wireQ: beacon('只拆去 A2 至 B2 的導線，兩盞燈會怎樣？','What happens to each lamp if only the A2–B2 wire is removed?'),
  checkNote: beacon('原有筆記仍在。請到「實驗紀錄」對照量度結果，修訂或核對解釋。','Your earlier notes are here. Open Records to check or revise them against your measurements.'),
  checkBack: beacon('核對解釋後返回電路圖','Check explanation and return'),
  glowLook: beacon('亮點沿着電路移動。看看回線接點兩端的電壓和流經燈泡的電流。','Follow the dots. Compare the voltage across the return with the current through the lamp.'),
  traceLook: beacon('A 已經取下，B 還亮着。從正極出發，哪一條路可以回到負極？','A is out and B is lit. Which path leads from the positive terminal back to the negative one?'),
  saveNow: beacon('檢查解釋有沒有引用讀數。儲存作品後，請核對下載檔案並確認。','Check that your explanation cites readings. Save your work, check the download and confirm it.'),
  finished: beacon('兩張快照、三次量度、通路和解釋都已儲存。請和同學核對結論。','Two captures, three readings, a path and your explanation are saved. Compare conclusions with a classmate.'),
  review: beacon('查看紀錄','Review'),
  again: beacon('再試一次','Retry'),
  replay: beacon('在新分頁重試','Retry in a new tab'),
  hint0: beacon('電壓是兩點之間的電勢差。請比較接妥及拔去回線時，回線兩端的電壓和電路的電流。','Voltage is a difference in potential. Compare the voltage across the return and the current before and after unplugging it.'),
  hint1: beacon('用 3 V 電源和兩盞 18 Ω 燈。先拍原來的接線，第二張只改一條線。重選一對已接通的端子就可拆去該線。','Use a 3 V source and two 18 Ω lamps. Capture the starting circuit first. Select an already linked pair of terminals to remove just that wire.'),
  hint2: beacon('讀數是紅探針的電勢減去黑探針的電勢。A1、A2 在燈泡兩端，A2、B2 在拆走的導線兩端。','The meter subtracts black potential from red. A1 and A2 straddle lamp A. A2 and B2 straddle the missing wire.'),
  hint3: beacon('先在串聯取下 A，改為並聯時不要裝回。遇到斷口，可按正極重新出發。','Remove A in series and leave it out when switching to parallel. If you hit a break, start again at +.'),
  hint4: beacon('對照 A 燈泡兩端和空燈座兩端的電壓。用「因為…所以…」解釋 B 的通路，並核對正負號。','Compare the voltages across lamp A and its empty socket. Explain B’s path with a reason and check the signs of the readings.'),
}

// DD365 012 · Movable workbench, kept alongside the original W experiment.
export const freeWords: Record<string, Pair> = {
 // Real applications and laboratory inputs. Thresholds include equality.
 P: beacon('光感開關','Light sensor'),
 T: beacon('溫感開關','Temp sensor'),
 Pfull: beacon('光感開關','Light sensor'),
 Tfull: beacon('溫感開關','Temperature sensor'),
 night: beacon('入夜亮燈','Night light'),
 nightTip: beacon('調暗環境光線，看黃燈何時亮起。','Dim the room. When does the yellow LED turn on?'),
 hot: beacon('天熱送風','Cooling fan'),
 hotTip: beacon('提高環境溫度，讓風扇自動開動。','Warm the room until the fan starts.'),
 dayLevel: beacon('光度','Light'),
 temperature: beacon('溫度','Temp'),
 environment: beacon('實驗室環境','Lab conditions'),
 weatherGuide: beacon('拖動光度和溫度滑桿。選取光感或溫感開關，改變啟動方向及門檻。','Slide Light and Temp. Select a sensor to change its direction and threshold.'),
 sensorGuide: beacon('接線時把感應開關串入要控制的支路。兩端可互換。綠色橫線表示觸點閉合，電流仍需通路。','Wire the sensor switch in series with a load, either way round. A green bar means closed contacts. Current still needs a complete path.'),
 sensorNote: beacon('把感應開關串入支路。選取它可改門檻，再調光度或溫度。','Put a sensor in series. Set its threshold and vary light or temperature.'),
 contactNote: beacon('感應器內置開關，兩端可互換。達到門檻時閉合。','An integrated switch, wired either way. It closes at the threshold too.'),
 sensorInfo: beacon('這是感應器連控制器的兩個開關接點，並非裸光敏或熱敏電阻。控制器另有供電，這裏忽略其耗電、延遲及遲滯。到達門檻便閉合，接點本身不供電。','The two terminals are the contacts of a sensor-controlled switch, not a bare light-dependent resistor or thermistor. A separate controller supply, its consumption, delay and hysteresis are omitted. Equality closes the contacts. They supply no power.'),
 climateInfo: beacon('光度是 0 至 100% 的相對值。溫度由你調節，風扇及電熱器不會改變讀數。只供低壓模擬。','Light is a relative level from 0 to 100%. You set the temperature. Fans and heaters do not feed back into it. Low-voltage simulation only.'),
 threshold: beacon('啟動門檻','Threshold'),
 contactDark: beacon('暗時 ≤','Dark ≤'),
 contactBright: beacon('亮時 ≥','Bright ≥'),
 contactHot: beacon('熱時 ≥','Hot ≥'),
 contactCold: beacon('冷時 ≤','Cold ≤'),
 lowerOne: beacon('減少一格','Decrease by one'),
 higherOne: beacon('增加一格','Increase by one'),
 sunUp: beacon('日間','Day'),
 dusk: beacon('黃昏','Dusk'),
 icy: beacon('降溫','Cool'),
 warmer: beacon('升溫','Warm'),
 shadeCool: beacon('清涼日間','Cool day'),
 shadeHot: beacon('悶熱黃昏','Hot dusk'),
 brightHot: beacon('炎熱日間','Hot day'),
 missions: beacon('生活任務','Missions'),
 missionHelp: beacon('選一項任務，改動電路，再測試不同環境。切換任務時會保留草稿，離開前請儲存作品。','Choose a job, edit its circuit and test several conditions. Switching keeps each draft. Save your work before leaving.'),
 fieldGuide: beacon('點按照片查看裝置。改好電路後，按「測試」檢查所有條件及記錄讀數。','Open the photo to try the device. After an edit, choose Test to check all conditions and record readings.'),
 sceneView: beacon('看實景','Try it'),
 editCircuit: beacon('改電路','Edit circuit'),
 freeDesk: beacon('原來的實驗桌','My free build'),
 freeBack: beacon('返回自由搭建','Back to free build'),
 returnToWork: beacon('繼續修改','Keep editing'),
 taskHint: beacon('提示','Hint'),
 restartTask: beacon('重試','Retry'),
 restartAsk: beacon('重新開始這項任務？先前通過測試的設計仍會保留。','Restart this mission? Your last successful design will be kept.'),
 restoreAsk: beacon('用上次通過測試的設計取代這份草稿？可使用復原。','Replace this draft with your last successful design? You can undo this.'),
 restoreProof: beacon('取回已驗證設計','Restore tested design'),
 proofNote: beacon('上次的測試已記錄。改動後請重新測試。','Your earlier test is on record. Retest this revision.'),
 recordNote: beacon('這組讀數已記錄在作品內。離開前請儲存。','These measurements are in your work. Save before leaving.'),
 tested: beacon('已驗證','Tested'),
 draft: beacon('草稿','Draft'),
 run: beacon('測試','Test'),
 results: beacon('測試結果','Test results'),
 allMet: beacon('裝置符合全部條件','All checks passed'),
 lookAgain: beacon('這個情況還要調整','Check this condition'),
 testIntro: beacon('同一接線逐一測試。選一行套用環境，查看實景。','One circuit, several tests. Pick a row to try its conditions on the device.'),
 actual: beacon('實測','Measured'),
 expected: beacon('目標','Target'),
 replayCase: beacon('在實景試用','Try in the scene'),
 outputOn: beacon('開','On'),
 outputOff: beacon('關','Off'),
 missingOutput: beacon('請檢查指定編號的元件是否仍在。','Check the labelled outputs are present.'),
 missingSwitch: beacon('這一題需要手動開關 S1。','This job needs manual switch S1.'),
 wrongColour: beacon('選取 D1，核對任務指定的顏色。','Select D1 and check the requested colour.'),
 wrongDirection: beacon('風扇倒轉了。請核對電流方向。','The fan is running backwards. Check the current direction.'),
 mismatch: beacon('對照目標和讀數，檢查門檻、接線及極性。','Compare the target and readings. Check the threshold, wiring and polarity.'),
 outOfRange: beacon('風扇電流未達指定範圍。試調 V1。','Fan current is outside its range. Try adjusting V1.'),
 soundWaves: beacon('波紋表示蜂鳴器通電。啟用聲音後，重新通電時會短鳴一次。','Ripples mean the buzzer has power. Enable sound for a brief chirp each time power returns.'),
 fieldBoundary: beacon('實景是模擬示意。光度和溫度由你設定，數值只供實驗，不代表實物的安全設定。','Illustrated simulation. You set light and temperature. The values are for experiments only and do not specify safe operating limits.'),
 usepier: beacon('黃昏時光線減弱，感應開關閉合，步道便自動亮燈迎接行人。','As daylight fades, the sensor closes the circuit and lights the path for walkers.'),
 usepier2: beacon('維修員可在白天閉合 S1 試燈。打開旁路，步道燈又由光感開關控制。','A worker can close S1 to test the lamp in daylight. Open the bypass to give control back to the light sensor.'),
 useglasshouse: beacon('溫室升溫時，感應開關接通風扇。降溫後它會自行停轉。','The greenhouse fan starts when the air warms up and stops again as it cools.'),
 useglasshouse2: beacon('溫度決定何時通風，串聯電阻則限制電流，讓幼苗旁的風扇轉慢一點。','Temperature decides when to ventilate. Series resistance limits current for a gentler breeze around the seedlings.'),
 usecargo: beacon('運送箱回暖時，司機可從紅燈和短鳴知道該檢查箱子。','When the box warms up, a red light and a short beep remind the rider to check the load.'),
 usecargo2: beacon('司機打開蜂鳴器支路的 S1 後，仍可從紅燈看出箱子正在警報。','Opening S1 cuts power to the buzzer branch. The rider can still see the red warning light.'),
 useshelter: beacon('天氣轉冷，溫感開關便接通電暖板。試把溫度調高，看看它何時斷開。','The temperature switch connects the heater in cold weather. Raise the temperature to find when it disconnects.'),
 useshelter2: beacon('照顧者可從屋外的琥珀色燈看出加熱支路何時接通。燈光無法量出屋內溫度。','The amber light shows when the heater branch is connected. It cannot tell the carer how warm the shelter is.'),
 usecamera: beacon('日光足夠時，綠燈提醒觀察員可以開始記錄白鷺的活動。','The green light tells observers when there is enough daylight to log egret activity.'),
 usecamera2: beacon('綠燈顯示光線充足。天氣同時炎熱，基地的測試警報才會接通。','Green means there is enough light. The test alarm at the base also needs hot weather before it can switch on.'),
 usetunnel: beacon('陰暗的清晨只需要照明。晴朗炎熱的午後，排風扇可獨立開動。','Only the lamp is needed on a dim, cool morning. The fan can run alone on a hot, bright afternoon.'),
 usetunnel2: beacon('炎熱時，日間亮燈也能提醒騎行者風扇已啟動。入夜後，風扇停轉仍可照明。','On a hot day, the extra light can signal to cyclists that the fan is running. At night the light can stay on without the fan.'),
 sitepier: beacon('海濱步道','Harbour walk'),
 siteglasshouse: beacon('天台溫室','Rooftop greenhouse'),
 sitecargo: beacon('雪糕運送箱','Ice-cream delivery'),
 siteshelter: beacon('花園貓屋','Garden cat shelter'),
 sitecamera: beacon('濕地觀察站','Wetland lookout'),
 sitetunnel: beacon('單車隧道','Cycle tunnel'),
 altpier: beacon('海濱欄杆旁的圓柱燈，燈罩下有光感應器。','A waterfront bollard lamp with a light sensor below the diffuser.'),
 altglasshouse: beacon('天台溫室玻璃牆上的五葉通風扇。','Five-blade ventilation fan on a greenhouse wall.'),
 altcargo: beacon('單車後方運送箱上的紅色警示燈和黑色蜂鳴器。','Red indicator and black buzzer on a bicycle delivery box.'),
 altshelter: beacon('貓屋入口旁的電暖板和琥珀色指示燈。','Heater vent and amber indicator beside a cat shelter entrance.'),
 altcamera: beacon('濕地觀察器鏡頭下的綠色指示燈和蜂鳴器。','Green indicator and buzzer on a wetland observation device.'),
 alttunnel: beacon('山邊單車隧道入口的照明燈和排風扇。','Light and extractor fan at a hillside cycle tunnel entrance.'),
 namepier: beacon('黃昏自動亮燈','Dusk lighting'),
 goalpier: beacon('調校 P1。光度在 35% 或以下時，黃燈 D1 才亮。','Tune P1. Yellow D1 should light only at or below 35% light.'),
 hintTaskpier: beacon('選取 P1，調低啟動門檻。把光度調到 35%，再試 36%。留意開關觸點。','Select P1 and lower the threshold. Compare the contacts at 35% and 36% light.'),
 namepier2: beacon('日間維修旁路','Daytime override'),
 goalpier2: beacon('閉合 S1 時黃燈 D1 必須亮。斷開後，光度在 35% 或以下才亮。','Closing S1 must light yellow D1. With S1 open, it should light only at 35% or below.'),
 hintTaskpier2: beacon('把 S1 與 P1 並聯。將兩個開關的左端相連，再連接兩個右端。','Wire S1 in parallel with P1. Join their two left ends, then their two right ends.'),
 nameglasshouse: beacon('熱天通風','Vent in the heat'),
 goalglasshouse: beacon('溫度達 28 °C 或以上，F1 才正轉。找出 T1 反應相反的原因。','F1 should run forward only at 28 °C or above. Why is T1 reacting the other way?'),
 hintTaskglasshouse: beacon('選取 T1，比較「冷時」和「熱時」。在 27 °C 和 28 °C 各試一次。','Select T1. Compare Cold and Hot. Test at both 27 °C and 28 °C.'),
 nameglasshouse2: beacon('幼苗微風','A gentler breeze'),
 goalglasshouse2: beacon('30 °C 或以上才送風。調節 V1，讓 F1 正轉時的電流為 80 至 90 mA。','Vent only from 30 °C. Adjust V1 for 80–90 mA through F1 in the forward direction.'),
 hintTaskglasshouse2: beacon('先把溫度調至 30 °C。選取 F1 看電流，稍微減小串聯的 V1，看看電流如何改變。','Set 30 °C. Select F1 to read its current. Reduce V1 a little and see what changes.'),
 namecargo: beacon('送貨警報','Delivery alert'),
 goalcargo: beacon('修好回線。箱內達 −4 °C 或以上，紅燈 D1 和蜂鳴器 Z1 才一起通電。','Repair the return. Only at −4 °C or warmer should red D1 and buzzer Z1 both turn on.'),
 hintTaskcargo: beacon('看 Z1 右端的負極。它能沿導線回到電池的負極嗎？試把它接到 D1 右端。','Follow the right end of Z1 back to battery negative. Try joining it to the right end of D1.'),
 namecargo2: beacon('保留紅燈','Keep the warning light'),
 goalcargo2: beacon('達 −4 °C 才亮紅燈 D1。警報時閉合 S1 才讓 Z1 通電，斷開它不可熄燈。','Red D1 warns from −4 °C. Only closing S1 during the warning should power Z1. Opening S1 must keep the light on.'),
 hintTaskcargo2: beacon('讓 S1 只控制 Z1 所在的支路。把 S1 右端接到 Z1 正極。螢幕的「靜音」只控制播放。','Put S1 only in the buzzer branch. Wire its right end to Z1 positive. Mute affects playback only.'),
 nameshelter: beacon('冷天取暖','Cold-weather heat'),
 goalshelter: beacon('調整 T1，讓電暖板 H1 只在 14 °C 或以下發熱。','Adjust T1 so heater H1 draws power only at 14 °C or below.'),
 hintTaskshelter: beacon('觀察 14 °C 和 15 °C 時的觸點。選取 T1，試改閉合的方向。','Compare the contacts at 14 °C and 15 °C. Select T1 and change which side closes it.'),
 nameshelter2: beacon('加熱指示燈','Heater indicator'),
 goalshelter2: beacon('接上黃燈 D1。14 °C 或以下，H1 發熱時燈才亮。','Connect yellow D1. At 14 °C or below, light it with heater H1. Both must turn off above 14 °C.'),
 hintTaskshelter2: beacon('把 D1 並聯在 H1 兩端。D1 左端要接近電池正極的一側。不要讓指示燈繞過 T1。','Wire D1 across H1, left side towards battery positive. Keep the indicator under the control of T1.'),
 namecamera: beacon('日間觀察','Daylight watch'),
 goalcamera: beacon('調校 P1。光度達 60% 或以上，觀察站的綠燈 D1 才亮。','Tune P1. Light green D1 only when light reaches 60% or more.'),
 hintTaskcamera: beacon('選取 P1，先決定亮時或暗時閉合，再比較 59% 和 60%。','Select P1. Decide which side should close the switch, then compare 59% with 60%.'),
 namecamera2: beacon('兩個條件','Two conditions'),
 goalcamera2: beacon('光度達 60% 才亮綠燈 D1。此時若也達 30 °C，基地測試器 Z1 才通電。','Green D1 lights from 60%. Power base-station tester Z1 only when it is also at least 30 °C.'),
 hintTaskcamera2: beacon('D1 只受 P1 控制。讓 Z1 的電流先後經過 P1 和 T1。檢查 T1 右端與 Z1 正極的缺口。','D1 needs only P1. Route current to Z1 through both P1 and T1. Check the gap between T1 right and Z1 positive.'),
 nametunnel: beacon('分開控制','Separate controls'),
 goaltunnel: beacon('修好風扇支路。光度在 30% 或以下才亮黃燈 D1，達 32 °C 才讓 F1 正轉。','Repair the fan branch. Light yellow D1 only at 30% or below. Run F1 forward only from 32 °C.'),
 hintTasktunnel: beacon('T1 和 F1 應在同一支路。點按 T1 右端及 F1 左端，再逐一改變光度和溫度。','Put T1 and F1 on the same branch. Tap T1 right and F1 left, then vary one input at a time.'),
 nametunnel2: beacon('高溫加燈','Extra light in heat'),
 goaltunnel2: beacon('暗至 30% 或以下，或熱至 32 °C 或以上，黃燈 D1 都要亮。F1 仍只在高溫正轉。','Light yellow D1 at 30% or below OR at 32 °C or above. Run F1 forward only in the heat.'),
 hintTasktunnel2: beacon('加入第二個溫感開關，設為 32 °C 或以上閉合。把它並聯在 P1 兩端。保留 F1 原有的支路。','Add a second temperature switch. Set it to close from 32 °C. Wire it across P1 and leave the fan branch intact.'),

 title: beacon('自由搭建','Free build'),
 open: beacon('自由搭建','Free build'),
 fixed: beacon('固定接線台','Fixed bench'),
 wiring: beacon('自由接線','Free wiring'),
 back: beacon('返回開關展台','Back to Switch'),
 example: beacon('試玩範例','Examples'),
 empty: beacon('清空','Clear'),
 save: beacon('儲存','Save'),
 help: beacon('玩法與模型','How it works'),
 parts: beacon('元件盤','Parts'),
 drag: beacon('拖到桌上，或點按加入。','Drag to the board or tap to add.'),
 board: beacon('可自由移動元件的電路實驗桌','Movable circuit workbench'),
 B: beacon('電池組','Battery'),
 L: beacon('燈泡','Lamp'),
 S: beacon('開關','Switch'),
 R: beacon('電阻','Resistor'),
 F: beacon('風扇','Fan'),
 J: beacon('接線點','Junction'),
 add: beacon('加入','Add'),
 remove: beacon('移除','Remove'),
 adjust: beacon('元件設定','Part settings'),
 alone: beacon('最多可放四組電池。選取一組可改變電壓或極性。','Use up to four batteries. Select one to set its voltage or polarity.'),
 full: beacon('空間不足。請擴大實驗桌，或移動、移除元件。','Expand the board, move a part or remove one to make room.'),
 max: beacon('導線已達上限。請擴大實驗桌或先拆一條線。','Wire limit reached. Expand the board or remove a wire.'),
 wire: beacon('接線','Wire'),
 meter: beacon('量度','Probe'),
 swap: beacon('對調探針','Swap probes'),
 cancel: beacon('取消選取','Cancel'),
 total: beacon('總電流','Total current'),
 voltage: beacon('電壓','Voltage'),
 current: beacon('電流','Current'),
 power: beacon('功率','Power'),
 resistance: beacon('電阻值','Resistance'),
 flip: beacon('倒轉電池極性','Reverse polarity'),
 toggle: beacon('切換開關','Toggle switch'),
 shut: beacon('閉合開關','Close switch'),
 release: beacon('打開開關','Open switch'),
 short: beacon('短路','Short'),
 flowing: beacon('有電流','Flowing'),
 idle: beacon('沒有電流','No current'),
 absent: beacon('未放電池','No battery'),
 unknown: beacon('未定','Floating'),
 unknownI: beacon('未定','Unknown'),
 shortNote: beacon('兩極被直接接通，模擬已暫停。移除旁路或打開開關。','The battery is shorted. Simulation paused. Remove the bypass or open a switch.'),
 zero: beacon('兩點等電位。導線兩端為零伏時，仍可有電流通過。','Equal potential. An ideal wire can carry current with zero volts across it.'),
 floating: beacon('兩點沒有共同的電勢參考，電壓未定。','These points share no potential reference. Their voltage difference is unknown.'),
 polarity: beacon('讀數是紅探針的電勢減去黑探針的電勢。','The reading is the red potential minus the black potential.'),
 wireHint: beacon('點按兩個接點或拖線連接。按導線可拆去該線。','Tap two terminals or drag between them. Tap a wire to remove it.'),
 first: beacon('已選 {pin}。再按另一接點，重選原接點可取消。','Selected {pin}. Tap another terminal, or tap the same one to cancel.'),
 probeFirst: beacon('先按一個接點放紅探針，再按另一點放黑探針。','Tap a point for red, then another for black.'),
 probeSecond: beacon('紅探針在 {pin}。再按另一個接點放黑探針。','Red at {pin}. Tap the black probe position.'),
 emptyTitle: beacon('從一組電池開始','Start with a battery'),
 emptyHint: beacon('把元件拖到這裏，或點按元件盤。','Drop parts here or tap the tray.'),
 start: beacon('按橙色開關試亮燈泡，也可以直接拖入新元件。','Tap the orange switch to light the lamp, or drag in a new part.'),
 light: beacon('試加一把風扇，把兩端分別接到燈泡兩端。','Add a fan. Connect each end to a different end of the lamp.'),
 tip: beacon('動手試試','Try this'),
 reference: beacon('只限低壓直流模擬。切勿把實物電池並聯、反接或短路，切勿使用市電。','Low-voltage simulation only. Never parallel, reverse or short real batteries. Never use mains electricity.'),
 noBatteryHint: beacon('加入電池，再經過燈泡把正負兩極連成迴路。','Add a battery. Make a loop through a lamp from + to −.'),
 loadHint: beacon('沿着亮點找通路。改變電阻，觀察電流和亮度。','Follow the dots. Change a resistance and compare current and brightness.'),
 select: beacon('點按元件可查看讀數和設定。拖動元件時，導線會跟隨。','Tap a part for readings and settings. Wires follow when it moves.'),
 battery: beacon('電源電壓','Supply voltage'),
 fanInfo: beacon('風扇以 24 Ω 負載近似。旋轉只示意電流的方向和相對大小。','The fan models a 24 Ω load. Spin shows current direction and relative size.'),
 reverse: beacon('反向旋轉','Reverse spin'),
 forward: beacon('正向旋轉','Forward spin'),
 still: beacon('停止','Stopped'),
 junction: beacon('接到同一接線點的導線相通。輕按銅環接線，拖動銅環移位。','Wires at this junction are connected. Tap its copper ring to connect. Drag it to move.'),
 links: beacon('相連導線','Connections'),
 replaceExample: beacon('以範例取代目前的自由搭建？固定接線台及其他作品會保留。','Replace this free build with the example? The fixed bench and other work stay intact.'),
 clear: beacon('清空這張實驗桌？可用復原返回原設計。其他作品會保留。','Clear this board? Undo restores it. Other experiments stay intact.'),
 reset: beacon('重設自由搭建？固定接線台及其他作品會保留。','Reset the free build? The fixed bench and other work stay intact.'),
 left: beacon('左端','left'),
 right: beacon('右端','right'),
 terminal: beacon('接點','terminal'),
 undo: beacon('復原','Undo'),
 zoomIn: beacon('放大實驗桌','Zoom in'),
 zoomOut: beacon('縮小實驗桌','Zoom out'),
 fit: beacon('顯示整張實驗桌','Fit board'),
 previous: beacon('上一個元件','Previous part'),
 next: beacon('下一個元件','Next part'),
 into: beacon('拖入元件','Place parts'),
 placeInfo: beacon('拖入或點按加入元件。最多可放四組電池。按「大桌」可把可用面積擴至四倍。','Drag or tap to add parts, including up to four batteries. Choose Expand for four times the space.'),
 circuit: beacon('試接通迴路','Make a loop'),
 connectInfo: beacon('依次按兩個圓形接點，或從元件的一端拖到另一個接點。再選同一對接點或按導線便可拆線。交叉的導線互不相連。點按開關本體可開合。','In Wire, tap two terminals or drag a lead from one end of a part to another terminal. Repeat the pair or tap the wire to remove it. Crossing wires do not connect. Tap a switch to toggle it.'),
 measureInfo: beacon('選量度，再按兩個接點。電壓為紅端電勢減黑端電勢。浮置部分之間的電壓可能未定。多組電池時，頂部顯示負載總功率。','Choose Probe and tap two terminals. The reading is red minus black. Disconnected sections may float. With multiple batteries the top reading is total load power.'),
 model: beacon('模型與界限','Model and limits'),
 modelInfo: beacon('電池及導線是理想元件。燈泡光暈代表相對功率，LED 亮度按正向電流示意。亮點表示傳統電流，虛線表示分流未定。並聯電池的理想模型不能決定各電池的分流。短路或電壓衝突時，全桌暫停計算。','Batteries and wires are ideal. Lamp glow shows relative power. LED brightness follows forward current. Dots show conventional current. Dashed leads mark an unknown split, as with identical ideal batteries in parallel. A short or voltage conflict pauses the whole simulation.'),
 keyboard: beacon('鍵盤操作','Keyboard controls'),
 keys: beacon('以 Tab 選取，按 Enter 或空格操作。方向鍵在元件上可移動元件，在桌面上可平移視野。按住 Shift 加大步幅。Delete 移除，Escape 取消。','Tab to a part or terminal. Press Enter or Space to activate. Arrows move a focused part or pan the focused board. Hold Shift for larger steps. Delete removes a part and Escape cancels.'),
 inspect: beacon('觀察和改動','Inspect and adjust'),
 inspectInfo: beacon('點按元件讀取電壓、電流和功率。按 LED 選色，按變阻器再拖動桌下的滑桿。按電池可改變極性或電壓。','Select parts to inspect readings. Choose an LED colour, select a variable resistor to use its slider or change a battery’s voltage and polarity.'),
 ambiguity: beacon('多條理想導線相通，無法唯一確定每條線的電流。','Multiple ideal paths make individual wire currents indeterminate.'),
 dragMore: beacon('拖入或點按','Drag or tap'),
 stop: beacon('停止動態效果','Pause motion'),
 play: beacon('播放動態效果','Play motion'),
 split: beacon('拆去導線','Remove wire'),
 ends: beacon('接點','Terminals'),
 closed: beacon('已閉合','Closed'),
 opened: beacon('已打開','Open'),
 glow: beacon('發光','Lit'),
 dark: beacon('不亮','Unlit'),
 fixedNote: beacon('元件可隨意移動。只在接點連接導線，交叉處互不相通。','Move parts freely. Wires meet only at terminals, never at crossings.'),
 where: beacon('拖動元件本體移位。放在桌外可取消。','Drag a part by its body. Release outside to cancel.'),
 choose: beacon('按元件查看讀數','Tap a part for readings'),
 drop: beacon('放在桌上','Drop on the board'),
 again: beacon('試試其他設計','Try another design'),
 held: beacon('按住移動','Drag to move'),
 red: beacon('紅探針','Red probe'),
 black: beacon('黑探針','Black probe'),
 at: beacon('在','at'),
 wires: beacon('導線','Wires'),
 status: beacon('電路狀態','Circuit status'),
 same: beacon('已有四組電池。點按可選取電池。','Four batteries on the board. Tap to select one.'),
 fanHint: beacon('把風扇兩端分別接到燈泡的兩端。閉合開關，觀察風扇。','Connect each fan terminal to a different lamp terminal. Close the switch and watch the fan.'),
 tipSwap: beacon('倒轉電池極性，觀察風扇的轉向。','Reverse the battery and watch the fan change direction.'),
 hintShort: beacon('供電暫停','Power paused'),
 G: beacon('電流計','Gauge'),
 H: beacon('電熱器','Heater'),
 D: beacon('彩色 LED','LED'),
 Z: beacon('蜂鳴器','Buzzer'),
 V: beacon('變阻器','Variable Ω'),
 variable: beacon('變阻器','Variable resistor'),
 ledRed: beacon('紅','Red'),
 ledYellow: beacon('黃','Yellow'),
 ledGreen: beacon('綠','Green'),
 ledBlue: beacon('藍','Blue'),
 colour: beacon('LED 顏色','LED colour'),
 ledHint: beacon('左正、右負。正向電壓高於 {v} V 時亮起，內置 100 Ω 限流電阻。','Left +, right −. Lights above {v} V with a built-in 100 Ω resistor.'),
 ledInfo: beacon('按 LED 選色。左正、右負。每顆模組內置 100 Ω 限流電阻。正向電壓超過起亮電壓後，電流等於超出的電壓除以 100 Ω。這裏紅、黃、綠、藍分別採用 1.8、2.0、2.2 和 2.8 V。實物特性各異。反接時此模型截止，不模擬擊穿。','Select an LED to change colour. Left +, right −. Above its forward threshold the excess voltage drives current through a built-in 100 Ω resistor. The model uses 1.8, 2.0, 2.2 and 2.8 V for red, yellow, green and blue. Real components vary. Reverse current and breakdown are excluded.'),
 reverseBias: beacon('反接','Reversed'),
 below: beacon('未導通','Not conducting'),
 ledLive: beacon('已亮起','Lit'),
 dialInfo: beacon('把變阻器串入支路，兩端可互換。滑桿可調至 0 至 200 Ω。按兩旁的按鈕或方向鍵可逐次改變 1 Ω。選取另一個變阻器可切換控制。調至 0 Ω 等同導線，切勿直接接在電池兩極。','Insert the variable resistor in series. Its terminals are interchangeable. Drag the slider from 0 to 200 Ω. Use the buttons or arrow keys for 1 Ω steps. Select another variable resistor to control it. At 0 Ω it acts as a wire. Never connect it directly across a battery.'),
 dialHint: beacon('串入支路，兩端可互換。滑桿可調至 0 至 200 Ω。0 Ω 等同導線。','Wire either way in series. Slide from 0 to 200 Ω. At 0 Ω it acts as a wire.'),
 decrease: beacon('減少 1 Ω','Decrease by 1 Ω'),
 increase: beacon('增加 1 Ω','Increase by 1 Ω'),
 signal: beacon('彩燈警報站','Signal station'),
 signalTip: beacon('調節風扇與藍燈，再試另一支路的警報。','Tune the fan and blue LED. Test the separate alarm.'),
 signalStart: beacon('啟用聲音，閉合 S1，再拖動 V1。哪些元件會改變？','Enable sound, close S1 and slide V1. Which parts change?'),
 signalArmed: beacon('閉合 S1，再拖動 V1。觀察兩條支路的變化。','Close S1 and slide V1. Compare the two branches.'),
 signalLive: beacon('拖動 V1，觀察風扇和 LED。打開再閉合 S1 可重試警報。','Slide V1. Watch the fan and LEDs. Open and close S1 to test the alarm again.'),
 signalMuted: beacon('啟用聲音可試聽警報。拖動 V1，哪一顆 LED 會改變？','Enable sound to try the alarm. Slide V1. Which LED changes?'),
 soundLabel: beacon('蜂鳴器聲音','Buzzer sound'),
 dial: beacon('調節電阻','Adjust resistance'),
 soundOn: beacon('啟用聲音','Enable sound'),
 soundOff: beacon('靜音','Mute'),
 retrySound: beacon('重試聲音','Retry audio'),
 noAudio: beacon('未能播放聲音。仍可看蜂鳴器的金色聲波和讀數。','Audio unavailable. Watch the gold waves and check the readings.'),
 buzzing: beacon('正在短鳴','Beeping'),
 ready: beacon('已通電','Powered'),
 silent: beacon('已靜音','Muted'),
 soundReady: beacon('已啟用聲音。每次重新通電只短鳴一次。','Sound enabled. Each new connection gives one short beep.'),
 buzzHint: beacon('左正、右負。正向電壓高於 1.5 V 時顯示聲波。啟用聲音後可聽到短鳴。','Left +, right −. Waves appear above 1.5 V. Enable sound for a short beep.'),
 buzzInfo: beacon('蜂鳴器預設靜音。啟用聲音後，每次重新通電短鳴一次。已通電時按「啟用聲音」便可試聽。按「靜音」或離開分頁即停止。金色聲波表示電路已驅動蜂鳴器。此模型只讓正向電壓超過 1.5 V 的部分推動 150 Ω 負載，沒有模擬實際音量。','The buzzer starts muted. Enable sound for a brief beep each time it powers up, or to hear an already powered buzzer. Mute or leave the tab to stop it. Gold waves mean electrically active. The model drives 150 Ω with forward voltage above 1.5 V. Loudness is illustrative.'),
 signedV: beacon('左減右','Left − right'),
 lights: beacon('雙色調光','Colour studio'),
 lightsTip: beacon('推高電阻。兩顆 LED 哪一顆先熄滅？','Raise the resistance. Which LED turns off first?'),
 lightsNote: beacon('向右拖動 V1，觀察哪顆 LED 先熄滅。再按 LED 換色。','Slide V1 right. Which LED goes dark first? Tap an LED to change colour.'),
 speed: beacon('風扇調速','Fan control'),
 speedTip: beacon('用同一個滑桿調節風扇與燈泡。','Use one slider to control a fan and lamp.'),
 speedNote: beacon('拖動 V1，比較風扇轉速和燈泡亮度。按風扇查看電流。','Slide V1 to compare fan speed and lamp brightness. Select the fan for current.'),
 alarm: beacon('聲光警報','Light & sound'),
 alarmTip: beacon('啟用聲音，再閉合開關。能令紅燈獨自亮起嗎？','Enable sound and close the switch. Can the red light work alone?'),
 alarmNote: beacon('按「啟用聲音」，再閉合橙色開關。靜音時也可看聲波。','Enable sound, then close the orange switch. Watch the waves even when muted.'),
 alarmArmed: beacon('閉合橙色開關，觀察 LED，並聽一次短鳴。','Close the orange switch. Watch the LED and listen for one short beep.'),
 alarmMuted: beacon('蜂鳴器已通電。按「啟用聲音」可試聽一次。','Buzzer powered. Choose Enable sound to hear it once.'),
 alarmOn: beacon('打開開關，再閉合一次。倒轉電池後結果會怎樣？','Open and close the switch. What happens if you reverse the battery?'),
 alertOff: beacon('檢查極性和電壓。蜂鳴器要正向電壓高於 1.5 V。','Check polarity and voltage. The buzzer needs more than 1.5 V forward.'),
 moduleHint: beacon('左正、右負。選取 LED 或蜂鳴器，查看起動條件。','Left +, right −. Select the LED or buzzer to see when it turns on.'),
 unresolved: beacon('未能求解','No solution'),
 unresolvedNote: beacon('未能確定讀數。請簡化電路或復原上一步。','Readings unavailable. Simplify the circuit or undo your last change.'),
 draw: beacon('負載總功率','Load power'),
 outPower: beacon('輸出功率','Supplied'),
 inPower: beacon('吸收功率','Absorbed'),
 heat: beacon('發熱','Heating'),
 cool: beacon('未通電','Off'),
 gauge: beacon('串聯 36 Ω 電流計會改變支路電流。由左至右為正，反向為負。','Wire this 36 Ω gauge in series. It changes the branch current. Left to right is positive.'),
 heater: beacon('30 Ω 電熱器的光暈按功率變化。這裏不計算溫度。','This 30 Ω heater glows with power. Temperature is not calculated.'),
 gaugeInfo: beacon('把要量度的支路拆開一處，串入電流計。刻度為 −500 至 +500 mA，電流從左端流入時為正。線圈電阻為 36 Ω，會改變讀數。若只想查看原來的電流，請直接選取元件。','Open one wire and insert the gauge in series. Its scale runs from −500 to +500 mA. Current entering on the left is positive. The 36 Ω coil changes the circuit. Select a part to inspect its original current without adding the gauge.'),
 conflict: beacon('電壓衝突','Conflict'),
 conflictNote: beacon('這些電池要求同一對接點有不同電壓，模擬已暫停。請拆線或改回相同的電壓和極性。','The batteries impose incompatible voltages. Simulation paused. Disconnect a lead or match voltage and polarity.'),
 shareNote: beacon('理想電池的分流未定。選取燈泡查看通過它的電流。','The battery split is unknown. Select the lamp to see its current.'),
 parallelNote: beacon('虛線表示分流未定。先量燈泡兩端，再比較兩組電池的電壓。','Dashed leads have an unknown split. Probe the lamp, then compare the batteries.'),
 seriesNote: beacon('量度燈泡兩端。倒轉 B2 的極性，再比較燈泡的功率。','Probe the lamp. Reverse B2 and compare the lamp power.'),
 cancelNote: beacon('兩組電池的電壓互相抵銷。量度各組電池，再倒轉 B2。','The voltages cancel. Probe each battery, then reverse B2.'),
 twoNote: beacon('選取各電池可調節電壓。亮點代表電流，頂部顯示負載總功率。','Choose each battery to set its voltage. Dots show current. The top reading is total load power.'),
 studioNote: beacon('閉合開關，留意電熱器和指針。再把兩組電池都倒轉。','Close the switch. Watch the heater and needle. Then reverse both batteries.'),
 pausedNote: beacon('模擬暫停，沒有有效讀數。','Simulation paused. No valid readings.'),
 experiment: beacon('選一個電路開始','Choose a circuit'),
 experimentHelp: beacon('所有元件均可移動和改接。復原可找回上一次設計。','Every part can be moved or rewired. Undo brings your design back.'),
 single: beacon('開燈任務','Light the lamp'),
 singleTip: beacon('閉合開關，再把風扇接到燈泡兩端。','Close the switch. Add a fan across the lamp.'),
 series: beacon('電池串聯','Series batteries'),
 seriesTip: beacon('兩組 3 V 電池能讓燈泡更亮嗎？','Can two 3 V batteries make the lamp brighter?'),
 parallel: beacon('電池並聯','Parallel batteries'),
 parallelTip: beacon('改用並聯，燈泡兩端的電壓是多少？','What voltage does the lamp get in parallel?'),
 opposed: beacon('反向串聯','Opposing batteries'),
 opposedTip: beacon('兩組電池都有電壓，燈泡為何不亮？','Both batteries have voltage. Why is the lamp dark?'),
 studio: beacon('暖風工作室','Wind & warmth'),
 studioTip: beacon('開啟電熱器，風扇轉速會改變嗎？','Will switching on the heater change fan speed?'),
 blank: beacon('空白實驗桌','Empty board'),
 blankTip: beacon('自由放置元件，試做一個有兩個開關的電路。','Start from scratch. Try a circuit with two switches.'),
 expand: beacon('大桌','Expand'),
 shrink: beacon('小桌','Shrink'),
 expanded: beacon('已擴至四倍面積。拖動空白處可平移，按縮放比例可全覽。','Four times the space. Drag the background to pan. Tap the scale to fit.'),
 needSpace: beacon('部分元件仍在小桌以外或數量超出上限。請先移回或移除，亦可用全覽。','Move parts inside the small board and meet its limits, or use Fit to see the whole board.'),
 boardInfo: beacon('小桌可放 16 個元件和 36 條線。大桌可放 40 個元件和 72 條線。放大後拖動空白處平移，點按小地圖跳到別處，按百分比全覽。','Use 16 parts and 36 wires, or expand to 40 parts and 72 wires. Drag empty space to pan when zoomed in. Tap the map to jump. Tap the percentage to fit.'),
 map: beacon('定位圖。點按移動視野，或使用方向鍵。','Board map. Tap to jump or use arrow keys.'),
 fitAll: beacon('全覽','Fit'),
 cellHint: beacon('最多四組電池，逐組選取即可調校。','Up to four batteries. Select each to adjust it.'),
 tryMore: beacon('電池實驗','Battery experiments'),
 pairInfo: beacon('在模擬器內把第一組負極接到第二組正極，外端經燈泡接通，觀察串聯。比較並聯時請從「試玩範例」開始。量度燈泡兩端，並比較功率。','In the simulation, connect the first − to the second +, then join the outer ends through a lamp. Compare with Parallel batteries in Examples. Probe the lamp and compare power.'),
 bigFull: beacon('大桌最多放 40 個元件。請移動或移除元件後再試。','The large board holds up to 40 parts. Move or remove a part first.'),
 bigMax: beacon('大桌已有 72 條導線。請先拆一條線。','The large board has 72 wires. Remove a wire first.'),
 studioOn: beacon('打開開關，只觀察指針的變化。倒轉兩組電池後，電流方向又怎樣？','Open the switch and watch the needle. Which way does current flow if you reverse both batteries?'),
 shiftFlow: beacon('多組理想電池形成相同電壓的通路。個別電池的電流和功率未定。','Parallel ideal sources can set the same voltage. Their individual currents and powers are unknown.'),
}

export const keepPanel = {
  title: { 'zh-HK': '保留作品', en: 'Keep work' },
  cancel: { 'zh-HK': '取消', en: 'Cancel' },
  restored: { 'zh-HK': '已取回上次保留的作品。', en: 'Restored your work from last time.' },
  scope: { 'zh-HK': "保留電路設計及實驗記錄。課堂回應請另存。", en: "Keeps circuit designs and experiments. Save classroom responses separately." },
}
