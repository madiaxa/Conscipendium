'use strict';
;(function(){
 askSeries('pxDs',[
  ['A district lost its largest factory, and its voters turned to a new party.',0,'Lost income and standing make a message attractive. That is demand.'],
  ['Two large parties agree on a policy that 40% of voters reject.',1,'The agreement leaves a space that a new party can fill. That is supply. The 40% themselves are part of demand, and the statement stresses what the parties offer.'],
  ['The threshold for entering parliament falls from 5% to 2%.',1,'The rule changes how easily support becomes seats. Voters’ opinions have not moved.'],
  ['A bribery trial shows that ministers of three governments took money.',0,'Distrust of the elite now has a real basis, so the message finds more listeners.'],
  ['A television channel shows every rally of a new candidate live and unedited.',1,'Coverage makes the message available. Whether people like it is a separate question.']
 ],['Demand','Supply'],'Decide which side of the question the statement is about.')
 const names=['North','South','East','West']
 const dhondt=(v,n,min)=>{const s=v.map(()=>0);if(!v.some(x=>x>=min))return s;for(let i=0;i<n;i++){let b=-1;v.forEach((x,k)=>{if(x>=min&&(b<0||x/(s[k]+1)>v[b]/(s[b]+1)))b=k});s[b]++}return s}
 const districts=v=>{const s=v.map(()=>0);for(let d=0;d<100;d++){let b=0,top=-1;v.forEach((x,k)=>{const y=x?x+12*Math.sin(d*(1.7+k*.61)+k*2.1):-1;if(y>top){top=y;b=k}});s[b]++}return s}
 sliders('#pxSeatVars',[['North (%)',0,50,1,36],['South (%)',0,30,1,27],['East (%)',0,20,1,14]],(a,b,c)=>{
  const v=[a,b,c,100-a-b-c],rules=[['Districts',districts(v)],['Proportional',dhondt(v,100,0)],['Proportional, 15% threshold',dhondt(v,100,15)]],col=['red','neg','muted','ink']
  let g=''
  rules.forEach(([n,s],i)=>{let x=20;const y=40+i*100;g+=svgTag(20,y-8,n,'ink');s.forEach((k,j)=>{const w=k*5.8;g+='<rect x="'+x.toFixed(1)+'" y="'+y+'" width="'+w.toFixed(1)+'" height="38" fill="var(--'+col[j]+')" opacity=".8" stroke="var(--paper)"/>'+(k>=9?'<text x="'+(x+w/2).toFixed(1)+'" y="'+(y+25)+'" text-anchor="middle" font-size="16" fill="var(--paper)">'+k+'</text>':'');x+=w})})
  g+=names.map((n,j)=>'<rect x="'+(20+j*148)+'" y="296" width="16" height="16" fill="var(--'+col[j]+')" opacity=".8"/>'+svgTag(42+j*148,310,n+' '+v[j]+'%',col[j])).join('')
  $('#pxSeat').innerHTML=g
  const top=v.indexOf(Math.max(...v))
  $('#pxSeatRead').textContent='The largest party is '+names[top]+' with '+v[top]+'% of the votes. It wins '+rules.map(([n,s])=>s[top]+' seats ('+n.toLowerCase()+')').join(', ')+'.'
 })
 sliders('#pxKapVars',[['Both say populist',0,100,1,20],['Only the first says populist',0,40,1,10],['Only the second says populist',0,40,1,10],['Both say not populist',0,100,1,60]],(a,b,c,d)=>{
  const n=a+b+c+d
  if(!n){$('#pxKapTable').innerHTML='';$('#pxKapRead').textContent='Enter at least one passage.';return}
  const po=(a+d)/n,p1=(a+b)/n,p2=(a+c)/n,pe=p1*p2+(1-p1)*(1-p2),k=(po-pe)/(1-pe)
  $('#pxKapTable').innerHTML='<table><tr><th></th><th>Second: yes</th><th>Second: no</th></tr><tr><th>First: yes</th><td>'+a+'</td><td>'+b+'</td></tr><tr><th>First: no</th><td>'+c+'</td><td>'+d+'</td></tr></table>'
  $('#pxKapRead').textContent=n+' passages. Agreement '+round(100*po,1)+'%, expected by chance '+round(100*pe,1)+'%. '+(pe>1-1e-9?'Both coders used only one category, so kappa is undefined.':'Kappa '+round(k,2)+'.'+(po>=.9&&Math.abs(k)<.1?' You found it. The agreement is high and carries almost no information.':''))
 })
 practice('#pxPractice',[
  ['A meeting has 200 people. 50 support a plan and all of them speak. Of the 150 opponents 25 speak. What share of the speakers supports the plan?','percent',66.7,.1,'Divide by the number of speakers, not by 200.','50 / 75 = 66.7%, although only 25% of the room supports it.'],
  ['Parties have 90, 60 and 40 votes for 4 seats. How many seats does the first party get under D’Hondt?','seats',2,.01,'Write the quotients 90, 45, 30 and 60, 30 and 40, 20.','The four largest are 90, 60, 45 and 40, so the first party gets two.'],
  ['Observed agreement is 85% and chance agreement 70%. What is kappa?','',.5,.01,'Subtract chance from both.','(0.85 − 0.70) / (1 − 0.70) = 0.50.'],
  ['A party wins 40% of the votes and 60% of the seats. By how many percentage points is it overrepresented?','points',20,.01,'Subtract the percentages.','60 − 40 = 20 percentage points.'],
  ['Of 400 eligible people 120 apply and 90 are accepted. What share of the eligible people is accepted?','percent',22.5,.05,'Use the eligible people as the denominator.','90 / 400 = 22.5%. Among applicants the share is 75%.']
 ])
})();
;(function(){
const items=[
 ['A school paper reports that a rally took place.',['The rally was reported at the time.','All participants believed in the leader.'],0,'Contemporary evidence helps with chronology. Belief needs different evidence.'],
 ['A student remembers feeling welcome.',['The class was uniformly happy.','One participant recalls a benefit.'],1,'Interview other students privately. Experiences can differ within one room.'],
 ['Jones later describes a lesson in obedience.',['The teacher’s interpretation is available.','The exercise proves why an entire country changed.'],0,'The account offers a hypothesis. A country has institutions, conflicts and a history the classroom did not reproduce.']]
let n=0
function next(){
 const [q,a,k,r]=items[n]
 $('#waveFact').textContent=(n+1)+' / 3 · '+q
 $('#waveReason').textContent='Which claim does this evidence support?'
 bank('#waveAnswers',a,i=>$('#waveReason').textContent=(i===k?'Supported. ':'That goes too far. ')+r,-1)
}
$('#waveNext').onclick=()=>{n=(n+1)%3;next()};next()
sliders('#voices',[['Supporters',1,99,1,30],['Opponents who remain silent (%)',0,100,1,80]],(s,q)=>{
 const op=Math.round((100-s)*(1-q/100))
 $('#voiceRead').innerHTML=bars(['Support in the room','Support among speakers'],[s,100*s/(s+op)])+s+' supporters and '+op+' opponents speak. '+(100-s-op)+' people stay silent.'
})
})();
