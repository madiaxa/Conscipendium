'use strict';
;(function(){
// Screened charge in Born approximation, relative to the forward direction
sliders('#scBorn',[['Wave number k in units of μ',.1,5,.1,.2]],k=>{
 const a=[],b=[];for(let t=1;t<=180;t++){const q=2*k*Math.sin(t*Math.PI/360);a.push([t,-2*Math.log10(1+q*q)]);b.push([t,-4*Math.log10(q)])}
 plotChart('#scBornPlot',[['screened',a,'red'],['bare charge',b,'ink']],[0,180,-5,3],'angle in degrees','power of ten')
 const back=(1+4*k*k)**-2
 $('#scBornRead').innerHTML='Backward scattering is <b>'+(back>=.001?round(100*back,back>.1?0:2)+'%':round(100*back,3)+'%')+'</b> of forward scattering. The total cross section is <b>'+round(100/(1+4*k*k),1)+'%</b> of its value for a very slow beam.'
})
// Spherical Bessel functions up to order L. The first kind by downward steps, the second by upward ones.
function sph(x,L){
 const N=L+20+Math.ceil(x),a=Array(N+2).fill(0);a[N]=1e-30
 for(let l=N;l>0;l--)a[l-1]=(2*l+1)/x*a[l]-a[l+1]
 const j0=Math.sin(x)/x,j1=Math.sin(x)/x/x-Math.cos(x)/x,c=Math.abs(j0)>Math.abs(j1)?j0/a[0]:j1/a[1],n=[-Math.cos(x)/x,-Math.cos(x)/x/x-Math.sin(x)/x]
 for(let l=1;l<=L;l++)n[l+1]=(2*l+1)/x*n[l]-n[l-1]
 return [a.slice(0,L+2).map(v=>v*c),n]
}
// Partial cross sections of a square well in units of πR², from the continuity of the logarithmic derivative
function well(x0,k){
 const K=Math.hypot(k,x0),[J]=sph(K,8),[j,n]=sph(k,8),slope=(f,x,l)=>l*f[l]/x-f[l+1],out=[]
 for(let l=0;l<8;l++){const a=K*slope(J,K,l),b=J[l],t=(k*slope(j,k,l)*b-a*j[l]),u=(k*slope(n,k,l)*b-a*n[l]);out.push(4*(2*l+1)*t*t/(t*t+u*u)/k/k)}
 return out
}
sliders('#scWell',[['Strength of the well',1,5,.05,1]],x0=>{
 const a=[],b=[];for(let i=1;i<=120;i++){const k=i/20,s=well(x0,k);a.push([k,s.reduce((x,y)=>x+y)]);b.push([k,s[0]])}
 plotChart('#scWellPlot',[['all waves',a,'red'],['s wave alone',b,'ink']],[0,6,0,12],'kR','cross section')
 const slow=well(x0,.2).reduce((x,y)=>x+y)
 $('#scWellRead').innerHTML='Slow particles with kR = 0.2 see a cross section of <b>'+(slow<10?round(slow,2):commas(slow))+' πR²</b>. '+(slow<.05?'The well is almost invisible to them.':slow>12?'That is far more than the size of the well.':'')
})
// The wave at zero energy
sliders('#scLength',[['Strength of the well',.1,6,.01,.8]],x0=>{
 const a=1-Math.tan(x0)/x0,s=Math.sin(x0),c=x0*Math.cos(x0),u=[[0,0]],line=[]
 for(let i=1;i<=100;i++)u.push([i/100,Math.sin(x0*i/100)])
 for(let i=0;i<=600;i++){const r=1+i/100;if(r<=6)u.push([r,s+c*(r-1)])}
 for(let i=0;i<=1200;i++){const r=-6+i/100;line.push([r,s+c*(r-1)])}
 plotChart('#scLengthPlot',[['rψ',u,'red'],['line',line,'ink'],['',[[-6,0],[6,0]],'muted']],[-6,6,-1.5,1.5],'r','height',[[a,0,'','ink']])
 const n=Math.floor(x0/Math.PI+.5)
 $('#scLengthRead').innerHTML='a = <b>'+(Math.abs(a)<100?round(a,2):commas(a))+'</b> times the radius of the well. '+(Math.abs(a)>6?'The crossing lies outside the picture. ':'')+'The well holds <b>'+(n||'no')+'</b> bound state'+(n===1?'':'s')+' with ℓ = 0.'
})
// A resonance on a background
sliders('#scRes',[['Background phase in degrees',0,90,5,0],['Width Γ',.2,3,.1,1]],(d,w)=>{
 const f=e=>Math.sin(d*Math.PI/180+Math.atan2(w/2,-e))**2,pts=[];for(let i=0;i<=800;i++){const e=-5+i/80;pts.push([e,f(e)])}
 plotChart('#scResPlot',[['share of the limit',pts,'red'],['',[[0,0],[0,1]],'muted']],[-5,5,0,1],'energy from the resonance','')
 const at=d?w/2/Math.tan(d*Math.PI/180):null,top=d<90?-w/2*Math.tan(d*Math.PI/180):null
 $('#scResRead').innerHTML=(d===0?'A plain peak at the resonance.':d===90?'The background is as large as it can be, and the resonance is a hole in it.':'The cross section is 0 at the energy <b>'+round(at,2)+'</b> and reaches the limit at <b>'+round(top,2)+'</b>.')+' The phase rises by 180° in every case.'
})
// Two equal charges
const kinds=[['Distinguishable',0],['Bosons, spin 0',1],['Fermions, parallel spins',-1],['Fermions, unpolarized',-.5]]
let kind=0,eta=2
const mott=(t,C)=>{const s=Math.sin(t/2)**2,c=Math.cos(t/2)**2;return 1/s/s+1/c/c+2*C*Math.cos(eta*Math.log(s/c))/(s*c)}
function drawMott(){
 const a=[],b=[];for(let i=20;i<=160;i+=.5){const t=i*Math.PI/180;a.push([i,mott(t,kinds[kind][1])]);b.push([i,mott(t,0)])}
 plotChart('#scMottPlot',[[kind?'these particles':'counts',a,'red'],...(kind?[['distinguishable',b,'ink']]:[])],[0,180,0,60],'angle in degrees','counting rate')
 $('#scMottRead').innerHTML='At 90° the value is <b>'+round(mott(Math.PI/2,kinds[kind][1]),0)+'</b>, compared with 8 for distinguishable particles.'
}
sliders('#scMott',[['Strength of the repulsion',0,10,.5,2]],e=>{eta=e;drawMott()})
bank('#scMottKind',kinds.map(k=>k[0]),i=>{kind=i;drawMott()})
practice('#scPractice',[
['A foil has 2 × 10²⁵ nuclei per square meter. It removes 5% of a beam. How large is the cross section of one nucleus?','barn',25.6,.7,'One barn is 10⁻²⁸ m². The part that remains is e^(−σN).','−ln 0.95/(2 × 10²⁵ m⁻²) = 2.56 × 10⁻²⁷ m².'],
['An electron with 100 eV has the wave number 51.2 per nanometer. The target has a radius of 0.1 nm. Up to about which ℓ do you need partial waves?','units',5,.5,'Compare ℓ with kR.','kR = 5.1, so the waves up to ℓ = 5 matter, and one or two more give small corrections.'],
['Slow particles meet a hard sphere of radius 0.3 nm. What is the cross section?','square nanometers',1.131,.01,'For slow particles δ₀ = −kR, and the shadow does not count.','4π × 0.09 nm² = 1.13 nm².'],
['Slow identical bosons have the scattering length 5 nm. What is their cross section?','square nanometers',628,3,'Both amplitudes add, which doubles the result for distinguishable particles.','8πa² = 628 nm².'],
['The scattering length of a neutron and a proton with parallel spins is 5.42 fm. Estimate the binding energy of the deuteron from ħ²/(mₙa²), with ħ²/mₙ = 41.5 MeV fm².','MeV',1.413,.02,'Insert the square of the length.','41.5/29.4 = 1.41 MeV. The measured value is 2.22 MeV, since the range of the force is not small compared with a.'],
['How large can the s wave part of a cross section be at k = 2 per nanometer?','square nanometers',3.142,.02,'The sine squared is at most 1.','4π/k² = 3.14 nm².']])
})();
