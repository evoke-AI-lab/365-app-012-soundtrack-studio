import {operatingPoint} from './operating-point.mjs'

// DC network shared by all seven stations and the movable lab. V(a)−V(b)
// is fixed along each wire, closed switch or ideal voltage source. The
// unknowns are offsets of these ideal components, not individual terminals.
export function network(ids,links,source,branches,ambiguous=0){
 const cells=Array.isArray(source)?source:source?[source]:[]
 const ideal=[...links.map(([a,b])=>[a,b,0]),...cells.map(s=>[s.positive,s.negative,s.volts])]
 const graph=new Map(ids.map(x=>[x,[]]))
 ideal.forEach(([a,b,d],i)=>{
  graph.get(a).push({to:b,drop:d,i})
  graph.get(b).push({to:a,drop:-d,i})
 })
 const group=new Map(),bias=new Map(),roots=[]
 let fault=null
 for(const start of ids){
  if(group.has(start))continue
  group.set(start,start);bias.set(start,0);roots.push(start)
  const queue=[start]
  for(const a of queue)for(const {to,drop} of graph.get(a)){
   const v=bias.get(a)-drop
   if(!group.has(to)){
    group.set(to,start);bias.set(to,v);queue.push(to)
   }else if(Math.abs(bias.get(to)-v)>1e-9)fault='conflict'
  }
 }
 function reachable(start,skip,wiresOnly=false){
  const side=new Set([start])
  for(const a of side)for(const {to,drop,i} of graph.get(a)){
   if(i!==skip&&(!wiresOnly||!drop))side.add(to)
  }
  return side
 }
 if(fault&&cells.some(c=>reachable(c.positive,-1,true).has(c.negative)))fault='short'
 const lamps=branches.map(item=>({...item,l:group.get(item.w[0]),r:group.get(item.w[1])}))
 const edges=lamps.filter(y=>!y.open&&y.l!==y.r)
 const solution=fault?null:operatingPoint(roots,edges,bias)
 if(!solution&&!fault)fault='unresolved'
 const V=x=>solution.offset.get(group.get(x))+bias.get(x)
 const difference=(a,b)=>fault||!group.has(a)||!group.has(b)||!solution.known(group.get(a),group.get(b))?null:V(a)-V(b)
 // Keep the historical eight-place precision of the fixed-station records.
 const volts=(a,b)=>{
  const v=difference(a,b)
  return v===null?null:+v.toFixed(8)||0
 }
 const currents=new Map(ids.map(x=>[x,0]))
 for(const h of lamps){
  const [a,b]=h.w,dv=difference(a,b)
  const signed=h.open||dv===null||Math.abs(dv)<1e-12?0:h.vf?(dv>h.vf+1e-11?(dv-h.vf)/h.R:0):dv/h.R
  h.voltage=volts(a,b);h.signed=signed
  h.amps=Math.abs(signed);h.power=h.vf?signed*(dv??0)||0:signed*signed*h.R
  currents.set(a,currents.get(a)+signed);currents.set(b,currents.get(b)-signed)
 }
 // An ideal edge current follows from KCL across its cut. If removing it
 // leaves an alternative ideal path, a circulating current can be added
 // without changing any voltages. This applies to batteries as well as wires.
 const flow=ideal.map(([a,b],i)=>{
  if(fault)return ambiguous
  const side=reachable(a,i)
  if(side.has(b))return ambiguous
  const value=-[...side].reduce((sum,x)=>sum+currents.get(x),0)
  return Math.abs(value)<1e-12?0:value
 })
 const supplyCurrents=flow.splice(links.length)
 const amps=cells.length>1?null:Math.abs(supplyCurrents[0]??0)
 return {amps,lamps,flow,supplyCurrents,short:!!fault,fault,volts}
}
