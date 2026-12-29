'use strict';
;(function(){
// Complex numbers are pairs [real, imaginary].
const mul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]],plus=(a,b)=>[a[0]+b[0],a[1]+b[1]],times=(a,k)=>[a[0]*k,a[1]*k]
const over=(a,b)=>{const d=b[0]**2+b[1]**2;return [(a[0]*b[0]+a[1]*b[1])/d,(a[1]*b[0]-a[0]*b[1])/d]}
const power=(n,s,t)=>{const r=n**-s,l=t*Math.log(n);return [r*Math.cos(l),-r*Math.sin(l)]}
// Euler–Maclaurin summation: a finite sum, an integral for the tail and three corrections.
function zeta(s,t){
 const N=Math.ceil(Math.abs(t))+20,S=[s,t]
 let v=[0,0]
 for(let n=1;n<N;n++)v=plus(v,power(n,s,t))
 const last=power(N,s,t)
 v=plus(v,plus(over(times(last,N),[s-1,t]),times(last,.5)))
 let c=mul(S,times(last,1/N))
 v=plus(v,times(c,1/12))
 c=times(mul(mul(c,[s+1,t]),[s+2,t]),1/N**2);v=plus(v,times(c,-1/720))
 c=times(mul(mul(c,[s+3,t]),[s+4,t]),1/N**2);return plus(v,times(c,1/30240))
}
const angle=t=>t/2*Math.log(t/(2*Math.PI))-t/2-Math.PI/8+1/(48*t)+7/(5760*t**3)
function hardy(t){const z=zeta(.5,t),a=angle(t);return z[0]*Math.cos(a)-z[1]*Math.sin(a)}
const show=z=>round(z[0],3)+(z[1]<0?' − ':' + ')+round(Math.abs(z[1]),3)+'i'
sliders('#ztWalk',[['Horizontal part σ',.3,3,.05,2],['Vertical part t',0,40,.1,0],['Number of terms',2,200,1,40]],(s,t,n)=>{
 const pts=[[0,0]];let v=[0,0]
 for(let k=1;k<=n;k++){v=plus(v,power(k,s,t));pts.push(v)}
 const pole=Math.abs(s-1)<1e-9&&t===0,goal=pole?null:zeta(s,t),all=goal?[...pts,goal]:pts
 const xs=all.map(p=>p[0]),ys=all.map(p=>p[1]),mx=(Math.max(...xs)+Math.min(...xs))/2,my=(Math.max(...ys)+Math.min(...ys))/2
 const k=Math.min(520/Math.max(Math.max(...xs)-Math.min(...xs),.5),270/Math.max(Math.max(...ys)-Math.min(...ys),.5)),X=x=>310+(x-mx)*k,Y=y=>170-(y-my)*k
 let g=svgSeg(20,Y(0),600,Y(0),'line',1)+svgSeg(X(0),20,X(0),320,'line',1)
 g+='<path d="M'+pts.map(p=>X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('L')+'" fill="none" stroke="var(--red)" stroke-width="2.5" stroke-linejoin="round"/><circle cx="'+X(0).toFixed(1)+'" cy="'+Y(0).toFixed(1)+'" r="5" fill="var(--ink)"/>'
 if(goal)g+='<circle cx="'+X(goal[0]).toFixed(1)+'" cy="'+Y(goal[1]).toFixed(1)+'" r="8" fill="none" stroke="var(--neg)" stroke-width="3"/>'
 g+=svgTag(20,20,'dot: start','ink')+svgTag(600,20,'ring: ζ(s)','neg','end')
 $('#ztWalkPlot').innerHTML=g
 $('#ztWalkRead').innerHTML='After '+n+' terms you stand at '+show(v)+'. '+(goal?'<b>ζ(s) = '+show(goal)+'.</b> '+(s>1?'The walk settles there.':'The walk does not settle. The ring marks the continued function.'):'<b>There is no value at s = 1.</b> The walk grows without end.')
})
const heights=[14.134725,21.022040,25.010858,30.424876,32.935062,37.586178,40.918719,43.327073,48.005151,49.773832,52.970321,56.446248,59.347044,60.831779,65.112544,67.079811,69.546402,72.067158,75.704691,77.144840,79.337375,82.910381,84.735493,87.425275,88.809111,92.491899,94.651344,95.870634,98.831194,101.317851]
sliders('#ztLine',[['Height t',12,90,.1,18]],t=>{
 const pts=[];for(let i=0;i<=240;i++){const x=t-10+i/12;pts.push([x,hardy(x)])}
 const top=Math.max(2,Math.ceil(Math.max(...pts.map(p=>Math.abs(p[1]))))),v=hardy(t),inside=heights.filter(h=>Math.abs(h-t)<=10)
 plotChart('#ztLinePlot',[['Z(t)',pts,'red'],['',[[t-10,0],[t+10,0]],'ink']],[t-10,t+10,-top,top],'height t','Z',[[t,v,'you are here','ink'],...inside.map(h=>[h,0,'','neg'])])
 const near=heights.slice().sort((a,b)=>Math.abs(a-t)-Math.abs(b-t))[0]
 $('#ztLineRead').innerHTML='Z('+round(t,1)+') = '+round(v,3)+'. The curve crosses zero '+inside.length+' times in this window. <b>The nearest zero has t ≈ '+round(near,3)+'.</b>'
})
const isPrime=n=>{if(n<2)return false;for(let d=2;d*d<=n;d++)if(n%d===0)return false;return true}
const weight=n=>{for(let p=2;p<=n;p++)if(n%p===0){while(n%p===0)n/=p;return n===1?Math.log(p):0}return 0}
function waves(x,k){
 let v=x-Math.log(2*Math.PI)-.5*Math.log(1-1/(x*x))
 for(const h of heights.slice(0,k)){const a=h*Math.log(x);v-=2*Math.sqrt(x)*(.5*Math.cos(a)+h*Math.sin(a))/(.25+h*h)}
 return v
}
sliders('#ztWave',[['Pairs of zeros',0,30,1,0],['Largest x',20,100,10,40]],(k,end)=>{
 const stairs=[[2,0]],smooth=[];let sum=0
 for(let n=2;n<=end;n++){stairs.push([n,sum]);sum+=weight(n);stairs.push([n,sum])}
 for(let i=0;i<=600;i++){const x=2+(end-2)*i/600;smooth.push([x,waves(x,k)])}
 plotChart('#ztWavePlot',[['ψ(x)',stairs,'neg'],['waves',smooth,'red']],[2,end,-2,end+4],'x','weighted count')
 let miss=0,m=0;for(let x=2.5;x<end;x++){let s=0;for(let n=2;n<x;n++)s+=weight(n);miss+=Math.abs(s-waves(x,k));m++}
 $('#ztWaveRead').innerHTML='<b>With '+k+(k===1?' pair':' pairs')+' of zeros the curve misses the staircase by '+round(miss/m,2)+' on average.</b> This is measured halfway between whole numbers.'
})
let modulus=23,curve=null
sliders('#ztCurve',[['A',-5,5,1,-1],['B',-5,5,1,3]],(A,B)=>{
 curve=()=>{
  const p=modulus,mod=v=>((v%p)+p)%p,pts=[]
  for(let x=0;x<p;x++)for(let y=0;y<p;y++)if(mod(y*y-(x*x*x+A*x+B))===0)pts.push([x,y])
  const bad=mod(4*A*A*A+27*B*B)===0,n=pts.length+1,a=p+1-n,lim=2*Math.sqrt(p),s=270/p,X=v=>455+130*v/lim
  let g='<rect x="20" y="25" width="270" height="270" fill="none" stroke="var(--line)"/>'
  for(const [x,y] of pts)g+='<circle cx="'+(20+(x+.5)*s).toFixed(1)+'" cy="'+(295-(y+.5)*s).toFixed(1)+'" r="'+Math.min(8,s*.38).toFixed(1)+'" fill="var(--red)"/>'
  g+=svgTag(155,318,'x from 0 to '+(p-1),'muted','middle')+svgSeg(325,160,585,160,'ink',2)+svgSeg(325,145,325,175,'neg',4)+svgSeg(585,145,585,175,'neg',4)+svgSeg(455,152,455,168,'muted',2)+svgTag(325,200,'−2√p','neg','middle')+svgTag(585,200,'2√p','neg','middle')+svgTag(455,200,'0','muted','middle')
  if(!bad)g+='<circle cx="'+X(a).toFixed(1)+'" cy="160" r="9" fill="var(--red)"/>'+svgTag(X(a),135,'a = '+String(a).replace('-','−'),'red','middle')
  $('#ztCurvePlot').innerHTML=g
  $('#ztCurveRead').innerHTML=bad?'<b>Modulo '+p+' this curve has a sharp point or a crossing.</b> The theorem does not apply. Change A or B.':n+' points, where p + 1 = '+(p+1)+'. <b>The deviation a = '+String(a).replace('-','−')+' stays within ±2√p = ±'+round(lim,2)+'.</b>'
 }
 curve()
})
const moduli=[5,7,11,13,17,23,31,37]
bank('#ztCurvePrime',moduli.map(p=>'p = '+p),i=>{modulus=moduli[i];curve()},5)
// Derivatives of the lemniscate sine at 0, from sl″ = −2 sl³, in exact whole numbers.
const top=81,A=Array(top+3).fill(0n)
A[1]=1n
{const sq=[];let c=[1n]
 for(let k=0;k<=top;k++){
  let s=0n;for(let i=0;i<=k;i++)if(A[i]&&A[k-i])s+=c[i]*A[i]*A[k-i]
  sq[k]=s
  let q=0n;for(let i=0;i<=k;i++)if(sq[i]&&A[k-i])q+=c[i]*sq[i]*A[k-i]
  A[k+2]=-2n*q
  c=Array.from({length:k+2},(_,i)=>(i?c[i-1]:0n)+(i<=k?c[i]:0n))
 }
}
const loga=n=>{const s=String(n<0n?-n:n);return Math.log(Number(s.slice(0,15)))+Math.max(0,s.length-15)*Math.LN10}
sliders('#ztLem',[['Order a of the derivative',5,top,4,13]],a=>{
 const n=A[a],rows=[];let forced=0,exact=0
 for(let p=3;p<=a;p+=4)if(isPrime(p)){
  const must=Math.floor(a*p/(p*p-1));let real=0,x=n;while(x%BigInt(p)===0n){x/=BigInt(p);real++}
  forced+=must*Math.log(p);if(real===must)exact++
  rows.push([p,must,real])
 }
 $('#ztLemRows').innerHTML=rows.map(r=>'<tr><td>'+r[0]+'</td><td>'+r[1]+'</td><td>'+r[2]+'</td></tr>').join('')
 const s=String(n<0n?-n:n),text=(n<0n?'−':'')+(s.length<19?s.replace(/\B(?=(\d{3})+$)/g,','):s.slice(0,6)+'… with '+s.length+' digits')
 $('#ztLemRead').innerHTML='The derivative of order '+a+' is '+text+'. <b>The guaranteed divisors make up '+Math.round(100*forced/loga(n))+'% of its logarithm.</b> The guarantee is exact for '+exact+' of '+rows.length+(rows.length===1?' prime.':' primes.')
})
let cost=1,balance=null
bank('#ztRootCost',['Middle cost like m','Middle cost like m²'],i=>{cost=i+1;if(balance)balance()})
sliders('#ztRoot',[['Exponent u of the chain length',0,1,.01,.2]],u=>{
 balance=()=>{
  const worst=Math.max(1-u,cost*u),best=1/(1+cost)*cost,line=[],up=[]
  for(let i=0;i<=100;i++){line.push([i/100,1-i/100]);up.push([i/100,cost*i/100])}
  plotChart('#ztRootPlot',[['ends, x/m',line,'neg'],[cost===1?'middle, m':'middle, m²',up,'red']],[0,1,0,cost],'u in m = xᵘ','exponent of x',[[u,worst,'larger cost','ink']])
  $('#ztRootRead').innerHTML='The larger cost is x to the power '+round(worst,2)+'. '+(worst>=1?'This says nothing new about the zeros.':'<b>It would exclude zeros with real part above '+round(worst,2)+'.</b>')+(Math.abs(worst-best)<1e-9?' This is the best possible choice of m'+(cost===1?', and it gives the Riemann hypothesis.':' at this cost.'):cost===2?' The exact minimum is 2/3 at u = 1/3.':'')
 }
 balance()
})
// Integrability of the majorant at a proposed zero. Work in hundredths at equality.
sliders('#ztGap',[['Proposed real part u',.50,.99,.01,.60],['Error exponent θ',.50,.99,.01,.55]],(u,theta)=>{
 const gap=(Math.round(100*u)-Math.round(100*theta))/100
 const exponent=(1+gap).toFixed(2)
 const bound='After dividing out C, the bound on the integrand is 1/x<sup>'+exponent+'</sup>. '
 const result=gap>0
  ? '<b>The bound is integrable.</b> Its integral from 1 to infinity is 1/(u − θ) ≈ '+round(1/gap,2)+'. The assumed estimate excludes a zero with this real part.'
  : '<b>This test is inconclusive.</b> '+(gap===0?'The integral of 1/x grows like ln x.':'The integral of this bound grows like x<sup>'+(-gap).toFixed(2)+'</sup>.')+' A divergent upper bound tells us nothing about convergence of the actual integral.'
 $('#ztGapRead').innerHTML=bound+result
})
// Count all lattice points first. No primality test or list of primes enters the extraction.
function extractGaussian(limit){
 const points=Array.from({length:limit+1},()=>[])
 const radius=Math.floor(Math.sqrt(limit))
 for(let a=-radius;a<=radius;a++)for(let b=-radius;b<=radius;b++){
  const n=a*a+b*b
  if(n>0&&n<=limit)points[n].push([a,b])
 }
 const counts=points.map(row=>row.length/4)
 const remaining=counts.slice(),primes=Array(limit+1).fill(0)
 for(let n=2;n<=limit;n++){
  primes[n]=remaining[n]
  // Descending order keeps the input coefficient at j/n intact for this pass.
  for(let copy=0;copy<primes[n];copy++){
   for(let j=Math.floor(limit/n)*n;j>=n;j-=n)remaining[j]-=remaining[j/n]
  }
 }
 return {points,counts,primes}
}
function gaussianLabel([a,b]){
 const real=String(a).replace('-','−')
 if(!b)return real
 const imag=(Math.abs(b)===1?'':Math.abs(b))+'i'
 return (a?real+(b<0?' − ':' + '):b<0?'−':'')+imag
}
sliders('#ztExtract',[['Largest norm to include',2,100,1,25]],limit=>{
 const {points,counts,primes}=extractGaussian(limit)
 let total=0,rows=''
 for(let n=2;n<=limit;n++){
  if(!counts[n])continue
  total+=primes[n]
  const elements=primes[n]?points[n].map(gaussianLabel).join(', '):'None'
  rows+='<tr><th scope="row">'+n+'</th><td>'+counts[n]+'</td><td>'+primes[n]+'</td><td>'+elements+'</td></tr>'
 }
 $('#ztExtractRows').innerHTML=rows
 const summary=counts[limit]===0?'There are no points at norm '+limit+'.'
  : primes[limit]?'Norm '+limit+' contributes '+4*primes[limit]+' prime elements.'
  :'Every class at norm '+limit+' is a product of smaller factors.'
 $('#ztExtractRead').innerHTML='<b>'+total+(total===1?' prime class':' prime classes')+' and '+4*total+' prime elements through norm '+limit+'.</b> '+summary
})
// Gaussian primes and the zeros of the Gaussian zeta function ζ(s)L(s, χ₄). Heights of zeros computed separately with mpmath.
{
const fromZeta=[14.134725,21.022040,25.010858],fromL=[6.020949,10.243770,12.988098,16.342607,18.291993,21.450611,23.278377,25.728756,28.359634,29.656384]
const gPrime=(a,b)=>a&&b?isPrime(a*a+b*b):(a||b)?isPrime(Math.abs(a||b))&&Math.abs(a||b)%4===3:false
const views=[{x:[-24,8],y:[-12,12]},{x:[-6,6],y:[0,30]}]
let view=0,redraw=null
bank('#ztGaussView',['Near the origin','Up the strip'],i=>{view=i;if(redraw)redraw()})
sliders('#ztGauss',[['Largest norm of a Gaussian prime',2,600,1,50]],N=>{
 redraw=()=>{
  const v=views[view],[x0,x1]=v.x,[y0,y1]=v.y,X=x=>40+560*(x-x0)/(x1-x0),Y=y=>370-340*(y-y0)/(y1-y0),inside=(x,y)=>x>=x0&&x<=x1&&y>=y0&&y<=y1
  let g=svgSeg(X(x0),Y(0),X(x1),Y(0),'line',1)+svgSeg(X(0),Y(y0),X(0),Y(y1),'line',1)+svgSeg(X(1),Y(y0),X(1),Y(y1),'line',1,'4 4')
  const primes=[],hits=[],R=Math.floor(Math.sqrt(N))
  for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++)if(a*a+b*b<=N&&gPrime(a,b)){primes.push([a,b]);if(b===0&&a<0)hits.push(a)}
  for(const [a,b] of primes)if(inside(a,b))g+='<circle cx="'+X(a).toFixed(1)+'" cy="'+Y(b).toFixed(1)+'" r="4.5" fill="var(--red)"/>'
  const zeros=[];for(let n=1;n<=24;n++)zeros.push([-n,0]);for(const t of [...fromZeta,...fromL])zeros.push([.5,t],[.5,-t])
  for(const [a,b] of zeros)if(inside(a,b))g+='<circle cx="'+X(a).toFixed(1)+'" cy="'+Y(b).toFixed(1)+'" r="8" fill="none" stroke="var(--neg)" stroke-width="2.5"/>'
  g+=svgTag(40,22,'dots: Gaussian primes','red','start')+svgTag(600,22,'rings: zeros','neg','end')+svgTag(X(1)+4,Y(y1)+16,'Re s = 1','muted','start')
  $('#ztGaussPlot').innerHTML=g
  const list=hits.sort((p,q)=>q-p).map(a=>String(a).replace('-','−'))
  $('#ztGaussRead').innerHTML='There are '+commas(primes.length)+' Gaussian primes with norm up to '+commas(N)+'. <b>'+(list.length?list.length+' of them '+(list.length===1?'is a zero':'are zeros')+': '+list.join(', ')+'.':'None of them is a zero.')+'</b> '+(view?'The zeros shown all have real part 1/2. Every zero in the strip has real part strictly between 0 and 1, so none is a Gaussian integer.':'Every negative whole number is a zero, but only the negatives of primes ≡ 3 (mod 4) are Gaussian primes.')
 }
 redraw()
})
}
})();
