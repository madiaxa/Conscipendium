'use strict';
;(() => {
 sliders('#kxMissing',[['Nonborrowers passing with lamps (x)',0,100,1,60],['Borrowers passing without lamps (y)',0,100,1,80]],(x,y)=>{
  function row(top,label,known,missing){
   const end=60+known*2.5
   return svgTag(60,top,label+' · '+(known+missing)+' of 200','ink')+
    '<rect x="60" y="'+(top+16)+'" height="26" width="500" fill="var(--node)"/>'+
    '<rect x="60" y="'+(top+16)+'" height="26" width="'+known*2.5+'" fill="var(--ink)"/>'+
    (missing?'<rect x="'+end+'" y="'+(top+16)+'" height="26" width="'+missing*2.5+'" fill="none" stroke="var(--red)" stroke-width="3"/>':'')+
    svgTag(60,top+68,known+' observed + '+missing+' hypothetical','muted')
  }
  $('#kxPotential').innerHTML=row(30,'All with lamps',80,x)+row(137,'All without lamps',60,y)
  const gap=(20+x-y)/2
  $('#kxDifference').textContent=(80+x)+' passes with lamps and '+(60+y)+' without. Difference of '+gap+' percentage '+(Math.abs(gap)===1?'point.':'points.')+' The observed counts remain 80 and 60.'
 })
})();

;(function(){
 askSeries('kxValid',[
  ['If the pump runs, the light is on. The light is off. So the pump is not running.',0,'With a running pump the light would be on. This is modus tollens.'],
  ['If the pump runs, the light is on. The light is on. So the pump is running.',1,'Something else may switch the light on. The argument affirms the consequent.'],
  ['All ferries stop at the island. This boat stops at the island. So this boat is a ferry.',1,'Fishing boats may stop there too. The shape is the same as with the rose and the flower.'],
  ['No reptile has feathers. Every bird has feathers. So no bird is a reptile, in this use of the words.',0,'If something were both, it would have feathers and not have them. The conclusion follows. Whether the first premise is true depends on how biologists define reptile, which is a question about soundness.'],
  ['If it rained, the street is wet. It did not rain. So the street is dry.',1,'A street sweeper could have passed. The argument denies the antecedent.']
 ],['Valid','Not valid'],'Ignore whether the statements are true. Ask only whether the conclusion must follow.')
 const cards=['E','K','4','7'],chosen=[false,false,false,false]
 function drawCards(){
  $('#kxCards').innerHTML=cards.map((c,i)=>'<button type="button" aria-pressed="'+chosen[i]+'" aria-label="Card '+c+'" style="font-size:1.5rem;min-width:56px;justify-content:center">'+c+'</button>').join('')
  $$('#kxCards button').forEach((b,i)=>b.onclick=()=>{chosen[i]=!chosen[i];drawCards();$$('#kxCards button')[i].focus();$('#kxCardRead').textContent='Selected: '+(cards.filter((c,k)=>chosen[k]).join(', ')||'none')+'.'})
 }
 $('#kxCardCheck').onclick=()=>{
  const why=['E must be turned. An odd number behind it breaks the rule.','K can stay. The rule says nothing about consonants.','4 can stay. A consonant behind it is allowed, and a vowel only agrees.','7 must be turned. A vowel behind it breaks the rule.'],right=chosen[0]&&!chosen[1]&&!chosen[2]&&chosen[3]
  $('#kxCardRead').textContent=(right?'Correct. ':'Not quite. ')+why.join(' ')
 }
 drawCards()
 sliders('#kxPpvVars',[['True ideas among 1,000 tested',10,500,10,100],['Power (%)',10,95,5,80],['Significance level (%)',1,10,1,5]],(t,w,a)=>{
  const good=t*w/100,bad=(1000-t)*a/100,sum=good+bad,miss=t-good,W=560
  $('#kxPpv').innerHTML=svgTag(30,40,'Significant results','ink')+'<rect x="30" y="54" width="'+(W*good/sum).toFixed(1)+'" height="56" fill="var(--neg)" opacity=".8"/><rect x="'+(30+W*good/sum).toFixed(1)+'" y="54" width="'+(W*bad/sum).toFixed(1)+'" height="56" fill="var(--red)" opacity=".8"/>'+svgTag(30,136,'True: '+round(good,0),'neg')+svgTag(590,136,'False: '+round(bad,0),'red','end')+svgTag(30,186,'True ideas that were missed: '+round(miss,0),'muted')+svgTag(30,216,'False ideas correctly left alone: '+round(1000-t-bad,0),'muted')
  $('#kxPpvRead').textContent='Of about '+round(sum,0)+' significant results, '+round(100*bad/sum,0)+'% are false.'
 })
 practice('#kxPractice',[
  ['Ten useless treatments are each tested at the level 0.05. What is the chance of at least one false alarm?','percent',40.1,.3,'Find the chance that all ten stay quiet.','1 − 0.95¹⁰ ≈ 0.401.'],
  ['Of 200 ideas 40 are true. Power is 75% and the level 5%. How many true ideas give a significant result?','ideas',30,.01,'Use the true ideas only.','40 × 0.75 = 30.'],
  ['In the same field, what percentage of the significant results is false?','percent',21.1,.3,'Count the false alarms among the other 160 ideas.','160 × 0.05 = 8, and 8 / 38 ≈ 21.1%.'],
  ['A false alarm costs 1 and a missed fault costs 19. At which probability should you begin to act?','percent',5,.01,'Use 1 / (1 + 19).','1 / 20 = 5%.'],
  ['A prior is 20%. A sign appears in 90% of true cases and 30% of false ones. What is the posterior after the sign?','percent',42.9,.3,'Imagine 100 cases.','18 true and 24 false signs give 18 / 42 ≈ 42.9%.'],
  ['With 100 people per group a standard error is 6 points. What is it with 400 per group?','points',3,.01,'It falls with the square root of the number.','Four times the people halve it.']
 ])
})();
;(function(){
 let p=.1,a=.8,b=.2,quiet=0,count=1
 function belief(reset=true){
  if(reset)count=1
  const x=quiet?1-a:a,y=quiet?1-b:b,left=p*x**count,right=(1-p)*y**count,total=left+right
  $('#beliefAgain').disabled=!total||count>=12
  $('#beliefRead').textContent=count+' identical '+(quiet?'quiet':'warning')+' reading'+(count===1?'':'s')+'. '+(total?'Posterior fault probability '+round(100*left/total,3)+'%. '+(count===1?'Expected per 1,000 switches · '+round(1000*left,1)+' faulty and '+round(1000*right,1)+' good give this result. ':'Each repeat multiplies the two branches by their respective likelihoods. ')+(x===y?'Both alternatives predict this result equally often.':x>y?'This result favors a fault.':'This result favors a good switch.')+(count===12?' Twelve-reading display limit reached.':''):'Impossible evidence under this prior and model. The conditional probability is undefined.')
 }
 bank('#beliefEvent',['Warning','Quiet'],i=>{quiet=i;belief()})
 sliders('#beliefVars',[['Prior fault (%)',0,100,1,10],['Warning if faulty (%)',0,100,1,80],['Warning if good (%)',0,100,1,20]],(u,v,w)=>{p=u/100;a=v/100;b=w/100;belief()})
 $('#beliefAgain').onclick=()=>{if(count<12){count++;belief(false)}}
 $('#beliefReset').onclick=()=>belief()
 const names=['Lamp','Score','Z'],pos=[[70,181],[430,181],[250,50]],edges=[[0,1],[1,0],[2,0],[0,2],[2,1],[1,2]],types=['Study place','Study time','Showcase invitation','Other factor']
 let active=new Set(),z=0
 const arrow=i=>edges[i].map(k=>names[k]).join(' → ')
 function cyclic(set){
  const reach=names.map(()=>names.map(()=>false))
  for(const i of set){const [u,v]=edges[i];reach[u][v]=true}
  for(let k=0;k<3;k++)for(let i=0;i<3;i++)for(let j=0;j<3;j++)reach[i][j] ||= reach[i][k]&&reach[k][j]
  return reach.some((r,i)=>r[i])
 }
 function diagram(message=''){
  const has=i=>active.has(i)
  $$('#causeEdges button').forEach((btn,i)=>btn.setAttribute('aria-pressed',String(has(i))))
  let g=pos.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="43" fill="var(--soft)" stroke="var(--muted)"/><text x="'+x+'" y="'+(y+6)+'" text-anchor="middle" font-size="19" fill="var(--ink)">'+names[i]+'</text>').join('')
  for(const i of active){
   const [u,v]=edges[i],[x,y]=pos[u],[r,s]=pos[v],len=Math.hypot(r-x,s-y)-92
   g+='<g transform="translate('+x+' '+y+') rotate('+Math.atan2(s-y,r-x)*180/Math.PI+') translate(46 0)"><path d="M0 0H'+len+'l-14 -7m14 7-14 7" fill="none" stroke="var(--red)" stroke-width="3"/></g>'
  }
  $('#causePlot').innerHTML=g
  $('#zName').textContent='Z represents '+types[z].toLowerCase()+'. Interpret arrows as proposed causes.'
  let note=has(2)&&has(4)?'Z is a common cause. Compare within Z levels to block this route.':has(3)&&has(4)?'Z mediates an effect. Fixing Z removes this route from the total effect.':has(3)&&has(5)?'Z is a collider. Selecting on Z can create an association.':has(2)&&has(5)?'Score can affect borrowing through Z. Check the time order.':'No two-edge route through Z connects lamp and score.'
  $('#causeRead').textContent=message+'Edges · '+([...active].map(arrow).join(', ')||'none')+'. '+note+(has(0)?' A direct lamp effect is allowed.':has(1)?' Score precedes lamp in this model. Check whether that is possible.':' No direct lamp effect is drawn.')
 }
 bank('#causeEdges',edges.map((_,i)=>arrow(i)),i=>{
  const next=new Set(active)
  if(next.has(i))next.delete(i);else next.add(i)
  if(cyclic(next))return diagram('Rejected a directed cycle. Remove a conflicting arrow first. ')
  active=next;$$('#causePresets button').forEach(el=>el.setAttribute('aria-pressed','false'));diagram()
 },-1)
 bank('#causePresets',['Common cause','Mediator','Collider','Clear'],i=>{z=i;active=new Set([[2,4],[3,4],[3,5],[]][i]);diagram()})
 let selected=0,n=50,delta=0,seed,nums,sum,last
 function random(){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0
  return seed/4294967296
 }
 function trials(k=1,reset=false){
  if(reset){seed=472925;nums=[];sum=0}
  for(let j=0;j<k;j++){
   const students=Array.from({length:2*n},(_,i)=>i<n?i<4*n/5:i>=n+4*n/5)
   if(!selected)for(let i=2*n-1;i>0;i--){
    const r=Math.floor(random()*(i+1));[students[i],students[r]]=[students[r],students[i]]
   }
   let pass=[0,0],regular=0
   students.forEach((v,i)=>{
    if(i<n&&v)regular++
    if(random()<(v ? .7 : .3)+(i<n?delta/100:0))pass[+(i>=n)]++
   })
   const diff=100*(pass[0]-pass[1])/n
   last=pass[0]+' of '+n+' with lamps and '+pass[1]+' of '+n+' controls passed. Regular places · '+regular+' versus '+(n-regular)+'. Latest gap '+round(diff,1)+' points.'
   nums.push(diff);sum+=diff
  }
  const start=Math.max(0,nums.length-40),end=Math.max(2,nums.length)
  const vals=nums.slice(start).map((v,i)=>[start+i+1,v])
  if(vals.length===1)vals.push([1.08,vals[0][1]])
  graph('#trialPlot',[['Observed',vals,'red'],['True',[[start+1,delta],[end,delta]],'neg']],[start+1,end,-100,100],'Study number','Gap (points)')
  if(nums.length===1)$('#trialPlot').innerHTML+='<circle cx="66" cy="'+(175-nums[0]*1.19)+'" r="6" fill="var(--red)"/>'
  $('#trialRead').textContent=last+' Mean over '+nums.length+' '+(nums.length===1?'study':'studies')+' · '+round(sum/nums.length,2)+' points. Expected gap '+(delta+(selected?24:0))+' points. '+(selected?'Selection adds 24 points on average.':'Random assignment removes systematic selection in this model.')+(nums.length===1?' The dot represents one study.':'')
 }
 bank('#trialDesign',['Random assignment','Selected groups'],i=>{selected=i;trials(1,true)})
 sliders('#trialVars',[['Students per group',10,500,10,50],['True effect (points)',-25,25,1,0]],(m,d)=>{n=m;delta=d;trials(1,true)})
 $('#trialOne').onclick=()=>trials()
 $('#trialBatch').onclick=()=>trials(100)
 $('#trialReset').onclick=()=>trials(1,true)
 const cases=[
 ['Light or extra conversation? Both came with the original loans.',['Repeat the same combined offer','Vary light and conversation separately','Count lamp boxes'],1,'Separate assignments reveal which component changes recall and whether they interact. More bundled observations preserve the ambiguity.'],
 ['A thin dark line appears in a spectrum. Is it in the light or a dead detector pixel?',['Shift the spectrum across the detector','Take ten identical exposures','Use a brighter display'],0,'A defect stays at the same pixel. A real spectral feature moves with the wavelength scale. Check the shift with a known line.'],
 ['Fewer complaints arrive. Did incidents decline or did the reporting office become inaccessible?',['Recount the filed forms','Calculate the drop more precisely','Survey residents independently about harm and access'],2,'A separate sampling route can reach people missing from the files. Check nonresponse there too.'],
 ['A valley sensor reads cold. Is there a cold layer or a faulty sensor?',['Average that sensor for longer','Compare calibrated sensors at the same site and above it','Check one distant city'],1,'Agreement at the same height with warmer air above supports a layer. A discrepancy between co-located instruments points toward measurement error.']
 ]
 let item=0
 function challenge(){
  const [q,opts,key,why]=cases[item]
  $('#rivalQuestion').textContent=(item+1)+' of '+cases.length+' · '+q
  $('#rivalRead').textContent='Which test makes the rivals predict different results?'
  bank('#rivalOptions',opts,i=>$('#rivalRead').textContent=(i===key?'This separates the predictions. ':'Both explanations can survive that choice. ')+why,-1)
 }
 $('#rivalNext').onclick=()=>{item=(item+1)%cases.length;challenge()}
 challenge()
})();
