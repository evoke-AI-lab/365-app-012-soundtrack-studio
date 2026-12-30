import {maxResistance} from './free-model.mjs'
export const lenses={
 1.8:{colour:'#ff3f4f',highlight:'#ff9394'},
 2:{colour:'#ffb611',highlight:'#fff280'},
 2.2:{colour:'#12d973',highlight:'#90ff9c'},
 2.8:{colour:'#3285ff',highlight:'#80ceff'}
}
// Locally drawn parts. The same artwork appears in the tray, while dragging,
// and on the live board. Only the solver controls energy and direction.
const linear=(id,colors)=>`<linearGradient id="fb-${id}" x1="0" x2="0" y1="0" y2="1">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
export const paint=`<svg width="0" height="0" class="fb-defs" aria-hidden="true"><defs>
 ${linear('steel',['#8b9c9c','#e1eded','#9faead','#475e63','#24383e'])}
 ${linear('black',['#41606d','#1c3440','#0d2028'])}
 ${linear('cell',['#518398','#2c5e78','#103848','#0b2330'])}
 ${linear('copper',['#f59c61','#ffdda0','#da773d','#8b472c'])}
 ${linear('switch',['#fff7ba','#ffae51','#f47237','#b03a27'])}
 ${linear('glass',['#a7d9e9','#5b8290','#304e56'])}
 ${linear('ceramic',['#c2885d','#ffe8ab','#e8bf83','#986644'])}
 ${linear('fin',['#b1f9dd','#45ceb7','#14868e'])}
 <radialGradient id="fb-flame"><stop stop-color="#fffee5"/><stop offset=".35" stop-color="#ffdf74"/><stop offset="1" stop-color="#ff8d31" stop-opacity=".04"/></radialGradient>
 <radialGradient id="fb-glow"><stop stop-color="#ffed9e" stop-opacity=".94"/><stop offset=".54" stop-color="#ffcf54" stop-opacity=".38"/><stop offset="1" stop-color="#ffb027" stop-opacity="0"/></radialGradient>
 ${Object.entries(lenses).map(([v,l])=>`<radialGradient id="fb-lit-${Math.round(v*10)}"><stop stop-color="${l.highlight}"/><stop offset=".38" stop-color="${l.colour}" stop-opacity=".85"/><stop offset="1" stop-color="${l.colour}" stop-opacity="0"/></radialGradient>`).join('')}
 </defs></svg>`
const bolt=(x,y,r=9)=>`<circle cx="${x}" cy="${y}" r="${r+1}" fill="#162b30"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#fb-steel)"/><path d="M${x-r*.51} ${y+r*.51}l${r} ${-r}" stroke="#243136" stroke-width="3.6" stroke-linecap="round"/>`
const battery=negative=>`<g transform="${negative?'translate(160 0) scale(-1 1)':''}">
 <rect x="6" y="41" width="20" height="34" rx="6" fill="url(#fb-steel)"/>
 <rect x="17" y="23" width="134" height="70" rx="11" fill="url(#fb-cell)" stroke="#8ac2d1" stroke-width="2.5"/>
 <path d="M29 23H53V93H29Q17 93 17 81V35Q17 23 29 23" fill="url(#fb-copper)"/>
 <path d="M53 24V92" stroke="#ffcc89" stroke-width="3"/>
 <path d="M27 58H44M35.5 49.5V66.5M119 58H136" stroke="#fff5da" stroke-width="5" stroke-linecap="round"/>
 <path d="M91 34 70 61H83L75 83 101 53H88Z" fill="#ffe088"/>
 <path d="M60 29H136" stroke="#bbddeb" stroke-opacity=".55" stroke-linecap="round" stroke-width="3"/>
 </g>`
const bulb=level=>`<g>
 <path d="M0 58H11Q17 58 17 64V84Q17 93 27 93H40M160 58H149Q143 58 143 64V84Q143 93 133 93H120" stroke="#98b5b8" stroke-width="7" stroke-linecap="round"/>
 <rect x="24" y="81" width="112" height="25" rx="11" fill="url(#fb-black)" stroke="#779396" stroke-width="2.5"/>
 ${bolt(39,93,6)}${bolt(121,93,6)}
 <circle cx="80" cy="44" r="${50+80*level}" fill="url(#fb-glow)" opacity="${level}"/>
 <path d="M61 78C61 65 44 65 44 40a36 36 0 0 1 72 0C116 63 99 66 99 78Z" fill="url(#fb-glass)" fill-opacity=".57" stroke="${level?'#fff5bf':'#b6d7dc'}" stroke-width="3.4"/>
 <circle cx="80" cy="42" r="37" fill="url(#fb-flame)" opacity="${level}"/>
 <path d="M71 79 66 42 73 49 80 40 87 49 94 42 89 79" stroke="${level?'#ffeaaa':'#a7b8b8'}" stroke-width="3.4" stroke-linejoin="round" fill="none"/>
 <path d="M66 42 73 49 80 40 87 49 94 42" stroke="#fffde4" stroke-opacity="${level}" stroke-width="6.5" stroke-linejoin="round" fill="none"/>
 <path d="M54 38Q56 20 73 14" stroke="#ebffff" opacity=".78" stroke-width="5" stroke-linecap="round" fill="none"/>
 <rect x="58" y="75" width="44" height="25" rx="7" fill="url(#fb-steel)" stroke="#102d34" stroke-width="2"/>
 <path d="M60 83H100M60 91H100" stroke="#253b42" stroke-width="3"/></g>`
const toggle=on=>`<g>
 <rect x="9" y="63" width="142" height="41" rx="12" fill="url(#fb-black)" stroke="#698b92" stroke-width="2.5"/>
 <path d="M34 80H22V58H0M125 80H138V58H160" stroke="#a9babe" fill="none" stroke-width="6"/>
 <circle cx="125" cy="78" r="11" fill="#ffbb61"/>
 <g transform="rotate(${on?0:-30} 34 78)">
 <rect x="30" y="70" width="100" height="16" rx="7" fill="url(#fb-copper)" stroke="#ffe0a4" stroke-width="2.2"/>
 <rect x="102" y="56" width="42" height="31" rx="8" fill="url(#fb-switch)" stroke="#ffe0a4" stroke-width="2.2"/>
 <path d="M111 62H134" stroke="#fff3c2" stroke-linecap="round" stroke-width="3"/></g>
 ${bolt(34,78,11)}<circle cx="79" cy="95" r="4" fill="${on?'#8bffbd':'#9ca8ab'}"/></g>`
function resistor(value){
 const colors=({9:['#efece4','#181d25','#af8641'],18:['#8e4531','#777b84','#181d25'],36:['#ed7526','#2972c3','#181d25'],72:['#7b3ca4','#cd3b28','#181d25']})[value]
 return `<path d="M0 58H160" stroke="#b3bec4" stroke-width="6"/>
 <path d="M23 59Q23 29 39 29H48L57 34H103L112 29H121Q137 29 137 59Q137 88 121 88H112L103 83H57L48 88H39Q23 88 23 59" fill="url(#fb-ceramic)" stroke="#f4d8a5" stroke-width="2"/>
 ${[...colors,'#b28a36'].map((color,i)=>`<rect x="${[40,61,80,111][i]}" y="${i===0||i===3?30:34}" width="10" height="${i===0||i===3?57:48}" rx="2" fill="${color}"/>`).join('')}
 <path d="M35 43H125" stroke="#fff9e3" stroke-opacity=".38" stroke-width="5" stroke-linecap="round"/>`
}
function rotor(a){
 const speed=a?Math.max(.38,.11/Math.abs(a)):0
 return `<path d="M0 58H34M126 58H160" stroke="#a9bfc2" stroke-width="7"/><rect x="26" y="4" width="108" height="108" rx="21" fill="url(#fb-black)" stroke="#84adb1" stroke-width="2.6"/>
 ${[38,122].flatMap(x=>[16,100].map(y=>bolt(x,y,4))).join('')}
 <circle cx="80" cy="58" r="45" fill="#071e27" stroke="#537783" stroke-width="3"/>
 <g class="fb-rotor" style="--spin:${speed}s;--dir:${a<0?'reverse':'normal'}">
 ${[0,72,144,216,288].map(angle=>`<path d="M80 58Q51 38 75 22Q92 12 103 27C85 30 92 52 80 58Z" fill="url(#fb-fin)" transform="rotate(${angle} 80 58)"/>`).join('')}</g>
 <circle cx="80" cy="58" r="12" fill="url(#fb-steel)" stroke="#17353e" stroke-width="3"/><circle cx="80" cy="58" r="6" fill="#263e48"/>`
}
// Centre-zero scale, ±500 mA: even all four 4.5 V supplies in series
// can put at most 18 V across this 36 Ω coil. Positive is left to right.
function gauge(current){
 const ticks=Array.from({length:11},(_,i)=>`<path transform="rotate(${(i-5)*11} 80 87)" d="M80 20v${i%5?6:11}" stroke="#1d4146" stroke-width="${i%5?2:3.5}"/>`).join('')
 const valid=current!==null
 return `<path d="M0 58H160" stroke="#afc6c4" stroke-width="7"/>
 <rect x="11" y="5" width="138" height="106" rx="18" fill="url(#fb-black)" stroke="#8db2b4" stroke-width="3"/>
 <path d="M21 82V28Q21 15 36 15H124Q139 15 139 28V82Z" fill="#fff0cc"/>
 ${ticks}
 <g fill="#133639" font-weight="800" font-size="16" text-anchor="middle">
 <text x="36" y="71">−</text><text x="124" y="71">+</text><text x="80" y="48" font-size="13">0</text>
 <text x="80" y="71">mA</text></g>
 ${valid?`<g class="fb-needle" transform="rotate(${(current||0)*110} 80 87)"><path d="M77 87L79 23H81L83 87Z" fill="#cf4827"/></g>`:'<path d="M63 42L97 71M97 42L63 71" stroke="#c9472d" stroke-width="6"/>'}
 ${bolt(80,87,9)}
 <path d="M27 92H38M32.5 86V98M122 92H133" stroke="#fff5dc" stroke-width="3.6" stroke-linecap="round"/>`
}
function heater(power){
 const strength=power?Math.min(1,Math.pow(power/1.3,.42)):0
 const filament='M25 59H36L42 42L53 76L64 42L75 76L86 42L97 76L108 42L119 76L125 59H135'
 return `<path d="M0 58H160" stroke="#b7c0c1" stroke-width="7"/>
 <rect x="14" y="26" width="132" height="68" rx="15" fill="url(#fb-steel)" stroke="#7b989d" stroke-width="3"/>
 <rect x="22" y="34" width="116" height="50" rx="10" fill="#261f26"/>
 <rect x="30" y="93" width="19" height="10" rx="4" fill="#779596"/>
 <rect x="111" y="93" width="19" height="10" rx="4" fill="#779596"/>
 <ellipse cx="80" cy="59" rx="90" ry="66" fill="url(#fb-glow)" opacity="${strength}"/>
 <path d="${filament}" stroke="${strength?'#ff6a38':'#a18277'}" stroke-width="7" stroke-linejoin="round"/>
 ${strength?`<path d="${filament}" stroke="#fff4a7" stroke-width="4.5" stroke-linejoin="round" opacity="${strength}"/>
 <g opacity="${.4+strength*.6}"><path class="fb-waves" d="M51 19q8-6 0-11t0-11M80 17q8-6 0-11t0-11M109 19q8-6 0-11t0-11" stroke="#ffa365" stroke-linecap="round" stroke-width="5"/></g>`:''}`
}
const markings=`<path class="fb-polar" d="M12 31H33M22.5 20.5V41.5M127 31H148" fill="none" stroke="#f8f8e6" stroke-width="5.2" stroke-linecap="round"/>`
function diode(value,current){
 const {colour,highlight}=lenses[value]
 const strength=current ? .12+.88*current/(current+.012) : 0
 return `<path d="M0 58H20V91H140V58H160" stroke="#a5bfc6" stroke-width="7"/>
 <rect x="24" y="76" width="112" height="28" rx="10" fill="url(#fb-black)" stroke="#83a4a9" stroke-width="2"/>
 ${bolt(39,90,6)}${bolt(121,90,6)}
 <g class="fb-halo" opacity="${strength}"><circle cx="80" cy="45" r="${50+62*strength}" fill="url(#fb-lit-${Math.round(value*10)})"/></g>
 <path d="M48 77V40a32 32 0 0 1 64 0V77" fill="#152933"/>
 <path d="M48 77V40a32 32 0 0 1 64 0V77Z" fill="${colour}" fill-opacity="${.38+.55*strength}" stroke="${highlight}" stroke-width="3.2"/>
 <path d="M70 96V59L65 51M92 96V61L101 50H81V59Z" stroke="#d9e8ee" stroke-opacity=".5" fill="none" stroke-width="4"/>
 <circle cx="80" cy="43" r="30" fill="${highlight}" fill-opacity="${strength}"/>
 <circle cx="80" cy="43" r="${6+19*strength}" fill="white" fill-opacity="${strength}"/>
 <path d="M57 47V39Q58 23 75 17" stroke="white" stroke-opacity=".85" stroke-width="5" stroke-linecap="round" fill="none"/>
 <rect x="42" y="72" width="76" height="12" rx="5" fill="${colour}" stroke="${highlight}" stroke-width="2"/>
 ${markings}`
}
function alarm(active){
 const rays=`<path d="M102 37Q125 58 102 79M112 27Q146 58 112 89M123 18Q165 58 123 98" fill="none" stroke="#ffcf73" stroke-width="5" stroke-linecap="round"/>`
 return `<path d="M0 58H160" stroke="#aec1be" stroke-width="7"/>
 <rect x="16" y="62" width="128" height="40" rx="13" fill="url(#fb-black)" stroke="#749399" stroke-width="2"/>
 ${bolt(30,85,6)}${bolt(130,85,6)}
 <circle cx="80" cy="55" r="47" fill="url(#fb-cell)" stroke="#90b5ba" stroke-width="3.5"/>
 <circle cx="80" cy="55" r="39" fill="#12262d" stroke="${active?'#ffce76':'#4e757c'}" stroke-width="4"/>
 <circle cx="80" cy="55" r="19" fill="url(#fb-black)" stroke="#668389" stroke-width="4"/>
 <circle cx="80" cy="55" r="11" fill="#020f17"/>
 <path d="M58 33Q78 12 100 32" stroke="#a8bbbe" opacity=".55" fill="none" stroke-width="4" stroke-linecap="round"/>
 <circle cx="80" cy="84" r="6" fill="${active?'#ffcd6a':'#5b7379'}"/>
 ${markings}${active?' <g class="fb-signal">'+rays+'</g>':''}`
}
function rheostat(value){
 const x=28+104*value/maxResistance
 return `<path d="M0 58H160" stroke="#b6cace" stroke-width="7"/>
 <rect x="11" y="23" width="138" height="72" rx="15" fill="url(#fb-black)" stroke="#97b5b7" stroke-width="3"/>
 <rect x="21" y="50" width="118" height="18" rx="8" fill="#081823" stroke="#49717c" stroke-width="2"/>
 <path d="M28 59H${x}" stroke="#ffc272" stroke-width="7" stroke-linecap="round"/>
 ${Array.from({length:11},(_,i)=>`<path d="M${28+i*10.4} 31v${i%5===0?12:7}" stroke="#aed5d5" stroke-width="2.8"/>`).join('')}
 <rect x="${x-10}" y="38" width="20" height="43" rx="7" fill="url(#fb-switch)" stroke="#ffe3a1" stroke-width="2"/>
 <path d="M${x-5} 51h10M${x-5} 58h10M${x-5} 65h10" stroke="#864733" stroke-width="2.4"/>
 <path d="M26 86H123M117 82L125 86 117 90" fill="none" stroke="#b0cdc8" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.5"/>`
}
const junction=`<circle cx="80" cy="58" r="48" fill="url(#fb-black)" stroke="#789399" stroke-width="3"/>
 <circle cx="80" cy="58" r="38" fill="url(#fb-copper)" stroke="#ffd78e" stroke-width="3"/>
 <circle cx="80" cy="58" r="25" fill="#a45c32" stroke="#70391d" stroke-width="2"/>
 ${bolt(80,58,19)}`
function sensor(light,shut){
 const glyph=light?`<circle cx="58" cy="58" r="14" fill="#ffbc53" stroke="#fff1a2" stroke-width="3"/>
  <g stroke="#ffd477" stroke-width="5" stroke-linecap="round">${Array.from({length:8},(_,i)=>`<path d="M58 30v6" transform="rotate(${i*45} 58 58)"/>`).join('')}</g>`:
  `<path d="M49 62V36a9 9 0 0 1 18 0v26a16 16 0 1 1-18 0" stroke="#d2eceb" stroke-width="4" fill="#44636d"/>
  <path d="M58 44V76" stroke="#ff9765" stroke-width="8" stroke-linecap="round"/><circle cx="58" cy="76" r="10" fill="#ff9765"/>
  <path d="M73 34h8m-8 10h6m-6 10h8" stroke="#d2eceb" stroke-width="3"/>`
 return `<path d="M0 58H160" stroke="#aec1be" stroke-width="7"/>
  <rect x="12" y="13" width="136" height="90" rx="18" fill="url(#fb-black)" stroke="#80b5b6" stroke-width="3"/>
  <circle cx="58" cy="58" r="38" fill="#102633" stroke="${light?'#9e8355':'#5ba49c'}" stroke-width="2.5"/>
  ${glyph}
  <rect x="100" y="30" width="38" height="56" rx="8" fill="#0b222a"/>
  <path d="M106 64l24 ${shut?'0':'-21'}" stroke="${shut?'#7affbc':'#ffba6a'}" stroke-width="5.5" stroke-linecap="round"/>
  <g fill="${shut?'#7affbc':'#ffba6a'}"><circle cx="106" cy="64" r="5"/><circle cx="130" cy="64" r="5"/></g>
  ${shut?'<path d="M111 41l6 7 11-13" fill="none" stroke="#7affbc" stroke-width="3.5"/>':''}`
}
export function symbolArt(kind,value,load){
 if(kind==='P'||kind==='T')return sensor(kind==='P',load?.closed)
 if(kind==='D')return diode(value,load?.amps)
 if(kind==='Z')return alarm(!!load?.amps)
 if(kind==='V')return rheostat(value)
 const glare=kind==='L'&&load?.power?.17+.83*load.power/(load.power+.82):0
 return kind==='B'?battery(value<0):kind==='L'?bulb(glare):kind==='S'?toggle(value):kind==='R'?resistor(value):kind==='F'?rotor(load?.signed):kind==='G'?gauge(load?.signed):kind==='H'?heater(load?.power):junction
}
export function drawing(kind,value,load){
 const art=symbolArt(kind,value,load)
 return `<svg class="fb-art" aria-hidden="true" viewBox="0 0 160 116" fill="none" focusable="false">${art}</svg>`
}
