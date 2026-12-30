// Evidence is part of the ordinary circuit notebook. No parallel progress counter.
// The first capture fixes the experimental conditions. The second has one wire less.
import {exact,integer} from './work.mjs'
export const baseline=['ap','ac','bd','dv','nu']
export const disconnected=baseline.filter(w=>w!=='bd')
export const probes=['ab','bd','db']
export const written=value=>typeof value==='string'&&/[\p{L}\p{N}]/u.test(value)

export function matches(s,wires){
 return Boolean(s&&s.volts===3&&s.closed&&s.fault===-1&&!s.fixed&&
   s.ohms.every(n=>n===18)&&!s.loose.some(Boolean)&&
   s.wires.length===wires.length&&wires.every(w=>s.wires.includes(w)))
}
// Explain only an observed result on the matching live board. An empty
// socket and an intact lamp isolated by a wire break do not read alike.
export function readingNote(s,pair){
 if(!matches(s,disconnected))return
 return ({ab:'samePotential',ba:'samePotential',bd:'voltageGap',db:'oppositeSign'})[pair]
}
export const readyPair=s=>matches(s.shots[0],baseline)&&matches(s.shots[1],disconnected)
export const glowPair=s=>{
 const from=s.history.findIndex(row=>row[2]&&row[3]&&row[4])
 return from>=0&&s.history.some((row,i)=>i>from&&row[1]>=0&&!row[2]&&row[3]&&!row[4])
}
export const seriesOut=s=>s.history.some(row=>row[5]&&!row[6]&&!row[2])
export const parallelOut=s=>s.history.some(row=>row[5]&&row[6]&&row[2])
export const traceProof=(s,route)=>route==='PBN'&&s.removed&&s.parallel&&seriesOut(s)&&parallelOut(s)

// Only create the optional study field after a prediction and the correct first
// capture. Older version-1 works without this field remain editable as before.
export function beginStudy(s){
 if(written(s.guess)&&matches(s.shots[0],baseline))s.study={probes:[],choice:-1,prediction:s.guess}
 else delete s.study
}
// A corrected note keeps the original forecast. Replacing either photo with
// different conditions retires just its dependent evidence. Undo restores it.
export function takeCapture(s,index,photo){
 s.shots[index]=photo
 if(index===0&&(!s.study||!matches(photo,baseline)))beginStudy(s)
 if(s.study&&!readyPair(s)){
  s.study.probes=[]
  s.study.choice=-1
  delete s.study.concluded
 }
}
export function recordReading(s,x,y,value){
 if(!s.study||!readyPair(s)||!matches(s,disconnected))return false
 const i=s.study.probes.length
 if(probes[i]!==x+y||value!==[0,s.volts,-s.volts][i])return false
 s.study.probes.push([x,y,value])
 return true
}
export function validStudy(s,i,solve){
 if(!Object.hasOwn(s,'study'))return true
 const note=s.study
 const fields=['probes','choice','prediction']
 if(note&&Object.hasOwn(note,'concluded')){
  if(note.concluded!==true||note.choice!==1||!written(s.reflection))return false
  fields.push('concluded')
 }
 if(i!==0||!exact(note,fields)||!written(note.prediction)||note.prediction.length>240||!matches(s.shots[0],baseline))return false
 if(!Array.isArray(note.probes)||note.probes.length>3||!integer(note.choice,-1,2))return false
 if(note.probes.length<3&&note.choice!==-1)return false
 if(!note.probes.length)return true
 if(!readyPair(s))return false
 const test=solve(s.shots[1])
 return note.probes.every((r,k)=>Array.isArray(r)&&r.length===3&&
   r[0]===probes[k][0]&&r[1]===probes[k][1]&&r[2]===test.volts(r[0],r[1]))
}
// Both accepted arrangements place the same 18-ohm B across the same source.
export const questionPassed=s=>Boolean(written(s.guess)&&readyPair(s)&&s.study?.probes.length===3&&s.study.choice===1)
export const explanationReady=p=>p.study?.concluded===true&&written(p.reflection)
export function missionStep(glow,p,paths,dirty){
 if(!glow.done||!glowPair(glow))return 0
 if(!written(p.guess)||!p.study||!readyPair(p))return 1
 if(!questionPassed(p))return 2
 if(!paths.done||!seriesOut(paths)||!parallelOut(paths))return 3
 if(!explanationReady(p)||dirty)return 4
 return 5
}
