import {getPart} from './free-model.mjs'
import {inspect,tasks,sites,outputs,scenes,locationOf,starter,simulate,selectTask,testTask,sameBuild} from './field.mjs'
import {photograph,updatePhoto} from './field-photo.mjs'

export function fieldView(c,tools){
 const {b,f,e,icon,get,set,area,art,show,close,render,$}=c
 let outside=false
 const job=()=>get().field?.active||''
 const saved=(s,key)=>s.field?.proofs[key]
 const verified=(s,key)=>!!saved(s,key)&&sameBuild(key,s.design,saved(s,key).design)
 const title=key=>f('site'+locationOf(key))+' · '+f('name'+key)
 const screen=()=>!!job()&&outside
 const actionBar=key=>b('field-hint',art('bulb',f('taskHint')))+b('field-test',art('check',f('run')),'primary',key)
 const iconButton=(op,k,sign)=>b(op,icon(sign),'ico','',`aria-label="${f(k)}" title="${f(k)}"`)
 function list(){
  const s=get(),active=s.field?.active
  const panels=sites.map(site=>{
   const button=key=>{
    const passed=saved(s,key),started=s.field?.drafts[key]||active===key
    const state=passed?f('tested'):started?f('draft'):''
    return b('field-task',`<span>${f('name'+key)}</span>${state?`<small>${passed?'✓ ':''}${state}</small>`:''}${icon('next',16)}`,'fx-choice',key,active===key?'aria-current="true"':'')
   }
   return `<section class="fx-site"><img src="${c.asset('scene-'+site+'.webp')}" width="1200" height="800" alt="${e(f('alt'+site))}"><h3>${f('site'+site)}</h3>${button(site)}${button(site+'2')}</section>`
  }).join('')
  const count=Object.keys(s.field?.proofs||{}).length
  show(f('missions')+' · '+count+' / '+tasks.length,`<div class="fx-intro"><p>${f('missionHelp')}</p>${active?b('field-task',art('grid',f('freeDesk'))):''}</div><div class="fx-sites">${panels}</div>`,{wide:true})
 }
 function open(key){
  if(key&&!tasks.includes(key))return
  const s=get()
  close();outside=false
  tools.reset(key)
  if(s.field?.active===key)render()
  else if(!set(selectTask(s,key)))return
  const url=new URL(location.href)
  url.searchParams.delete('circuit')
  if(key)url.searchParams.set('mission',key)
  else url.searchParams.delete('mission')
  try{history.replaceState(null,'',url.href)}catch{}
  window.scrollTo(0,0)
 }
 function record(s,key){
  const ok=verified(s,key)
  return `<div class="fx-record" data-ok="${ok}">${ok?`<b>✓ ${f('tested')}</b>`:saved(s,key)?`<span>${f('proofNote')}</span>`:''}</div>`
 }
 function banner(s,d,r){
  const key=s.field?.active
  if(!key)return ''
  return `<section class="fx-brief">
   <button type="button" class="fx-tile" data-a="field-see" aria-label="${f('sceneView')} · ${title(key)}">${photograph(c,key,d,r)}<span>${icon('focus',16)}${f('sceneView')}</span></button>
   <div class="fx-copy"><div class="fx-kicker"><h3>${title(key)}</h3>${record(s,key)}</div>
   <p>${f('goal'+key)}</p></div>
   <div class="fx-actions">${iconButton('field-retry','restartTask','undo')}${b('field-shelf',art('grid',f('parts')),'fx-shelf','',c.on(tools.shelf()))}${actionBar(key)}</div>
  </section>`
 }
 function outputsView(key,d,r){
  const site=locationOf(key)
  const items=scenes[site].outputs.filter(id=>outputs(key).includes(id)||getPart(d,id)).map(id=>{
   const item=r.loads[id],current=item?.signed
   const on=!!current
   const state=current==null?'—':!on?f('cool'):id==='F1'?f(current>0?'forward':'reverse'):f(({D1:'ledLive',Z1:'ready',H1:'heat'})[id])
   return `<div data-output="${id}" data-powered="${on}"><span>${f(id[0])} ${id}</span><b>${state}</b><strong>${current==null?'—':tools.amps(current)}</strong></div>`
  }).join('')
  return `<div class="fx-loads" role="status">${r.fault?`<p>${f(r.fault+'Note')}</p>`:''}${items}</div>`
 }
 function resultStrip(s,key){
  const passed=verified(s,key)
  return `<div class="fx-results">${passed?`<b>${icon('check')}${f('allMet')}</b><p>${f('recordNote')}</p>${b('field-report',art('table',f('results')))}`:
   saved(s,key)?`<p>${f('proofNote')}</p>${b('field-restore',art('undo',f('restoreProof')))}`:''}</div>`
 }
 function comparisons(key){
  const options={
   pier:[['sunUp',91,24],['dusk',16,24]],glasshouse:[['icy',65,22],['warmer',65,36]],
   cargo:[['icy',65,-8],['warmer',65,-2]],shelter:[['icy',65,9],['warmer',65,20]],
   camera:key==='camera2'?[['shadeCool',84,22],['brightHot',84,34]]:[['dusk',14,23],['sunUp',85,23]],
   tunnel:[['shadeCool',85,22],key==='tunnel2'?['brightHot',85,36]:['shadeHot',16,36]]
  }[locationOf(key)]
  return options.map(([title,light,temp])=>b('field-weather',f(title),'',light+'/'+temp)).join('')
 }
 function scene(s,d,r,paused){
  const key=s.field.active,manual=getPart(d,'S1'),audible=d.parts.some(p=>p.id[0]==='Z')
  return `<section class="fx-scene">
   <div class="fx-live"><div class="fx-heading"><h3>${title(key)}</h3>${iconButton('fb-pause',paused?'play':'stop',paused?'play':'pause')}</div>
    ${photograph(c,key,d,r)}
    ${outputsView(key,d,r)}
   </div>
   <aside class="fx-experiment">
    <p class="fx-goal">${f((verified(s,key)?'use':'goal')+key)}</p>
    <div class="fx-compare">${comparisons(key)}</div>
    ${tools.environment(d)}
    ${tools.dial(d)}
    ${manual||audible?`<div class="fx-live-buttons">${manual?b('field-toggle','S1 · '+f(manual.value?'release':'shut'),'','',c.on(manual.value)):''}${audible?tools.soundMarkup():''}</div>`:''}
    ${audible?`<p class="fx-sound-note">${f('soundWaves')}</p>`:''}
    ${resultStrip(s,key)}
    <div class="fx-actions">${b('field-edit',art('pen',f('editCircuit')))}${actionBar(key)}</div>
   </aside>
  </section><p class="fx-boundary">${f('fieldBoundary')}</p>`
 }
 function report(key,result){
  const ids=outputs(key)
  const lines=result.rows.map((row,i)=>{
   const climate=row.light+'% · '+row.temp+' °C'+(row.override===null?'':' · S1 '+f(row.override?'closed':'opened'))
   const target=ids.map((id,n)=>id+' '+(key==='glasshouse2'&&row.want[n]?'80–90 mA':f(row.want[n]?'outputOn':'outputOff'))).join(' · ')
   const actual=ids.map((id,n)=>id+' '+(row.ma[n]===null?'—':row.ma[n]+' mA')).join(' · ')
   return b('field-case',`<b>${row.issue?'×':'✓'} ${climate}</b><span>${f('expected')}　${target}</span><span>${f('actual')}　${actual}</span>${row.issue?`<em>${f(row.issue)}</em>`:''}${icon('next',17)}`,'fx-case '+(row.issue?'fail':''),i,`title="${f('replayCase')}"`)
  })
  const total=result.rows.length,ok=result.rows.filter(row=>!row.issue).length
  show((result.pass?f('results'):f('lookAgain'))+' · '+ok+'/'+total,`<div class="fx-test"><h3>${title(key)}</h3>
   <p>${f('goal'+key)}</p><p>${f('testIntro')}</p>
   <div class="fx-cases">${lines.join('')}</div>
   <div class="fx-actions">${b('field-hint',art('bulb',f('taskHint')))}${b('field-edit',f('editCircuit'),'primary')}</div>
  </div>`,{wide:true})
 }
 function action(op,v){
  const s=get(),key=s.field?.active
  if(op==='field-list')return list()
  if(op==='field-task')return open(v)
  if(!key)return
  if(op==='field-toggle')return tools.toggle()
  if(op==='field-weather'){
   const [light,temp]=v.split('/').map(Number)
   return tools.apply({...s.design,env:{light,temp}})
  }
  if(op==='field-test'||op==='field-report'){
   const passed=op==='field-test'&&testTask(s)
   if(passed){
    outside=true
    if(!set(passed)){outside=false;return}
    window.scrollTo(0,0)
   }else report(key,inspect(key,s.design))
   return
  }
  if(op==='field-hint'){
   const restore=saved(s,key)&&!verified(s,key)
   return show(f('taskHint'),`<div class="fx-test"><h3>${title(key)}</h3><p>${f('hintTask'+key)}</p>
    <p>${f('sensorGuide')}</p><div class="fx-actions">${restore?b('field-restore',art('undo',f('restoreProof'))):''}${b('field-edit',f('editCircuit'),'primary')}</div></div>`)
  }
  if(op==='field-retry'||op==='field-restore'){
   const replay=op==='field-restore'
   if(replay&&!saved(s,key))return
   const d=replay?saved(s,key).design:starter(key)
   if(JSON.stringify(d)!==JSON.stringify(s.design)&&!confirm(f(replay?'restoreAsk':'restartAsk')))return
   outside=false;tools.reset(key);close()
   set({...s,design:d});window.scrollTo(0,0);return
  }
  if(op==='field-case'){
   const row=inspect(key,s.design).rows[+v]
   if(!row)return
   close();outside=true
   tools.apply(simulate(s.design,row))
   window.scrollTo(0,0);return
  }
  if(op==='field-edit'||op==='field-see'){
   outside=op==='field-see';close();render();window.scrollTo(0,0)
   if(!outside)tools.focus()
  }
 }
 function update(d,r){
  updatePhoto($('.fx-photo',area),d,r)
  const key=job()
  if(!key)return
  const s={...get(),design:d}
  if(outside){
   $('.fx-goal',area).textContent=f((verified(s,key)?'use':'goal')+key)
   $('.fx-loads',area).outerHTML=outputsView(key,d,r)
   $('.fx-results',area).outerHTML=resultStrip(s,key)
  }else $('.fx-record',area).outerHTML=record(s,key)
 }
 return {action,screen,banner,scene,update,job,reset:(load=false)=>{outside=!!(load&&job()&&verified(get(),job()))}}
}
