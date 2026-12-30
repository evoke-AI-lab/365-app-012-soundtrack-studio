import {conditions,getPart} from './free-model.mjs'
import {lenses} from './free-parts.mjs'
import {locationOf} from './field.mjs'

// Coordinates refer to the uncropped 1536 × 1024 originals. The guard,
// wall and hub stay fixed while only the blades run on the motor current.
function fan(site){
 const small=site==='tunnel',x=small?1136:846,y=small?644:516,r=small?181:271
 const rings=small?[109,139,171]:[144,194,237,272]
 const blade=small?'M-26 -33Q-39 -76 -27 -173Q7 -185 58 -168C61 -122 30 -48 16 -30Z':
  'M-21 -44C-47 -95 -126 -229 -56 -249Q-17 -270 45 -253C123 -229 60 -97 21 -44Z'
 const metal=small?'#c0b088':'#a0d8cb',rim=small?'#ece0c9':'#477c72'
 const guard=small?[0,90]:[0,45,90,135]
 return `<g transform="translate(${x} ${y})" class="fx-machine fx-fan">
  <circle r="${r}" fill="url(#fx-depth)"/>
  <g class="fx-blades">${[0,72,144,216,288].map(angle=>`<path d="${blade}" transform="rotate(${angle})" fill="url(#fx-blade)" stroke="${rim}" stroke-width="3"/>`).join('')}</g>
  <g fill="none" stroke-linecap="round">${['#120e0aaa','#e8e3d9','#6f695d'].map((ink,i)=>`<g transform="translate(0 ${[4,0,1][i]})" stroke="${ink}" stroke-width="${[6,4,2][i]}">
   ${rings.map(radius=>`<circle r="${radius}"/>`).join('')}
   ${guard.map(angle=>`<path d="M-${r+5} 0H${r+5}" transform="rotate(${angle})"/>`).join('')}</g>`).join('')}</g>
  <circle r="${small?49:68}" fill="url(#fx-hub)" stroke="#867f72" stroke-width="4"/>
  ${[0,90,180,270].map(a=>`<circle cy="${small?38:52}" r="${small?5:8}" transform="rotate(${a+(small?0:45)})" fill="url(#fx-depth)" stroke="${metal}" stroke-width="2"/>`).join('')}
 </g>`
}
function light(site){
 const dots={cargo:[1038,500,34,43],camera:[444,717,47,48],shelter:[1059,394,40,40]}
 let glass=''
 if(site==='pier')glass=`<path d="M342 256Q478 234 628 256V516Q480 533 342 515Z" fill="url(#fx-glass)"/>
  <ellipse cx="485" cy="390" rx="481" ry="444" fill="url(#fx-glow)"/>`
 if(site==='tunnel')glass=`<rect x="884" y="319" width="486" height="56" rx="3" fill="url(#fx-glass)"/>
  <ellipse cx="1127" cy="349" rx="405" ry="166" fill="url(#fx-glow)"/>
  <ellipse cx="1127" cy="450" rx="448" ry="233" fill="url(#fx-glow)" opacity=".43"/>`
 if(dots[site]){
  const [x,y,a,b]=dots[site]
  glass=`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="url(#fx-lens)"/><circle cx="${x}" cy="${y}" r="${a*4.8}" fill="url(#fx-glow)"/>`
 }
 return glass?`<g class="fx-light">${glass}</g>`:''
}
function vent(){
 return `<g class="fx-heat">
  <ellipse cx="1054" cy="629" rx="329" ry="211" fill="url(#fx-warm)" opacity=".45"/>
  ${[547,586,626,666,705].map(y=>`<rect x="854" y="${y-11}" rx="10" width="397" height="23" fill="url(#fx-vent)"/>`).join('')}
  <g class="fx-drift" fill="none" stroke="#ffdfa7" stroke-linecap="round" stroke-width="10">
   ${[914,984,1123,1193].map(x=>`<path d="M${x} 550c41-44-37-66 2-99"/>`).join('')}
  </g>
 </g>`
}
function speaker(site){
 const [x,y,r]=site==='cargo'?[1157,498,53]:[643,715,87]
 return `<g class="fx-buzz" transform="translate(${x} ${y})" fill="none" stroke-linecap="round">
  ${[1.4,1.9,2.4].map(scale=>`<g transform="scale(${r*scale/100})"><path d="M77 -64Q123 0 77 64" stroke="#512c1a" stroke-width="15"/>
   <path d="M77 -64Q123 0 77 64" stroke="#ffedac" stroke-width="10"/></g>`).join('')}
 </g>`
}
function artwork(site){
 const rotor=['glasshouse','tunnel'].includes(site),small=site==='tunnel'
 return `<svg class="fx-art" viewBox="0 0 1536 1024" aria-hidden="true">
  <defs>
   <radialGradient id="fx-glow"><stop stop-color="var(--lens)" stop-opacity=".28"/><stop offset=".3" stop-color="var(--lens)" stop-opacity=".59"/><stop offset="1" stop-color="var(--lens)" stop-opacity="0"/></radialGradient>
   <radialGradient id="fx-glass"><stop stop-color="white"/><stop offset=".69" stop-color="#fffdea"/><stop offset="1" stop-color="var(--edge)"/></radialGradient>
   <radialGradient id="fx-lens"><stop stop-color="white"/><stop offset=".42" stop-color="var(--edge)"/><stop offset="1" stop-color="var(--lens)"/></radialGradient>
   <radialGradient id="fx-depth"><stop stop-color="#080d0c"/><stop offset=".88" stop-color="#101518"/><stop offset="1" stop-color="#302f2b"/></radialGradient>
   <linearGradient id="fx-hub" x2=".7" y2="1"><stop stop-color="#faf5db"/><stop offset=".4" stop-color="#ccc8b9"/><stop offset="1" stop-color="#9c998f"/></linearGradient>
   <linearGradient id="fx-blade" x2=".92" y2=".24"><stop stop-color="${small?'#9c8760':'#4b8882'}"/><stop offset=".54" stop-color="${small?'#dfcea9':'#83cabb'}"/><stop offset="1" stop-color="${small?'#fff6de':'#b2d9c8'}"/></linearGradient>
   <radialGradient id="fx-warm"><stop stop-color="#ffab51"/><stop offset="1" stop-color="#ff9845" stop-opacity="0"/></radialGradient>
   <linearGradient id="fx-vent"><stop stop-color="#8f4625" stop-opacity=".15"/><stop offset=".5" stop-color="#ffc57a"/><stop offset="1" stop-color="#8f4625" stop-opacity=".15"/></linearGradient>
  </defs>
  ${rotor?fan(site):''}
  <rect width="1536" height="1024" fill="#04102c" class="fx-twilight"/>
  ${site==='shelter'?vent():''}${light(site)}${['cargo','camera'].includes(site)?speaker(site):''}
 </svg>`
}
function style(d,r){
 const {light}=conditions(d)
 const current=r.loads.D1?.amps||0,fan=r.loads.F1?.signed||0,warm=r.loads.H1?.power||0
 const lens=lenses[getPart(d,'D1')?.value]||lenses[2]
 return `--lens:${lens.colour};--edge:${lens.highlight};--night:${.8*(1-light/100)**1.85};--lit:${current?.38+.62*current/(current+.003):0};--heat:${warm?.24+.76*warm/(warm+.16):0};--buzz:${r.loads.Z1?.amps?1:0};--fan:${fan?1:0};--period:${fan?Math.max(.38,.11/Math.abs(fan)):0}s;--dir:${fan<0?'reverse':'normal'}`
}
export function photograph(c,key,d,r){
 const site=locationOf(key)
 return `<span class="fx-photo" style="${style(d,r)}"><img src="${c.asset('scene-'+site+'.webp')}" width="1200" height="800" draggable="false" alt="${c.e(c.f('alt'+site))}">${artwork(site)}</span>`
}
export function updatePhoto(el,d,r){
 if(el)el.style.cssText=style(d,r)
}
