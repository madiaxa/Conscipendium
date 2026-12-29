'use strict';
;(function(){
 const line=(x,y,u,v,c='muted',w=2,dash='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="var(--'+c+')" stroke-width="'+w+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'
 const label=(x,y,s,c='ink',a='start')=>'<text x="'+x+'" y="'+y+'" font-size="16" text-anchor="'+a+'" fill="var(--'+c+')">'+s+'</text>'
 const mean=v=>v.reduce((s,x)=>s+x,0)/v.length
 const middle=v=>{const s=[...v].sort((a,b)=>a-b),k=s.length>>1;return s.length%2?s[k]:(s[k-1]+s[k])/2}

 // Cueing task. One timer runs at a time and leaving the lesson stops it.
 let timer,trial=null,plan=[],log=[]
 function cueScene(arrow,dot){
  let g=''
  for(const x of [60,470])g+='<rect x="'+x+'" y="50" width="90" height="90" rx="6" fill="var(--soft)" stroke="var(--muted)" stroke-width="2.5"/>'
  g+=line(298,95,322,95,'ink',3)+line(310,83,310,107,'ink',3)
  if(arrow){const s=arrow;g+='<path d="M'+(310-s*34)+' 150H'+(310+s*34)+'M'+(310+s*18)+' 138L'+(310+s*36)+' 150L'+(310+s*18)+' 162" fill="none" stroke="var(--neg)" stroke-width="5" stroke-linecap="round"/>'}
  if(dot)g+='<circle cx="'+(dot<0?105:515)+'" cy="95" r="20" fill="var(--red)"/>'
  $('#atCue').innerHTML=g
 }
 function shuffle(v){for(let i=v.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[v[i],v[j]]=[v[j],v[i]]}return v}
 function halt(){clearTimeout(timer);trial=null}
 function nextTrial(){
  if(!plan.length){finish();return}
  const [side,right]=plan.pop(),arrow=right?side:-side
  trial={side,right,ready:false};cueScene(0,0)
  $('#atCueRead').textContent='Trial '+(24-plan.length)+' of 24. Eyes on the cross.'
  timer=setTimeout(()=>{
   cueScene(arrow,0)
   timer=setTimeout(()=>{cueScene(arrow,side);trial.ready=true;trial.start=performance.now()},350+Math.random()*350)
  },700)
 }
 function answer(side){
  if(!trial)return
  if(!trial.ready){clearTimeout(timer);plan.unshift([trial.side,trial.right]);trial=null;$('#atCueRead').textContent='Too early. Wait for the dot. That trial will return later.';cueScene(0,0);timer=setTimeout(nextTrial,1100);return}
  const time=performance.now()-trial.start
  log.push({time,right:trial.right,correct:side===trial.side});trial=null;cueScene(0,0)
  timer=setTimeout(nextTrial,350)
 }
 function finish(){
  trial=null;$('#atCueStart').textContent='Start again'
  $('#atCueRead').textContent=summary(log)
 }
 function summary(rows){
  const good=rows.filter(r=>r.correct&&r.time<2000),a=good.filter(r=>r.right).map(r=>r.time),b=good.filter(r=>!r.right).map(r=>r.time)
  if(a.length<3||b.length<3)return 'Too few correct, timely answers to compare. Try again.'
  const gap=middle(b)-middle(a)
  return 'Typical time with a helpful arrow '+round(middle(a),0)+' ms, with a misleading one '+round(middle(b),0)+' ms. '+(gap>5?'Misleading arrows cost you about '+round(gap,0)+' ms.':gap<-5?'Yours came out reversed, which can happen by chance with only '+b.length+' misleading trials.':'There is hardly a difference this time.')+' '+(rows.length-good.length===1?'1 trial was':rows.length-good.length+' trials were')+' left out.'
 }
 $('#atCueStart').onclick=()=>{halt();log=[];plan=shuffle([-1,1].flatMap(s=>Array.from({length:12},(_,i)=>[s,i<9])));$('#atCueStart').textContent='Restart';nextTrial()}
 $('#atCueLeft').onclick=()=>answer(-1);$('#atCueRight').onclick=()=>answer(1)
 $('#atCueLab').onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();if(!e.repeat)answer(e.key==='ArrowLeft'?-1:1)}}
 cueScene(0,0)
 addEventListener('pagehide',halt)

 // Visual search. Times are kept by kind of search and number of bars.
 const sizes=[6,18,36];let kind=0,shown=0,times=[{},{}],turn=0,order=[]
 const bar=(red,up)=>'<svg class="atBar" viewBox="0 0 40 40" aria-hidden="true"><rect x="'+(up?15:4)+'" y="'+(up?4:15)+'" width="'+(up?10:32)+'" height="'+(up?32:10)+'" rx="2" fill="var(--'+(red?'red':'neg')+')"/></svg>'
 function report(){
  const rows=times[kind],parts=sizes.map(n=>n+' bars: '+(rows[n]?.length?round(mean(rows[n]),0)+' ms ('+rows[n].length+')':'not yet'))
  const slope=rows[6]?.length&&rows[36]?.length?(mean(rows[36])-mean(rows[6]))/30:null
  $('#atFindRead').textContent=['One feature. ','Two features combined. '][kind]+parts.join('. ')+'.'+(slope===null?'':' Each extra bar adds about '+round(slope,0)+' ms.')
 }
 function display(){
  if(!order.length)order=shuffle([...sizes])
  const n=order.pop(),cells=shuffle(Array.from({length:48},(_,i)=>i)).slice(0,n)
  const at=new Map(cells.map((c,i)=>[c,i===0?[true,true]:kind===0?[false,true]:i%2?[false,true]:[true,false]]))
  $('#atField').innerHTML=Array.from({length:48},(_,i)=>at.has(i)?'<button type="button" aria-label="Bar">'+bar(...at.get(i))+'</button>':'<span></span>').join('')
  const target=[...cells].filter(c=>c<cells[0]).length
  shown=performance.now()
  $$('#atField button').forEach((b,i)=>b.onclick=()=>{
   if(!shown)return
   if(i!==target){$('#atFindRead').textContent='Not that one. Look for the upright red bar.';return}
   (times[kind][n]??=[]).push(performance.now()-shown);shown=0;$('#atField').innerHTML='';$('#atFindNext').focus();report()
  })
  $('#atFindRead').textContent=n+' bars. Click the upright red one.'
 }
 $('#atFindNext').onclick=display
 $('#atFindClear').onclick=()=>{times=[{},{}];shown=0;$('#atField').innerHTML='';report()}
 bank('#atFindKind',['Red upright among blue upright','Red upright among red flat and blue upright'],i=>{kind=i;order=[];shown=0;$('#atField').innerHTML='';report()})

 sliders('#atBiasVars',[['Favorite object alone (pulses per second)',10,100,1,60],['Other object alone (pulses per second)',0,60,1,10],['Weight on the favorite',.1,8,.1,1],['Weight on the other',.1,8,.1,1]],(A,B,a,b)=>{
  const s=.2,both=(a*A+b*B)/(a+b+s),X=v=>210+v*3.6
  $('#atBias').innerHTML=[['Favorite alone',A,'neg'],['Other alone',B,'neg'],['Both together',both,'red']].map(([name,v,c],i)=>label(200,48+i*62,name,'ink','end')+'<rect x="210" y="'+(26+i*62)+'" width="'+(v*3.6).toFixed(1)+'" height="34" rx="3" fill="var(--'+c+')"/>'+label((X(v)+10).toFixed(1),48+i*62,round(v,1))).join('')
  const share=100*a/(a+b)
  $('#atBiasRead').textContent='('+round(a,1)+' × '+A+' + '+round(b,1)+' × '+B+') / ('+round(a,1)+' + '+round(b,1)+' + 0.2) = '+round(both,1)+' pulses per second. '+(share>80?'The cell behaves almost as if only its favorite were there.':share<20?'The cell nearly ignores its favorite, although it is still in view.':'Both objects shape the response.')
 })

 // Hand-made keys: [noun, main subject, value]. Nearness runs from 0 at the first word to 1 at the last.
 const words=[['The',0,0,0],['cat',1,1,1],['that',0,0,0],['chased',0,0,0],['the',0,0,0],['mice',1,0,-1]]
 function softmax(scores){const top=Math.max(...scores),e=scores.map(s=>Math.exp(s-top)),sum=e.reduce((x,y)=>x+y,0);return e.map(x=>x/sum)}
 sliders('#atHeadVars',[['Query asks for a noun',0,5,.5,2],['Query asks for the main subject',0,5,.5,0],['Query asks for a near word',0,5,.5,2],['Sharpness (multiplies every score)',0,3,.1,1]],(noun,subject,near,sharp)=>{
  const scores=words.map(([,n,s],i)=>sharp*(noun*n+subject*s+near*i/5)),w=softmax(scores),out=w.reduce((t,x,i)=>t+x*words[i][3],0)
  let g=line(30,230,590,230,'muted',1.5)
  words.forEach(([name],i)=>{
   const x=40+i*92,h=w[i]*170
   g+='<rect x="'+x+'" y="'+(230-h).toFixed(1)+'" width="66" height="'+h.toFixed(1)+'" rx="3" fill="var(--'+(i===1?'red':'neg')+')"/>'+label(x+33,(221-h).toFixed(1),round(w[i],2),'ink','middle')+label(x+33,254,name,'ink','middle')+label(x+33,280,round(scores[i],1),'muted','middle')
  })
  g+=label(590,308,'Above each bar: weight. Below each word: score.','muted','end')
  $('#atHead').innerHTML=g
  $('#atHeadRead').textContent='The mixture of values is '+round(w[1],2)+' × 1 + '+round(w[5],2)+' × (−1) = '+round(out,2)+'. '+(Math.abs(out)<.05?'That is undecided between “was” and “were.”':out>0?'Positive means singular, so the choice is “was.”':'Negative means plural, so the choice is “were.” The nearest noun has misled it.')+(sharp===0?' With no sharpness every word gets the same weight.':'')
 })

 sliders('#atNeedleVars',[['Score of the relevant item',0,14,.1,5],['Distractors, as a power of ten',0,5,.1,2]],(s,p)=>{
  const n=Math.round(10**p),share=k=>Math.exp(s)/(Math.exp(s)+k)
  graph('#atNeedle',[['Relevant',Array.from({length:101},(_,i)=>[i/20,share(10**(i/20))]),'red'],['Half',[[0,.5],[5,.5]],'neg']],[0,5,0,1],'Distractors (power of ten)','Weight')
  $('#atNeedleRead').textContent=n.toLocaleString('en-US')+(n===1?' distractor':' distractors')+'. The relevant item gets '+round(100*share(n),1)+'% of the weight. To hold half of it, the score must lead by '+round(Math.log(n),1)+' points.'
 })

 practice('#atPractice',[
  ['Your median time is 312 ms after a helpful arrow and 347 ms after a misleading one. What is the cost of the wrong expectation?','milliseconds',35,.1,'Subtract.','347 − 312 = 35.'],
  ['Search takes 620 ms with 6 bars and 1,340 ms with 36 bars. How much time does each extra bar add?','milliseconds',24,.1,'Divide the extra time by the extra bars.','720 / 30 = 24.'],
  ['A neuron fires 80 pulses per second for one object and 20 for another. The weights are 3 and 1, with s = 0. How fast does it fire for both?','pulses per second',65,.1,'Take the weighted average.','(3 × 80 + 1 × 20) / 4 = 65.'],
  ['Two items have scores of 1 and 0. What softmax weight does the first receive?','a number from 0 to 1',.731,.003,'e¹ is 2.718 and e⁰ is 1.','2.718 / 3.718 = 0.731.'],
  ['A relevant item has weight e^s = 400 before dividing. There are 100 distractors with score 0. What percentage of the weight does it get?','percent',80,.1,'Each distractor contributes 1 to the total.','400 / (400 + 100) = 0.8.'],
  ['Every word is compared with every word. How many times more comparisons does a text three times as long need?','times',9,.01,'Both sides of the grid grow.','3 × 3 = 9.']
 ])
})();
