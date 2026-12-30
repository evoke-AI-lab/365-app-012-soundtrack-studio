import {it,expect} from 'vitest'
it('maps every switch, lead, sample and lamp state to the paths implied by the current solver',async()=>{
 const file='../lesson/profile.mjs',target='../lesson/path-lab.mjs'
 const {observe,initial}=await import(file)
 const {diagram,traceNext}=await import(target)
 for(let i=0;i<3;i++)for(let z=0;z<[4,8,4][i];z++){
  const s=initial(i)
  if(i===0){s.closed=!!(z&1);s.returnWire=!!(z&2)}
  if(i===1){s.closed=!!(z&1);s.pick=z>>1}
  if(i===2){s.parallel=!!(z&1);s.removed=!!(z&2)}
  const r=observe(s,i)
  const g=diagram(s,i,(str:string)=>str)
  expect(g.complete.length>0).toBe(r.amps>0)
  for(const [j,id] of ['A','B'].entries()){
   expect(g.complete.some((path:string)=>path.includes(id))).toBe(r.lamps[j].amps>0)
  }
  let state={prefix:'P',found:[],feedback:'start'}
  expect(traceNext(g,state,'N').feedback).toBe('jump')
  for(const path of g.paths){
   state=traceNext(g,state,'P')
   for(const id of path.slice(1)){
    expect(Object.hasOwn(g.arcs,state.prefix.at(-1)+id)).toBe(true)
    state=traceNext(g,state,id)
    if(state.feedback==='break')break
   }
   expect(state.feedback).toBe(g.complete.includes(path)?'loop':'break')
  }
  expect(state.found).toEqual(g.complete)
 }
})
