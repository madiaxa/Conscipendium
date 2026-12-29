'use strict';
;(function(){
const {PI,sqrt,log,exp,abs,log10}=Math,a0=1/137.035999177
const sci=v=>v.toExponential(1).replace(/e([-+])(\d+)/,(_,s,n)=>' × 10<sup>'+(s==='-'?'−':'')+n+'</sup>')
const run=(a,b,n,f)=>Array.from({length:n+1},(_,i)=>{const x=a+(b-a)*i/n;return [x,f(x)]})
// One loop of the four-point coupling. Measured at E = 1, predicted at E = 10
const c=3/32/PI/PI,bare=(l,n)=>{const L=2*n*log(10);return (1-sqrt(1-4*c*L*l))/(2*c*L)},pred=(l,n)=>l+c*bare(l,n)**2*2*log(10)
sliders('#reCut',[['Cutoff Λ = 10ⁿ with n',2,8,1,3],['Measured coupling λ',.1,.6,.05,.5]],(n,l)=>{
 plotChart('#reCutPlot',[['bare coupling λ₀',run(2,8,60,x=>bare(l,x)),'neg'],['prediction',run(2,8,60,x=>pred(l,x)),'red']],[2,8,0,1],'n, the power of ten of Λ','coupling',[[n,bare(l,n),'','neg'],[n,pred(l,n),'','red']])
 $('#reCutRead').innerHTML='The bare coupling must be '+round(bare(l,n),4)+', which is '+round(100*(bare(l,n)/l-1),1)+'% above the measured one. The prediction for E = 10 is <b>'+round(pred(l,n),4)+'</b>. The formula without a cutoff gives '+round(l+c*l*l*2*log(10),4)+'.'
})
// Vacuum polarization of one charged fermion for spacelike momentum
const loop=(Q,m)=>{let s=0;const n=120;for(let i=0;i<n;i++){const x=(i+.5)/n,y=x*(1-x);s+=y*Math.log1p(Q*Q*y/m/m)}return 2*a0/PI*s/n}
const lep=[[.000511,1],[.10566,1],[1.77686,1]],qrk=[[.068,2],[1.5,4/3],[4.5,1/3]],sets=[[lep[0]],lep,[...lep,...qrk]]
let kind=0,power=1.96
const inv=(k,p)=>(1-sets[k].reduce((s,[m,w])=>s+w*loop(10**p,m),0))/a0
function runDraw(){
 const Q=10**power,v=inv(kind,power)
 plotChart('#reRunPlot',[['chosen particles',run(-5,3,120,p=>inv(kind,p)),'red'],['seen from afar',[[-5,1/a0],[3,1/a0]],'muted']],[-5,3,124,140],'power of ten of Q (GeV)','1/α',[[power,v,'','ink']])
 $('#reRunRead').innerHTML='At Q = '+(Q<.01?sci(Q):round(Q,Q<10?2:1))+' GeV, 1/α = <b>'+round(v,2)+'</b>. The charge is '+round(100*(sqrt(1/a0/v)-1),2)+'% stronger than from afar.'
}
bank('#reRunKind',['Electrons','All leptons','Leptons and quarks'],k=>{kind=k;runDraw()})
sliders('#reRun',[['Power of ten of the momentum Q (GeV)',-5,3,.02,1.96]],p=>{power=p;runDraw()})
// Magnetic moment
const co=[.5,-.328478965579,1.181241456,-1.9106,9.16],seen=.00115965218059,x=a0/PI,sum=n=>co.slice(0,n).reduce((s,k,i)=>s+k*x**(i+1),0)
sliders('#reMom',[['Loops',0,5,1,1]],n=>{
 const d=run(0,5,5,k=>log10(abs(sum(Math.round(k))-seen)))
 plotChart('#reMomPlot',[['difference',d,'red'],['uncertainty of the measurement',[[0,log10(1.3e-13)],[5,log10(1.3e-13)]],'neg']],[0,5,-14,-2],'loops','power of ten',[[n,d[n][1],'','ink']])
 const v=sum(n),dig=(v*1e14).toFixed(0).padStart(14,'0')
 $('#reMomRead').innerHTML='Theory: a = <b>0.'+dig.replace(/(\d{3})(?=\d)/g,'$1 ')+'</b>. Measured: 0.001 159 652 180 59. '+(n===0?'This is the Dirac equation, with g = 2 exactly.':'The difference is '+sci(abs(v-seen))+'.')+(n>=4?' What is left is mostly the effect of heavier particles.':'')
})
// Flow of r and g in 4 - e dimensions, cutoff 1
const A=1.5/PI/PI,B=4.5/PI/PI
function flow(r,g,e){const pts=[[r,g]],h=.02;for(let i=0;i<900;i++){
 const f=(r,g)=>[2*r+A*g/(1+r),e*g-B*g*g/(1+r)**2],k=f(r,g),m=f(r+h/2*k[0],g+h/2*k[1]);r+=h*m[0];g+=h*m[1];if(abs(r)>=.6)break;pts.push([r,g])}return pts}
const side=p=>Math.sign(p.at(-1)[0]-p[0][0])
sliders('#reFlow',[['Start value of r',-.4,.2,.005,-.05],['Start value of g',0,3,.1,1],['ε = 4 − d',.1,1,.1,1]],(r,g,e)=>{
 const D=1/(1+e/6),fr=D-1,fg=e*D*D/B,X=v=>310+460*v,Y=v=>285-80*v,bend=pts=>'M'+pts.map(p=>X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('L')
 let s=svgSeg(X(-.6),Y(0),X(.6),Y(0),'muted',2)+svgSeg(X(0),Y(3.1),X(0),Y(0),'line',2)
 // critical start by bisection
 const last=(q)=>flow(q,g,e).at(-1)[0]
 let lo=-.59,hi=.3;for(let i=0;i<40;i++){const m=(lo+hi)/2;if(last(m)>fr)hi=m;else lo=m}const crit=g?(lo+hi)/2:0
 for(const [q,k] of [[-.45,3],[-.33,3],[-.2,3],[-.3,1],[-.15,.4],[-.02,.2],[.03,.2],[.02,1],[.02,2.2],[.15,1.2]]){const all=flow(q,k,e),end=all.findIndex(v=>v[1]>3.1),p=end<0?all:all.slice(0,end);s+='<path d="'+bend(p)+'" fill="none" stroke="var(--line)" stroke-width="2"/>'}
 const p=flow(r,g,e);s+='<path d="'+bend(p)+'" fill="none" stroke="var(--red)" stroke-width="4"/><circle cx="'+X(r).toFixed(1)+'" cy="'+Y(g).toFixed(1)+'" r="7" fill="var(--red)"/>'
 for(const [u,v] of [[0,0],[fr,fg]])s+='<circle cx="'+X(u).toFixed(1)+'" cy="'+Y(v).toFixed(1)+'" r="8" fill="var(--paper)" stroke="var(--ink)" stroke-width="3"/>'
 s+=svgTag(20,24,'g upward','muted')+svgTag(600,318,'r to the right','muted','end')+svgTag(40,318,'ordered','ink')+svgTag(600,24,'disordered','ink','end')
 $('#reFlowPlot').innerHTML=s
 const end=p.at(-1)[0]
 $('#reFlowRead').innerHTML=(abs(r-crit)<.0026?'<b>Very close to critical.</b> The flow lingers near a fixed point before it leaves.':end>crit?'<b>The flow runs to large r.</b> The system is disordered.':'<b>The flow runs to negative r.</b> The system is ordered.')+' For this g the critical start is r = '+round(crit,3)+'. The fixed point with interaction lies at r = '+round(fr,3)+', g = '+round(fg,2)+'.'
})
practice('#rePractice',[
['In φ⁴ theory a diagram has 4 outer lines and any number of loops. With which power of the cutoff can it diverge as a whole?','power (0 means a logarithm)',0,.001,'D = 4 − E.','4 − 4 = 0, so only a logarithm.'],
['With electrons alone, what is 1/α at Q = 10 GeV? Use 1/α = 137.036 − (1/3π)(ln(Q²/m²) − 5/3) with m = 0.000511 GeV.','units',135.12,.05,'ln(Q²/m²) = 19.76.','(19.76 − 1.67)/9.425 = 1.92, so 135.12.'],
['A coupling grows under each doubling of the length by the factor 2^1.5. What is its exponent y?','units',1.5,.001,'g becomes b to the power y times g.','b = 2, so y = 1.5. The coupling is relevant.'],
['With ν = 0.63, by which factor does the correlation length grow when the distance to the critical temperature shrinks by the factor 10?','times',4.27,.04,'Compute 10 to the power ν.','10^0.63 = 4.27.'],
['A term with the coefficient 1/Λ² contributes about (E/Λ)² to an amplitude. At which E does it reach 1% for Λ = 5,000 GeV?','GeV',500,2,'Take the square root of 0.01.','0.1 × 5,000 = 500 GeV.']])
})();
