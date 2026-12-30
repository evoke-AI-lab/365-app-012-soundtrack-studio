// Visual power is a circuit result. Sound permission belongs ONLY to this
// visible page and is never part of the notebook, a URL or browser storage.
export const ringing=(d,r)=>d.parts.filter(p=>p.id[0]==='Z'&&r.loads[p.id].signed>0).map(p=>p.id)

export function buzzer(update){
 let context=null,driver=null,active=[],enabled=false,prepared=false,failed=false,session=0,timer
 function stop(){
  if(!driver)return
  const {tone,volume}=driver
  driver=null
  tone.onended=null
  try{tone.stop()}catch{}
  tone.disconnect();volume.disconnect()
 }
 function mute(blocked=false){
  session++
  enabled=false;prepared=false;failed=blocked
  clearTimeout(timer)
  stop()
  const old=context
  context=null
  if(old)try{old.close().catch(()=>{})}catch{}
  update()
 }
 function pulse(){
  // One quiet, fixed-duration electronic chirp even if several indicators
  // turn on together. The envelope is bounded in the audio clock itself.
  if(!enabled||!prepared||!active.length||document.hidden||context?.state!=='running')return
  stop()
  try{
   const tone=context.createOscillator(),volume=context.createGain(),now=context.currentTime
   driver={tone,volume,ids:[...active]}
   tone.type='triangle'
   tone.frequency.value=560
   volume.gain.setValueAtTime(0,now)
   volume.gain.linearRampToValueAtTime(.035,now+.012)
   volume.gain.setValueAtTime(.035,now+.18)
   volume.gain.linearRampToValueAtTime(0,now+.30)
   tone.connect(volume);volume.connect(context.destination)
   tone.onended=()=>{
    if(driver?.tone!==tone)return
    tone.disconnect();volume.disconnect();driver=null;update()
   }
   tone.start(now);tone.stop(now+.31)
   update()
  }catch{mute(true)}
 }
 function toggle(){
  if(enabled){mute();return}
  if(document.hidden)return
  enabled=true;failed=false
  const id=++session
  update()
  try{
   const Audio=window.AudioContext||window.webkitAudioContext
   context=new Audio()
   const ready=()=>{
    if(id!==session)return
    clearTimeout(timer)
    if(context.state!=='running'){mute(true);return}
    prepared=true
    context.onstatechange=()=>{
     if(id===session&&context.state!=='running')mute()
    }
    // Enabling sound on an already-powered module gives one preview.
    pulse()
   }
   if(context.state==='running')ready()
   else{
    timer=setTimeout(()=>{if(id===session)mute(true)},1300)
    context.resume().then(ready,()=>{if(id===session)mute(true)})
   }
  }catch{mute(true)}
 }
 function observe(d,r,edited=false){
  const before=active
  active=ringing(d,r)
  if(!d.parts.some(p=>p.id[0]==='Z')&&(enabled||failed)){mute();return}
  if(driver&&!driver.ids.some(id=>active.includes(id))){stop();update()}
  if(edited&&active.some(id=>!before.includes(id)))pulse()
 }
 const reset=()=>{if(enabled||failed)mute()}
 const status=()=>({enabled,failed,playing:!!driver,active})
 window.addEventListener('blur',reset)
 window.addEventListener('pagehide',reset)
 window.addEventListener('beforeunload',reset)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()})
 return {status,toggle,observe,reset}
}
