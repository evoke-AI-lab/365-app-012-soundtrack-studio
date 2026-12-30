import {baseline,disconnected,explanationReady,glowPair,matches,missionStep,probes,seriesOut,written} from './lighthouse.mjs'
import {tag} from './bench.mjs'

// Determine one next action from the actual notebook and the transient tool
// settings. A selector only tells Find which existing control to focus.
const button=(action,value)=>'button[data-a="'+action+'"]'+(value===undefined?'':'[data-v="'+value+'"]')
const aim=(key,action,value,x='',y='')=>({key,selector:button(action,value),x,y})
function wireChange(s,wanted,{mode,first}){
 if(s.volts!==3)return aim('power','knob','0_3')
 const ohm=s.ohms.findIndex(n=>n!==18)
 if(ohm!==-1)return aim('ohms','knob',(ohm+1)+'_18','AB'[ohm])
 if(!s.closed)return aim('closeS','switch')
 const bulb=s.loose.indexOf(true)
 if(bulb!==-1)return aim('fit','bulb',bulb,'AB'[bulb])
 // Clear unintended shortcuts first. Restore any missing control wire
 // before asking for the one intentional change between the two photos.
 const extra=s.wires.find(w=>!baseline.includes(w))
 const pair=extra||wanted.find(w=>!s.wires.includes(w))||s.wires.find(w=>!wanted.includes(w))
 if(!pair)return
 if(mode!=='wire')return aim('wire','mode','wire')
 const gap=pair==='bd'&&matches(s,baseline)
 if(first){
  if(!pair.includes(first))return aim('cancel','dock',first,tag(first))
  const next=pair.replace(first,'')
  return aim(gap?'detachNext':'finishWire','dock',next,tag(next))
 }
 return aim(gap?'detach':extra?'remove':'add','dock',pair[0],tag(pair[0]),tag(pair[1]))
}
function probeStep(s,{mode,first,second}){
 const count=s.study.probes.length
 if(count===3)return aim('testB','compare')
 if(mode!=='meter')return aim('probe','mode','meter')
 const [x,y]=probes[count]
 if(first===y&&second===x)return aim(count===2?'flip':'reverse','flip')
 if(!first||second)return aim('red','dock',x,tag(x),tag(y))
 if(first!==x)return aim('cancel','dock',first,tag(first))
 return aim('black','dock',y,tag(x),tag(y))
}
export function direction(step,current,g,p,h,volts,tools){
 const station=[0,3,3,2,3,3][step]
 if(current!==station){
  const key=['toGlow',current===0?'nextP':'toP','toP','toPaths','toReport','finished'][step]
  return {key,station}
 }
 if(step===0){
  if(!g.returnWire)return g.closed&&glowPair(g)&&g.guess>=0&&!volts?aim('gapLens','volts'):aim('replug','lead')
  if(!g.closed)return aim('start','toggle')
  if(!volts)return aim('lens','volts')
  return g.guess<0?{key:'guess',selector:'.lh-forecast .seg'}:aim('unplug','lead')
 }
 if(step===1||step===2){
  const first=!p.study||!matches(p.shots[0],baseline)
  const change=wireChange(p,first?baseline:disconnected,tools)
  if(!written(p.guess))return first&&change?change:aim('predict','compare')
  if(change)return change
  if(step===2)return probeStep(p,tools)
  if(first)return aim(p.shots.length?'retake1':'photo1','capture')
  return aim(p.shots[1]?'retake2':'photo2','capture')
 }
 if(step===3){
  if(!volts)return aim('pathLens','volts')
  if(!seriesOut(h))return h.parallel?aim('series','layout',0):aim('take','take')
  if(!h.removed)return aim(h.parallel?'takeAgain':'take','take')
  if(!h.parallel)return aim('parallel','layout',1)
  return aim('trace','tracing')
 }
 if(step===4)return explanationReady(p)?{key:'saveNow',save:true}:aim(written(p.reflection)?'checkNote':'explain','compare')
 return {key:'finished',review:true}
}

export function lighthouse(c,opts){
 const {l,b,e,art,icon,idx,assigned,lookup,dirty,area,render,switchTo,asset}=c
 const available=!assigned&&!new URLSearchParams(location.search).has('prepare')
 let active=available&&idx()===0,now,instruction=''
 const enabled=()=>active&&[0,2,3].includes(idx())
 const retry=()=>document.documentElement.hasAttribute('data-dd365-review')
  ?(process.env.NEXT_PUBLIC_BASE_PATH||'')+'/'+(c.en()?'en':'index')+'.html#Glow':'#Glow'
 const stages=['switch','shots','meter','paths','report']
 function bar(tools){
  now=null
  if(!available)return ''
  if(!enabled())return `<div class="lh-mini">${icon('flag')}<strong>${l('name')}</strong>${b('lh-start',l('resume'),'small light')}</div>`
  const g=lookup('Glow'),p=lookup('P'),h=lookup('Paths')
  const step=missionStep(g,p,h,dirty()),finished=step===5
  now=direction(step,idx(),g,p,h,opts.volts,tools)
  const route=now.station!==undefined
  const name=route?l('r'+now.station):l(now.save?'save':now.review?'review':'find')
  const action=route?'lh-route':now.save?'$save':now.review?'compare':'lh-locate'
  const command=route?'arrow':now.save?'save':now.review?'book':'focus'
  const message=l(now.key).replace('{x}',now.x).replace('{y}',now.y)
  const result=now.key==='nextP'&&g.closed&&!g.returnWire&&g.guess>=0?l(g.guess===0?'agree':'differ'):''
  instruction=result+message
  const tag=step===2?p.study.probes.length+' / 3':step===1&&p.study?'1 / 2':''
  return `<section id="lh-story" aria-labelledby="lh-name">
   <div class="lh-brief"><img src="${e(asset('lighthouse.svg'))}" class="lh-picture" alt="" width="186" height="108">
    <div class="lh-copy"><div class="lh-head"><strong id="lh-name">${l('name')}</strong><span id="lh-time">${l('time')}</span></div>
    <p id="lh-question">${l('question')}</p></div>
    <ol id="lh-progress" aria-label="${l('stages')}">${stages.map((k,i)=>`<li ${i<step?'class="lh-checked"':i===step?'aria-current="step"':''}><i>${i<step?'✓':i+1}</i>${l(k)}</li>`).join('')}</ol>
   </div>
   </section><section id="lh-guide" aria-labelledby="lh-label" data-complete="${finished}">
    <div class="lh-line"><div class="lh-text" role="status" aria-atomic="true">
     <div class="lh-step"><span id="lh-counter">${finished?'✓':step+1+' / 5'}</span><strong id="lh-label">${l(finished?'finish':stages[step])}</strong><span id="lh-tag">${tag}</span></div>
     <p id="lh-action">${result}${message}</p>
    </div>
    <div class="lh-tools">
     ${b(action,art(command,name),'',route?now.station:'','id="lh-find"')}
     ${finished?`<a class="lh-return" href="${e(retry())}" target="_blank" rel="noopener noreferrer" aria-label="${l('replay')}" title="${l('replay')}">${art('undo',l('again'))}</a>`:
     `<details id="lh-tip"><summary>${art('info',l('tip'))}</summary>
     <div class="lh-tip-body"><p>${l('hint'+step)}</p><small id="lh-safe">${l('safety')}</small>
      <div class="row">${b('lh-explore',l('explore'),'flat')}</div>
     </div></details>`}</div>
   </div></section>`
 }
 function mark(){if(now?.selector)area.querySelector(now.selector)?.classList.add('lh-aim')}
 function dismissHint(restoreFocus=false){
  const help=area.querySelector('#lh-tip[open]')
  if(!help)return false
  help.open=false
  if(restoreFocus)help.querySelector('summary').focus({preventScroll:true})
  return true
 }
 function act(op,v){
  if(op==='lh-locate'&&now?.selector){
   dismissHint()
   const target=area.querySelector(now.selector)
   if(!target)return
   const focus=target.matches('button')?target:target.querySelector('button')
   focus?.focus({preventScroll:true})
   target.scrollIntoView({block:'center',inline:'nearest'})
   target.classList.remove('lh-spot')
   requestAnimationFrame(()=>target.classList.add('lh-spot'))
  }else if(op==='lh-route'||op==='lh-start'){
   active=true
   const next=op==='lh-route'?+v:[0,3,3,2,3,3][missionStep(lookup('Glow'),lookup('P'),lookup('Paths'),dirty())]
   if(idx()===next)render()
   else switchTo(next)
   area.querySelector('#lh-guide')?.scrollIntoView({block:'nearest'})
  }else if(op==='lh-explore'){active=false;render()}
 }
 return {bar,mark,act,enabled,dismissHint,instruction:()=>instruction,enter(type){if(available&&type==='open'&&lookup('P').study)active=true}}
}
