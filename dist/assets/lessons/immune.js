'use strict';
;(function(){
 const line=(x,y,u,v,c='muted',w=2)=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="var(--'+c+')" stroke-width="'+w+'"/>'
 const label=(x,y,s,c='ink',a='start')=>'<text x="'+x+'" y="'+y+'" font-size="16" text-anchor="'+a+'" fill="var(--'+c+')">'+s+'</text>'
 const many=n=>Math.round(n).toLocaleString('en-US')

 // Shapes are eight teeth, up or down. A receptor fits where it is the opposite of the invader.
 const shape=()=>Array.from({length:8},()=>Math.random()<.5?0:1)
 const fit=(a,b)=>a.reduce((n,t,i)=>n+(t!==b[i]),0)
 const choose=(n,k)=>k?choose(n-1,k-1)*n/k:1
 const chance=need=>Array.from({length:9-need},(_,i)=>choose(8,need+i)).reduce((a,b)=>a+b,0)/256
 let invader=[1,0,1,1,0,0,1,0],cells=Array.from({length:200},shape),need=6
 function match(){
  const best=cells.reduce((a,b)=>fit(b,invader)>fit(a,invader)?b:a),n=cells.filter(c=>fit(c,invader)>=need).length
  const profile=(teeth,base,h)=>teeth.map((t,i)=>'L'+(70+i*60)+' '+(base+(t?h:0))+'H'+(130+i*60)).join('')
  let g='<path d="M70 20'+profile(invader,64,32).replace('L70 ','V')+'V20Z" fill="var(--tint)" stroke="var(--red)" stroke-width="3" stroke-linejoin="round"/>'
  // The receptor's tooth is high where its own value is 0, so opposite values interlock.
  g+='<path d="M70 176'+profile(best.map(t=>1-t),80,32).replace('L70 ','V')+'V176Z" fill="var(--soft)" stroke="var(--neg)" stroke-width="3" stroke-linejoin="round"/>'
  invader.forEach((t,i)=>g+=label(100+i*60,200,t!==best[i]?'fits':'no',t!==best[i]?'ink':'red','middle'))
  $('#imMatch').innerHTML=g+label(80,42,'Invader','red')+label(80,166,'Best receptor','neg')
  $('#imMatchRead').textContent=n+' of 200 random receptors fit at '+need+' or more of the 8 teeth. The best one fits at '+fit(best,invader)+'. By chance, '+round(100*chance(need),1)+'% of all possible receptors would do, or about '+round(200*chance(need),1)+' in 200.'+(n?'':' This time nobody recognizes the invader. A larger set would help.')
 }
 sliders('#imMatchVars',[['Teeth that must fit',4,8,1,6]],n=>{need=n;match()})
 $('#imMatchNew').onclick=()=>{invader=shape();match()}
 $('#imMatchCells').onclick=()=>{cells=Array.from({length:200},shape);match()}

 // Growth of both sides in small steps. Defenders divide while enough pathogen is present.
 function race(first,delay,germDays,cellDays){
  const dt=.02,rows=[];let P=1000,T=first,peak=0,peakDay=0,clear=null
  for(let k=0;k<=21/dt;k++){
   const t=k*dt
   if(P>peak){peak=P;peakDay=t}
   if(k%10===0)rows.push([t,P,T])
   if(P>0){P*=Math.exp((Math.LN2/germDays-2e-6*T)*dt);P=Math.min(P,1e12);if(P<1){P=0;clear=t}}
   if(t>=delay){if(P>100)T=Math.min(1e9,T*Math.exp(Math.LN2/cellDays*dt));else if(clear!==null)T=Math.max(Math.min(T,5000),T*Math.exp(-.35*dt))}
  }
  return {rows,peak,peakDay,clear}
 }
 bank('#imRaceSet',['First meeting','Second meeting, with memory'],i=>{
  sliders('#imRaceVars',[['Matching cells at the start',10,20000,10,i?5000:100],['Delay before they divide (days)',0,5,.1,i?.5:2],['Pathogen doubles every (hours)',4,24,1,10],['Defenders double every (hours)',6,24,1,8]],(n,delay,germ,cell)=>{
   const r=race(n,delay,germ/24,cell/24),L=v=>Math.log10(Math.max(1,v))
   graph('#imRace',[['Pathogen',r.rows.map(q=>[q[0],L(q[1])]),'red'],['Defenders',r.rows.map(q=>[q[0],L(q[2])]),'neg']],[0,21,0,12],'Days since infection','Factors of ten')
   $('#imRaceRead').textContent='The pathogen peaks on day '+round(r.peakDay,1)+' at about '+(r.peak<1e6?many(r.peak):round(r.peak/1e6,r.peak<1e7?1:0)+' million')+'. '+(r.clear===null?'It is not cleared within three weeks.':'It is gone by day '+round(r.clear,1)+'.')+' '+(r.peak>=1e8?'That is a severe infection.':r.peak>=1e6?'You would probably feel ill.':'You might never notice.')
  })
 })

 const guards=['Neutrophils','Antibodies','Killer T cells','Natural killer cells','Regulatory T cells']
 const cases=[
  ['Bacteria entered a scratch two hours ago. No lymphocyte has met them before.',0,'They come within hours and recognize general signs of bacteria. A matching clone would need days.'],
  ['A virus is circulating in the blood, looking for cells to enter. You had this infection last year.',1,'Antibodies block the virus before it gets in. Those left from last year are already there, and memory cells soon make more.'],
  ['Liver cells are full of a virus. They display pieces of it on their surface.',2,'Antibodies cannot enter cells. Killer T cells recognize the displayed pieces and shut the cell down.'],
  ['A virus-infected cell has removed its display molecules, so T cells see nothing.',3,'An empty window is itself suspicious. Natural killer cells attack cells that lack the normal display.'],
  ['The infection is over, but inflamed tissue is still being attacked.',4,'They calm the other cells and protect the body’s own tissue once the danger has passed.']
 ]
 let turn=0
 function show(){
  $('#imWhoAsk').textContent='Situation '+(turn+1)+' of '+cases.length+'. '+cases[turn][0];$('#imWhoRead').textContent='Choose one.'
  bank('#imWhoPick',guards,i=>{$('#imWhoRead').textContent=i===cases[turn][1]?'Yes. '+cases[turn][2]:'Not the best first choice. Ask where the pathogen is, how much time has passed and what the defender can recognize.'},-1)
 }
 $('#imWhoNext').onclick=()=>{turn=(turn+1)%cases.length;show()}
 show()

 // Average final size of an epidemic: infected share x of the susceptibles solves x = 1 − exp(−R0·S·x).
 function outbreak(R0,immune){
  const S=1-immune,R=R0*S;if(R<=1)return {R,share:0}
  let x=1;for(let i=0;i<400;i++)x=1-Math.exp(-R*x)
  return {R,share:x*S}
 }
 // A fixed scatter of 400 places keeps the picture still while the sliders move.
 const place=Array.from({length:400},(_,i)=>i*149%400)
 sliders('#imHerdVars',[['R₀ of the disease',1.1,18,.1,15],['Pupils vaccinated (%)',0,100,1,80],['Vaccine protects (%)',50,100,1,97]],(R0,cover,eff)=>{
  const immune=cover*eff/1e4,o=outbreak(R0,immune),nImmune=Math.round(400*immune),nSick=Math.min(400-nImmune,Math.max(nImmune<400?1:0,Math.round(400*o.share)))
  let g=''
  for(let i=0;i<400;i++){
   const k=place[i],x=22+(i%40)*14.8,y=24+Math.floor(i/40)*20
   g+=k<nImmune?'<circle cx="'+x.toFixed(1)+'" cy="'+y+'" r="5" fill="none" stroke="var(--neg)" stroke-width="2"/>':k<nImmune+nSick?'<rect x="'+(x-5).toFixed(1)+'" y="'+(y-5)+'" width="10" height="10" fill="var(--red)"/>':'<circle cx="'+x.toFixed(1)+'" cy="'+y+'" r="3" fill="var(--muted)"/>'
  }
  $('#imHerd').innerHTML=g+label(20,240,'Ring: immune. Square: infected. Dot: neither.','muted')
  $('#imHerdRead').textContent=round(100*immune,1)+'% are immune. The threshold for this disease is '+round(100*(1-1/R0),1)+'%. Each case infects '+round(o.R,2)+' others at first. '+(o.R<=1?'The chain dies out. Typically only a handful of pupils fall ill.':'The outbreak grows and reaches about '+nSick+' pupils, '+round(100*nSick/Math.max(1,400-nImmune),0)+'% of those not immune.')
 })

 practice('#imPractice',[
  ['A matching cell divides 10 times, doubling each time. How many cells result?','cells',1024,.5,'Multiply 2 by itself ten times.','2¹⁰ = 1,024.'],
  ['One receptor half has 30 × 20 × 5 combinations and the other 100. How many pairs are possible?','combinations',300000,1,'Multiply everything.','3,000 × 100 = 300,000.'],
  ['A disease has R₀ = 5. What share must be immune to stop its spread?','percent',80,.1,'Use 1 − 1/R₀.','1 − 0.2 = 0.8.'],
  ['A vaccine protects 80% of those who take it, and 75% take it. What share of the population is immune?','percent',60,.1,'Multiply the shares.','0.8 × 0.75 = 0.6.'],
  ['With R₀ = 5 and 60% immune, how many people does each case infect at first?','people',2,.01,'Only susceptible people count.','5 × 0.4 = 2, so it still spreads.'],
  ['Bacteria double every 30 minutes. How many descend from one in 4 hours?','bacteria',256,.5,'Count the doublings.','8 doublings give 2⁸ = 256.']
 ])

 const seg=svgSeg,tag=svgTag
 const box=(x,y,w,h,fill,stroke='muted')=>'<rect x="'+(+x).toFixed(1)+'" y="'+(+y).toFixed(1)+'" width="'+Math.max(0,w).toFixed(1)+'" height="'+Math.max(0,h).toFixed(1)+'" rx="3" fill="var(--'+fill+')" stroke="var(--'+stroke+')" stroke-width="1.5"/>'
 const log=v=>Math.log10(Math.max(1,v))

 // Blood counts, in cells per microliter. The usual range is a rough one for adults.
 const kinds=[['Neutrophils',1500,7500],['Lymphocytes',1000,4000],['Monocytes',200,800],['Eosinophils',0,500]]
 const people=[
  ['A student has had a sore throat, swollen neck nodes and tiredness for a week.',[2600,6800,600,150],1,'The lymphocytes are high. Many virus infections, such as glandular fever, look like this, because clones of T cells are multiplying.'],
  ['A gardener has a red, hot, swollen leg and a fever.',[14800,1700,750,60],0,'The neutrophils are far above the range. The marrow is sending out its reserve, as it does in many bacterial infections.'],
  ['A traveler has had stomach pain for a month. There is no fever.',[4200,2100,450,2900],2,'The eosinophils stand out. Worms are one explanation, and allergy or a reaction to a medicine are others. The travel makes worms worth testing for.'],
  ['A patient had cancer treatment ten days ago and now has a slight fever.',[300,1100,150,20],3,'The neutrophils are below 500, a dangerous level. Even a slight fever needs treatment at once, because the usual signs, such as pus, may be missing.']
 ]
 function count(at){
  const v=people[at][1]
  // The scale is logarithmic so that 20 and 14,800 both fit.
  const X=n=>150+440*Math.max(0,Math.log10(Math.max(10,n))-1)/3.3
  let g=''
  kinds.forEach(([name,lo,hi],i)=>{
   const y=24+i*42,odd=v[i]<lo||v[i]>hi
   g+=box(X(lo),y-4,X(hi)-X(lo),30,'soft')+box(150,y+4,X(v[i])-150,14,odd?'red':'neg','none')+tag(142,y+17,name,'ink','end')+tag(Math.min(X(v[i])+8,540),y+17,commas(v[i])+(odd?' !':''),odd?'red':'ink')
  })
  for(const n of [10,100,1000,10000])g+=seg(X(n),186,X(n),192)+tag(X(n),210,commas(n),'muted','middle')
  $('#imCountPlot').innerHTML=g+tag(12,238,'Cells per microliter. Box: usual range.','muted')
 }
 askSeries('imCount',people.map(p=>[p[0],p[2],p[3]]),['A bacterial infection','A virus infection','Worms','A shortage of neutrophils'],'Choose one.',count)

 const places=['Toll-like receptor on the surface','Toll-like receptor in a swallowed bubble','RIG-like receptor in the cell’s fluid','DNA sensor in the cell’s fluid','No sensor for danger']
 askSeries('imSense',[
  ['Swimming bacteria with whip-like tails drift past a macrophage.',0,'Flagellin is outside the cell, so a receptor on the surface meets it first.'],
  ['A virus has entered a cell of the airway. Its RNA lies in the fluid of the cell.',2,'The RNA is in the wrong place and lacks the cap of the cell’s own RNA.'],
  ['A dendritic cell has swallowed virus particles and is digesting them.',1,'The RNA appears inside the bubble, and receptors in the wall of the bubble notice it. The dendritic cell itself need not be infected.'],
  ['A virus that carries DNA releases it before reaching the nucleus.',3,'DNA belongs in the nucleus. In the fluid of the cell, cGAS responds to it.'],
  ['A healthy neighbor cell displays its usual proteins.',4,'Nothing here is missing from healthy tissue or in the wrong place, so no alarm starts.']
 ],places,'Choose one.')

 // Bacteria grow at rate g and are killed at k per neutrophil. Units: minutes and cells per mL.
 const reach=2e-8
 const fight=(perMicroliter,double)=>({g:Math.LN2/double,kill:reach*perMicroliter*1000,line:Math.LN2/double/reach/1000})
 sliders('#imEatVars',[['Neutrophils per microliter',50,8000,50,300],['Bacteria double every (minutes)',20,240,1,87],['Bacteria per mL at the start (factors of ten)',2,6,1,3]],(n,double,start)=>{
  const f=fight(n,double),net=f.g-f.kill,pts=Array.from({length:181},(_,i)=>[i/30,Math.max(0,start+net*i*2/Math.LN10)]).filter((p,i,a)=>p[1]<=10&&(i===0||a[i-1][1]>0))
  plotChart('#imEat',[['Bacteria',pts,'red']],[0,6,0,10],'Hours','Bacteria per mL (factors of ten)',[])
  const gone=net<0?start*Math.LN10/-net/60:0
  $('#imEatRead').textContent='Growth adds '+round(100*f.g,2)+'% per minute and killing removes '+round(100*f.kill,2)+'%. '+(Math.abs(net)<1e-5?'The two balance, and the number stays the same.':net>0?'The bacteria increase.':'The bacteria decrease, and fewer than one per mL is left after '+(gone<1?round(gone*60,0)+' minutes.':round(gone,1)+' hours.'))+' The line between the two outcomes is near '+commas(f.line)+' neutrophils per microliter, whatever the number of bacteria at the start.'
 })

 // Fragments of C3b on a surface. Each brings about new ones, and guards remove a share.
 const surface=[['On a bacterium',1.6,.1],['On your own cell',1.6,2.4]]
 bank('#imCascSet',surface.map(s=>s[0]),i=>{
  sliders('#imCascVars',[['New fragments per fragment each minute',0,3,.1,surface[i][1]],['Share removed by guards (per minute)',0,3,.1,surface[i][2]]],(add,remove)=>{
   const net=add-remove,pts=[];for(let k=0;k<=100;k++){const y=2+net*k/10/Math.LN10;if(y<0)break;pts.push([k/10,Math.min(7,y)])}
   plotChart('#imCasc',[['Fragments',pts,'red']],[0,10,0,8],'Minutes','Fragments on the surface (factors of ten)',[])
   const full=5*Math.LN10/net,end=100*Math.exp(net*10)
   $('#imCascRead').textContent=net>1e-9?(full<=10?'The loop wins. The surface is crowded after '+round(full,1)+' minutes, and the cell is marked and pierced.':'The loop wins slowly. After ten minutes there are about '+commas(end)+' fragments.'):net<-1e-9?'The guards win. After ten minutes '+(end<1?'none of the 100 fragments is left.':'about '+commas(end)+' of the 100 fragments are left.'):'Adding and removing balance exactly. The 100 fragments neither spread nor fade.'
  })
 })

 // Natural killer cells add up signals to kill and signals to spare.
 const targets=[['A healthy cell',1,100],['A virus hides the display',5,10],['Infected, display intact',5,100],['A tumor under great stress',9,40]]
 const weigh=(stress,shown)=>stress*10-shown*.7
 bank('#imNkSet',targets.map(t=>t[0]),i=>{
  sliders('#imNkVars',[['Signs of stress (0 to 10)',0,10,1,targets[i][1]],['MHC class I on display (%)',0,100,5,targets[i][2]]],(stress,shown)=>{
   const d=weigh(stress,shown),w=v=>v*3.6
   $('#imNk').innerHTML=tag(20,30,'Signal to kill','red')+box(180,14,w(stress*10),24,'red','none')+tag(20,80,'Signal to spare','neg')+box(180,64,w(shown*.7),24,'neg','none')+seg(180,8,180,96,'muted',2)+(d>0?svgArrow(180+w(shown*.7),130,180+w(stress*10),130,'red',4):d<0?svgArrow(180+w(stress*10),130,180+w(shown*.7),130,'neg',4):'')+tag(20,136,'Difference')+tag(20,186,d>0?'Result: the target is killed.':'Result: the target is spared.',d>0?'red':'neg')
   $('#imNkRead').textContent=d>0?'The signal to kill is stronger. The natural killer cell releases perforin and granzymes.':'The signal to spare is at least as strong. The natural killer cell moves on.'+(stress>=4&&shown>=80?' The cell is in trouble, but its display is intact. Killer T cells have to find it by the fragments in the window.':'')
  })
 })

 askSeries('imWin',[
  ['A liver cell is making copies of a virus.',0,'The virus proteins are made inside the cell, so their fragments go to class I. Killer T cells can find the cell.'],
  ['A macrophage has swallowed bacteria and is digesting them.',1,'Swallowed material goes to class II, and helper T cells respond.'],
  ['A dendritic cell has swallowed the remains of a virus-infected cell.',2,'Swallowed material goes to class II. Dendritic cells can also place it on class I, so they can alert both kinds of T cell.'],
  ['A mature red blood cell contains a malaria parasite.',3,'It has no nucleus and practically no MHC molecules. T cells cannot see inside.'],
  ['A healthy skin cell is making its usual proteins.',0,'It shows fragments of its own proteins on class I all the time. T cells that would respond strongly to them were removed early.'],
  ['A B cell has bound a toxin with its receptor and taken it in.',1,'It digests the toxin and shows pieces on class II. That is how it asks a helper T cell for confirmation.']
 ],['Class I','Class II','Both','Neither'],'Choose one.')

 const classes=['IgM','IgG','IgA','IgE']
 askSeries('imClass',[
  ['It is the fifth day of a first infection. Which antibody appears first in the blood?',0,'B cells begin with IgM. Its ten arms make up for a grip that has not improved yet.'],
  ['A newborn is protected against measles for some months. Which class did it receive before birth?',1,'Only IgG is carried across the placenta.'],
  ['Bacteria try to attach to the wall of the gut. Which class meets them in the mucus?',2,'IgA is transported into the mucus and keeps microbes away without much inflammation.'],
  ['Mast cells in a person with hay fever are armed. Which class do they hold?',3,'Mast cells grip IgE by its stem. Pollen that links two of them opens the cell.'],
  ['Twenty years after a tetanus vaccination, a blood test still finds antibodies. Which class is it mostly?',1,'Long-lived plasma cells in the marrow keep releasing IgG.']
 ],classes,'Choose one.')

 // Covered share at a concentration c for a grip K, both in nM.
 const covered=(c,K)=>c/(c+K)
 sliders('#imGripVars',[['Free antibody (nM)',1,100,1,10],['K of the early antibody (nM)',10,500,10,100],['The grip improves by a factor of',1,100,1,20]],(c,K,times)=>{
  const xs=Array.from({length:101},(_,i)=>i)
  plotChart('#imGrip',[['Early',xs.map(x=>[x,100*covered(x,K)]),'neg'],['Matured',xs.map(x=>[x,100*covered(x,K/times)]),'red']],[0,100,0,100],'Free antibody (nM)','Targets covered (%)',[[c,100*covered(c,K),'','neg'],[c,100*covered(c,K/times),'','red']])
  $('#imGripRead').textContent='At '+c+' nM the early antibody covers '+round(100*covered(c,K),1)+'% of the targets. The matured one, with K = '+round(K/times,1)+' nM, covers '+round(100*covered(c,K/times),1)+'%. To cover half, you need as much antibody as K, which is '+round(K,0)+' nM before and '+round(K/times,1)+' nM after.'
 })

 sliders('#imPassVars',[['Level at the start (needed level = 1)',1,64,1,16],['Half-life (days)',5,60,1,21]],(start,half)=>{
  const days=half*Math.log2(start),pts=Array.from({length:184},(_,i)=>[i*2,start*.5**(i*2/half)])
  plotChart('#imPass',[['Borrowed antibody',pts,'red'],['Needed',[[0,1],[366,1]],'neg']],[0,366,0,Math.max(4,start)],'Days','Antibody level',[])
  $('#imPassRead').textContent=start===1?'The start is just at the needed level, so protection ends at once.':'The level stays above the line for '+round(days,0)+' days, about '+round(days/30.4,1)+' months. That is '+round(Math.log2(start),1)+' half-lives. Twice the start would add '+half+' days.'
 })
})();
