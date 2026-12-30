import {it,expect} from 'vitest'

const missions='../lesson/field.mjs'
const bench='../lesson/free-model.mjs'
const user='../lesson/profile.mjs'
const files='../lesson/work.mjs'

async function fix(key:string,d:any){
 const {getPart,add,wire}=await import(bench)
 const p=(id:string)=>getPart(d,id)
 const lead=(a:string,b:string)=>wire(d,a,b)
 switch(key){
  case 'pier':p('P1').value=35;break
  case 'pier2':lead('P1a','S1a');lead('P1b','S1b');break
  case 'glasshouse':p('T1').mode='hot';break
  case 'glasshouse2':p('V1').value=12;break
  case 'cargo':lead('D1b','Z1b');break
  case 'cargo2':lead('S1b','Z1a');break
  case 'shelter':p('T1').mode='cold';break
  case 'shelter2':lead('H1a','D1a');lead('H1b','D1b');break
  case 'camera':p('P1').mode='bright';p('P1').value=60;break
  case 'camera2':lead('T1b','Z1a');break
  case 'tunnel':lead('T1b','F1a');break
  case 'tunnel2':add(d,'T',330,245);p('T2').value=32;lead('P1a','T2a');lead('P1b','T2b');break
 }
 return d
}

it('requires a real change for each application and verifies both sides of every threshold',async()=>{
 const {tasks,starter,inspect}=await import(missions)
 const {validDesign,wire,getPart}=await import(bench)
 expect(tasks).toHaveLength(12)
 for(const key of tasks){
  const d=starter(key)
  expect(validDesign(d),key).toBe(true)
  expect(inspect(key,d).pass,key).toBe(false)
  d.env={light:0,temp:50}
  expect(inspect(key,d).pass,key).toBe(false)
  await fix(key,d)
  expect(validDesign(d),key).toBe(true)
  const result=inspect(key,d)
  expect(result.pass,key).toBe(true)
  expect(result.rows.length,key).toBeGreaterThanOrEqual(4)
  const sensor=d.parts.find((p:any)=>p.mode)
  const x=structuredClone(d)
  getPart(x,sensor.id).value++
  expect(inspect(key,x).pass,key).toBe(false)
  wire(d,'B1a','B1b')
  expect(inspect(key,d).pass,key).toBe(false)
 }
})

it('retains other designs, unfinished drafts and remeasured proof through undo and ordinary work files',async()=>{
 const {tasks,selectTask,testTask,validField}=await import(missions)
 const {valid,initial}=await import(user)
 const {notebook}=await import(files)
 const {preset}=await import(bench)
 const book=notebook({key:'circuit-bench',codes:['Glow','Bridge','Paths','P','S','F','W'],valid,initial})
 const mine={...book.get('W'),design:preset('signal')}
 expect(book.set('W',mine)).toBe(true)
 let s=mine
 for(const key of tasks){
  s=selectTask(s,key)
  expect(book.set('W',s)).toBe(true)
  expect(testTask(s),key).toBeNull()
  await fix(key,s.design)
  expect(book.set('W',s)).toBe(true)
  s=testTask(s)
  expect(book.set('W',s)).toBe(true)
 }
 expect(Object.keys(s.field.proofs)).toEqual(tasks)
 const broken=structuredClone(s.field)
 broken.proofs.pier.rows[0].ma[0]=12345
 expect(validField(broken)).toBe(false)
 const forged=structuredClone(s.field)
 forged.proofs.cargo.passed=true
 expect(validField(forged)).toBe(false)
 const restored=selectTask(s,'')
 expect(restored.design).toEqual(mine.design)
 expect(book.set('W',restored)).toBe(true)
 book.undo()
 expect(book.get('W')).toEqual(s)
 book.redo()
 const text=book.request().text
 expect(book.open(text,book.revision())).toBe(true)
 const other=selectTask(book.get('W'),'glasshouse2')
 expect(other.design.parts.find((p:any)=>p.id==='V1').value).toBe(12)
 other.design.parts.find((p:any)=>p.id==='V1').value=41
 expect(selectTask(selectTask(other,'camera'),'glasshouse2').design).toEqual(other.design)
 expect(valid(other,6)).toBe(true)
 expect(valid(other,5)).toBe(false)
})

it('does not mistake a cold switch for daylight or accept an extra thermal veto at dusk',async()=>{
 const {starter,inspect}=await import(missions)
 const {getPart,add,wire}=await import(bench)
 const wrong=starter('camera')
 Object.assign(getPart(wrong,'P1'),{id:'T1',mode:'cold',value:20})
 wrong.wires=wrong.wires.map((w:string[])=>w.map(k=>k.replace('P1','T1')))
 const wrongResult=inspect('camera',wrong)
 expect(wrongResult.pass).toBe(false)
 expect(wrongResult.rows.some((r:any)=>r.temp<=20&&r.light===0&&r.issue)).toBe(true)
 const blocked=await fix('pier',starter('pier'))
 add(blocked,'T')
 getPart(blocked,'T1').value=21
 wire(blocked,'P1b','D1a')
 wire(blocked,'P1b','T1a')
 wire(blocked,'T1b','D1a')
 const result=inspect('pier',blocked)
 expect(result.pass).toBe(false)
 expect(result.rows.some((r:any)=>r.temp<21&&r.light<=35&&r.issue)).toBe(true)
})
