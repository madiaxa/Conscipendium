'use strict';
;(function(){
// Exact subthreshold solution, with a vertical event marker at each crossing.
function firing(I,tau,threshold,hold,width){
 const target=-70+100*I,gap=target-threshold
 const first=gap>1e-10?tau*Math.log((target+70)/gap):Infinity
 const trace=[[0,-70]],voltage=t=>-70+100*I*(1-Math.exp(-t/tau))
 let start=0,count=0
 while(start<width){
  const hit=start+first,end=Math.min(hit,width)
  for(let t=start+1;t<end;t++)trace.push([t,voltage(t-start)])
  trace.push([end,voltage(end-start)])
  if(hit>width)break
  count++
  start=Math.min(hit+hold,width)
  trace.push([hit,-43],[hit,-70],[start,-70])
 }
 const last=trace.at(-1)[1]
 for(let t=width+1;t<=200;t++)trace.push([t,-70+(last+70)*Math.exp(-(t-width)/tau)])
 graph('#firePlot',[['Voltage',trace,'red'],['Threshold',[[0,threshold],[200,threshold]],'neg']],[0,200,-75,-39],'Time (ms)','Voltage (mV)')
 $('#fireRead').innerHTML='<b>'+count+' spikes in 200 ms</b> · '+(5*count)+' Hz over this window.<br>Target '+round(target,1)+' mV · '+(first<=width?'first spike at '+round(first,2)+' ms':isFinite(first)?'pulse ends before the crossing at '+round(first,2)+' ms':'target never crosses threshold')+'<br>With continuous current the long-run rate is '+round(1000/(first+hold),1)+' Hz.'
}
function setupFire(){
 sliders('#fireVars',[['Input (nA)',0,.45,.01,.2],['Time constant (ms)',5,60,1,20],['Threshold (mV)',-63,-45,1,-55],['Refractory hold (ms)',1,10,1,2],['Pulse duration (ms)',5,200,5,200]],firing)
}
setupFire()
$('#fireReset').onclick=setupFire

// Both targets are specified in the same SVG coordinate system.
bank('#illusionPick',['Brightness contrast','Müller-Lyer length'],mode=>{
 const reveal=$('#isolate')
 reveal.checked=false
 $('#illusionTask').textContent=mode?'Adjust the lower shaft to look as long as the upper one. Judge only the horizontal parts.':'Make the right small square look as bright as the left. Compare the centers.'
 function draw(v){
  const show=reveal.checked
  $('#illusionVarsParam0Value').hidden=!show
  const gray=g=>'rgb('+[g,g,g].join(',')+')'
  let g=''
  if(mode){
   for(const [y,length,sign] of [[66,260,-1],[184,v,1]]){
    const l=280-length/2,r=280+length/2,d=42*sign
    g+='<path stroke="var(--ink)" stroke-width="4" fill="none" d="M'+l+' '+y+'H'+r+'"/>'
    if(!show)for(const [x,a] of [[l,d],[r,-d]])g+='<path d="M'+(x+a)+' '+(y-39)+'L'+x+' '+y+'L'+(x+a)+' '+(y+39)+'" stroke="var(--ink)" stroke-width="4" fill="none"/>'
   }
   if(show)g+='<path d="M150 38V212M410 38V212" stroke="var(--red)" stroke-dasharray="5 4" stroke-width="2"/>'
  }else{
   for(const [x,bg,level] of [[0,38,130],[280,220,v]]){
    g+='<rect x="'+x+'" width="280" height="250" fill="'+gray(show?165:bg)+'"/><rect x="'+(x+94)+'" y="79" width="92" height="92" fill="'+gray(level)+'"/>'
   }
   if(show)g+='<path d="M184 125H282" stroke="'+gray(130)+'" stroke-width="30"/><path d="M280 125H376" stroke="'+gray(v)+'" stroke-width="30"/>'
  }
  $('#illusionView').innerHTML=g
  $('#illusionRead').textContent=!show?'Make your match, then reveal the physical values.':mode?'Upper 260 units · lower '+v+' units. Difference '+(v-260)+' units. Guides mark the upper endpoints.':'Left 130 · right '+v+' on a 0–255 gray scale. Difference '+(v-130)+'. The strip joins the two samples.'
  reveal.onchange=()=>draw(v)
 }
 sliders('#illusionVars',[mode?['Lower length',160,360,1,260]:['Right gray',40,220,1,130]],draw)
})
// Time only deliberate responses. Discard a trial interrupted by leaving the page.
let rtMode=0,phase='idle',timer,frame,onset,expected
const stats=()=>[0,1].map(()=>({times:[],early:0,errors:0}))
let results=stats()
function reportRT(){
 $('#rtRead').innerHTML=results.map(({times,early,errors},i)=>{
  const a=times.slice().sort((x,y)=>x-y),n=a.length,med=n?(a[Math.floor(n/2)]+a[Math.floor((n-1)/2)])/2:0
  return '<b>'+(i?'Choice':'Simple')+'</b> · '+n+' correct · '+(n?'median '+Math.round(med)+' ms':'no median yet')+' · '+errors+' wrong · '+early+' early'
 }).join('<br>')
}
function stopRT(msg){
 clearTimeout(timer);cancelAnimationFrame(frame);phase='idle'
 $('#rtStart').disabled=false
 $('#rtLeft').disabled=$('#rtRight').disabled=true
 $('#rtCue').textContent=msg
 $('#rtCue').classList.remove('readyNow')
 reportRT()
}
bank('#rtPick',['Simple','Choice'],i=>{rtMode=i;stopRT('Ready')})
$('#rtStart').onclick=()=>{
 if(phase!=='idle')return
 phase='wait'
 $('#rtStart').disabled=true;$('#rtLeft').disabled=false;$('#rtRight').disabled=!rtMode
 $('#rtCue').textContent='Wait for the cue…'
 expected=rtMode&&Math.random()<.5?1:0
 timer=setTimeout(()=>{
  frame=requestAnimationFrame(()=>{
   phase='go'
   $('#rtCue').textContent=rtMode?(expected?'→ J · Right':'← F · Left'):'GO · F'
   $('#rtCue').classList.add('readyNow')
   onset=performance.now()
   timer=setTimeout(()=>stopRT('No response within 8 seconds. Trial discarded.'),8000)
  })
 },900+Math.random()*2100)
}
function respond(i){
 if(phase==='idle')return
 const ms=performance.now()-onset,block=results[rtMode]
 if(phase==='wait'){block.early++;stopRT('Too soon. Start another trial.')}
 else if(i!==expected){block.errors++;stopRT('Wrong side. Excluded from the median.')}
 else{block.times.push(ms);stopRT(Math.round(ms)+' ms · Correct')}
}
$('#rtLeft').onclick=()=>respond(0)
$('#rtRight').onclick=()=>respond(1)
document.addEventListener('keydown',e=>{
 if(phase==='idle'||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,textarea,select')||$('#modal').open)return
 const key=e.key.toLowerCase()
 if(key==='f'||key==='j'){e.preventDefault();respond(+(key==='j'))}
})
$('#rtReset').onclick=()=>{results=stats();stopRT('Ready')}

// Serial recall. Keep digit strings intact, including leading zeros.
let length=6,condition=0,sequence='',memTimer,records=new Map()
const conditions=['Plain','Grouped','Plain + 8 s delay','Grouped + 8 s delay']
const answer=$('#memAnswer')
function endMemory(){
 clearTimeout(memTimer)
 sequence='';answer.value=''
 answer.disabled=$('#memCheck').disabled=true
 $('#memCue').textContent='Ready'
}
function resetMemory(){
 endMemory();records.clear()
 $('#memRead').textContent=$('#memTable').innerHTML=''
}
sliders('#memVars',[['Digits per list',4,12,1,6]],n=>{length=n;endMemory()})
bank('#memPick',conditions,i=>{condition=i;endMemory()})
$('#memReset').onclick=resetMemory
$('#memStart').onclick=()=>{
 endMemory()
 sequence=Array.from({length},()=>Math.floor(Math.random()*10)).join('')
 $('#memRead').textContent=''
 $('#memCue').textContent=condition%2?sequence.match(/.{1,3}/g).join(' '):sequence
 function recall(){
  $('#memCue').textContent='Recall the list'
  answer.disabled=$('#memCheck').disabled=false
  answer.focus({preventScroll:true})
 }
 memTimer=setTimeout(()=>{
  if(condition<2)recall()
  else{
   $('#memCue').textContent='Months backward…'
   memTimer=setTimeout(recall,8000)
  }
 },3000)
}
function score(){
 if(answer.disabled||!sequence)return
 const guess=answer.value.replace(/\s/g,'')
 if(!/^\d+$/.test(guess)||guess.length!==length){
  $('#memRead').textContent='Use '+length+' digits, including any leading zeros. Guess missing positions.'
  return
 }
 const key=length+' · '+conditions[condition]
 const record=records.get(key)||{n:0,exact:0,matches:Array(length).fill(0)}
 record.n++
 record.exact+=+(guess===sequence)
 let matched=0
 ;[...guess].forEach((v,i)=>{if(v===sequence[i]){record.matches[i]++;matched++}})
 records.set(key,record)
 $('#memRead').textContent='Target '+sequence+' · response '+guess+' · '+matched+' of '+length+' positions correct.'
 $('#memTable').innerHTML='<table><tr><th>Digits and condition</th><th>Exact lists</th><th>By position, %</th></tr>'+[...records].map(([k,r])=>'<tr><td>'+k+'</td><td>'+r.exact+' / '+r.n+'</td><td>'+r.matches.map(n=>Math.round(n/r.n*100)).join(' · ')+'</td></tr>').join('')+'</table>'
 endMemory()
}
$('#memCheck').onclick=score
answer.onkeydown=e=>{if(e.key==='Enter')score()}
function interrupt(){
 if(phase!=='idle')stopRT('Interrupted. Trial discarded.')
 if(sequence){endMemory();$('#memCue').textContent='Interrupted. Try again.'}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt()})
window.addEventListener('pagehide',interrupt)

// Use separate deterministic random streams for policy and potential rewards.
function rng(seed){
 let s=seed>>>0
 return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}
}
let seed=2741,policy,outcomes,q,p,history,switches,count,visits,total,regret,last,alpha=.2,epsilon=.1
function restart(){
 policy=rng(seed);outcomes=rng(seed^0x91c84c35)
 q=[.5,.5];p=[.8,.2];count=total=regret=0;visits=[0,0]
 last='Choose a patch or let the agent choose.'
 history=[[0,...q]];switches=[]
 renderBandit()
}
function step(manual){
 const explore=policy()<epsilon,coin=policy()<.5?0:1
 const arm=manual??(explore||q[0]===q[1]?coin:+(q[1]>q[0]))
 const r=+(outcomes()<p[arm]),old=q[arm],delta=r-old
 q[arm]+=alpha*delta
 total+=r;count++;visits[arm]++
 regret+=Math.max(...p)-p[arm]
 last=(manual!==undefined?'Manual':explore?'Explore':'Greedy')+' · '+('AB'[arm])+' earned '+r+' · '+round(old)+' + '+alpha+' × ('+round(delta)+') = '+round(q[arm])
 history.push([count,...q])
 if(history.length>201)history.shift()
}
function renderBandit(){
 const lo=history[0][0],hi=Math.max(10,count)
 graph('#rlPlot',[['A',history.map(h=>[h[0],h[1]]),'red'],['B',history.map(h=>[h[0],h[2]]),'neg']],[lo,hi,0,1],'Visit','Estimate')
 for(const t of switches.filter(t=>t>=lo))$('#rlPlot').insertAdjacentHTML('beforeend','<path stroke="var(--ink)" d="M'+(66+505*(t-lo)/(hi-lo))+' 56V294"/>')
 $('#rlWorld').textContent='Seed '+seed+' · reward chance A '+Math.round(100*p[0])+'% · B '+Math.round(100*p[1])+'% · vertical lines mark swaps.'
 $('#rlRead').innerHTML='<b>A '+round(q[0])+'</b> ('+visits[0]+' visits) · <b>B '+round(q[1])+'</b> ('+visits[1]+' visits)<br>'+last+'<br>'+total+' rewards in '+count+' visits · expected cumulative regret '+round(regret,1)
}
sliders('#rlVars',[['Learning rate α',0,1,.05,.2],['Exploration ε',0,1,.05,.1]],(a,e)=>{alpha=a;epsilon=e})
$('#visitA').onclick=()=>{step(0);renderBandit()}
$('#visitB').onclick=()=>{step(1);renderBandit()}
$('#agentStep').onclick=()=>{step();renderBandit()}
$('#agentMany').onclick=()=>{for(let i=0;i<100;i++)step();renderBandit()}
$('#rlSwap').onclick=()=>{
 p.reverse()
 switches=switches.filter(t=>t>=history[0][0])
 if(switches.at(-1)===count)switches.pop();else switches.push(count)
 last='Probabilities swapped. Estimates unchanged until the next observation.'
 renderBandit()
}
$('#rlReset').onclick=restart
$('#rlNew').onclick=()=>{seed=seed%999999+1;restart()}
restart()
practice('#mindPractice',[
 ['At 37 °C a monovalent positive ion is ten times as concentrated outside as inside. Find its reversal potential.','mV',61.5,.2,'Use log₁₀ of outside divided by inside.','The log is 1, so E = +61.5 mV.'],
 ['A 5 mV potential decays for 20 ms with τ = 20 ms. How much remains?','mV',5/Math.E,.02,'Multiply by exp(−1).','After one time constant about 37% remains, or 1.84 mV.'],
 ['Of 40 empty trials, a participant reports a signal 6 times. Find the false-alarm percentage.','%',15,.01,'Only empty trials enter the denominator.','100 × 6/40 = 15%.'],
 ['A patch has value 0.8. After reward 0 and α = 0.25, what is its updated value?','reward units',.6,.001,'The error is negative.','0.8 + 0.25 × (−0.8) = 0.6.'],
 ['A neuron fires 16 times in 250 ms. Find its average rate.','Hz',64,.01,'Express duration in seconds.','16/0.25 = 64 spikes per second.']
])
})();
