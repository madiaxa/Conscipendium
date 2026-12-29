'use strict';
;(function(){
 const say=(id,s)=>{$('#'+id).textContent=s}
 const disk=(x,y,r,f='soft',s='ink',w=2)=>'<circle cx="'+(+x).toFixed(1)+'" cy="'+(+y).toFixed(1)+'" r="'+Math.max(0,+r).toFixed(1)+'" fill="'+(f==='none'?f:'var(--'+f+')')+'" stroke="'+(s==='none'?s:'var(--'+s+')')+'" stroke-width="'+w+'"/>'
 const box=(x,y,w,h,f='soft',s='ink',k=2,r=6)=>'<rect x="'+(+x).toFixed(1)+'" y="'+(+y).toFixed(1)+'" width="'+Math.max(0,+w).toFixed(1)+'" height="'+Math.max(0,+h).toFixed(1)+'" rx="'+r+'" fill="var(--'+f+')" stroke="'+(s==='none'?s:'var(--'+s+')')+'" stroke-width="'+k+'"/>'
 const oval=(x,y,a,b,f='soft',s='ink',w=2,turn=0)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+(f==='none'?f:'var(--'+f+')')+'" stroke="var(--'+s+')" stroke-width="'+w+'"'+(turn?' transform="rotate('+turn+' '+x+' '+y+')"':'')+'/>'
 const path=(d,s='ink',w=3,f='none',dash='')=>'<path d="'+d+'" fill="'+(f==='none'?f:'var(--'+f+')')+'" stroke="var(--'+s+')" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'
 // Words for a time in seconds.
 function span(t){
  const steps=[[1e-3,'microseconds',1e-6],[1,'milliseconds',1e-3],[120,'seconds',1],[7200,'minutes',60],[172800,'hours',3600],[63e6,'days',86400],[Infinity,'years',31557600]]
  const [,unit,size]=steps.find(s=>t<s[0]),n=t/size
  return (n>=100?commas(+n.toPrecision(2)):n>=10?round(n,0):round(n,1))+' '+unit
 }

 // Size of a cell
 const cross=(d,D)=>d*d/(6*D)
 sliders('#ceSizeVars',[['Diameter of the cell (μm)',1,200,1,20],['Diffusion coefficient (μm² per second)',1,100,1,10]],(d,D)=>{
  const r=8+72*Math.sqrt(d/200),share=1/d
  $('#ceSize').innerHTML=disk(120,125,r,'tint','red',3)+svgTag(120,240,d+' μm','ink','middle')+svgTag(250,60,'Surface for each unit of volume')+box(250,75,340,26,'soft','line',1)+box(250,75,340*share,26,'red','none',0)+svgTag(250,125,share===1?'the same as a bacterium':'1/'+d+' of a bacterium','muted')+svgTag(250,175,'A protein crosses in')+svgTag(250,203,span(cross(d,D)),'red')
  say('ceSizeRead','Surface over volume is 6/d = '+round(6/d,2)+' per μm. A molecule with D = '+D+' μm² per second needs about '+span(cross(d,D))+' to cross.'+(d>=100?' At this size waiting for diffusion becomes a serious problem.':''))
 })

 askSeries('ceFam',[
  ['A gland cell needs something that speeds up one exact reaction.',0,'Speeding up a chosen reaction takes a pocket of a precise shape. Proteins with 20 kinds of side group can form almost any pocket.'],
  ['The cell must hand the plan for its parts to its daughters.',1,'Nucleic acids can be copied, because each strand determines its partner.'],
  ['A thin film should keep ions apart and close by itself if it is torn.',3,'Lipids have oily tails and heads that mix with water, so they form sheets without help.'],
  ['A plant needs stiff walls and a store of quick energy for the night.',2,'Cellulose and starch are both chains of glucose. Only the link between the units differs.'],
  ['A muscle must shorten and pull.',0,'Actin and myosin are proteins. Movement means that a molecule changes its shape, and proteins do that well.'],
  ['A camel stores as much energy as possible in little weight.',3,'Fat holds more than twice the energy of sugar for each gram and carries no water with it.']
 ],['Proteins','Nucleic acids','Carbohydrates','Lipids'],'Choose one.')

 // Permeability of a bare bilayer, as rounded powers of ten in centimeters per second.
 const movers=[['Oxygen',1,'It is small and has no charge, so the oily film does not hold it back.'],['Water',-3,'It is polar but tiny. It gets through slowly. Cells that need more speed add aquaporins.'],['Urea',-6,'It is polar and somewhat larger, and it loses many contacts with water in the film.'],['Glucose',-7,'Its five OH groups all hold on to water. It needs a carrier.'],['Chloride ion',-10,'Water holds the charge tightly. Tearing it loose costs far too much energy.'],['Sodium ion',-12,'It is smaller than glucose and passes 100,000 times less easily. Charge matters more than size.']]
 bank('#ceCrossPick',movers.map(m=>m[0]),i=>{
  const X=p=>150+(p+13)*30
  $('#ceCross').innerHTML=movers.map((m,k)=>svgTag(138,30+k*32,m[0],k===i?'red':'ink','end')+box(150,15+k*32,X(m[1])-150,20,k===i?'red':'soft',k===i?'red':'muted',1.5,3)).join('')+svgTag(150,222,'harder to cross','muted')+svgTag(600,222,'easier, each step 1,000 times','muted','end')+[-12,-9,-6,-3,0].map(p=>svgSeg(X(p),8,X(p),200,'line',1)).join('')
  const m=movers[i],gap=1-m[1]
  say('ceCrossRead',m[0]+': about '+(m[1]>0?'10':m[1]===0?'1':'10⁻'+[...String(-m[1])].map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join(''))+' cm per second. '+m[2]+(gap?' That is 10 to the power '+gap+' times harder than for oxygen.':''))
 })

 // Water balance of a red blood cell. Two fifths of the volume do not take part.
 const swell=out=>.4+.6*290/out
 sliders('#ceOsmVars',[['Particles outside that cannot enter (mOsm/L)',80,900,10,290]],out=>{
  const v=swell(out),burst=v>1.6,w=92*Math.sqrt(Math.min(v,1.7)),h=26*v
  $('#ceOsm').innerHTML=(burst?path('M210 105q30-55 70-20M300 60q50-20 70 35M385 125q10 45-50 45M290 175q-65 5-75-45','red',4)+Array.from({length:14},(_,i)=>disk(180+i*20,60+(i*47)%110,3,'red','none')).join(''):oval(300,115,w,h,'tint','red',4)+(v<.85?path('M230 115l18-12 16 14 18-14 18 14 18-14 16 14 18-12','red',2.5):''))+(out<285?svgArrow(130,115,190,115,'neg')+svgArrow(490,115,430,115,'neg')+svgTag(20,120,'water in','neg'):out>295?svgArrow(190,115,130,115,'neg')+svgArrow(430,115,490,115,'neg')+svgTag(12,120,'water out','neg'):'')+svgTag(300,222,'Volume '+Math.round(100*v)+'% of normal','ink','middle')
  say('ceOsmRead',burst?'Water rushes in, the cell reaches its limit and bursts. The solution is far too thin.':out<285?'The solution is thinner than the cell. Water enters, and the cell swells to '+Math.round(100*v)+'% of its volume.':out>295?'The solution is stronger than the cell. Water leaves, and '+Math.round(100*v)+'% of the volume remains.':'Both sides hold the same number of particles. As many water molecules enter as leave.')
 })

 const nernst=(out,inside,z=1)=>61.5/z*Math.log10(out/inside)
 const ionSets=[['Potassium',5,140],['Sodium',145,12],['Equal on both sides',50,50]]
 bank('#ceNernstSet',ionSets.map(s=>s[0]),i=>sliders('#ceNernstVars',[['Outside (mM)',1,200,1,ionSets[i][1]],['Inside (mM)',1,200,1,ionSets[i][2]]],(o,n)=>{
  const v=nernst(o,n)
  say('ceNernstRead','If only this ion can pass, the inside settles at '+(v>0?'+':'')+round(v,0)+' mV compared with the outside. '+(Math.abs(v)<.5?'There is no difference to push the ions, so no voltage builds up.':(v<0?'Positive ions leave until the negative inside holds them back.':'Positive ions enter until the positive inside keeps further ones out.'))+' Over a membrane of 4 nm that is '+round(Math.abs(v)/4,1)+' million volts per meter.')
 }))

 // Free energy of ATP in kJ per mole. Concentrations in millimoles per liter.
 const worth=(atp,adp,p)=>-30.5+2.577*Math.log(adp*p/atp/1000)
 sliders('#ceAtpVars',[['ATP (mM)',.1,10,.1,5],['ADP (mM)',.05,10,.05,.5],['Phosphate (mM)',1,30,1,5]],(a,d,p)=>{
  const g=worth(a,d,p)
  say('ceAtpRead','ΔG = '+round(g,1)+' kJ per mole. There is '+(a>=d?round(a/d,1)+' times as much ATP as ADP. ':'more ADP than ATP. ')+(g<=-48?'A healthy cell is in this range.':g<=-42?'The cell can still work, but with little reserve.':'Many pumps and reactions that depend on ATP now fail.'))
 })

 // Enzyme rates
 const rate=(S,V,K,mode,I)=>mode===1?V*S/(K*(1+I)+S):mode===2?V/(1+I)*S/(K+S):V*S/(K+S)
 bank('#ceEnzSet',['No inhibitor','Competitive','Noncompetitive'],mode=>sliders('#ceEnzVars',[['Substrate S (mM)',0,20,.5,4],['Highest rate (per second)',20,100,5,90],['Km (mM)',.5,8,.5,2],...(mode?[['Inhibitor, in units of its own half dose',0,5,.5,2]]:[])],(S,V,K,I=0)=>{
  const curve=(m,i)=>Array.from({length:101},(_,k)=>[k/5,rate(k/5,V,K,m,i)]),v=rate(S,V,K,mode,I)
  plotChart('#ceEnz',mode?[['with inhibitor',curve(mode,I),'red'],['without',curve(0,0),'neg']]:[['rate',curve(0,0),'red']],[0,20,0,100],'Substrate (mM)','Rate (per second)',[[S,v,'',"ink"]])
  say('ceEnzRead','At S = '+S+' mM the enzyme makes '+round(v,1)+' molecules per second, '+round(100*v/V,0)+'% of its limit without inhibitor. '+(mode===1?'More substrate can crowd the inhibitor out. The curve still climbs toward '+V+'.':mode===2?'The top itself has fallen to '+round(V/(1+I),1)+'. More substrate cannot make up for it.':S<K?'Most pockets are empty, so more substrate helps a lot.':'More than half of the pockets are busy.'))
 }))

 // One glucose. NADH 2.5 ATP, FADH2 1.5. The two NADH of glycolysis lose one unit each on the slower way in.
 function books(air,leak,slow){
  const k=air?1-leak/100:0
  return [['Glycolysis',2,(slow?1.5:2.5)*2*k],['Pyruvate oxidation',0,5*k],['Citric acid cycle',air?2:0,(6*2.5+2*1.5)*k]]
 }
 bank('#ceBookSet',['With oxygen','Without oxygen'],i=>sliders('#ceBookVars',i?[]:[['Protons that leak back (%)',0,100,5,0],['Slow way in for the first two NADH (0 no, 1 yes)',0,1,1,1]],(leak=0,slow=0)=>{
  const b=books(!i,leak,slow),sum=b.reduce((n,r)=>n+r[1]+r[2],0)
  $('#ceBookTable').innerHTML='<table><thead><tr><th>Step</th><th>ATP directly</th><th>ATP from the turbine</th></tr></thead><tbody>'+b.map(r=>'<tr><td>'+r[0]+'</td><td>'+(i&&r[0]!=='Glycolysis'?'stopped':r[1])+'</td><td>'+(i?'none':round(r[2],1))+'</td></tr>').join('')+'</tbody></table>'
  say('ceBookRead','Total: '+round(sum,1)+' ATP for one glucose. At 50 kJ each, '+round(100*sum*50/2870,0)+'% of the 2,870 kJ is captured. '+(i?'Fermentation empties the NADH, so glycolysis can go on, but most of the energy stays in the lactate or alcohol.':leak===100?'All protons go around the turbine. The chain runs, and only heat comes out.':leak>0?'The rest is heat, and there is more of it because of the leak.':'The rest is heat.'))
 }))

 // Net uptake of a leaf: smooth approach to a ceiling, minus respiration.
 const uptake=(L,top,R)=>top*(1-Math.exp(-.05*L/top))-R
 sliders('#ceLeafVars',[['Light (μmol photons per m² and second)',0,2000,20,400],['Ceiling from CO₂ and rubisco',5,40,1,22],['Respiration',.5,5,.5,1.5]],(L,top,R)=>{
  const net=uptake(L,top,R),point=-top*Math.log(1-R/top)/.05
  plotChart('#ceLeaf',[['net uptake',Array.from({length:101},(_,k)=>[k*20,uptake(k*20,top,R)]),'red'],['',[[0,0],[2000,0]],'muted']],[0,2000,-10,40],'Light','CO₂ (μmol per m² and second)',[[L,net,'','ink'],[point,0,'balance','neg']])
  say('ceLeafRead','Net uptake is '+round(net,1)+' μmol of CO₂ per square meter and second. The compensation point is at '+round(point,0)+' units of light. '+(net<-.05?'The leaf uses more sugar than it makes.':net<.7*top?'More light would still help a good deal.':'The leaf is close to its ceiling. More light adds little.'))
 })

 // Copying errors
 const checks=[['No checks',0,0],['Proofreading',1,0],['Proofreading and mismatch repair',1,1]]
 bank('#ceCopySet',checks.map(c=>c[0]),i=>sliders('#ceCopyVars',[['Base pairs (millions)',1,6200,1,6200],['Errors in the first choice, one in',10000,1000000,10000,100000]],(mb,one)=>{
  const e=mb*1e6/one/(checks[i][1]?100:1)/(checks[i][2]?1000:1)
  say('ceCopyRead',(e>=10?commas(+e.toPrecision(2)):e>=.095?round(e,1):round(e,4))+' errors on average in one round of copying. '+(e<1?'Most copies are perfect.':e<100?'A few new mutations come with every division.':'After a few divisions hardly any gene would be intact.'))
 }))

 // The genetic code in the order T, C, A, G
 const table='FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG',names={F:'Phe',L:'Leu',S:'Ser',Y:'Tyr',C:'Cys',W:'Trp',P:'Pro',H:'His',Q:'Gln',R:'Arg',I:'Ile',M:'Met',T:'Thr',N:'Asn',K:'Lys',V:'Val',A:'Ala',D:'Asp',E:'Glu',G:'Gly'}
 const amino=c=>table['TCAG'.indexOf(c[0])*16+'TCAG'.indexOf(c[1])*4+'TCAG'.indexOf(c[2])]
 function read(dna){
  const at=dna.indexOf('ATG');if(at<0)return null
  const out=[];let stop=false
  for(let i=at;i+3<=dna.length;i+=3){const a=amino(dna.slice(i,i+3));if(a==='*'){stop=true;break}out.push(a)}
  return {out,stop,rna:dna.slice(at).replaceAll('T','U').match(/.{1,3}/g).join(' ')}
 }
 const first='ATGGCTTGGAAAGGCTTCTAA'
 const changes=[['Original',first,''],['Replace GCT by GCC',first.replace('GCT','GCC'),'Silent. Both codons mean alanine.'],['Replace AAA by GAA',first.replace('AAA','GAA'),'Missense. One amino acid is swapped, here a positive one for a negative one.'],['Replace TGG by TGA',first.replace('TGG','TGA'),'Nonsense. A stop appears after two amino acids.'],['Lose the 4th letter',first.slice(0,3)+first.slice(4),'Frameshift. Everything after the loss is read differently, and the stop is no longer in step.'],['Lose letters 4 to 6',first.slice(0,3)+first.slice(6),'One amino acid is missing, and the rest is intact.']]
 let note=''
 function gene(){
  const dna=String($('#ceGeneIn').value).toUpperCase().replace(/U/g,'T').replace(/\s/g,'')
  if(/[^ACGT]/.test(dna)){say('ceGeneRead','Use only the letters A, C, G and T.');return}
  const r=read(dna)
  if(!r){say('ceGeneRead','There is no ATG, so the ribosome does not find a start.');return}
  say('ceGeneRead','Message: '+r.rna+'. Protein: '+r.out.map(a=>names[a]).join('–')+(r.stop?', then stop. ':'. No stop codon was reached. The ribosome runs to the end of the message and has to be rescued. ')+note)
 }
 bank('#ceGeneSet',changes.map(c=>c[0]),i=>{$('#ceGeneIn').value=changes[i][1];note=changes[i][2];gene()})
 $('#ceGeneIn').oninput=()=>{note='';gene()}

 // A chain on a square grid. Turns are −1 left, 0 straight, 1 right, at beads 2 to 9.
 const oily=[1,0,1,0,0,1,0,1,0,1]
 function place(turns){
  let x=0,y=0,d=0;const p=[[0,0]],D=[[1,0],[0,1],[-1,0],[0,-1]]
  for(let i=0;i<9;i++){if(i)d=(d+turns[i-1]+4)%4;x+=D[d][0];y+=D[d][1];p.push([x,y])}
  return p
 }
 function score(p){
  const key=p.map(q=>q.join()),clash=new Set(key).size<10;let n=0
  if(!clash)for(let i=0;i<10;i++)for(let j=i+2;j<10;j++)if(oily[i]&&oily[j]&&Math.abs(p[i][0]-p[j][0])+Math.abs(p[i][1]-p[j][1])===1)n++
  return clash?-1:n
 }
 let bends=Array(8).fill(0),bead=1,best=null
 function bestFold(){
  if(best)return best
  best={n:-1}
  for(let k=0;k<6561;k++){let m=k;const t=Array.from({length:8},()=>{const r=m%3;m=(m-r)/3;return r-1}),n=score(place(t));if(n>best.n)best={n,t}}
  return best
 }
 function fold(){
  const p=place(bends),xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),n=score(p),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2,k=Math.min(56,240/(Math.max(...ys)-Math.min(...ys)+.8)),at=q=>[310+k*(q[0]-cx),150+k*(q[1]-cy)]
  let g=''
  for(let i=0;i<9;i++)g+=svgSeg(...at(p[i]),...at(p[i+1]),'muted',5)
  if(n>=0)for(let i=0;i<10;i++)for(let j=i+2;j<10;j++)if(oily[i]&&oily[j]&&Math.abs(p[i][0]-p[j][0])+Math.abs(p[i][1]-p[j][1])===1)g+=svgSeg(...at(p[i]),...at(p[j]),'red',3,'4 5')
  p.forEach((q,i)=>{const [x,y]=at(q);g+=disk(x,y,k*.3,oily[i]?'ink':'paper',i===bead?'red':'ink',i===bead?5:2)+'<text x="'+x.toFixed(1)+'" y="'+(y+5).toFixed(1)+'" text-anchor="middle" font-size="15" fill="var(--'+(oily[i]?'paper':'ink')+')">'+(i+1)+'</text>'})
  $('#ceFold').innerHTML=g
  say('ceFoldRead',n<0?'Two beads are in the same place. A real chain cannot do that.':n+(n===1?' contact':' contacts')+' between dark beads. '+(n===bestFold().n?'No fold of this chain has more.':'More are possible.'))
 }
 bank('#ceFoldAt',[2,3,4,5,6,7,8,9].map(String),i=>{bead=i+1;fold()})
 const bend=s=>()=>{bends[bead-1]=Math.max(-1,Math.min(1,bends[bead-1]+s));fold()}
 $('#ceFoldL').onclick=bend(-1);$('#ceFoldR').onclick=bend(1)
 $('#ceFoldClear').onclick=()=>{bends.fill(0);fold()}
 $('#ceFoldBest').onclick=()=>{bends=bestFold().t.slice();fold()}

 // Lactose operon
 function lac(){
  const L=$('#ceLacL').checked,G=$('#ceLacG').checked,broken=$('#ceLacR').checked,blocked=!broken&&!L,helped=!G
  $('#ceLac').innerHTML=svgSeg(20,130,600,130,'ink',5)+box(60,116,90,28,'soft','muted')+svgTag(105,170,'activator site','muted','middle')+box(160,116,90,28,'tint','red')+svgTag(210,190,'promoter','red','middle')+box(258,116,72,28,'soft','muted')+svgTag(300,170,'operator','muted','middle')+[0,1,2].map(i=>box(350+i*80,110,70,40,'neg','none',0)).join('')+svgTag(470,180,'three genes','neg','middle')+(helped?oval(105,95,36,20,'soft','ink')+svgTag(105,62,'activator','ink','middle'):'')+(blocked?box(262,72,64,44,'red','none',0)+svgTag(294,58,'repressor','red','middle'):'')+(!blocked?svgArrow(345,85,helped?590:420,85,'red',helped?6:3):'')
  say('ceLacRead',blocked?'Off. The repressor sits on the operator, and the polymerase cannot pass.':helped?'Fully on. Nothing blocks the way, and the activator helps the polymerase to bind.'+(L?'':' There is no lactose, so this is a waste.'):'Barely on. Nothing blocks the way, but without the activator the polymerase rarely binds. Glucose is used first.')
 }
 for(const k of ['L','G','R'])$('#ceLac'+k).onchange=lac
 lac()

 // Animal cell. Each part has a name, a drawing that takes a flag for being chosen, and a description.
 const pick=(on,c='muted')=>on?'red':c
 const rooms=[
  ['Nucleus',on=>disk(290,190,72,on?'tint':'soft',pick(on,'ink'),on?5:3)+disk(305,180,20,on?'red':'muted','none'),'It holds the DNA. Two membranes surround it, with pores that let messages out and selected proteins in. The dark spot, the nucleolus, builds ribosomes.'],
  ['Rough ER',on=>[0,1,2].map(i=>path('M'+(214-i*22)+' 120q-46 70 0 145',pick(on),on?6:4)).join('')+Array.from({length:12},(_,i)=>disk(186-(i%2)*44,130+i*10,3,'ink','none')).join(''),'Folded membrane covered with ribosomes. Proteins for export, for membranes and for lysosomes are made and folded here.'],
  ['Smooth ER',on=>path('M290 285q-40 25 0 38t50 0 48 4',pick(on),on?7:5)+path('M280 300q50 40 110 12',pick(on),on?6:4),'Membrane without ribosomes. It makes lipids, stores calcium and, in the liver, changes poisons so that they can be removed.'],
  ['Golgi apparatus',on=>[0,1,2,3].map(i=>path('M'+(400+i*15)+' '+(140+i*6)+'q42 45 0 90',pick(on),on?7:5)).join(''),'A stack of flat bags. It trims sugar tags, sorts proteins and sends them on in vesicles.'],
  ['Mitochondria',on=>[[150,80,-20],[430,300,15],[490,110,40]].map(([x,y,t])=>'<g transform="rotate('+t+' '+x+' '+y+')">'+oval(x,y,42,21,on?'tint':'paper',pick(on,'ink'),on?5:2.5)+path('M'+(x-30)+' '+y+'l8-11 8 20 8-20 8 20 8-20 8 20 8-11',pick(on),2)+'</g>').join(''),'They finish the breakdown of food and make most of the ATP. The inner membrane is folded, which gives room for more pumps and turbines.'],
  ['Lysosomes',on=>[[215,320],[520,205]].map(([x,y])=>disk(x,y,17,on?'red':'neg','ink',2)).join(''),'Bags of acid and enzymes that take apart what was swallowed and what has worn out.'],
  ['Vesicles',on=>[[492,165],[515,250],[480,262],[380,95]].map(([x,y])=>disk(x,y,8,'paper',pick(on,'ink'),on?5:2)).join(''),'Small bubbles of membrane that carry goods between the organelles and to the surface.'],
  ['Cytoskeleton',on=>path('M110 220L360 40M340 345L550 150M120 270L250 350M400 45L560 250',pick(on,'line'),on?5:3),'Threads that give the cell its shape and serve as tracks for motor proteins.'],
  ['Cell membrane',on=>oval(330,190,262,172,'none',pick(on,'ink'),on?8:4),'The boundary. A lipid bilayer with channels, pumps and receptors.']
 ]
 bank('#ceMapPick',rooms.map(r=>r[0]),i=>{$('#ceMap').innerHTML=[7,8,0,1,2,3,4,5,6].map(k=>rooms[k][1](k===i)).join('');say('ceMapRead',rooms[i][0]+'. '+rooms[i][2])})

 askSeries('ceRoute',[
  ['Insulin, a hormone. It begins with a signal sequence and has no other address.',0,'The signal leads it into the ER. Without further instructions the normal path goes through the Golgi and out.'],
  ['An enzyme of glycolysis. It has no signal sequence.',1,'Without an address the protein stays where it was made. Glycolysis happens there.'],
  ['An enzyme that digests fats. It enters the ER, and the Golgi gives it a special sugar tag.',2,'The tag, mannose 6-phosphate, is recognized in the Golgi and leads the enzyme to the lysosomes.'],
  ['A sodium channel. It has a signal sequence and several long oily stretches.',3,'The oily stretches stay in the membrane of the ER. When the vesicle merges with the surface, the channel is in place.'],
  ['A transcription factor. It has no signal for the ER, but a short stretch of positively charged amino acids.',4,'It is finished in the cytosol. The charged stretch is a pass for the pores of the nucleus.'],
  ['Collagen, the main fiber between cells. It begins with a signal sequence.',0,'It has to leave the cell to do its work, so it takes the export route.']
 ],['Out of the cell','Stays in the cytosol','Lysosome','Cell membrane','Nucleus'],'Choose where it ends up.')

 // Drift against a walk
 sliders('#ceMotorVars',[['Distance, as a power of ten in μm',-1,6,.1,1],['Speed of the motor (μm per second)',.2,5,.1,1],['Diffusion coefficient of the vesicle',.1,5,.1,.5]],(p,v,D)=>{
  const x=10**p,drift=x*x/(6*D),walk=x/v
  plotChart('#ceMotor',[['diffusion',Array.from({length:71},(_,k)=>[k/10-1,Math.log10(10**(2*(k/10-1))/(6*D))]),'neg'],['motor',Array.from({length:71},(_,k)=>[k/10-1,k/10-1-Math.log10(v)]),'red']],[-1,6,-4,12],'Distance (powers of ten in μm)','Time (powers of ten in seconds)',[[p,Math.log10(drift),'','neg'],[p,Math.log10(walk),'','red']])
  say('ceMotorRead','For '+(x>=1000?(x>=1e5?round(x/1e6,2)+' m':round(x/1000,1)+' mm'):round(x,1)+' μm')+' diffusion needs about '+span(drift)+' and the motor '+span(walk)+'. They are equal at '+round(6*D/v,1)+' μm.')
 })

 // Relay
 const stages=['adrenaline','G proteins','cyclic AMP','kinases','last enzyme','glucose']
 sliders('#ceSigVars',[['G proteins for each receptor',1,100,1,10],['Cyclic AMP for each G protein',1,1000,1,100],['Kinases for each cyclic AMP',.1,1,.05,.25],['Last enzymes for each kinase',1,100,1,10],['Glucose for each enzyme',1,10000,1,1000]],(...f)=>{
  const n=[1];f.forEach(k=>n.push(n.at(-1)*k))
  $('#ceSig').innerHTML=n.map((v,i)=>{const h=Math.max(3,17*Math.log10(Math.max(1,v)));return box(24+i*100,180-h,72,h,i===5?'red':'neg','none',0,3)+svgTag(60+i*100,204+(i%2)*20,stages[i],'ink','middle')+svgTag(60+i*100,170-h,v>=1e6?round(v/1e6,v<1e7?1:0)+' M':commas(v),'muted','middle')}).join('')
  say('ceSigRead','One molecule of adrenaline leads to about '+(n[5]>=1e6?round(n[5]/1e6,1)+' million':commas(n[5]))+' molecules of glucose. If one middle step works half as well, the result falls by half, so each step is a place for control.')
 })

 // Mitosis of a cell with two pairs. Red comes from one parent and blue from the other.
 const chrom=(x,y,c,big,two=true,turn=0)=>{const h=big?26:17;return '<g transform="translate('+x+' '+y+') rotate('+turn+')">'+(two?path('M-7 '+-h+'Q0 0 -7 '+h+'M7 '+-h+'Q0 0 7 '+h,c,6)+disk(0,0,4,'ink','none'):path('M-5 '+-h+'Q3 0 -5 '+h,c,6))+'</g>'}
 const bent=(x,y,c,big,side)=>{const h=big?22:15;return path('M'+(x+side*14)+' '+(y-h)+'Q'+(x-side*8)+' '+y+' '+(x+side*14)+' '+(y+h),c,6)}
 const four=[['red',1],['neg',1],['red',0],['neg',0]]
 const shell=(extra='')=>oval(310,130,200,112,'paper','ink',3)+extra,threads=(ys,xs)=>ys.map((y,i)=>path('M125 130L'+(xs-6)+' '+y+'M495 130L'+(xs+6)+' '+y,'muted',1.5)).join('')
 const poles=disk(125,130,6,'ink','none')+disk(495,130,6,'ink','none')
 const acts=[
  ['Interphase',()=>shell(disk(310,130,72,'soft','ink',2)+path('M265 115q30-40 50 0t45-10M262 140q40 45 60 0t40 14','red',2.5)+path('M275 100q40 30 70 0M280 160q30-30 75 5','neg',2.5)),'The DNA is loose and has been copied. No chromosomes are visible.'],
  ['Prophase',()=>shell('<g>'+oval(310,130,84,78,'none','muted',2)+four.map(([c,b],i)=>chrom(270+(i%2)*78,100+Math.floor(i/2)*62,c,b,true,[-30,20,45,-15][i])).join('')+'</g>'),'Chromosomes condense. Each has two sisters. The envelope of the nucleus begins to break up, and threads grow from two poles.'],
  ['Metaphase',()=>shell(poles+threads([52,108,158,200],310)+four.map(([c,b],i)=>chrom(310,[52,108,158,200][i],c,b)).join('')),'All chromosomes stand in the middle, attached to both poles. The checkpoint waits for the last one.'],
  ['Anaphase',()=>shell(poles+four.map(([c,b],i)=>{const y=[62,112,156,196][i];return path('M125 130L212 '+y+'M495 130L408 '+y,'muted',1.5)+bent(212,y,c,b,1)+bent(408,y,c,b,-1)}).join('')),'The sisters separate at the same moment and are drawn to opposite poles. Each side receives one of every chromosome.'],
  ['Telophase and division',()=>path('M310 45C250 5 110 20 110 130S250 255 310 215C370 255 510 240 510 130S370 5 310 45Z','ink',3,'paper')+[200,420].map(x=>oval(x,130,62,62,'soft','muted',2)+four.map(([c,b],i)=>chrom(x-20+(i%2)*40,108+Math.floor(i/2)*46,c,b,false)).join('')).join(''),'New envelopes form around both sets. The belt of actin tightens, and two cells with the same four chromosomes result.']
 ]
 bank('#ceMitPick',acts.map(a=>a[0]),i=>{$('#ceMit').innerHTML=acts[i][1]();say('ceMitRead',acts[i][0]+'. '+acts[i][2])})

 let pairs=23
 function egg(){
  const from=Array.from({length:pairs},()=>Math.random()<.5),w=570/23
  $('#ceMei').innerHTML=from.map((a,i)=>{const h=95-i*2.4,cut=Math.random(),x=30+i*w;return box(x,130-h,15,h*cut,a?'red':'neg','none',0,3)+box(x,130-h+h*cut,15,h*(1-cut),a?'neg':'red','none',0,3)}).join('')+svgTag(30,160,'red: from the grandmother, blue: from the grandfather','muted')
  const n=2**pairs
  say('ceMeiRead','With '+pairs+(pairs===1?' pair':' pairs')+', the coin tosses alone allow '+commas(n)+' different eggs. One crossover is drawn on each chromosome here, and it adds many more.')
 }
 sliders('#ceMeiVars',[['Pairs of chromosomes',1,23,1,23]],n=>{pairs=n;egg()})
 $('#ceMeiAgain').onclick=egg

 // Waiting for k changes, each with a constant chance per year. Curves are scaled to the value at age 80.
 sliders('#ceHitVars',[['Changes needed',1,8,1,5],['Age (years)',10,80,1,40]],(k,age)=>{
  plotChart('#ceHit',[[k+(k===1?' change':' changes'),Array.from({length:81},(_,t)=>[t,100*(t/80)**k]),'red'],['1 change',Array.from({length:81},(_,t)=>[t,100*t/80]),'neg']],[0,80,0,100],'Age (years)','Risk so far, compared with age 80 (%)',[[age,100*(age/80)**k,'','ink']])
  say('ceHitRead','At '+age+' the risk so far is '+round(100*(age/80)**k,(age/80)**k<.01?2:1)+'% of the risk at 80. Doubling the age multiplies it by '+commas(2**k)+'.')
 })

 // Morphogen
 sliders('#ceFlagVars',[['Strength at the source (%)',20,200,5,100],['Distance over which it falls to 37% (cells)',2,30,1,9],['Upper threshold (%)',20,90,5,50],['Lower threshold (%)',5,45,5,15]],(s,len,hi,lo)=>{
  if(lo>=hi)lo=hi-5
  const c=Array.from({length:30},(_,i)=>s*Math.exp(-i/len)),kind=v=>v>=hi?0:v>=lo?1:2,n=[0,0,0];c.forEach(v=>n[kind(v)]++)
  const Y=v=>170-140*Math.min(v,200)/200
  $('#ceFlag').innerHTML=svgSeg(30,Y(hi),600,Y(hi),'muted',1.5,'6 5')+svgSeg(30,Y(lo),600,Y(lo),'muted',1.5,'6 5')+path('M'+c.map((v,i)=>(39.5+i*19)+' '+Y(v).toFixed(1)).join('L'),'ink',3)+c.map((v,i)=>box(30+i*19,185,19,40,['red','paper','neg'][kind(v)],'ink',1,0)).join('')+svgTag(30,245,'source','muted')
  say('ceFlagRead',n[0]+' cells become red, '+n[1]+' white and '+n[2]+' blue. The same signal has given three answers, because each cell compares it with two thresholds.')
 })

 // Error threshold: share of the best sequence when it copies s times as fast
 const master=(s,q,L)=>Math.max(0,(s*q**L-1)/(s-1))
 sliders('#ceEigVars',[['Errors for each 1,000 letters',.5,50,.5,10],['The best copies itself faster by a factor of',1.5,20,.5,3],['Length (letters)',5,1000,5,60]],(e,s,L)=>{
  const q=1-e/1000,limit=Math.log(s)/-Math.log(q),m=master(s,q,L)
  plotChart('#ceEig',[['best sequence',Array.from({length:201},(_,k)=>[k*5,100*master(s,q,k*5)]),'red']],[0,1000,0,100],'Length (letters)','Share of the population (%)',[[L,100*m,'','ink']])
  say('ceEigRead','A perfect copy has a chance of '+round(100*q**L,1)+'%. '+(m>0?'The best sequence holds '+round(100*m,1)+'% of the population.':'The best sequence is lost among its faulty copies.')+' The limit is near '+commas(limit)+' letters.')
 })

 practice('#cePractice',[
  ['A cell is a ball with a diameter of 12 μm. What is its surface divided by its volume?','per μm',.5,.005,'Use 6/d.','6/12 = 0.5 per μm.'],
  ['With D = 10 μm² per second, how long does a protein need to cross 30 μm?','seconds',15,.2,'Square the distance and divide by 6D.','900/60 = 15 seconds.'],
  ['Solution A has pH 4, solution B pH 7. How many times more protons does A hold per liter?','times',1000,1,'Each step is a factor of ten.','Three steps make 10 × 10 × 10 = 1,000.'],
  ['An ion with charge +1 has 100 mM outside and 10 mM inside. What is its Nernst potential?','mV',61.5,.6,'The ratio is 10, and its logarithm is 1.','61.5 × 1 = +61.5 mV.'],
  ['A reaction needs +35 kJ per mole. How many ATP at −50 kJ must be coupled to it, at least?','ATP',1,.01,'Compare the sizes.','+35 − 50 = −15, so one is enough.'],
  ['An enzyme has a top rate of 120 per second and Km = 3 mM. What is its rate at S = 9 mM?','per second',90,.5,'Use V × S/(Km + S).','120 × 9/12 = 90.'],
  ['A DNA molecule is 30% G. How much of it is A?','percent',20,.1,'G and C are equal. A and T share the rest.','G and C make 60%. The other 40% is split evenly.'],
  ['A protein has 250 amino acids. How many bases of its message code for them, without the stop codon?','bases',750,.5,'Each needs one codon.','250 × 3 = 750.'],
  ['A motor walks 1 μm per second along a nerve fiber of 0.6 m. How many days does it take?','days',6.94,.1,'0.6 m is 600,000 μm. A day has 86,400 s.','600,000/86,400 is about 6.9 days.'],
  ['An animal has 8 pairs of chromosomes. How many different eggs can independent assortment give?','eggs',256,.5,'Two choices for each pair.','2⁸ = 256.']
 ])
})();
