'use strict';
;(function(){
 const line=(x,y,u,v,c='muted',w=2,dash='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="var(--'+c+')" stroke-width="'+w+'" stroke-linecap="round"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'
 const text=(x,y,s,c='ink',a='start')=>'<text x="'+x+'" y="'+y+'" font-size="17" fill="var(--'+c+')" text-anchor="'+a+'">'+s+'</text>'
 const dot=(x,y,r=7,c='red')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="var(--'+c+')"/>'

 // Genotype counts against the random-mating prediction.
 const samples=[['Pinacate mice',[11,6,12]],['One mixed bag',[36,48,16]],['Two separate groups',[45,10,45]],['No mixed pairs',[30,0,70]]]
 function counts(a,b,c){
  const n=a+b+c
  if(!n){$('#evCountTable').innerHTML='';$('#evCountRead').textContent='Add at least one animal.';return}
  const p=(2*a+b)/(2*n),q=1-p,want=[p*p*n,2*p*q*n,q*q*n]
  $('#evCountTable').innerHTML='<table><thead><tr><th>Genotype</th><th>Counted</th><th>Lottery predicts</th></tr></thead><tbody>'+['DD','Dd','dd'].map((g,i)=>'<tr><td>'+g+'</td><td>'+[a,b,c][i]+'</td><td>'+round(want[i],1)+'</td></tr>').join('')+'</tbody></table>'
  const gap=want[1]?b/want[1]:null
  $('#evCountRead').textContent='D has frequency '+round(p,3)+' and d has '+round(q,3)+' among '+2*n+' copies. '+(gap===null?'Only one allele is present, so no mixed pair is possible.':'The sample has '+round(100*gap,0)+'% of the predicted mixed pairs. '+(gap<.8?'Look for separate groups, mating between relatives or selection.':gap>1.2?'Look for an advantage of mixed pairs, or a small sample.':'This is close to the lottery.'))
 }
 bank('#evCountSet',samples.map(s=>s[0]),i=>sliders('#evCountVars',['DD animals','Dd animals','dd animals'].map((s,k)=>[s,0,100,1,samples[i][1][k]]),counts))

 const next=(p,a,b,c)=>{const q=1-p,mean=p*p*a+2*p*q*b+q*q*c;return mean?(p*p*a+p*q*b)/mean:null}
 function selection(start,a,b,c){
  const pts=[[0,start]]
  for(let g=1;g<=200;g++){const p=next(pts.at(-1)[1],a,b,c);if(p===null)break;pts.push([g,p])}
  if(pts.length<2){$('#evSel').innerHTML='';$('#evSelRead').textContent='No genotype leaves offspring. The population dies out.';return}
  graph('#evSel',[['D allele',pts,'red']],[0,200,0,1],'Generation','Frequency of D')
  const half=pts.find(p=>(start<.5?p[1]>=.5:p[1]<=.5)),end=pts.at(-1)[1],stable=b>a&&b>c?(b-c)/(2*b-a-c):null
  $('#evSelRead').textContent='After one generation '+round(pts[1][1],4)+', after 200 '+round(end,4)+'. '+(stable!==null?'The mixed pair does best, so the frequency settles at '+round(stable,3)+'.':b<a&&b<c?'The mixed pair does worst. D wins only if it starts above '+round((c-b)/(a+c-2*b),3)+'.':a===b&&b===c?'All are equal, so selection does nothing.':half&&start!==.5?'It crosses one half in generation '+half[0]+'.':'It does not cross one half in this time.')
 }
 const cases=[['Dominant advantage',[.1,1,1,.8]],['Recessive advantage',[.1,1,.8,.8]],['Mixed pair best',[.05,.1,1,.85]],['No difference',[.3,1,1,1]]]
 bank('#evSelSet',cases.map(c=>c[0]),i=>{
  const v=cases[i][1]
  sliders('#evSelVars',[['Starting frequency of D',.01,.99,.01,v[0]],['Fitness of DD',0,1,.01,v[1]],['Fitness of Dd',0,1,.01,v[2]],['Fitness of dd',0,1,.01,v[3]]],selection)
 })

 // Seeded draws keep a slider change repeatable until the reader asks for new islands.
 let seed=7,size=[10,.5]
 function random(s){return ()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
 function islands(N,p0,s){
  const draw=random(s)
  return Array.from({length:12},()=>{
   const path=[p0];let p=p0
   for(let g=0;g<100;g++){
    if(p>0&&p<1){let k=0;for(let i=0;i<2*N;i++)if(draw()<p)k++;p=k/(2*N)}
    path.push(p)
   }
   return path
  })
 }
 function drift(){
  const [N,p0]=size,runs=islands(N,p0,seed)
  graph('#evDrift',[['',[[0,p0],[100,p0]],'muted']],[0,100,0,1],'Generation','Frequency of D')
  const X=g=>66+5.05*g,Y=p=>294-238*p
  $('#evDrift').innerHTML+=runs.map((r,i)=>'<polyline fill="none" stroke="var(--'+(i%2?'neg':'red')+')" stroke-width="2" opacity=".8" points="'+r.map((p,g)=>X(g).toFixed(1)+','+Y(p).toFixed(1)).join(' ')+'"/>').join('')
  const ends=runs.map(r=>r.at(-1)),fixed=ends.filter(p=>p===1).length,lost=ends.filter(p=>p===0).length
  $('#evDriftRead').textContent=fixed+' fixed, '+lost+' lost and '+(12-fixed-lost)+' still variable after 100 generations. On average '+round(100*(1-1/(2*N))**100,1)+'% of the original variety remains at this size. In the long run about '+round(100*p0,0)+'% of islands would fix D.'
 }
 sliders('#evDriftVars',[['Breeding animals on each island',5,500,5,10],['Starting frequency of D',.05,.95,.05,.5]],(...v)=>{size=v;drift()})
 $('#evDriftAgain').onclick=()=>{seed+=101;drift()}

 // Nested tree. Each fork holds two branches and a depth for drawing.
 const F=(name,x,a,b)=>({name,x,kids:[a,b]})
 const forks=[]
 const tree=F('the first jawed ancestor',70,'Shark',F('the first bony ancestor',165,'Salmon',F('an early four-limbed ancestor',260,'Frog',F('an ancestor with watertight eggs',350,F('an early reptile ancestor',430,'Lizard','Pigeon'),'Mouse'))))
 ;(function walk(t){if(typeof t==='string')return;forks.push(t);t.kids.forEach(walk)})(tree)
 const animals=['Shark','Salmon','Frog','Lizard','Pigeon','Mouse']
 let one=1,two=5,turned=0
 const has=(t,s)=>typeof t==='string'?t===s:t.kids.some(k=>has(k,s))
 const shared=(t,a,b)=>{const k=typeof t==='string'?null:t.kids.find(k=>has(k,a)&&has(k,b));return k?shared(k,a,b):t}
 function treeDraw(){
  const a=animals[one],b=animals[two],top=a===b?null:shared(tree,a,b);let row=0,g='',tips='',nodes=''
  function place(t,from,on){
   if(typeof t==='string'){const y=32+row++*52,lit=t===a||t===b;tips+=text(522,y+6,t,lit?'red':'ink');g+=line(from,y,512,y,on&&lit?'red':'muted',on&&lit?6:3);return y}
   const inside=on||t===top,ys=t.kids.map(k=>place(k,t.x,inside)),y=(ys[0]+ys[1])/2
   t.kids.forEach((k,i)=>{const lit=inside&&(has(k,a)||has(k,b));g+=line(t.x,y,t.x,ys[i],lit?'red':'muted',lit?6:3)})
   const lit=on&&(has(t,a)||has(t,b))
   g+=line(from,y,t.x,y,lit?'red':'muted',lit?6:3)
   nodes+=dot(t.x,y,t===top?11:6,t===top?'ink':'muted')
   return y
  }
  place(tree,24,false)
  $('#evTree').innerHTML=g+nodes+tips+text(24,326,'Past','muted')+text(512,326,'Today','muted','end')
  $('#evTreeRead').textContent=top?'The most recent common ancestor of '+a.toLowerCase()+' and '+b.toLowerCase()+' is '+top.name+', the large dot. '+animals.filter(s=>has(top,s)).length+' of the six animals descend from it. Turning forks changes the order of the names and nothing else.':'Choose two different animals.'
 }
 bank('#evTreeA',animals,i=>{one=i;treeDraw()},1)
 bank('#evTreeB',animals,i=>{two=i;treeDraw()},5)
 $('#evTreeTurn').onclick=()=>{forks[turned++%forks.length].kids.reverse();treeDraw()}

 const beetles=['Amber','Banded','Crested','Dune'],root='ACGTTGCAACGTTAGCCATG'
 const alter=(s,changes)=>changes.reduce((t,[i,c])=>t.slice(0,i)+c+t.slice(i+1),s)
 const trio=alter(root,[[1,'T'],[6,'A']]),duo=alter(trio,[[10,'C'],[15,'T']])
 const dna=[alter(duo,[[3,'A']]),alter(duo,[[18,'C']]),alter(trio,[[4,'C'],[12,'A'],[19,'A']]),alter(root,[[0,'G'],[8,'T'],[13,'G'],[16,'A']])]
 const differ=(a,b)=>[...a].filter((c,i)=>c!==b[i]).length
 $('#evSeq').textContent=beetles.map((n,i)=>n.padEnd(9)+dna[i].match(/.{5}/g).join(' ')).join('\n')
 const pairs=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]]
 function build(i){
  const names=[0,1,2,3].map((k,j)=>text(486,40+j*52,beetles[k])).join('')
  if(i<0){$('#evBuild').innerHTML=[0,1,2,3].map(j=>line(430,34+j*52,474,34+j*52,'muted',3)).join('')+names;$('#evBuildRead').textContent='Choose a pair to count its differences.';return}
  const [a,b]=pairs[i],n=differ(dna[a],dna[b])
  const full=i===0
  // Fork positions are proportional to half of each difference count, 2, 6 and 9.
  const X=d=>474-d*46,y=j=>34+j*52
  $('#evBuild').innerHTML=(full?line(X(2),y(0),474,y(0),'red',4)+line(X(2),y(1),474,y(1),'red',4)+line(X(2),y(0),X(2),y(1),'red',4)+line(X(6),60,X(2),60,'neg',3)+line(X(6),y(2),474,y(2),'neg',3)+line(X(6),60,X(6),y(2),'neg',3)+line(X(9),99,X(6),99,'neg',3)+line(X(9),y(3),474,y(3),'neg',3)+line(X(9),99,X(9),y(3),'neg',3)+line(24,144,X(9),144,'neg',3):[0,1,2,3].map(j=>line(430,y(j),474,y(j),j===a||j===b?'red':'muted',j===a||j===b?5:3)).join(''))+names
  $('#evBuildRead').textContent=beetles[a]+' and '+beetles[b]+' differ at '+n+' of 20 positions. '+(full?'No pair differs less, so join them first. Crested is 6 from each and joins next. Dune is 9 from all three.':'Another pair differs less. Keep looking before you join these.')
 }
 bank('#evPairs',pairs.map(([a,b])=>beetles[a]+' + '+beetles[b]),build,-1);build(-1)

 practice('#evPractice',[
  ['A sample has 30 DD, 40 Dd and 30 dd animals. What is the frequency of D?','decimal form',.5,.001,'Count copies, two in each animal.','(60 + 40)/200 = 0.5.'],
  ['The frequency of a recessive allele is 0.2. In a random-mating population, what fraction are mixed pairs?','decimal form',.32,.002,'Use 2pq with p = 0.8.','2 × 0.8 × 0.2 = 0.32.'],
  ['D starts at 0.2 with D dominant. Dark animals score 1 and pale ones 0.5. What is D after one generation?','decimal form',.294,.002,'Average fitness is 0.36 + 0.64 × 0.5.','0.2/0.68 is about 0.294.'],
  ['A neutral allele has frequency 0.05. What is its chance of eventually being the only version left?','decimal form',.05,.0005,'With no selection the chance equals a number you already have.','It equals the current frequency, 0.05.'],
  ['Selection moves the average of breeding parents by 4 mm. Offspring average 1 mm above the original mean. What is the heritability?','decimal form',.25,.002,'Divide the response by the shift in the parents.','1/4 = 0.25.'],
  ['With fitness losses of s = 0.1 with no S copies and t = 0.4 with two, at what frequency does S settle?','decimal form',.2,.002,'Use s/(s + t).','0.1/0.5 = 0.2.']
 ])
})();
