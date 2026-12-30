import {network} from './network.mjs'
import {validField} from './field.mjs'
import {validDesign} from './free-model.mjs'
import {validStudy} from './lighthouse.mjs'
import {exact,integer} from './work.mjs'
export const ids=['p','n','a','b','c','d','u','v']
export const initial=i=>({wires:(i===0?['ap','ac','bd','dv','nu']:i===3?[]:['ap','bc','dv','nu']),volts:3,ohms:[18,18],closed:true,loose:[false,false],
 fault:i===2?1:-1,fixed:false,tried:[],log:[],guess:'',reflection:'',shots:[]})
const wire=x=>typeof x==='string'&&x.length===2&&ids.includes(x[0])&&ids.includes(x[1])&&x[0]<x[1]
const shape=s=>exact(s,['wires','volts','ohms','closed','loose','fault','fixed'])&&Array.isArray(s.wires)&&s.wires.length<=20&&s.wires.every(wire)&&new Set(s.wires).size===s.wires.length&&[1.5,3,4.5].includes(s.volts)&&Array.isArray(s.ohms)&&s.ohms.length===2&&s.ohms.every(v=>[9,18,36].includes(v))&&typeof s.closed==='boolean'&&Array.isArray(s.loose)&&s.loose.length===2&&s.loose.every(b=>typeof b==='boolean')&&integer(s.fault,-1,2)&&typeof s.fixed==='boolean'
export const snap=({wires,volts,ohms,closed,loose,fault,fixed})=>({wires:[...wires],volts,ohms:[...ohms],closed,loose:[...loose],fault,fixed})
// Until repair the board is locked. Imported readings must match that
// single fault and an attempted wrong answer cannot disable the true one.
// After repair the learner can rewire, so old readings may legitimately differ.
function lockedFault(s){
 const base=initial(2)
 if(!s.closed||s.loose.some(Boolean)||s.wires.length!==base.wires.length||!base.wires.every(w=>s.wires.includes(w)))return false
 if(s.tried.includes(s.fault)||s.tried.length>new Set(s.tried).size||s.shots.length)return false
 if(!s.log.length)return !s.tried.length
 const z=solve(s)
 return s.log.every(([a,b,v])=>a!==b&&v===z.volts(a,b))
}
export function valid(s,i){
 const fields=Object.keys(initial(0))
 if(s&&Object.hasOwn(s,'study'))fields.push('study')
 if(s&&Object.hasOwn(s,'field')){
  if(i!==3||!s.design||!validField(s.field))return false
  fields.push('field')
 }
 if(s&&Object.hasOwn(s,'design')){
  if(i!==3||!validDesign(s.design))return false
  fields.push('design')
 }
 return !!(exact(s,fields)&&[s.ohms,s.wires,s.loose].every(Array.isArray)&&shape(snap(s))&&typeof s.guess==='string'&&s.guess.length<=240&&typeof s.reflection==='string'&&s.reflection.length<=600&&Array.isArray(s.shots)&&s.shots.length<=2&&s.shots.every(shape)&&
   Array.isArray(s.tried)&&s.tried.length<=3&&s.tried.every(n=>integer(n,0,2))&&Array.isArray(s.log)&&s.log.length<=8&&s.log.every(m=>Array.isArray(m)&&m.length===3&&ids.includes(m[0])&&ids.includes(m[1])&&(m[2]===null||Number.isFinite(m[2])&&Math.abs(m[2])<5))&&
   validStudy(s,i,solve)&&
   (i===undefined||(i===2?s.fault>=0&&(s.fixed||lockedFault(s)):s.fault===-1&&!s.fixed)))
}
export function connect(s,x,y){
 if(!ids.includes(x)||!ids.includes(y)||x===y)return false
 const k=[x,y].sort().join(''),p=s.wires.indexOf(k)
 if(p>=0)s.wires.splice(p,1)
 else if(s.wires.length<20)s.wires.push(k)
 else return false
 return true
}
export function solve(s){
 const bad=s.fixed?-1:s.fault
 const links=s.wires.concat(s.closed&&bad!==2?['uv']:[])
 const lamps=['ab','cd'].map((w,i)=>({w,R:s.ohms[i],open:bad===i||s.loose[i]}))
 return network(ids,links,{positive:'p',negative:'n',volts:s.volts},lamps)
}

// Compare topology as sets. Redrawing the same wire in another order
// cannot count as changing a variable in the investigation.
export function contrastShots(a,b){
 const different=[]
 if(a.volts!==b.volts)different.push('supply')
 if(a.closed!==b.closed)different.push('switch')
 for(const i of [0,1]){
   if(a.ohms[i]!==b.ohms[i])different.push('resistance'+i)
   if(a.loose[i]!==b.loose[i])different.push('connection'+i)
 }
 if((a.fixed?-1:a.fault)!==(b.fixed?-1:b.fault))different.push('repair')
 if([...a.wires].sort().join('/')!==[...b.wires].sort().join('/'))different.push('wiring')
 const x=solve(a),y=solve(b)
 return {different,current:x.short||y.short?null:[x.amps,y.amps],paired:x.lamps.map((lamp,k)=>{
  const other=y.lamps[k]
  if(x.short||y.short||lamp.voltage==null||other.voltage==null)return null
  return {deltaPower:other.power-lamp.power,deltaCurrent:other.amps-lamp.amps}
 })}
}

// Test both switch positions, even if the learner only tried one.
// A short has no valid operating point. Never count it as two dark lamps.
export function checkSwitch(s){
 const lamps=closed=>{
  const z=solve({...s,closed})
  return z.short?null:z.lamps.map(h=>h.power>1e-7)
 }
 const closed=lamps(true),open=lamps(false)
 return {closed,open,ok:!!(closed&&open&&closed.every(Boolean)&&!open.some(Boolean))}
}
