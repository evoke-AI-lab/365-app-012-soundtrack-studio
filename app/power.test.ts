import {expect,it} from 'vitest'
const lab='../lesson/free-model.mjs'
const drawing='../lesson/free-wires.mjs'

it('adds two 3 V sources in series, cancels on reversal and never sums their currents',async()=>{
 const {preset,circuit,getPart,validDesign}=await import(lab)
 const d=preset('series')
 expect(validDesign(d)).toBe(true)
 let r=circuit(d)
 expect(r.sources).toHaveLength(2)
 expect(r.amps).toBeNull()
 expect(r.volts('L1a','L1b')).toBe(6)
 expect(r.loads.L1.amps).toBeCloseTo(1/3)
 expect(r.totalPower).toBeCloseTo(2)
 for(const id of ['B1','B2']){
  expect(r.loads[id].amps).toBeCloseTo(1/3)
  expect(r.loads[id].delivered).toBeCloseTo(1)
 }
 getPart(d,'B2').value=-3
 r=circuit(d)
 expect(r.totalPower).toBe(0)
 expect(r.short).toBe(false)
 expect(r.volts('L1a','L1b')).toBe(0)
 expect(r.volts('B2a','B2b')).toBe(-3)
 getPart(d,'B2').value=-1.5
 r=circuit(d)
 expect(r.volts('L1a','L1b')).toBe(1.5)
 expect(r.loads.B2.delivered).toBeLessThan(0)
 expect(r.loads.B1.delivered+r.loads.B2.delivered).toBeCloseTo(r.totalPower)
})
it('leaves individual parallel source currents undetermined and rejects conflicting constraints',async()=>{
 const {preset,circuit,getPart,wire}=await import(lab)
 const d=preset('parallel')
 const a=circuit(d)
 expect(a.volts('L1a','L1b')).toBe(3)
 expect(a.totalPower).toBeCloseTo(.5)
 expect(a.loads.L1.amps).toBeCloseTo(1/6)
 for(const id of ['B1','B2']){
  expect(a.loads[id].amps).toBeNull()
  expect(a.loads[id].power).toBeNull()
  expect(a.loads[id].delivered).toBeNull()
 }
 expect(a.flow).toContain(null)
 for(const v of [1.5,4.5,-3,-1.5]){
  getPart(d,'B2').value=v
  const b=circuit(d)
  expect(b.fault).toBe('conflict')
  expect(b.volts('L1a','L1b')).toBeNull()
  expect(b.loads.L1.power).toBeNull()
  expect(b.totalPower).toBeNull()
  expect(b.flow.every((x:unknown)=>x===null)).toBe(true)
 }
 getPart(d,'B2').value=3
 wire(d,'B2a','B2b')
 expect(circuit(d).fault).toBe('short')
 wire(d,'B2b','B2a')
 expect(circuit(d).totalPower).toBeCloseTo(.5)
})
it('solves independent floating circuits, even when the original battery is removed',async()=>{
 const {blank,add,circuit,getPart,wire,remove,validDesign}=await import(lab)
 const d=blank()
 for(const kind of 'BLBL')add(d,kind)
 getPart(d,'B2').value=-4.5
 for(const id of ['1','2']){
  wire(d,'B'+id+'a','L'+id+'a');wire(d,'B'+id+'b','L'+id+'b')
 }
 const a=circuit(d)
 expect(a.volts('B1a','B2b')).toBeNull()
 expect(a.volts('L2a','L2b')).toBe(-4.5)
 expect(a.totalPower).toBeCloseTo(.5+1.125)
 wire(d,'B1b','B2b')
 expect(circuit(d).volts('B1a','B2a')).toBe(7.5)
 remove(d,'B1')
 expect(validDesign(d)).toBe(true)
 expect(circuit(d).amps).toBeCloseTo(.25)
 expect(circuit(d).loads.B2.amps).toBeCloseTo(.25)
 expect(add(d,'B')).toBe('B1')
})
it('uses a 36 Ω moving-coil load and a separately switched 30 Ω heater',async()=>{
 const {preset,circuit,getPart,validDesign}=await import(lab)
 const d=preset('studio')
 expect(validDesign(d)).toBe(true)
 const a=circuit(d)
 expect(a.loads.G1.signed).toBeCloseTo(.1)
 expect(a.loads.F1.amps).toBeCloseTo(.1)
 expect(a.loads.G1.voltage).toBeCloseTo(3.6)
 expect(a.loads.H1.power).toBe(0)
 expect(a.totalPower).toBeCloseTo(.6)
 getPart(d,'S1').value=true
 expect(circuit(d).totalPower).toBeCloseTo(1.8)
 for(const id of ['B1','B2'])getPart(d,id).value=-3
 const reversed=circuit(d)
 expect(reversed.loads.G1.signed).toBeCloseTo(-.1)
 expect(reversed.loads.F1.signed).toBeCloseTo(-.1)
 expect(reversed.loads.H1.power).toBeCloseTo(1.2)
})
it('handles four sources, low-voltage limits, large-board coordinates and schema bounds',async()=>{
 const {blank,add,move,circuit,validDesign,getPart,wire,bounds,pins}=await import(lab)
 const {routes}=await import(drawing)
 const d={...blank(),wide:true}
 expect(bounds(d)).toMatchObject({width:2000,height:1360,limit:40,maxLinks:72})
 for(let i=1;i<=4;i++){
  expect(add(d,'B')).toBe('B'+i);getPart(d,'B'+i).value=4.5
  if(i>1)wire(d,'B'+(i-1)+'b','B'+i+'a')
 }
 expect(add(d,'B')).toBeFalsy()
 add(d,'G',1875,1270)
 wire(d,'B1a','G1a');wire(d,'G1b','B4b')
 expect(circuit(d).loads.G1.signed).toBeCloseTo(.5)
 expect(circuit(d).totalPower).toBeCloseTo(9)
 expect(validDesign(d)).toBe(true)
 expect(validDesign({...d,wide:false})).toBe(false)
 expect(validDesign({...d,wide:'true'})).toBe(false)
 expect(validDesign({...d,bad:1})).toBe(false)
 expect(validDesign({parts:d.parts,wires:d.wires})).toBe(false)
 expect(move(d,'G1',9999,9999)).toBe(false)
 for(let i=5;i<40;i++)expect(add(d,'R')).toBeTruthy()
 expect(validDesign(d)).toBe(true)
 expect(add(d,'F')).toBeFalsy()
 const ids=d.parts.flatMap(pins)
 for(let i=0;i<ids.length&&d.wires.length<72;i++){
  for(let j=i+1;j<ids.length&&d.wires.length<72;j++)wire(d,ids[i],ids[j])
 }
 expect(d.wires).toHaveLength(72)
 expect(wire(d,ids.at(-2),ids.at(-1))).toBe(false)
 expect(routes(d)).toHaveLength(72)
 expect(validDesign(d)).toBe(true)
})
it('finds circulating source current without inventing a split or ignoring series resistance',async()=>{
 const {blank,add,circuit,getPart,wire}=await import(lab)
 const d=blank()
 for(const kind of 'BBRR')add(d,kind)
 getPart(d,'B2').value=1.5
 for(const edge of ['B1a R1a','R1b B2a','B1b R2a','R2b B2b'])wire(d,...edge.split(' '))
 const a=circuit(d)
 expect(a.fault).toBeNull()
 expect(a.loads.B1.amps).toBeCloseTo(1.5/36)
 expect(a.loads.B2.delivered).toBeCloseTo(-1.5*1.5/36)
 expect(a.totalPower).toBeCloseTo(1.5**2/36)
 expect(a.volts('R2a','R2b')).toBeCloseTo(-.75)
})


it('checks every allowed polarity and voltage combination in the two-battery examples',async()=>{
 const {preset,circuit,getPart,values}=await import(lab)
 for(const v1 of values.B)for(const v2 of values.B){
  for(const key of ['series','parallel']){
   const d=preset(key)
   getPart(d,'B1').value=v1
   getPart(d,'B2').value=v2
   const r=circuit(d)
   if(key==='parallel'&&v1!==v2){
    expect(r.fault).toBe('conflict')
    expect(r.loads.L1.power).toBeNull()
   }else{
    const V=key==='series'?v1+v2:v1
    expect(r.fault).toBeNull()
    expect(r.volts('L1a','L1b')).toBe(V)
    expect(r.loads.L1.signed).toBeCloseTo(V/18,9)
    expect(r.totalPower).toBeCloseTo(V*V/18,9)
    expect(r.shared).toBe(key==='parallel')
   }
  }
 }
})
it('keeps a unique branch measurable when only one pair of parallel sources has unknown currents',async()=>{
 const {preset,add,getPart,circuit,wire}=await import(lab)
 const d=preset('parallel')
 for(const kind of 'BR')add(d,kind)
 getPart(d,'B3').value=1.5
 wire(d,'B2b','B3b');wire(d,'B3a','R1a');wire(d,'R1b','B1a')
 const result=circuit(d)
 expect(result.shared).toBe(true)
 expect(result.loads.B1.amps).toBeNull()
 expect(result.loads.B2.amps).toBeNull()
 expect(result.loads.B3.signed).toBeCloseTo(1.5/18)
 expect(result.loads.B3.delivered).toBeCloseTo(-.125)
 expect(result.loads.L1.voltage).toBe(3)
 expect(result.loads.R1.signed).toBeCloseTo(-1.5/18)
 expect(result.totalPower).toBeCloseTo(.625)
})
it('opens validated large designs through the standard work file and rejects invalid wide or fifth cells',async()=>{
 const {preset,add,move,validDesign}=await import(lab)
 const {notebook}=await import(workspaceName)
 const {initial,valid}=await import(recordName)
 const book=notebook({key:'circuit-bench',codes:['Glow','Bridge','Paths','P','S','F','W'],initial,valid})
 const d=preset('wide')
 for(const type of 'BBBBGH')add(d,type)
 move(d,'G1',1875,1270)
 expect(validDesign(d)).toBe(true)
 const w=book.get('W')
 expect(book.set('W',{...w,design:d})).toBe(true)
 const file=book.request()
 expect(file.confirm()).toBe(true)
 expect(book.undo()).toBe('W')
 expect(book.get('W')).toEqual(w)
 expect(book.open(file.text,book.revision())).toBe(true)
 expect(book.get('W').design).toEqual(d)
 for(const value of [{...d,wide:1},{...d,parts:[{id:'B5',value:3,x:260,y:140}]},{...d,parts:[{id:'H1',value:0,x:260,y:140}]}]){
  const data=JSON.parse(file.text)
  data.data.W.design=value
  expect(()=>book.read(JSON.stringify(data))).toThrow()
  expect(book.get('W').design).toEqual(d)
 }
 expect(preset('__proto__')).toBeUndefined()
})
const workspaceName='../lesson/work.mjs'
const recordName='../lesson/profile.mjs'

it('preserves terminal identity when a small subset is moved back from a large design',async()=>{
 const {preset,add,move,remove,wire,validDesign}=await import(lab)
 const d=preset('wide')
 for(let i=0;i<17;i++)add(d,'R')
 for(let i=1;i<=16;i++)remove(d,'R'+i)
 move(d,'R17',500,100)
 add(d,'B',500,500)
 wire(d,'B1a','R17a');wire(d,'B1b','R17b')
 delete d.wide
 expect(validDesign(d)).toBe(true)
 expect(d.wires[0]).toEqual(['B1a','R17a'])
 expect(validDesign({...d,parts:[{id:'R41',value:18,x:500,y:100}]})).toBe(false)
})
