import {it,expect} from 'vitest'

const model='../lesson/free-model.mjs'

it('adds independent dry contacts and never persists a computed position',async()=>{
 const {blank,add,getPart,validDesign,circuit,conditions}=await import(model)
 const d=blank()
 for(const k of ['P','T','P','T'])expect(add(d,k)).toBeTruthy()
 expect(conditions(d)).toEqual({light:65,temp:24})
 const p=getPart(d,'P2'),t=getPart(d,'T2')
 p.mode='bright';t.mode='cold'
 expect(circuit(d).loads.P1.closed).toBe(false)
 expect(circuit(d).loads.P2.closed).toBe(true)
 expect(circuit(d).loads.T1.closed).toBe(false)
 expect(circuit(d).loads.T2.closed).toBe(true)
 expect(validDesign(d)).toBe(true)
 for(const k of ['P1','T1','P2','T2']){
  const x=structuredClone(d)
  getPart(x,k).closed=true
  expect(validDesign(x)).toBe(false)
 }
 for(const [id,mode,value] of [['P1','dark',101],['P2','bright',-1],['T1','cold',-11],['T2','hot',51],['P1','cold',42],['T2','hot',20.5]]){
  const x=structuredClone(d)
  Object.assign(getPart(x,id),{mode,value})
  expect(validDesign(x)).toBe(false)
 }
 for(const env of [{light:1,temp:51},{light:101,temp:20},{light:15,temp:'23'},{light:2},{light:20,temp:-2,passed:true}])expect(validDesign({...d,env})).toBe(false)
})

it('runs the night and hot examples through the same circuit solver at inclusive boundaries',async()=>{
 const {preset,getPart,circuit,validDesign}=await import(model)
 const d=preset('night'),t=preset('hot')
 expect(validDesign(d)).toBe(true)
 expect(validDesign(t)).toBe(true)
 for(let light=0;light<=100;light++){
  d.env.light=light
  const r=circuit(d)
  expect(r.loads.P1.closed).toBe(light<=40)
  expect(r.amps).toBeCloseTo(light<=40?.01:0,9)
  expect(r.loads.P1.power).toBe(0)
  expect(r.loads.D1.amps).toBeCloseTo(r.amps,9)
 }
 for(let temp=-10;temp<=50;temp++){
  t.env.temp=temp
  const r=circuit(t)
  expect(r.loads.T1.closed).toBe(temp>=28)
  expect(r.loads.F1.signed).toBeCloseTo(temp>=28?3/24:0,9)
  expect(r.totalPower).toBeCloseTo(temp>=28?.375:0,9)
 }
 d.env.light=40
 getPart(d,'B1').value=-3
 expect(circuit(d).loads.D1.amps).toBe(0)
 getPart(d,'P1').mode='bright'
 expect(circuit(d).loads.P1.closed).toBe(true)
 d.env.light=39
 expect(circuit(d).loads.P1.closed).toBe(false)
})

it('exposes parallel OR, series AND and a real conditional short without invented current',async()=>{
 const {preset,add,wire,circuit}=await import(model)
 for(const series of [false,true]){
  const d=preset('night')
  add(d,'T')
  if(series){wire(d,'P1a','D1a');wire(d,'T1a','D1a');wire(d,'P1a','T1b')}
  else{wire(d,'T1a','P1a');wire(d,'P1b','T1b')}
  for(const light of [40,41])for(const temp of [27,28]){
   const r=circuit({...d,env:{light,temp}})
   const expected=series?light<=40&&temp>=28:light<=40||temp>=28
   expect(r.loads.D1.amps).toBeCloseTo(expected?.01:0,9)
   if(!series&&light===40&&temp===28)expect(r.loads.P1.amps).toBeNull()
  }
 }
 const short=preset('night')
 wire(short,'D1a','D1b')
 expect(circuit({...short,env:{light:100,temp:28}}).short).toBe(false)
 const r=circuit({...short,env:{light:0,temp:28}})
 expect(r.short).toBe(true)
 expect(r.totalPower).toBeNull()
 expect(r.loads.P1.amps).toBeNull()
})
