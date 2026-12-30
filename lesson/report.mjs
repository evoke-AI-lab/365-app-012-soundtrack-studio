import {solve} from './electrics.mjs'
import {observe} from './profile.mjs'
import {tag} from './bench.mjs'
import {parallelOut,questionPassed,seriesOut} from './lighthouse.mjs'

// The printed report and the interactive book share the very same observations.
export const walked=paths=>paths.done&&seriesOut(paths)&&parallelOut(paths)
export function recordCard(c,s,printing,voltage,amps){
 const {l,b,on,e,lookup}=c
 const note=s.study
 if(!note)return ''
 const paths=lookup('Paths'),tested=note.probes.length===3
 const accepted=questionPassed(s)
 const initial=note.prediction!==s.guess?`<p><b>${l('original')}</b>　${e(note.prediction)}</p>`:''
 const rows=note.probes.map(([x,y,v])=>`<li>${tag(x)} − ${tag(y)}<strong>${voltage(v)}</strong></li>`).join('')
 if(!rows)return initial
 const readings=`<div class="lh-readings"><b>${l('probes')}</b><ol>${rows}</ol></div>`
 if(!tested)return initial+readings
 const labels=['less','same','more'].map(l)
 const actual=s.shots.map(shot=>amps(solve(shot).lamps[1].amps)).join(' → ')
 const compare=printing?`<p>${l('compare')}　${labels[note.choice]??'—'}</p>`:
 `<div class="lh-check" tabindex="-1" id="lh-check"><h3>${l('compare')}</h3>
   <p>B　${actual}</p><div class="row" role="group" aria-label="${l('compare')}">
    ${labels.map((label,i)=>b('lh-answer',label,'stretch',i,on(i===note.choice))).join('')}
   </div><p role="status">${note.choice<0?'':l(note.choice===1?'correct':'retry')}</p>
  </div>`
 if(!accepted||!walked(paths))return initial+readings+compare
 const sample=(name,z)=>`<tr><th scope="row">${l(name)}</th><td>${voltage(z.volts('a','b'))}</td><td>${amps(z.lamps[1].amps)}</td></tr>`
 const empty=parallel=>observe({...paths,removed:true,parallel},2)
 return initial+readings+compare+`<div class="lh-comparison"><h3>${l('model')}</h3>
   <table><thead><tr><th></th><th>${l('across')}</th><th>${l('through')}</th></tr></thead>
   <tbody>${sample('missingWire',solve(s.shots[1]))}${sample('emptySeries',empty(false))}${sample('emptyParallel',empty(true))}</tbody></table>
   <p>${l('walked')}</p></div>`
}
