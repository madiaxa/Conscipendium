'use strict';
;(()=> {
const names=['A','B','C'],orders=['ABC','ACB','BAC','BCA','CAB','CBA']
const top=(xs)=>names.filter((a,i)=>xs[i]===Math.max(...xs)).join(' / ')
const row=(items,tag='td')=>'<tr>'+items.map(v=>'<'+tag+'>'+v+'</'+tag+'>').join('')+'</tr>'
const table=(heads,rows)=>'<table><thead>'+row(heads,'th')+'</thead><tbody>'+rows.map(r=>row(r)).join('')+'</tbody></table>'
const tally=(weights,mid,approval)=>{
 const n=weights.reduce((a,b)=>a+b,0)
 const sum=f=>orders.reduce((v,s,i)=>v+weights[i]*f(s),0)
 const places=names.map(a=>[0,1,2].map(j=>sum(s=>+(s[j]===a))))
 const pair=names.map(a=>names.map(b=>sum(s=>+(s.indexOf(a)<s.indexOf(b)))))
 const first=places.map(x=>x[0]),last=places.map(x=>x[2])
 const points=(u,v)=>places.map(([f,m])=>f*u+m*v)
 const wins=pair.map((r,i)=>r.filter(x=>2*x>n).length)
 const cw=names.find((_,i)=>wins[i]===2)
 const minimax=pair.map((r,i)=>Math.min(...r.filter((_,j)=>i!==j)))
 function runoff(vals){
  const low=vals.indexOf(Math.min(...vals))
  if(vals.filter(x=>x===vals[low]).length>1)return 'Cutoff tie'
  const [i,j]=[0,1,2].filter(x=>x!==low)
  return pair[i][j]===pair[j][i]?names[i]+' / '+names[j]:names[pair[i][j]>pair[j][i]?i:j]
 }
 const irv=Math.max(...first)*2>n?top(first):runoff(first)
 const score=points(5,mid),borda=points(2,1),ap=points(1,approval)
 const rows=[
 ['Plurality',first,top(first)],['Two-round / IRV',first,irv],['Borda',borda,top(borda)],
 ['Veto',points(1,1),top(points(1,1))],['Approval',ap,top(ap)],['Score',score,top(score)],
 ['STAR',score,runoff(score)],['Condorcet',wins,cw||'None'],
 ['Copeland',pair.map((r,i)=>r.reduce((a,v,j)=>a+(i===j?0:Math.sign(2*v-n)),0)),null],
 ['Maximin',minimax,top(minimax)],['Black',borda,cw||top(borda)],
 ['Coombs',last,Math.max(...first)*2>n?top(first):runoff(last.map(x=>-x))],
 ['Random ballot',first.map(x=>round(100*x/n,1)+'%'),'Lottery']
 ]
 const strengths=pair.map((row,i)=>row.map((x,j)=>Math.max(0,x-pair[j][i])))
 const edges=[]
 strengths.forEach((r,i)=>r.forEach((s,j)=>{if(s>0)edges.push([s,i,j])}))
 edges.sort(([a,i,j],[b,u,v])=>b-a||i-u||j-v)
 const reach=names.map(()=>[0,0,0])
 const paths=mat=>{
  for(let k=0;k<3;k++)for(let i=0;i<3;i++)for(let j=0;j<3;j++)
   if(i!==j)mat[i][j]=Math.max(mat[i][j],Math.min(mat[i][k],mat[k][j]))
 }
 paths(strengths)
 const log=[]
 edges.forEach(([s,i,j])=>{
  const skip=reach[j][i]>0
  log.push(names[i]+' → '+names[j]+' ('+s+') '+(skip?'skipped':'locked'))
  if(!skip){reach[i][j]=1;paths(reach)}
 })
 const unbeaten=names.map((_,i)=>strengths[i].reduce((v,x,j)=>v+(strengths[j][i]>x?1:0),0))
 const incoming=names.map((_,i)=>reach.filter(r=>r[i]).length)
 const median=places.map(([f,m,l])=>l*2>=n?0:(l+m)*2>=n?mid:5)
 rows.push(['Ranked pairs',incoming,top(incoming.map(x=>-x))],['Schulze',unbeaten,top(unbeaten.map(x=>-x))],['Median grade',median,top(median)])

 return {n,pair,places,cw,log,strengths,rows:rows.map(([k,v,w])=>[k,...v,w||top(v)])}
}
const presets=[[40,0,25,0,0,35],[33,0,0,33,34,0],[51,0,0,49,0,0],[25,25,0,0,25,25]]
let second=2,ap=0
$('#rankInputs').innerHTML=orders.map((s,i)=>'<label>'+s.split('').join(' › ')+'<input min="0" max="999" step="1" class="datum" type="number" id="rankN'+i+'" aria-label="Ballots ranking '+s.split('').join(' above ')+'"></label>').join('')
const inputs=orders.map((s,i)=>$('#rankN'+i))
function render(){
 const weights=inputs.map(el=>Number(el.value))
 if(inputs.some(el=>String(el.value).trim()==='')||weights.some(v=>!Number.isInteger(v)||v<0||v>999)||!weights.some(Boolean)){
  $('#rankReport').textContent='Enter six whole counts from 0 to 999 with at least one ballot.'
  $('#voteTables').innerHTML=$('#voteSeats').innerHTML=''
  return
 }
 const {n,pair,places,cw,rows,log,strengths}=tally(weights,second,ap)
 const cycle=pair.every(r=>r.filter(x=>2*x>n).length===1)&&!pair.some(r=>r.some(x=>2*x===n))
 $('#rankReport').textContent=n+' ballots · '+(cw?cw+' wins every head-to-head contest.':cycle?'Strict majority cycle. No candidate beats both opponents.':'No strict Condorcet winner. At least one pairing ties.')
 $('#voteTables').innerHTML=table(['Prefer row to',...names],pair.map((r,i)=>[names[i],...r.map((x,j)=>i===j?'—':x)]))+'<p>Method totals and outcomes · '+n+' voters</p>'+table(['Rule',...names,'Result'],rows)
 $('#voteTables').innerHTML+='<p>Ranked pairs · '+(log.join(' · ')||'No strict victories')+'</p><p>Strongest path from row to column</p>'+table(['Margin',...names],strengths.map((r,i)=>[names[i],...r.map((x,j)=>i===j?'—':x)]))
 const quota=Math.floor(n/3)+1
 const ids=[0,1,2].sort((a,b)=>places[b][0]-places[a][0]||a-b)
 const [i,j,k]=ids,first=places.map(r=>r[0])
 let report='Two seats · Quota '+quota+'. '
 if(first[j]>=quota)report+=names[i]+' and '+names[j]+' both reach quota on first preferences.'
 else if(first[i]<quota)report+='No quota. Eliminate '+names[k]+'. '+names[i]+' and '+names[j]+' are the two continuing candidates.'
 else{
  const surplus=first[i]-quota
  const x=weights[orders.indexOf(names[i]+names[j]+names[k])]
  const a=first[j]*first[i]+x*surplus,b=first[k]*first[i]+(first[i]-x)*surplus
  const win=a===b?Math.min(j,k):a>b?j:k
  report+=names[i]+' retains '+quota+' and transfers '+surplus+'/'+first[i]+' of each ballot. '+names[j]+' receives '+x+' × '+surplus+'/'+first[i]+', reaching '+round(a/first[i],3)+'. '+names[k]+' reaches '+round(b/first[i],3)+'. '+names[win]+' takes the other seat'+(a===b?' by the example tie rule.':'.')
 }
 $('#voteSeats').textContent=report
}
inputs.forEach(el=>el.oninput=()=>{$$('#rankPresets button').forEach(b=>b.setAttribute('aria-pressed','false'));render()})
bank('#rankPresets',['Compromise','Cycle','Majority','Tie'],i=>{inputs.forEach((e,k)=>e.value=presets[i][k]);render()})
sliders('#scoreControl',[['Points for second choice',1,4,1,2]],v=>{second=v;render()})
bank('#approvalLevel',['Approve first','Approve top two'],i=>{ap=i;render()})
function seats(v,m,method){
 const n=v.reduce((a,b)=>a+b),s=v.map(()=>0),steps=[]
 if(method===2) v.forEach((x,i)=>s[i]=Math.floor(x*m/n))
 while(s.reduce((a,b)=>a+b)<m){
  const q=v.map((x,i)=>method===2?x*m-s[i]*n:x/(1+s[i]*(method===0?1:2)))
  const k=q.indexOf(Math.max(...q))
  s[k]++;steps.push(names[k])
 }
 return [s,steps]
}
sliders('#seatParams',[['A votes',1,100,1,48],['B votes',1,100,1,32],['C votes',1,100,1,20],['Seats',2,31,1,7],['Threshold (%)',0,30,1,0]],(a,b,c,m,h)=>{
 const v=[a,b,c],n=a+b+c,e=v.map(x=>x*100>=h*n?x:0)
 const data=['D’Hondt','Sainte-Laguë','Hare'].map((name,k)=>{
  const [s,steps]=seats(e,m,k)
  const diff=s.reduce((t,x,i)=>t+(x/m-v[i]/n)**2,0)
  return [name,...s,round(100*Math.sqrt(diff/2),2),steps.join(' ')||'Exact']
 })
 $('#seatResults').innerHTML=table(['Method',...names,'Gap','Award order*'],data)
 $('#seatShares').innerHTML=bars(names,v.map(x=>100*x/n))
})
sliders('#districtParams',[['Transfer A support (points)',0,30,1,0]],d=>{
 const v=[70-d,40+d,40]
 $('#districtBars').innerHTML=bars(['North','Center','South'],v)
 $('#districtResult').textContent='A has 150 of 300 votes and wins '+v.filter(x=>x>50).length+' of 3 districts. Tied districts · '+v.filter(x=>x===50).length+'.'
})
sliders('#mixLottery',[['Probability of majority shortcut (%)',0,100,1,75],['A share of two-way vote (%)',0,100,1,60]],(v,x)=>{
 const a=x===50?.5:(1-v/100)*x/100+(x>50?v/100:0)
 $('#lotteryBars').innerHTML=bars(['A chance','B chance'],[100*a,100*(1-a)])
})
practice('#voteQuiz',[
 ['With 59 valid votes and 4 seats, what is the integer Droop quota?','votes',12,0,'Divide by one more than the seats.','Floor 59/5 and then add one.'],
 ['A has 42 first places and 17 second places among 100 ballots. Its Borda total under 2, 1, 0?','points',101,0,'Weight the two counts separately.','2 × 42 + 17 = 101.'],
 ['Under D’Hondt a party holds 3 seats from 120 votes. What is its next quotient?','votes per divisor',30,0,'Use seats already held plus one.','120/4 = 30.']
])
})();
