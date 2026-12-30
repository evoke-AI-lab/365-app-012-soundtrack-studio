// This overlay is a view of the same solve, never a second circuit.
import {spans} from './profile.mjs'
const reading=(x,t)=>x===null?t('未定','?'):x+' V'
export function overlay(s,i,t){
 const positions=i===2
  ?(s.parallel?[[613,96,500,155],[613,279,500,362]]:[[261,346,212,247],[591,346,540,247]])
  :[[258,149,351,231],[631,286,668,397],[305,335,325,397]]
 return spans(s,i).map((v,k)=>{
  const [x,y,tx,ty]=positions[k],col=v===null?'#d4dfe2':v?'#ffda89':'#a3e0ee'
  return `<g class="mg-volts" aria-hidden="true" pointer-events="none">
    <path d="M${tx} ${ty} L${x} ${y}" fill="none" stroke="${col}" stroke-dasharray="5 7" stroke-width="3"/>
    <rect x="${x-61}" y="${y-25}" width="122" height="50" rx="14" stroke="${col}" stroke-width="2" fill="#0c2631"/>
    <text x="${x}" y="${y+11}" fill="${col}" font-size="34" font-weight="740" text-anchor="middle">${reading(v,t)}</text>
  </g>`
 }).join('')
}
export function lens(s,i,t){
 const labels=i===2?[s.removed?t('空燈座 A','Socket A'):t('燈泡 A','Lamp A'),t('燈泡 B','Lamp B')]:
  [t('燈泡 A','Lamp A'),i?t('測試接點','Contacts'):t('開關','Switch'),t('回線接點','Plug')]
 const volts=spans(s,i)
 const text=()=>{
  if(volts.includes(null))return t('兩處都斷開，中間一段導線沒有連到任何一極，無法確定各斷口的電壓。試接回其中一處。','Two gaps isolate a wire. Its potential is unknown, so the voltage across each gap is unknown. Close one gap.')
  if(i===2){
   if(s.parallel)return s.removed?t('空燈座的兩端仍接在電池兩極。A 有 3 V 電壓，卻沒有電流。B 照常發光。','The empty socket still spans the battery. It has 3 V across it and no current. B still lights.'):t('每個燈泡都跨接在電池兩極，所以兩邊都是 3 V。','Both lamps connect across the same battery. Each has 3 V across it.')
   return s.removed?t('電池的 3 V 全在空燈座兩端。B 兩端的電壓是 0 V。','All 3 V appear across the empty socket. There is 0 V across B.'):t('串聯的兩盞燈電阻相同，各分得一半電壓。1.5 V ＋ 1.5 V ＝ 3 V。','These series lamps have equal resistance, so they share the voltage equally. 1.5 V + 1.5 V = 3 V.')
  }
  return volts[0]===3?t('整個迴路都有電流。燈泡兩端有 3 V，接通的理想導線兩端則是 0 V。','Current flows around the loop. The lamp has 3 V across it. An ideal wire has 0 V across it.'):t('整個迴路都沒有電流，但斷口兩端仍有 3 V。試把斷口接通，再看哪裏有電壓。','No current flows, yet there is 3 V across the gap. Close it and see where the 3 V appears.')
 }
 return `<div class="mg-lens" role="status"><div>${volts.map((v,k)=>`<span>${labels[k]} <b>${v===null?t('未定','Unknown'):reading(v,t)}</b></span>`).join('')}</div><p>${text()}</p></div>`
}
