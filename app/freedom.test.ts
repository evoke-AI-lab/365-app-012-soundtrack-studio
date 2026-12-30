import {expect,it} from 'vitest'
const subject='../lesson/free-model.mjs'
const electrical='../lesson/electrics.mjs'
const workspace='../lesson/work.mjs'
const records='../lesson/profile.mjs'
it('starts with an editable open loop and never treats an open switch as a zero-voltage switch',async()=>{
 const {example,circuit,add,wire,move,remove,validDesign}=await import(subject)
 const d=example()
 expect(validDesign(d)).toBe(true)
 expect(circuit(d).amps).toBe(0)
 expect(Math.abs(circuit(d).volts('S1a','S1b'))).toBe(3)
 d.parts.find((x:{id:string})=>x.id==='S1').value=true
 expect(circuit(d).loads.L1.power).toBeCloseTo(.5)
 expect(circuit(d).loads.S1.amps).toBeCloseTo(1/6)
 expect(add(example(),'B')).toBe('B2')
 const tapped=example()
 expect(add(tapped,'F')).toBe('F1')
 expect(tapped.parts.at(-1)).toMatchObject({x:500,y:325})
 expect(add(d,'F',500,340)).toBe('F1')
 expect(d.parts.at(-1)).toMatchObject({x:500,y:340})
 wire(d,'L1a','F1a');wire(d,'L1b','F1b')
 expect(circuit(d).loads.F1.signed).toBeCloseTo(3/24)
 expect(circuit(d).amps).toBeCloseTo(3/18+3/24)
 const before=JSON.stringify(d.wires)
 expect(move(d,'F1',715,295)).toBe(true)
 expect(JSON.stringify(d.wires)).toBe(before)
 expect(circuit(d).amps).toBeCloseTo(3/18+3/24)
 d.parts.find((x:{id:string})=>x.id==='B1').value=-3
 expect(circuit(d).loads.F1.signed).toBeCloseTo(-3/24)
 expect(circuit(d).loads.L1.power).toBeCloseTo(.5)
 remove(d,'F1');expect(validDesign(d)).toBe(true)
 expect(circuit(d).amps).toBeCloseTo(1/6)
})
it('solves arbitrary unequal series, parallel branches, a floating island, bypass and short',async()=>{
 const {blank,add,circuit,wire,remove,validDesign}=await import(subject)
 const d=blank()
 for(const type of 'BLRRJ')expect(add(d,type)).toBeTruthy()
 d.parts.find((p:{id:string})=>p.id==='R1').value=36
 expect(circuit(d).volts('B1a','L1b')).toBe(null)
 expect(circuit(d).volts('R1a','R1b')).toBe(0)
 wire(d,'B1a','L1a');wire(d,'L1b','J1a');wire(d,'J1a','R1a');wire(d,'R1b','B1b')
 expect(circuit(d).volts('L1a','L1b')).toBeCloseTo(1)
 expect(circuit(d).volts('R1a','R1b')).toBeCloseTo(2)
 wire(d,'R2a','J1a');wire(d,'R2b','R1b')
 expect(circuit(d).amps).toBeCloseTo(.1)
 expect(circuit(d).volts('J1a','B1b')).toBeCloseTo(1.2)
 wire(d,'L1a','L1b')
 expect(circuit(d).loads.L1.power).toBe(0)
 expect(circuit(d).volts('J1a','B1b')).toBe(3)
 wire(d,'B1b','B1a')
 expect(circuit(d).short).toBe(true)
 expect(circuit(d).volts('L1a','B1b')).toBe(null)
 expect(circuit(d).amps).toBe(null)
 wire(d,'B1a','B1b');remove(d,'B1')
 expect(circuit(d).amps).toBe(0)
 expect(circuit(d).volts('R2a','R2b')).toBe(0)
 expect(validDesign(d)).toBe(true)
})
it('keeps bridge current zero when balanced, and marks indistinguishable currents in duplicate ideal paths',async()=>{
 const {blank,add,circuit,wire}=await import(subject)
 const d=blank()
 for(const t of 'BRRRRLFJ')add(d,t)
 for(const edge of ['B1a R1a','R1b R2a','R2b B1b','B1a R3a','R3b R4a','R4b B1b','L1a R1b','L1b R3b'])wire(d,...edge.split(' '))
 expect(circuit(d).loads.L1.power).toBe(0)
 expect(circuit(d).amps).toBeCloseTo(1/6)
 wire(d,'J1a','B1a');wire(d,'J1a','R1a')
 expect(circuit(d).flow[0]).toBe(null)
 expect(circuit(d).volts('J1a','B1b')).toBe(3)
 d.parts.find((p:{id:string})=>p.id==='R4').value=36
 expect(circuit(d).loads.L1.power).toBeGreaterThan(0)
})
it('preserves earlier W boards and all other stations, with undo and a strict nested design schema',async()=>{
 const {example,validDesign,add,blank}=await import(subject)
 const {initial,valid}=await import(records)
 const {notebook}=await import(workspace)
 const book=notebook({key:'circuit-bench',codes:['Glow','Bridge','Paths','P','S','F','W'],initial,valid})
 const w=book.get('W')
 w.wires=['ap','bc','dv','nu'];w.guess='Earlier fixed experiment'
 book.set('W',w)
 const old=book.request()
 expect(old.confirm()).toBe(true)
 const d=example()
 expect(book.set('W',{...w,design:d})).toBe(true)
 const text=book.request().text
 expect(book.undo()).toBe('W');expect(book.get('W')).toEqual(w);expect(book.dirty()).toBe(false)
 expect(book.redo()).toBe('W')
 expect(book.open(old.text,book.revision())).toBe(true);expect(book.get('W')).toEqual(w)
 expect(book.open(text,book.revision())).toBe(true);expect(book.get('W')).toEqual({...w,design:d})
 expect(valid({...initial(3),design:d},3)).toBe(false)
 for(const bad of [
  {...d,parts:[...d.parts,d.parts[0]]},
  {...d,parts:[...d.parts,{id:'B5',x:150,y:95,value:3}]},
  {...d,parts:[{id:'B1',x:120,y:500,value:230}]},
  {...d,parts:[{id:'R1',x:200,y:175,value:0}]},
  {...d,wires:[['B1a','L9b']]},
  {...d,wires:[['B1a','B1a']]},
  {...d,wires:[['B1a','B1b'],['B1b','B1a']]},
  {...d,malformed:'extra field'},null
 ]){
  expect(validDesign(bad)).toBe(false)
  expect(book.set('W',{...w,design:bad})).toBe(false)
 }
 const full=blank()
 for(let i=0;i<16;i++)expect(add(full,'L')).toBeTruthy()
 expect(add(full,'L')).toBeFalsy()
 expect(validDesign(full)).toBe(true)
 const {valid:check}=await import(electrical)
 expect(check({...w,design:full},3)).toBe(true)
})

it('routes every lead to the right terminal after moving a connected part and respects edge capacity',async()=>{
 const drawing='../lesson/free-wires.mjs'
 const {terminal,routes}=await import(drawing)
 const {add,blank,move,wire,validDesign,pins}=await import(subject)
 const d=blank()
 for(const kind of 'BLRSFLJRFLJSLRRF')add(d,kind)
 const all=d.parts.flatMap(pins)
 for(let i=0;i<all.length&&d.wires.length<36;i++){
  for(let j=i+1;j<all.length&&d.wires.length<36;j++)wire(d,all[i],all[j])
 }
 expect(validDesign(d)).toBe(true)
 expect(d.wires).toHaveLength(36)
 expect(wire(d,all.at(-2),all.at(-1))).toBe(false)
 const lines=routes(d)
 expect(lines).toHaveLength(36)
 lines.forEach((line:string,i:number)=>{
  const [a,b]=d.wires[i],start=terminal(d,a),end=terminal(d,b)
  expect(line.startsWith('M'+start.x+' '+start.y)).toBe(true)
  expect(line.endsWith('L'+end.x+' '+end.y)).toBe(true)
  expect(line).not.toMatch(/NaN|Infinity/)
 })
 const before=JSON.stringify(d.wires)
 const left=d.parts.find((q:{x:number})=>q.x===125)
 expect(move(d,left.id,left.x+10,left.y)).toBe(true)
 expect(JSON.stringify(d.wires)).toBe(before)
 expect(validDesign(d)).toBe(true)
})

it('keeps power and current balanced when sources, lamp resistance and direction change',async()=>{
 const {blank,add,circuit,wire}=await import(subject)
 const d=blank()
 for(const t of 'BLRLFR')add(d,t)
 for(const pair of ['B1a L1a','L1b F1a','F1b B1b','L1a L2a','L2b R1a','R1b B1b','R2a L1b','R2b L2b'])wire(d,...pair.split(' '))
 for(const volts of [1.5,3,4.5,-3])for(const resistance of [9,18,36]){
  d.parts[0].value=volts
  d.parts[1].value=resistance
  const r=circuit(d)
  expect(r.amps).toBeGreaterThan(0)
  expect(r.loads.B1.power).toBeCloseTo(r.loads.L1.power+r.loads.L2.power+r.loads.F1.power+r.loads.R1.power+r.loads.R2.power,7)
  expect(r.loads.L1.signed+r.loads.L2.signed).toBeCloseTo(Math.sign(volts)*r.amps,7)
  expect(r.loads.L1.signed-r.loads.R2.signed).toBeCloseTo(r.loads.F1.signed,7)
 }
})
