import {it, expect} from 'vitest'

const gallery='../lesson/profile.mjs',lab='../lesson/electrics.mjs',panel='../lesson/bench.mjs'
it('shows the voltage across a gap and never assigns a potential to a floating lead',async()=>{
  const {initial,spans}=await import(gallery)
  const s=initial(0)
  expect(spans(s,0)).toEqual([0,3,0])
  expect(spans({...s,returnWire:false},0)).toEqual([0,null,null])
  expect(spans({...s,closed:true,returnWire:false},0)).toEqual([0,0,3])
  expect(spans({...s,closed:true},0)).toEqual([3,0,0])
  for (let pick=0;pick<4;pick++) {
    expect(spans({...initial(1),pick,closed:true},1)).toEqual(pick%2?[0,3]:[3,0])
  }
  const p=initial(2)
  expect(spans(p,2)).toEqual([1.5,1.5])
  expect(spans({...p,removed:true},2)).toEqual([3,0])
  expect(spans({...p,removed:true,parallel:true},2)).toEqual([3,3])
})
it('distinguishes a short, bypass and missing branch from a working master switch',async()=>{
  const {initial,checkSwitch}=await import(lab)
  for (const i of [0,1]){
    const s=initial(i)
    const before=JSON.stringify(s)
    expect(checkSwitch(s)).toEqual({closed:[true,true],open:[false,false],ok:true})
    expect(JSON.stringify(s)).toBe(before)
    expect(checkSwitch({...s,closed:false}).ok).toBe(true)
    expect(checkSwitch({...s,wires:[...s.wires,'uv']}).ok).toBe(false)
    expect(checkSwitch({...s,loose:[true,false]}).ok).toBe(false)
    expect(checkSwitch({...s,wires:['pu','nv'],closed:false}).closed).toBeNull()
    expect(checkSwitch({...s,wires:['np']}).ok).toBe(false)
  }
})
it('draws detached lamp contacts in both the bench and its saved schematic',async()=>{
  const {initial}=await import(lab), {bench}=await import(panel)
  const s=initial(0)
  s.loose[0]=true
  const t=(zh:string,en:string)=>en
  for (const scheme of [false,true]) {
    const html=bench(s,{t,scheme})
    expect(html).toContain('A · out')
    expect(html).toContain('B　18 Ω')
    expect(html).not.toContain('A　18 Ω')
  }
})
it('rejects contradictory records without rejecting a legitimate material forecast',async()=>{
  const {initial,valid,trial}=await import(gallery)
  const planned={...initial(1),guess:1}
  expect(valid(planned,1)).toBe(true)
  expect(valid(trial(planned,1),1)).toBe(true)
  expect(valid({...planned,closed:true,guess:-1},1)).toBe(false)
  expect(valid({...initial(2),history:[[0,-1,false,false,true,false,true]]},2)).toBe(false)
  expect(valid({...initial(0),history:[[0,-1,true,true,true,false,true]]},0)).toBe(false)
})
it('rejects impossible unsolved fault reports and allows edits after a repair',async()=>{
  const {initial,valid}=await import(lab)
  const f=initial(2)
  expect(valid({...f,log:[['c','d',3]]},2)).toBe(true)
  expect(valid({...f,log:[['c','d',0]]},2)).toBe(false)
  expect(valid({...f,tried:[1]},2)).toBe(false)
  expect(valid({...f,closed:false},2)).toBe(false)
  expect(valid({...f,wires:[...f.wires,'np']},2)).toBe(false)
  expect(valid({...f,fixed:true,closed:false,log:[['c','d',3]]},2)).toBe(true)
})
