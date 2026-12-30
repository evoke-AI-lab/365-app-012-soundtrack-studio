import {takeCapture,recordReading,readingNote,questionPassed,matches,baseline,written} from './lighthouse.mjs'
import {recordCard,walked} from './report.mjs'
import {coaching} from './coach.mjs'
import {contrastShots,solve,snap,initial,connect} from './electrics.mjs'
import {tag,bench} from './bench.mjs'
export function studio(c){
 const {t,l,e,b,on,off,get,set,render,say,art,icon,idx,close,show,tabs}=c
 let hints=false,paused=matchMedia('(prefers-reduced-motion: reduce)').matches
 let first='',second='',mode=idx()===2?'meter':'wire',scheme=false
 const voltage=v=>v===null?t('未定','Floating'):(+v.toFixed(4)).toFixed(2)+' V'
 const amps=a=>(a*1000).toFixed(1)+' mA',watt=w=>w.toFixed(3)+' W'
 const fault=s=>s.fault>=0&&!s.fixed
 const enter=()=>{first=second='';mode=idx()===2?'meter':'wire'}
 const names=()=>[t('燈泡 A','Lamp A'),t('燈泡 B','Lamp B'),t('開關 S','Switch S')]
 const target=()=>guided()?l('wireQ'):[t('如果 A 斷開，B 仍會亮嗎？','If A opens, will B stay lit?'),t('改變 B 的電阻，兩燈的電流會不同嗎？','Will changing B’s resistance make the currents different?'),t('兩盞燈都不亮，哪裏斷路了？','Where is the break?'),t('你能用一個開關控制兩盞燈嗎？','Can one switch control both lamps?')][idx()]
 function metrics(s){
  const z=solve(s)
  return `<div class="lab-data"><div><b>${t('元件','Lamp')}</b><b>${t('電壓','Voltage')}</b><b>${t('電流','Current')}</b><b>${t('功率','Power')}</b></div>
  ${z.lamps.map((a,i)=>`<div><b>${'AB'[i]}</b><span>${voltage(a.voltage===null?null:Math.abs(a.voltage))}</span><span>${z.short?'—':amps(a.amps)}</span><span>${z.short?'—':watt(a.power)}</span></div>`).join('')}</div>`
 }
 function screen(s,z){
  const reading=first&&second?voltage(z.volts(first,second)):'— —'
  const text=mode==='meter'?(first?(second?tag(first)+' − '+tag(second):t('請選黑探針位置','Place black probe')):t('請選紅探針位置','Place red probe')):t('電源總電流','Supply current')
  return `<div class="tester" role="status"><div class="row"><b>${mode==='meter'?'DC V':'DC mA'}</b><i class="push ${z.short?'red':''}"></i></div><div class="digits">${z.short?t('短路','SHORT'):mode==='meter'?reading:amps(z.amps)}</div><p>${text}</p></div>`
 }
 function instrument(s,z){
  return `<div class="flow panel instruments">
    <div class="row"><h2>${t('實驗控制','Controls')}</h2>${b('principles',icon('info'),'flat ico push','',`aria-label="${t('模型說明','Model notes')}"`)}</div>
    ${screen(s,z)}
    ${fault(s)?`<h3>${t('選出斷路元件','Locate the break')}</h3><div class="row">${names().map((n,k)=>b('repair',n,'stretch',k,off(!s.log.length||s.tried.includes(k)))).join('')}</div>
    <div class="inset">${s.log.length?s.log.slice(-4).map(([a,b,v])=>'<p>'+tag(a)+' − '+tag(b)+'　 '+voltage(v)+'</p>').join(''):t('先量度兩點之間的電壓，才判斷故障位置。','Probe two terminals before choosing a fault.')}</div>`:
    `${z.short?`<div class="warning">${t('電源兩極被導線直接連通。模擬已停止。請移除短路的導線。','Supply shorted. Remove the bypass to resume.')}</div>`:metrics(s)}
    <div class="knobs">${[s.volts,...s.ohms].map((n,i)=>`<div><strong>${i?'AB'[i-1]+' · Ω':t('電壓 V','Volts')}</strong><div class="seg">${(i?[9,18,36]:[1.5,3,4.5]).map(v=>b('knob',v,'',i+'_'+v,on(n===v))).join('')}</div></div>`).join('')}</div>
    <div class="row tight">${names().map((n,i)=>b(i===2?'switch':'bulb',n+' · '+(i===2?(s.closed?t('斷開','Open'):t('閉合','Close')):(s.loose[i]?t('裝回','Fit'):t('取下','Remove'))),'small stretch',i)).join('')}</div>
    ${s.fixed?`<div class="inset">${t('已找出故障並修復。請比較前後讀數。','Fixed. Compare before and after.')}</div>${b('fault',t('再出一題','Another fault'),'light')}`:''}`}
   </div>`
 }
 function trace(s,i){
  if(!s)return `<div class="empty">${t('請先拍下兩個狀態。','Capture two states first.')}</div>`
  return `<section class="flow"><h3>${t('快照','Record')} ${i+1} · ${s.volts} V</h3>${s.fault>=0?`<p>${names()[s.fault]} · ${s.fixed?t('已修復','Repaired'):t('內部斷路','Internal break')}</p>`:''}<div inert>${bench(s,{prefix:'shot'+i,t,scheme:true})}</div>${metrics(s)}</section>`
 }
 function delta(s){
  if(s.shots.length<2)return ''
  const z=contrastShots(...s.shots),k=z.different.length
  const words={supply:t('電源電壓','Supply'),switch:t('開關','Switch'),wiring:t('接線','Wiring'),resistance0:t('A 的電阻','A resistance'),resistance1:t('B 的電阻','B resistance'),connection0:t('A 的接觸','A contact'),connection1:t('B 的接觸','B contact'),repair:t('故障狀態','Fault')}
  const msg=k===0?t('兩張快照的設定相同。試改一個條件再拍攝。','Identical settings. Change one thing and recapture.'):k>1?t('同時更改多個條件，能判斷是哪一項造成差異嗎？','You changed several variables. Can you attribute the result to one?'):t('只改了一項條件。哪個讀數保持不變？','One change. Which reading stayed the same?')
  return `<div class="inset delta"><p><b>${k?z.different.map(x=>words[x]).join(' · ')+'　':''}</b>${msg}</p>${z.current?`<p>${t('電源電流','Supply current')}　${amps(z.current[0])} → ${amps(z.current[1])}</p>`:`<p>${t('快照包含短路，不比較電流。','A short circuit prevents a current comparison.')}</p>`}</div>`
 }
 const guided=()=>idx()===0&&c.guided()
 const complete=s=>idx()===0&&questionPassed(s)&&walked(c.lookup('Paths'))
 function book(s,chosen){
  const focus=chosen!==undefined?'button[data-a=lh-answer][data-v="'+chosen+'"]':!guided()?'':!written(s.guess)?'#guess':complete(s)?'#reflect':s.study?.probes.length===3?'#lh-check':''
  show(t('實驗紀錄','Observation book'),evidence(s),{wide:true,focus,done:()=>{if(guided())render()}})
  if(focus){
   const current=c.dialog.querySelector(focus)
   current?.scrollIntoView({block:'center'})
   // Keep the supporting rows visible above the response on a small screen.
   const section=c.dialog.querySelector(focus==='#reflect'?'.lh-comparison':'.lh-readings')
   if(current&&section&&focus!=='#guess'){
    const top=c.dialog.querySelector('.box-cap').getBoundingClientRect().bottom+10
    const start=section.getBoundingClientRect().top
    const room=c.dialog.getBoundingClientRect().bottom-top-12
    if(start<top&&current.getBoundingClientRect().bottom-start<room)c.dialog.scrollTop+=start-top
   }
  }
 }
 function evidence(s,printing=false){
  const final=complete(s)
  const guide=guided()&&!printing
  return `<div class="flow evidence${s.study?' lh-report':''}"><h3>${printing&&s.study?l('question'):target()}</h3>
  ${printing?`<p>${t('預測','Prediction')}　${e(s.guess)}</p>`:`<label>${t('我的預測','Prediction')}<input id="guess" value="${e(s.guess)}" maxlength="240"></label>`}
  ${guide&&!s.study?`<div class="lh-dialog-note">${l('predictNote')}</div>${b('$close',l('back'),'primary')}`:''}
  <div class="shot-pair">${[0,1].map(i=>trace(s.shots[i],i)).join('')}</div>
  ${delta(s)}
  ${idx()===0&&s.study?recordCard(c,s,printing,voltage,amps):''}
  ${guide&&s.study&&!final?b('$close',l('back'),'primary'):''}
  ${idx()===2&&s.log.length?`<div class="inset"><h3>${t('探針紀錄 · 最近八次','Probe log · last eight')}</h3><p>${s.log.map(([x,y,v])=>tag(x)+' − '+tag(y)+' = '+voltage(v)).join('　/　')}</p></div>`:''}
  ${printing?`<p>${t('解釋','Reasoning')}　${e(s.reflection)}</p>${s.study&&written(s.reflection)?'':'<div class="line"></div><div class="line"></div>'}`:`<label>${final?l('prompt'):t('我改變了甚麼？哪項讀數支持我的解釋？','What changed? Which reading supports my explanation?')}<textarea rows="3" maxlength="600" id="reflect">${e(s.reflection)}</textarea></label>
  ${guide&&final?b('review-reason',l('checkBack'),'primary'):''}
  <div class="row">${b('clearShots',t('清除快照','Clear captures'),'flat','',off(!s.shots.length))}${b('print',art('print',t('列印探究紀錄','Print report')),'primary push')}</div>`}</div>`
 }
 function action(a,v,el){
  const s=get(),z=solve(s)
  const commit=()=>{first=second='';set(s)}
  if(a==='hint'){hints=!hints;return render()}
  if(a==='motion'){paused=!paused;return render()}
  const probe=(x,y)=>{
   if(z.short)return say(t('短路時無法量度。請先復原。','A short prevents measurement. Undo the short first.'))
   first=x;second=y
   const value=z.volts(first,second)
   if(idx()===0)recordReading(s,first,second,value)
   s.log.push([first,second,value]);s.log=s.log.slice(-8)
   return set(s)
  }
  if(a==='flip'&&first&&second)return probe(second,first)
  if(a==='dock')a='term'
  if(a==='mode'){mode=v;first=second='';render();return}
  if(a==='scheme'){scheme=!scheme;render();return}
  if(a==='term'){
   if(first===v&&!second){first='';return render()}
   if(!first||second){first=v;second='';return render()}
   if(mode==='wire'){
    if(!connect(s,first,v))return say(t('請先移除一條導線。','Please remove a wire first.'))
    return commit()
   }
   return probe(first,v)
  }
  if(a==='compare')return book(s)
  if(a==='review-reason'){
   if(complete(s)&&written(s.reflection)&&!s.study.concluded){
    s.study.concluded=true
    set(s)
   }
   return close()
  }
  if(a==='lh-answer'&&idx()===0&&s.study?.probes.length===3){
   s.study.choice=+v
   if(s.study.choice!==1)delete s.study.concluded
   if(set(s))book(s,+v)
   return
  }
  if(a==='clearShots'){
   if(!confirm(t('要清除兩個快照位置嗎？預測和解釋會保留。','Clear both capture slots? Your prediction and explanation will stay.')))return
   s.shots=[];delete s.study;set(s);close();return
  }
  if(a==='print'){
   close();return c.print('<p class="print-label">DD365　·　012　/　CIRCUIT BENCH</p><h1>'+(s.study?l('name'):t('電路急修室','Circuit bench'))+'</h1>'+evidence(s,true),
   '#paper .delta{margin-bottom:5mm;font-size:10pt}#paper .shot-pair{display:grid;grid-template-columns:1fr 1fr;gap:6mm;margin:5mm 0}#paper .worktop{width:100%;print-color-adjust:exact}#paper .lab-data div{display:grid;grid-template-columns:.65fr 1fr 1fr 1fr;font-size:9pt;margin-bottom:2mm}#paper .lab-data div:first-child{color:#0d514e!important}#paper .plate{text-anchor:middle;fill:white;font-size:22px}')
  }
  function capture(index){
   if(idx()===0&&(guided()||s.study))takeCapture(s,index,snap(s))
   else s.shots[index]=snap(s)
   set(s)
  }
  if(a==='capture'){
   if(s.shots.length===2||guided()&&s.shots.length===1&&(!s.study||!matches(s.shots[0],baseline))){
    show(t('取代哪一張？','Replace which capture?'),`<div class="row">${[1,2].map(i=>b('replace',t('快照 ','Capture ')+i,'stretch',i-1)).join('')}</div>`);return
   }
   capture(s.shots.length);if(!guided())say(t('已拍下接線和讀數。','Captured wiring and readings.'));return
  }
  if(a==='replace'){capture(+v);close();return}
  if(a==='repair'){
    if(!s.log.length)return
    if(+v===s.fault){
     s.shots=[snap(s)];s.fixed=true;s.shots.push(snap(s));mode='wire';say(t('已修復，前後快照已保留。','Repaired. Both states saved.'))
    }else{s.tried.push(+v);say(t('這個元件沒有損壞。請量度另一位置。','That component is intact. Try another measurement.'))}
    return commit()
  }
  if(a==='principles')return show(t('如何讀這個模型？','Reading the model'),`<div class="flow">
   <p>${t('V（伏特）量度兩點之間的電壓。mA（毫安）量度電流。Ω（歐姆）量度電阻。W（瓦特）表示每秒轉換多少能量。','Volts (V) measure voltage between two points. Milliamps (mA) measure current. Ohms (Ω) measure resistance. Watts (W) measure how quickly energy is converted.')}</p>
   <p>${t('以理想直流電源和固定電阻計算。V = IR，P = VI。光暈只表示相對功率，不反映真實燈絲溫度。','Ideal DC supply and fixed resistors. V = IR and P = VI. Glow represents relative power, not real filament temperature.')}</p>
   <p>${t('白點顯示可判定的傳統電流方向。分流不確定時不畫白點。電線交叉並不相連，只有圓形端子可接線。','Dots show conventional current where direction is known. Crossings do not connect. Use the round terminals.')}</p>
   <p>${t('探針讀數是第一點的電勢減去第二點的電勢。表格只顯示電壓的大小。若一段電路與其餘部分分離，兩者之間的電壓可能未定。','The probes subtract the second potential from the first. The table shows voltage magnitudes. Disconnected networks may float relative to one another.')}</p>
   <p>${t('這是模擬實驗。請勿在實物上短接電源。','Simulation only. Do not short a real power supply.')}</p></div>`)
  if(a==='fault'){
    if(!confirm(t('下一題將取代這次的探究紀錄。確定繼續嗎？','A new fault replaces this investigation. Continue?')))return
    const fresh=initial(2);fresh.fault=(s.fault+1)%3;mode='meter';first=second='';return set(fresh)
  }
  if(mode==='meter'&&['switch','bulb','power'].includes(a)&&!el?.matches?.('button')){
   const pair=a==='power'?'pn':a==='switch'?'uv':v==='0'?'ab':'cd'
   return probe(...pair)
  }
  if(fault(s))return say(t('先用探針檢查，找出損壞元件。','Use the probes to locate the failed part first.'))
  if(a==='switch')s.closed=!s.closed
  else if(a==='bulb')s.loose[+v]=!s.loose[+v]
  else if(a==='wire'){if(mode!=='wire')return;s.wires=s.wires.filter(x=>x!==v)}
  else if(a==='knob'){const [i,n]=v.split('_').map(Number);if(!i)s.volts=n;else s.ohms[i-1]=n}
  else if(a==='power')s.volts=s.volts===4.5?1.5:s.volts+1.5
  else if(a==='remove'){
   if(!confirm(t('移除這個工作台的所有導線嗎？快照會保留。','Remove all wires from this bench? Captures will stay.')))return
   s.wires=[]
  }
  else return
  commit()
 }
 return {enter,action,settings:()=>({mode,first,second}),
 render(s){const z=solve(s)
  if(fault(s))mode='meter'
  const hint=mode==='meter'?first&&!second?t('紅探針在 '+tag(first)+'。再選另一端放置黑探針。','Red probe on '+tag(first)+'. Pick the black probe position.'):t('依次選兩個端子，或直接點按元件量度兩端電壓。','Choose two terminals or tap a part to measure across it.'):first?t('已選 '+tag(first)+'。再選一端接線，重選同一對可拆線。',tag(first)+' selected. Choose another terminal to add or remove a wire.'):t('點兩端接線，按導線移除。可直接按燈泡或開關。','Connect two terminals. Tap wires to remove them, or tap a lamp or switch.')
  const probe=mode==='meter'&&first&&second&&!z.short
  const volts=probe?z.volts(first,second):null
  const note=guided()&&probe&&readingNote(s,first+second)
  const selected=k=>first===k||second===k
  return `<div class="wrap lab"><div class="block-cap">${tabs()}<div class="row tight">${b('compare',art('book',t('實驗紀錄','Records')+' '+s.shots.length+'/2'))}${b('capture',art('photo',t('拍快照','Capture')),'primary','',off(z.short||fault(s)))}</div></div>
   <div class="rows"><section class="board lab-bench ${paused?'paused':'moving'}"><div class="row lab-head"><div class="seg">${b('mode',t('接線','Wire'),'','wire',on(mode==='wire')+off(fault(s)))}${b('mode',t('量度','Probe'),'','meter',on(mode==='meter'))}</div>${b('motion',paused?t('播放','Play'):t('暫停','Pause'),'flat small','',on(!paused))}${b('scheme',scheme?t('實物圖','Parts'):t('線路圖','Schematic'),'flat small push','',on(scheme))}${!fault(s)?b('remove',art('trash',t('拆線','Clear')),'flat small','',off(!s.wires.length)):''}</div>
    ${bench(s,{t,first,focus:first,second,mode,scheme})}
   <div class="lab-dock" role="group" aria-label="${t('接點按鈕','Terminal pad')}">
    ${[...'abcdpnuv'].map(k=>b('dock',tag(k),selected(k)?first===k?'one':'two':'',k,on(selected(k)))).join('')}
   </div>
   <div class="row lab-status" role="status">${probe?`<strong>${tag(first)} − ${tag(second)} = ${voltage(volts)}</strong> ${b('flip',t('對調探針','Swap probes'),'push')}
     <p>${note?l(note):volts===null?t('兩點分屬未接通的部分，電壓未能確定。','The parts float relative to one another. No voltage can be determined.'):volts<0?t('紅探針所在位置的電勢較低。對調探針，正負號會改變。','The red probe is at a lower potential. Swapping probes reverses the sign.'):t('讀數是紅探針（1）的電勢減去黑探針（2）的電勢。','Voltage is the potential at red (1) minus the potential at black (2).')}</p>`:`<i></i><span class="stretch">${e(hint)}</span>`}</div>
   ${guided()?'':coaching(s,z,idx(),c,hints)}</section>
   <aside class="flow"><div class="target"><p>${target()}</p>${b('compare',guided()&&written(s.guess)?t('實驗紀錄','Records'):t('先寫預測','Predict'),'small flat')}</div>${instrument(s,z)}
    <p class="sub">${t('理想電源及固定電阻模型　·　只供模擬實驗','Ideal supply and fixed resistors · Simulation only')}</p></aside>
   </div></div>`},
 input(el){
  if(el.id!=='guess'&&el.id!=='reflect')return
  const s=get()
  if(el.id==='guess')s.guess=el.value
  else{
   s.reflection=el.value
   if(complete(s)&&written(s.reflection))s.study.concluded=true
   else if(s.study)delete s.study.concluded
  }
  set(s,false)
 },
 keydown(el,ev){if(el.matches('g[data-a]')&&['Enter',' '].includes(ev.key)){ev.preventDefault();if(!ev.repeat)action(el.dataset.a,el.dataset.v,el)}},
 reading(s){const z=solve(s);return z.short?t('短路','Short'):s.reflection||(s.volts+' V　'+amps(z.amps)+'　A '+watt(z.lamps[0].power)+'　B '+watt(z.lamps[1].power))},
 steps:()=>[
 ['.target',t('預測結果','Make a prediction'),t('先回答問題，把想法寫入「實驗紀錄」。','Write your prediction under Records.')],
 ['.board',t('改變一件事','Change one thing'),t('按開關或燈泡。接線時按兩個圓點。故障挑戰需先量度。','Tap a switch or bulb, or wire two dots. Probe first in Repair.')],
 ['.tester',t('量度電壓','Measure voltage'),t('選「量度」，再按 A1 和 A2。調換次序，看看正負號有何改變。','Select Probe and tap A1 then A2. Reverse them to check the sign.')],
 ['.block-cap',t('保留證據','Compare evidence'),t('拍下兩張快照並開啟實驗紀錄，寫下支持預測或推翻預測的讀數。','Capture two states. Use Records to explain whether your readings support the prediction.')]]
 }
}
