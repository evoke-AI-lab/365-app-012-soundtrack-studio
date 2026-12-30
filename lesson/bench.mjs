import {ids,solve} from './electrics.mjs'
const ends={p:[201,461],n:[389,461],a:[201,210],b:[389,210],c:[571,210],d:[759,210],u:[571,461],v:[759,461]}
export const tag=k=>({p:'+',n:'−',a:'A1',b:'A2',c:'B1',d:'B2',u:'S1',v:'S2'})[k]
const custom={
 ap:'M201 210H133Q108 210 108 235V436Q108 461 133 461H201',
 ac:'M201 210H173Q157 210 157 192V70Q157 46 181 46H501Q525 46 525 70V188Q525 210 546 210H571',
 bd:'M389 210H414Q438 210 438 234V295Q438 319 462 319H788Q811 319 811 296V227Q811 210 793 210H759',
 dv:'M759 210H852Q875 210 875 233V438Q875 461 852 461H759',
 nu:'M389 461H571',bc:'M389 210H571',np:'M389 461Q452 461 445 508Q440 554 386 553H185Q133 553 133 493Q133 461 201 461',
 ab:'M201 210C97 210 153 308 284 307S475 215 389 210',
 cd:'M571 210C460 210 513 303 655 306S843 216 759 210',
 uv:'M571 461C497 461 517 558 670 558S837 461 759 461'}
function wire(w){
 if(custom[w])return custom[w]
 const [[x,y],[a,z]]=[ends[w[0]],ends[w[1]]]
 const bend=x<300||x===571?-86:86,back=a<300||a===571?-86:86
 const mid=(y===z?y+(y===461?92:108):(y+z)/2)+ids.indexOf(w[0])*5
 return `M${x} ${y} C${x+bend} ${y} ${x+bend} ${mid} ${x+bend} ${mid} L${a+back} ${mid} Q${a+back} ${z} ${a} ${z}`
}
const arms=`<path d="M-94 0H94" stroke="#95a7ac" stroke-width="13"/><path d="M-94 -3H94" stroke="#dfe7e8" stroke-width="4"/><rect x="-73" y="-20" width="146" height="40" rx="10" fill="#182b30" stroke="#687979" stroke-width="2"/>`
function lamp(h,i,x,scheme,t,prefix){
 const r=h.power>1e-7,glow=Math.min(1,Math.pow(h.power/2.25,.32))
 if(h.loose)return `<g transform="translate(${x} 210)" class="bulb" data-a="bulb" data-v="${i}" role="button" tabindex="0" aria-label="${'AB'[i]} · ${t('已取下','out')}">
 <rect x="-65" y="-115" width="130" height="180" fill="transparent"/>
 <path d="M-94 0H-33M33 0H94" stroke="#a1cfc8" stroke-width="8" fill="none"/>
 <g stroke="#ffe2a8" stroke-width="5" fill="#123137"><circle cx="-33" r="9"/><circle cx="33" r="9"/></g>
 <path d="M-20-40V-48C-20-74-43-68-43-104C-43-159 43-159 43-104C43-68 20-74 20-48V-40Z" fill="none" stroke="#9dc5cb" stroke-width="4" stroke-dasharray="7 7"/>
 <text class="plate" y="${scheme?87:56}">${'AB'[i]} · ${t('已取下','out')}</text></g>`
 return `<g transform="translate(${x} 210)" class="bulb" data-a="bulb" data-v="${i}" role="button" tabindex="0" aria-label="${t('燈泡','Lamp')} ${'AB'[i]}">
 <rect x="-67" y="${scheme?-61:-160}" width="134" height="${scheme?154:220}" fill="transparent"/>
 ${scheme?`<path d="M-94 0H94"  stroke="#a1cfc8" stroke-width="5"/><circle r="56" fill="${r?'#ffca5a':'#1e4046'}" stroke="white" stroke-width="5"/>
 <path d="M-39-39 39 39M-39 39 39-39" stroke="${r?'#342616':'white'}" stroke-width="5"/>`:
 `${arms} <ellipse cy="-6" rx="51" ry="26" fill="url(#${prefix}silver)" stroke="#d4dfde" stroke-width="2"/>
 <g>
 <g fill="url(#${prefix}thread)" stroke="#10252a" stroke-width="2">${[0,1,2,3].map(k=>`<rect x="-30" y="${-49+k*9}" width="60" height="12" rx="6"/>`).join('')}</g>
 ${r?`<circle cy="-89" r="142" fill="url(#${prefix}halo)" opacity="${glow}" pointer-events="none"/>`:''}
 <path d="M-29-48C-29-70-56-69-56-106C-56-177 56-177 56-106C56-69 29-70 29-48Z" fill="url(#${prefix}glass)" stroke="${r?'#ffe0a1':'#93c1ca'}" stroke-width="2.8"/>
 <path d="M-43-108q3-21 22-31" stroke="#fff" stroke-width="8" opacity=".7" fill="none" stroke-linecap="round"/>
 <path d="M-10-49l-8-52M10-49l8-52" stroke="#758087" stroke-width="3"/>
 <path d="M-18-100l6-10 6 10 6-10 6 10 6-10 6 10" fill="none" stroke="${r?'#fffaa8':'#b4c2c4'}" stroke-linejoin="round" stroke-width="4"/>
 ${r?`<circle cy="-100" r="68" opacity="${glow}" fill="url(#${prefix}core)"/>`:''}</g>`}
 <text class="plate" y="${scheme?87:56}">${'AB'[i]}　${h.R} Ω</text>
 </g>`
}
function battery(s,scheme,prefix){
 return `<g transform="translate(295 461)" data-a="power" role="button" tabindex="0" aria-label="${s.volts} V">
 <rect x="-70" y="-76" width="140" height="176" fill="transparent"/>
 ${scheme?`<path d="M-94 0H-22M22 0H94M-22-48V48M-4-26V26M4-48V48M22-26V26" fill="none" stroke="white" stroke-width="6"/>`:
 `<rect x="-77" y="-72" width="154" height="125" fill="#0f1b21" stroke="#527580" stroke-width="3" rx="13"/>
 ${Array.from({length:s.volts/1.5},(_,k)=>`<g transform="translate(0,${(k-(s.volts/1.5-1)/2)*(s.volts===4.5?35:52)-7}) scale(1 ${s.volts===4.5?.71:1})"><rect x="-82" y="-8" width="15" height="16" fill="#d0d6d0" rx="3"/>
 <rect x="-69" y="-22" width="139" height="45" rx="7" fill="url(#${prefix}cell)"/>
 <path d="M-61-22h20v45h-21q-6 0-6-6v-32q0-7 7-7" fill="url(#${prefix}gold)"/>
 <text fill="#fff5d2" font-size="16" font-weight="800" x="-13" y="7">DD</text><path d="M11 -10h16l-7 8h10L14 12l4-10h-10Z" fill="#eaa52f"/></g>`).join('')}`}
 <text class="plate" y="92">${s.volts.toFixed(1)} V</text></g>`
}
export function bench(s,{focus='',second='',mode='wire',prefix='board',scheme=false,t,print=false}){
 const z=solve(s),ref='#'+prefix
 const stop=(a,b)=>`<stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/>`
 const gradient=(id,a,b)=>`<linearGradient id="${prefix+id}" x2="0%" y2="100%">${stop(a,b)}</linearGradient>`
 const stripes=(id,a,b,d)=>`<linearGradient id="${prefix+id}" x2="${d?1:0}" y2="${d?0:1}"><stop stop-color="${a}"/><stop offset=".32" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient>`
 const defs=`<defs>${gradient('silver','#edf2ee','#3d575c')}${gradient('glass','#a7d9ed55','#fff1bd24')}
 ${stripes('thread','#263539','#efead7',1)}${stripes('cell','#121a23','#506068')}${stripes('gold','#bd6314','#ffdf73')}
 <radialGradient id="${prefix}halo"><stop stop-color="#fff4b4"/><stop offset=".32" stop-color="#ffbb44" stop-opacity=".7"/><stop offset="1" stop-color="#ffa627" stop-opacity="0"/></radialGradient>
 <radialGradient id="${prefix}core"><stop stop-color="#fffef0"/><stop offset=".5" stop-color="#ffefb0" stop-opacity=".75"/><stop offset="1" stop-color="#ffc14b" stop-opacity="0"/></radialGradient>
 <pattern id="${prefix}grid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M0 0H30V30" stroke="#69bfb9" opacity=".12" fill="none"/><circle cx="0" cy="0" r="2.7" fill="#6bb4ad" opacity=".38"/></pattern></defs>`
 const cable=s.wires.map((w,i)=>{
  const path=wire(w),dir=z.flow[i],color=z.short?'#ff715f':w.includes('p')?'#f57450':w.includes('n')?'#64addd':'#5cc4af'
  return `<g class="cable" ${mode==='wire'?`data-a="wire" data-v="${w}" role="button" tabindex="0" aria-label="${t('移除導線','Remove wire')} ${tag(w[0])}–${tag(w[1])}"`:''} fill="none" stroke-linecap="round" stroke-linejoin="round">
   <path d="${path}" stroke="transparent" stroke-width="31"/><path stroke="#0b2225" stroke-width="18" d="${path}"/>
   <path stroke="${color}" stroke-width="${scheme?5:11}" d="${path}"/>
   ${Math.abs(dir)>1e-7&&!z.short?`<path class="charge" stroke="#faffeb" stroke-width="5" stroke-dasharray="2 31" d="${path}" style="animation-direction:${dir>0?'normal':'reverse'};animation-duration:${Math.max(.3,.18/Math.abs(dir))}s!important"/>`:''}</g>`
 }).join('')
 const toggle=`<g transform="translate(665 461)" data-a="switch" role="button" tabindex="0" aria-label="${t('開關','Switch')}" aria-pressed="${s.closed}">
 <rect x="-70" y="-82" width="140" height="180" fill="transparent"/>
 <path d="M-94 0H-52M52 0H94" stroke="#90b6ba" stroke-width="8"/>
 ${scheme?'':`<rect x="-76" y="-53" width="152" height="108" rx="16" fill="#10272c" stroke="#477178" stroke-width="3"/><rect x="-67" y="-43" width="134" height="86" rx="11" fill="#1e4144"/>`}
 <circle cx="52" r="14" fill="#f2c072"/><path d="M-52 0L52 ${s.closed?'0':'-60'}" stroke="#e8aa54" stroke-width="15" stroke-linecap="round"/><circle cx="-52" r="13" fill="#ebd097"/>
 ${scheme?'':`<rect x="25" y="${s.closed?-29:-89}" width="42" height="39" rx="9" fill="#d3593a" stroke="#ffb489" stroke-width="3"/>`}
 <text y="92" class="plate">S　${s.closed?t('閉合','Closed'):t('斷開','Open')}</text></g>`
 const ports=ids.map(k=>{
   const [x,y]=ends[k],a=focus===k||second===k
   const probe=a&&mode==='meter',red=k===focus,colour=probe?(red?'#ff8e76':'#e1edfa'):'#ffca57' 
   return `<g class="terminal" data-a="term" data-v="${k}" role="button" tabindex="0" aria-label="${tag(k)}" aria-pressed="${a}" transform="translate(${x},${y})">
    <circle r="35" fill="transparent"/><circle r="20" fill="#0c1a20" stroke="${a?'#ffce61':'#c2dedd'}" stroke-width="4"/><circle r="10" fill="${a?'#ffd26e':'#96c6bc'}"/>
    <text x="0" y="-31" font-size="20" font-weight="820" fill="#ebfaf7" stroke="#113136" paint-order="stroke" stroke-width="7" text-anchor="middle">${tag(k)}</text>
    ${a?`<circle r="27" stroke="${colour}" stroke-width="5" fill="none"/>`:''}
    ${probe?`<g pointer-events="none"><path d="M0 8V63" stroke="${colour}" stroke-width="9"/><circle cy="64" r="23" fill="${red?'#af2a1b':'#0a1924'}" stroke="${colour}" stroke-width="4"/><text y="75" fill="white" font-size="32" font-weight="800" text-anchor="middle">${red?1:2}</text></g>`:''}</g>`
 }).join('')
 return `<svg class="worktop" data-mode="${mode}" viewBox="0 0 960 610" role="group" aria-label="${t('電路實驗板','Circuit board')}" xmlns="http://www.w3.org/2000/svg">${defs}<rect width="960" height="610" fill="#123137"/><rect width="960" height="610" fill="url(${ref}grid)"/>
 ${cable}${battery(s,scheme,prefix)}${lamp({...z.lamps[0],loose:s.loose[0]},0,295,scheme,t,prefix)}${lamp({...z.lamps[1],loose:s.loose[1]},1,665,scheme,t,prefix)}${toggle}${ports}</svg>`
}
