'use strict';
;(function(){
// Cover the fractions
const gcd=(a,b)=>b?gcd(b,a%b):a,fr=[0,1]
for(let q=2;fr.length<2000;q++)for(let p=1;p<q;p++)if(gcd(p,q)===1)fr.push(p/q)
sliders('#mtCover',[['Budget of paper',.02,.6,.02,.2],['Fractions covered',10,2000,10,200]],(e,n)=>{
 const iv=[];for(let i=0;i<n;i++){const w=e/2**(i+1);if(w<1e-15)break;iv.push([Math.max(0,fr[i]-w/2),Math.min(1,fr[i]+w/2)])}
 iv.sort((a,b)=>a[0]-b[0]);const u=[];for(const [a,b] of iv){const l=u[u.length-1];if(l&&a<=l[1])l[1]=Math.max(l[1],b);else u.push([a,b])}
 const total=u.reduce((s,[a,b])=>s+b-a,0),X=x=>20+580*x
 let g=svgTag(20,28,'0','muted')+svgTag(600,28,'1','muted','end')+'<rect x="20" y="42" width="580" height="60" fill="var(--soft)" stroke="var(--ink)" stroke-width="2"/>'
 for(let i=0;i<n;i++)g+=i<iv.length?'':(i<700?svgSeg(X(fr[i]),42,X(fr[i]),102,'red',.5):'')
 for(const [a,b] of iv)g+='<rect x="'+X(a).toFixed(2)+'" y="42" width="'+Math.max(.8,580*(b-a)).toFixed(2)+'" height="60" fill="var(--red)"/>'
 g+=svgTag(20,136,'All strips together, end to end','muted')+'<rect x="20" y="148" width="580" height="22" fill="var(--soft)" stroke="var(--ink)" stroke-width="1.5"/><rect x="20" y="148" width="'+(580*e).toFixed(1)+'" height="22" fill="var(--red)"/>'
 $('#mtCoverPlot').innerHTML=g
 $('#mtCoverRead').innerHTML=commas(n)+' fractions are covered. The strips have the total length '+round(e,2)+', apart from a remainder too small to show. They cover <b>'+round(total*100,1)+'%</b> of the ruler, and never more than '+round(e*100,0)+'%, however many fractions follow.'
})
// Two sets of Cantor's kind
let recipe=0,deep=3
function drawCan(){
 let parts=[[0,1]],g='',removed=0;const X=x=>20+580*x
 for(let k=0;k<=deep;k++){
  g+=svgTag(20,20+k*36,k===0?'start':'step '+k,'muted')
  for(const [a,b] of parts)g+='<rect x="'+X(a).toFixed(2)+'" y="'+(26+k*36)+'" width="'+Math.max(.6,580*(b-a)).toFixed(2)+'" height="12" fill="var(--red)"/>'
  if(k===deep)break
  const next=[];for(const [a,b] of parts){const w=recipe?1/4**(k+1):(b-a)/3,m=(a+b)/2;removed+=w;next.push([a,m-w/2],[m+w/2,b])}parts=next
 }
 $('#mtCanPlot').innerHTML=g
 $('#mtCanRead').innerHTML='After '+deep+(deep===1?' step ':' steps ')+commas(parts.length)+(parts.length===1?' piece remains. Its':' pieces remain. Their total')+' length is <b>'+round(1-removed,4)+'</b>. With further steps the length tends to '+(recipe?'1/2.':'0.')
}
sliders('#mtCan',[['Steps',0,6,1,3]],n=>{deep=n;drawCan()})
bank('#mtCanKind',['Remove the middle third of each piece','Remove a gap of width 1/4ⁿ in step n'],k=>{recipe=k;drawCan()})
// Layers
let shape=0,layers=5
const order=[];{const left=Array.from({length:40},(_,i)=>i);let s=7;while(left.length){s=(s*1103+377)%7919;order.push(left.splice(s%left.length,1)[0])}}
const hill=x=>4*x*(1-x),mixed=x=>{const i=Math.min(39,Math.floor(x*40));return hill((order[i]+x*40-i)/40)}
function drawLay(){
 const f=shape?mixed:hill,n=layers,X=x=>70+530*x,Y=y=>282-222*y;let g=svgTag(12,20,'height','muted')+svgTag(600,334,'x','muted','end'),sum=0
 for(let i=0;i<=4;i++)g+=svgTag(62,Y(i/4)+5,round(i/4,2),'muted','end')+svgTag(X(i/4),304,round(i/4,2),'muted',i===4?'end':i?'middle':'start')
 for(let k=1;k<=n;k++){
  const t=k/n;sum+=Math.sqrt(Math.max(0,1-t))/n
  let from=-1;for(let i=0;i<=1600;i++){const x=i/1600,yes=i<1600&&f(x+1/3200)>t
   if(yes&&from<0)from=x
   if(!yes&&from>=0){g+='<rect x="'+X(from).toFixed(1)+'" y="'+Y(t).toFixed(1)+'" width="'+(530*(x-from)).toFixed(1)+'" height="'+(222/n).toFixed(1)+'" fill="var(--node)" stroke="var(--red)" stroke-width=".7"/>';from=-1}}
 }
 let d='',last=-1;for(let i=0;i<1600;i++){const x=(i+.5)/1600,j=shape?Math.floor(x*40):0;d+=(j===last?'L':'M')+X(x).toFixed(1)+' '+Y(f(x)).toFixed(1);last=j}
 $('#mtLayPlot').innerHTML=g+svgSeg(70,282,600,282,'ink',2)+'<path d="'+d+'" fill="none" stroke="var(--ink)" stroke-width="2.5"/>'
 $('#mtLayRead').innerHTML='The '+(n===1?'single layer has':n+' layers have')+' the total area <b>'+round(sum,4)+'</b>. It lies below the integral 2/3 ≈ 0.6667 by '+round(2/3-sum,4)+'. '+(shape?'Shuffling the strips changes the places and not the lengths, so the sum is the same as for the hill.':'')
}
sliders('#mtLay',[['Layers',1,60,1,5]],n=>{layers=n;drawLay()})
bank('#mtLayKind',['A hill','The same hill in 40 shuffled strips'],k=>{shape=k;drawLay()})
// Escaping area
let family=0,n0=2
const names=['A spike of height n on (0, 1/n)','A sheet of height 1/n on (0, n)','A block of height 1 on (n, n + 1)']
function drawEsc(){
 const n=n0,b=[[0,1/n,n],[0,n,1/n],[n,n+1,1]][family],env=[],top=Math.min(1.999,b[2])
 const box=[[b[0],0],[b[0],top]].concat(b[2]>2?[]:[[b[1],b[2]]]),e=x=>family===0?(x<1?Math.max(1,Math.floor(1/x-1e-9)):0):family===1?(x<1?1:1/(Math.floor(x+1e-9)+1)):(x>=1?1:0)
 for(let i=1;i<=2000;i++){const x=i/200;env.push([x,e(x)])}
 const right=[[b[1],top],[b[1],0]],pts=b[2]>2?[...box,[b[0],2.5],...right]:[...box,...right]
 plotChart('#mtEscPlot',[['block '+n,pts,'red'],['envelope',env,'ink']],[0,10,0,2],'x','height')
 $('#mtEscRead').innerHTML='Block '+n+' has the height '+(family===1?round(1/n,3):family===0?n:1)+' and the width '+(family===0?round(1/n,3):family===1?n:1)+'. <b>Its area is 1.</b> '+(['At a fixed x above 0 the height is 0 as soon as n reaches 1/x.','At a fixed x the height is 1/n once n exceeds x, and that tends to 0.','At a fixed x the height is 0 as soon as n exceeds x.'][family])+(b[2]>2?' The block is taller than the picture.':b[1]>10?' Part of the block lies beyond the picture.':'')
}
sliders('#mtEsc',[['n',1,12,1,2]],n=>{n0=n;drawEsc()})
bank('#mtEscKind',names,k=>{family=k;drawEsc()})
practice('#mtPractice',[
['The function f is 7 at every fraction in [0, 3] and 2 elsewhere. What is its Lebesgue integral over [0, 3]?','units of area',6,.01,'The fractions form a null set.','Only the value 2 counts, on the length 3.'],
['From [0, 1] remove an open gap of length 1/10, then two of length 1/100, then four of 1/1,000 and so on. What length remains?','units of length',.875,.001,'The gaps form a geometric series with the ratio 1/5.','(1/10)/(1 − 1/5) = 1/8 is removed.'],
['What is the limit of the integrals of n sin(x/n)/(x(1 + x²)) over x from 0 to ∞ as n → ∞?','units of area',1.5708,.002,'Look for the limit at a fixed x and for a function that dominates all of them.','|n sin(x/n)/x| ≤ 1, so 1/(1 + x²) dominates. The limit function is 1/(1 + x²), with the integral π/2.'],
['A nonnegative function on a space of measure 5 has the integral 12. At most how large is the set where it is at least 4?','units of measure',3,.01,'On this set the integral is at least 4 times its measure.','12/4 = 3.'],
['A measure on [0, 1] has the density 3x² with respect to length. What is the measure of [0, 1/2]?','units of measure',.125,.001,'Integrate the density.','(1/2)³ = 1/8.']])
})();
