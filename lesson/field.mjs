import {above,sensors,circuit,getPart,validDesign,example,blank} from './free-model.mjs'
import {exact} from './work.mjs'

// A photograph is wired to labelled output sockets in the model. Extra
// components are allowed. Tests always interrogate the named loads themselves.
export const sites=['pier','glasshouse','cargo','shelter','camera','tunnel']
export const tasks=sites.flatMap(key=>[key,key+'2'])
export const locationOf=key=>key.replace(/2$/,'')
export const scenes={
 pier:{outputs:['D1'],colour:2},
 glasshouse:{outputs:['F1']},
 cargo:{outputs:['D1','Z1'],colour:1.8},
 shelter:{outputs:['H1','D1'],colour:2},
 camera:{outputs:['D1','Z1'],colour:2.2},
 tunnel:{outputs:['D1','F1'],colour:2}
}
export function outputs(key){
 const list=scenes[locationOf(key)].outputs
 return key==='shelter'||key==='camera'?list.slice(0,1):list
}
const part=(id,x,y,value,mode)=>({id,x,y,value,...(mode?{mode}:{})})
const switchAt=(id,value,mode)=>part(id,285,110,value,mode)
const led=value=>part('D1',715,110,value)
export function starter(key){
 if(!tasks.includes(key))return
 const site=locationOf(key),second=key.endsWith('2')
 const first=site==='pier'||site==='camera'||site==='tunnel'?'P1':'T1'
 const output=site==='glasshouse'?'F1':site==='shelter'?'H1':'D1'
 const parts=[part('B1',500,555,3)]
 const wires=[['B1a',first+'a'],[first+'b',output+'a'],[output+'b','B1b']]
 const env={light:65,temp:24}
 if(site==='pier'){
  parts.push(switchAt('P1',second?35:50,'dark'),led(2))
  if(second)parts.push(part('S1',285,330,false))
  env.light=40
 }
 if(site==='glasshouse'){
  parts.push(switchAt('T1',second?30:28,second?'hot':'cold'),part('F1',715,110,24))
  if(second){
   parts[1].x=205
   parts[2].x=795
   parts.push(part('V1',500,110,24))
   wires.splice(1,1,['T1b','V1a'],['V1b','F1a'])
  }
  env.temp=33
 }
 if(site==='cargo'){
  parts.push(switchAt('T1',-4,'hot'),led(1.8),part('Z1',715,330,150))
  if(second){
   parts.push(part('S1',285,330,true))
   wires.push(['T1b','S1a'],['Z1b','D1b'])
  }else wires.push(['T1b','Z1a'])
  env.temp=-2
 }
 if(site==='shelter'){
  parts.push(switchAt('T1',14,second?'cold':'hot'),part('H1',715,110,30))
  if(second)parts.push(part('D1',715,330,2))
  env.temp=10
 }
 if(site==='camera'){
  parts.push(switchAt('P1',second?60:40,second?'bright':'dark'),led(2.2))
  if(second){
   parts.push(part('T1',285,330,30,'hot'),part('Z1',715,330,150))
   wires.push(['P1b','T1a'],['Z1b','D1b'])
   env.temp=34
  }
 }
 if(site==='tunnel'){
  parts.push(part('P1',285,95,30,'dark'),part('D1',715,95,2),
    part('T1',285,405,32,'hot'),part('F1',715,405,24))
  wires.push(['B1a','T1a'],['F1b','B1b'])
  if(second)wires.push(['T1b','F1a'])
  env.light=55;env.temp=34
 }
 return {parts,wires,env}
}

// Vary only the specified inputs. Manual switches stay exactly as the pupil
// left them, except when the task explicitly calls for both S1 positions.
const climates={
 pier:[[0,22],[35,24],[36,24],[100,37]],
 glasshouse:[[5,12],[65,27],[65,28],[90,41]],
 glasshouse2:[[10,20],[65,29],[65,30],[15,40]],
 cargo:[[0,-10],[65,-5],[65,-4],[100,5]],
 shelter:[[85,-2],[65,14],[65,15],[0,35]],
 camera:[[0,20],[59,24],[60,24],[100,40]],
 camera2:[[59,29],[59,30],[60,29],[60,30],[85,36],[15,40]],
 tunnel:[[30,31],[31,31],[30,32],[31,32],[5,39],[95,22]]
}
// A whole weather interval is electrically identical until a contact or a
// required output changes. Independently cross those intervals, including
// both manual positions. One hidden counterexample is enough for feedback.
function intervals(key,d){
 const inputs={light:new Set([0]),temp:new Set([-10])}
 const edges={pier:[36],glasshouse:[null,key==='glasshouse2'?30:28],cargo:[null,-4],
  shelter:[null,15],camera:[60,key==='camera2'?30:null],tunnel:[31,32]}[locationOf(key)]
 if(edges[0]!=null)inputs.light.add(edges[0])
 if(edges[1]!=null)inputs.temp.add(edges[1])
 for(const p of d.parts){
  const control=sensors[p.id[0]]
  if(!control)continue
  const at=p.value+(above(p)?0:1)
  if(at<=control.max)inputs[control.key].add(at)
 }
 return [...inputs.light].flatMap(l=>[...inputs.temp].map(t=>[l,t]))
}
function cases(key,extra){
 const site=locationOf(key)
 const all=extra||climates[key]||climates[site]
 const manual=key==='pier2'||key==='cargo2'
 return all.flatMap(([light,temp])=>(manual?[false,true]:[null]).map(override=>{
  const night=light<=35,hot=temp>=-4,cold=temp<=14,day=light>=60,vent=temp>=32
  const want={
   pier:[night||!!override],glasshouse:[temp>=(key==='glasshouse2'?30:28)],
   cargo:[hot,hot&&override!==false],shelter:[cold,cold],camera:[day,day&&temp>=30],
   tunnel:[light<=30||key==='tunnel2'&&vent,vent]
  }[site].slice(0,outputs(key).length)
  return {light,temp,override,want}
 }))
}
export function simulate(d,row){
 const {light,temp,override}=row
 return {...d,env:{light,temp},parts:override===null?d.parts:d.parts.map(p=>p.id==='S1'?{...p,value:override}:p)}
}
export function inspect(key,d){
 const leads=outputs(key),target=scenes[locationOf(key)]
 const read=probe=>{
  const test=simulate(d,probe),r=circuit(test)
  const ma=leads.map(id=>{
   const v=r.loads[id]?.signed
   return v==null?null:Math.round(1e6*v)/1e3
  })
  const issue=r.fault||(probe.override!==null&&!getPart(d,'S1')?'missingSwitch':'')||
   leads.map((id,i)=>{
    const load=r.loads[id],amp=load?.signed
    if(!load)return 'missingOutput'
    if(id==='D1'&&getPart(d,id).value!==target.colour)return 'wrongColour'
    if(id==='F1'&&amp<0)return 'wrongDirection'
    if(!!load.amps!==probe.want[i])return 'mismatch'
    if(key==='glasshouse2'&&probe.want[i]&&(amp<.08-1e-10||amp>.09+1e-10))return 'outOfRange'
    return ''
   }).find(Boolean)||''
  return {...probe,ma,issue}
 }
 const rows=cases(key).map(read)
 if(rows.every(r=>!r.issue)){
  for(const probe of cases(key,intervals(key,d))){
   const result=read(probe)
   if(result.issue){rows.push(result);break}
  }
 }
 return {rows,pass:rows.every(row=>!row.issue)}
}

// Keep one separate draft per assignment plus the original free workspace.
// A successful measurement stores its tested circuit, never a victory flag.
export function selectTask(s,key){
 const field=structuredClone(s.field||{active:'',desk:blank(),drafts:{},proofs:{}})
 if(key===field.active)return s
 const old=s.design||example()
 if(field.active)field.drafts[field.active]=old
 else field.desk=old
 const design=key?field.drafts[key]||starter(key):field.desk
 field.active=key
 if(key)delete field.drafts[key]
 else field.desk=blank()
 return {...s,design,field}
}
const recorded=rows=>rows.map(({light,temp,override,ma})=>({light,temp,override,ma}))
export function testTask(s){
 const key=s.field?.active
 if(!key)return null
 const result=inspect(key,s.design)
 if(!result.pass)return null
 const proof={design:structuredClone(s.design),rows:recorded(result.rows)}
 return {...s,field:{...s.field,proofs:{...s.field.proofs,[key]:proof}}}
}
// Each notebook edit is checked. Memoise only a validated, byte-identical
// experiment. Never trust the row count, readings, or labels in a file.
const validated=new Map()
function validProof(key,proof){
 if(!exact(proof,['design','rows'])||!validDesign(proof.design)||!Array.isArray(proof.rows))return false
 const token=JSON.stringify(proof.design)
 let rows=validated.get(key)
 if(rows?.token!==token){
  const result=inspect(key,proof.design)
  if(!result.pass)return false
  rows={token,rows:recorded(result.rows)}
  validated.set(key,rows)
 }
 return proof.rows.length===rows.rows.length&&rows.rows.every((r,i)=>{
  const q=proof.rows[i]
  return exact(q,['light','temp','override','ma'])&&q.light===r.light&&q.temp===r.temp&&q.override===r.override&&
   Array.isArray(q.ma)&&q.ma.length===r.ma.length&&q.ma.every((v,j)=>v===r.ma[j])
 })
}
const entries=(record,valid)=>!!record&&typeof record==='object'&&!Array.isArray(record)&&
  Object.keys(record).every(key=>tasks.includes(key)&&valid(key,record[key]))
export function validField(field){
 return !!(exact(field,['active','desk','drafts','proofs'])&&(field.active===''||tasks.includes(field.active))&&
  validDesign(field.desk)&&entries(field.drafts,(key,d)=>key!==field.active&&validDesign(d))&&entries(field.proofs,validProof))
}
export function sameBuild(key,a,b){
 const signature=d=>JSON.stringify([d.parts.map(p=>[p.id,p.mode,p.id==='S1'&&['pier2','cargo2'].includes(key)?null:p.value]),d.wires])
 return signature(a)===signature(b)
}
