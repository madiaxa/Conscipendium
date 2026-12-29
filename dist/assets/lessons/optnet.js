'use strict';
;(function(){
// Horizontal bars. A row is a name, a value, the text beside it and a color. A row may also carry a mark on the scale.
function barRows(id,rows,top,title){
 let g=title?svgTag(12,24,title,'muted'):''
 rows.forEach(([name,v,text,color],i)=>{const y=(title?56:28)+i*60,w=Math.max(2,580*Math.min(1,v/top));g+=svgTag(12,y,name,'ink')+svgTag(600,y,text,'ink','end')+'<rect x="12" y="'+(y+10)+'" width="'+w.toFixed(1)+'" height="22" fill="var(--'+color+')"/>'})
 $(id).innerHTML=g
}
const power=v=>{const e=Math.floor(Math.log10(v)+1e-9);return round(v/10**e,1)+' × 10'+String(e).replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}
const times=v=>v>=100?commas(Math.round(v)):round(v,v>=10?0:v>=.1?2:4)

// Training work: six operations for each parameter in use and each token.
const work=(p,t)=>6*p*1e9*t*1e12,known=work(37,14.8),speed=3.4e14
sliders('#onBudget',[['Parameters used per token (billions)',1,150,1,37],['Training text (trillions of tokens)',.4,40,.4,14.8]],(p,t)=>{
 const w=work(p,t),hours=w/speed/3600/1e6,ratio=w/known
 barRows('#onBudgetPlot',[['Your run',ratio,times(ratio)+' times','red'],['DeepSeek-V3',1,'1','neg']],Math.max(1,ratio))
 $('#onBudgetRead').innerHTML='<b>About '+power(w)+' operations, '+(Math.abs(ratio-1)<.005?'the same as DeepSeek-V3.':times(ratio)+' times the work of DeepSeek-V3.')+'</b> One chip would need '+(hours>=.1?round(hours,1)+' million':commas(Math.round(hours*1e6)))+' hours, or about '+commas(Math.round(hours*1e6/8766))+' years.'
})

// Muon’s polynomial applied to three strengths.
function even(v,rounds){
 const size=Math.hypot(...v)
 return v.map(x=>{let s=x/size;for(let i=0;i<rounds;i++)s=3.4445*s-4.775*s**3+2.0315*s**5;return s})
}
sliders('#onStep',[['Rounds of the formula',0,5,1,0],['Starting strength of the weakest pattern',.01,.3,.01,.05]],(n,w)=>{
 const s=even([1,.3,w],n),ratio=Math.max(...s)/s[2]
 barRows('#onStepPlot',[['Common pattern',s[0],round(s[0],2),'neg'],['Less common pattern',s[1],round(s[1],2),'neg'],['Rare pattern',s[2],round(s[2],2),'red']],1.25,'Strength after '+n+(n===1?' round':' rounds'))
 $('#onStepRead').innerHTML='<b>The rare pattern has a strength of '+round(s[2],2)+'. </b>'+(ratio<1.005?'It is now the strongest of the three.':'The strongest pattern moves the weights '+round(ratio,1)+' times as far.')
})

// Twelve tokens and their scores for four experts. The correction follows the load.
const scores=[[5,2,1,3],[6,4,2,1],[4,3,3.5,1],[7,5,1,2],[5,1,4.2,2],[6,2,3,5.1],[3,6,2,1],[4,3.2,1,2.9],[5,1.5,2.2,4.4],[2,1,5,3],[6,3.7,4.9,1],[4.5,1,2,3.9]]
function route(rounds){
 const bias=[0,0,0,0]
 for(let i=0;;i++){
  const load=[0,0,0,0]
  for(const row of scores){const v=row.map((x,j)=>x+bias[j]);load[v.indexOf(Math.max(...v))]++}
  if(i===rounds)return {load,bias}
  load.forEach((x,j)=>{bias[j]+=.2*Math.sign(3-x)})
 }
}
sliders('#onExpert',[['Rounds of correction',0,10,1,0]],n=>{
 const {load,bias}=route(n),most=Math.max(...load)
 let g=''
 load.forEach((x,j)=>{
  const y=36+j*58;g+=svgTag(12,y+6,'Expert '+'ABCD'[j],'ink')
  for(let k=0;k<x;k++)g+='<circle cx="'+(150+k*34)+'" cy="'+y+'" r="13" fill="var(--'+(x>3&&k>2?'red':'neg')+')"/>'
  g+=svgTag(608,y+6,(bias[j]<-.05?'−':bias[j]>.05?'+':'')+round(Math.abs(bias[j]),1),'muted','end')
 })
 $('#onExpertPlot').innerHTML=g+svgSeg(235,10,235,236,'ink',2,'6 5')
 $('#onExpertRead').innerHTML='<b>The busiest expert has '+most+' tokens, so the layer takes '+most+' turns.</b> '+(most===3?'Every expert works all the time.':'With an even division it would take 3.')+' The numbers at the right are the corrections, and the dashed line marks 3 tokens.'
})

// Attention: looks back for one new token and for the whole text.
let keep=2048,length=32
const looks=(n,k)=>n<=k?n*(n+1)/2:k*(k+1)/2+(n-k)*k
const large=v=>v>=1e9?round(v/1e9,2)+' billion':round(v/1e6,1)+' million'
function drawLook(){
 const n=length*1000,near=Math.min(n,keep),pts=[[0,0],[keep/1000,keep/1000],[128,keep/1000]]
 plotChart('#onLookPlot',[['full',[[0,0],[128,128]],'neg'],['chosen',pts,'red']],[0,128,0,128],'Length of the text (thousand tokens)','Looks for one token (thousand)',[[length,length,'','ink'],[length,near/1000,'','ink']])
 const all=looks(n,n),some=looks(n,keep)
 $('#onLookRead').innerHTML='<b>The newest token looks at '+commas(near)+' earlier tokens instead of '+commas(n)+(near<n?', '+round(n/near,1)+' times fewer.':'. Nothing is saved.')+'</b> For the whole text, that is '+large(some)+' looks instead of '+large(all)+'.'
}
sliders('#onLook',[['Length of the text (thousand tokens)',2,128,2,32]],n=>{length=n;drawLook()})
bank('#onLookKeep',['Keep 512','Keep 2,048','Keep 8,192'],i=>{keep=[512,2048,8192][i];drawLook()},1)

// Four earlier words and one question. The value of a word is what it would pass on.
const words=['The','waiter','brought','soup'],passes=[2,6,4,10]
let design=0,match=5
function mix(kind,m){
 const s=[kind===1?0:-5,-5,-5,m],e=s.map(Math.exp),sum=e.reduce((a,b)=>a+b),share=e.map(x=>x/sum)
 const value=share.reduce((a,x,i)=>a+x*(kind===1&&!i?0:passes[i]),0),gate=kind===2?1/(1+Math.exp(-2*m)):1
 return {share,value,gate,out:value*gate}
}
function drawGate(){
 const r=mix(design,match)
 let g=svgTag(12,24,'word','muted')+svgTag(120,24,'share of attention','muted')+svgTag(608,24,'value','muted','end')
 words.forEach((w,i)=>{const y=62+i*52;g+=svgTag(12,y,w,'ink')+'<rect x="120" y="'+(y-18)+'" width="'+Math.max(2,290*r.share[i]).toFixed(1)+'" height="24" fill="var(--'+(i===3?'red':'neg')+')"/>'+svgTag(128+290*r.share[i],y,round(100*r.share[i],0)+'%','ink')+svgTag(608,y,design===1&&!i?0:passes[i],'ink','end')})
 $('#onGatePlot').innerHTML=g+svgTag(12,262,design===2?'Gate lets through '+round(100*r.gate,0)+'%':'No gate','muted')
 $('#onGateRead').innerHTML='<b>The token receives '+round(r.out,1)+'.</b> '+(match>=1?'“Soup” fits and supplies most of it.':match>-3?'“Soup” hardly fits.':'Nothing fits, so the best result would be 0.')+(design===2?' The mixture is '+round(r.value,1)+' before the gate.':design===1?' The first word absorbs '+round(100*r.share[0],0)+'% of the attention.':' The four shares add up to 100% in any case.')
}
sliders('#onGate',[['Match between the question and “soup”',-5,5,.5,5]],m=>{match=m;drawGate()})
bank('#onGateKind',['Plain attention','First word as a sink','Gate after attention'],i=>{design=i;drawGate()})

// Two lanes, mixed in the same way at each layer. The total is multiplied by the sum of the two shares.
sliders('#onDepth',[['Share kept in the own lane',.6,1,.05,.9],['Share taken from the other lane',0,.4,.05,.2],['Layers',1,100,1,10]],(own,other,n)=>{
 const sum=own+other,diff=own-other,total=12*sum**n,gap=8*diff**n,lanes=[(total+gap)/2,(total-gap)/2],zeros=k=>k*Math.log10(sum),still=Math.abs(sum-1)<1e-9
 plotChart('#onDepthPlot',[['total',[[0,0],[100,zeros(100)]].map(p=>Math.abs(p[1])>4?[4/Math.abs(Math.log10(sum)),4*Math.sign(p[1])]:p),'red']],[0,100,-4,4],'Layers','Growth (powers of ten)',[[n,Math.max(-4,Math.min(4,zeros(n))),'','ink']])
 const show=v=>v>=1e6?power(v):v>=100?commas(Math.round(v)):v>=.1?round(v,1):v<.001?'less than 0.001':round(v,3)
 $('#onDepthRead').innerHTML='<b>'+(still?'The total stays at 12.':'The total goes from 12 to '+show(total)+'.')+'</b> The lanes carry '+show(lanes[0])+' and '+show(lanes[1])+'. '+(still?'The shares add up to 1, so nothing is gained or lost.':'The shares add up to '+round(sum,2)+', and each layer multiplies the total by that.')+(Math.abs(zeros(n))>4?' The point has left the chart.':'')
})

// Practice with marks. The three preferences are scores behind a softmax.
const ways=['Quick guess','Shortcut','Careful check'],right=[.1,.4,.9],starts=[[.68,.3,.02],[.7,.3,0]]
let begin=0,liking,round_,last
const chances=()=>{const e=liking.map(Math.exp),s=e.reduce((a,b)=>a+b);return e.map(x=>x/s)}
const skill=p=>p.reduce((a,x,i)=>a+x*right[i],0)
function practice16(){
 const p=chances(),picks=Array.from({length:16},()=>{const u=Math.random();return u<p[0]?0:u<p[0]+p[1]||!p[2]?1:2}),marks=picks.map(i=>Math.random()<right[i]?1:0)
 const mean=marks.reduce((a,b)=>a+b)/16,sd=Math.sqrt(mean*(1-mean))
 last=[marks.filter(Boolean).length,picks.filter(i=>i===2).length];round_++
 if(!sd)return
 const push=[0,0,0]
 picks.forEach((i,k)=>{const a=(marks[k]-mean)/sd/16;push.forEach((_,j)=>push[j]+=a*((i===j?1:0)-p[j]))})
 liking=liking.map((x,j)=>x+1.5*push[j])
}
function drawMark(){
 const p=chances()
 barRows('#onMarkPlot',ways.map((w,i)=>[w+', right '+100*right[i]+'%',p[i],round(100*p[i],0)+'%',i===2?'red':'neg']),1,'How often the model works in each way')
 $('#onMarkRead').innerHTML='<b>'+(round_?'After '+round_+(round_===1?' round':' rounds')+', t':'T')+'he model is right '+round(100*skill(p),0)+'% of the time on average.</b> '+(last?'In the last round '+last[0]+' of 16 attempts were right, and '+(last[1]||'none')+' of the 16 used the careful check.':'Press a button to let it practice.')
}
const restart=()=>{liking=starts[begin].map(x=>x?Math.log(x):-Infinity);round_=0;last=null;drawMark()}
const train=n=>{for(let i=0;i<n;i++)practice16();drawMark()}
bank('#onMarkStart',['Checks 2% of the time','Never checks'],i=>{begin=i;restart()})
$('#onMarkOne').onclick=()=>train(1)
$('#onMarkMany').onclick=()=>train(20)
$('#onMarkAgain').onclick=restart

// A majority vote among n attempts, and a checker that needs one right attempt.
function majority(p,n){
 let term=(1-p)**n,sum=0
 for(let k=0;k<=n;k++){if(k>n/2)sum+=term;term*=(n-k)/(k+1)*p/(1-p)}
 return sum
}
const odd=Array.from({length:25},(_,i)=>2*i+1)
sliders('#onVote',[['Chance that one attempt is right (%)',2,98,1,60],['Attempts',1,49,2,1]],(c,n)=>{
 const p=c/100,v=majority(p,n),found=1-(1-p)**n
 plotChart('#onVotePlot',[['checker',odd.map(k=>[k,100*(1-(1-p)**k)]),'neg'],['vote',odd.map(k=>[k,100*majority(p,k)]),'red']].reverse(),[1,49,0,100],'Attempts','Right in the end (%)',[[n,100*v,'','ink'],[n,100*found,'','ink']])
 $('#onVoteRead').innerHTML='<b>The vote is right '+round(100*v,1)+'% of the time, and the checker '+round(100*found,1)+'%.</b> '+(n===1?'With one attempt there is nothing to choose from.':c===50?'At exactly 50% a vote changes nothing.':c>50?'The vote gained '+round(100*v-c,1)+' points over one attempt.':'The vote lost '+round(c-100*v,1)+' points, because it favors the common mistake.')
})

// Luck in a comparison of two models, with a normal approximation.
const margin=(p,n)=>196*Math.sqrt(2*p*(1-p)/n)
sliders('#onError',[['Questions in the test',30,5000,10,30],['Score of the first model (%)',10,80,1,50],['Measured gain (points)',1,20,1,7]],(n,a,d)=>{
 const p=(a+d/2)/100,m=margin(p,n),need=Math.ceil(196**2*2*p*(1-p)/d**2),X=v=>310+10*v,w=Math.min(28,m)
 $('#onErrorPlot').innerHTML='<rect x="'+X(-w).toFixed(1)+'" y="58" width="'+(20*w).toFixed(1)+'" height="38" fill="var(--node)" stroke="var(--muted)"/>'+svgSeg(X(0),46,X(0),108,'ink',2)+svgSeg(X(d),40,X(d),114,'red',5)+svgTag(X(d),30,'gain '+d,'red','middle')+svgTag(X(0),136,'0','muted','middle')+svgTag(X(-20),136,'−20','muted','middle')+svgTag(X(20),136,'20','muted','middle')+svgTag(310,163,'difference in points','muted','middle')
 $('#onErrorRead').innerHTML='<b>Luck alone can produce a gap of up to about '+round(m,1)+' points. The gain of '+d+' is '+(d>m?'larger than that.':'within that range.')+'</b> With these scores, a test needs about '+commas(need)+' questions before a gain of '+d+(d===1?' point':' points')+' stands out.'
})
})();

;(function(){
 sliders('#onTrace',[['Intervening positions',0,60,1,2],['Retention',0,1,.01,.75],['Unwanted write per position',0,1,.05,0]],(n,a,b)=>{
   let noise=0
   for(let i=0;i<n;i++)noise=noise*a+b
   const first=8*a**n
   $('#onTraceRead').textContent='Original contribution '+first.toFixed(3)+' + later writes '+noise.toFixed(3)+' = '+(first+noise).toFixed(3)+'. Values rounded to three decimals.'
 })
 sliders('#onState',[['Tokens per conversation (multiples of 256)',1,128,1,32],['Conversations',1,32,1,1]],(blocks,batch)=>{
   const t=blocks*256,kv=layers=>layers*1024*batch/1048576
   $('#onStateRead').textContent=t+' tokens each. Full cache '+(kv(24)*t)+' MiB. Recurrent state '+(6*batch)+' MiB. Hybrid '+(4.5*batch+kv(6)*Math.min(2048,t))+' MiB.'
 })
})();
