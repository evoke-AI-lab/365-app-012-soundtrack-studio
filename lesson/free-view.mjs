import {fieldView} from './field-view.mjs'
import {controls,threshold,tune} from './field-controls.mjs'
import {sensors,bounds,maxCells,maxResistance,ledColour,values,kinds,preset,presets,validDesign,example,pins,getPart,use,add,move as relocate,placement,remove,wire,circuit} from './free-model.mjs'
import {buzzer} from './buzzer.mjs'
import {drawing,paint,symbolArt,lenses} from './free-parts.mjs'
import {cables,lead,terminal,routes,follow} from './free-wires.mjs'

const scales=[1,1.3,1.65,2,2.5,3.1,4]
const capped=d=>d.parts.filter(p=>p.id[0]==='B').length>=maxCells
const signedAmps=n=>n===null?'—':(n>0?'+':'')+amps(n)
const summary=(r,f)=>r.sources.length>1?[f('draw'),watts(r.totalPower)]:[f('total'),amps(r.amps)]
const display=(n,decimals=2)=>n===null?'—':Math.abs(n)>0&&Math.abs(n)<10**-decimals?Number(n.toPrecision(2)):Number(n.toFixed(decimals))
const volts=n=>n===null?'—':display(n,3)+' V'
const amps=n=>n===null?'—':display(n*1000,1)+' mA'
const watts=n=>n===null?'—':display(n,3)+' W'
const style=({x,y},{width,height})=>`left:${x/width*100}%;top:${y/height*100}%`
const model=s=>s.design||example()
const isSample=d=>d.parts.length===3&&d.wires.length===3&&
 ['B1','S1','L1'].every(id=>getPart(d,id))&&example().wires.every(pair=>d.wires.some(w=>pair.every(pin=>w.includes(pin))))
const names={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}

export function freeBench(c){
 const {$,b,f,e,on,off,art,icon,get,set,render,show,area}=c
 let selected='S1',meter=false,first='',second='',zoom=0,paused=false,
     drag=null,swallow=null,center=null,wasWide=false,expanded=false,notice=''
 let editing=false,sliderId='',lastFailure=false,shelf=false
 const sound=buzzer(updateSound),climate=controls(c)
 const warn=key=>{notice=key;render()}
 const plane=()=>$('.fb-plane',area)
 const surface=()=>$('.fb-surface',area)
 const partButton=id=>$(`.fb-device[data-id="${id}"] .fb-piece`,area)
 const current=()=>model(get())
 const clearPins=()=>{first=second=''}
 const enter=type=>{
  discard();expanded=false;notice='';sound.reset()
  if(type==='undo'||type==='redo')return
  field.reset(type==='open');shelf=false
  selected='S1';sliderId='';zoom=0;meter=false;center=null;wasWide=false;clearPins()
 }
 const commit=d=>{
  editing=true
  try{return set({...get(),design:d})}finally{editing=false}
 }
 const field=fieldView(c,{environment:climate.environment,dial,soundMarkup,amps,apply:commit,
  focus:()=>focusPart(selected),shelf:()=>shelf,
  toggle:()=>editPart(current(),'S1','tap'),
  reset:key=>{
   enter('task')
   selected=key==='glasshouse2'?'V1':''
  }})
 const automated=d=>d.parts.some(p=>sensors[p.id[0]])||!!field.job()
 const label=(s)=>`aria-label="${e(s)}" title="${e(s)}"`
 const glyph=(op,ico,key,v='',attr='')=>b(op,icon(ico),'ico',v,label(f(key))+attr)
 const toolIcon=meter=>`<svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">${meter?'<circle cx="12" cy="12" r="9"/><path d="M8 8L12 17L16 8"/>':'<circle cx="5" cy="16" r="3"/><circle cx="19" cy="8" r="3"/><path d="M8 16h2q2 0 2-2v-4q0-2 2-2h2"/>'}</svg>`
 const pinName=pin=>pin.slice(0,-1)+(pin[0]==='J'?'':' '+f(pin.endsWith('a')?'left':'right'))
 const wireName=(a,b)=>e(f('split')+' · '+pinName(a)+' – '+pinName(b))
 const info=keys=>keys.map(([title,desc])=>`<section><h3>${f(title)}</h3><p>${f(desc)}</p></section>`).join('')
 function help(){
  show(f('help'),`<div class="fb-help">${info([['into','placeInfo'],['circuit','connectInfo'],['meter','measureInfo'],['inspect','inspectInfo'],['environment','climateInfo'],['Pfull','sensorInfo'],['Tfull','sensorGuide'],['variable','dialInfo'],['D','ledInfo'],['Z','buzzInfo'],['tryMore','pairInfo'],['G','gaugeInfo'],['H','heater'],['expand','boardInfo'],['keyboard','keys'],['model','modelInfo']])}<p>${f('fanInfo')}</p><strong>${f('reference')}</strong></div>`)
 }
 function experimentList(){
  const cards=[...presets,'blank'].map(key=>{
   const d=preset(key),r=circuit(d)
   const lines=routes(d).map(path=>`<path d="${path}"/>`).join('')
   const parts=d.parts.map(p=>`<g transform="translate(${p.x-80} ${p.y-58})">${symbolArt(p.id[0],p.value,r.loads[p.id])}</g>`).join('')
   const pinsAt=d.parts.flatMap(p=>pins(p)).map(pin=>{
    const {x,y}=terminal(d,pin)
    return `<circle cx="${x}" cy="${y}" r="16" fill="#feb871" stroke="#0b2328" stroke-width="5"/>`
   }).join('')
   const preview=d.parts.length?`<svg class="fb-mini" viewBox="${key==='signal'?'0 -16 1000 712':'80 0 840 675'}" aria-hidden="true"><g fill="none" stroke="#66bda8" stroke-width="16" stroke-linejoin="round">${lines}</g>${parts}${pinsAt}</svg>`:icon('plus',28)
   return `<button type="button" class="fb-card" data-a="fb-preset" data-v="${key}"><span class="fb-diagram">${preview}</span><span><strong>${f(key)}</strong><small>${f(key+'Tip')}</small></span></button>`
  })
  show(f('experiment'),`<p class="fb-prompt">${f('experimentHelp')}</p><div class="fb-collection">${cards.join('')}</div><p class="fb-caution">${f('reference')}</p>`,{wide:true})
 }
 function choose(d,key){
  const next=preset(key)
  if(!next)return
  const empty=key==='blank'||key==='wide'
  const changed=JSON.stringify(d)!==JSON.stringify(next)
  if(changed&&d.parts.length&&!confirm(f(empty?'clear':'replaceExample')))return
  c.close()
  sound.reset();sliderId=''
  selected=key==='night'?'P1':key==='hot'?'T1':key==='lights'||key==='speed'?'V1':key==='single'||key==='studio'||key==='alarm'||key==='signal'?'S1':empty?'':'L1'
  meter=false;zoom=0;center=null;clearPins()
  if(changed)commit(next)
  else render()
  // The URL can name a public starting circuit only, never pupil work.
  const dest=new URL(location.href)
  dest.searchParams.set('circuit',key)
  try{history.replaceState(null,'',dest.href)}catch{}
 }
 function map(d){
  const {width,height}=bounds(d)
  const dots=d.parts.map(p=>`<circle cx="${p.x}" cy="${p.y}" r="${width*.027}" fill="${p.id===selected?'#ffcb74':'#86cbbd'}"/>`).join('')
  return `<button type="button" class="fb-map" data-a="fb-map" ${label(f('map'))}><svg viewBox="0 0 ${width} ${height}" aria-hidden="true">${dots}<rect/></svg></button>`
 }
 function syncMap(){
  const frame=surface(),rect=$('.fb-map rect',area)
  if(!frame||!rect)return
  rect.setAttribute('x',frame.scrollLeft/frame.scrollWidth*100+'%')
  rect.setAttribute('y',frame.scrollTop/frame.scrollHeight*100+'%')
  rect.setAttribute('width',frame.clientWidth/frame.scrollWidth*100+'%')
  rect.setAttribute('height',frame.clientHeight/frame.scrollHeight*100+'%')
 }
 function setSize(d){
  if(d.wide){
   delete d.wide
   if(!validDesign(d)){warn('needSpace');return}
   zoom=0
  }else{
   d.wide=true
   zoom=3
  }
  center={x:0,y:0}
  expanded=!!d.wide
  commit(d)
 }
 function jump(x,y){
  const frame=surface()
  frame.scrollLeft=x*frame.scrollWidth-frame.clientWidth/2
  frame.scrollTop=y*frame.scrollHeight-frame.clientHeight/2
  syncMap()
 }
 function partLabel(p,load,short){
  const kind=p.id[0]
  if(sensors[kind])return threshold(p)
  if(kind==='B')return Math.abs(p.value)+' V'
  if(kind==='J')return ''
  if(kind==='S')return f(p.value?'closed':'opened')
  if(kind==='D')return f(ledColour(p.value))
  if(kind==='Z')return short?'—':f(load?.amps?'ready':'cool')
  if(kind==='G')return short?'36 Ω':signedAmps(load.signed)
  if(kind==='H')return short?'30 Ω':load.power?watts(load.power):f('cool')
  if(kind==='F')return short?'24 Ω':load?.signed?f(load.signed>0?'forward':'reverse'):f('still')
  return p.value+' Ω'
 }
 function terminalButton(d,p,pin,large=false){
  const active=pin===first||pin===second,red=meter&&pin===first,black=meter&&pin===second
  const probe=red?f('red'):black?f('black'):''
  const sign='DZ'.includes(p.id[0])?(pin.endsWith('a')?' +':' −'):''
  const title=[f(p.id[0]),pinName(pin)+sign,f('terminal'),probe].filter(Boolean).join(' ')
  const pos=p.id[0]==='J'?'center':pin.endsWith('a')?'left':'right'
  const color=red?'red':black?'black':active?'picked':use(d,pin)?'linked':''
  if(large)return b('fb-endpoint',icon('pin',15)+f(pos==='center'?'terminal':pos)+sign,'fb-aux '+color,pin,label(title)+on(active))
  return `<button type="button" class="fb-pin ${pos} ${color}" data-a="fb-pin" data-v="${pin}" ${label(title)} ${on(active)}><i></i></button>`
 }
 function device(d,p,r){
  const kind=p.id[0],load=r.loads[p.id],note=partLabel(p,load,r.short)
  const isOn=!!load?.amps,name=[f(kind),p.id,note,sensors[kind]&&f(load.closed?'closed':'opened'),'LD'.includes(kind)&&!r.short&&f(isOn?'glow':'dark'),kind==='S'&&f('toggle')].filter(Boolean).join(' · ')
  return `<div class="fb-device${selected===p.id?' chosen':''}${d.wide&&p.y>1200?' at-base':''}" data-id="${p.id}" data-kind="${kind}" ${sensors[kind]?`data-closed="${load.closed}"`:''} data-powered="${isOn}" style="${style(p,bounds(d))}">
    <button type="button" data-a="fb-part" data-v="${p.id}" class="fb-piece" ${label(name)} ${on(kind==='S'?p.value:selected===p.id)}>
     ${drawing(kind,p.value,load)}<span class="fb-tag"><b>${p.id}</b>${note?`<small>${note}</small>`:''}</span>
    </button>${pins(p).map(pin=>terminalButton(d,p,pin)).join('')}
   </div>`
 }
 function tray(d){
  const {limit}=bounds(d)
  return `<aside class="fb-tray${shelf?' fx-reveal':''}"><div class="fb-caption"><h3>${f('parts')}</h3><span>${d.parts.length} / ${limit}</span></div>
  <div class="fb-options">${kinds.map(kind=>{
   const one=kind==='B'&&capped(d)
   return `<button type="button" class="fb-option${one?' used':''}" data-a="fb-add" data-v="${kind}" ${label(one?f('same'):f('add')+' '+f(sensors[kind]?kind+'full':kind==='V'?'variable':kind))}>
   ${drawing(kind,values[kind][0])}<span>${f(kind)}</span><i>${icon(one?'check':'plus',13)}</i></button>`
  }).join('')}</div><p>${f('drag')}</p></aside>`
 }
 function inspector(d,r){
  const p=getPart(d,selected)
  if(!p)return `<aside class="fb-inspector fb-wait">${icon('grid',28)}<h3>${f('emptyTitle')}</h3><p>${f('select')}</p></aside>`
  const kind=p.id[0],l=r.loads[p.id],options=values[kind].filter(v=>v>0),capt=partLabel(p,l,r.short)
  const polar=kind==='D'||kind==='Z'
  const valueRow=(title,value)=>`<div><dt>${f(title)}</dt><dd>${value}</dd></div>`
  const read=kind==='J'?valueRow('links',use(d,p.id+'a')):
   valueRow(polar?'signedV':'voltage',l.voltage===null&&!r.short?f('unknown'):volts(l.voltage===null||polar?l.voltage:Math.abs(l.voltage)))+
   valueRow('current',l.amps===null&&!r.short?f('unknownI'):kind==='G'?signedAmps(l.signed):amps(l.amps))+
   valueRow(kind==='B'&&l.delivered!==null?l.delivered<0?'inPower':'outPower':'power',
    l.power===null&&!r.short?f('unknownI'):watts(l.power))
  let settings=''
  if(['L','R','B'].includes(kind)){
   const cell=kind==='B'
   settings=`<div class="fb-fields"><label>${f(cell?'battery':'resistance')} <span>${cell?'V':'Ω'}</span></label>
    <div class="fb-range">${options.slice().sort((a,b)=>a-b).map(n=>b('fb-value',n,'',n,on(n===Math.abs(p.value)))).join('')}</div>
    ${cell?b('fb-flip',art('swap',f('flip')),'full'):''}</div>`
  }
  if(sensors[kind])settings=climate.settings(d,p)
  if(kind==='S')settings=b('fb-toggle',art('bolt',f(p.value?'release':'shut')),'full primary')
  if('JFGHVZ'.includes(kind))settings=`<p>${f(({J:'junction',F:'fanInfo',G:'gauge',H:'heater',V:'dialHint',Z:'buzzHint'})[kind])}</p>`
  if(kind==='D'){
   const status=r.fault?f(r.fault):f(l.amps?'ledLive':l.voltage===null?'dark':l.voltage<0?'reverseBias':'below')
   const choices=options.map(v=>b('fb-value',`<i style="--lens:${lenses[v].colour}"></i>${f(ledColour(v))}`,'',v,on(p.value===v))).join('')
   settings=`<div class="fb-colours" role="group" aria-label="${f('colour')}">${choices}</div>
    <p class="fb-led-state"><strong>${status}</strong> · ${f('ledHint').replace('{v}',p.value.toFixed(1))}</p>`
  }
  if(kind==='B'&&r.shared&&l.amps===null)settings+=`<p class="fb-split">${f('shiftFlow')}</p>`
  return `<aside class="fb-inspector" data-selection="${p.id}">
    <div class="fb-caption">${glyph('fb-prev','back','previous','',off(d.parts.length<2))}<h3>${f(sensors[kind]?kind+'full':kind==='V'?'variable':kind)} · ${p.id}</h3>${glyph('fb-next','next','next','',off(d.parts.length<2))}</div>
    <div class="fb-preview">${drawing(kind,p.value,l)}<span>${kind==='L'&&!r.short?f(l.amps?'glow':'dark')+' · ':''}${capt}${sensors[kind]?' · '+f(l.closed?'closed':'opened'):''}</span></div>
    <dl class="fb-readings">${read}</dl>
    <div class="fb-controls">${settings}</div>
    <div class="fb-ends">${pins(p).map(pin=>terminalButton(d,p,pin,true)).join('')}</div>
    ${b('fb-remove',art('trash',f('remove')),'fb-remove flat',p.id)}
   </aside>`
 }
 function advice(d,r){
  if(r.short)return f(r.fault+'Note')
  if(notice)return f(notice)
  if(meter){
   if(!first)return f('probeFirst')
   if(!second)return f('probeSecond').replace('{pin}',pinName(first))
   const n=r.volts(first,second)
   return f(n===null?'floating':n===0?'zero':'polarity')
  }
  if(first)return f('first').replace('{pin}',pinName(first))
  if(expanded)return f('expanded')
  if(!d.parts.length)return f('emptyHint')
  if(!r.source)return f('noBatteryHint')
  if(automated(d))return f('sensorNote')
  if(isSample(d))return f(r.amps?'light':'start')
  const matches=key=>{
   const sample=preset(key)
   return sample.parts.length===d.parts.length&&sample.wires.length===d.wires.length&&
    sample.wires.every(pair=>d.wires.some(w=>pair.every(pin=>w.includes(pin))))
  }
  if(matches('lights'))return f('lightsNote')
  if(matches('speed'))return f('speedNote')
  if(matches('signal')){
   const {enabled,failed}=sound.status()
   if(failed)return f('noAudio')
   if(!getPart(d,'S1').value)return f(enabled?'signalArmed':'signalStart')
   return f(!r.loads.Z1.amps?'alertOff':enabled?'signalLive':'signalMuted')
  }
  if(matches('alarm')){
   const {enabled,failed}=sound.status()
   if(failed)return f('noAudio')
   if(!getPart(d,'S1').value)return f(enabled?'alarmArmed':'alarmNote')
   return f(!r.loads.Z1.amps?'alertOff':enabled?'alarmOn':'alarmMuted')
  }
  if(r.shared)return f(matches('parallel')?'parallelNote':'shiftFlow')
  if(r.flow.some(v=>v===null))return f('ambiguity')
  if(r.sources.length>1){
   if(matches('studio'))return f(getPart(d,'S1').value?'studioOn':'studioNote')
   if(matches('series'))return f(r.totalPower?'seriesNote':'cancelNote')
   return f('twoNote')
  }
  if(d.parts.some(p=>'DZ'.includes(p.id[0])))return f('moduleHint')
  const fan=d.parts.find(p=>p.id[0]==='F')
  if(fan&&r.loads[fan.id].amps)return f('tipSwap')
  if(fan&&isSample({parts:d.parts.filter(p=>p!==fan),wires:d.wires.filter(w=>w.every(pin=>!pins(fan).includes(pin)))}))return f('fanHint')
  return f('wireHint')
 }
 function soundMarkup(){
  const {enabled,failed,playing}=sound.status()
  const text=f(failed?'retrySound':enabled?'soundOff':'soundOn')
  const detail=f(failed?'noAudio':playing?'buzzing':enabled?'soundReady':'silent')
  const waves=enabled?'<path d="M15 8Q19 12 15 16M18 5Q25 12 18 19"/>':'<path d="M16 9l6 6m-6 0 6-6"/>'
  const speaker=`<svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="M3 8h4l5-4v16l-5-4H3Z" fill="currentColor"/>${waves}</svg>`
  return b('fb-sound',speaker+`<span>${text}</span><span class="visually-hidden" role="status">${detail}</span>`,'fb-sound','',on(enabled)+` data-live="${playing}" aria-label="${f('soundLabel')}" title="${e(detail)}"`)
 }
 function updateSound(){
  const btn=$('.fb-sound',area)
  if(!btn)return
  const focus=document.activeElement===btn
  btn.outerHTML=soundMarkup()
  if(focus)$('.fb-sound',area).focus({preventScroll:true})
  const {failed}=sound.status()
  if(failed&&!lastFailure)c.say(f('noAudio'))
  lastFailure=failed
  if(c.building()&&!meter&&$('.fb-instruction',area)){
   const d=current()
   $('.fb-instruction',area).outerHTML=instruction(d,circuit(d))
  }
 }
 function dial(d){
  const all=d.parts.filter(p=>p.id[0]==='V')
  if(!all.length)return ''
  const p=all.find(p=>p.id===selected)||all.find(p=>p.id===sliderId)||all[0]
  sliderId=p.id
  return `<div class="fb-dial">
    <label for="fb-ohms" title="${f('dial')}"><b>${p.id}</b> <output for="fb-ohms">${p.value} Ω</output></label>
    ${b('fb-trim','−1','fb-trim','-1',label(f('decrease'))+off(p.value<=0))}
    <span aria-hidden="true">0</span>
    <input type="range" id="fb-ohms" data-variable="${p.id}" aria-label="${p.id} · ${f('dial')}" aria-valuetext="${p.value} Ω" min="0" max="${maxResistance}" step="1" value="${p.value}" style="--pct:${p.value/maxResistance*100}%">
    <span aria-hidden="true">${maxResistance} Ω</span>
    ${b('fb-trim','+1','fb-trim','1',label(f('increase'))+off(p.value>=maxResistance))}
   </div>`
 }
 function status(r){
  const state=r.fault||(!r.source?'absent':r.totalPower?'flowing':'idle')
  const [caption,displayValue]=summary(r,f)
  return `<div class="fb-status" data-state="${state}" role="status"><span>${r.sources.length>1&&!r.short?caption:f(state)}</span><strong aria-label="${caption}">${displayValue}</strong></div>`
 }
 function instruction(d,r){
  const measured=second?r.volts(first,second):null
  const probe=second?measured===null?f(r.fault||'unknown'):volts(measured):'— V'
  return `<div class="fb-instruction${r.short?' alarm':''}" aria-live="polite">
     ${meter?`<output class="fb-reading">${probe}</output>`:icon(r.short?'bolt':'info',18)}
     <span>${advice(d,r)}</span>
     ${meter&&second?glyph('fb-swap','swap','swap'):''}${first?glyph('fb-cancel','x','cancel'):''}
    </div>`
 }
 function stage(d,r){
  const {width,height}=bounds(d)
  const hasBuzzer=d.parts.some(p=>p.id[0]==='Z')
  return `<section class="fb-stage" aria-label="${f('board')}">
    <div class="fb-tools">
     <div class="fb-mode">${b('fb-wire',toolIcon(false)+f('wire'),'','',on(!meter))}${b('fb-meter',toolIcon(true)+f('meter'),'','',on(meter))}</div>
     ${hasBuzzer?soundMarkup():''}${status(r)}
    </div>
    ${automated(d)?climate.environment(d):''}
    <div class="fb-surface${zoom?' magnified':''}" tabindex="0" data-scroll="fb-surface" role="region" aria-label="${f('board')}">
     <div class="fb-plane${d.wide?' wide':''}${d.wide&&zoom<3?' overview':''}" style="width:${100*scales[zoom]}%;height:${100*scales[zoom]}%;--device-width:${lead*200/width}%;--device-height:${129.2*100/height}%">
      <svg class="fb-cables" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" fill="none" stroke-linecap="round" stroke-linejoin="round">${cables(d,r,wireName)}</svg>
      ${d.parts.length?d.parts.map(p=>device(d,p,r)).join(''):`<div class="fb-centre" style="width:${100/scales[zoom]}%;height:${100/scales[zoom]}%"><div class="fb-empty">${icon('plus',32)}<h3>${f('emptyTitle')}</h3><p>${f('emptyHint')}</p></div></div>`}
     </div>
    </div>
    ${dial(d)}
    ${automated(d)?'':climate.environment(d)}
    <div class="fb-footer">
     ${instruction(d,r)}
     <div class="fb-zoom">${zoom?map(d):''}
       ${b('fb-size',f(d.wide?'shrink':'expand'),'fb-size','',label(f(d.wide?'shrink':'expand'))+on(d.wide))}
       ${glyph('fb-out','minus','zoomOut','',off(!zoom))}
       ${b('fb-fit',Math.round(100*scales[zoom])+'%','', '',label(f('fit')))}
       ${glyph('fb-in','plus','zoomIn','',off(zoom===scales.length-1))}
       ${glyph('fb-pause',paused?'play':'pause',paused?'play':'stop')}
     </div>
    </div>
   </section>`
 }
 function view(s){
  const d=model(s),r=circuit(d),known=d.parts.flatMap(pins)
  sound.observe(d,r,editing)
  if(!!d.wide!==wasWide){
   wasWide=!!d.wide
   zoom=d.wide?3:0
   const focus=getPart(d,selected)||d.parts[0],size=bounds(d)
   center=center||(focus?{x:focus.x/size.width,y:focus.y/size.height}:{x:0,y:0})
  }
  if(!getPart(d,selected))selected=d.parts.find(p=>sensors[p.id[0]])?.id||(getPart(d,'V1')?'V1':getPart(d,'L1')?'L1':d.parts[0]?.id||'')
  if(first&&!known.includes(first)||second&&!known.includes(second))clearPins()
  const key=s.field?.active
  const actions=key?b('field-task',art('grid',f('freeDesk'))):
   b('fb-fixed',art('grid',f('fixed')))+b('fb-example',art('bulb',f('example')))+b('fb-clear',art('trash',f('empty')),'','',off(!d.parts.length))
  return `<div class="fb-lab${key?' fx-task':''}${paused?' fb-paused':''}">${paint}
    <div class="fb-header">
     <div class="fb-title">${glyph('fb-home','left','back')}<h2>${f('title')}</h2>${glyph('fb-help','info','help')}${b('field-list',art('photo',f('missions')),'field-launch')}</div>
     <div class="fb-actions">${actions}${b('$save',art('save',f('save')),'primary')}</div>
    </div>
    ${field.screen()?field.scene(s,d,r,paused):field.banner(s,d,r)+`<div class="fb-workspace">${tray(d)}${stage(d,r)}${inspector(d,r)}</div>`}
    <div class="fb-note">${icon('bolt',16)}<span>${f('reference')}</span><span>${f('fixedNote')}</span></div>
   </div>`
 }

 function focusPart(id,keyboard=true){
  const el=partButton(id)
  if(!el)return
  if(keyboard)el.focus({preventScroll:true})
  const frame=surface(),rect=frame.getBoundingClientRect(),at=el.getBoundingClientRect()
  if(at.left<rect.left||at.right>rect.right)frame.scrollLeft+=at.left+at.width/2-rect.left-rect.width/2
  if(at.top<rect.top||at.bottom>rect.bottom)frame.scrollTop+=at.top+at.height/2-rect.top-rect.height/2
 }
 function adjustZoom(target){
  const frame=surface()
  center={x:(frame.scrollLeft+frame.clientWidth/2)/frame.scrollWidth,y:(frame.scrollTop+frame.clientHeight/2)/frame.scrollHeight}
  zoom=target
  render()
 }
 function mount(){
  if(!surface())return
  if(center){
   const frame=surface()
   frame.scrollLeft=center.x*frame.scrollWidth-frame.clientWidth/2
   frame.scrollTop=center.y*frame.scrollHeight-frame.clientHeight/2
   center=null
  }
  if(zoom){
   surface().addEventListener('scroll',syncMap,{passive:true})
   syncMap()
  }
  // A language change or undo can replace the grabbing node.
  if(drag&&!drag.origin.isConnected)discard()
 }
 function applyPin(d,pin){
  if(meter){
   if(!first||second){first=pin;second=''}
   else if(first===pin)clearPins()
   else second=pin
  }else if(!first)first=pin
  else if(first===pin)clearPins()
  else{
   if(!wire(d,first,pin)){warn(d.wide?'bigMax':'max');return}
   clearPins()
   commit(d)
   return
  }
  render()
 }
 function editPart(d,id,cause){
  const p=getPart(d,id)
  if(!p)return
  selected=id
  if(cause==='remove'){
   remove(d,id)
   selected=d.parts[0]?.id||''
  }else if(cause==='flip')p.value=-p.value
  else if(cause==='tap'&&id[0]==='S')p.value=!p.value
  else if(typeof cause==='number')p.value=cause*Math.sign(p.value)
  else return render()
  commit(d)
 }
 function action(op,v,el,ev){
  if(swallow&&ev?.detail&&op===swallow.op&&v===swallow.v&&performance.now()<swallow.until){swallow=null;return}
  expanded=false;notice=''
  const d=current(),id=selected
  if(op==='field-shelf'){shelf=!shelf;render();return}
  if(op==='field-mode'){
   const part=getPart(d,id)
   if(part&&sensors[id[0]]?.modes.includes(v)){part.mode=v;commit(d)}
   return
  }
  if(op==='field-nudge'){
   const [key,delta]=v.split('/')
   if(tune(d,key,Number(delta)))commit(d)
   return
  }
  if(op.startsWith('field-'))return field.action(op,v)
  switch(op){
   case 'fb-home':c.switchTo(0);window.scrollTo(0,0);return
   case 'fb-fixed':c.switchTo(6);window.scrollTo(0,0);return
   case 'fb-help':help();return
   case 'fb-sound':sound.toggle();return
   case 'fb-trim':{
    const p=getPart(d,sliderId)
    if(p&&p.id[0]==='V'){
     p.value=Math.max(0,Math.min(maxResistance,p.value+Number(v)))
     commit(d)
    }
    return
   }
   case 'fb-example':experimentList();return
   case 'fb-preset':choose(d,v);return
   case 'fb-clear':choose(d,d.wide?'wide':'blank');return
   case 'fb-size':setSize(d);return
   case 'fb-map':{
    const r=el.getBoundingClientRect()
    if(!ev.detail)jump(.5,.5)
    else jump((ev.clientX-r.left)/r.width,(ev.clientY-r.top)/r.height)
    return
   }
   case 'fb-add':{
    if(v==='B'&&capped(d)){
     selected='B1';warn('alone');focusPart(selected,ev.detail===0);return
    }
    const box=surface(),size=bounds(d)
    const fresh=d.wide&&zoom?add(d,v,(box.scrollLeft+box.clientWidth/2)*size.width/box.scrollWidth,
      (box.scrollTop+box.clientHeight/2)*size.height/box.scrollHeight):add(d,v)
    if(!fresh){warn(d.wide?'bigFull':'full');return}
    selected=fresh;commit(d);focusPart(selected,ev.detail===0);return
   }
   case 'fb-remove':editPart(d,v,'remove');return
   case 'fb-next':
   case 'fb-prev':{
    const i=d.parts.findIndex(p=>p.id===id)
    selected=d.parts[(i+(op==='fb-next'?1:-1)+d.parts.length)%d.parts.length]?.id||''
    render();focusPart(selected,false);return
   }
   case 'fb-toggle':editPart(d,id,'tap');return
   case 'fb-part':
    editPart(d,v,'tap')
    if(sensors[v[0]]&&matchMedia('(max-width:980px)').matches){
     const settings=$('.fc-contact',area)
     if(settings&&settings.getBoundingClientRect().bottom>innerHeight)settings.scrollIntoView({block:'nearest'})
    }
    return
   case 'fb-value':editPart(d,id,+v);return
   case 'fb-flip':editPart(d,id,'flip');return
   case 'fb-wire':
   case 'fb-meter':meter=op==='fb-meter';clearPins();render();return
   case 'fb-endpoint':
   case 'fb-pin':applyPin(d,v);return
   case 'fb-cut':
    if(meter){warn('probeFirst');return}
    d.wires.splice(+v,1);clearPins();commit(d);return
   case 'fb-swap':[first,second]=[second,first];render();return
   case 'fb-cancel':clearPins();render();return
   case 'fb-out':adjustZoom(Math.max(0,zoom-1));return
   case 'fb-fit':adjustZoom(0);return
   case 'fb-in':adjustZoom(Math.min(scales.length-1,zoom+1));return
   case 'fb-pause':paused=!paused;render();return
  }
 }
 function key(el,ev){
  if(c.dialog.open||ev.ctrlKey||ev.metaKey||ev.altKey)return
  if(ev.key==='Escape'&&(first||drag)){
   ev.preventDefault();discard();clearPins();render();return
  }
  if(el.matches('[data-a="fb-cut"]')&&['Enter',' '].includes(ev.key)){
   ev.preventDefault();if(!ev.repeat)action('fb-cut',el.dataset.v,el,ev);return
  }
  if(el.matches('.fb-surface,.fb-map')&&names[ev.key]){
   const [dx,dy]=names[ev.key],step=ev.shiftKey?230:80
   ev.preventDefault()
   surface().scrollBy(dx*step,dy*step)
   return
  }
  if(!el.matches('[data-a="fb-part"]'))return
  const id=el.dataset.v,d=current(),p=getPart(d,id)
  if(!p)return
  if(ev.key==='Delete'||ev.key==='Backspace'){
   ev.preventDefault()
   if(!ev.repeat){editPart(d,id,'remove');focusPart(selected)}
   return
  }
  const delta=names[ev.key]
  if(!Array.isArray(delta))return
  ev.preventDefault()
  const step=ev.shiftKey?65:20
  if(relocate(d,id,p.x+delta[0]*step,p.y+delta[1]*step)){
   selected=id;commit(d);focusPart(selected)
  }
 }
 function down(el,ev){
  const cable=el.closest?.('.fb-cable')
  if(zoom&&(el.matches?.('.fb-plane')||cable)&&!drag&&ev.button===0&&ev.isPrimary!==false&&!c.dialog.open){
   const frame=surface()
   drag={origin:el,pan:true,cable,startX:ev.clientX,startY:ev.clientY,top:frame.scrollTop,left:frame.scrollLeft,token:ev.pointerId}
   try{el.setPointerCapture(ev.pointerId)}catch{drag=null}
   return
  }
  const origin=el.closest?.('.fb-piece,.fb-option,.fb-pin')
  if(!origin||drag||ev.button!==0||ev.isPrimary===false||c.dialog.open)return
  const isPart=origin.dataset.a!=='fb-add',d=current()
  const {width,height}=bounds(d)
  const v=origin.dataset.a==='fb-pin'?origin.dataset.v.slice(0,-1):origin.dataset.v
  const rect=plane().getBoundingClientRect(),item=isPart?getPart(d,v):null
  if(isPart&&!item)return
  swallow=null
  const x=ev.clientX,y=ev.clientY
  const pin=origin.matches('.fb-pin:not(.center)')?origin.dataset.v:''
  drag={origin,pin,token:ev.pointerId,startX:x,startY:y,d,kind:v[0],v,item,
   dx:item?item.x-(x-rect.left)/rect.width*width:0,dy:item?item.y-(y-rect.top)/rect.height*height:0,
   result:circuit(d)}
  try{origin.setPointerCapture(ev.pointerId)}catch{drag=null}
 }
 function discard(){
  if(!drag)return
  drag.ghost?.remove()
  drag.target?.classList.remove('fb-target')
  drag.origin.classList.remove('held')
  const frame=surface()
  if(frame)frame.classList.remove('receiving')
  if(drag.origin.hasPointerCapture(drag.token))drag.origin.releasePointerCapture(drag.token)
  drag=null
 }
 function drawLink(g,pad,rect,x,y,inside){
  g.inside=inside
  g.target?.classList.remove('fb-target')
  g.target=null
  const {width,height}=bounds(g.d)
  const start=terminal(g.d,g.pin)
  let closest=24
  if(inside)for(const btn of pad.querySelectorAll('.fb-pin')){
   if(btn===g.origin)continue
   const r=btn.getBoundingClientRect()
   const size=Math.hypot(r.left+r.width/2-x,r.top+r.height/2-y)
   if(size<closest){closest=size;g.target=btn}
  }
  g.target?.classList.add('fb-target')
  const end=g.target?terminal(g.d,g.target.dataset.v):{
   x:Math.max(0,Math.min(width,(x-rect.left)*width/rect.width)),
   y:Math.max(0,Math.min(height,(y-rect.top)*height/rect.height))}
  if(!g.ghost){
   g.ghost=document.createElementNS('http://www.w3.org/2000/svg','path')
   g.ghost.classList.add('fb-pending')
   $('.fb-cables',pad).append(g.ghost)
  }
  g.ghost.setAttribute('d',`M${start.x} ${start.y}L${end.x} ${end.y}`)
 }
 function preview(g,x,y){
  const pad=plane(),frame=surface()
  if(!pad||!frame)return
  const rect=pad.getBoundingClientRect(),visible=frame.getBoundingClientRect()
  const inside=x>=visible.left&&x<=visible.right&&y>=visible.top&&y<=visible.bottom
  if(g.pin)return drawLink(g,pad,rect,x,y,inside)
  const {width,height,limit}=bounds(g.d)
  const allowed=g.item||!(g.kind==='B'&&capped(g.d))&&g.d.parts.length<limit
  const point=allowed&&inside&&placement(g.d.parts,(x-rect.left)*width/rect.width+g.dx,(y-rect.top)*height/rect.height+g.dy,g.item?.id,g.d.wide)
  g.point=point;g.inside=inside
  frame.classList.toggle('receiving',!!point)
  if(!g.item){
   const tx=point?rect.left+rect.width*point.x/width:x,ty=point?rect.top+rect.height*point.y/height:y
   g.ghost.style.cssText=`left:${tx}px;top:${ty}px;width:${Math.max(56,rect.width*lead*2/width)}px;opacity:${point?1:.55}`
   return
  }
  const p=getPart(g.d,g.v)
  if(!point||p.x===point.x&&p.y===point.y)return
  Object.assign(p,point)
  g.origin.closest('.fb-device').style.cssText=style(p,bounds(g.d))
  if(g.d.parts.length>10||g.d.wires.length>15)return follow(pad,g.d,g.v)
  $('.fb-cables',pad).innerHTML=cables(g.d,g.result,wireName)
 }
 function move(ev){
  const g=drag
  if(!g||ev.pointerId!==g.token)return
  const x=ev.clientX,y=ev.clientY
  if(g.pan){
   if(!g.active&&Math.hypot(x-g.startX,y-g.startY)<5)return
   g.active=true
   const frame=surface()
   frame.scrollLeft=g.left+g.startX-x
   frame.scrollTop=g.top+g.startY-y
   return
  }
  if(!g.active){
   if(Math.hypot(x-g.startX,y-g.startY)<5)return
   g.active=true;g.origin.classList.add('held')
   if(!g.item){
    g.ghost=document.createElement('div');g.ghost.className='fb-ghost'
    g.ghost.innerHTML=drawing(g.kind,values[g.kind][0])
    c.app.append(g.ghost)
   }
  }
  if(ev.cancelable)ev.preventDefault()
  preview(g,x,y)
 }
 function end(ev,cancel=false){
  const g=drag
  if(!g||ev.pointerId!==g.token)return
  if(g.pan&&g.active&&g.cable)swallow={op:'fb-cut',v:g.cable.dataset.v,until:performance.now()+450}
  if(g.pan||!g.active){discard();return}
  expanded=false;notice=''
  if(!cancel)preview(g,ev.clientX,ev.clientY)
  swallow={op:g.origin.dataset.a,v:g.origin.dataset.v,until:performance.now()+450}
  discard()
  if(cancel||!g.inside){render();return}
  if(g.pin){
   if(!g.target)return render()
   clearPins()
   first=g.pin
   return applyPin(current(),g.target.dataset.v)
  }
  if(!g.point){warn(g.kind==='B'&&capped(g.d)?'alone':g.d.wide?'bigFull':'full');return}
  const d=current()
  if(g.item){
   relocate(d,g.v,g.point.x,g.point.y)
   selected=g.v
  }else{
   const fresh=add(d,g.kind,g.point.x,g.point.y)
   if(!fresh){warn(d.wide?'bigFull':'full');return}
   selected=fresh
  }
  commit(d)
 }
 // Keep the native range and the spinning rotor mounted during a gesture.
 // Only the final change enters the notebook, so a drag is one undo step.
 function resistance(el,finish=false){
  if(!el.matches?.('input[data-variable]')||!el.isConnected)return
  const d=current(),p=getPart(d,el.dataset.variable),variable=el.id==='fb-ohms'
  if(variable){
   if(!p||p.id[0]!=='V')return
   p.value=el.valueAsNumber
  }else if(!tune(d,el.dataset.variable,0,el.valueAsNumber))return
  if(finish){set({...get(),design:d},false);return}
  expanded=false;notice=''
  const r=circuit(d)
  sound.observe(d,r,true)
  if(variable){
   el.style.setProperty('--pct',p.value/maxResistance*100+'%')
   el.setAttribute('aria-valuetext',p.value+' Ω')
   $('.fb-dial output',area).textContent=p.value+' Ω'
   $('[data-a=fb-trim][data-v="-1"]',area).disabled=p.value<=0
   $('[data-a=fb-trim][data-v="1"]',area).disabled=p.value>=maxResistance
  }else climate.update(el)
  field.update(d,r)
  if(field.screen())return
  $('.fb-status',area).outerHTML=status(r)
  $('.fb-instruction',area).outerHTML=instruction(d,r)
  $('.fb-cables',area).innerHTML=cables(d,r,wireName)
  const side=$('.fb-inspector',area)
  if(side.contains(el)){
   const next=document.createElement('div')
   next.innerHTML=inspector(d,r)
   for(const sel of ['.fb-readings','.fb-preview'])$(sel,side).replaceWith($(sel,next))
  }else side.outerHTML=inspector(d,r)
  for(const item of d.parts){
   const old=partButton(item.id)?.closest('.fb-device')
   if(!old)continue
   if(item.id[0]==='F'){
    const box=document.createElement('div')
    box.innerHTML=device(d,item,r)
    const next=box.firstElementChild,btn=$('.fb-piece',old),fresh=$('.fb-piece',next)
    old.dataset.powered=next.dataset.powered
    btn.title=fresh.title;btn.setAttribute('aria-label',fresh.title)
    $('.fb-rotor',old).style.cssText=$('.fb-rotor',next).style.cssText
    $('.fb-tag',old).innerHTML=$('.fb-tag',next).innerHTML
   }else old.outerHTML=device(d,item,r)
  }
 }
 function reading(s){
  const d=model(s),r=circuit(d)
  return [f('title'),f('parts')+' '+d.parts.length,f('wires')+' '+d.wires.length,r.short?f(r.fault):summary(r,f).join(' '),
   second?f('voltage')+' '+volts(r.volts(first,second)):''].filter(Boolean).join(' · ')
 }
 return {enter,mount,render:view,action,down,move,end,key,reading,resistance,mute:sound.reset,
  steps:()=>field.screen()?[['.fx-photo',f('sceneView'),f('fieldGuide')],['.fc-environment',f('environment'),f('climateInfo')]]:[
   ...(field.job()?[['.fx-brief',f('missions'),f('fieldGuide')]]:[['.fb-tray',f('into'),f('placeInfo')]]),['.fb-surface',f('circuit'),f('connectInfo')],['.fb-mode',f('meter'),f('measureInfo')],['.fb-inspector',f('inspect'),f('inspectInfo')],['.fc-environment',f('environment'),f('weatherGuide')]]}
}
