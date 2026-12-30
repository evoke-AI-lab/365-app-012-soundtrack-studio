import {expect,it} from 'vitest'
const parts='../lesson/free-model.mjs'
const book='../lesson/work.mjs'
const profile='../lesson/profile.mjs'
const audio='../lesson/buzzer.mjs'

it('adds independent LED, buzzer and variable modules and rejects unsafe settings', async()=>{
 const {add,blank,getPart,validDesign,values}=await import(parts)
 const d=blank()
 for(const kind of ['D','D','Z','V'])expect(add(d,kind)).toBeTruthy()
 expect(values.D).toEqual([1.8,2,2.2,2.8])
 getPart(d,'D2').value=2.8
 expect(getPart(d,'D1').value).toBe(1.8)
 expect(validDesign(d)).toBe(true)
 for(const [id,value] of [['D1',2.1],['D2','2'],['D1',-1.8],['Z1',0],['Z1','150'],['V1',-1],['V1',1.1],['V1',201],['V1',null],['V1',false]]){
  const copy=structuredClone(d)
  getPart(copy,id).value=value
  expect(validDesign(copy)).toBe(false)
 }
})

it('uses each colour threshold, forward current limit, reverse cutoff and actual input power', async()=>{
 const {blank,add,wire,getPart,circuit,values}=await import(parts)
 const d=blank()
 add(d,'B');add(d,'D');wire(d,'B1a','D1a');wire(d,'B1b','D1b')
 for(const vf of values.D)for(const v of values.B){
  getPart(d,'D1').value=vf
  getPart(d,'B1').value=v
  const r=circuit(d),i=Math.max(0,(v-vf)/100)
  expect(r.loads.D1.voltage).toBe(v)
  expect(r.loads.D1.signed).toBeCloseTo(i,10)
  expect(r.totalPower).toBeCloseTo(v*i,10)
  expect(r.loads.B1.delivered).toBeCloseTo(r.totalPower,10)
  expect(r.amps).toBeCloseTo(i,10)
 }
})

it('changes both LED currents immediately and cuts off only blue at 170 Ω',async()=>{
 const {preset,getPart,circuit,validDesign}=await import(parts)
 const d=preset('lights')
 expect(validDesign(d)).toBe(true)
 for(let x=0;x<=200;x++){
  getPart(d,'V1').value=x
  const r=circuit(d)
  const v=x<170?(4.5*100+4.6*x)/(100+2*x):(4.5*100+1.8*x)/(100+x)
  expect(r.volts('D1a','D1b')).toBeCloseTo(v,7)
  expect(r.loads.D1.amps).toBeCloseTo((v-1.8)/100,9)
  expect(r.loads.D2.amps).toBeCloseTo(Math.max(0,(v-2.8)/100),9)
  if(x>=170)expect(r.loads.D2.amps).toBe(0)
  expect(r.totalPower).toBeCloseTo(4.5*r.amps,9)
 }
})

it('varies motor speed and lamp brightness together including a genuine 0 Ω path',async()=>{
 const {preset,circuit,wire,getPart}=await import(parts)
 const d=preset('speed')
 expect(circuit(d).loads.F1.signed).toBeCloseTo(.0375,9)
 for(let x=0;x<=200;x++){
  getPart(d,'V1').value=x
  const r=circuit(d),i=3/(x+72/7)
  expect(r.loads.F1.signed).toBeCloseTo(i*3/7,9)
  expect(r.loads.L1.signed).toBeCloseTo(i*4/7,9)
  expect(r.loads.V1.amps).toBeCloseTo(i,9)
  expect(r.loads.V1.power).toBeCloseTo(i*i*x,9)
  expect(r.totalPower).toBeCloseTo(3*i,9)
 }
 const z=preset('blank')
 const {add}=await import(parts)
 add(z,'B');add(z,'V');wire(z,'B1a','V1a');wire(z,'B1b','V1b')
 getPart(z,'V1').value=0
 expect(circuit(z).fault).toBe('short')
 expect(circuit(z).loads.V1.amps).toBeNull()
 getPart(z,'V1').value=1
 expect(circuit(z).amps).toBe(3)
})

it('handles alarm on, off, reverse, threshold and fault without false pulses',async()=>{
 const {preset,circuit,getPart,wire}=await import(parts)
 const d=preset('alarm')
 expect(circuit(d).totalPower).toBe(0)
 getPart(d,'S1').value=true
 let r=circuit(d)
 expect(r.loads.Z1.signed).toBeCloseTo(.01,9)
 expect(r.loads.D1.signed).toBeCloseTo(.012,9)
 expect(r.totalPower).toBeCloseTo(.066,9)
 expect(r.loads.Z1.power).toBeCloseTo(.03,9)
 for(const v of [-3,1.5]){
  getPart(d,'B1').value=v
  r=circuit(d)
  expect(r.loads.Z1.amps).toBe(0)
  expect(r.loads.D1.amps).toBe(0)
  expect(r.totalPower).toBe(0)
 }
 wire(d,'B1a','B1b')
 expect(circuit(d).loads.Z1.amps).toBeNull()
})

it('reports a floating middle terminal until the combined diode drops determine its potential',async()=>{
 const {blank,add,getPart,wire,circuit}=await import(parts)
 const d=blank()
 for(const k of 'BBDDR')add(d,k)
 for(const pair of ['B1a D1a','D1b D2a','D2b R1a','R1b B2b','B1b B2a'])wire(d,...pair.split(' '))
 getPart(d,'B1').value=1.5
 getPart(d,'D2').value=2.8
 let r=circuit(d)
 expect(r.amps).toBeNull()
 expect(r.loads.B1.amps).toBe(0)
 expect(r.loads.B2.amps).toBe(0)
 expect(r.totalPower).toBe(0)
 expect(r.volts('B1a','D2b')).toBe(4.5)
 expect(r.volts('D1a','D1b')).toBeNull()
 expect(r.volts('D2a','D2b')).toBeNull()
 getPart(d,'B1').value=3
 r=circuit(d)
 expect(r.loads.B1.amps).toBeCloseTo(1.4/218,10)
 expect(r.loads.B2.amps).toBeCloseTo(1.4/218,10)
 expect(r.loads.D1.voltage).toBeCloseTo(1.8+140/218,7)
 expect(r.loads.D2.voltage).toBeCloseTo(2.8+140/218,7)
 expect(r.totalPower).toBeCloseTo(6*r.loads.B1.amps,10)
})

it('recognises opposing paths and an exactly constrained zero-current series pair',async()=>{
 const {blank,add,getPart,wire,circuit}=await import(parts)
 const d=blank()
 for(const k of 'BZZ')add(d,k)
 for(const pair of ['B1a Z1a','Z1b Z2a','Z2b B1b'])wire(d,...pair.split(' '))
 let r=circuit(d)
 expect(r.amps).toBe(0)
 expect(r.volts('Z1a','Z1b')).toBe(1.5)
 getPart(d,'B1').value=1.5
 expect(circuit(d).volts('Z1a','Z1b')).toBeNull()
 wire(d,'Z1b','Z2a');wire(d,'Z2b','B1b')
 wire(d,'Z1b','Z2b');wire(d,'Z2a','B1b')
 getPart(d,'B1').value=4.5
 r=circuit(d)
 expect(r.amps).toBe(0)
 expect(r.volts('Z1a','Z2a')).toBe(4.5)
 expect(r.loads.Z2.voltage).toBeNull()
})

it('persists settings and round trips earlier designs without saving sound preferences',async()=>{
 const {notebook}=await import(book)
 const {initial,valid}=await import(profile)
 const {preset,add,getPart}=await import(parts)
 const n=notebook({key:'circuit-bench',codes:['Glow','Bridge','Paths','P','S','F','W'],initial,valid})
 const design=preset('lights')
 expect(add(design,'Z')).toBe('Z1')
 getPart(design,'V1').value=200
 getPart(design,'D1').value=2.2
 expect(n.set('W',{...n.get('W'),design})).toBe(true)
 const data=n.request().text
 expect(data).not.toMatch(/audio|mute|sound/i)
 expect(n.open(data,n.revision())).toBe(true)
 expect(n.get('W').design).toEqual(design)
 const saved=JSON.parse(data)
 saved.data.W.design=preset('series')
 expect(n.open(JSON.stringify(saved),n.revision())).toBe(true)
 expect(n.get('W').design).toEqual(preset('series'))
})

it('identifies only powered buzzers, respecting a stopped or reversed circuit',async()=>{
 const {preset,circuit,getPart,wire}=await import(parts)
 const {ringing}=await import(audio)
 const d=preset('alarm')
 expect(ringing(d,circuit(d))).toEqual([])
 getPart(d,'S1').value=true
 expect(ringing(d,circuit(d))).toEqual(['Z1'])
 getPart(d,'B1').value=-3
 expect(ringing(d,circuit(d))).toEqual([])
 wire(d,'B1a','B1b')
 expect(ringing(d,circuit(d))).toEqual([])
})

it('keeps the light, motor and warning station independent when the dial is adjusted',async()=>{
 const {preset,validDesign,circuit,getPart}=await import(parts)
 const d=preset('signal')
 expect(validDesign(d)).toBe(true)
 expect(getPart(d,'V1').value).toBe(12)
 expect(getPart(d,'S1').value).toBe(false)
 for(const closed of [false,true])for(let x=0;x<=200;x++){
  getPart(d,'S1').value=closed
  getPart(d,'V1').value=x
  const r=circuit(d)
  const u=x<28?(6+x*2.8/100)/(1+x/24+x/100):6/(1+x/24)
  expect(r.volts('B1a','B2b')).toBe(6)
  expect(r.loads.F1.signed).toBeCloseTo(u/24,9)
  expect(r.loads.D1.signed).toBeCloseTo(Math.max(0,(u-2.8)/100),9)
  expect(r.loads.Z1.amps).toBeCloseTo(closed ? .03 : 0,9)
  expect(r.loads.D2.amps).toBeCloseTo(closed ? .042 : 0,9)
  expect(r.totalPower).toBeCloseTo(6*(r.loads.F1.amps+r.loads.D1.amps+(closed ? .072 : 0)),9)
 }
})
