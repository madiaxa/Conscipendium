'use strict';
;(function(){
 const sum=a=>a.reduce((s,x)=>s+x,0),mean=a=>sum(a)/a.length
 const center=a=>a.map(x=>x-mean(a)),dot=(x,y)=>sum(x.map((a,i)=>a*y[i]))
 function fit(x,y){
  const u=center(x),v=center(y),xx=dot(u,u),xy=dot(u,v),yy=dot(v,v)
  return {r:xy/Math.sqrt(xx*yy),b:xy/xx,a:mean(y)-mean(x)*xy/xx}
 }
 const fmt=x=>Number.isFinite(x)?round(x,3):'undefined'
 const base=[10,8,13,9,11,14,6,4,12,7,5]
 const data=[
 [[16,18,20,22,24],[14,11,10,11,14]],
 [[20,22,24],[10,11,14]],
 [[16,18,20,22,24],[11,11,11,11,11]],
 [base,[8.04,6.95,7.58,8.81,8.33,9.96,7.24,4.26,10.84,4.82,5.68]],
 [base,[9.14,8.14,8.74,8.77,9.26,8.1,6.13,3.1,9.13,7.26,4.74]],
 [base,[7.46,6.77,12.74,7.11,7.81,8.84,6.08,5.39,8.15,6.42,5.73]],
 [[8,8,8,8,8,8,8,19,8,8,8],[6.58,5.76,7.71,8.84,8.47,7.04,5.25,12.5,5.56,7.91,6.89]]]
 bank('#relCases',['All days','Warm half','Flat bill','Anscombe I','II','III','IV'],i=>{
  const [x,y]=data[i],{r,a,b}=fit(x,y),daily=i<3
  const X=v=>50+320*(daily?(v-16)/8:v/20),Y=v=>230-200*(daily?(v-9)/6:v/15)
  const label=(x,y,t)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="15" fill="var(--ink)">'+t+'</text>'
  let s=label(205,18,daily?'Bill (units)':'y')+label(213,276,daily?'Outdoor temperature (°C)':'x')
  for(let j=0;j<=4;j++)s+=label(50+j*80,252,daily?16+2*j:5*j)
  for(let j=0;j<=3;j++)s+=label(28,235-200*j/3,daily?9+2*j:5*j)+'<path d="M50 '+(230-200*j/3)+'h320" stroke="var(--line)"/>'
  const l=Math.min(...x),h=Math.max(...x)
  s+='<path d="M50 30V230H370" fill="none" stroke="var(--ink)"/><path stroke="var(--neg)" stroke-width="2" stroke-dasharray="6 3" d="M'+X(l)+' '+Y(a+b*l)+'L'+X(h)+' '+Y(a+b*h)+'"/>'
  $('#relPlot').innerHTML=s+x.map((v,j)=>'<circle cx="'+X(v)+'" cy="'+Y(y[j])+'" r="5" fill="var(--red)"><title>'+v+', '+y[j]+'</title></circle>').join('')
  $('#relScore').textContent=x.length+' pairs · r = '+fmt(r)+' · slope = '+fmt(b)+' · intercept = '+fmt(a)+(i===2?' · No spread in bills.':'')
 })
 const ranks=a=>a.map(x=>1+a.filter(v=>v<x).length+(a.filter(v=>v===x).length-1)/2)
 sliders('#relRank',[['Fourth score',1,100,1,100]],v=>{
  const x=[1,2,3,4],y=[1,2,4,v],z=ranks(y)
  let c=0,d=0
  y.forEach((w,i)=>y.slice(i+1).forEach(t=>{c+=+(w<t);d+=+(w>t)}))
  $('#relRankRead').textContent='Scores '+y.join(', ')+' · ranks '+z.join(', ')+' · Pearson '+fmt(fit(x,y).r)+' · Spearman '+fmt(fit(x,z).r)+' · Kendall τ-b '+fmt((c-d)/Math.sqrt(6*(c+d)))+' ('+c+' concordant, '+d+' discordant, '+(6-c-d)+' tied).'
 })
 sliders('#relRange',[['Spread of x (hours)',.1,5,.1,3],['Noise spread (units)',0,6,.5,3]],(s,n)=>{
  $('#relRangeRead').textContent='Slope 2 · signal variance '+fmt(4*s*s)+' · noise variance '+fmt(n*n)+' · ρ = '+fmt(2*s/Math.hypot(2*s,n))
 })
 sliders('#relMatrix',[['Common correlation',-1,1,.05,-.8]],r=>{
  const v=3+6*r
  $('#relMatrixRead').textContent='Variance of sum = '+fmt(v)+(v<0?' · Impossible. Move toward −0.5.':r===1||v===0?' · Valid but singular.':' · Positive definite.')
 })
 sliders('#relCI',[['Sample r',-.95,.95,.05,.5],['Independent pairs',5,300,1,30]],(r,n)=>{
  const z=Math.atanh(r),w=1.96/Math.sqrt(n-3)
  $('#relCIRead').textContent='Approximate 95% interval from '+fmt(Math.tanh(z-w))+' to '+fmt(Math.tanh(z+w))+(n<15?' · Small sample. Prefer exact limits.':'')
 })
})();
