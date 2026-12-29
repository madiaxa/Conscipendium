'use strict';
;(function(){
const {PI,sqrt,exp,abs,cos,log10}=Math,al=1/137.036
const run=(a,b,n,f)=>Array.from({length:n+1},(_,i)=>{const x=a+(b-a)*i/n;return [x,f(x)]})
// Exchange of one particle, coupling 1, energies in MeV and distances in fm
let spin=0,mass=140
function yuk(){
 const sg=spin===1?1:-1,V=r=>sg*197.327*exp(-mass*r/197.327)/r,C=r=>sg*197.327/r
 plotChart('#feYukPlot',[['with mass',run(.4,4,300,V),'red'],['massless',run(.4,4,300,C),'neg']],[0,4,spin===1?0:-400,spin===1?400:0],'distance (fm)','potential (MeV)')
 $('#feYukRead').innerHTML=(spin===1?'Equal charges <b>repel</b> each other. ':'The two particles <b>attract</b> each other. ')+(mass?'The range 1/μ is <b>'+round(197.327/mass,2)+' fm</b>. ':'The exchanged particle has no mass, and the force has no limit to its range. ')+'At 2 fm the potential is '+round(V(2),1)+' MeV.'
}
bank('#feSpin',['Spin 0','Spin 1','Spin 2'],k=>{spin=k;yuk()})
sliders('#feYuk',[['Mass μ of the exchanged particle (MeV)',0,800,10,140]],m=>{mass=m;yuk()})
// Pair production by one photon
let out=0,root=10
const beta=(m,s)=>s>4*m*m?sqrt(1-4*m*m/s):0,quarks=[['u',2/3,.005],['d',1/3,.005],['s',1/3,.1],['c',2/3,1.5],['b',1/3,4.7]]
const diff=(m,s,c)=>{const b=beta(m,s);return al*al/4/s*b*(1+4*m*m/s+(1-4*m*m/s)*c*c)*389379},tot=(m,s)=>{const b=beta(m,s);return 4*PI*al*al/3/s*b*(3-b*b)/2*389379}
function ann(){
 const s=root*root,kinds=out?quarks.map(q=>[q[0],3*q[1]**2,q[2]]).filter(q=>beta(q[2],s)>0):[['μ',1,.10566]]
 const f=c=>kinds.reduce((t,q)=>t+q[1]*diff(q[2],s,c),0),S=kinds.reduce((t,q)=>t+q[1]*tot(q[2],s),0)
 let top=f(1)*1.15;const p=10**Math.floor(log10(top));top=[1,2,4,8,10].map(k=>k*p).find(x=>x>=top)
 plotChart('#feAnnPlot',[[out?'hadrons':'muons',run(0,180,180,d=>1e3*f(cos(d*PI/180))),'red']],[0,180,0,1e3*top],'angle (°)','picobarn per steradian')
 const sig=S<1e-1?round(S*1e3,1)+' picobarn':round(S,2)+' nanobarn'
 $('#feAnnRead').innerHTML='The total cross section is <b>'+sig+'</b>. '+(out?'Quarks that can be made: '+kinds.map(q=>q[0]).join(', ')+'. The ratio to muons is R = <b>'+round(S/tot(.10566,s),2)+'</b>.':'Along the beam the rate is '+round(f(1)/f(0),2)+' times the rate at 90°.')
}
bank('#feOut',['Muons','Quarks'],k=>{out=k;ann()})
sliders('#feAnn',[['Total energy √s (GeV)',2,40,1,10]],e=>{root=e;ann()})
// The toy series
sliders('#feSer',[['Coupling λ',.05,1,.05,.2],['Orders added',0,30,1,3]],(l,n)=>{
 let Z=0;const h=.005;for(let i=-2000;i<=2000;i++){const x=i*h;Z+=exp(-x*x/2-l*x**4/24)*h}
 Z/=sqrt(2*PI)
 const err=[];let term=1,sum=1,best=0
 for(let k=0;k<=30;k++){if(k){term*=-l/24/k*(4*k-1)*(4*k-3);sum+=term}err.push([k,log10(Math.max(1e-13,abs(sum-Z))),sum]);if(err[k][1]<err[best][1])best=k}
 const lo=Math.min(-4,Math.floor(Math.min(...err.map(e=>e[1])))),hi=Math.max(2,Math.min(8,Math.ceil(Math.max(...err.map(e=>e[1])))))
 plotChart('#feSerPlot',[['error',err.map(e=>[e[0],e[1]]),'red']],[0,30,lo,hi],'orders added','power of ten',[[n,Math.min(hi,err[n][1]),'','ink'],[best,err[best][1],'','neg']])
 const s=err[n][2]
 $('#feSerRead').innerHTML='Exact value '+round(Z,6)+'. The series to order '+n+' gives <b>'+(abs(s)<1000?round(s,6):s.toExponential(2).replace('-','−').replace(/e\+(\d+)/,' × 10<sup>$1</sup>'))+'</b>. The smallest error, '+(10**err[best][1]).toExponential(0).replace(/e-(\d+)/,' × 10<sup>−$1</sup>')+', is reached at order <b>'+best+'</b>.'
})
practice('#fePractice',[
['How many vertices has a QED diagram for electron-electron scattering with exactly one closed loop?','vertices',4,.001,'The tree diagram has two, and each loop adds two.','2 + 2 = 4, so the amplitude is of order e⁴.'],
['A force has a range of 0.25 fm. What is the mass of the exchanged particle? Use ħc = 197.3 MeV fm.','MeV',789,3,'The range is 1/μ.','197.3/0.25 = 789 MeV.'],
['What is the total cross section for muon pairs at √s = 20 GeV, far above the muon mass?','picobarn',217,2,'86.9 nanobarn divided by s in GeV².','86.9/400 = 0.217 nanobarn = 217 picobarn.'],
['What is the ratio of the muon rate at 60° to the rate at 90°, at high energy?','units',1.25,.001,'Use 1 + cos²θ.','1 + 0.25 = 1.25.'],
['Two electrons with total energy √s = 10 scatter by 90° in the center-of-mass frame. Masses can be neglected. What is t?','units of energy squared',-50,.01,'t = −s sin²(θ/2).','−100 × 0.5 = −50.']])
})();
