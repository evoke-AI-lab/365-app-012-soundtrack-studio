import {checkSwitch,initial} from './electrics.mjs'
import {tag} from './bench.mjs'

// Advice follows the actual circuit. The learner can rewire any open bench.
const pair=(u,v)=>tag(u)+' ↔ '+tag(v)
export function coaching(s,z,i,{t,b},hints){
 const amps=x=>(x*1000).toFixed(1)+' mA'
 const [a,d]=z.lamps
 const start=initial(i)
 const builtIn=s.wires.length===start.wires.length&&s.wires.every(w=>start.wires.includes(w))
 const on=lamp=>lamp.power>1e-7
 const fmt=lamps=>!lamps?t('短路','Short'):lamps.map((lit,k)=>'AB'[k]+' '+(lit?t('亮','lit'):t('滅','off'))).join(' · ')
 const note=text=>`<p class="lab-learn" role="status">${text}</p>`
 if(z.short)return note(t('短路，模擬已停止。請按導線移除，或使用復原。','Short circuit. The model has stopped. Remove a wire or undo.'))
 if(i===3){
  const result=checkSwitch(s)
  const route=[['p','a'],['b','c'],['d','v'],['u','n']]
  const missing=route.find(([u,v])=>!s.wires.includes([u,v].sort().join('')))
  const example=initial(1)
  const extra=s.wires.some(w=>!example.wires.includes(w))
  const help=()=>{
   if(s.loose.includes(true))return t('有燈泡被取下。先裝回兩盞燈。','Refit both lamps before testing.')
   if(result.closed===null)return t('按這個接法，閉合開關會令電源短路。檢查有沒有導線繞過兩盞燈。','Closing the switch would short the supply. Check for a path that bypasses both lamps.')
   if(result.open?.some(Boolean))return t('打開開關仍有燈亮。哪一條通路沒有經過開關？','A lamp still lights with the switch open. Which path misses the switch?')
   if(extra)return t('找一條由正極經燈泡和開關回到負極的路。只在圓形接點接線，導線交叉處並不相連。','Trace a route from + through the lamps and switch to −. Only round terminals connect. Crossings do not.')
   return missing?t('串聯示例的下一條導線','Next wire for a series example')+'　'+pair(...missing):''
  }
  return `<div class="lab-check" role="status"><div class="row"><strong>${result.ok?t('✓ 一個開關控制兩燈','✓ One switch controls both'):t('預覽兩種開關狀態','Test both switch positions')}</strong>
   ${result.ok?'':b('hint',hints?t('收起提示','Hide hint'):t('給我提示','Hint'),'flat push','',`aria-pressed="${hints}"`)}</div>
   <div class="lab-pair">${[true,false].map(closed=>`<div class="${closed===s.closed?'current':''}"><b>${closed?t('閉合','Closed'):t('斷開','Open')}</b><span>${fmt(closed?result.closed:result.open)}</span></div>`).join('')}</div>
   ${result.ok?note(t('試試切換開關，分別拍下兩種狀態作證據。','Toggle the switch and capture both states as evidence.')):hints?note(help()):''}</div>`
 }
 if(i===2&&!s.fixed){
  if(!s.log.length)return note(t('只有一個元件內部斷開。先量度 A1 和 A2，再比較 B1 和 B2。','One part is broken inside. Probe A1 and A2, then compare B1 and B2.'))
  return note(t('電流為零時，完好的燈泡兩端電壓為零。哪一個元件兩端的電壓等於電池電壓？','With zero current, an intact lamp has 0 V across it. Which part has the full battery voltage across it?'))
 }
 if(!builtIn)return note(t('接線已改動。沿導線找出完整通路，再用兩支探針比較電壓。','The wiring changed. Trace the new paths and compare voltages with the probes.'))
 if(!s.closed)return note(t('開關斷開，電流為零。量度 S1 和 S2，看看開關兩端還有多少電壓。','The switch is open and current is zero. Measure S1 and S2 to find the voltage across it.'))
 if(i===0){
  if(!on(a)&&!on(d))return note(t('兩條支路都斷開了。只裝回 B，看看總電流。','Both branches are open. Refit only B and check the total current.'))
  if(!on(a)||!on(d)){
   const name=on(d)?'B':'A'
   return note(t('只剩 '+name+' 的支路接通。它兩端仍有 '+s.volts+' V，總電流就是這條支路的電流。','Only '+name+' has a complete branch. It still has '+s.volts+' V across it. Its current is the supply current.'))
  }
  return note(t('兩條支路各有 '+s.volts+' V。兩股電流匯合後約為 '+amps(z.amps)+'。試取下 A。','Each branch has '+s.volts+' V across it. Together they carry about '+amps(z.amps)+'. Try removing A.'))
 }
 if(s.loose.some(Boolean))return note(t('只有一條路。任何一盞燈離開燈座，整條路的電流就變為零。','One path only. Remove either lamp and the current is zero everywhere.'))
 if(a.R===d.R)return note(t('同一條路，兩燈電流相同。試只改變 B 的電阻，看看電流和亮度。','One path, equal currents. Change only B’s resistance. Compare the currents and brightness.'))
 const brighter=a.power>d.power?'A':'B'
 return note(t('兩燈電流同為 '+amps(z.amps)+'。'+brighter+' 的電阻較大，兩端電壓較高，功率也較大。','Both carry '+amps(z.amps)+'. Lamp '+brighter+' has higher resistance, a larger voltage drop and more power.'))
}
