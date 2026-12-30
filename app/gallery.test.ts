import {it,expect} from 'vitest'
const file='../lesson/profile.mjs'
it('connects both ends and stops the current as soon as the gap opens',async()=>{
 const {initial,observe,valid}=await import(file)
 const s=initial(0)
 expect(valid(s,0)).toBe(true)
 expect(observe(s,0).amps).toBe(0)
 expect(observe({...s,closed:true},0).lamps[0].power).toBeCloseTo(.5)
 expect(observe({...s,closed:true,returnWire:false},0).amps).toBe(0)
 expect(valid({...s,closed:'false'},0)).toBe(false)
})
it('makes a prediction before trying materials, shows the two different paths', async()=>{
 const {initial,observe,trial,valid}=await import(file)
 const s=initial(1)
 expect(observe(s,1).amps).toBe(0)
 for(let n=0;n<4;n++){
  const q=trial({...s,pick:n,guess:1},1)
  expect(valid(q,1)).toBe(true)
  expect(observe(q,1).amps>0).toBe(n===0||n===2)
 }
 const p=initial(2),series=observe(p,2)
 expect(series.lamps[1].power).toBeCloseTo(.125)
 expect(observe({...p,removed:true},2).amps).toBe(0)
 expect(observe({...p,parallel:true,removed:true},2).lamps[1].power).toBeCloseTo(.5)
 expect(observe({...p,parallel:true},2).amps).toBeCloseTo(1/3)
})
it('can open a pre-gallery experiment with all four workspaces preserved',async()=>{
 const {initial,valid}=await import(file)
 const work='../lesson/work.mjs'
 const {notebook}=await import(work)
 const codes=['Glow','Bridge','Paths','P','S','F','W']
 const old=await import('../lesson/'+'electrics.mjs')
 const data=Object.fromEntries(codes.slice(3).map((k,i)=>[k,{...old.initial(i),guess:'a'+i}]))
 const book=notebook({key:'circuit-bench',codes,initial,valid})
 expect(book.open(JSON.stringify({format:'DD365-Work',version:1,key:'circuit-bench',data}),book.revision())).toBe(true)
 expect(book.get('S').guess).toBe('a1')
 expect(book.get('Glow').closed).toBe(false)
})
