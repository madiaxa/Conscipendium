'use strict';
;(function(){
// One player for the whole page. A loop is a function that returns its length in seconds and its strokes as [time, voice].
let audio,timer=null
const stop=()=>{clearInterval(timer);timer=null}
function stroke(at,voice){
 const g=audio.createGain(),[freq,end,level,long]={low:[150,55,.5,.16],mid:[430,300,.26,.09],high:[1500,1400,.13,.04],soft:[900,900,.05,.03]}[voice],o=audio.createOscillator()
 o.type=voice==='high'?'triangle':'sine'
 o.frequency.setValueAtTime(freq,at);o.frequency.exponentialRampToValueAtTime(end,at+long)
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(level,at+.004);g.gain.exponentialRampToValueAtTime(.0001,at+long)
 o.connect(g);g.connect(audio.destination);o.start(at);o.stop(at+long+.02)
}
async function play(loop){
 stop()
 try{
  audio??=new (window.AudioContext||window.webkitAudioContext)()
  if(audio.state!=='running')await audio.resume()
 }catch{toast('Sound is unavailable in this browser.');return}
 stop()
 // Strokes are placed a little ahead of time. A changed setting is heard from the next stroke on.
 let from=audio.currentTime+.08,phase=0
 timer=setInterval(()=>{
  const until=audio.currentTime+.15
  if(from<audio.currentTime-.5)from=audio.currentTime+.05
  while(from<until){
   const {length,strokes}=loop(),now=phase*length,next=[...new Set(strokes.map(s=>s[0]/length))].sort((a,b)=>a-b)
   strokes.filter(s=>Math.abs(s[0]-now)<1e-6*length+1e-9).forEach(s=>stroke(from,s[1]))
   const later=next.find(p=>p>phase+1e-6),to=later===undefined?1+(next[0]??0):later
   from+=Math.max(.02,(to-phase)*length);phase=later===undefined?(next[0]??0):later
  }
 },40)
}
addEventListener('pagehide',()=>{stop();audio?.close?.();audio=undefined})
for(const id of ['Tempo','Sync','Euclid','Poly','Swing'])$('#rb'+id+'Stop').onclick=stop

// Tapping. Only the last 16 taps count.
let taps=[]
function tapText(){
 const gaps=taps.slice(1).map((t,i)=>t-taps[i])
 if(gaps.length<3)return taps.length?taps.length+(taps.length===1?' tap':' taps')+' so far. Go on evenly.':'No taps yet. Press Tap at least four times.'
 const mean=gaps.reduce((a,b)=>a+b)/gaps.length,off=Math.sqrt(gaps.reduce((s,g)=>s+(g-mean)**2,0)/(gaps.length-1))
 return '<b>'+round(60000/mean,0)+' taps a minute, or one in '+round(mean,0)+' ms.</b> Your intervals vary by about '+round(off,0)+' ms, which is '+round(100*off/mean,1)+'% of the interval.'
}
$('#rbTap').onclick=()=>{
 const t=performance.now()
 if(taps.length&&t-taps.at(-1)>4000)taps=[]
 taps=[...taps,t].slice(-17);$('#rbTapRead').innerHTML=tapText()
}
$('#rbTapNew').onclick=()=>{taps=[];$('#rbTapRead').innerHTML=tapText()}

let bpm=100
sliders('#rbTempo',[['Clicks per minute',20,600,10,100]],v=>{
 bpm=v
 const gap=60000/v
 $('#rbTempoRead').innerHTML='<b>One click every '+round(gap,0)+' ms.</b> '+(gap>1800?'This is slower than the limit of about 1,800 ms. Most people fill the gap by counting.':gap>1000?'A slow pulse. Many people divide it in their mind.':gap>=300?'Within the comfortable range for a beat.':gap>125?'Quick. Many people tap only every second or fourth click.':'Near the limit of about 100 to 125 ms. You hear groups and not single beats.')
})
$('#rbTempoPlay').onclick=()=>play(()=>({length:60/bpm,strokes:[[0,'high']]}))

// Syncopation in a bar of 16 steps, after Longuet-Higgins and Lee.
const weight=[0,-4,-3,-4,-2,-4,-3,-4,-1,-4,-3,-4,-2,-4,-3,-4]
function syncopation(bar){
 let sum=0
 bar.forEach((on,i)=>{
  if(!on)return
  let best=0
  for(let k=1;k<16&&!bar[(i+k)%16];k++)best=Math.max(best,weight[(i+k)%16]-weight[i])
  sum+=best
 })
 return sum
}
const bars=[['Four even strokes','x...x...x...x...'],['Tresillo, twice','x..x..x.x..x..x.'],['Son clave','x..x..x...x.x...'],['Between the beats','..x...x...x...x.'],['Every step','xxxxxxxxxxxxxxxx'],['Empty','................']]
const readBar=s=>[...s].map(c=>c==='x')
let bar=readBar(bars[0][1]),pace=100
const cells=()=>$$('#rbSyncGrid button')
$('#rbSyncGrid').innerHTML=bar.map((_,i)=>'<button type="button" aria-pressed="false" aria-label="Step '+(i+1)+'"'+(i%4?'':' class="onBeat"')+'>'+(i%4?'·':i/4+1)+'</button>').join('')
function drawBar(){
 cells().forEach((b,i)=>b.setAttribute('aria-pressed',String(bar[i])))
 const s=syncopation(bar),n=bar.filter(Boolean).length
 $('#rbSyncRead').innerHTML=n?'<b>Syncopation score '+s+'.</b> '+n+(n===1?' stroke':' strokes')+' on steps '+bar.map((on,i)=>on?i+1:0).filter(Boolean).join(', ')+'. '+(s===0?'No stroke pulls against an empty stronger place.':s<6?'A few strokes pull against the beat.':s<11?'Many strokes pull against the beat.':'So much pulls against the beat that a listener may lose it.'):'Nothing is played. Press some of the steps.'
}
cells().forEach((b,i)=>b.onclick=()=>{bar[i]=!bar[i];$$('#rbSyncSet button').forEach(x=>x.setAttribute('aria-pressed','false'));drawBar()})
bank('#rbSyncSet',bars.map(b=>b[0]),i=>{bar=readBar(bars[i][1]);drawBar()})
sliders('#rbSyncTempo',[['Tempo (bpm)',50,160,5,100]],v=>{pace=v})
$('#rbSyncPlay').onclick=()=>play(()=>({length:240/pace,strokes:[...[0,4,8,12].map(i=>[i*15/pace,'soft']),...bar.flatMap((on,i)=>on?[[i*15/pace,'mid']]:[])]}))

// Bjorklund's method: join the groups that are left over to the front ones until at most one is left.
function euclid(k,n){
 let front=Array.from({length:k},()=>[1]),rest=Array.from({length:n-k},()=>[0])
 while(rest.length>1){
  const m=Math.min(front.length,rest.length),joined=front.slice(0,m).map((g,i)=>[...g,...rest[i]])
  rest=front.length>m?front.slice(m):rest.slice(m);front=joined
 }
 return [...front,...rest].flat()
}
let circle=[]
sliders('#rbEuclid',[['Steps in the circle',4,24,1,8],['Strokes',1,24,1,3],['Turn the pattern by (steps)',0,23,1,0]],(n,k,turn)=>{
 const strokes=Math.min(k,n),base=euclid(strokes,n)
 circle=base.map((_,i)=>base[(i+turn)%n])
 const at=circle.flatMap((v,i)=>v?[i]:[]),gaps=at.map((p,i)=>((at[(i+1)%at.length]-p+n-1)%n)+1),xy=i=>[310+125*Math.sin(2*Math.PI*i/n),165-125*Math.cos(2*Math.PI*i/n)]
 let g='<circle cx="310" cy="165" r="125" fill="none" stroke="var(--line)" stroke-width="2"/>'
 if(at.length>1)g+='<path d="M'+at.map(i=>xy(i).map(v=>v.toFixed(1)).join(' ')).join('L')+'Z" fill="var(--tint)" stroke="var(--red)" stroke-width="2.5"/>'
 circle.forEach((v,i)=>{const [x,y]=xy(i);g+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(v?11:6)+'" fill="var(--'+(v?'red':'paper')+')" stroke="var(--'+(v?'red':'muted')+')" stroke-width="2"/>'})
 $('#rbEuclidPlot').innerHTML=g+svgTag(310,20,'start','muted','middle')
 $('#rbEuclidRead').innerHTML='<b>'+circle.map(v=>v?'x':'.').join(' ')+'</b><br>'+strokes+(strokes===1?' stroke in ':' strokes in ')+n+' steps, with gaps of '+gaps.join(', ')+'. '+(k>n?'There are only '+n+' places, so every step has a stroke. ':'')+(new Set(gaps).size===1?'The division is exact, so this is an even pulse.':'The gaps differ by one step at most.')
})
$('#rbEuclidPlay').onclick=()=>play(()=>({length:circle.length*.16,strokes:[[0,'soft'],...circle.flatMap((v,i)=>v?[[i*.16,'mid']]:[])]}))

// Two even pulses in one cycle.
const common=(a,b)=>b?common(b,a%b):a
let pair=[3,2,2]
sliders('#rbPoly',[['Upper pulse (strokes)',2,9,1,3],['Lower pulse (strokes)',2,9,1,2],['Length of the cycle (s)',1,4,.1,2]],(a,b,t)=>{
 pair=[a,b,t]
 const meet=common(a,b),small=a*b/meet,X=p=>40+540*p
 let g=''
 for(let i=0;i<=small;i++)g+=svgSeg(X(i/small),40,X(i/small),160,'line',1)
 for(let i=0;i<meet;i++)g+=svgSeg(X(i/meet),30,X(i/meet),170,'ink',2,'5 5')
 for(let i=0;i<a;i++)g+='<circle cx="'+X(i/a).toFixed(1)+'" cy="60" r="12" fill="var(--red)"/>'
 for(let i=0;i<b;i++)g+='<rect x="'+(X(i/b)-11).toFixed(1)+'" y="129" width="22" height="22" fill="var(--neg)"/>'
 $('#rbPolyPlot').innerHTML=g+svgTag(40,24,a+' strokes','red')+svgTag(40,196,b+' strokes','neg')
 $('#rbPolyRead').innerHTML='<b>'+a+' against '+b+' needs '+small+' small steps and meets '+(meet===1?'once':meet===2?'twice':meet+' times')+' in a cycle.</b> You hear '+(a+b-meet)+' different moments. '+(a===b?'The two pulses are the same.':meet>1?'It is '+a/meet+' against '+b/meet+', played '+(meet===2?'twice':meet+' times')+'.':'')
})
$('#rbPolyPlay').onclick=()=>play(()=>{const [a,b,t]=pair;return {length:t,strokes:[...Array.from({length:a},(_,i)=>[i*t/a,'high']),...Array.from({length:b},(_,i)=>[i*t/b,'low'])]}})

let swing=[120,2]
sliders('#rbSwing',[['Tempo (bpm)',50,320,5,120],['Swing ratio (long : short)',1,4,.1,2]],(v,r)=>{
 swing=[v,r]
 const beat=60000/v,short=beat/(1+r),w=560*r/(1+r)
 $('#rbSwingPlot').innerHTML='<rect x="30" y="45" width="'+w.toFixed(1)+'" height="50" fill="var(--tint)" stroke="var(--red)" stroke-width="2"/><rect x="'+(30+w).toFixed(1)+'" y="45" width="'+(560-w).toFixed(1)+'" height="50" fill="var(--soft)" stroke="var(--neg)" stroke-width="2"/>'+svgTag(30,30,'long '+round(beat-short,0)+' ms','red')+svgTag(590,130,'short '+round(short,0)+' ms','neg','end')
 $('#rbSwingRead').innerHTML='<b>A beat of '+round(beat,0)+' ms is split into '+round(beat-short,0)+' and '+round(short,0)+' ms.</b> '+(short<99.5?'The short note is below 100 ms, shorter than most of those measured by Friberg and Sundström.':r===1?'The halves are equal, or straight.':'The short note is at least 100 ms long.')
})
$('#rbSwingPlay').onclick=()=>play(()=>{const beat=60/swing[0];return {length:2*beat,strokes:[[0,'low'],[0,'high'],[beat*swing[1]/(1+swing[1]),'high'],[beat,'mid'],[beat,'high'],[beat+beat*swing[1]/(1+swing[1]),'high']]}})
})();
