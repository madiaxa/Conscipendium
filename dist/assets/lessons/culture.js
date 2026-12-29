'use strict';
;(function(){
// A repeatable source of chance, so that one run can be compared with the next.
const chance=seed=>{let s=seed>>>0;return ()=>{s=(s+0x6D2B79F5)>>>0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}

// Adoption by hearing about it and by copying others, in 1,000 people.
sliders('#cuCurve',[['Newly convinced by news each month (%)',0,10,.1,.2],['Strength of copying',0,1,.01,.5]],(news,copy)=>{
 let has=1,peak=[0,0],half=null
 const total=[[0,.1]],fresh=[]
 for(let t=1;t<=60;t++){
  const more=Math.min(1000-has,(news/100+copy*has/1000)*(1000-has));has+=more
  total.push([t,has/10]);fresh.push([t,more/10]);if(more>peak[1]+1e-9)peak=[t,more];if(half===null&&has>=500)half=t
 }
 plotChart('#cuCurvePlot',[['all users',total,'red'],['new this month',fresh,'neg']],[0,60,0,100],'Months','Share of people (%)')
 $('#cuCurveRead').innerHTML='<b>After 5 years '+round(has/10,0)+'% have joined. '+(half===null?'Half is never reached.':'Half have joined by month '+half+'.')+'</b> '+(news+copy===0?'Nobody hears of it and nobody copies.':'The busiest month is month '+peak[0]+', with '+commas(peak[1])+' new '+(Math.round(peak[1])===1?'person':'people')+'.')
})

// Granovetter's crowd.
function crowd(thresholds,first=0){
 let on=first
 for(let k=0;k<200;k++){const next=Math.max(first,thresholds.filter(t=>t<=on).length);if(next<=on)break;on=next}
 return on
}
const even=Array.from({length:100},(_,i)=>i),gap=even.map(t=>t===1?2:t),later=even.map(t=>t===40?41:t)
const crowds=[['Needs of 0, 1, 2 … 99',even],['The person who needs 1 now needs 2',gap],['The person who needs 40 now needs 41',later]]
let group=0,sparks=0
function drawCrowd(){
 const needs=crowds[group][1],on=crowd(needs,sparks)
 let g=''
 needs.slice().sort((a,b)=>a-b).forEach((t,i)=>{const x=40+(i%20)*28.4,y=34+Math.floor(i/20)*42,inn=i<on;g+='<circle cx="'+x.toFixed(1)+'" cy="'+y+'" r="11" fill="var(--'+(inn?'red':'paper')+')" stroke="var(--'+(inn?'red':'muted')+')" stroke-width="2"/>'})
 $('#cuCrowdPlot').innerHTML=g
 $('#cuCrowdRead').innerHTML='<b>'+on+' of 100 people join.</b> '+(on===100?'Each one who joins is enough for the next.':'The next person needs to see '+Math.min(...needs.filter(t=>t>on))+' others, and only '+on+(on===1?' has':' have')+' joined.')
}
bank('#cuCrowdPick',crowds.map(c=>c[0]),i=>{group=i;drawCrowd()})
sliders('#cuCrowd',[['People who join in any case',0,20,1,0]],v=>{sparks=v;drawCrowd()})

// Forty people in a ring. Each has four ties, to near neighbors or to anyone.
const people=40
function ties(random,seed){
 const set=Array.from({length:people},()=>new Set()),join=(a,b)=>{set[a].add(b);set[b].add(a)}
 if(!random){for(let i=0;i<people;i++){join(i,(i+1)%people);join(i,(i+2)%people)}return set}
 // A random network with four ties for everyone. Try again when a tie would repeat.
 for(let tries=0;tries<2000;tries++){
  const r=chance(seed*7919+tries),ends=Array.from({length:people*4},(_,i)=>i%people)
  for(let i=ends.length-1;i>0;i--){const k=Math.floor(r()*(i+1));[ends[i],ends[k]]=[ends[k],ends[i]]}
  set.forEach(s=>s.clear())
  let good=true
  for(let i=0;i<ends.length&&good;i+=2){const [a,b]=[ends[i],ends[i+1]];if(a===b||set[a].has(b))good=false;else join(a,b)}
  if(good)return set
 }
 return ties(false)
}
function spread(net,need){
 let on=new Set([0,1]),rounds=0
 for(;;){
  const fresh=net.flatMap((s,i)=>!on.has(i)&&[...s].filter(k=>on.has(k)).length>=need?[i]:[])
  if(!fresh.length)return {on,rounds}
  fresh.forEach(i=>on.add(i));rounds++
 }
}
let far=0,need=1,draw=1
function drawNet(){
 const net=ties(far===1,draw),{on,rounds}=spread(net,need),xy=i=>[310+140*Math.sin(2*Math.PI*i/people),165-140*Math.cos(2*Math.PI*i/people)]
 let g=''
 net.forEach((s,i)=>s.forEach(k=>{if(k>i){const [x,y]=xy(i),[u,v]=xy(k),gap=Math.min(k-i,people-k+i),pull=gap>2?1:gap>1?.8:.93;g+='<path d="M'+x.toFixed(1)+' '+y.toFixed(1)+'Q'+(310+((x+u)/2-310)*pull).toFixed(1)+' '+(165+((y+v)/2-165)*pull).toFixed(1)+' '+u.toFixed(1)+' '+v.toFixed(1)+'" fill="none" stroke="var(--muted)" stroke-width="1.5"/>'}}))
 for(let i=0;i<people;i++){const [x,y]=xy(i),first=i<2;g+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="7" fill="var(--'+(on.has(i)?'red':'paper')+')" stroke="var(--'+(first?'ink':on.has(i)?'red':'muted')+')" stroke-width="'+(first?4:2)+'"/>'}
 $('#cuNetPlot').innerHTML=g
 $('#cuNetRead').innerHTML='<b>It reaches '+on.size+' of '+people+' people'+(rounds?' in '+rounds+(rounds===1?' round':' rounds'):'')+'.</b> '+(far?'Ties lead anywhere. ':'Ties lead to near neighbors. ')+(need===1?'One friend is enough.':'Everyone waits for two friends.')
}
bank('#cuNetKind',['Ties to near neighbors','Ties to anyone'],i=>{far=i;drawNet()})
bank('#cuNetNeed',['One friend is enough','Two friends are needed'],i=>{need=i+1;drawNet()})
$('#cuNetNew').onclick=()=>{draw++;drawNet()}

// Copying in a population. Five equally good variants begin with equal shares.
const marks=['red','neg','ink','muted','pos']
function copying(size,pull,seed,rounds=100){
 const r=chance(seed*104729+size)
 let count=marks.map(()=>size/5)
 const out=[count.map(c=>c/size)]
 for(let t=0;t<rounds;t++){
  const w=count.map(c=>(c/size)**pull),sum=w.reduce((a,b)=>a+b),next=marks.map(()=>0)
  for(let i=0;i<size;i++){let u=r()*sum,k=0;while(k<4&&u>=w[k]){u-=w[k];k++}next[k]++}
  count=next;out.push(count.map(c=>c/size))
 }
 return out
}
let size=50,pull=1,go=1
function drawCopy(){
 const rows=copying(size,pull,go)
 let g=svgTag(12,20,'Share of people (%)','muted')
 for(let i=0;i<=4;i++)g+=svgSeg(60,270-55*i,600,270-55*i,'line',1)+svgTag(52,275-55*i,25*i,'muted','end')
 marks.forEach((c,k)=>{g+='<path d="M'+rows.map((q,t)=>(60+5.4*t).toFixed(1)+' '+(270-220*q[k]).toFixed(1)).join('L')+'" fill="none" stroke="var(--'+c+')" stroke-width="3"'+(k?' stroke-dasharray="'+['','9 5','3 4','12 4 3 4','2 6'][k]+'"':'')+'/>'})
 $('#cuCopyPlot').innerHTML=g+svgTag(60,296,'0','muted')+svgTag(600,296,'100 rounds','muted','end')
 const end=rows.at(-1),left=end.filter(v=>v>0).length,won=rows.findIndex(q=>q.some(v=>v===1))
 $('#cuCopyRead').innerHTML='<b>'+(won>0?'One name has replaced all the others after '+won+' rounds.':left+' of 5 names are left after 100 rounds. The most common has '+round(100*Math.max(...end),0)+'%.')+'</b> '+(pull===1?'Everyone copied one person at random.':pull>1?'People leaned toward what was already common.':'People leaned toward what was rare.')
}
sliders('#cuCopy',[['People',20,1000,10,50],['Pull of the majority (1 is none, below 1 is a taste for the rare)',.5,2,.1,1]],(n,p)=>{size=Math.round(n/5)*5;pull=p;drawCopy()})
$('#cuCopyNew').onclick=()=>{go++;drawCopy()}

// Eight separate audiences choose among ten songs. Song A is the best and J the weakest.
const songs=[...'ABCDEFGHIJ'],quality=songs.map((_,i)=>1.6-.1*i)
function market(copy,seed){
 const r=chance(seed*15485863+Math.round(copy*100)),total=quality.reduce((a,b)=>a+b),plays=songs.map(()=>0)
 for(let n=0;n<1000;n++){
  // The more a listener is swayed, the more the chance follows the counter.
  const w=songs.map((_,i)=>(1-copy)*quality[i]/total+copy*(n?plays[i]/n*quality[i]/1.15:quality[i]/total)),sum=w.reduce((a,b)=>a+b)
  let u=r()*sum,k=0
  while(k<9&&u>=w[k]){u-=w[k];k++}
  plays[k]++
 }
 return plays
}
let sway=0,season=1
function drawHits(){
 const worlds=Array.from({length:8},(_,i)=>market(sway,season*8+i)),tops=worlds.map(p=>p.indexOf(Math.max(...p)))
 let g=svgTag(20,24,'Most played song in each of eight audiences','muted')
 worlds.forEach((p,i)=>{const x=30+i*73,top=p[tops[i]]/10,h=1.7*top;g+='<rect x="'+x+'" y="'+(225-h).toFixed(1)+'" width="52" height="'+h.toFixed(1)+'" fill="var(--'+(tops[i]===0?'red':'soft')+')" stroke="var(--'+(tops[i]===0?'red':'neg')+')" stroke-width="2"/>'+svgTag(x+26,248,songs[tops[i]],'ink','middle')+svgTag(x+26,270,round(top,0)+'%','muted','middle')})
 $('#cuHitsPlot').innerHTML=g+svgSeg(20,225,605,225,'ink',2)
 const wins=tops.filter(t=>t===0).length,kinds=new Set(tops).size,mean=worlds.reduce((s,p,i)=>s+p[tops[i]]/80,0)
 $('#cuHitsRead').innerHTML='<b>'+(kinds===1?'The same song wins everywhere.':kinds+' different songs win in 8 audiences.')+' Song A, the best one, wins '+wins+(wins===1?' time':' times')+'.</b> The top song takes '+round(mean,0)+'% of the plays on average.'
}
sliders('#cuHits',[['Weight of the counter (% of a choice)',0,100,5,0]],v=>{sway=v/100;drawHits()})
$('#cuHitsNew').onclick=()=>{season++;drawHits()}

// A skill with several steps, learned from one or more teachers.
sliders('#cuChain',[['Steps in the skill',1,30,1,10],['Chance to learn one step from one teacher (%)',50,99,1,90],['Teachers for each learner',1,6,1,1],['Generations',1,20,1,5]],(n,p,k,gens)=>{
 const q=1-(1-p/100)**k,pts=Array.from({length:21},(_,t)=>[t,100*q**t])
 plotChart('#cuChainPlot',[['steps still known',pts,'red']],[0,20,0,100],'Generations','Share of steps (%)',[[gens,100*q**gens,'','ink']])
 $('#cuChainRead').innerHTML='<b>After '+gens+(gens===1?' generation':' generations')+', a chain keeps '+round(n*q**gens,1)+' of '+n+' steps on average.</b> The whole skill survives with a chance of '+round(100*q**(n*gens),q>.999?1:0)+'%.'
})
})();
