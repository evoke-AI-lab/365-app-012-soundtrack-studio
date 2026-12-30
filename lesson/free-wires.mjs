import {getPart,bounds} from './free-model.mjs'

// Terminal coordinates and routes are for drawing only. Electrical contact is
// defined exclusively by pairs of terminal IDs, even where two lines cross.
export const lead=82
const margin=106, top=69, bottom=78
export function terminal(d,pin,other){
 const p=getPart(d,pin.slice(0,-1)),joint=p.id[0]==='J'
 const sign=joint?(other&&getPart(d,other.slice(0,-1)).x<p.x?-1:1):pin.endsWith('a')?-1:1
 return {x:p.x+(joint?0:sign*lead),y:p.y,exit:p.x+sign*margin}
}
const sorted=xs=>[...new Set(xs)].sort((a,b)=>a-b)
const path=points=>{
 const list=[]
 for(const p of points){
  const a=list.at(-2),b=list.at(-1)
  if(b&&p.x===b.x&&p.y===b.y)continue
  if(a&&(a.x===p.x&&p.x===b.x||a.y===p.y&&p.y===b.y))list.pop()
  list.push(p)
 }
 let line=`M${list[0].x} ${list[0].y}`
 for(let i=1;i<list.length;i++){
  const a=list[i-1],b=list[i],c=list[i+1]
  if(!c)return line+`L${b.x} ${b.y}`
  const r=Math.min(18,Math.hypot(b.x-a.x,b.y-a.y)/2,Math.hypot(c.x-b.x,c.y-b.y)/2)
  line+=`L${b.x+Math.sign(a.x-b.x)*r} ${b.y+Math.sign(a.y-b.y)*r}Q${b.x} ${b.y} ${b.x+Math.sign(c.x-b.x)*r} ${b.y+Math.sign(c.y-b.y)*r}`
 }
 return line
}
// The corners of each component form a small rectilinear routing grid.
// Prefer straight runs, then free lanes. A shared endpoint is always legal.
// Cache geometry only. Switching, probing, changing voltage and language
// do not change paths. No learner data leaves this page or enters storage.
const cache=new Map()
export function routes(d){
 if(!d.wires.length)return []
 const key=JSON.stringify([!!d.wide,d.parts.map(p=>[p.id,p.x,p.y]),d.wires])
 if(cache.has(key))return cache.get(key)
 const lines=Object.freeze(plan(d))
 if(cache.size>=6)cache.delete(cache.keys().next().value)
 cache.set(key,lines)
 return lines
}
// Only the affected leads move during a drag on a busy board. Run the
// obstacle-aware router once, after release, rather than once per pixel.
export function follow(pad,d,id){
 for(const item of pad.querySelectorAll('.fb-cable')){
  const {from,to}=item.dataset
  if(from.slice(0,-1)!==id&&to.slice(0,-1)!==id)continue
  const a=terminal(d,from,to),b=terminal(d,to,from)
  const line=`M${a.x} ${a.y}C${a.exit} ${a.y} ${b.exit} ${b.y} ${b.x} ${b.y}`
  for(const segment of item.children)segment.setAttribute('d',line)
 }
}
function plan(d){
 const {width,height}=bounds(d)
 const xs=sorted([12,width-12,...d.parts.flatMap(p=>[p.x-margin,p.x+margin])])
 const ys=sorted([12,height-12,...d.parts.flatMap(p=>[p.y-top,p.y,p.y+bottom,Math.min(height-12,p.y+106)])])
 const nx=xs.length,count=nx*ys.length
 const id=(x,y)=>ys.indexOf(y)*nx+xs.indexOf(x)
 const coord=i=>({x:xs[i%nx],y:ys[Math.floor(i/nx)]})
 // Every rectangle boundary is a grid line. Mark edges intersecting
 // interiors, so searching a very full table never scans every part.
 const block=new Uint8Array(count*2),labels=new Uint8Array(count*2)
 for(const p of d.parts){
  const l=xs.indexOf(p.x-margin),r=xs.indexOf(p.x+margin)
  const t=ys.indexOf(p.y-top),b=ys.indexOf(p.y+bottom)
  for(let row=t;row<=b;row++)for(let col=l;col<=r;col++){
   const key=(row*nx+col)*2
   if(row>t&&row<b&&col<r)block[key]=1
   if(col>l&&col<r&&row<b)block[key+1]=1
  }
  for(let row=b;row<ys.length&&ys[row]<p.y+106;row++)
   for(let col=l;col<r;col++)labels[(row*nx+col)*2]=1
 }
 const used=new Uint8Array(count*2)
 const best=new Float64Array(count*2),prev=new Int32Array(count*2)
 const visited=new Uint8Array(count*2)
 // A* on two directions per node. A binary heap avoids repeated array
 // shifts when many long wires span a large table.
 const heap=[],priority=[]
 function push(state,rank){
  let i=heap.length
  while(i>0){
   const parent=(i-1)>>1
   if(priority[parent]<=rank)break
   heap[i]=heap[parent];priority[i]=priority[parent];i=parent
  }
  heap[i]=state;priority[i]=rank
 }
 function pop(){
  const head=heap[0],last=heap.pop(),rank=priority.pop()
  if(heap.length){
   let i=0
   for(let child=1;child<heap.length;child=2*i+1){
    if(child+1<heap.length&&priority[child+1]<priority[child])child++
    if(priority[child]>=rank)break
    heap[i]=heap[child];priority[i]=priority[child];i=child
   }
   heap[i]=last;priority[i]=rank
  }
  return head
 }
 function find(a,b){
  const start=id(a.exit,a.y)*2,goal=id(b.exit,b.y)
  heap.length=priority.length=0
  best.fill(Infinity);visited.fill(0);best[start]=0;prev[start]=-1
  push(start,0)
  while(heap.length){
   const here=pop(),at=here>>1
   if(visited[here])continue
   visited[here]=1
   if(at===goal){
    const points=[b]
    for(let h=here;h>=0;h=prev[h]){
     points.push(coord(h>>1))
     if(prev[h]>=0)used[Math.min(h>>1,prev[h]>>1)*2+(h&1)]=1
    }
    return path([...points,a].reverse())
   }
   const col=at%nx,row=Math.floor(at/nx)
   for(let k=0;k<4;k++){
    const dir=k&1
    if(k===0&&col===0||k===2&&col===nx-1||k===1&&row===0||k===3&&row===ys.length-1)continue
    const j=at+(k<2?-1:1)*(dir?nx:1),key=Math.min(at,j)*2+dir,next=j*2+dir
    if(visited[next]||block[key])continue
    const x=xs[j%nx],y=ys[Math.floor(j/nx)]
    const len=Math.abs(x-xs[col])+Math.abs(y-ys[row])
    const cost=best[here]+len+(labels[key]?85:0)+(dir===(here&1)?0:39)+(used[key]?len*.65+12:0)
    if(best[next]<=cost)continue
    best[next]=cost;prev[next]=here
    push(next,cost+Math.abs(x-b.exit)+Math.abs(y-b.y))
   }
  }
  return path([a,{x:a.exit,y:a.y},{x:a.exit,y:b.y},b])
 }
 return d.wires.map(([a,b])=>find(terminal(d,a,b),terminal(d,b,a)))
}
export function cables(d,result,label){
 return routes(d).map((line,i)=>{
  const flow=result.flow[i],lit=flow!==null&&Math.abs(flow)>1e-8
  const [a,b]=d.wires[i]
  return `<g class="fb-cable${lit?' carrying':flow===null&&!result.short?' uncertain':''}" data-flow="${flow??''}" data-from="${a}" data-to="${b}" data-a="fb-cut" data-v="${i}" role="button" tabindex="0" aria-label="${label(a,b)}">
   <path class="fb-insulation" d="${line}"/><path class="fb-strand" d="${line}"/>
   ${lit?`<path class="fb-flow" d="${line}" style="animation-direction:${flow<0?'reverse':'normal'};animation-duration:${(.06/Math.min(.3,Math.abs(flow))+.19).toFixed(2)}s"/>`:''}
   <path class="fb-hit" d="${line}"/></g>`
 }).join('')
}
