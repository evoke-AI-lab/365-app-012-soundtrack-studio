// A forward module obeys I = max(0, (Vleft − Vright − Vf) / R).
// Use a constrained branch-current solve: Kirchhoff's current law is
// maintained, with I >= 0 on each one-way branch. No artificial leakage
// resistor establishes a reference for terminals behind a dark LED.
const eps=1e-11

function islands(roots,edges){
 const parent=new Map(roots.map(x=>[x,x]))
 const island=x=>parent.get(x)===x?x:island(parent.get(x))
 for(const {l,r} of edges)parent.set(island(l),island(r))
 return island
}

// Solve the ordinary positive-resistance network on the free branches.
// One reference per connected component removes the zero eigenvalues.
function linear(roots,edges,bias){
 const island=islands(roots,edges)
 const unknown=roots.filter(k=>island(k)!==k)
 const index=new Map(unknown.map((k,i)=>[k,i])),n=unknown.length
 const offset=new Map(roots.map(k=>[k,0]))
 const rows=unknown.map(()=>new Float64Array(n+1))
 function stamp(from,to,g,drop){
  const row=rows[index.get(from)]
  if(!row)return
  row[index.get(from)]+=g
  if(index.has(to))row[index.get(to)]-=g
  row[n]-=g*drop
 }
 for(const {l,r,R,w,vf=0} of edges){
  const drop=bias.get(w[0])-bias.get(w[1])-vf
  stamp(l,r,1/R,drop);stamp(r,l,1/R,-drop)
 }
 for(let i=0;i<n;i++){
  const scale=rows[i][i]
  for(let j=i;j<=n;j++)rows[i][j]/=scale
  for(let k=0;k<n;k++)if(k!==i&&rows[k][i]){
   const g=rows[k][i]
   for(let j=i;j<=n;j++)rows[k][j]-=rows[i][j]*g
  }
 }
 unknown.forEach((k,i)=>offset.set(k,rows[i][n]))
 const drop=h=>offset.get(h.l)+bias.get(h.w[0])-offset.get(h.r)-bias.get(h.w[1])
 return {island,offset,drop}
}

// An off module imposes x(left island) − x(right island) <= Vf − drop.
// A negative cycle violates this system of difference inequalities. Open
// that entire path together, including any series of currently dark LEDs.
function constraints(roots,state,off){
 const {island,drop}=state
 const heads=roots.filter(x=>island(x)===x)
 const index=new Map(heads.map((x,i)=>[x,i]))
 const at=k=>index.get(island(k))
 const links=off.map(h=>({h,a:at(h.r),b:at(h.l),c:h.vf-drop(h)}))
 const n=heads.length,pred=[],dist=new Float64Array(n)
 let last
 for(let step=0;step<n;step++){
  last=-1
  for(const link of links){
   const {a,b,c}=link
   if(dist[b]>dist[a]+c+eps){
    dist[b]=dist[a]+c;pred[b]=link;last=b
   }
  }
  if(last<0)break
 }
 if(last>=0){
  for(let k=0;k<n;k++)last=pred[last].a
  const start=last,cycle=[]
  do{cycle.push(pred[last].h);last=pred[last].a}while(last!==start)
  return {cycle}
 }
 return {at,dist,links,n}
}

// Very occasionally a chain at exactly the sum of the turn-on voltages
// fixes an intermediate potential without any current. Opposite, tight
// bounds identify just those differences. All other floating probes read null.
function references(roots,state,{at,dist,links,n}){
 const upper=Array.from({length:n},(_,i)=>{
  const row=new Float64Array(n).fill(Infinity)
  row[i]=0
  return row
 })
 for(const {a,b,c} of links)upper[a][b]=Math.min(upper[a][b],c)
 for(let k=0;k<n;k++)for(let i=0;i<n;i++)if(Number.isFinite(upper[i][k])){
  for(let j=0;j<n;j++)upper[i][j]=Math.min(upper[i][j],upper[i][k]+upper[k][j])
 }
 const offset=new Map(roots.map(k=>[k,state.offset.get(k)+dist[at(k)]]))
 const known=(a,b)=>upper[at(a)][at(b)]+upper[at(b)][at(a)]<1e-9
 return {offset,known}
}

export function operatingPoint(roots,edges,bias){
 const modules=edges.filter(h=>h.vf)
 if(!modules.length){
  const {island,offset}=linear(roots,edges,bias)
  return {offset,known:(a,b)=>island(a)===island(b)}
 }
 // The convex objective is sum(R I² / 2 + (Vf − bias drop) I).
 // Start with all unilateral currents at their lower bound, then release
 // improving cycles. If a trial current goes negative, move only as far
 // as the first zero and clamp that branch again.
 const enabled=new Set(),currents=new Map()
 const free=()=>edges.filter(h=>!h.vf||enabled.has(h))
 const off=()=>modules.filter(h=>!enabled.has(h))
 for(let pass=0;pass<16*modules.length**2+32;pass++){
  const state=linear(roots,free(),bias)
  let step=1,block=null
  const trial=new Map()
  for(const h of enabled){
   const prev=currents.get(h)??0
   const next=(state.drop(h)-h.vf)/h.R
   trial.set(h,next)
   if(next>=-1e-13)continue
   const fraction=prev/(prev-next)
   if(fraction<step){step=fraction;block=h}
  }
  for(const [h,next] of trial){
   const prev=currents.get(h)??0
   currents.set(h,Math.max(0,prev+step*(next-prev)))
  }
  if(block){
   enabled.delete(block);currents.delete(block)
   continue
  }
  const check=constraints(roots,state,off())
  if(check.cycle){
   for(const h of check.cycle)enabled.add(h)
   continue
  }
  // Only conducting modules constrain voltage by equality. Recompute
  // islands after releasing zero-current ties before reporting any probes.
  for(const h of enabled)if(currents.get(h)<=1e-13)enabled.delete(h)
  const final=linear(roots,free(),bias)
  const limits=constraints(roots,final,off())
  if(!limits.cycle)return references(roots,final,limits)
  for(const h of limits.cycle)enabled.add(h)
 }
 // Never present estimated readings as measured values.
 return null
}
