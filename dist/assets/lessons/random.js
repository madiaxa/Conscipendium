'use strict';
;(function(){
 // A small seeded generator, so that a chosen seed always shows the same picture.
 const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
 sliders('#rxBirthVars',[['Possible values',50,2000,50,1000],['Draws',2,100,1,30]],(m,n)=>{
  const chance=k=>{let p=1;for(let i=1;i<k;i++)p*=Math.max(0,1-i/m);return 100*(1-p)},pts=[];let half=0
  for(let k=1;k<=100;k++){pts.push([k,chance(k)]);if(!half&&chance(k)>50)half=k}
  plotChart('#rxBirth',[['Chance of a repeat',pts,'red']],[0,100,0,100],'Draws','Chance (%)',[[n,chance(n),'','ink']])
  $('#rxBirthRead').textContent=n+' draws from '+commas(m)+' values form '+commas(n*(n-1)/2)+' pairs. The chance of a repeat is '+round(chance(n),1)+'%. It passes one half at '+half+' draws.'
 })
 const recipes=[['One fraction',(r)=>r(),0,1,'Every value is equally likely, so the bars are level except for chance.'],['Sum of two',(r)=>r()+r(),0,2,'Middle totals can be made in more ways, so the shape is a triangle.'],['Twelve minus 6',(r)=>{let s=-6;for(let i=0;i<12;i++)s+=r();return s},-4,4,'The bars follow a bell. About 68% of the values lie between −1 and 1.'],['Waiting time',(r)=>-10*Math.log(1-r()),0,60,'Short waits are the most common. The mean is 10 minutes, and values above 60 are not drawn.']];let recipe=0,amount=2000,seed=1
 function shape(){
  const [name,f,a,b,note]=recipes[recipe],r=rng(seed*7919),bins=Array(24).fill(0);let sum=0
  for(let i=0;i<amount;i++){const v=f(r);sum+=v;const k=Math.floor((v-a)/(b-a)*24);if(k>=0&&k<24)bins[k]++}
  const top=Math.max(...bins)
  $('#rxShape').innerHTML=bins.map((c,i)=>'<rect x="'+(40+i*23)+'" y="'+(255-215*c/top).toFixed(1)+'" width="20" height="'+(215*c/top).toFixed(1)+'" fill="var(--red)" opacity=".75"/>').join('')+svgSeg(36,255,596,255,'ink',2)+svgTag(40,280,String(a).replace('-','−'),'muted')+svgTag(592,280,String(b),'muted','end')
  $('#rxShapeRead').textContent=note+' Mean of this sample: '+round(sum/amount,2).toString().replace('-','−')+'.'
 }
 sliders('#rxShapeVars',[['Numbers',100,10000,100,2000],['Seed',1,50,1,1]],(n,s)=>{amount=n;seed=s;shape()})
 bank('#rxShapePick',recipes.map(r=>r[0]),i=>{recipe=i;shape()})
 sliders('#rxWalkVars',[['Steps',50,1600,50,400],['Seed',1,50,1,3]],(n,s)=>{
  const r=rng(s*104729),lines=[],ends=[],jump=Math.max(1,Math.floor(n/200)),lim=Math.ceil(3.4*Math.sqrt(n)/10)*10
  for(let w=0;w<8;w++){let x=0;const p=[[0,0]];for(let i=1;i<=n;i++){x+=r()<.5?-1:1;if(i%jump===0||i===n)p.push([i,Math.max(-lim,Math.min(lim,x))])}lines.push(['',p,w%2?'neg':'red']);ends.push(x)}
  plotChart('#rxWalk',lines,[0,n,-lim,lim],'Steps','Position',[])
  $('#rxWalkRead').textContent='Typical distance by the rule: √'+commas(n)+' ≈ '+round(Math.sqrt(n),1)+'. For these eight walkers: '+round(Math.sqrt(ends.reduce((q,v)=>q+v*v,0)/8),1)+'. The vertical scale grows with the square root of the steps.'
 })
 const digit=(i,b)=>{let f=1,v=0;while(i>0){f/=b;v+=f*(i%b);i=Math.floor(i/b)}return v};let kind=0,count=300,start=1
 function even(){
  const r=rng(start*15485863);let inside=0,g='<rect x="160" y="20" width="300" height="300" fill="none" stroke="var(--ink)" stroke-width="2"/><path d="M160 20A300 300 0 0 1 460 320" fill="none" stroke="var(--ink)" stroke-width="2"/>'
  for(let i=1;i<=count;i++){const x=kind?digit(i,2):r(),y=kind?digit(i,3):r(),hit=x*x+y*y<=1;inside+=hit;g+='<circle cx="'+(160+300*x).toFixed(1)+'" cy="'+(320-300*y).toFixed(1)+'" r="2.6" fill="var(--'+(hit?'red':'neg')+')"/>'}
  $('#rxEven').innerHTML=g;const est=4*inside/count
  $('#rxEvenRead').textContent=commas(count)+(kind?' Halton points':' pseudo-random points')+' give π ≈ '+est.toFixed(4)+', an error of '+Math.abs(est-Math.PI).toFixed(4)+'. '+(kind?'The seed has no effect here.':'Typical error for this number: '+(1.642/Math.sqrt(count)).toFixed(4)+'.')
 }
 sliders('#rxEvenVars',[['Points',50,1500,50,300],['Seed',1,50,1,1]],(n,s)=>{count=n;start=s;even()})
 bank('#rxEvenPick',['Pseudo-random','Halton'],i=>{kind=i;even()})
 sliders('#rxBentVars',[['Chance of heads (%)',5,95,1,70]],h=>{
  const p=h/100,q=[['HH',p*p],['HT',p*(1-p)],['TH',p*(1-p)],['TT',(1-p)**2]],H=-p*Math.log2(p)-(1-p)*Math.log2(1-p)
  $('#rxBent').innerHTML=q.map(([k,v],i)=>'<rect x="'+(50+i*140)+'" y="'+(205-175*v).toFixed(1)+'" width="90" height="'+(175*v).toFixed(1)+'" fill="var(--'+(i===1||i===2?'red':'muted')+')" opacity=".7"/>'+svgTag(95+i*140,232,k,'ink','middle')+svgTag(95+i*140,(197-175*v).toFixed(1)*1,round(100*v,1)+'%','ink','middle')).join('')+svgSeg(30,205,590,205,'ink',2)
  $('#rxBentRead').textContent='HT and TH are equally likely. Of 100 flips, the method makes about '+round(100*p*(1-p),1)+' fair bits. The flips contain about '+round(100*H,0)+' bits of entropy.'
 })
 practice('#rxPractice',[
  ['A wheel has a = 5, c = 3, m = 16 and state 11. What is the next state?','',10,.01,'Multiply, add, then take the remainder.','5 × 11 + 3 = 58, and 58 − 48 = 10.'],
  ['How many runs do you expect in 101 fair flips?','runs',51,.01,'Use 1 + (n − 1)/2.','1 + 100/2 = 51.'],
  ['How many pairs do 40 draws form?','pairs',780,.01,'n(n − 1)/2.','40 × 39 / 2 = 780.'],
  ['Raw numbers run from 0 to 1,023 and you need 1 to 100. How many raw numbers must be rejected?','',24,.01,'Find the largest multiple of 100.','1,024 − 1,000 = 24.'],
  ['Calls arrive on average every 8 minutes. Which waiting time belongs to u = 0.75?','min',11.1,.1,'x = −M ln(1 − u).','−8 × ln 0.25 ≈ 11.1.'],
  ['What is the typical distance of a walker after 2,500 steps?','steps',50,.01,'Take the square root.','√2,500 = 50.'],
  ['A bent coin shows heads with chance 0.8. How many fair bits do 200 flips give on average with the pair method?','bits',32,.1,'There are 100 pairs.','100 × 2 × 0.8 × 0.2 = 32.']
 ])
})();
;(function(){
 const line=(x,y,u,v,c='muted',w=2)=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="var(--'+c+')" stroke-width="'+w+'"/>'
 const label=(x,y,s,c='ink',a='middle')=>'<text x="'+x+'" y="'+y+'" font-size="16" text-anchor="'+a+'" fill="var(--'+c+')">'+s+'</text>'
 const many=n=>Number(n).toLocaleString('en-US')
 // Xorshift with 32 bits of state, returning fractions from 0 up to 1. A hashing step keeps neighboring seeds from giving similar starts.
 function maker(seed){
  let x=Math.imul(seed+1,2654435761)>>>0;x=Math.imul(x^x>>>15,2246822519)>>>0;x=(x^x>>>13)>>>0||1
  return ()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return (x-1)/4294967295}
 }
 let fresh=1+Math.floor(Math.random()*1e6)

 // Coin
 function habits(s){
  let turns=0,run=s?1:0,longest=run
  for(let i=1;i<s.length;i++){if(s[i]!==s[i-1]){turns++;run=1}else run++;longest=Math.max(longest,run)}
  return {turns,longest}
 }
 function judgeCoin(){
  const s=$('#rnCoin').value.toUpperCase().replace(/[^HT]/g,''),n=s.length
  if(n<20){$('#rnCoinRead').textContent='Type at least 20 letters, H or T. You have '+n+'.';return}
  const {turns,longest}=habits(s),share=turns/(n-1),z=(turns-(n-1)/2)/(Math.sqrt(n-1)/2)
  $('#rnCoinRead').textContent=n+' flips, '+[...s].filter(c=>c==='H').length+' heads. The side changed '+turns+' times out of '+(n-1)+', or '+round(100*share,0)+'%. The longest run is '+longest+'. '+(z>2?'A coin rarely switches this often. It looks like a person avoiding runs.':z<-2?'A coin rarely sticks to one side like this.':'That is within the usual range of a coin.')
 }
 $('#rnCoin').oninput=judgeCoin
 $('#rnCoinReal').onclick=()=>{const next=maker(fresh++);$('#rnCoin').value=Array.from({length:50},()=>next()<.5?'H':'T').join('');judgeCoin()}
 judgeCoin()

 // Middle square
 const middle=x=>Math.floor(x*x/100)%10000,four=x=>String(x).padStart(4,'0')
 function life(seed){const seen=new Map(),list=[];let x=seed;while(!seen.has(x)){seen.set(x,list.length);list.push(x);x=middle(x)}return {list,back:x,loop:list.length-seen.get(x)}}
 function showSquare(){
  const v=$('#rnSquare').value,x=Number(v)
  if(String(v).trim()===''||!Number.isInteger(x)||x<0||x>9999){$('#rnSquareLog').textContent='';$('#rnSquareRead').textContent='Enter a whole number from 0 to 9999.';return}
  const {list,back,loop}=life(x),e=String(x*x).padStart(8,'0')
  const rows=[];for(let i=0;i<list.length;i+=8)rows.push(list.slice(i,i+8).map(four).join(' '))
  $('#rnSquareLog').textContent=rows.join('\n')
  $('#rnSquareRead').textContent=four(x)+'² = '+e.slice(0,2)+'|'+e.slice(2,6)+'|'+e.slice(6)+'. '+list.length+' different '+(list.length===1?'number':'numbers')+' appear. Then '+(back===0?'it is stuck at zero.':loop===1?'it repeats '+four(back)+' forever.':'it returns to '+four(back)+' and circles through '+loop+' numbers.')
 }
 $('#rnSquare').oninput=showSquare
 $('#rnSquareTry').onclick=()=>{$('#rnSquare').value=String(Math.floor(maker(fresh++)()*10000));showSquare()}
 showSquare()

 // Wheel of sixteen states
 function orbit(a,c,seed,m){const seen=new Map(),list=[];let x=seed;while(!seen.has(x)){seen.set(x,list.length);list.push(x);x=(a*x+c)%m}return {list,back:x,loop:list.length-seen.get(x)}}
 sliders('#rnWheelVars',[['Multiplier a',0,15,1,5],['Added constant c',0,15,1,3],['Seed',0,15,1,1]],(a,c,seed)=>{
  const {list,back,loop}=orbit(a,c,seed,16),at=k=>{const t=2*Math.PI*k/16-Math.PI/2;return [310+130*Math.cos(t),165+130*Math.sin(t)]}
  let g=''
  list.forEach((s,i)=>{const [x,y]=at(s),[u,v]=at(i+1<list.length?list[i+1]:back);g+=line(x.toFixed(1),y.toFixed(1),u.toFixed(1),v.toFixed(1),i>=list.length-loop?'red':'muted',2.5)})
  for(let k=0;k<16;k++){const [x,y]=at(k),on=list.includes(k);g+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="17" fill="var(--'+(on?'tint':'paper')+')" stroke="var(--'+(k===seed?'red':on?'ink':'line')+')" stroke-width="'+(k===seed?4:2)+'"/>'+label(x.toFixed(1),(y+6).toFixed(1),k,on?'ink':'muted')}
  $('#rnWheel').innerHTML=g
  $('#rnWheelRead').textContent=list.join(', ')+', then '+back+' again. The period is '+loop+'. '+(loop===16?'Every state is visited.'+(a===1?' But the jumps are all equal, so the next one is easy to guess.':''):list.length>loop?'The start is never seen again.':'The other states are never reached from this seed.')
 })

 // Four dice
 const dice=['Machine A','Machine B','Machine C','Machine D']
 let which=0,rollSeed=11
 function rolls(kind,seed,n=600){
  const next=maker(seed),out=[]
  for(let i=0;i<n;i++){
   const u=next()
   if(kind===0)out.push(Math.floor(u*6))
   else if(kind===1)out.push(u<.21?5:Math.floor((u-.21)/.158))
   else if(kind===2)out.push(i%6)
   else out.push(i?(out[i-1]+1+Math.floor(u*5))%6:Math.floor(u*6))
  }
  return out
 }
 function examine(list){
  const n=list.length,counts=[0,0,0,0,0,0];let same=0
  list.forEach((f,i)=>{counts[f]++;if(i&&f===list[i-1])same++})
  return {counts,same,chi:counts.reduce((s,o)=>s+(o-n/6)**2/(n/6),0)}
 }
 function showDice(){
  const {counts,same,chi}=examine(rolls(which,rollSeed)),scale=1.35
  let g=line(40,230,590,230,'muted',1.5)
  counts.forEach((n,i)=>{const x=62+i*90,h=Math.min(n*scale,195);g+='<rect x="'+x+'" y="'+(230-h).toFixed(1)+'" width="56" height="'+h.toFixed(1)+'" rx="3" fill="var(--neg)"/>'+label(x+28,216,n,'paper')+label(x+28,254,i+1,'muted')})
  g+='<path d="M40 '+(230-100*scale)+'H590" stroke="var(--red)" stroke-width="2.5" stroke-dasharray="8 5"/>'
  $('#rnDicePlot').innerHTML=g
  $('#rnDiceRead').textContent='The dashed line marks 100. Chi-square is '+round(chi,1)+', '+(chi>11.07?'too large for a fair die in most tests.':chi<1.15?'suspiciously small.':'an ordinary value.')+' The same face came twice in a row '+same+' times. About 100 is expected, and 82 to 118 is usual, so this is '+(same<82?'too few.':same>118?'too many.':'normal.')
 }
 $('#rnDiceRoll').onclick=()=>{rollSeed=fresh++;showDice()}
 bank('#rnDice',dice,i=>{which=i;showDice()})

 // Triples in a cube, seen from the side while it turns about its upright axis
 function randu(n){let x=1;const out=[];for(let i=0;i<n;i++){x=65539*x%2147483648;out.push(x/2147483648)}return out}
 const pointCount=1400,good=maker(7),clouds=[randu(pointCount*3),Array.from({length:pointCount*3},good)]
 let cloud=0,turn=0
 function drawCube(){
  const t=turn*Math.PI/180,C=Math.cos(t),S=Math.sin(t),v=clouds[cloud];let d=''
  for(let i=0;i<v.length;i+=3){const h=-S*(v[i]-.5)+C*(v[i+1]-.5);d+='M'+(310+h*330).toFixed(1)+' '+(350-v[i+2]*320).toFixed(1)+'h.01'}
  $('#rnCube').innerHTML='<path d="'+d+'" fill="none" stroke="var(--ink)" stroke-width="3.6" stroke-linecap="round"/>'
  $('#rnCubeRead').textContent=many(pointCount)+' points, turned by '+turn+'°. '+(cloud===1?'No angle shows sheets.':Math.abs(turn-56)<=2?'You are looking along the sheets. Between them there is nothing at all.':'It looks like an even cloud from here. Keep turning.')
 }
 sliders('#rnCubeVars',[['Turn (°)',0,90,1,20]],a=>{turn=a;drawCube()})
 bank('#rnCubeSet',['RANDU','A xorshift generator'],i=>{cloud=i;drawCube()})

 // Eight-bit xorshift
 const eight=x=>x.toString(2).padStart(8,'0'),shake=x=>{x^=x<<1&255;x^=x>>1;x^=x<<2&255;return x}
 let bits=1,steps=0
 function drawBits(log='',note=''){
  $('#rnBits').innerHTML=[...eight(bits)].map((b,i)=>'<button type="button" aria-pressed="'+(b==='1')+'" aria-label="Bit worth '+2**(7-i)+', now '+b+'">'+b+'</button>').join('')
  $$('#rnBits button').forEach((b,i)=>b.onclick=()=>{bits^=1<<7-i;steps=0;drawBits()})
  $('#rnBitsLog').textContent=log||'state'.padEnd(17)+eight(bits)
  $('#rnBitsRead').textContent=note||'The state is '+bits+'. Press a bit to change it.'+(bits===0?' Zero never leaves zero.':'')
 }
 $('#rnBitsStep').onclick=()=>{
  const a=bits,l=a<<1&255,b=a^l,r=b>>1,c=b^r,m=c<<2&255,d=c^m;bits=d;steps++
  drawBits([['state',a],['shifted left 1',l],['XOR',b],['shifted right 1',r],['XOR',c],['shifted left 2',m],['XOR, new state',d]].map(([name,v])=>name.padEnd(17)+eight(v)).join('\n'),'After '+steps+(steps===1?' step':' steps')+' the state is '+d+'.'+(d===0?' Zero never leaves zero.':''))
 }
 $('#rnBitsLoop').onclick=()=>{let x=bits,n=0;do{x=shake(x);n++}while(x!==bits);drawBits('','Starting from '+bits+', it returned after '+n+(n===1?' step.':' steps.')+(n===255?' Every state except zero was visited once.':' Zero is a trap.'))}
 drawBits()

 // Mapping raw numbers to six faces
 let depth=3,how=0
 const shares=(k,reject)=>{const n=2**k,keep=reject?n-n%6:n;return {n,keep,faces:[0,1,2,3,4,5].map(f=>Math.ceil((keep-f)/6))}}
 function drawMap(){
  const {n,keep,faces}=shares(depth,how===1),top=Math.max(...faces)
  let g=line(40,210,590,210,'muted',1.5)
  faces.forEach((c,i)=>{const x=62+i*90,h=165*c/top;g+='<rect x="'+x+'" y="'+(210-h).toFixed(1)+'" width="56" height="'+h.toFixed(1)+'" rx="3" fill="var(--'+(c===Math.min(...faces)?'neg':'red')+')"/>'+label(x+28,(202-h).toFixed(1),c)+label(x+28,234,i+1,'muted')})
  $('#rnMap').innerHTML=g
  $('#rnMapRead').textContent='Raw numbers 0 to '+many(n-1)+'. '+(how===1?'The last '+(n-keep)+' are drawn again. Each face has '+faces[0]+' of '+many(keep)+' chances, and a roll takes '+round(n/keep,2)+' draws on average.':'Faces '+faces.map((c,i)=>c===top?i+1:0).filter(Boolean).join(', ')+' are favored by '+round(100*(top/Math.min(...faces)-1),top>2*Math.min(...faces)-1?0:1)+'%.')
 }
 sliders('#rnMapVars',[['Bits in a raw number',3,12,1,3]],k=>{depth=k;drawMap()})
 bank('#rnMapHow',['Take the remainder','Reject the tail'],i=>{how=i;drawMap()})

 // Monte Carlo
 function estimate(seed,n){const next=maker(seed);let inside=0;for(let i=0;i<n;i++){const x=next(),y=next();if(x*x+y*y<1)inside++}return 4*inside/n}
 sliders('#rnPiVars',[['Seed',1,200,1,7],['Points, as a power of ten',1,5,.5,3]],(seed,p)=>{
  const n=Math.round(10**p),next=maker(seed),est=estimate(seed,n);let a='',b=''
  for(let i=0;i<Math.min(n,1500);i++){const x=next(),y=next(),s='M'+(170+x*280).toFixed(1)+' '+(300-y*280).toFixed(1)+'h.01';if(x*x+y*y<1)a+=s;else b+=s}
  $('#rnPi').innerHTML='<rect x="170" y="20" width="280" height="280" fill="none" stroke="var(--muted)" stroke-width="2"/><path d="'+a+'" stroke="var(--red)" stroke-width="4.5" stroke-linecap="round"/><path d="'+b+'" stroke="var(--neg)" stroke-width="4.5" stroke-linecap="round"/><path d="M170 20A280 280 0 0 1 450 300" fill="none" stroke="var(--ink)" stroke-width="2.5"/>'
  $('#rnPiRead').textContent=many(n)+' points from seed '+seed+' give '+round(est,4)+'. The error is '+round(Math.abs(est-Math.PI),4)+'. A typical error for this many points is '+round(1.64/Math.sqrt(n),4)+'.'+(n>1500?' The drawing shows the first 1,500.':'')
 })

 // Recovering a and c from three outputs
 const M=101,over=(x,m)=>((x%m)+m)%m,inverse=x=>{for(let i=1;i<M;i++)if(x*i%M===1)return i}
 let secret,seenList,found
 function newSecret(){
  const next=maker(fresh++),pick=(lo,hi)=>lo+Math.floor(next()*(hi-lo+1))
  do{secret={a:pick(2,100),c:pick(1,100)};const x=pick(0,100);seenList=[x];for(let i=0;i<2;i++)seenList.push((secret.a*seenList.at(-1)+secret.c)%M)}while(seenList[0]===seenList[1])
  found=null;$('#rnCrackLog').textContent='';showCrack('Can you find a and c yourself?')
 }
 function showCrack(note){$('#rnCrackSee').textContent='Outputs so far: '+seenList.join(', ');$('#rnCrackRead').textContent=note}
 const solve=([x,y,z])=>{const g=over(y-x,M),h=over(z-y,M),i=inverse(g),a=h*i%M;return {g,h,i,a,c:over(y-a*x,M)}}
 $('#rnCrackSolve').onclick=()=>{
  const [x,y,z]=seenList,s=solve(seenList);found=s
  $('#rnCrackLog').textContent=['first gap   '+y+' − '+x+' = '+s.g+'  (mod 101)','second gap  '+z+' − '+y+' = '+s.h+'  (mod 101)','a × '+s.g+' = '+s.h+'  (mod 101)',s.g+' × '+s.i+' = 1  (mod 101), so','a = '+s.h+' × '+s.i+' = '+s.a+'  (mod 101)','c = '+y+' − '+s.a+' × '+x+' = '+s.c+'  (mod 101)'].join('\n')
  showCrack('My prediction for the next number is '+(s.a*seenList.at(-1)+s.c)%M+'. Draw it.')
 }
 $('#rnCrackDraw').onclick=()=>{const guess=found?(found.a*seenList.at(-1)+found.c)%M:null,n=(secret.a*seenList.at(-1)+secret.c)%M;seenList.push(n);showCrack('It drew '+n+'. '+(guess===null?'Without the secret you had one chance in 101.':'The prediction was '+guess+(guess===n?', exactly right.':'.')))}
 $('#rnCrackNew').onclick=newSecret
 newSecret()

 // Squeezing a sequence: each new stretch is stored as an earlier stretch plus one more flip.
 const flipCount=4096,flipSources=[['All heads',()=>()=>0],['Heads, tails, heads, tails',()=>i=>i%2],['Heads nine times in ten',()=>{const r=maker(31);return ()=>r()<.9?0:1}],['Fair flips from a generator',()=>{const r=maker(5);return ()=>r()<.5?0:1}]]
 const flipsOf=k=>{const f=flipSources[k][1]();return Array.from({length:flipCount},(_,i)=>f(i))}
 function packed(list){
  const seen=new Map([['',0]]);let now='',size=0
  for(const b of list){const next=now+b;if(seen.has(next)){now=next;continue}size+=Math.ceil(Math.log2(seen.size))+1;seen.set(next,seen.size);now=''}
  return size+(now?Math.ceil(Math.log2(seen.size)):0)
 }
 bank('#rpSqueeze',flipSources.map(s=>s[0]),k=>{
  const v=flipsOf(k),size=packed(v),share=v.reduce((s,b)=>s+b,0)/flipCount
  $('#rpSqueezeShow').textContent=v.slice(0,96).map(b=>b?'T':'H').join('').replace(/(.{8})/g,'$1 ').trim()+' …'
  $('#rpSqueezeRead').textContent=many(flipCount)+' flips, '+String(round(100*(1-share),1)).replace('.0','')+'% heads. One bit for each flip would take '+many(flipCount)+' bits. The packed version takes '+many(size)+'. '+(size<flipCount*.95?'There was a pattern to use.':'Packing made it longer, because this packer found nothing to use.')
 })

 // The bits of a linear congruential generator, one row for each place
 const planes=[];for(let i=0,x=1;i<64;i++){planes.push(x);x=(25173*x+13849)%65536}
 function rowPeriod(k){const v=[];for(let i=0,x=1;i<131072;i++){v.push(x>>k&1);x=(25173*x+13849)%65536}for(let p=1;p<=65536;p*=2){let ok=true;for(let i=0;i<65536&&ok;i++)ok=v[i]===v[i+p];if(ok)return p}}
 sliders('#rpPlanesVars',[['Row, counted from the bottom',1,16,1,1]],r=>{
  let g='';for(let k=0;k<16;k++)for(let i=0;i<64;i++)if(planes[i]>>k&1)g+='<rect x="'+(40+i*8.8).toFixed(1)+'" y="'+(16+(15-k)*17)+'" width="8.8" height="16" fill="var(--'+(k===r-1?'red':'ink')+')"/>'
  $('#rpPlanes').innerHTML='<rect x="38" y="'+(14+(16-r)*17)+'" width="567" height="20" fill="none" stroke="var(--red)" stroke-width="2"/>'+g+label(20,30,16,'muted')+label(20,285,1,'muted')+label(322,312,'64 steps in a row, from left to right','muted')
  $('#rpPlanesRead').textContent='Row '+r+' repeats after '+many(rowPeriod(r-1))+' steps.'+(r===1?' It flips from dark to light every time.':r<6?' You can see the pattern with your eyes.':r===16?' Only the top row uses the full period of 65,536.':'')
 })

 // The 1970 lottery: monthly averages of the numbers drawn, and a model of a box that was mixed too little
 const monthDays=[31,29,31,30,31,30,31,31,30,31,30,31],drawn1970=[201.2,203,225.8,203.7,208,195.7,181.5,173.5,157.3,182.5,148.7,121.5],monthNames=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
 function drawBox(swaps,seed){
  const next=maker(seed),box=Array.from({length:366},(_,i)=>i),rank=[]
  for(let i=0;i<swaps;i++){const a=Math.floor(next()*366),b=Math.floor(next()*366);[box[a],box[b]]=[box[b],box[a]]}
  box.reverse().forEach((day,i)=>rank[day]=i+1)
  const means=[];let at=0;for(const n of monthDays){means.push(rank.slice(at,at+n).reduce((s,v)=>s+v,0)/n);at+=n}
  let top=0,all=0;for(let i=0;i<366;i++){top+=(i-182.5)*(rank[i]-183.5);all+=(i-182.5)**2}
  return {rank,means,r:top/all}
 }
 sliders('#rpBoxVars',[['Pairs of capsules swapped',0,2000,20,100],['Seed',1,50,1,1]],(k,seed)=>{
  const {means,r}=drawBox(k,seed),y=v=>270-v*.62;let g=''
  for(const v of [100,200,300])g+=line(56,y(v),600,y(v),'line',1.5)+label(48,y(v)+6,v,'muted','end')
  g+=line(56,y(183.5),600,y(183.5),'muted',2).replace('/>',' stroke-dasharray="7 6"/>')+line(56,270,600,270,'muted',1.5)
  means.forEach((v,i)=>{const x=62+i*45;g+='<rect x="'+x+'" y="'+y(v).toFixed(1)+'" width="32" height="'+(270-y(v)).toFixed(1)+'" rx="2" fill="var(--neg)" opacity=".55"/><circle cx="'+(x+16)+'" cy="'+y(drawn1970[i]).toFixed(1)+'" r="6" fill="var(--red)"/>'+label(x+16,292,monthNames[i],'muted')})
  $('#rpBox').innerHTML=g
  $('#rpBoxRead').textContent='After '+many(k)+' swaps the correlation between birthday and number is '+round(r,2).toString().replace('-','−')+'. In the real drawing it was −0.23. '+(Math.abs(r)<=.1?'Chance alone gives values as small as this.':Math.abs(r)<.2?'Chance alone gives a value this far from zero in fewer than 6 of 100 fair drawings.':'A fair drawing gives a value this far from zero less than once in 5,000 tries.')
 })

 // A shift register with five places. Taps are numbered from the end where a new bit enters.
 let taps=[false,false,true,false,true]
 const regStep=(s,t)=>{let f=0;t.forEach((on,i)=>{if(on)f^=s[i]});return [f,...s.slice(0,4)]}
 function regRun(t){const start='10000',seen=new Map(),out=[];let s=[1,0,0,0,0];while(!seen.has(s.join(''))){seen.set(s.join(''),out.length);out.push(s[4]);s=regStep(s,t)}return {out,loop:out.length-seen.get(s.join('')),back:s.join('')===start,end:s.join('')}}
 function drawTaps(){
  const x=i=>120+i*90,on=taps.map((t,i)=>t?i:-1).filter(i=>i>=0)
  let g='';for(let i=0;i<5;i++)g+='<rect x="'+(x(i)-32)+'" y="40" width="64" height="56" rx="6" fill="var(--'+(taps[i]?'tint':'paper')+')" stroke="var(--ink)" stroke-width="2"/>'+label(x(i),75,i+1)+(i<4?svgArrow(x(i)+33,68,x(i)+57,68,'muted',2):'')
  g+=svgArrow(x(4)+33,68,560,68,'ink',3)+label(568,74,'out','muted','start')
  for(const i of on)g+=line(x(i),96,x(i),150,'red',2.5)
  if(on.length)g+=line(50,150,x(on.at(-1)),150,'red',2.5)+line(50,150,50,68,'red',2.5)+svgArrow(50,68,86,68,'red',2.5)+label(300,180,on.length>1?'XOR of the chosen places goes back in':'the chosen place goes back in','red')
  $('#rpTaps').innerHTML=g
  $('#rpTapsPick').innerHTML=taps.map((t,i)=>'<button type="button" aria-pressed="'+t+'">Place '+(i+1)+'</button>').join('')
  $$('#rpTapsPick button').forEach((b,i)=>b.onclick=()=>{taps[i]=!taps[i];drawTaps()})
  const {out,loop,back,end}=regRun(taps)
  $('#rpTapsRead').textContent='Output: '+out.join('')+(back?' and again from the start':'')+'. '+(end==='00000'?'The register fills with zeros and stays there.':'The period is '+loop+'. '+(loop===31?'That is every state except 00000.':'The other states are never visited from this start.'))
 }
 drawTaps()

 // Counting and scrambling. The stages are the finishing steps of the MurmurHash3 function.
 const stages=[x=>x,x=>(x^x>>>16)>>>0,x=>Math.imul(x,0x85ebca6b)>>>0,x=>(x^x>>>13)>>>0,x=>Math.imul(x,0xc2b2ae35)>>>0,x=>(x^x>>>16)>>>0],stageNames=['input','XOR shift 16','multiply','XOR shift 13','multiply','XOR shift 16']
 const scramble=x=>stages.reduce((v,f)=>f(v),x>>>0),ones=x=>{let n=0;for(x>>>=0;x;x>>>=1)n+=x&1;return n}
 sliders('#rpMixVars',[['Counter',0,1000,1,41],['Bit to flip, from the right',1,32,1,1]],(n,b)=>{
  let p=n>>>0,q=(n^1<<b-1)>>>0,g='';const counts=[]
  stages.forEach((f,s)=>{p=f(p);q=f(q);const d=(p^q)>>>0;counts.push(ones(d));g+=label(132,37+s*36,stageNames[s],'muted','end');for(let i=0;i<32;i++){const k=31-i,x=140+i*14.6,hit=d>>>k&1;g+='<rect x="'+x.toFixed(1)+'" y="'+(18+s*36)+'" width="12.6" height="26" fill="var(--'+(hit?'red':p>>>k&1?'muted':'soft')+')" stroke="var(--line)"/>'}})
  $('#rpMix').innerHTML=g
  let sum=0;for(let i=0;i<1000;i++)sum+=ones(scramble(i)^scramble(i^1<<b-1))
  $('#rpMixRead').textContent='Counter '+many(n)+' gives the output '+many(scramble(n))+', and '+many(n+1)+' gives '+many(scramble(n+1))+'. Red squares are bits that the flip changed: '+counts.join(', ')+' after each stage. Over 1,000 counters, this flip changes '+round(sum/1000,1)+' of the 32 output bits on average.'
 })

 // Skipping ahead in a linear congruential generator by doubling the rule
 const skipA=1664525n,skipC=1013904223n,skipM=1n<<32n
 function skip(n,x=1n){let a=skipA,c=skipC,A=1n,C=0n,doubled=0,joined=0;const rows=[];for(let k=BigInt(n),size=1n;k>0n;){const use=k&1n;rows.push([size,a,c,use]);if(use){A=A*a%skipM;C=(C*a+c)%skipM;joined++}k>>=1n;if(k>0n){c=c*(a+1n)%skipM;a=a*a%skipM;size*=2n;doubled++}}return {A,C,to:(A*x+C)%skipM,rows,doubled,joined}}
 sliders('#rpJumpVars',[['Steps to skip, as a power of ten',0,9,1,1]],p=>{
  const n=10**p,s=skip(n)
  $('#rpJumpLog').textContent=['steps      multiplier  used'].concat(s.rows.map(([size,a,c,use])=>String(size).padEnd(11)+String(a).padEnd(12)+(use?'yes':'no'))).join('\n')
  $('#rpJumpRead').textContent='From the state 1, '+many(n)+(n===1?' step leads':' steps lead')+' to '+s.to+'. The shortcut doubled the rule '+s.doubled+' times and combined '+s.joined+(s.joined===1?' row.':' rows.')
 })

 // The longest waiting time that a fraction with few bits can make
 sliders('#rpTailVars',[['Bits in the fraction',4,53,1,16]],k=>{
  const wait=b=>10*b*Math.LN2
  plotChart('#rpTail',[['Longest wait',[[4,wait(4)],[53,wait(53)]],'red']],[0,55,0,400],'Bits in the fraction','Longest wait (min)',[[k,wait(k),'','ink']])
  $('#rpTailRead').textContent='With '+k+' bits the smallest fraction above zero is 1 in '+many(2**k)+'. The longest wait it can produce is '+round(wait(k),1)+' minutes. Real waits would exceed that about once in '+many(2**k)+' cases.'
 })

 // Alias table: equal columns, each shared by at most two outcomes
 const kinds=['A','B','C','D']
 function aliasTable(w){
  const n=w.length,sum=w.reduce((s,v)=>s+v,0),left=w.map(v=>v*n),small=[],large=[],cols=Array(n)
  left.forEach((v,i)=>(v<sum?small:large).push(i))
  while(small.length){const s=small.shift(),l=large[0];cols[s]={own:left[s],other:l};left[l]-=sum-left[s];if(left[l]<sum){large.shift();small.push(l)}}
  large.forEach(i=>cols[i]={own:sum,other:i})
  return {cols,sum}
 }
 sliders('#rpAliasVars',kinds.map((k,i)=>['Weight of '+k,1,10,1,[6,1,2,3][i]]),(...w)=>{
  const {cols,sum}=aliasTable(w),H=200;let g=''
  cols.forEach((c,i)=>{const x=50+i*140,h=H*c.own/sum;g+='<rect x="'+x+'" y="'+(230-h).toFixed(1)+'" width="100" height="'+h.toFixed(1)+'" fill="var(--red)" opacity=".7"/>'+(c.own<sum?'<rect x="'+x+'" y="30" width="100" height="'+(H-h).toFixed(1)+'" fill="var(--neg)" opacity=".45"/>'+label(x+50,(30+(H-h)/2+6).toFixed(1),kinds[c.other]):'')+'<rect x="'+x+'" y="30" width="100" height="200" fill="none" stroke="var(--ink)" stroke-width="2"/>'+label(x+50,(230-h/2+6).toFixed(1),kinds[i])+label(x+50,256,'Column '+(i+1),'muted')})
  $('#rpAlias').innerHTML=g
  $('#rpAliasRead').textContent=cols.map((c,i)=>'Column '+(i+1)+': '+kinds[i]+(c.own<sum?' below '+round(c.own/sum,3)+', otherwise '+kinds[c.other]:' always')+'.').join(' ')+' Shares: '+w.map((v,i)=>kinds[i]+' '+round(100*v/sum,1)+'%').join(', ')+'.'
 })

 // A van that visits villages in proportion to their size, knowing only the present village and the proposed one
 const villages=[2,5,9,12,8,3,1,3,7,10,6,2],villageSum=villages.reduce((s,v)=>s+v,0);let vanFar=0,vanDays=1000,vanSeed=2
 function drive(days,seed,far){const next=maker(seed*31+7),n=villages.length,visits=Array(n).fill(0);let at=3;for(let d=0;d<days;d++){visits[at]++;const to=far?Math.floor(next()*n):at+(next()<.5?-1:1),u=next();if(to>=0&&to<n&&u<villages[to]/villages[at])at=to}return visits}
 const vanError=v=>{const n=v.reduce((s,x)=>s+x,0);return 50*v.reduce((s,x,i)=>s+Math.abs(x/n-villages[i]/villageSum),0)}
 function drawVan(){
  const v=drive(vanDays,vanSeed,vanFar),top=.3;let g=line(30,250,600,250,'muted',1.5)
  v.forEach((c,i)=>{const x=38+i*47,h=Math.min(215,215*c/vanDays/top),t=250-215*villages[i]/villageSum/top;g+='<rect x="'+x+'" y="'+(250-h).toFixed(1)+'" width="34" height="'+h.toFixed(1)+'" fill="var(--neg)" opacity=".6"/>'+line(x-3,t.toFixed(1),x+37,t.toFixed(1),'red',4)+label(x+17,274,i+1,'muted')})
  $('#rpVan').innerHTML=g
  $('#rpVanRead').textContent='After '+many(vanDays)+' days, '+round(vanError(v),1)+'% of the days would have to move to another village to match the plan. Days in villages 1 to 6: '+round(100*v.slice(0,6).reduce((s,x)=>s+x,0)/vanDays,0)+'%. The plan asks for '+round(100*villages.slice(0,6).reduce((s,x)=>s+x,0)/villageSum,0)+'%.'
 }
 sliders('#rpVanVars',[['Days',100,20000,100,1000],['Seed',1,50,1,2]],(d,s)=>{vanDays=d;vanSeed=s;drawVan()})
 bank('#rpVanRule',['Next village on the road','Any village'],i=>{vanFar=i;drawVan()})

 // A rare event, counted directly and by weighted draws
 function rare(limit,n,seed){const a=maker(seed*2),b=maker(seed*2+1);let hits=0,sum=0;for(let i=0;i<n;i++){if(-5*Math.log(1-a()*.9999999999)>limit)hits++;const x=-limit*Math.log(1-b()*.9999999999);if(x>limit)sum+=limit/5*Math.exp(x/limit-x/5)}return {hits,plain:hits/n,weighted:sum/n,exact:Math.exp(-limit/5)}}
 const million=p=>p===0?'0':p*1e6<1?round(p*1e6,4):p*1e6<100?round(p*1e6,2):many(Math.round(p*1e6))
 sliders('#rpRareVars',[['Wait longer than (min)',10,80,5,50],['Draws',500,20000,500,5000],['Seed',1,50,1,1]],(t,n,s)=>{
  const r=rare(t,n,s)
  $('#rpRareRead').innerHTML='Exact chance: <b>'+million(r.exact)+'</b> in a million.<br>Counting: '+r.hits+' of '+many(n)+' draws, so the estimate is <b>'+million(r.plain)+'</b> in a million.<br>Weighted draws: <b>'+million(r.weighted)+'</b> in a million, which is off by '+round(100*Math.abs(r.weighted/r.exact-1),1)+'%.'
 })

 // ChaCha20 as in RFC 8439
 const rotl=(x,n)=>(x<<n|x>>>32-n)>>>0
 function quarter(s,a,b,c,d){s[a]=s[a]+s[b]>>>0;s[d]=rotl(s[d]^s[a],16);s[c]=s[c]+s[d]>>>0;s[b]=rotl(s[b]^s[c],12);s[a]=s[a]+s[b]>>>0;s[d]=rotl(s[d]^s[a],8);s[c]=s[c]+s[d]>>>0;s[b]=rotl(s[b]^s[c],7)}
 function chacha(key,counter,nonce,rounds,add=true){
  const start=[0x61707865,0x3320646e,0x79622d32,0x6b206574,...key,counter,...nonce].map(x=>x>>>0),s=start.slice()
  for(let r=0;r<rounds;r++)for(let i=0;i<4;i++)r%2?quarter(s,i,4+(i+1)%4,8+(i+2)%4,12+(i+3)%4):quarter(s,i,4+i,8+i,12+i)
  return add?s.map((x,i)=>x+start[i]>>>0):s
 }
 const demoKey=Array.from({length:8},(_,i)=>(0x03020100+i*0x04040404)>>>0)
 function spread(rounds,bit){const other=demoKey.slice();other[bit>>5]=(other[bit>>5]^1<<bit%32)>>>0;const p=chacha(demoKey,1,[0,0,0],rounds,false),q=chacha(other,1,[0,0,0],rounds,false);return p.map((x,i)=>(x^q[i])>>>0)}
 sliders('#rpRoundsVars',[['Rounds',0,20,1,2],['Key bit to flip',1,256,1,1]],(r,b)=>{
  const d=spread(r,b-1);let g='',n=0
  d.forEach((w,i)=>{for(let k=0;k<32;k++){const hit=w>>>31-k&1;n+=hit;g+='<rect x="'+(86+k*14)+'" y="'+(10+i*17)+'" width="12.5" height="15.5" fill="var(--'+(hit?'red':'soft')+')" stroke="var(--line)" stroke-width=".7"/>'}})
  $('#rpRounds').innerHTML=label(76,46,'fixed','muted','end')+label(76,148,'key','muted','end')+label(76,250,'count','muted','end')+g
  $('#rpRoundsRead').textContent='After '+r+(r===1?' round, ':' rounds, ')+n+' of 512 bits differ, or '+round(n/5.12,1)+'%. '+(r===0?'Only the flipped bit itself is different.':n<205?'The change is still spreading.':'About half is what two unrelated blocks would show.')
 })

 // SHA-256, written out because the browser’s own version does not run in a page opened from a file
 function sha256(text){
  const prime=[];for(let n=2;prime.length<64;n++)if(prime.every(p=>n%p))prime.push(n)
  const frac=x=>(x-Math.floor(x))*4294967296>>>0,K=prime.map(p=>frac(Math.cbrt(p))),H=prime.slice(0,8).map(p=>frac(Math.sqrt(p))),rotr=(x,n)=>x>>>n|x<<32-n
  const bytes=[...new TextEncoder().encode(text)],size=bytes.length*8;bytes.push(128);while(bytes.length%64!==56)bytes.push(0);for(let i=7;i>=0;i--)bytes.push(Math.floor(size/2**(8*i))%256)
  for(let o=0;o<bytes.length;o+=64){
   const w=Array.from({length:16},(_,i)=>(bytes[o+4*i]<<24|bytes[o+4*i+1]<<16|bytes[o+4*i+2]<<8|bytes[o+4*i+3])>>>0)
   for(let i=16;i<64;i++){const a=w[i-15],b=w[i-2];w.push(w[i-16]+(rotr(a,7)^rotr(a,18)^a>>>3)+w[i-7]+(rotr(b,17)^rotr(b,19)^b>>>10)>>>0)}
   let [a,b,c,d,e,f,g,h]=H
   for(let i=0;i<64;i++){const t=h+(rotr(e,6)^rotr(e,11)^rotr(e,25))+(e&f^~e&g)+K[i]+w[i],u=(rotr(a,2)^rotr(a,13)^rotr(a,22))+(a&b^a&c^b&c);h=g;g=f;f=e;e=d+t>>>0;d=c;c=b;b=a;a=t+u>>>0}
   ;[a,b,c,d,e,f,g,h].forEach((v,i)=>H[i]=H[i]+v>>>0)
  }
  return H.map(v=>v.toString(16).padStart(8,'0')).join('')
 }
 const sides=['heads','tails'];let anaSide=0,benSide=-1,opened=''
 const promise=side=>sha256(sides[side]+' '+$('#rpTossWord').value.trim())
 function showToss(){
  $('#rpTossHash').textContent='SHA-256 of “'+(opened?sides[anaSide]+' '+$('#rpTossWord').value.trim():'…')+'”\n'+promise(anaSide)
  $('#rpTossRead').textContent=opened||(benSide<0?'Ana has sent the line above. Ben sees only that line. What does he call?':'Ben calls '+sides[benSide]+'. Now Ana must open her promise.')
 }
 bank('#rpTossAna',['Heads','Tails'],i=>{anaSide=i;opened='';showToss()})
 bank('#rpTossBen',['Heads','Tails'],i=>{benSide=i;opened='';showToss()},-1)
 $('#rpTossWord').oninput=()=>{opened='';showToss()}
 $('#rpTossOpen').onclick=()=>{opened=benSide<0?'Ben has to call first.':'Ana says “'+sides[anaSide]+'” and gives her secret words. Ben computes the same line, so she kept her promise. '+(anaSide===benSide?'Ben called correctly and wins.':'Ben called wrongly and Ana wins.');showToss();if(benSide<0)opened=''}
 $('#rpTossCheat').onclick=()=>{opened='Ana claims “'+sides[1-anaSide]+'.” Ben computes '+promise(1-anaSide).slice(0,16)+'…, but her promise begins with '+promise(anaSide).slice(0,16)+'…. The lie is exposed.';showToss();opened=''}

 practice('#rpPractice',[
  ['A shift register has 12 places. What is the longest period it can have?','steps',4095,0,'The state with only zeros never changes, so leave it out.','2¹² − 1 = 4,095.'],
  ['A generator computes next = (3 × state + 7) mod 20. Two steps at once have the form (A × state + C) mod 20. What is C?','a whole number',8,0,'Put the first step into the second: 3 × (3 × state + 7) + 7.','3 × 7 + 7 = 28, and 28 mod 20 = 8. The multiplier A is 3 × 3 = 9.'],
  ['Fractions are made from 10 random bits. Waiting times have a mean of 5 minutes. What is the longest wait that can occur?','min',34.7,.1,'The smallest fraction above zero is 1/1,024.','5 × ln 1,024 ≈ 34.7.'],
  ['Three outcomes have the weights 1, 2 and 6. How high is the average column in an alias table?','weight',3,0,'Divide the total weight by the number of columns.','9 / 3 = 3.'],
  ['In the Metropolis method the present place has weight 8 and the proposed one weight 2. What is the chance of moving there?','',.25,.001,'Divide the proposed weight by the present one.','2 / 8 = 0.25.'],
  ['The most likely result of a noise source has the chance 1/4. How many bits of min-entropy does one result give?','bits',2,.001,'Take the logarithm in base 2 of 1 divided by that chance.','log₂ 4 = 2.']
 ])

 practice('#rnPractice',[
  ['Use the middle-square method once on 1234. The square is 01522756. What is the next number?','a four-digit number',5227,0,'Remove two digits at each end.','01|5227|56.'],
  ['A wheel has a = 7, c = 5 and m = 20. The state is 9. What comes next?','a whole number',8,0,'Multiply, add, then divide by 20 and keep the remainder.','7 × 9 + 5 = 68, and 68 − 60 = 8.'],
  ['A generator has 16 bits of state. What is the longest period it could possibly have?','steps',65536,0,'Each bit doubles the number of states.','2¹⁶ = 65,536 states. After that, one must return.'],
  ['A coin gives 60 heads and 40 tails in 100 flips. What is chi-square?','a number',4,.001,'Expect 50 of each. Add two terms.','10² / 50 + 10² / 50 = 4.'],
  ['A raw number runs from 0 to 31 and you want 1 to 10 without bias. How many raw numbers do you reject?','numbers',2,0,'How many complete sets of ten fit into 32?','Three sets use 0 to 29. The numbers 30 and 31 are rejected.'],
  ['A Monte Carlo estimate has a typical error of 0.02 with 10,000 points. How many points give 0.01?','points',40000,0,'The error shrinks with the square root.','Half the error needs four times the points.']
 ])
})();
