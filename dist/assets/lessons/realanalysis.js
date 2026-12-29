'use strict';
;(function(){
const P=n=>commas(n)
// Tolerance game
let kind=0,tol=[.2]
const lists=[
 {name:'1 + 1/n',f:n=>1+1/n,L:1,box:[0,40,.5,2.1],N:e=>Math.floor(1/e+1e-9)+1},
 {name:'1 − 1/2 + 1/3 − … after n terms',f:n=>{let s=0;for(let k=1;k<=n;k++)s+=(k%2?1:-1)/k;return s},L:Math.log(2),box:[0,40,0,1.2],N:e=>{let s=0,last=0;for(let k=1;k<=1/e+3;k++){s+=(k%2?1:-1)/k;if(Math.abs(s-Math.log(2))>=e)last=k}return last+1}},
 {name:'1, −1, 1, −1, …',f:n=>n%2?1:-1,L:1,box:[0,40,-1.5,1.5]}]
function drawTol(){
 const l=lists[kind],e=tol[0],marks=[]
 for(let n=1;n<=40;n++)marks.push([n,l.f(n),'',Math.abs(l.f(n)-l.L)<e?'neg':'red'])
 plotChart('#raTolPlot',[['',[[0,l.L],[40,l.L]],'ink'],['limit ± ε',[[0,l.L+e],[40,l.L+e]],'muted'],['',[],'muted'],['',[[0,l.L-e],[40,l.L-e]],'muted']],l.box,'n','term n',marks)
 if(l.N){const N=l.N(e);$('#raTolRead').innerHTML='<b>N = '+P(N)+'.</b> From term '+P(N)+' on, every term lies within '+round(e,3)+' of '+(kind?'ln 2 ≈ 0.693':'1')+'. '+(N>40?'The picture ends before that place.':'')}
 else $('#raTolRead').innerHTML='<b>No N exists.</b> Every second term is −1, at a distance of 2 from the proposed limit 1. That is outside any tolerance up to 2, however late you begin.'
}
sliders('#raTol',[['Tolerance ε',.005,.5,.005,.2]],e=>{tol=[e];drawTol()})
bank('#raTolKind',lists.map(l=>l.name),k=>{kind=k;drawTol()})
// Rearranged series
sliders('#raOrder',[['Target',-1,2,.1,1.5],['Terms used',5,400,5,60]],(goal,n)=>{
 let odd=1,even=2,s=0,plus=0;const pts=[[0,0]]
 for(let i=1;i<=n;i++){if(s<=goal){s+=1/odd;odd+=2;plus++}else{s-=1/even;even+=2}pts.push([i,s])}
 const next=s<=goal?1/odd:1/even
 plotChart('#raOrderPlot',[['partial sum',pts,'red'],['target',[[0,goal],[n,goal]],'ink']],[0,n,-1.5,2.5],'terms used','sum')
 $('#raOrderRead').innerHTML='After '+n+' terms the sum is <b>'+round(s,4)+'</b>, at a distance of '+round(Math.abs(s-goal),4)+' from the target '+round(goal,1)+'. The rule has used '+plus+' positive and '+(n-plus)+' negative terms. The next term has the size '+round(next,4)+'.'
})
// Uniform convergence
let fam=0,uni=5
const fams=[
 {name:'Powers xⁿ',box:[0,1,0,1.2],f:(x,n)=>x**n,g:x=>x<1?0:1,area:n=>1/(n+1),gap:()=>1,say:'The largest gap between the curve and its limit stays <b>1</b>, because just before x = 1 the curve is still close to 1 while the limit is 0.'},
 {name:'A narrow spike',box:[0,1,0,4],f:(x,n)=>x<1/n?n*n*x:x<2/n?n*(2-n*x):0,g:()=>0,area:n=>n<2?.5:1,gap:n=>n},
 {name:'Small ripples sin(nx)/n',box:[0,6.283,-1.2,1.2],f:(x,n)=>Math.sin(n*x)/n,g:()=>0,area:()=>0,gap:n=>1/n}]
function drawUni(){
 const F=fams[fam],n=uni,[a,b]=F.box,pts=[],lim=[]
 for(let i=0;i<=1200;i++){const x=a+(b-a)*i/1200;pts.push([x,F.f(x,n)]);if(i<1200||fam)lim.push([x,F.g(x)])}
 plotChart('#raUniPlot',[['fₙ for n = '+n,pts,'red'],['limit',lim,'ink']],F.box,'x','height',fam===0?[[1,1,'','ink']]:[])
 $('#raUniRead').innerHTML=(fam===0?F.say+' The area under the curve is '+round(F.area(n),3)+'. It tends to 0, the area under the limit, although the convergence is not uniform.':fam===1?'The largest gap is <b>'+n+'</b> and grows with n. '+(n===1?'For n = 1 half of the spike lies beyond x = 1, so the area up to there is 0.500.':'The area under the curve is <b>1.000</b> for every n from 2 on, while the area under the limit is 0.'):'The largest gap is 1/n = <b>'+round(1/n,3)+'</b> and tends to 0. The convergence is uniform. The slope at 0 is 1 for every n, and the slope of the limit is 0.')
}
sliders('#raUni',[['n',1,40,1,5]],n=>{uni=n;drawUni()})
bank('#raUniKind',fams.map(f=>f.name),k=>{fam=k;drawUni()})
// Upper and lower sums
let sort=0,cut=8
const kinds=[{name:'x²',f:x=>x*x,hi:(a,b)=>b*b,lo:a=>a*a,I:'1/3 ≈ 0.3333'},{name:'A jump at 0.45',f:x=>x<.45?.3:.9,hi:(a,b)=>b>=.45-1e-12?.9:.3,lo:a=>a<.45-1e-12?.3:.9,I:'0.63'},{name:'1 at fractions, 0 elsewhere',hi:()=>1,lo:()=>0}]
function drawSum(){
 const K=kinds[sort],n=cut;let U=0,V=0,g=svgTag(12,20,'height','muted')+svgTag(600,334,'x','muted','end')
 const X=x=>70+530*x,Y=y=>282-222*y
 for(let i=0;i<=4;i++)g+=svgSeg(70,Y(i/4),600,Y(i/4),'line',1)+svgTag(62,Y(i/4)+5,round(i/4,2),'muted','end')+svgTag(X(i/4),304,round(i/4,2),'muted',i===4?'end':i?'middle':'start')
 for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,h=K.hi(a,b),l=K.lo(a,b);U+=h/n;V+=l/n
  g+='<rect x="'+X(a).toFixed(1)+'" y="'+Y(h).toFixed(1)+'" width="'+(530/n).toFixed(1)+'" height="'+(222*(h-l)).toFixed(1)+'" fill="var(--node)" stroke="var(--red)" stroke-width="'+(n>40?.6:1.2)+'"/><rect x="'+X(a).toFixed(1)+'" y="'+Y(l).toFixed(1)+'" width="'+(530/n).toFixed(1)+'" height="'+(222*l).toFixed(1)+'" fill="var(--soft)" stroke="var(--muted)" stroke-width="'+(n>40?.6:1.2)+'"/>'}
 if(sort===0){let d='';for(let i=0;i<=100;i++)d+=(i?'L':'M')+X(i/100).toFixed(1)+' '+Y(K.f(i/100)).toFixed(1);g+='<path d="'+d+'" fill="none" stroke="var(--ink)" stroke-width="3"/>'}
 else if(sort===1)g+=svgSeg(X(0),Y(.3),X(.45),Y(.3),'ink',3)+svgSeg(X(.45),Y(.9),X(1),Y(.9),'ink',3)
 else g+=svgSeg(X(0),Y(1),X(1),Y(1),'ink',3,'2 5')+svgSeg(X(0),Y(0),X(1),Y(0),'ink',3,'2 5')
 $('#raSumPlot').innerHTML=g
 $('#raSumRead').innerHTML='Upper sum '+round(U,4)+', lower sum '+round(V,4)+'. <b>The gap is '+round(U-V,4)+'.</b> '+(sort===2?'It stays 1 for every number of slices, so this function has no Riemann integral.':'It shrinks as slices are added, and the integral '+K.I+' lies between the sums.')
}
sliders('#raSum',[['Slices',1,100,1,8]],n=>{cut=n;drawSum()})
bank('#raSumKind',kinds.map(k=>k.name),k=>{sort=k;drawSum()})
// Repeated cosine
sliders('#raFix',[['Start',-3,3,.1,3],['Steps',1,40,1,8]],(x0,n)=>{
 const p=.7390851332151607,k=Math.sin(1);let x=x0;const pts=[[0,x0]]
 for(let i=1;i<=n;i++){x=Math.cos(x);pts.push([i,x])}
 const first=Math.cos(x0),second=Math.cos(first),bound=k**(n-1)/(1-k)*Math.abs(second-first)
 plotChart('#raFixPlot',[['value',pts,'red'],['fixed point',[[0,p],[n,p]],'ink']],[0,n,-3,3],'steps','value',n<=20?pts.map(([a,b])=>[a,b,'','red']):[])
 $('#raFixRead').innerHTML='After '+n+(n===1?' step':' steps')+' the value is <b>'+round(x,6)+'</b>. The fixed point is 0.739085, so the error is '+round(Math.abs(x-p),6)+'. '+(bound<1e-9?'The theorem promises 0 here, because the first two values agree.':'The theorem, applied from the first cosine on, promises an error of at most '+round(bound,6)+'.')
})
practice('#raPractice',[
['How many terms of 1 + 1/2 + 1/4 + 1/8 + … do you need so that the sum is within 0.001 of 2?','terms',11,0,'After n terms the distance to 2 is 1/2ⁿ⁻¹. Find the first n with 2ⁿ⁻¹ ≥ 1,000.','After 11 terms the distance is 1/1,024.'],
['The function f(x) = 3x − 5 is continuous. Which is the largest δ that keeps f(x) within 0.06 of f(2) whenever x is within δ of 2?','units of x',.02,.0005,'The distance between the values is 3 times the distance between the places.','3 × 0.02 = 0.06.'],
['Find the largest gap between fₙ(x) = x/(1 + n x²) and 0 on the whole real line for n = 25.','units of height',.1,.002,'Set the derivative to 0. The largest value sits at x = 1/√n.','The largest value is 1/(2√n) = 1/10. It tends to 0, so the convergence is uniform.'],
['A power series is the sum of n xⁿ/3ⁿ. What is its radius of convergence?','units of x',3,.01,'Compare neighboring terms. The factor n does not change the limit of the ratio.','The ratio of neighboring terms tends to |x|/3, which is below 1 exactly for |x| below 3.'],
['A map shrinks every distance at least by the factor 0.5. The first step moves the start by 8. What does the theorem promise at most for the distance to the fixed point after 6 steps?','units of distance',.25,.005,'Use kⁿ/(1 − k) × d with k = 0.5, n = 6 and d = 8.','0.5⁶/(1 − 0.5) × 8 = 0.015625 × 16 = 0.25.']])
})();
