import {exact,integer} from './work.mjs'
import {network} from './network.mjs'

export const width=1000,height=680,limit=16,maxLinks=36
export const bounds=d=>d?.wide?{width:2000,height:1360,limit:40,maxLinks:72}:{width,height,limit,maxLinks}
export const maxCells=4
export const values={B:[3,1.5,4.5,-1.5,-3,-4.5],L:[18,9,36],S:[false,true],R:[18,9,36,72],F:[24],J:[0],G:[36],H:[30],D:[1.8,2,2.2,2.8],Z:[150],P:[40],T:[28],V:[24]}
export const kinds=Object.keys(values)
// Ideal, isolated two-terminal switch modules. Only their settings are
// stored. A contact position is derived anew from each environment.
export const sensors={
 P:{key:'light',unit:'%',min:0,max:100,modes:['dark','bright']},
 T:{key:'temp',unit:' °C',min:-10,max:50,modes:['hot','cold']}
}
export const conditions=d=>d.env||{light:65,temp:24}
export const above=p=>p.mode==='bright'||p.mode==='hot'
export function closed(p,env){
 if(p.id[0]==='S')return p.value
 const value=env[sensors[p.id[0]].key]
 return above(p)?value>=p.value:value<=p.value
}
export const blank=()=>({parts:[],wires:[]})
export const example=()=>({
 parts:[{id:'B1',x:260,y:485,value:3},{id:'L1',x:500,y:140,value:18},{id:'S1',x:740,y:485,value:false}],
 wires:[['B1a','L1a'],['L1b','S1b'],['B1b','S1a']]
})
export const presets=['single','night','hot','lights','speed','alarm','signal','series','parallel','opposed','studio']
export const ledColour=v=>({1.8:'ledRed',2:'ledYellow',2.2:'ledGreen',2.8:'ledBlue'})[v]
export const maxResistance=200
// The three experiments share an easy-to-trace pair of branches. The
// series control sits on the positive side, shared by the two loads.
function controlled(key){
 const alarm=key==='alarm',lights=key==='lights'
 const control=alarm?'S1':'V1',a=key==='speed'?'L1':'D1',b=lights?'D2':alarm?'Z1':'F1'
 return {
  parts:[{id:control,x:275,y:530,value:alarm?false:24},{id:'B1',x:725,y:530,value:lights?4.5:3},
   {id:a,x:500,y:120,value:a==='D1'?1.8:18},{id:b,x:500,y:320,value:lights?2.8:alarm?150:24}],
  wires:[['B1a',control+'b'],[control+'a',b+'a'],[b+'a',a+'a'],[a+'b',b+'b'],[b+'b','B1b']]
 }
}
export function preset(key){
 if(key==='night'||key==='hot'){
  const light=key==='night',contact=light?'P1':'T1',output=light?'D1':'F1'
  return {env:{light:65,temp:24},parts:[
   {id:contact,x:265,y:510,value:light?40:28,mode:light?'dark':'hot'},
   {id:'B1',x:740,y:510,value:3},{id:output,x:500,y:150,value:light?2:24}],
   wires:[['B1a',contact+'b'],[contact+'a',output+'a'],[output+'b','B1b']]}
 }
 if(key==='wide')return {...blank(),wide:true}
 if(key==='blank')return blank()
 if(key==='single')return example()
 if(['lights','speed','alarm'].includes(key))return controlled(key)
 if(!presets.includes(key))return
 const tandem=[{id:'B1',x:285,y:535,value:3},{id:'B2',x:715,y:535,value:key==='opposed'?-3:3}]
 if(key==='signal')return {
  parts:[{id:'V1',x:330,y:90,value:12},{id:'D1',x:635,y:90,value:2.8},{id:'F1',x:635,y:240,value:24},
   {id:'B1',x:135,y:335,value:3},{id:'B2',x:870,y:335,value:3},
   {id:'S1',x:330,y:580,value:false},{id:'D2',x:635,y:430,value:1.8},{id:'Z1',x:635,y:580,value:150}],
  wires:[['B1b','B2a'],['B1a','V1a'],['V1b','D1a'],['D1a','F1a'],['D1b','F1b'],['F1b','B2b'],
   ['B1a','S1a'],['S1b','Z1a'],['Z1a','D2a'],['Z1b','D2b'],['B2b','D2b']]
 }
 if(key==='parallel')return {
  parts:[{id:'L1',x:500,y:110,value:18},{id:'B1',x:500,y:330,value:3},{id:'B2',x:500,y:550,value:3}],
  wires:[['L1a','B1a'],['B1a','B2a'],['L1b','B1b'],['B1b','B2b']]
 }
 if(key==='studio')return {
  parts:[...tandem,{id:'G1',x:285,y:120,value:36},{id:'F1',x:715,y:120,value:24},
   {id:'S1',x:285,y:330,value:false},{id:'H1',x:715,y:330,value:30}],
  wires:[['S1a','G1a'],['G1b','F1a'],['F1b','H1b'],['B1b','B2a'],['B1a','S1a'],['S1b','H1a'],['H1b','B2b']]
 }
 return {parts:[...tandem,{id:'L1',x:500,y:155,value:18}],wires:[['B1a','L1a'],['L1b','B2b'],['B1b','B2a']]}
}
export const pins=p=>p.id[0]==='J'?[p.id+'a']:[p.id+'a',p.id+'b']
export const getPart=(d,id)=>d.parts.find(p=>p.id===id)
export const owns=(pin,id)=>pin.slice(0,-1)===id
export const power=d=>d.parts.find(p=>p.id[0]==='B')
export const use=(d,pin)=>d.wires.filter(w=>w.includes(pin)).length
const clashes=(a,b)=>Math.abs(a.x-b.x)<230&&Math.abs(a.y-b.y)<150
const fit=(v,min,max)=>Math.min(max,Math.max(min,Math.round(v/5)*5))

// Coordinates, terminal identities and connections are independent. A move
// is one reversible edit and may never delete or reconnect a wire.
export function placement(parts,x,y,ignore,wide=false){
 const {width,height}=bounds({wide}),right=width-125,base=height-90
 const rest=parts.filter(p=>p.id!==ignore)
 const safe=q=>rest.every(p=>!clashes(p,q))
 const requested=Number.isFinite(x)&&Number.isFinite(y)
 const centre={x:fit(requested?x:width/2,125,right),y:fit(requested?y:height/2,90,base)}
 if(requested&&safe(centre))return centre
 const closest=points=>points.filter(safe).sort((a,b)=>Math.hypot(a.x-centre.x,a.y-centre.y)-Math.hypot(b.x-centre.x,b.y-centre.y))[0]
 const columns=wide?8:4
 const grid=Array.from({length:columns**2},(_,i)=>({x:125+250*(i%columns),y:fit(90+Math.floor(i/columns)*(height-180)/(columns-1),90,base)}))
 if(!requested){
  const point=closest(grid)
  if(point)return point
 }
 const xs=new Set([centre.x,125,right]),ys=new Set([centre.y,90,base])
 for(const p of rest){
  xs.add(fit(p.x-230,125,right));xs.add(fit(p.x+230,125,right))
  ys.add(fit(p.y-150,90,base));ys.add(fit(p.y+150,90,base))
 }
 return closest([...xs].flatMap(x=>[...ys].map(y=>({x,y}))))
}
export function add(d,kind,x,y){
 if(!kinds.includes(kind)||d.parts.length>=bounds(d).limit||kind==='B'&&d.parts.filter(p=>p.id[0]==='B').length>=maxCells)return
 // A tap on the original three-part example has no pointer location.
 // Put the fan below the lamp so its parallel branch is easy to follow.
 const aligned=kind==='F'&&x===undefined&&y===undefined&&d.parts.length===3&&example().parts.every(original=>{
  const p=getPart(d,original.id)
  return p&&p.x===original.x&&p.y===original.y
 })
 const point=aligned?placement(d.parts,500,325):placement(d.parts,x,y,undefined,d.wide)
 if(!point)return
 let i=1
 while(getPart(d,kind+i))i++
 const id=kind+i
 d.parts.push({id,...point,value:values[kind][0],...(sensors[kind]?{mode:sensors[kind].modes[0]}:{})})
 return id
}
export function move(d,id,x,y){
 const p=getPart(d,id),position=placement(d.parts,x,y,id,d.wide)
 if(!p||!position||p.x===position.x&&p.y===position.y)return false
 Object.assign(p,position)
 return true
}
export function remove(d,id){
 d.parts=d.parts.filter(p=>p.id!==id)
 d.wires=d.wires.filter(w=>!w.some(k=>owns(k,id)))
}
export function wire(d,a,b){
 const terminals=d.parts.flatMap(pins)
 if(a===b||!terminals.includes(a)||!terminals.includes(b))return false
 const i=d.wires.findIndex(w=>w.includes(a)&&w.includes(b))
 if(i!==-1)d.wires.splice(i,1)
 else if(d.wires.length<bounds(d).maxLinks)d.wires.push([a,b])
 else return false
 return true
}
export function validDesign(d){
 const {width,height,limit,maxLinks}=bounds(d),right=width-125,base=height-90
 const fields=d?.wide===true?['parts','wires','wide']:['parts','wires']
 if(d&&Object.hasOwn(d,'env')){
  if(!exact(d.env,['light','temp'])||!integer(d.env.light,0,100)||!integer(d.env.temp,-10,50))return false
  fields.push('env')
 }
 if(!exact(d,fields)||!Array.isArray(d.parts)||!Array.isArray(d.wires)||d.parts.length>limit||d.wires.length>maxLinks)return false
 const seen=new Set()
 for(const p of d.parts){
  if(typeof p?.id!=='string'||!/^[BLSRFJGHDZVPT](?:[1-9]|[1-3][0-9]|40)$/.test(p.id))return false
  const sensor=sensors[p.id[0]]
  if(!exact(p,sensor?['id','x','y','value','mode']:['id','x','y','value']))return false
  if(sensor&&(!sensor.modes.includes(p.mode)||!integer(p.value,sensor.min,sensor.max)))return false
  // The board limit counts parts, not ID suffixes. A surviving R17 must
  // keep its terminals after shrinking a once-full expanded board.
  if(seen.has(p.id)||(p.id[0]==='B'&&Number(p.id.slice(1))>maxCells)||(!sensor&&(p.id[0]==='V'?!integer(p.value,0,maxResistance):!values[p.id[0]].includes(p.value))))return false
  if(!integer(p.x,125,right)||!integer(p.y,90,base))return false
  seen.add(p.id)
 }
 if(d.parts.some((p,i)=>d.parts.slice(i+1).some(q=>clashes(p,q))))return false
 const known=new Set(d.parts.flatMap(pins)),pairs=new Set()
 for(const w of d.wires){
  if(!Array.isArray(w)||w.length!==2||w[0]===w[1]||!w.every(k=>known.has(k)))return false
  const pair=[...w].sort().join('/')
  if(pairs.has(pair))return false
  pairs.add(pair)
 }
 return true
}
export function circuit(d){
 const cells=d.parts.filter(p=>p.id[0]==='B')
 const sources=cells.map(p=>({positive:p.id+(p.value>0?'a':'b'),negative:p.id+(p.value>0?'b':'a'),volts:Math.abs(p.value)}))
 const links=d.wires.slice(),branches=[],switches=new Map()
 for(const p of d.parts){
  if('SPT'.includes(p.id[0])&&closed(p,conditions(d))){switches.set(p.id,links.length);links.push(pins(p))}
  const kind=p.id[0]
  if(kind==='V'&&p.value===0){switches.set(p.id,links.length);links.push(pins(p));continue}
  if('RLFGHV'.includes(kind))branches.push({id:p.id,w:pins(p),R:p.value})
  if(kind==='D')branches.push({id:p.id,w:pins(p),R:100,vf:p.value})
  if(kind==='Z')branches.push({id:p.id,w:pins(p),R:150,vf:1.5})
 }
 const result=network(d.parts.flatMap(pins),links,sources,branches,null)
 const {short,fault,volts}=result,loads={}
 const flow=result.flow.slice(0,d.wires.length)
 const amps=short?null:result.amps
 const totalPower=short?null:result.lamps.reduce((sum,h)=>sum+h.power,0)
 for(const item of result.lamps){
  loads[item.id]={voltage:item.voltage,signed:short?null:item.signed,amps:short?null:item.amps,power:short?null:item.power}
 }
 cells.forEach((p,i)=>{
  const current=result.supplyCurrents[i]
  const signed=current===null?null:Math.sign(p.value)*current
  const delivered=signed===null?null:-p.value*signed
  loads[p.id]={signed,voltage:volts(...pins(p)),amps:signed===null?null:Math.abs(signed),
   delivered,power:delivered===null?null:Math.abs(delivered)}
 })
 for(const p of d.parts)if('SPT'.includes(p.id[0])||switches.has(p.id)){
  const signed=short?null:switches.has(p.id)?result.flow[switches.get(p.id)]:0
  loads[p.id]={signed,amps:signed===null?null:Math.abs(signed),voltage:volts(...pins(p)),power:short?null:0}
  if(sensors[p.id[0]])loads[p.id].closed=switches.has(p.id)
 }
 return {short,fault,amps,loads,flow,volts,totalPower,sources,source:sources[0]??null,
  shared:!short&&cells.some(p=>loads[p.id].signed===null)}
}
