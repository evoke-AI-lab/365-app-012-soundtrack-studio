import {freeBench} from './free-view.mjs'
import {lighthouse} from './beacon.mjs'
import {glowPair,traceProof} from './lighthouse.mjs'
import {lens as voltageLens} from './lens.mjs'
import {traceDesk,observations,sheetStyle} from './path-lab.mjs'
import {studio as instruments} from './instruments.mjs'
import {exhibit} from './exhibit.mjs'
import {materials,observe,trial} from './profile.mjs'
export function studio(c){
 const {t,l,e,get,set,b,art,icon,on,off,idx,render,show,close,say,assigned,switchTo}=c
 const opts={show:true,t,hold:matchMedia('(prefers-reduced-motion: reduce)').matches,tick:0}
 const maker=freeBench(c)
 const enterBuild=()=>assigned?'':b('build-open',art('grid',c.f('open')),'fb-launch')+b('field-open',art('photo',c.f('missions')),'field-launch')
 const nav=()=>{
  if(assigned)return c.tabs()
  const list=[t('開關','Switch'),t('材料','Objects'),t('分流','Paths'),t('並聯','Parallel'),t('串聯','Series'),t('故障','Repair'),c.f('wiring')]
  return `<div class="mg-levels"><div class="seg">${list.slice(0,3).map((s,i)=>b('room',(i+1)+' '+s,'',i,on(i===idx()))).join('')}</div><label><span class="visually-hidden">${t('進階實驗','Advanced')}</span><select data-station><option value="" disabled ${idx()<3?'selected':''}>${t('進階工作台','Advanced')}</option>${list.slice(3).map((s,i)=>`<option value="${i+3}" ${idx()===i+3?'selected':''}>${i+4} · ${s}</option>`).join('')}</select></label>${idx()===6?enterBuild():''}</div>`
 }
 let restore=null
 const guideRail=lighthouse(c,opts)
 const tracer=traceDesk({...c,routeEvidence:route=>{
  const s=get()
  if(idx()===2&&opts.volts&&!s.done&&traceProof(s,route))set({...s,done:true})
 }})
 const lab=instruments({...c,tabs:nav,guided:guideRail.enabled,idx:()=>idx()-3})
 const words=()=>[t('開關閉合了，燈一定會亮嗎？','Does closing the switch always work?'),t('哪一件物件可讓燈發光？','What will bridge the gap?'),t('拿走 A，B 會熄滅嗎？','Remove A. Will B go out?')]
 const emit=x=>x?t('亮','Lit'):t('不亮','Dark')
 const one=(s)=>!s.closed&&!s.returnWire?t('開關和回線各有一個斷口。只接好其中一處，燈會亮嗎？','Both the switch and the return wire are open. Will fixing just one gap light the lamp?'):s.closed?s.returnWire?t('電池兩端、燈泡和開關連成一圈。試拔去右邊的回線。','The cell, lamp and switch form a loop. Unplug the return.'):t('開關已閉合，但電池旁邊有斷口。整條路都沒有電流。','The switch is closed, but the wire is out. The whole loop stops.'):t('開關有缺口。按下橙色手柄，試把電池兩極經燈泡連成一圈。','There is a gap at the switch. Press the orange lever to complete the loop through the lamp.')
 function story(s,i){
  if(!i)return guideRail.enabled()&&s.closed&&s.returnWire?l('glowLook'):one(s)
  if(i===2&&guideRail.enabled()&&!s.done&&s.removed&&s.parallel)return l('traceLook')
  if(i===1){
   if(!s.closed&&s.guess>=0)return t('已記下預測。按「放上接點」或直接點按圖中的兩個接點。','Prediction ready. Press Test object or tap the gap on the board.')
   if(!s.closed)return t('選一件物件，猜燈會不會亮，再放到兩個接點上。','Choose an object, predict the light and test the gap.')
   return (s.guess===Number(s.pick%2===0)?t('猜中了。','Good prediction. '):t('和預測不同。','A different result. '))+(s.pick%2===0?t('這件金屬物件是導體，讓電流通過，形成迴路。','This metal is a conductor. It completes the loop.'):t('在這個模型中，這件乾燥的物件是絕緣體，電流無法通過。','In this model the dry object is an insulator. It blocks current.'))
  }
  if(!s.removed)return t('兩盞燈都亮着。先猜一猜，拿走 A 會怎樣？','Both lamps are on. Predict what happens when A is removed.')
  return s.parallel?t('B 有獨立的通路。從正極出發，經過 B 便能回到負極。','B has its own path from + to −. It stays lit without A.'):t('只有一條路。拿走 A，B 也沒有電流。試改為兩條路。','The only path is broken. Try two paths without replacing A.')
 }
 function done(s,i){
  if(i===0)return s.history.some(r=>r[2])&&s.history.some(r=>r[3]&&!r[4])
  if(i===1)return new Set(s.history.map(r=>r[0])).size===4
  return [true,false].every(p=>s.history.some(r=>r[5]&&r[6]===p))
 }
 const activity=(s,i)=>i===0?`<div class="flow">
   ${b('toggle',art('bolt',s.closed?t('打開開關','Open switch'):t('按下開關','Close switch')),'primary large full','',on(s.closed))}
   ${guideRail.enabled()&&s.closed&&s.returnWire?`<div class="lh-forecast"><p>${l('forecast')}</p><div class="seg" role="group" aria-label="${l('forecast')}">${[1,0].map(g=>b('forecast',l(g?'lit':'dark'),'',g,on(s.guess===g))).join('')}</div></div>`:''}
   ${b('lead',s.returnWire?t('拔去回線','Unplug return wire'):t('接回導線','Plug it back'),'full')}
  </div>`:i===1?`<div class="flow">
  <div class="mg-items">${materials.map((m,j)=>b('object',`<span class="mg-item k${j}"></span>${t(...m)}${s.history.some(v=>v[0]===j)?' ✓':''}`,'',j,on(j===s.pick))).join('')}</div>
  <div class="seg" role="group" aria-label="${t('預測','Prediction')}">${[1,0].map(g=>b('predict',g?t('會亮','Will light'):t('不會亮','Will stay dark'),'',g,on(s.guess===g))).join('')}</div>
  ${b('test',s.closed?t('取出再試','Remove object'):t('放上接點','Test object'),'primary large full','',off(s.guess<0))}</div>`:
  `<div class="flow"><div class="seg">${[false,true].map((p,j)=>b('layout',p?t('兩條路 · 並聯','Two · parallel'):t('一條路 · 串聯','One · series'),'',j,on(p===s.parallel))).join('')}</div>
   ${b('take',s.removed?t('裝回燈泡 A','Refit A'):t('取下燈泡 A','Take out A'),'primary large full')}</div>`
 function lens(s,i){
  const r=observe(s,i)
  const line=(name,x,max,col)=>`<div class="mg-row"><b>${name}</b><span><i style="background:${col};width:${100*x/max}%"></i></span><strong>${(x*1000).toFixed(0)} mA</strong></div>`
  return `<div class="mg-meter">${line(t('總電流','Total'),r.amps,1/3,'#83e9c0')}${line('A',r.lamps[0].amps,1/3,'#ffc779')}${i===2?line('B',r.lamps[1].amps,1/3,'#7ccfff'):''}
   <div class="mg-hint">${i===2?(s.parallel?t('並聯時，兩條支路的電流相加等於總電流。各個讀數已四捨五入。','Branch currents add up to the total. Readings are rounded separately.'):t('串聯時，兩盞燈流過相同的電流。','Series: the same current goes through both lamps.')):t('mA 是毫安，用來量度電流。電流愈大，亮點移動愈快。','mA means milliamps, a unit of current. More current makes the dots move faster.')}</div></div>`
 }
 const desc=(p,i)=>i===0?((p[3]?t('閉合','Closed'):t('斷開','Open'))+' · '+(p[4]?t('已接線','Connected'):t('已拔線','Unplugged'))):i===1?t(...materials[p[0]]):(p[6]?t('並聯','Parallel'):t('串聯','Series'))+' · '+(p[5]?t('取下 A','A out'):t('裝回 A','A in'))
 const obs=(p,i)=>i===2?'A '+emit(p[2]&&!p[5])+' / B '+emit(p[2]):emit(p[2])
 function record(s,i,printing=false){
  const prediction=i===1||i===0&&s.history.some(p=>p[1]>=0)
  return `<div class="flow"><h3>${words()[i]}</h3>
   <p>${t('逐次試驗 · 最多保留最近 32 次','Observations · last 32 trials')}</p>
   <table class="mg-table"><thead><tr><th>#</th><th>${t('我改了甚麼','Change')}</th>${prediction?'<th>'+t('預測','Guess')+'</th>':''}<th>${t('看見甚麼','Result')}</th></tr></thead><tbody>
   ${s.history.map((p,j)=>`<tr><td>${j+1}</td><td>${desc(p,i)}</td>${prediction?'<td>'+(p[1]<0?'—':emit(p[1]))+'</td>':''}<td>${obs(p,i)}</td></tr>`).join('')}</tbody></table>
   ${!s.history.length?'<p>'+t('請試一次，再回來看記錄。','Run a test and return.')+'</p>':''}
   ${printing?`${observations(s,i,t,desc)}<h3>${t('我的解釋','My explanation')}</h3><p>${e(s.why)}</p><div class="line"></div><div class="line"></div>`:`<label>${t('我認為原因是…','I think this happens because…')}<textarea rows="4" id="mg-why" maxlength="420">${e(s.why)}</textarea></label>
    <div class="row">${b('print',art('print',t('列印紀錄','Print results')),'primary')}${b('$save',t('儲存作品','Save work'))}</div>`}
   </div>`
 }
 const guide=()=>[
 ['.mg-problem',t('先想一想','Make a prediction'),t('先看問題，用手指出電流可能經過的路徑。','Trace a possible path with your finger.')],
 ['.mg-exhibit',t('親手改動','Try one change'),[t('按橙色開關，再拔去回線。','Close the orange switch, then unplug the return.'),t('選物料、作預測，再測試。','Choose, predict, then test.'),t('拿走 A。由一條路改為兩條。','Remove A. Change from one path to two.')][idx()]],
 ['.mg-switches',t('看清看不見的電流','Reveal the current'),t('逐格觀察電流方向。按「看電壓」比較兩端的讀數，再按「找通路」，從正極追蹤到負極或斷口。','Step the dots to see current. Press Volts to compare voltages, then Trace to follow a path from + to − or a break.')],
 ['[data-a=record]',t('找出證據','Find evidence'),t('試驗自動記在本頁。打開紀錄，寫下原因，再下載作品保留。','Open the record, write a reason and save a copy.')]]
 return {
  dismissHint:()=>guideRail.dismissHint(true),
  mute:maker.mute,
  enter(i,type){
   opts.tick=0;lab.enter();guideRail.enter(type);maker.enter(type)
   if(type==='task'&&c.building())window.scrollTo(0,0)
  },
  before(){
   const el=document.activeElement
   restore=c.area.contains(el)&&el.matches('g[data-a],select[data-station]')?el:null
  },
  mount(){
   if(c.building())return maker.mount()
   guideRail.mark()
   if(!restore)return
   const active=restore
   restore=null
   const match=Array.from(c.area.querySelectorAll('g[data-a],select[data-station]')).find(el=>el.dataset.a===active.dataset.a&&el.dataset.v===active.dataset.v)
   if(match)queueMicrotask(()=>{if(match.isConnected&&!c.dialog.open)match.focus({preventScroll:true})})
  },
  render(s,i){
   if(c.building())return maker.render(s)
   const rail=guideRail.bar(lab.settings())
   if(i>=3)return rail+lab.render(s)
   const z=observe(s,i),complete=guideRail.enabled()?s.done&&done(s,i):done(s,i)
   return rail+`<div class="wrap lab gallery"><div class="block-cap">${nav()}<div class="row">${enterBuild()}${b('record',art('book',t('試驗紀錄','Records')+' · '+s.history.length))}</div></div>
   <div class="rows"><section class="board mg-exhibit">
   <div class="mg-window">${exhibit(s,i,opts)}</div>
   <div class="mg-switches row tight">${b('dots',art('eye',opts.show?t('隱藏亮點','Hide dots'):t('顯示亮點','Show dots')),'flat','',on(opts.show))}
   ${b('hold',art(opts.hold?'play':'pause',opts.hold?t('播放','Play'):t('暫停','Pause')),'flat','',off(!opts.show))}
   ${b('step',art('next',t('逐格','Step')),'flat','',off(!opts.show||!z.amps))}
   ${b('volts',t('看電壓','Volts'),'flat push','',on(opts.volts))}
   ${b('tracing',art('bolt',t('找通路','Trace')),'flat')}</div>
   ${opts.volts?voltageLens(s,i,t):''}</section>
   <aside class="panel flow mg-problem">
    <div class="row"><span class="mg-number">0${i+1} / 03</span>${complete?'<b class="push">✓ '+t('找到證據','Evidence found')+'</b>':''}</div>
    <h1>${words()[i]}</h1>${activity(s,i)}
    <div class="mg-trace" role="status"><b>${i===2?'A '+emit(z.lamps[0].power)+'　B '+emit(z.lamps[1].power):emit(z.lamps[0].power)}</b><p>${story(s,i)}</p></div>${lens(s,i)}
    ${guideRail.enabled()?'':!complete?`<p class="mg-goal">${[t('試一試 · 燈亮後保持開關閉合，拔去回線。','Try this · Leave the switch closed and unplug the return.'),t('試一試 · 找出兩件能導電的物件。','Try this · Find two conductors.'),t('試一試 · 在兩種接法中各取下一次 A。','Try this · Test without A in both arrangements.')][i]}</p>`:
    assigned?b('record',t('寫下觀察','Write my observation'),'primary'):b('room',t('下一站 · ','Next · ')+[t('材料測試','Materials'),t('電流分岔','Paths'),t('進階並聯工作台','Parallel bench')][i]+icon('arrow'),'light',i+1)}
   </aside></div><small class="mg-note">${t('亮點表示傳統電流的方向及相對大小，並非電子的實際速度。僅供低壓電路模擬。','Dots illustrate direction and relative conventional current, not electron speed. Simulation only.')}</small></div>`
  },
  action(op,v,el,ev){
   if(op==='build-open')return switchTo(6,true)
   if(op==='field-open'&&!assigned){switchTo(6,true);return maker.action('field-list','',el,ev)}
   if(c.building())return maker.action(op,v,el,ev)
   if(['lh-locate','lh-route','lh-start','lh-explore'].includes(op))return guideRail.act(op,v)
   if(op==='room')return switchTo(+v)
   const i=idx()
   if(i>=3)return lab.action(op,v,el,ev)
   const s=get()
   if(op==='forecast'&&i===0&&s.closed&&s.returnWire)return set({...s,guess:+v})
   if(op==='volts'){
    opts.volts=!opts.volts
    if(i===0&&opts.volts&&!s.done&&s.closed&&!s.returnWire&&s.guess>=0&&glowPair(s))return set({...s,done:true})
    return render()
   }
   if(op==='dots'){opts.show=!opts.show;return render()}
   if(op==='hold'){opts.hold=!opts.hold;return render()}
   if(op==='step'){opts.hold=true;opts.tick++;return render()}
   if(op==='tracing')return tracer.open()
   if(op==='node')return tracer.touch(v)
   if(op==='guide-lab')return show(t('看得見的電流','Making current visible'),`<div class="flow"><h3>${t('亮點是什麼？','What are the dots?')}</h3><p>${t('沿外電路從正極走向負極，是傳統電流方向。閉合迴路時，整個迴路都有電流。亮點並非從電池依次送到燈泡的能量包。','Dots show conventional current from + to − in the external circuit. The complete loop carries current. The dots are not packets of energy sent one by one.')}</p><p>${t('這是理想的 3 V 電池組與 18 Ω 固定電阻模型。亮度按功率示意。導電物當作理想接線，絕緣物當作斷路，假設物件乾燥、接觸良好。毫安讀數分別四捨五入。','An ideal 3 V source with 18 Ω lamps. Glow represents power. Dry conductors act as wires, dry insulators as breaks. Good contacts assumed. mA figures rounded independently.')}</p><p>${t('只在模擬器內測試，切勿把物件放入電源插座或短接電池。','Simulator only. Never insert objects into outlets or short a battery.')}</p></div>`)
   if(op==='record')return show(t('我的試驗紀錄','My observations'),record(s,i),{wide:true})
   if(op==='print'){close();return c.print('<div class="print-label">DD365 012　/　'+t('電路急修室','Circuit Bench')+'</div><h1>'+t('試驗紀錄','My observations')+'</h1>'+record(s,i,true),sheetStyle)}
   if(op==='bridge'&&!s.closed&&s.guess<0)return say(t('請先預測燈會否亮起。','First predict whether the lamp will light.'))
   if(op==='bridge')op='test'
   if(op==='object')return set({...s,pick:+v,closed:false,guess:-1})
   if(op==='predict')return set({...s,guess:+v,closed:false})
   if(op==='test'&&s.closed)return set({...s,closed:false,guess:-1})
   if(op==='toggle')s.closed=!s.closed
   else if(op==='lead'){s.returnWire=!s.returnWire;if(s.returnWire)s.guess=-1}
   else if(op==='layout'){if(s.parallel===!!+v)return;s.parallel=!!+v}
   else if(op==='take')s.removed=!s.removed
   else if(op!=='test'||s.guess<0)return
   const q=trial(s,i)
   if(i===0&&opts.volts&&q.closed&&!q.returnWire&&q.guess>=0&&glowPair(q))q.done=true
   if(set(q)&&!guideRail.enabled()&&done(q,i)&&!done(s,i))say(t('已記下試驗結果。打開紀錄看看。','Evidence recorded. Open Records to compare.'))
  },
  input(el){if(c.building())return maker.resistance(el);if(idx()>=3)return lab.input(el);if(el.id==='mg-why')set({...get(),why:el.value},false)},
  pointerdown(el,ev){if(c.building())maker.down(el,ev)},
  pointermove(el,ev){if(c.building())maker.move(ev)},
  pointerup(el,ev){if(c.building())maker.end(ev)},
  pointercancel(el,ev){if(c.building())maker.end(ev,true)},
  keydown(el,ev){if(c.building())return maker.key(el,ev);if(idx()>=3)return lab.keydown(el,ev);if(el.matches('g[data-a]')&&[' ','Enter'].includes(ev.key)){ev.preventDefault();if(!ev.repeat)this.action(el.dataset.a,el.dataset.v)}},
  change(el){if(c.building())return maker.resistance(el,true);if(el.hasAttribute('data-station'))switchTo(+el.value)},
  reading(s,i){return c.building()?maker.reading(s):i>=3?lab.reading(s):[...s.history.slice(-4).map(r=>desc(r,i)+' · '+obs(r,i)),s.why].filter(Boolean).join(' / ')},
  steps(){
   if(c.building())return maker.steps()
   const steps=idx()>=3?lab.steps():guide()
   if(!guideRail.enabled())return steps
   steps[0]=['#lh-guide',l('name'),guideRail.instruction()]
   return steps
  }
 }
}
