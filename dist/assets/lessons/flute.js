'use strict';
;(function(){
// BEGIN CORE
// One fingering for each semitone from C4 (number 60) to C7 (number 96). T is the thumb, L and R are the hands.
const table='T L1 L2 L3 R1 R2 R3 C|T L1 L2 L3 R1 R2 R3 Cs|T L1 L2 L3 R1 R2 R3|T L1 L2 L3 R1 R2 R3 E|T L1 L2 L3 R1 R2 E|T L1 L2 L3 R1 E|T L1 L2 L3 R3 E|T L1 L2 L3 E|T L1 L2 L3 G E|T L1 L2 E|T L1 R1 E|T L1 E|L1 E|E|T L2 L3 R1 R2 R3|T L2 L3 R1 R2 R3 E|T L1 L2 L3 R1 R2 E|T L1 L2 L3 R1 E|T L1 L2 L3 R3 E|T L1 L2 L3 E|T L1 L2 L3 G E|T L1 L2 E|T L1 R1 E|T L1 E|L1 E|E|T L2 L3 E|T L1 L2 L3 G R1 R2 R3 E|T L1 L2 R1 R2 E|T L1 L3 R1 E|T L1 L3 R3 E|L1 L2 L3 E|L2 L3 G E|T L2 R1 E|T R1 X1|T L1 L3 X2|L1 L2 L3 G R1'.split('|').map(s=>s.split(' '))
const low=60,high=96,names=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'],flats={'C♯':'D♭','D♯':'E♭','F♯':'G♭','G♯':'A♭','A♯':'B♭'}
const sharp=n=>names[n%12]+(Math.floor(n/12)-1)
const label=n=>{const a=names[n%12],o=Math.floor(n/12)-1;return flats[a]?a+o+' / '+flats[a]+o:a+o}
const pitchOf=n=>440*2**((n-69)/12)
const keyNames={T:'left thumb',t:'left thumb on the small B♭ key',L1:'left 1',L2:'left 2',L3:'left 3',G:'left little finger on G♯',R1:'right 1',X1:'trill 1',R2:'right 2',X2:'trill 2',R3:'right 3',E:'right little finger on E♭',Cs:'right little finger on C♯',C:'right little finger on C'}
// B flat may also be played with the smaller thumb key.
function fingerings(n){
 const list=[['Basic',table[n-low]]]
 if(n===70||n===82)list.push(['Thumb B♭',['t','L1','E']])
 return list
}
const same=(a,b)=>a.length===b.length&&a.every(k=>b.includes(k))
function judge(n,pressed){
 const match=fingerings(n).find(([,keys])=>same(keys,pressed))
 if(match)return {right:true,text:'Yes. That is '+label(n)+(match[0]==='Basic'?'.':', with the thumb fingering.')}
 const keys=table[n-low],missing=keys.filter(k=>!pressed.includes(k)),extra=pressed.filter(k=>!keys.includes(k)),say=list=>list.map(k=>keyNames[k]).join(', ')
 return {right:false,text:'Not yet.'+(missing.length?' Add '+say(missing)+'.':'')+(extra.length?' Lift '+say(extra)+'.':'')}
}
// Find the pitch of a sound by sliding it along itself until it matches (the YIN method).
function hear(x,rate){
 const size=Math.min(1100,Math.floor(x.length/2)),lagMin=Math.floor(rate/2500),lagMax=Math.min(Math.ceil(rate/225),x.length-size-1)
 let power=0
 for(let i=0;i<size;i++)power+=x[i]*x[i]
 if(Math.sqrt(power/size)<.006)return null
 const d=new Float64Array(lagMax+2)
 let run=0
 d[0]=1
 for(let lag=1;lag<=lagMax+1&&lag+size<=x.length;lag++){
  let s=0
  for(let i=0;i<size;i++){const e=x[i]-x[i+lag];s+=e*e}
  run+=s;d[lag]=run?s*lag/run:1
 }
 for(let lag=Math.max(2,lagMin);lag<=lagMax;lag++){
  if(d[lag]>.15)continue
  while(lag<lagMax&&d[lag+1]<d[lag])lag++
  const a=d[lag-1],b=d[lag],c=d[lag+1],move=a+c-2*b?(a-c)/(2*(a+c-2*b)):0
  return rate/(lag+move)
 }
 return null
}
function nameOf(freq){
 const exact=69+12*Math.log2(freq/440),n=Math.round(exact)
 return {n,cents:Math.round(100*(exact-n))}
}
const advice=c=>Math.abs(c)<=10?'That is in tune.':c>0?'That is '+c+' cents too high.':'That is '+-c+' cents too low.'
// END CORE
const spots={L1:[92,96,15],L2:[172,96,21],L3:[222,96,21],R1:[330,96,21],R2:[388,96,21],R3:[446,96,21],X1:[359,58,10],X2:[417,58,10],G:[262,146,0],E:[506,146,0],Cs:[556,146,0],C:[606,146,0],t:[96,168,0],T:[150,168,0]}
const words={G:'G♯',E:'E♭',Cs:'C♯',C:'C',t:'B♭',T:'T'}
// On a phone the drawing is cut between the hands and set on two lines, so every key stays in view.
const phone=globalThis.matchMedia?.('(max-width:640px)'),drawn={}
function drawKeys(id,pressed){
 drawn[id]=pressed
 const has=k=>pressed.includes(k),big=(x,y,s,c='ink')=>'<text x="'+x+'" y="'+y+'" font-size="22" text-anchor="middle" fill="var(--'+c+')">'+s+'</text>'
 let g=big(157,30,'Left hand','muted')+big(388,30,'Right hand','muted')+'<rect x="8" y="84" width="626" height="24" rx="12" fill="var(--soft)" stroke="var(--line)" stroke-width="2"/><ellipse cx="34" cy="96" rx="11" ry="7" fill="var(--paper)" stroke="var(--muted)" stroke-width="2"/><circle cx="130" cy="96" r="13" fill="none" stroke="var(--line)" stroke-width="2"/>'
 for(const k in spots){
  const [x,y,r]=spots[k],on=has(k),paint='fill="var(--'+(on?'red':'paper')+')" stroke="var(--'+(on?'red':'muted')+')" stroke-width="2.5"'
  g+='<g data-key="'+k+'">'+(r?'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" '+paint+'/>':'<rect x="'+(x-(k==='T'?25:20))+'" y="'+(y-14)+'" width="'+(k==='T'?50:40)+'" height="28" rx="12" '+paint+'/>')
  if(/^[LR]/.test(k))g+=big(x,y+8,k[1],on?'paper':'ink')
  else if(!r)g+=big(x,y+8,words[k],on?'paper':'ink')
  g+='</g>'
 }
 g+='<text x="359" y="152" font-size="19" text-anchor="middle" fill="var(--muted)">trill 1</text><text x="432" y="152" font-size="19" text-anchor="middle" fill="var(--muted)">trill 2</text><path d="M359 134V122M359 82V70M424 134L418 122M417 82V70" stroke="var(--line)" stroke-width="2"/>'
 g+=big(123,214,'thumb, underneath','muted')+big(556,214,'little finger','muted')+big(262,190,'little','muted')+big(262,212,'finger','muted')
 const two=phone?.matches
 $(id).setAttribute('viewBox',two?'0 0 340 472':'0 0 640 236')
 $(id).innerHTML=two?'<svg width="302" height="236" viewBox="0 0 302 236">'+g+'</svg><svg y="236" width="340" height="236" viewBox="300 0 340 236">'+g+'</svg>':g
}
if(phone)phone.onchange=()=>{for(const id in drawn)if($(id))drawKeys(id,drawn[id])}
function drawStaff(n){
 const step={C:0,D:1,E:2,F:3,G:4,A:5,B:6}[names[n%12][0]]+7*(Math.floor(n/12)-5),y=s=>194-7*s,line=(a,b,v)=>'<path d="M'+a+' '+v+'H'+b+'" stroke="var(--muted)" stroke-width="1.6"/>'
 let g=''
 for(let s=2;s<=10;s+=2)g+=line(14,226,y(s))
 for(let s=0;s>=step;s-=2)g+=line(134,174,y(s))
 for(let s=12;s<=step;s+=2)g+=line(134,174,y(s))
 g+='<path d="M52 170C38 172 38 154 52 152C70 151 74 176 54 180C30 184 20 158 36 142C48 130 62 120 58 104C54 94 45 106 46 118L56 190C58 204 42 206 40 196" fill="none" stroke="var(--ink)" stroke-width="3"/>'
 if(names[n%12][1])g+='<text x="112" y="'+(y(step)+9)+'" font-size="28" fill="var(--red)">♯</text>'
 g+='<ellipse cx="154" cy="'+y(step)+'" rx="10" ry="7" transform="rotate(-18 154 '+y(step)+')" fill="var(--red)"/>'
 $('#flStaff').innerHTML=g
}
const sentence=keys=>{const t=keys.map(k=>keyNames[k]);return t.length>1?t.slice(0,-1).join(', ')+' and '+t.at(-1):t[0]}
let note=71
const pick=$('#flNote')
pick.innerHTML=table.map((_,i)=>'<option value="'+(low+i)+'">'+label(low+i)+'</option>').join('')
function show(n){
 note=Math.max(low,Math.min(high,n));pick.value=String(note)
 drawStaff(note)
 const list=fingerings(note)
 bank('#flAlt',list.map(f=>f[0]),i=>{
  drawKeys('#flDraw',list[i][1])
  const text=label(note)+'. Press '+sentence(list[i][1])+'.'
  $('#flRead').textContent=text+(list[i][1].includes('E')?'':' Lift the E♭ key.')+(i?' Use it only when no B comes just before or after.':'')
  $('#flDraw').setAttribute('aria-label',text)
 })
 $('#flAlt').hidden=list.length<2
 $('#flStaff').setAttribute('aria-label',label(note)+' on the treble staff')
 $('#flDown').disabled=note===low;$('#flUp').disabled=note===high
}
pick.onchange=()=>show(+pick.value)
$('#flDown').onclick=()=>show(note-1);$('#flUp').onclick=()=>show(note+1)
show(71)
// Sound. One tone at a time, and the microphone is released as soon as it is not needed.
let audio,tone,stream,timer=0
function quiet(){if(tone){try{tone.stop()}catch{}tone=null}}
function sound(){
 audio??=new (window.AudioContext||window.webkitAudioContext)()
 audio.resume?.()
 return audio
}
$('#flPlay').onclick=()=>{
 try{
  quiet();endListen()
  const ac=sound(),t=ac.currentTime+.03,out=ac.createGain(),osc=ac.createOscillator(),f=pitchOf(note),peak=note>84?.05:.11
  osc.setPeriodicWave(ac.createPeriodicWave(new Float32Array([0,0,0,0,0]),new Float32Array([0,1,.38,.14,.04])));osc.frequency.value=f
  out.gain.setValueAtTime(0,t);out.gain.linearRampToValueAtTime(peak,t+.07);out.gain.setValueAtTime(peak,t+1.7);out.gain.linearRampToValueAtTime(0,t+2)
  osc.connect(out);out.connect(ac.destination);osc.start(t);osc.stop(t+2.05);tone=osc
 }catch{$('#flRead').textContent='This browser could not play a sound.'}
}
const heard=$('#flHeard')
function needle(c){
 let g='<path d="M30 40H290" stroke="var(--line)" stroke-width="3"/><rect x="135" y="29" width="50" height="22" fill="var(--soft)" stroke="var(--muted)"/>'
 for(const [v,t] of [[-50,'50 low'],[0,'in tune'],[50,'50 high']])g+='<text x="'+(160+v*2.5)+'" y="76" font-size="15" text-anchor="middle" fill="var(--muted)">'+t+'</text>'
 if(c!==null)g+='<path d="M'+(160+c*2.5)+' 16V56" stroke="var(--red)" stroke-width="5"/>'
 $('#flNeedle').innerHTML=g
}
needle(null)
function endListen(text){
 clearInterval(timer);timer=0
 stream?.getTracks().forEach(t=>t.stop());stream=null
 $('#flListen').disabled=false;$('#flStop').disabled=true
 if(text)heard.textContent=text
}
let request=0
$('#flListen').onclick=async()=>{
 quiet()
 if(!navigator.mediaDevices?.getUserMedia){heard.textContent='This browser does not offer the microphone to this page. Use a tuner app that shows the note name instead.';return}
 const mine=++request
 $('#flListen').disabled=true;heard.textContent='Waiting for permission…'
 try{
  const got=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})
  if(mine!==request){got.getTracks().forEach(t=>t.stop());return}
  stream=got
  const ac=sound(),meter=ac.createAnalyser(),box=new Float32Array(4096)
  meter.fftSize=4096;ac.createMediaStreamSource(stream).connect(meter)
  $('#flStop').disabled=false;heard.textContent='Listening. Play one long note.'
  let last=null,times=0
  timer=setInterval(()=>{
   meter.getFloatTimeDomainData(box)
   const f=hear(box,ac.sampleRate)
   if(!f){times=0;return}
   const {n,cents}=nameOf(f)
   times=n===last?times+1:1;last=n
   if(times<3)return
   heard.textContent=label(n)+'. '+advice(cents);needle(cents)
  },90)
 }catch{if(mine===request)endListen('The microphone is not available. Allow it in the browser’s settings for this page, or use a tuner app that shows the note name.')}
}
$('#flStop').onclick=()=>{request++;endListen('The microphone is off.')}
function leave(){request++;quiet();endListen();audio?.close?.().catch(()=>{});audio=null}
addEventListener('pagehide',leave)
// Trainer
const sets=[['First octave',60,73],['Second octave',74,85],['Third octave',86,96],['All notes',60,96]]
let range4=sets[0],asked=71,held=[],streak=0,open=true
const order=['T','t','L1','L2','L3','G','R1','X1','R2','X2','R3','E','Cs','C'],short={T:'Thumb',t:'Thumb, B♭ key',L1:'1',L2:'2',L3:'3',G:'G♯',R1:'1',X1:'Trill 1',R2:'2',X2:'Trill 2',R3:'3',E:'E♭',Cs:'C♯',C:'C'}
const sides=[['#flLeft','Left hand',order.slice(0,6)],['#flRight','Right hand',order.slice(6)]]
for(const [id,title,keys] of sides)$(id).innerHTML='<span>'+title+'</span>'+keys.map(k=>'<button type="button" id="flKey'+k+'" aria-label="'+keyNames[k]+'">'+short[k]+'</button>').join('')
function drawHeld(){
 drawKeys('#flQuizDraw',held)
 for(const k of order)$('#flKey'+k).setAttribute('aria-pressed',String(held.includes(k)))
}
// One finger cannot press two of its own keys here, so choosing one releases the other.
const rivals=[['T','t'],['E','Cs','C']]
function toggle(k){
 const group=rivals.find(g=>g.includes(k))||[]
 held=held.includes(k)?held.filter(x=>x!==k):[...held.filter(x=>!group.includes(x)),k]
 drawHeld()
}
for(const k of order)$('#flKey'+k).onclick=()=>toggle(k)
$('#flQuizDraw').onclick=e=>{const k=e.target.closest?.('[data-key]')?.dataset.key;if(k)toggle(k)}
function ask(){
 const [,a,b]=range4
 let n=asked
 while(n===asked)n=a+Math.floor(Math.random()*(b-a+1))
 asked=n;held=[];open=true;drawHeld()
 $('#flAsk').textContent='Finger '+label(asked)+'.'
 $('#flQuizRead').textContent='Press the keys, then check.'+(streak?' Right in a row: '+streak+'.':'')
}
$('#flCheck').onclick=()=>{
 const r=judge(asked,held)
 if(open){streak=r.right?streak+1:0;open=!r.right}
 $('#flQuizRead').textContent=r.text+(r.right?' Right in a row: '+streak+'.'+(streak>=10?' You know this set.':''):'')
}
$('#flNext').onclick=()=>{if(open&&held.length)streak=0;ask()}
$('#flClear').onclick=()=>{held=[];drawHeld()}
bank('#flSet',sets.map(s=>s[0]),i=>{range4=sets[i];streak=0;ask()})
// Progress grid
const slot='flute-notes',clean=t=>/^[01]{37}$/.test(t||'')?t:'0'.repeat(37)
let marks=clean(pref(slot))
$('#flGrid').innerHTML=table.map((_,i)=>'<button type="button" class="secondary" id="flMark'+i+'">'+sharp(low+i)+'</button>').join('')
function drawMarks(){
 const n=[...marks].filter(c=>c==='1').length
 table.forEach((_,i)=>$('#flMark'+i).setAttribute('aria-pressed',String(marks[i]==='1')))
 $('#flGridRead').textContent=n===37?'All 37 notes are reliable. You have finished Part I.':n+' of 37 notes are reliable.'
}
function keepMarks(next){marks=next;pref(slot,marks);drawMarks()}
table.forEach((_,i)=>$('#flMark'+i).onclick=()=>keepMarks(marks.slice(0,i)+(marks[i]==='1'?'0':'1')+marks.slice(i+1)))
$('#flGridClear').onclick=()=>keepMarks('0'.repeat(37))
drawMarks()
})();
