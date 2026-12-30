import {initial as experiment,valid as verify,solve} from './electrics.mjs'
import {exact,integer} from './work.mjs'
export const materials=[['金屬萬字夾','Metal clip'],['橡膠擦膠','Rubber eraser'],['鋁箔','Foil'],['塑膠尺','Plastic ruler']]
export const initial=i=>i>=3?experiment(i-3):({closed:i===2,returnWire:true,pick:0,guess:-1,parallel:false,removed:false,history:[],why:'',done:false})
export function observe(s,i){
 const z=experiment(i===2&&s.parallel?0:1)
 if(i!==2)z.wires=['ap','bv','nu']
 if(!s.returnWire)z.wires=z.wires.filter(k=>k!=='nu')
 z.closed=i===1?s.closed&&s.pick%2===0:s.closed
 z.loose=[s.removed,false]
 const r=solve(z)
 return {...r,model:z}
}
// Values are across contacts, including an empty socket. Two gaps
// can leave an isolated wire whose potential the ideal model cannot set.
export function spans(s,i){
 const {volts}=observe(s,i)
 return (i===2?['ab','cd']:i===1?['ab','vu']:['ab','vu','un']).map(([x,y])=>volts(x,y))
}
export function trial(s,i){
 const q={...s,closed:i===1?true:s.closed}
 const row=[q.pick,q.guess,observe(q,i).amps>0,q.closed,q.returnWire,q.removed,q.parallel]
 return {...q,history:[...s.history,row].slice(-32)}
}
export function valid(s,i=0){
 if(i>=3)return verify(s,i-3)
 if(!exact(s,Object.keys(initial(i)))||!['closed','returnWire','parallel','removed','done'].every(k=>typeof s[k]==='boolean'))return false
 if(i!==2&&(s.parallel||s.removed)||i!==0&&!s.returnWire||i===2&&!s.closed)return false
 if(!integer(s.pick,0,i===1?3:0)||!integer(s.guess,-1,1)||typeof s.why!=='string'||s.why.length>420||!Array.isArray(s.history)||s.history.length>32)return false
 if(i===1&&s.closed&&s.guess<0)return false
 return s.history.every(r=>{
  if(!Array.isArray(r)||r.length!==7||!integer(r[0],0,i===1?3:0)||!integer(r[1],-1,1)||!r.slice(2).every(v=>typeof v==='boolean'))return false
  const [pick,guess,on,closed,lead,removed,parallel]=r
  if(i===0)return !removed&&!parallel&&on===(closed&&lead)
  if(i===1)return guess>=0&&closed&&lead&&!removed&&!parallel&&on===(pick%2===0)
  return closed&&lead&&on===(!removed||parallel)
 })
}
