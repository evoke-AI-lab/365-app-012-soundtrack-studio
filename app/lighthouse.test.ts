import { expect,it } from 'vitest'
const subject = '../lesson/lighthouse.mjs'
const physics = '../lesson/electrics.mjs'
const model = '../lesson/profile.mjs'
it('requires one predicted return gap, a before/after pair and a signed sequence on the right circuit',async()=>{
 const {initial,solve,snap,connect,valid}=await import(physics)
 const {beginStudy,recordReading,readyPair,questionPassed}=await import(subject)
 const s=initial(0)
 s.shots=[snap(s)]
 beginStudy(s)
 expect(s.study).toBeUndefined()
 s.guess='B stays on'
 beginStudy(s)
 expect(s.study.probes).toEqual([])
 s.shots.push(snap(s))
 expect(readyPair(s)).toBe(false)
 connect(s,'b','d')
 s.shots[1]=snap(s)
 expect(readyPair(s)).toBe(true)
 const sample=(pair:string)=>recordReading(s,pair[0],pair[1],solve(s).volts(...pair))
 sample('bd')
 expect(s.study.probes).toHaveLength(0)
 sample('ab')
 s.volts=1.5
 sample('bd')
 expect(s.study.probes).toHaveLength(1)
 s.volts=3
 sample('bd');sample('db')
 expect(s.study.probes).toEqual([['a','b',0],['b','d',3],['d','b',-3]])
 expect(valid(s,0)).toBe(true)
 expect(valid({...s,study:{probes:[['a','b',3]],choice:-1}},0)).toBe(false)
 expect(valid({...s,study:{probes:[['a','b',0]],choice:1}},0)).toBe(false)
 expect(valid(s,1)).toBe(false)
 s.study.choice=0;expect(questionPassed(s)).toBe(false)
 s.study.choice=1;expect(questionPassed(s)).toBe(true)
 s.shots[1].loose[0]=true
 expect(readyPair(s)).toBe(false)
 expect(valid(s,0)).toBe(false)
})
it('keeps station evidence in the original notebook and restores earlier work without invented progress',async()=>{
 const {initial,valid,trial}=await import(model)
 const {notebook}=await import('../lesson/'+'work.mjs')
 const {glowPair,traceProof,missionStep,beginStudy,recordReading}=await import(subject)
 const {snap,connect,solve}=await import(physics)
 const codes=['Glow','Bridge','Paths','P','S','F','W']
 const book=notebook({key:'circuit-bench',codes,initial,valid})
 const checkpoint=()=>missionStep(book.get('Glow'),book.get('P'),book.get('Paths'),book.dirty())
 const empty=book.request().text
 let glow=trial({...initial(0),closed:true},0)
 expect(glowPair(trial({...glow,returnWire:false},0))).toBe(false)
 glow=trial({...glow,returnWire:false,guess:0},0)
 expect(glowPair(glow)).toBe(true)
 glow.done=true
 book.set('Glow',glow)
 expect(checkpoint()).toBe(1)
 const p=initial(3)
 p.guess='我預測 B 會亮。'
 p.shots.push(snap(p));beginStudy(p)
 connect(p,'b','d')
 p.shots.push(snap(p))
 book.set('P',p)
 expect(checkpoint()).toBe(2)
 for(const pair of ['ab','bd','db'])recordReading(p,pair[0],pair[1],solve(p).volts(...pair))
 p.study.choice=1
 book.set('P',p)
 expect(checkpoint()).toBe(3)
 let paths=trial({...initial(2),removed:true},2)
 expect(traceProof(paths,'PBN')).toBe(false)
 paths=trial({...paths,parallel:true},2)
 expect(traceProof(paths,'PAN')).toBe(false)
 expect(traceProof(paths,'PBN')).toBe(true)
 paths.done=true
 book.set('Paths',paths)
 expect(checkpoint()).toBe(4)
 p.reflection='  '
 book.set('P',p)
 expect(checkpoint()).toBe(4)
 p.reflection='拆線時兩端同電勢，取走燈泡就相差三伏，另一盞仍發光。'
 book.set('P',p)
 // Earlier working notes alone cannot complete a newly observed comparison.
 const draft=book.request()
 expect(draft.confirm()).toBe(true)
 expect(checkpoint()).toBe(4)
 p.study.concluded=true
 book.set('P',p)
 const receipt=book.request()
 expect(checkpoint()).toBe(4)
 expect(receipt.confirm()).toBe(true)
 expect(checkpoint()).toBe(5)
 book.undo();expect(checkpoint()).toBe(4)
 book.redo();expect(checkpoint()).toBe(5)
 expect(book.open(empty,book.revision())).toBe(true)
 expect(checkpoint()).toBe(0)
 expect(book.open(receipt.text,book.revision())).toBe(true)
 expect(checkpoint()).toBe(5)
})
it('keeps the original prediction through edits and invalidates only readings that no longer match a capture',async()=>{
 const {initial,valid,solve,connect,snap}=await import(physics)
 const {takeCapture,recordReading,questionPassed}=await import(subject)
 const s=initial(0)
 s.guess='B will go out'
 takeCapture(s,0,snap(s))
 connect(s,'b','d')
 takeCapture(s,1,snap(s))
 for(const pair of ['ab','bd','db'])recordReading(s,pair[0],pair[1],solve(s).volts(...pair))
 s.study.choice=1
 s.guess=''
 expect(valid(s,0)).toBe(true)
 expect(questionPassed(s)).toBe(false)
 s.guess='I now think B stays lit.'
 expect(s.study.prediction).toBe('B will go out')
 expect(questionPassed(s)).toBe(true)
 takeCapture(s,1,snap(s))
 expect(questionPassed(s)).toBe(true)
 s.volts=1.5
 takeCapture(s,1,snap(s))
 expect(valid(s,0)).toBe(true)
 expect(s.study.probes).toEqual([])
 expect(s.study.choice).toBe(-1)
 takeCapture(s,0,snap(s))
 expect(s.study).toBeUndefined()
 expect(valid(s,0)).toBe(true)
})
it('repairs accidental changes before inviting the one intended disconnect',async()=>{
 const {direction}=await import('../lesson/'+'beacon.mjs')
 const {initial,connect,snap}=await import(physics)
 const {beginStudy}=await import(subject)
 const p=initial(0)
 p.guess='A and B will go out.'
 p.shots.push(snap(p))
 beginStudy(p)
 const next=()=>direction(1,3,null,p,null,true,{mode:'wire',first:''})
 expect(next().key).toBe('detach')
 connect(p,'a','c')
 expect(next().key).toBe('add')
 expect(next().x).toBe('A1')
 expect(next().y).toBe('B1')
 connect(p,'a','c')
 connect(p,'a','d')
 expect(next().key).toBe('remove')
 expect(next().y).toBe('B2')
})
it('explains equal potential and probe polarity only when the live board matches the measured gap',async()=>{
 const {initial,connect}=await import(physics)
 const {readingNote}=await import(subject)
 const p=initial(0)
 expect(readingNote(p,'ab')).toBeUndefined()
 connect(p,'b','d')
 expect(readingNote(p,'ab')).toBe('samePotential')
 expect(readingNote(p,'bd')).toBe('voltageGap')
 expect(readingNote(p,'db')).toBe('oppositeSign')
 expect(readingNote(p,'cd')).toBeUndefined()
 p.loose[0]=true
 expect(readingNote(p,'ab')).toBeUndefined()
})
