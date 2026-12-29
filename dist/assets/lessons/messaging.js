'use strict';
;(function(){
 const size=t=>new TextEncoder().encode(t).length
 const input=$('#imBody')
 input.oninput=()=>{
  const body=input.value
  $('#imSize').textContent='Text '+size(body)+' bytes · JSON envelope '+size(JSON.stringify({room:'r7',device:'M2',id:'m41',kind:'text',body}))+' bytes before encryption.'
 }
 input.oninput()
 sliders('#imChunks',[['Maximum bytes per read',1,7,1,2]],n=>{
  const source=[2,72,105,3,84,101,97],buf=[],out=[],log=[]
  while(source.length){
   const next=source.splice(0,n);buf.push(...next)
   while(buf.length>buf[0]){
    const length=buf.shift()
    out.push(String.fromCharCode(...buf.splice(0,length)))
   }
   log.push('Read '+next.join(' ')+' → held ['+buf.join(' ')+'] → '+(out.join(', ')||'waiting'))
  }
  $('#imTrace').textContent=log.join('\n')
  $('#imParsed').textContent=log.length+' reads, '+out.length+' complete messages.'
 })
 const step=$('#imStep'),history=$('#imHistory')
 let mode,events
 function reset(){
  const records=new Map(),inbox=new Set()
  let state='pending'
  const sync=()=>{for(const id of records.values())inbox.add(id)}
  const send=id=>{if(!records.has(id))records.set(id,913+records.size)}
  function show(){
   $('#imState').textContent='Mira · '+state+' / Server · '+records.size+' events / Jo · '+inbox.size+' visible messages / Remaining steps · '+events.length
   step.disabled=!events.length
  }
  history.replaceChildren()
  events=[
   [mode===1?'The first send never reaches the server.':'Lantern commits m41 as e913.',()=>{if(mode!==1)send('m41')}],
   [mode===1?'Mira times out. Jo has no copy.':'The acknowledgment is lost. Jo syncs and can reply.',sync],
   [mode===2?'Mira retries as m42. Lantern creates a second event.':'Mira retries m41. Lantern returns e913.',()=>{send(mode===2?'m42':'m41');state='accepted'}],
   ['Jo syncs again, merging by event id.',sync],
   ['Jo’s device returns a delivery receipt.',()=>{state='delivered'}]]
  step.onclick=()=>{
   const [what,act]=events.shift();act()
   const li=document.createElement('li');li.textContent=what;history.append(li);show()
  }
  show()
 }
 bank('#imMode',['Lose acknowledgment','Lose first send','Lose acknowledgment, change id'],i=>{mode=i;reset()})
 $('#imReset').onclick=reset
 sliders('#imGap',[['Live event received',109,115,1,110],['Sync complete through',105,114,1,108]],(live,last)=>{
  $('#imGapRead').textContent=live<=last+1?'Contiguous through '+Math.max(live,last)+'. Merge any replay.':'Keep cursor '+last+'. Fetch '+(last+1)+' through '+(live-1)+' before advancing to '+live+'.'
 })
 sliders('#imFan',[['People',2,500,1,40],['Devices per person',1,4,1,2],['Envelope (bytes)',100,2000,100,500]],(p,d,b)=>{
  const n=p*d-1
  $('#imFanRead').textContent=n+' destinations. Sender uploads '+(n*b)+' bytes pairwise or '+b+' bytes for one group envelope. Relay delivers '+n*b+' bytes either way.'
 })
 sliders('#imDelay',[['Wake delay (ms)',0,5000,50,0],['Extra setup round trips',0,4,1,0],['Commit (ms)',5,200,5,20]],(w,k,c)=>{
  $('#imDelayRead').textContent='First display after '+(35+c+45+10+w+70*k)+' ms. Each extra setup adds 70 ms. This example adds wake time after dispatch.'
 })
})();
