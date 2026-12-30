import {above,conditions,sensors,getPart} from './free-model.mjs'

const label={dark:'contactDark',bright:'contactBright',hot:'contactHot',cold:'contactCold'}
const pct=(v,lo,hi)=>(v-lo)/(hi-lo)*100
export const threshold=p=>(above(p)?'≥':'≤')+p.value+sensors[p.id[0]].unit
const controlFor=key=>sensors[key==='light'?'P':key==='temp'?'T':key[0]]
const valueOf=(d,key)=>key==='light'||key==='temp'?conditions(d)[key]:getPart(d,key).value
export function tune(d,key,move,value){
 const sensor=controlFor(key)
 if(!sensor)return
 const next=Math.min(sensor.max,Math.max(sensor.min,move?valueOf(d,key)+move:value))
 if(!Number.isInteger(next))return
 if(key==='light'||key==='temp')d.env={...conditions(d),[key]:next}
 else getPart(d,key).value=next
 return true
}
export function controls(c){
 const {b,f,on,off}=c
 function adjust(d,key,title){
  const sensor=controlFor(key)
  const {min,max,unit}=sensor,value=valueOf(d,key),id='fc-'+key
  const amount=value+unit
  const trim=delta=>b('field-nudge',delta<0?'−':'+','fc-trim',key+'/'+delta,
   `aria-label="${title} · ${f(delta<0?'lowerOne':'higherOne')}"${off(delta<0?value===min:value===max)}`)
  return `<div class="fc-adjust" data-scale="${key}">
   <label for="${id}"><span>${title}</span><output for="${id}">${amount}</output></label>
   <div class="fc-slide">${trim(-1)}<input id="${id}" data-variable="${key}" type="range" min="${min}" max="${max}" value="${value}" step="1" aria-label="${title}" aria-valuetext="${amount}" style="--pct:${pct(value,min,max)}%">${trim(1)}</div>
  </div>`
 }
 function environment(d){
  return `<div class="fc-environment" role="group" aria-label="${f('environment')}">${adjust(d,'light',f('dayLevel'))}${adjust(d,'temp',f('temperature'))}</div>`
 }
 function settings(d,p){
  return `<div class="fc-contact"><div class="fb-range">${sensors[p.id[0]].modes.map(mode=>b('field-mode',f(label[mode]),'',mode,on(p.mode===mode))).join('')}</div>
   ${adjust(d,p.id,f('threshold'))}<p>${f('contactNote')}</p></div>`
 }
 function update(el){
  const row=el.closest('.fc-adjust'),value=el.valueAsNumber
  const {min,max,unit}=controlFor(el.dataset.variable)
  const amount=value+unit
  row.querySelector('output').textContent=amount
  el.style.setProperty('--pct',pct(value,min,max)+'%')
  el.setAttribute('aria-valuetext',amount)
  const buttons=row.querySelectorAll('button')
  buttons[0].disabled=value===min
  buttons[1].disabled=value===max
 }
 return {settings,environment,update}
}
