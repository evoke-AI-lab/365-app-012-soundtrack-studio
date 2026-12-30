// The touch targets are components, not samples of the current. A broken route never animates.
import {materials,observe} from './profile.mjs'

export function diagram(s,i,t){
 const multi=i===2&&s.parallel, y=426
 const nodes={},arcs={},paths=[]
 const add=(id,x,y,title,blocked=false)=>nodes[id]={id,x,y,title,blocked}
 const wire=(a,b,d)=>arcs[a+b]=d
 const p=i===0?184:305,n=i===0?367:515
 add('P',p,y,t('正極','Positive terminal'))
 if(i===2){
  const a=multi?410:254,b=multi?410:566,ay=multi?107:190,by=multi?276:190
  add('A',a,ay,s.removed?t('A 已取下','A removed'):t('燈泡 A','Lamp A'),s.removed)
  add('B',b,by,t('燈泡 B','Lamp B'))
  wire('P','A',`M${p} ${y}H91V${ay}H${a}`)
  wire('B','N',`M${b} ${by}H729V${y}H${n}`)
  if(multi){
   wire('P','B',`M${p} ${y}H91V${by}H${b}`)
   wire('A','N',`M${a} ${ay}H729V${y}H${n}`)
   paths.push('PAN','PBN')
  }else{
   wire('A','B',`M${a} ${ay}H${b}`);paths.push('PABN')
  }
 }else{
  add('A',402,100,t('燈泡 A','Lamp A'))
  wire('P','A',`M${p} ${y}H91V100H402`)
  if(i===0){
   add('S',729,246,s.closed?t('開關閉合','Closed switch'):t('開關斷開','Open switch'),!s.closed)
   add('R',551,y,s.returnWire?t('回線接好','Connected lead'):t('回線已拔去','Unplugged lead'),!s.returnWire)
   wire('A','S','M402 100H729V246')
   wire('S','R',`M729 246V${y}H551`);wire('R','N',`M551 ${y}H${n}`);paths.push('PASRN')
  }else{
   add('M',729,246,s.closed?t(...materials[s.pick]):t('沒有物件','Empty gap'),!s.closed||s.pick%2===1)
   wire('A','M','M402 100H729V246')
   wire('M','N',`M729 246V${y}H${n}`);paths.push('PAMN')
  }
 }
 add('N',n,y,t('負極','Negative terminal'))
 const blocked=path=>[...path].find(v=>nodes[v].blocked)
 const complete=paths.filter(path=>!blocked(path))
 return {nodes,paths,arcs,complete,blocked,multi,p,n,y}
}
export function traceNext(g,state,id){
 const {prefix,found}=state,last=prefix.at(-1)
 if(id==='P')return {prefix:'P',found,feedback:'start'}
 if(id===last)return state
 const next=prefix+id,candidates=g.paths.filter(path=>path.startsWith(next))
 if(!candidates.length||g.blocked(prefix))return {...state,feedback:'jump'}
 if(g.nodes[id].blocked)return {prefix:next,found,feedback:'break'}
 if(id!=='N')return {prefix:next,found,feedback:'continue'}
 return {prefix:next,found:[...new Set([...found,next])],feedback:found.includes(next)?'repeat':'loop'}
}
const conductor=(path,color,width,extra='')=>`<path d="${path}" stroke="${color}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${width}" fill="none" ${extra}/>`
function renderGraph(g,t,state=null){
 const print=!state,base=print?'#ffffff':'#102d39',ink=print?'#173044':'#d8edf0',normal=print?'#355268':'#688997',amber='#ffca68',live='#72f0c5'
 const {nodes,arcs,p,n,y}=g
 const lab=(x,y,s,d=27,col=ink)=>`<text x="${x}" y="${y}" fill="${col}" text-anchor="middle" font-weight="730" font-size="${d}">${s}</text>`
 const line=(x1,y1,x2,y2,color=ink,w=7)=>conductor(`M${x1} ${y1}L${x2} ${y2}`,color,w)
 const dot=(x,y,r,stroke,fill=base,w=5)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${stroke}" stroke-width="${w}" fill="${fill}"/>`
 let wires=Object.values(arcs).map(d=>conductor(d,normal,8)).join('')
 const flow=(path,col,pattern='')=>[...path].slice(1).map((v,k)=>conductor(arcs[path[k]+v],col,10,pattern)).join('')
 if(!print){
  if(state.feedback!=='loop'&&state.feedback!=='repeat')wires+=flow(state.prefix,amber,'stroke-dasharray="10 18"')
  for(const path of state.found)wires+=flow(path,live)
 }
 if(g.multi)wires+=dot(91,276,9,ink,ink)+dot(729,276,9,ink,ink)
 // A long plate is the positive side. Supply is only connected through its terminals.
 const mid=(p+n)/2
 let symbols=line(p,y,mid-11,y,normal)+line(mid+11,y,n,y,normal)+line(mid-11,y-39,mid-11,y+39)+line(mid+11,y-19,mid+11,y+19)+lab(mid,507,'3 V',27)
 for(const v of Object.values(nodes)){
  const {id,x,y,blocked}=v
  const selected=state?.prefix.includes(id),connected=state?.found.some(k=>k.includes(id))
  const tone=connected?live:selected?(blocked?'#ff9785':amber):ink
  let mark=''
  if(id==='P'||id==='N'){
   mark=dot(0,0,31,tone,base,6)+lab(0,13,id==='P'?'+':'−',42,tone)
  }else if(id==='A'||id==='B'){
   mark=dot(0,0,43,tone,base,6)
   if(!blocked)mark+=line(-29,-29,29,29,tone)+line(29,-29,-29,29,tone)
   else mark=`<circle r="44" fill="${base}" stroke="${tone}" stroke-opacity=".65" stroke-width="3" stroke-dasharray="4 11"/>`+line(-48,0,-26,0,tone)+line(48,0,26,0,tone)+dot(-26,0,6,tone,tone)+dot(26,0,6,tone,tone)
   mark+=lab(0,-62,id,33,tone)
  }else{
   const vertical=id==='S'||id==='M'
   mark=`<g transform="rotate(${vertical?90:0})"><rect x="-55" y="-48" width="110" height="96" rx="16" stroke="${normal}" stroke-width="3" fill="${base}"/>${line(-55,0,-39,0,tone)+line(39,0,55,0,tone)+dot(-36,0,6,tone,tone)+dot(36,0,6,tone,tone)}
    ${id==='M'?`<rect x="-32" y="-21" width="64" height="42" rx="4" fill="none" stroke="${tone}" stroke-width="4" ${blocked?'stroke-dasharray="8 6"':''}/>`:''}
    ${id==='S'?line(-36,0,blocked?18:36,blocked?34:0,tone):!blocked?line(-36,0,36,0,tone):''}</g>`
   mark+=vertical?`<text x="-79" y="10" fill="${tone}" text-anchor="end" font-weight="700" font-size="30">${id==='S'?t('開關','Switch'):v.title}</text>`:lab(0,-70,t('回線','Lead'),30,tone)
  }
  if(!print&&selected&&state.prefix.at(-1)===id)mark+=`<circle cx="0" cy="0" r="67" fill="none" stroke-width="4" stroke="${tone}" stroke-dasharray="7 9"/>`
  symbols+=`<g transform="translate(${x} ${y})">${mark}</g>`
 }
 return `<svg class="mg-schema" viewBox="0 0 820 530" role="img" aria-label="${Object.values(nodes).map(n=>n.title).join(' · ')}" xmlns="http://www.w3.org/2000/svg"><rect width="820" height="530" fill="${base}" rx="24"/>${wires}${symbols}</svg>`
}
export function traceDesk(c){
 const {t,b,show,dialog,idx,get}=c
 let state,g,target,hint
 const reset=()=>({prefix:'P',found:[],feedback:'start'})
 function prompt(){
  const id=state.prefix.at(-1)
  if(state.feedback==='jump')return t('沒有直接相連。沿着上一個圓圈的導線試試。','No direct link. Follow the wire from the last circle.')
  if(state.feedback==='break'){
   const cause={A:t('燈泡 A 已被取走。','Lamp A is missing.'),S:t('開關沒有閉合。','The switch is open.'),R:t('回線沒有接好。','The return lead is out.'),M:t('兩個接點之間沒有導通。','The gap does not conduct.')}[id]
   return cause+(g.complete.length?t(' 這一支路不通。從正極再找另一條路。',' This branch is open. Start at + to find another.'):t(' 沒有完整通路，整個電路都沒有電流。',' No closed path. There is no current anywhere in the circuit.'))
  }
  if(state.feedback==='loop'||state.feedback==='repeat'){
   const z=observe(get(),idx())
   return (state.found.length<g.complete.length?t('找到一條！按正極再找另一支路。','One loop! Press + to find another.'):g.multi&&z.lamps[0].amps===0?t('經 B 仍然可以回到負極。A 的斷口不會切斷 B。','B still connects to the negative terminal even with A out.'):g.multi?t('兩條支路都接通。兩邊的電流相加，等於總電流。','Both paths work. Their currents add up to the total.'):t('找到了完整通路，電路各處都有電流。','The loop is complete. The whole circuit carries current.'))+t(' 總電流約 ',' Total ≈ ')+Math.round(1000*z.amps)+' mA'+t('。','.')
  }
  return state.prefix==='P'?t('由正極（＋）開始，依次按沿途的元件，嘗試回到負極（−）。','Start at +. Tap the parts in order, trying to reach −.'):t('已找到「'+g.nodes[id].title+'」。再沿導線找下一個接點。','At '+g.nodes[id].title+'. Follow the wire to the next contact.')
 }
 function update(){
  target.querySelector('.mg-plot').innerHTML=renderGraph(g,t,state)
  target.setAttribute('data-state',state.feedback)
  hint.textContent=prompt()
  for(const el of target.querySelectorAll('button'))el.setAttribute('aria-pressed',String(state.prefix.includes(el.dataset.v)))
 }
 function touch(id){
  if(!target?.isConnected)return
  if(state.feedback==='break'||state.prefix.endsWith('N')){
   if(id==='P'||id===state.prefix.at(-1))state=traceNext(g,state,id)
   else state=traceNext(g,{...reset(),found:state.found},id)
  }else state=traceNext(g,state,id)
  update()
  if(state.feedback==='loop')c.routeEvidence?.(state.prefix)
 }
 function open(){
  g=diagram(get(),idx(),t);state=reset()
  show(t('找出完整通路','Trace the circuit'),`<div class="mg-walk">
    <div class="mg-focus" role="status"></div>
    <div class="mg-hitboard"><div class="mg-plot"></div>${Object.values(g.nodes).map(n=>`<button type="button" class="mg-hit" data-a="node" data-v="${n.id}" style="left:${100*n.x/820}%;top:${100*n.y/530}%" aria-label="${n.title}"></button>`).join('')}</div>
    <p class="tip">${t('黃色虛線只表示你描過的路段。綠色實線表示找到的完整通路。按正極可再試。','Yellow dashes mark your tracing only. Solid green marks a completed path. Tap + to try another.')}</p>
    <div class="row">${b('tracing',t('再來一次','Reset'))}${b('guide-lab',t('原理','Model'),'flat')}${b('$close',t('返回展台','Back to bench'),'primary push')}</div></div>`,{wide:true,done:()=>{target=null;hint=null}})
  target=dialog.querySelector('.mg-hitboard');hint=dialog.querySelector('.mg-focus')
  update()
  // Direct touch, mouse and keyboard all follow the same edges.
  let down=null,previous='',drag=false
  target.addEventListener('click',e=>{if(drag&&e.detail){e.preventDefault();e.stopPropagation()}drag=false},true)
  target.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return
   down=e.pointerId;previous=e.target.dataset.v||'';drag=false
   if(previous==='P')touch('P')
  })
  target.addEventListener('pointermove',e=>{
   if(down!==e.pointerId)return
   const v=document.elementFromPoint(e.clientX,e.clientY)?.closest('.mg-hit')?.dataset.v
   if(v&&v!==previous){if(!drag&&previous&&previous!=='P')touch(previous);drag=true;previous=v;touch(v)}
  })
  for(const type of ['pointerup','pointercancel','lostpointercapture'])target.addEventListener(type,()=>{down=null})
  target.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')down=null})
 }
 return {open,touch}
}
export function observations(s,i,t,describe){
 const rows=s.history
 if(!rows.length)return ''
 const last=rows.length-1,z=rows[last]
 const tests=(r)=>i===2?r[6]!==z[6]&&r[5]===z[5]:i===1?r[2]!==z[2]:r[2]!==z[2]&&r[3]===z[3]
 let previous=rows.findLastIndex(tests)
 if(previous<0)previous=rows.findLastIndex((v,k)=>k!==last&&describe(v,i)!==describe(z,i))
 const diagrams=[previous,last].filter(n=>n>=0).map(k=>{
   const [pick,guess,on,closed,returnWire,removed,parallel]=rows[k]
   const d=diagram({...s,pick,guess,closed,returnWire,removed,parallel},i,t)
   return `<figure>${renderGraph(d,t)}<figcaption>${'#'+(k+1)+'　'+describe(rows[k],i)}</figcaption></figure>`
 }).join('')
 return `<div class="keep mg-evidence"><h3>${t('用筆描出完整通路，圈出斷口。','Trace complete paths and circle any break.')}</h3><div>${diagrams}</div></div>`
}
export const sheetStyle=`#paper .mg-evidence{margin:22px 0}#paper .mg-evidence>div{display:flex;gap:18px}#paper .mg-evidence figure{margin:0;flex:1;max-width:49%;border:1px solid #b5c3ca;padding:8px 10px;border-radius:12px}#paper .mg-evidence figcaption{font-size:10pt;font-weight:600;text-align:center}#paper .mg-schema{display:block;width:100%}#paper .mg-table th{text-align:left}#paper .mg-table thead{display:table-header-group}#paper .mg-table tr{break-inside:avoid}`
