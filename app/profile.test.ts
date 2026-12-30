import {it,expect} from 'vitest'
const file='../lesson/electrics.mjs'
it('solves series and parallel and does not mutate a capture',async()=>{
 const {initial,snap,solve,connect}=await import(file)
 const p=initial(0),s=initial(1),before=snap(p)
 expect(solve(p).amps).toBeCloseTo(1/3)
 expect(solve(s).amps).toBeCloseTo(1/12)
 expect(solve(p).lamps[0].power).toBeCloseTo(.5)
 expect(solve(s).lamps[0].power).toBeCloseTo(.125)
 p.loose[0]=true
 expect(before.loose[0]).toBe(false)
 expect(solve(p).lamps[1].power).toBeCloseTo(.5)
 s.ohms[1]=36
 expect(solve(s).volts('d','c')).toBeCloseTo(-2)
 expect(solve(s).lamps[1].amps).toBeCloseTo(solve(s).lamps[0].amps)
 s.closed=false
 expect(solve(s).amps).toBe(0)
 expect(Math.abs(solve(s).volts('v','u'))).toBe(3)
 const empty=initial(3)
 expect(solve(empty).volts('p','b')).toBe(null)
 expect(connect(empty,'p','p')).toBe(false)
 connect(empty,'p','n')
 expect(solve(empty).short).toBe(true)
})
it('locates each hidden break and repairs it',async()=>{
 const {initial,solve}=await import(file)
 for(const i of [0,1,2]){
 const s=initial(2);s.fault=i
 const [a,b]=['ab','cd','uv'][i]
 expect(Math.abs(solve(s).volts(a,b))).toBe(3)
 s.fixed=true
 expect(solve(s).amps).toBeCloseTo(1/12)
 }
})

it('tracks fair comparisons and does not mistake wire order for a new circuit',async()=>{
 const {initial,contrastShots,snap,valid}=await import(file)
 const s=initial(0),other=snap(s)
 other.wires.reverse()
 expect(contrastShots(s,other).different).toEqual([])
 other.loose[0]=true
 const result=contrastShots(s,other)
 expect(result.different).toEqual(['connection0'])
 expect(result.paired[1].deltaPower).toBeCloseTo(0)
 expect(result.paired[0].deltaPower).toBeCloseTo(-.5)
 other.volts=4.5
 expect(contrastShots(s,other).different).toHaveLength(2)
 other.wires.push('np')
 expect(contrastShots(s,other).current).toBeNull()
 expect(valid({...s,wires:null},0)).toBe(false)
})

