import {overlay} from './lens.mjs'
import {observe,materials} from './profile.mjs'
// The light is mapped to power, and the spacing/time of the dots to conventional current.
// Each connected conductor is animated concurrently. No dot is consumed at a lamp.
const names=['A','B']
function grad(id,c1,c2,c3){return `<linearGradient id="${id}" x1="0%" y1="0%" x2="0%" y2="100%"><stop stop-color="${c1}"/><stop offset=".37" stop-color="${c2}"/><stop offset="1" stop-color="${c3}"/></linearGradient>`}
function defs(){
 return `<defs>
 <pattern width="34" height="34" patternUnits="userSpaceOnUse" id="mg-grid"><path stroke="#609896" opacity=".18" d="M0 0H34V34" fill="none"/><circle cx="1" cy="1" r="2.4" fill="#91bfbc" opacity=".44"/></pattern>
 ${grad('mg-cell','#535f66','#2a3e49','#101c2b')}${grad('mg-copper','#b95a27','#ffc178','#743015')}${grad('mg-silver','#a3afbb','#fff7df','#536873')}${grad('mg-metal','#a0edc7','#53bca0','#19655e')}${grad('mg-handle','#feb75e','#ff8154','#ba381b')}
 <radialGradient id="mg-glass" fx="19%" fy="17%" r="85%"><stop stop-color="#dfffff" stop-opacity=".36"/><stop offset=".6" stop-color="#c8f7ff" stop-opacity=".04"/><stop offset=".92" stop-color="#83b3c6" stop-opacity=".22"/><stop offset="1" stop-color="#c2fcff" stop-opacity=".46"/></radialGradient>
 <radialGradient id="mg-heat"><stop stop-color="#ffffea"/><stop offset=".17" stop-color="#fff9b3"/><stop offset=".31" stop-color="#ffd955" stop-opacity=".8"/><stop offset=".6" stop-color="#ffc444" stop-opacity=".21"/><stop offset="1" stop-color="#ff9222" stop-opacity="0"/></radialGradient>
 <radialGradient id="mg-board"><stop stop-color="#1a3e49"/><stop offset="1" stop-color="#0a1d2c"/></radialGradient>
 </defs>`
}
const caption=(x,y,label,col='#c5eeef',size=21)=>`<text text-anchor="middle" x="${x}" y="${y}" fill="${col}" font-size="${size}" font-weight="690">${label}</text>`
const hit=(cmd,txt,children,disabled=false)=>disabled?children:`<g role="button" data-a="${cmd}" tabindex="0" aria-label="${txt}" class="mg-hit">${children}</g>`
const screw=(x,y,lit=false)=>`<g transform="translate(${x} ${y})"><circle r="16" cy="3" fill="#081b23"/><circle r="13" fill="url(#mg-silver)" stroke="${lit?'#ffe18e':'#82989f'}" stroke-width="3"/><path d="m-5 5 10-10" stroke="#40515b" stroke-width="4" stroke-linecap="round"/></g>`
function dot(path,amps,opts,thin=0){
 if(amps<.00001||!opts.show)return ''
 return `<path d="${path}" stroke="#fff7bc" fill="none" class="mg-sparks" stroke-width="${thin?5:8}" stroke-dasharray="1 32" stroke-linecap="round" style="animation-duration:${.59/(amps*6)}s!important;animation-play-state:${opts.hold?'paused':'running'};animation-delay:-${opts.tick*.07}s" pointer-events="none"/>`
}
function wire(path,amps,opts,colour='#53c8ad'){
 const common='fill="none" stroke-linecap="round" stroke-linejoin="round"'
 return `<g ${common}><path d="${path}" stroke="#04101a" stroke-width="22" transform="translate(0 5)"/><path d="${path}" stroke="${colour}" stroke-width="15"/><path d="${path}" stroke="#ffffff" opacity=".22" stroke-width="3" transform="translate(0 -4)"/>${dot(path,amps,opts)}</g>`
}
function light(x,y,h,k,scale,opts,removed=false){
 const t=opts.t,live=h.power>1e-6,hot=live?'#ffd460':'#648389'
 const filament='M-24 -31L-33 -101L-25 -111L-16 -98L-8 -111L0 -98L8 -111L16 -98L25 -111L33 -101L24 -31'
 return `<g transform="translate(${x} ${y}) scale(${scale})"><rect x="-96" y="-27" rx="14" width="192" height="61" fill="#071620"/><rect x="-94" y="-31" rx="15" width="188" height="56" fill="#385465" stroke="#6e8a93" stroke-width="2"/>
  <path d="M-79 -3H-31M31 -3H79" stroke="url(#mg-silver)" stroke-width="14"/>
  <ellipse cy="1" rx="56" ry="23" fill="#1c2934" stroke="#667578" stroke-width="5"/>
  ${screw(-79,0,live)}${screw(79,0,live)}
  ${removed?'':dot('M-77 0H-27L-24 -32M24 -32L27 0H77',h.amps,opts,1)}
  <g transform="translate(0 ${removed?-50:0}) scale(${removed?.80:1})" opacity="${removed?.46:1}">
  <path d="M-31-38C-33-64-75-70-75-115C-75-211 75-211 75-115C75-70 33-64 31-38Z" fill="url(#mg-glass)" stroke="${live?'#fff5bf':'#8ea8b4'}" stroke-width="3"/>
  <path d="M-58-113Q-58-151-23-164M30-162L41-154" stroke="#e5ffff" stroke-width="9" stroke-opacity=".66" fill="none" stroke-linecap="round"/>
  <path d="M-12-38V-82Q0-91 12-82V-38" fill="#a6d5dd" opacity=".55"/>
  <path d="${filament}" stroke="${hot}" stroke-width="5" stroke-linejoin="round" fill="none"/>
  <rect x="-37" y="-53" width="74" height="49" rx="10" fill="#2b3841"/>
  ${Array.from({length:4},(_,j)=>`<rect x="-37" y="${-51+j*11}" width="74" height="11" rx="5" fill="url(#mg-silver)" transform="rotate(-4)"/>`).join('')}
  ${live?`<circle cy="-104" r="154" fill="url(#mg-heat)" opacity="${Math.min(1,Math.sqrt(h.power/.5))}"/><path d="M-31-103L-24-111L-16-99L-8-111L0-99L8-111L16-99L24-111L32-103" stroke="#fff" stroke-width="5" fill="none"/>`:''}
  ${dot(filament,h.amps,opts,1)}</g>
  ${caption(0,61,names[k]+' · '+(removed?t('已取下','out'):live?t('亮','lit'):t('不亮','off')),live?'#ffe599':'#d4e2ed',25)}</g>`
}
function cell(x,y,scale,opts){
 return `<g transform="translate(${x} ${y}) scale(${scale})"><rect x="-89" y="-29" width="182" height="79" rx="15" fill="#061622"/><rect x="-98" y="-14" width="22" height="29" rx="6" fill="url(#mg-silver)"/><rect x="-86" y="-37" width="174" height="76" rx="8" fill="url(#mg-cell)" stroke="#667681" stroke-width="2"/>
 <path d="M-81-37H-37V39H-81Q-86 39-86 34V-32Q-86-37-81-37" fill="url(#mg-copper)"/><path d="M-41-37V38" stroke="#ffe6a0" stroke-width="3"/>
 <path d="M-71 0h19m-10-10v20M52 0h18" stroke="white" stroke-width="5" stroke-linecap="round"/>${caption(6,9,'3 V','#fff7ca',27)}
 ${caption(0,79,opts.t('電池組','Battery'),'#bcd3dc',22)}</g>`
}
export function object(k){
 return [
 '<g fill="none" stroke="url(#mg-silver)" stroke-width="9" stroke-linecap="round"><path d="M-27 13h76q31 0 31-24t-31-24h-94q-34 0-34 32t34 32h89"/><path d="M-28 13q-21 0-21-14t21-14h59"/></g>',
 '<rect x="-76" y="-31" width="152" height="65" fill="#bd9290" rx="10"/><rect x="-76" y="-36" width="152" height="59" fill="#fff0d9" rx="10"/><path d="M-39-36h80v60h-80Z" fill="#ed795f"/><path d="M-28-8h59" stroke="#fff0d9" stroke-width="8"/>',
 '<path d="M-80-28-25-23 0-30 42-21 82-27 78 25 19 22-25 31-84 23Z" fill="url(#mg-silver)"/><path d="M-75-9-39 12-19-19 11 17 50-19 77 6M-55-25-44 24 5-22 15 19 70-22" stroke="#6d8391" fill="none" stroke-width="2"/>',
 '<rect x="-90" y="-27" width="180" height="54" fill="#8cdcea" stroke="#95ecf0" stroke-width="2" rx="6"/>'+Array.from({length:19},(_,i)=>`<path d="M${-81+9*i} -26v${i%3?11:21}" stroke="#123145" stroke-width="2"/>`).join('')
 ][k]
}
export function exhibit(s,i,opts){
 const t=opts.t,z=observe(s,i),amps=z.amps,hot='#e67951',cold='#509ccd',on=amps>0
 const title=i===0?t('點亮一盞燈','One lamp'):i===1?t('搭橋測試','Bridge test'):s.parallel?t('並聯 · 兩條路','Parallel · two paths'):t('串聯 · 一條路','Series · one path')
 const wireTo=(p,a,col)=>wire(p,a,opts,col)
 const lamp=(x,y,k,f)=>light(x,y,z.lamps[k],k,f,opts,s.removed&&k===0)
 let art=''
 if(i<2){
  art+=wireTo('M148 397H109Q76 397 76 364V267Q76 231 113 231H350',amps,hot)
  art+=wireTo('M510 231H714Q760 231 760 275V351Q760 397 714 397H668',amps,cold)
  art+=wireTo('M498 397H388Q375 397 366 398L'+(s.returnWire?'323 397':'351 450'),amps,cold)+screw(323,397,on)
  art+=lamp(430,231,0,1)
  art+=cell(235,397,1,opts)
  if(i===0){
   art+=hit('lead',t('拔去或接回右側導線','Plug or unplug the return wire'),`<rect x="294" y="364" width="105" height="91" fill="transparent"/><g transform="translate(${s.returnWire?'327 397':'351 437'})"><rect x="-8" y="-17" width="43" height="34" rx="9" fill="url(#mg-metal)" stroke="#b6f8d4" stroke-width="2"/><path d="M4-9v18M12-9v18M20-9v18" stroke="#286856" stroke-width="4"/></g>${s.returnWire?'':'<circle cx="325" cy="397" r="21" stroke="#ffb382" stroke-dasharray="4 4" stroke-width="4" fill="none"/>'}`)
   const h=s.closed?397:335,path=`M668 397L498 ${h}`
   art+=hit('toggle',t('切換開關','Toggle switch'),`<rect x="454" y="349" width="259" height="95" rx="19" fill="#091820"/><rect x="457" y="343" width="250" height="93" rx="19" fill="#29424b" stroke="#57767a" stroke-width="2"/>
   <circle cx="498" cy="397" r="22" fill="#efac58"/><path d="${path}" stroke="#f0b051" stroke-width="23" stroke-linecap="round"/><path d="${path}" transform="translate(0 -6)" stroke="#ffe7ae" stroke-width="5" stroke-linecap="round"/>
   <rect x="470" y="${h-30}" width="56" height="44" rx="12" stroke="#ffbf85" stroke-width="2" fill="url(#mg-handle)"/>
   ${dot(path,amps,opts)}${screw(668,397,on)}
   ${caption(581,476,s.closed?t('閉合','Closed'):t('按下開關','Close switch'),s.closed?'#a9e7c7':'#ffc16a',23)}`)
  }else{
   art+=hit('bridge',s.closed?t('取出物件','Remove object'):t('放上接點','Test object'),`<rect x="481"  y="358" width="202" height="78" rx="13" fill="#1c3540" stroke="#6f898c" stroke-width="3" stroke-dasharray="5 5"/>
   ${s.closed?`<g transform="translate(584 397)">${object(s.pick)}</g>${dot('M668 397L498 397',amps,opts)}`:caption(582,405,t('等待測試','Ready'),'#ffe59f')}
   ${screw(498,397,on)}${screw(668,397,on)}${caption(584,473,s.closed?t(...materials[s.pick]):t('兩個接點','Two contacts'))}`)
  }
  if(on&&opts.show)art+='<path d="M60 333 76 309 92 333M744 312l16 24 16-24" stroke="#fff5ce" stroke-width="6" fill="none" stroke-linejoin="round"/>'
 }else{
  const l=s.parallel?155:235,mid=s.parallel?362:235
  art+=wireTo(`M345 467H116Q86 467 86 437V${mid}`,amps,hot)
  art+=wireTo(`M779 ${mid}V431Q779 467 743 467H511`,amps,cold)
  if(s.parallel){
   art+=wireTo('M86 362V185Q86 155 116 155H370',z.lamps[0].amps,hot)
   art+=wireTo('M489 155H749Q779 155 779 185V362',z.lamps[0].amps,cold)
   art+=wireTo('M86 362H370',z.lamps[1].amps,hot)
   art+=wireTo('M489 362H779',z.lamps[1].amps,cold)+screw(86,362,on)+screw(779,362,on)
  }else{
   art+=wireTo('M86 235H187',amps,hot)+wireTo('M345 235H515',amps,'#60b39e')+wireTo('M673 235H779',amps,cold)
  }
  art+=hit('take',t('拿走或裝回 A','Take out or refit A'),lamp(s.parallel?430:266,l,0,s.parallel?.72:1))
  art+=lamp(s.parallel?430:594,mid,1,s.parallel?.72:1)
  art+=cell(430,467,.91,opts)
  if(on&&opts.show){
   const arrow=(x,y)=>`<path d="M${x-13} ${y-15}l18 15-18 15" stroke="#fff5ce" stroke-width="6" fill="none" stroke-linejoin="round" pointer-events="none"/>`
   art+=s.parallel?(s.removed?'':arrow(231,155))+arrow(231,362)+arrow(635,362):arrow(430,235)
  }
  if(s.parallel&&!s.removed)art+=caption(191,335,t('分流','Split'),'#ffb192',24)+caption(675,335,t('匯合','Join'),'#acd8ff',24)
 }
 return `<svg class="mg-board" viewBox="0 0 850 ${i===2?560:515}" xmlns="http://www.w3.org/2000/svg" role="group" aria-label="${title}">${defs()}
 <rect width="850" height="560" fill="url(#mg-board)"/><rect width="850" height="560" fill="url(#mg-grid)"/>
 ${caption(117,48,'0'+(i+1)+'  /  '+title,'#b5dad4',20)}
 <g transform="translate(686 36)"><circle r="8" fill="${on?'#7ef7b4':'#df8b55'}"/>${caption(72,6,on?t('有電流','Current'):t('沒有電流','No current'),on?'#aaf4bc':'#ffc2a4',21)}</g>${art}${opts.volts?overlay(s,i,t):''}</svg>`
}
