'use strict';
;(function(){
// BEGIN CORE
// The field of a round magnet is the sum of many thin rings of current around its edge. Lengths are in meters, fields in tesla.
function ellip(m){
 let a=1,b=Math.sqrt(1-m),p=1,s=m/2
 for(let i=0;i<30&&Math.abs(a-b)>1e-12;i++){const d=(a-b)/2,t=(a+b)/2;b=Math.sqrt(a*b);a=t;p*=2;s+=p/2*d*d}
 const K=Math.PI/2/a
 return [K,K*(1-s)]
}
function ring(a,r,z){
 const q=(a+r)**2+z*z,w=(a-r)**2+z*z,[K,E]=ellip(Math.min(1-1e-12,4*a*r/q)),c=2e-7/Math.sqrt(q)
 return {out:c*z/r*(-K+(a*a+r*r+z*z)/w*E),up:c*(K+(a*a-r*r-z*z)/w*E)}
}
// Radius a, height L, strength Br. The top face is at z = 0 and r is the distance from the axis.
function magnet(a,L,Br,r,z,n=16){
 const amps=Br/(4e-7*Math.PI)*L/n;let out=0,up=0
 for(let i=0;i<n;i++){const f=ring(a,r,z+L*(i+.5)/n);out+=f.out*amps;up+=f.up*amps}
 return {out,up}
}
// Name, bare diameter in mm, ohms per meter at 20 °C, diameter with enamel in mm.
const wires=[['30 AWG (0.25 mm)',.2545,.3386,.30],['32 AWG (0.20 mm)',.2019,.5384,.24],['34 AWG (0.16 mm)',.16,.8560,.19]]
const wide=9,spare=.6
function plan(wire,turns,inside){
 const [,bare,ohms,full]=wires[wire],per=Math.floor(wide/full),rows=[];let length=0
 for(let i=0;i<turns;i++){
  const r=inside/2+.5+full*(Math.floor(i/per)*.87+.5)
  rows.push([r/1000,((i%per)+.5)*full/1000]);length+=2*Math.PI*r/1000
 }
 const layers=Math.ceil(turns/per)
 return {rows,length,layers,thick:full*(1+(layers-1)*.87),ohms:(length+spare)*ohms,grams:length*Math.PI/4*bare*bare*8.96}
}
// Newtons for each ampere, with the middle of the coil a given number of millimeters above the top of the magnet.
function push(coil,height,strength=1.31){
 let sum=0
 for(const [r,z] of coil.rows)sum+=2*Math.PI*r*magnet(.01,.02,strength,r,(height-wide/2)/1000+z).out
 return sum
}
// The front and the back of the cone push in opposite directions. The rear wave travels to the edge of the board first.
const edge=(f,half)=>20*Math.log10(2*Math.abs(Math.sin(Math.PI*f*half/343))+1e-6)
// How strong one tone is in a recording.
function tone(x,f,rate){
 let a=0,b=0,sum=0
 for(let i=0;i<x.length;i++){const w=.5-.5*Math.cos(2*Math.PI*i/x.length),p=2*Math.PI*f*i/rate;a+=x[i]*w*Math.cos(p);b+=x[i]*w*Math.sin(p);sum+=w}
 return 2*Math.hypot(a,b)/sum
}
const pitchAt=v=>40*2**(v/100*Math.log2(200))
// END CORE

// 1. The parts, seen from the side with the front at the top. One millimeter is two units.
const parts=[
 ['Cone','cone','A shallow cone of card. It is the only part that is meant to move a lot of air. The shape matters, because a flat sheet bends and a cone stays stiff.'],
 ['Voice coil','coil','About 150 turns of thin copper wire on a paper tube. When current flows, the magnet pushes the coil forward or backward, and the coil takes the cone with it.'],
 ['Magnet','magnet','Four round magnets in one stack. They stand still on the rear board and reach into the paper tube without touching it.'],
 ['Surround','surround','A ring of soft craft foam between the cone and the board. It lets the cone move in and out, and it seals the gap.'],
 ['Centering strips','strips','Four folded strips of card. They let the tube slide forward and backward and stop it from moving sideways into the magnet.'],
 ['Board','board','The front board separates the air in front of the cone from the air behind it. Without it the two would cancel most of the low notes.']
]
const u=(r,d)=>[310+2*r,62+2*d],both=f=>f(1)+f(-1)
function drawParts(key){
 const c=k=>'var(--'+(k===key?'red':'ink')+')',t=k=>k===key?'var(--tint)':'var(--soft)'
 const box=(r0,r1,d0,d1,k)=>{const [x,y]=u(Math.min(r0,r1),d0);return '<rect x="'+x+'" y="'+y+'" width="'+2*Math.abs(r1-r0)+'" height="'+2*(d1-d0)+'" fill="'+t(k)+'" stroke="'+c(k)+'" stroke-width="2"/>'}
 const line=(pts,k,w=3)=>'<polyline points="'+pts.map(p=>u(...p).join()).join(' ')+'" fill="none" stroke="'+c(k)+'" stroke-width="'+w+'"/>'
 let g=both(s=>box(s*85,s*150,-6,0,'board'))+both(s=>box(s*106,s*142,0,82,'frame'))+box(-150,150,82,94,'frame')+both(s=>box(s*48,s*50,50,82,'frame'))
 g+=both(s=>line([[s*65,2],[s*72,2],[s*76,5],[s*80,2],[s*95,2]],'surround',5))
 g+=both(s=>line([[s*74,2],[s*12.3,36]],'cone',4))+line([[-12.3,33],[0,28],[12.3,33]],'cone',3)
 g+=both(s=>line([[s*12,31],[s*12,70]],'tube',2))+box(-10,10,62,82,'magnet')+both(s=>box(s*12.5,s*15.5,58,67,'coil'))
 g+=both(s=>line([12,18,24,30,36,42,48].map((r,i)=>[s*r,i%2?44:50]),'strips',3))
 const say=(x,y,s,k,a='middle')=>'<text x="'+x+'" y="'+y+'" font-size="17" text-anchor="'+a+'" fill="'+c(k)+'">'+s+'</text>'
 g+=say(310,26,'front','frame')+say(310,276,'rear board','frame')+say(75,41,'board','board')+say(545,41,'board','board')
 $('#spkSide').innerHTML=g
}
bank('#spkPart',parts.map(p=>p[0]),i=>{drawParts(parts[i][1]);$('#spkPartRead').textContent=parts[i][2]})

// 2. Plan the coil.
let wire=1,turns=148,inside=23
const verdict=o=>o<4?'This is below 4 Ω, so do not connect it. Add turns or use thinner wire.':o<4.5?'This is just enough for an amplifier marked 4 Ω. A few more turns are safer.':o<=9?'This suits an amplifier marked 4 Ω or 4 to 8 Ω.':'This is safe for any small amplifier, but it will play more softly, because less current flows.'
function drawPlan(){
 const c=plan(wire,turns,inside),p=push(c,0)
 $('#spkPlanRead').innerHTML='<b>'+round(c.ohms,1)+' Ω</b> with '+round(c.length+spare,1)+' m of wire, in '+c.layers+' layer'+(c.layers===1?'':'s')+' that '+(c.layers===1?'is ':'are ')+round(c.thick,1)+' mm thick. The copper weighs '+round(c.grams,1)+' g.<br>Push: '+round(p,1)+' newtons for each ampere, and '+round(p/Math.sqrt(c.ohms),2)+' newtons for one watt.<br>'+verdict(c.ohms)
}
bank('#spkWire',wires.map(w=>w[0]),i=>{wire=i;drawPlan()},1)
range($('#spkPlanVars'),'spkTurns','Turns',40,260,1,148,v=>{turns=v;drawPlan()})
range($('#spkPlanVars'),'spkInside','Inside of the paper tube (mm)',21,32,1,23,v=>{inside=v;drawPlan()})
drawPlan()

// 3. The height of the coil.
const best=plan(1,148,23),peak=push(best,0)
sliders('#spkHeightVars',[['Middle of the coil above the top of the magnet (mm)',-20,15,1,-10]],h=>{
 const f=push(best,h)||0,share=Math.max(0,f/peak),X=mm=>250+7*mm,Y=mm=>150-7*mm
 let g='<rect x="'+X(-10)+'" y="'+Y(0)+'" width="140" height="140" fill="var(--soft)" stroke="var(--ink)" stroke-width="2.5"/>'+svgTag(250,Y(-17.5)+6,'magnet','ink','middle')
 for(let i=1;i<4;i++)g+=svgSeg(X(-10),Y(-5*i),X(10),Y(-5*i),'line',1.5)
 g+=both(s=>svgSeg(X(s*11.7),Y(h-wide/2-3),X(s*11.7),Y(h+wide/2+4),'muted',2)+'<rect x="'+(s>0?X(12):X(-15.5))+'" y="'+Y(h+wide/2)+'" width="24.5" height="'+7*wide+'" fill="var(--tint)" stroke="var(--red)" stroke-width="2.5"/>')
 if(share>.05)g+=both(s=>svgArrow(X(s*21),Y(h),X(s*21),Y(h)-90*share,'red',4))
 g+=svgSeg(X(-24),Y(0),X(24),Y(0),'neg',1.5,'5 5')+svgTag(440,Y(0)+5,'top of the magnet','neg')+svgTag(440,Y(h)+(Math.abs(h)<4?28:5),'coil','red')
 $('#spkHeight').innerHTML=g
 $('#spkHeightRead').textContent=(f<-.05?round(-f,1)+' newtons for each ampere, in the opposite direction. ':round(Math.abs(f),1)+' newtons for each ampere, which is '+Math.round(100*share)+'% of the push at the best height. ')+(Math.abs(h)<=2?'The coil sits around the top edge, where the field points most strongly outward.':h>0?'Up here the field has spread out and grown weak.':h<-9?'Around the middle of the magnet the pushes of the two halves cancel. Farther down they point the other way.':'Beside the magnet the field runs mostly along the tube, and only the part that points across the wire can push.')
})

// 4. Why a board helps.
sliders('#spkEdgeVars',[['Width of the board (cm)',15,120,1,40]],w=>{
 const line=half=>Array.from({length:199},(_,i)=>[10+5*i,edge(10+5*i,half)]).filter(p=>p[1]>-30),half=w/200
 plotChart('#spkEdge',[['cone alone',line(.075),'neg'],['on this board',line(half),'red']],[0,1000,-30,10],'Frequency (Hz)','Level compared with the front alone (dB)')
 const at=100,gain=edge(at,half)-edge(at,.075)
 $('#spkEdgeRead').textContent='With a '+w+' cm board the rear wave begins to weaken the sound below about '+Math.round(343/(6*half))+' Hz. For the cone alone it is about '+Math.round(343/(6*.075))+' Hz. At 100 Hz this board '+(gain<.5?'makes no difference.':'gains '+round(gain,0)+' dB.')
})

// 5. Tones for testing. One sound at a time, and everything stops when the reader leaves.
let audio,osc,out,timer=0,stream,run=0
const say=t=>$('#spkToneRead').textContent=t
function quiet(){
 clearInterval(timer);timer=0
 if(osc){const o=osc,g=out,now=audio.currentTime;osc=null;g.gain.cancelScheduledValues(now);g.gain.setTargetAtTime(0,now,.015);try{o.stop(now+.12)}catch{}}
}
function start(f,level=.2){
 quiet()
 audio??=new (window.AudioContext||window.webkitAudioContext)()
 audio.resume?.()
 osc=audio.createOscillator();out=audio.createGain();osc.frequency.value=f
 out.gain.setValueAtTime(0,audio.currentTime);out.gain.linearRampToValueAtTime(level,audio.currentTime+.05)
 osc.connect(out);out.connect(audio.destination);osc.start()
}
let pitch=200
const near=f=>f<150?'Listen for scraping. A cone that rubs is easiest to hear down here.':f<600?'The lower part of a voice lies here.':f<3000?'Speech is easiest to understand from this range.':'The sharp parts of consonants and cymbals lie up here.'
const hz=f=>(f<1000?Math.round(f):commas(Math.round(f/10)*10))+' Hz'
range($('#spkToneVars'),'spkPitch','Frequency',0,100,1,30,v=>{pitch=pitchAt(v);if(osc&&!timer){osc.frequency.setTargetAtTime(pitch,audio.currentTime,.02)}say(hz(pitch)+(osc?' is playing. ':'. ')+near(pitch))},v=>hz(pitchAt(v)))
pitch=pitchAt(30);say('Nothing is playing. Turn the amplifier down before you begin.')
const fail=()=>say('This browser could not play a sound.')
$('#spkPlay').onclick=()=>{endRun();try{start(pitch);say(hz(pitch)+' is playing. '+near(pitch))}catch{fail()}}
$('#spkSweep').onclick=()=>{
 endRun()
 try{
  start(60);let i=0
  timer=setInterval(()=>{i++;const f=60*2**(i/200*Math.log2(100));if(i>200){quiet();say('The sweep is finished. Notes that jumped out are resonances of the cone, the board or the room.');return}osc.frequency.setTargetAtTime(f,audio.currentTime,.03);if(i%4===0)say('Sweeping upward. Now '+hz(f)+'.')},100)
 }catch{fail()}
}
$('#spkStop').onclick=()=>{endRun();quiet();say('Nothing is playing.')}

// 6. Measure the speaker with a microphone. Only levels are kept, and only while the page is open.
const steps=[80,120,180,250,350,500,700,1000,1400,2000,2800,4000,5600],kept=[null,null]
function drawRuns(){
 const X=f=>70+530*Math.log2(f/70)/Math.log2(90),all=kept.flat().filter(v=>v!==null&&Number.isFinite(v)),top=all.length?Math.ceil(Math.max(...all)/10)*10:0,Y=v=>60+222*(top-Math.max(v,top-60))/60
 let g=svgTag(12,20,'Level (dB, from an arbitrary zero)','muted')+svgTag(600,334,'Frequency (Hz)','muted','end')
 for(let i=0;i<=3;i++)g+=svgSeg(70,60+74*i,600,60+74*i,'line',1)+svgTag(62,65+74*i,String(top-20*i).replace('-','−'),'muted','end')
 for(const f of [100,300,1000,3000])g+=svgSeg(X(f),60,X(f),282,'line',1)+svgTag(X(f),304,commas(f),'muted','middle')
 kept.forEach((row,k)=>{
  if(!row)return
  const col=k?'red':'neg'
  g+='<polyline points="'+row.map((v,i)=>X(steps[i]).toFixed(1)+','+Y(v).toFixed(1)).join(' ')+'" fill="none" stroke="var(--'+col+')" stroke-width="3"'+(k?'':' stroke-dasharray="9 5"')+'/>'+svgTag(k?600:480,46,k?'run B':'run A',col,'end')
 })
 $('#spkRuns').innerHTML=g
}
drawRuns()
function endRun(){
 run++
 stream?.getTracks().forEach(t=>t.stop());stream=null
 $('#spkRunA').disabled=$('#spkRunB').disabled=false
}
const told=t=>$('#spkRunRead').textContent=t,wait=ms=>new Promise(done=>setTimeout(done,ms))
function compare(){
 const [a,b]=kept
 if(!a||!b)return 'Run '+(a?'A':'B')+' is finished. Change one thing, leave the microphone where it is and make the other run.'
 const mean=(row,lo,hi)=>{const v=row.filter((_,i)=>steps[i]>=lo&&steps[i]<=hi);return v.reduce((s,x)=>s+x,0)/v.length}
 const low=mean(b,0,350)-mean(a,0,350),high=mean(b,500,9e9)-mean(a,500,9e9),word=d=>Math.abs(d)<2?'about the same':round(Math.abs(d),0)+' dB '+(d>0?'stronger':'weaker')
 return 'Compared with run A, run B is '+word(low)+' up to 350 Hz and '+word(high)+' from 500 Hz upward.'
}
async function measure(k){
 quiet();endRun()
 const mine=run
 if(!navigator.mediaDevices?.getUserMedia){told('This browser does not offer the microphone to this page. Open the site through its web address, not as a file.');return}
 $('#spkRunA').disabled=$('#spkRunB').disabled=true
 try{
  told('Waiting for permission to use the microphone.')
  const got=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})
  if(mine!==run){got.getTracks().forEach(t=>t.stop());return}
  stream=got;start(steps[0],0)
  const ear=audio.createAnalyser(),x=new Float32Array(8192);ear.fftSize=8192
  const from=audio.createMediaStreamSource(got);from.connect(ear)
  const row=[];let weak=0
  for(const f of steps){
   told('Measuring '+hz(f)+'. Please keep still.')
   ear.getFloatTimeDomainData(x);const before=tone(x,f,audio.sampleRate)
   start(f,.2);await wait(700)
   if(mine!==run){from.disconnect();return}
   ear.getFloatTimeDomainData(x);const level=tone(x,f,audio.sampleRate);quiet();await wait(350)
   if(mine!==run){from.disconnect();return}
   if(level<2*before)weak++
   row.push(20*Math.log10(Math.max(level,1e-6)))
  }
  from.disconnect();kept[k]=row;endRun();drawRuns()
  told(compare()+(weak>3?' Several tones were hardly louder than the room. Move the microphone closer or turn the amplifier up a little, then repeat both runs.':''))
 }catch{if(mine===run){quiet();endRun();told('The microphone did not start. Allow it in the browser’s settings for this page and try again.')}}
}
$('#spkRunA').onclick=()=>measure(0);$('#spkRunB').onclick=()=>measure(1)
$('#spkRunStop').onclick=()=>{quiet();endRun();told('The microphone is off.')}
function leave(){quiet();endRun()}
addEventListener('pagehide',leave)
})();
