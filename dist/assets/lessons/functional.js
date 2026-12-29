'use strict';
;(function(){
// Three norms of a spike
sliders('#fnNorm',[['Height',.5,12,.5,4],['Width',.01,1,.01,.5]],(h,w)=>{
 plotChart('#fnNormPlot',[['spike',[[0,0],[.5-w/2,0],[.5,h],[.5+w/2,0],[1,0]],'red']],[0,1,0,12],'x','height')
 $('#fnNormRead').innerHTML='Largest value <b>'+round(h,1)+'</b>, area <b>'+round(h*w/2,3)+'</b>, root of the integral of the square <b>'+round(h*Math.sqrt(w/3),3)+'</b>.'
})
// Weak convergence
let tool=0,waves=3
const tools=[['A smooth hill',x=>x*(Math.PI-x)/2.4674*.8],['A step at 2',x=>x<2?.8:0]]
function drawWeak(){
 const n=waves,c=Math.sqrt(2/Math.PI),g=tools[tool][1],a=[],b=[];let s=0;const N=20000
 for(let i=0;i<=1200;i++){const x=Math.PI*i/1200;a.push([x,c*Math.sin(n*x)]);b.push([x,g(x)])}
 for(let i=0;i<N;i++){const x=Math.PI*(i+.5)/N;s+=c*Math.sin(n*x)*g(x)*Math.PI/N}
 plotChart('#fnWeakPlot',[['wave '+n,a,'red'],['instrument',b,'ink']],[0,3.1416,-1,1],'x','height')
 $('#fnWeakRead').innerHTML='The overlap is <b>'+round(Math.abs(s)<5e-6?0:s,4)+'</b>. The norm of the wave is <b>1</b>, as for every n.'+(!tool&&n%2===0?' Here the two halves cancel exactly, because the hill is symmetric.':'')
}
sliders('#fnWeak',[['Number of the wave n',1,40,1,3]],n=>{waves=n;drawWeak()})
bank('#fnWeakKind',tools.map(t=>t[0]),k=>{tool=k;drawWeak()})
// Undo a blur. The block is 1 between 2 and 4 on a circle of length 2π.
const sign=[];{let s=11;for(let i=0;i<200;i++){s=(s*75+74)%65537;sign.push(s%2?1:-1)}}
sliders('#fnBlur',[['Waves used',0,40,1,10],['Size of the error 10⁻ᵏ with k',1,8,1,4]],(n,k)=>{
 const e=10**-k,A=j=>(Math.sin(4*j)-Math.sin(2*j))/(Math.PI*j),B=j=>(Math.cos(2*j)-Math.cos(4*j))/(Math.PI*j),grow=j=>Math.exp(.02*j*j)
 const a=[],b=[];let miss=0
 for(let i=0;i<=800;i++){const x=2*Math.PI*i/800;let v=1/Math.PI;for(let j=1;j<=n;j++){const g=e*grow(j);v+=(A(j)+sign[2*j]*g)*Math.cos(j*x)+(B(j)+sign[2*j+1]*g)*Math.sin(j*x)}
  const f=x>=2&&x<=4?1:0;a.push([x,v]);b.push([x,f]);if(i<800)miss+=(v-f)**2/800}
 miss=Math.sqrt(miss);const amp=e*grow(Math.max(1,n))
 plotChart('#fnBlurPlot',[['restored',a,'red'],['original',b,'ink']],[0,6.2832,-.5,1.5],'x','height')
 $('#fnBlurRead').innerHTML='The average miss (root mean square) is <b>'+(miss<100?round(miss,3):commas(miss))+'</b>.'+(n===0?' Only the average height is used.':' In wave '+n+' the error has been enlarged '+(grow(n)<100?round(grow(n),1):commas(grow(n)))+' times, to '+(amp<.0001?'less than 0.0001':amp<100?round(amp,4):commas(amp))+'.')
})
// Almost eigenvectors
sliders('#fnSpec',[['Place t',-.5,1.5,.05,.4],['Width of the block',.02,.6,.02,.3]],(t,w)=>{
 const c=Math.min(1-w/2,Math.max(w/2,t)),miss=Math.sqrt((c-t)**2+w*w/12),h=1/Math.sqrt(w),X=x=>180+260*x,Y=y=>240-26*y
 let g=svgSeg(20,240,600,240,'muted',2)+svgSeg(X(0),240,X(1),240,'ink',5)+svgTag(X(0),266,'0','muted','middle')+svgTag(X(1),266,'1','muted','middle')
 g+='<rect x="'+X(c-w/2).toFixed(1)+'" y="'+Y(h).toFixed(1)+'" width="'+(260*w).toFixed(1)+'" height="'+(26*h).toFixed(1)+'" fill="var(--node)" stroke="var(--red)" stroke-width="2.5"/>'
 g+=svgSeg(X(t),40,X(t),240,'ink',2.5,'6 5')+svgTag(X(t),30,'t = '+round(t,2),'ink','middle')+svgTag(20,292,'The block has the height '+round(h,2)+' and the norm 1.','muted')
 $('#fnSpecPlot').innerHTML=g
 const near=Math.max(0,-t,t-1)
 $('#fnSpecRead').innerHTML='The error is <b>'+round(miss,3)+'</b>. '+(near>1e-9?'Outside the interval it can never fall below '+round(near,2)+', the distance from t to the interval. So t is not in the spectrum.':'With a narrower block it comes as close to 0 as you like. So t is in the spectrum, although no function is an exact eigenvector.')
})
practice('#fnPractice',[
['In ℝ³ take the vector (2, −3, 6). By how much does its 1-norm exceed its Euclidean norm?','units',4,.01,'The 1-norm adds the sizes. The Euclidean norm is the root of the sum of squares.','11 − 7 = 4.'],
['The operator T multiplies functions in L²[0, 1] by 3x − 1. What is its norm?','units',2,.01,'Look for the largest size of the factor on [0, 1].','|3x − 1| is largest at x = 1, where it is 2.'],
['Let P be the orthogonal projection onto a closed subspace, ‖x‖ = 13 and ‖Px‖ = 5. How far is x from the subspace?','units',12,.01,'x − Px is at a right angle to Px.','√(169 − 25) = 12.'],
['A contraction operator satisfies ‖K‖ = 0.8. How large can the solution of x = y + Kx be at most if ‖y‖ = 3?','units',15,.05,'Sum the series y + Ky + K²y + …','3/(1 − 0.8) = 15.'],
['The operator (Tx)(t) = ∫ t s x(s) ds, with s from 0 to 1, has one eigenvalue that is not 0. Which?','units',.3333,.002,'Every value of T is a multiple of the function t. Insert x(s) = s.','T sends t to t × ∫ s² ds = t/3.']])
})();
