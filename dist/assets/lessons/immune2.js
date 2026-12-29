'use strict';
;(function(){
 const seg=svgSeg,tag=svgTag
 const box=(x,y,w,h,fill,stroke='muted',r=3)=>'<rect x="'+(+x).toFixed(1)+'" y="'+(+y).toFixed(1)+'" width="'+Math.max(0,w).toFixed(1)+'" height="'+Math.max(0,h).toFixed(1)+'" rx="'+r+'" fill="'+(fill==='none'?fill:'var(--'+fill+')')+'" stroke="'+(stroke==='none'?stroke:'var(--'+stroke+')')+'" stroke-width="1.5"/>'
 const log=v=>Math.log10(Math.max(1,v))

 // Young T cells differ in how firmly they bind the body's own display, on a scale from 0 to 10.
 const risky=7.5,bins=Array.from({length:40},(_,i)=>{const x=(i+.5)/4;return [x,Math.exp(-((x-3.5)**2)/(2*1.8**2))]})
 const whole=bins.reduce((n,b)=>n+b[1],0);bins.forEach(b=>b[1]*=1000/whole)
 function examine(lower,upper){
  const sum=f=>bins.reduce((n,[x,c])=>n+(f(x)?c:0),0)
  return {neglected:sum(x=>x<lower),removed:sum(x=>x>=Math.max(lower,upper)),passed:sum(x=>x>=lower&&x<upper),risk:sum(x=>x>=lower&&x<upper&&x>risky)}
 }
 sliders('#isThymusVars',[['Lower limit (must bind at least this firmly)',2,9,.25,6],['Upper limit (must not bind more firmly)',4,10,.25,8]],(lower,upper)=>{
  const r=examine(lower,upper),X=x=>50+54*x
  let g=seg(50,236,590,236,'muted',1.5)
  bins.forEach(([x,c])=>{const ok=x>=lower&&x<upper,h=c*3.4;g+=box(X(x-.125)+1,236-h,11.5,h,ok?'neg':x<lower?'line':'red','none',0)})
  g+=seg(X(lower),30,X(lower),236,'ink',2,'6 4')+tag(X(lower)-6,26,'lower','ink','end')+(upper>lower?seg(X(upper),46,X(upper),236,'ink',2,'6 4')+tag(X(upper)+(upper>9?-6:6),44,'upper','ink',upper>9?'end':'start'):'')
  g+=seg(X(risky),238,X(risky),250,'red',3)+tag(X(risky),268,'risky from here','red','middle')+tag(50,258,'weak','muted')+tag(590,258,'firm','muted','end')+tag(320,292,'Binding to the body’s own display','muted','middle')
  $('#isThymus').innerHTML=g
  $('#isThymusRead').textContent=upper<=lower?'The upper limit is not above the lower one, so nobody passes. The person would have no T cells.':'Of 1,000 cells, '+commas(r.neglected)+' bind too weakly and die, '+commas(r.removed)+' bind too firmly and are removed, and '+commas(r.passed)+' pass. Among those that pass, about '+commas(r.risk)+' are risky.'+(r.risk<.5?' No risky cell passes, but every receptor above the limit is missing as well.':'')
 })

 // Damage by microbes and by the response. The response takes effect gradually and fades after the microbes are gone.
 function course(strength,growth,fade){
  const dt=.05;let load=1000,effect=0,germ=0,own=0
  for(let t=0;t<60;t+=dt){
   if(load>=1){effect+=(1-effect)*dt/2;load=Math.min(1e6,load*Math.exp((growth-strength*effect)*dt));if(load<1)load=0}
   else effect-=effect*dt/fade
   germ+=load/1e6*dt*14;own+=strength*strength*effect*dt*.55
  }
  return [germ,own]
 }
 sliders('#isDoseVars',[['Strength of the response',.2,5,.1,3.5],['Growth of the microbes per day',.4,1.6,.1,.8],['The response fades within (days)',1,14,1,3]],(strength,growth,fade)=>{
  const xs=Array.from({length:49},(_,i)=>.2+i*.1),rows=xs.map(x=>[x,...course(x,growth,fade)]),top=150,cap=v=>Math.min(top,v)
  const best=rows.reduce((a,b)=>b[1]+b[2]<a[1]+a[2]?b:a),[germ,own]=course(strength,growth,fade)
  plotChart('#isDose',[['By microbes',rows.map(r=>[r[0],cap(r[1])]),'muted'],['By the response',rows.map(r=>[r[0],cap(r[2])]),'neg'],['Sum',rows.map(r=>[r[0],cap(r[1]+r[2])]),'red']],[0,5,0,top],'Strength of the response','Damage',[[strength,cap(germ+own),'your choice','ink']])
  $('#isDoseRead').textContent='Microbes cause '+commas(germ)+' units of damage and the response '+commas(own)+', together '+commas(germ+own)+'. The least possible here is '+commas(best[1]+best[2])+', at a strength of '+round(best[0],1)+'.'+(strength<best[0]-.05?' Your response is too weak.':strength>best[0]+.05?' Your response is stronger than it needs to be.':' You are at the bottom of the valley.')
 })

 // Clumps of antibody (two arms) and antigen (several places). The scarcer side is fully bound.
 const clump=(ratio,places)=>{const a=Math.min(ratio,1/ratio)*(places-1);return a>=.95?20:1/(1-a)}
 sliders('#isMixVars',[['Antigen places per antibody arm (factors of ten)',-1.5,1.5,.1,-1],['Places on one antigen',2,8,1,4]],(power,places)=>{
  const ratio=10**power,size=clump(ratio,places),xs=Array.from({length:151},(_,i)=>-1.5+i*.02)
  plotChart('#isMix',[['Clump size',xs.map(x=>[x,clump(10**x,places)]),'red']],[-1.5,1.5,0,20],'Antigen compared with antibody (factors of ten)','Size (20 = network)',[[power,size,'now','ink']])
  $('#isMixRead').textContent='There are '+(ratio>=1?round(ratio,ratio<10?1:0)+' antigen places for each antibody arm':round(1/ratio,1/ratio<10?1:0)+' antibody arms for each antigen place')+'. '+(size>=20?'The pieces link into one large network, which phagocytes remove easily.':power<0?'There is extra antibody. Each antigen is covered, and few arms are left to join it to the next.':'There is extra antigen. Each antibody holds its own antigens, and small clumps stay in the blood.')
 })

 askSeries('isType',[
  ['A child eats a cashew. Five minutes later the lips swell and breathing is hard.',0,'The speed and the airways point to IgE and mast cells. This is an emergency.'],
  ['A patient receives blood of the wrong group. Within an hour there is fever, back pain and dark urine.',1,'Antibodies bind sugars that are fixed on the foreign red cells, and complement destroys the cells.'],
  ['Nine days after horse serum, a patient has fever, a rash and aching joints.',2,'Horse protein circulates freely. New antibodies clump with it, and the clumps settle in small vessels.'],
  ['Two days after a walk through poison ivy, the legs itch and blister.',3,'The delay and the place, only where the plant touched the skin, point to T cells.'],
  ['Antibodies imitate a hormone and keep a patient’s thyroid gland running at full speed.',1,'The target is a receptor fixed on cells. Here the antibody presses a switch and destroys nothing.'],
  ['Forty-eight hours after a tuberculin test, the skin is firm and raised.',3,'T cells that remember the bacteria have gathered and called macrophages.'],
  ['Every May, a student sneezes and has itching eyes within minutes of going outdoors.',0,'Pollen links the IgE on mast cells in the nose and eyes.'],
  ['A patient with lupus has clumps of DNA and antibody in the filters of the kidney.',2,'The kidney is not the target. It is where the clumps are caught.']
 ],['Type I','Type II','Type III','Type IV'],'Choose one.')

 // Helper T cells per microliter, year by year.
 function helpers(start,loss){
  const rows=[];let v=900,years=0,aim=null
  for(let i=0;i<=300;i++){
   const t=i/20
   rows.push([t,v])
   if(v<200)years+=.05
   if(t<.25)v-=60
   else if(t>=start){if(aim===null)aim=Math.min(850,v+320);v+=(aim-v)*.05/2}
   else v=Math.max(0,v-loss/20)
  }
  return {rows,years}
 }
 sliders('#isHivVars',[['Treatment begins after (years, 15 = never)',.5,15,.5,8],['Cells lost per year without treatment',30,120,5,60]],(start,loss)=>{
  const a=helpers(start,loss),b=helpers(15,loss)
  plotChart('#isHiv',[['Your choice',a.rows,'red'],['Untreated',b.rows,'muted'],['200',[[0,200],[15,200]],'neg']],[0,15,0,1000],'Years since infection','Helper T cells per microliter',[])
  $('#isHivRead').textContent=(start>=15?'Without treatment':'With treatment from year '+round(start,1)+' on')+', the count after fifteen years is about '+commas(a.rows.at(-1)[1])+'. It spends '+(a.years<.05?'no time':'about '+round(a.years,1)+' years')+' below 200, where opportunistic infections threaten.'
 })

 // Waves of coats. A new coat begins when the average number of switched parasites reaches one.
 function waves(power,delay){
  const dt=.05,grow=1.2,kill=4,rate=10**power,coats=[{n:1000,wait:0,seen:null}],rows=[]
  let end=null
  for(let k=0;k<=2000;k++){
   const t=k*dt,total=coats.reduce((s,c)=>s+c.n,0)
   if(k%10===0)rows.push([t,total])
   if(total<1){end=t;break}
   const room=Math.max(0,1-total/1e10)
   for(let i=0;i<coats.length;i++){
    const c=coats[i];if(!c.n)continue
    if(c.seen===null&&c.n>1e5)c.seen=t
    const attacked=c.seen!==null&&t-c.seen>=delay,born=c.n*grow*room*dt
    const next=coats[i+1]||(coats[i+1]={n:0,wait:0,seen:null})
    next.wait+=born*rate
    if(next.wait>=1&&next.seen===null){next.n+=next.wait;next.wait=0}
    c.n+=born-(attacked?c.n*kill*dt:0)
    if(c.n<1)c.n=0
   }
  }
  return {rows,end,worn:coats.filter(c=>c.n>0||c.seen!==null).length}
 }
 sliders('#isWaveVars',[['One in 10ˣ parasites switches its coat, x =',2,11,.5,6],['Days until antibodies act',3,10,1,6]],(x,delay)=>{
  const w=waves(-x,delay)
  plotChart('#isWave',[['Parasites',w.rows.map(r=>[r[0],log(r[1])]),'red']],[0,100,0,12],'Days','Parasites (factors of ten)',[])
  $('#isWaveRead').textContent=w.end!==null?'No parasite with a new coat was ready in time. The infection ends after about '+round(w.end,0)+' days.':'The infection is still there after 100 days. The parasites have worn '+w.worn+' coats. '+(x<=3.5?'Switching is so frequent that the waves run together.':'Each wave is a new coat.')
 })

 // HLA blocks. The parents carry A, B and C, D.
 const look={A:'red',B:'tint',C:'neg',D:'soft'}
 const child=()=>[Math.random()<.5?'A':'B',Math.random()<.5?'C':'D']
 let kin=3,family=[['A','D'],['B','D'],['A','C'],['B','C'],['A','D'],['A','C'],['B','D'],['B','C']]
 function drawKin(){
  const shared=c=>(c[0]==='A')+(c[1]==='C'),list=family.slice(0,kin),full=list.filter(c=>shared(c)===2).length
  let g=''
  ;[['A','C'],...list].forEach((c,i)=>{
   const x=12+i*67
   g+=box(x,44,24,96,look[c[0]],'ink')+box(x+28,44,24,96,look[c[1]],'ink')+tag(x+12,162,c[0],'ink','middle')+tag(x+40,162,c[1],'ink','middle')+(i?tag(x+26,30,i,'muted','middle')+tag(x+26,190,['none','half','full'][shared(c)],shared(c)===2?'red':'muted','middle'):tag(x,30,'Patient'))
  })
  $('#isKin').innerHTML=g+tag(12,218,'How much each one shares with the patient','muted')
  $('#isKinRead').textContent='The patient inherited blocks A and C. In this family '+(full?full+' of '+kin+(full===1?' siblings is a full match.':' siblings are full matches.'):'no sibling is a full match.')+' With '+kin+(kin===1?' sibling':' siblings')+' the chance of at least one is '+round(100*(1-.75**kin),0)+'%.'
 }
 $('#isKinNew').onclick=()=>{family=Array.from({length:8},child);drawKin()}
 sliders('#isKinVars',[['Number of siblings',1,8,1,3]],n=>{kin=n;drawKin()})

 // A tumor of a billion cells. T cells remove a share each week that depends on recognition and on the brake.
 const pace=(doubling,seen,brake)=>Math.LN2/doubling-.03*seen*(1-brake/100)
 const tumors=[['Many changed proteins',10,8,85],['Few changed proteins',10,1,85],['Lost its MHC class I',10,0,85]]
 bank('#isTumorSet',tumors.map(t=>t[0]),i=>{
  sliders('#isTumorVars',[['The tumor doubles every (weeks)',4,26,1,tumors[i][1]],['How well T cells recognize it (0 to 10)',0,10,1,tumors[i][2]],['Pressure on the brake (%)',0,100,5,tumors[i][3]]],(doubling,seen,brake)=>{
   const line=b=>Array.from({length:53},(_,w)=>[w,Math.max(6,Math.min(12,9+pace(doubling,seen,b)*w/Math.LN10))]),now=pace(doubling,seen,brake),free=pace(doubling,seen,10)
   plotChart('#isTumor',[['Your setting',line(brake),'red'],['Brake at 10%',line(10),'neg']],[0,52,6,12],'Weeks','Tumor cells (factors of ten)',[])
   const say=v=>v>.003?'grows':v<-.003?'shrinks':'stays about the same'
   $('#isTumorRead').textContent='With the brake at '+brake+'% the tumor '+say(now)+'. With the brake at 10% it '+say(free)+'. '+(seen===0?'No T cell sees it, so releasing the brake changes nothing.':free>.003?'Recognition is too weak for this growth, so even free T cells cannot hold it.':'T cells recognize it well enough to matter once the brake is released.')
  })
 })

 // Efficacy with an approximate 95% interval, calculated on the logarithm of the ratio of risks.
 function trial(a,b,n){
  const x=a||.5,ratio=x/b,se=Math.sqrt(1/x-1/n+1/b-1/n)
  return {point:100*(1-a/b),low:100*(1-ratio*Math.exp(1.96*se)),high:100*(1-ratio*Math.exp(-1.96*se))}
 }
 sliders('#isTrialVars',[['Cases with the vaccine',0,200,1,8],['Cases without the vaccine',2,300,1,162],['People in each group',1000,30000,1000,18000]],(a,b,n)=>{
  const r=trial(a,b,n),X=v=>40+540*(Math.max(-50,Math.min(100,v))+50)/150
  let g=seg(40,100,580,100,'muted',1.5)
  for(const v of [-50,0,50,100])g+=seg(X(v),94,X(v),106,'muted',1.5)+tag(X(v),128,String(v).replace('-','−')+'%','muted','middle')
  g+=seg(X(0),34,X(0),94,'line',2,'5 4')+box(X(r.low),58,X(r.high)-X(r.low),16,'tint','red')+'<circle cx="'+X(r.point).toFixed(1)+'" cy="66" r="8" fill="var(--red)"/>'+tag(X(r.point),42,round(r.point,0)+'%','red',r.point>85?'end':r.point<-35?'start':'middle')+tag(310,156,'Efficacy with its 95% confidence interval','muted','middle')
  $('#isTrial').innerHTML=g
  const show=v=>v<-50?'below −50%':round(v,0)+'%',saved=1000*(b-a)/n
  $('#isTrialRead').textContent='The risk is '+round(100*a/n,2)+'% with the vaccine and '+round(100*b/n,2)+'% without. The efficacy is '+show(r.point)+', with a range from '+show(r.low)+' to '+show(r.high)+'. '+(r.low>0?'The range lies above zero, so chance alone is an unlikely explanation.':r.high<0?'The vaccinated group did worse than chance would easily explain.':'The range includes zero, so this trial does not show that the vaccine works.')+(saved>0?' The vaccine group had '+round(saved,1)+' fewer cases per 1,000 people.':'')
 })

 const titer=k=>10*2**k
 sliders('#isTiterVars',[['First sample works up to well',1,8,1,2],['Second sample works up to well',1,8,1,3]],(p,q)=>{
  let g=''
  ;[p,q].forEach((n,row)=>{const y=62+row*72;g+=tag(14,y+6,row?'Second':'First');for(let i=0;i<8;i++)g+='<circle cx="'+(140+i*60)+'" cy="'+y+'" r="21" fill="var(--'+(i<n?'red':'paper')+')" stroke="var(--ink)" stroke-width="2"/>'})
  for(let i=0;i<8;i++)g+=tag(140+i*60,24,commas(titer(i)),'muted','middle')
  $('#isTiter').innerHTML=g+tag(14,24,'1 to …')+tag(14,196,'A filled well means that the diluted serum still works.','muted')
  const s=q-p
  $('#isTiterRead').textContent='The titers are '+commas(titer(p-1))+' and '+commas(titer(q-1))+'. '+(s>=2?'That is a rise by a factor of '+2**s+'. It points to a recent infection or vaccination.':s===1?'That is one step. It could be inaccuracy, so it proves nothing.':s===0?'There is no change, so there is no sign of a recent response.':'The level is falling, which fits a response that lies further back.')
 })

 // A phage with twelve letters, and the pieces that the bacteria have stored.
 let phage,stored,fate
 const differ=s=>[...s].reduce((n,l,i)=>n+(l!==phage[i]),0)
 function drawPhage(){
  const best=stored.length?stored.reduce((a,b)=>differ(b)<differ(a)?b:a):null
  let g=tag(12,48,'Phage')+tag(12,118,'Spacer')
  for(let i=0;i<12;i++){
   const x=104+i*42,same=best&&best[i]===phage[i]
   g+=box(x,24,38,38,'soft')+tag(x+19,49,phage[i],'ink','middle')
   if(best)g+=box(x,94,38,38,same?'soft':'tint',same?'muted':'red')+tag(x+19,119,best[i],same?'ink':'red','middle')+(same?seg(x+19,64,x+19,92,'neg',3):tag(x+19,84,'×','red','middle'))
  }
  $('#isPhage').innerHTML=g+(best?'':tag(104,118,'none stored yet','muted'))+tag(12,176,'Stored pieces: '+stored.length,'muted')
  $('#isPhageRead').textContent=fate
 }
 function resetPhage(){phage=[...'GATTACACCGTA'];stored=[];fate='The bacteria have never met this phage. Press Attack.';drawPhage()}
 $('#isPhageHit').onclick=()=>{
  if(stored.includes(phage.join('')))fate='A spacer matches all twelve letters. The phage DNA is cut, and the bacteria survive.'
  else{fate=(stored.length?'No spacer matches in full. ':'')+'The phage kills most of the bacteria. A few survive and store its twelve letters, and their descendants inherit them.';stored.push(phage.join(''))}
  drawPhage()
 }
 $('#isPhageMutate').onclick=()=>{
  const i=Math.floor(Math.random()*12),others=[...'ACGT'].filter(l=>l!==phage[i])
  phage[i]=others[Math.floor(Math.random()*3)]
  fate='Letter '+(i+1)+' of the phage has changed. '+(stored.includes(phage.join(''))?'It matches a stored piece again.':stored.length?'No stored piece matches in full. Press Attack to see what follows.':'The bacteria have no memory yet.')
  drawPhage()
 }
 $('#isPhageReset').onclick=resetPhage
 resetPhage()

 askSeries('isClaim',[
  ['“In a dish, our extract doubled the interleukin 6 released by white cells.”',1,'A signal in a dish is not an illness prevented. More interleukin 6 could also mean more fever.'],
  ['“I took the drops, and my cold was gone after a week.”',0,'Most colds are gone after a week without drops. There is no comparison.'],
  ['“Chance divided 20,000 people into two groups. Those with the vaccine had 80% fewer cases, with a range from 70 to 87%.”',3,'There is a fair comparison, a real illness and a narrow range. Side effects still need to be reported.'],
  ['“Our tea harmonizes the immune field and supports your defenses.”',2,'No part, no measurement and no illness are named. Nothing could show that the claim is wrong.'],
  ['“People who buy our vitamin have fewer infections than people who do not.”',0,'The buyers chose for themselves. They may differ in money, sleep and habits.'],
  ['“After a week of our powder, the count of white cells was higher.”',1,'A higher count is not better protection. It rises in infection and stress too.']
 ],['No fair comparison','Measures something other than illness','Too vague to be tested','Good evidence'],'Choose what fits best.')

 practice('#isPractice',[
  ['A patient has 4 siblings. What is the chance that at least one is a full HLA match?','percent',68.4,.6,'Work out the chance that none matches and subtract it from 1.','1 − (3/4)⁴ = 1 − 0.316 = 0.684.'],
  ['In a trial 15 of 5,000 vaccinated and 60 of 5,000 unvaccinated people fall ill. What is the efficacy?','percent',75,.1,'Divide the risks and subtract from 1.','1 − 15/60 = 0.75.'],
  ['How many cases did that vaccine prevent per 1,000 people?','cases',9,.05,'Subtract the two risks.','The risks are 3 and 12 per 1,000, so 9 were prevented.'],
  ['Resistance to one medicine arises in 1 of 10,000 copies of a virus. Two independent medicines are given. Resistance to both arises in 1 of how many million copies?','million',100,.1,'Multiply the two chances.','10,000 × 10,000 = 100 million.'],
  ['A first sample has a titer of 40 and a second one of 320. By what factor did it rise?','fold',8,.01,'Divide.','320/40 = 8, which is three doubling steps.'],
  ['Of 1,000 young T cells, 750 bind too weakly and 220 too firmly. What share passes?','percent',3,.01,'Subtract both groups from 1,000.','30 of 1,000 is 3%.'],
  ['A helper T cell count is 650 and falls by 50 a year. After how many years does it reach 200?','years',9,.01,'Divide the difference by the yearly loss.','(650 − 200)/50 = 9.'],
  ['A tumor doubles every 8 weeks. By what factor has it grown after 40 weeks without any defense?','fold',32,.1,'Count the doublings.','40/8 = 5 doublings, and 2⁵ = 32.']
 ])
})();
