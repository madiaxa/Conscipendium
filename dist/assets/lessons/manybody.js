'use strict';
;(function(){
// Spectral function with the self-energy −iγω/(ω + iW), W = 1
const spectral=(w,x,g)=>{const r=w+g*w/(w*w+1)-x,i=g*w*w/(w*w+1);return i/Math.PI/(r*r+i*i)}
sliders('#mbPeak',[['Energy of the free electron ξ',.05,1,.05,.8],['Interaction γ',0,3,.1,0]],(x,g)=>{
 const pts=[],free=[[x,0],[x,6]];let at=x,width=0
 if(g){let lo=0,hi=x;for(let i=0;i<60;i++){const m=(lo+hi)/2;if(m+g*m/(m*m+1)<x)lo=m;else hi=m}at=lo
  for(let i=0;i<=2400;i++){const w=-1+i/800;pts.push([w,Math.min(6,spectral(w,x,g))])}
  // Sample the peak finely, so that a narrow one keeps its height
  for(let i=-60;i<=60;i++){const w=at+i*.0002;pts.push([w,Math.min(6,spectral(w,x,g))])}
  pts.sort((a,b)=>a[0]-b[0])
  let top=at,h=0;for(let w=Math.max(.0005,at*.5);w<at*1.8+.05;w+=.00002){const v=spectral(w,x,g);if(v>h){h=v;top=w}}
  at=top;let l=top,r=top;while(l>0&&spectral(l,x,g)>h/2)l-=.00005;while(r<3&&spectral(r,x,g)>h/2)r+=.00005;width=r-l}
 plotChart('#mbPeakPlot',[['with interaction',g?pts:[[-1,0],[x-.004,0],[x-.004,6],[x+.004,6],[x+.004,0],[2,0]],'red'],['free',g?free:[],'ink']],[-1,2,0,6],'energy ω','spectral function')
 $('#mbPeakRead').innerHTML=g?'The peak stands at <b>'+round(at,3)+'</b> and has the width <b>'+round(width,width<.01?4:3)+'</b>, which is '+round(width/at,2)+' of its energy. Close to the Fermi energy its area is Z = <b>'+round(1/(1+g),2)+'</b>.':'Without interaction the peak has no width and its area is <b>1</b>.'
})
// Two electrons on two sites, t = 1
sliders('#mbHubbard',[['Repulsion U',0,20,.5,0]],U=>{
 const f=u=>(u-Math.sqrt(u*u+16))/2,a=[],b=[];for(let i=0;i<=200;i++){const u=i/10;a.push([u,f(u)]);if(u>0)b.push([u,-4/u])}
 plotChart('#mbHubbardPlot',[['singlet',a,'red'],['−4t²/U',b,'muted'],['triplet',[[0,0],[20,0]],'ink']],[0,20,-3,1],'U','energy',[[U,f(U),'','red']])
 const both=50*(1-U/Math.sqrt(U*U+16))
 $('#mbHubbardRead').innerHTML='Both electrons are on the same site with a chance of <b>'+round(both,1)+'%</b>. The singlet lies <b>'+round(-f(U),3)+' t</b> below the triplet.'+(U===0?' Without repulsion the electrons ignore each other.':'')
})
// Excitations of a weakly repelling condensate, ħ = m = 1
sliders('#mbBog',[['Repulsion gn',0,2,.1,1],['Speed of the flow v',0,2.5,.05,0]],(g,v)=>{
 const E=k=>Math.sqrt(k*k/2*(k*k/2+2*g)),a=[],b=[];let low=0;for(let i=0;i<=300;i++){const k=i/100;a.push([k,E(k)]);b.push([k,E(k)-k*v]);low=Math.min(low,E(k)-k*v)}
 plotChart('#mbBogPlot',[['at rest',a,'red'],['in the flow',b,'ink'],['',[[0,0],[3,0]],'muted']],[0,3,-3,5],'wave number k','energy')
 $('#mbBogRead').innerHTML='The speed of sound is <b>'+round(Math.sqrt(g),2)+'</b>. '+(low<-1e-6?'The flow can create excitations, so an obstacle <b>slows it down</b>.':'No excitation lowers the energy. The gas flows <b>without friction</b>.')
})
// A pair above a filled sea and a pair in empty space with the same number of states at the cutoff
function empty(l){if(l<=1)return null;let a=1e-9,b=1e4;const f=s=>1-s*Math.atan(1/s)-1/l;for(let i=0;i<200;i++){const m=Math.sqrt(a*b);if(f(m)>0)a=m;else b=m}return 2*a*a}
const sea=l=>2/(Math.exp(2/l)-1)
sliders('#mbCooper',[['Attraction λ',.2,1.6,.05,1.6]],l=>{
 const a=[],b=[];for(let i=40;i<=320;i++){const x=i/200,e=empty(x);a.push([x,Math.log10(sea(x))]);if(e)b.push([x,Math.log10(e)])}
 const e=empty(l),s=sea(l),say=v=>v>=.001?round(v,3):v.toExponential(1).replace('e-',' × 10<sup>−')+'</sup>'
 plotChart('#mbCooperPlot',[['with the sea',a,'red'],['empty space',b,'ink']],[0,1.6,-5,1],'attraction λ','power of ten of the binding energy',[[l,Math.log10(s),'','red'],...(e?[[l,Math.log10(e),'','ink']]:[])])
 $('#mbCooperRead').innerHTML='Above the sea the pair is bound with <b>'+say(s)+'</b>. In empty space '+(e?'it is bound with <b>'+say(e)+'</b>.':'there is <b>no bound pair</b>.')
})
// Gap equation for weak coupling, energies in units of the gap at zero temperature
function gap(t){
 if(t<=.02)return 1
 if(t>=1)return 0
 const T=t*.566933,rest=D=>{let s=0;const h=.01;for(let i=0;i<1500;i++){const x=(i+.5)*h,E=Math.hypot(x,D);s+=2*h/(E*(Math.exp(E/T)+1))}return s+Math.log(D)}
 let a=1e-3,b=1;for(let i=0;i<34;i++){const m=(a+b)/2;if(rest(m)>0)b=m;else a=m}return (a+b)/2
}
const table=[];for(let i=0;i<50;i++)table.push([i/50,gap(i/50)]);for(const t of[.99,.996])table.push([t,gap(t)]);table.push([1,0],[1.2,0])
sliders('#mbGap',[['Temperature in units of the critical one',0,1.2,.02,0]],t=>{
 const D=t>=1?0:gap(t),X=x=>60+200*x/1.2,Y=y=>270-190*y,P=e=>345+250*(e+3)/6,Q=n=>270-52*n
 let g=svgTag(160,30,'Gap Δ/Δ₀','muted','middle')+svgSeg(60,270,270,270,'muted',2)+svgSeg(60,60,60,270,'muted',2)+svgTag(50,276,'0','muted','end')+svgTag(50,Y(1)+6,'1','muted','end')+svgTag(X(1),298,'1','muted','middle')+svgTag(262,328,'temperature','muted','end')
 g+='<path d="'+table.map(([x,y],i)=>(i?'L':'M')+X(x).toFixed(1)+' '+Y(y).toFixed(1)).join('')+'" fill="none" stroke="var(--ink)" stroke-width="3"/><circle cx="'+X(t).toFixed(1)+'" cy="'+Y(D).toFixed(1)+'" r="7" fill="var(--red)"/>'
 g+=svgTag(470,30,'States for one electron','muted','middle')+svgSeg(345,270,595,270,'muted',2)+svgSeg(345,Q(1),595,Q(1),'line',2,'5 5')+svgSeg(P(0),60,P(0),270,'line',1.5)+svgTag(P(0),298,'0','muted','middle')+svgTag(P(-2),298,'−2','muted','middle')+svgTag(P(2),298,'2','muted','middle')+svgTag(595,328,'energy in units of Δ₀','muted','end')
 let d='';for(const side of[-1,1]){let first=true;for(let i=0;i<=300;i++){const e=D+(3-D)*(i/300)**2,n=D?Math.min(4,e/Math.sqrt(Math.max(1e-9,e*e-D*D))):1;d+=(first?(D?'M'+P(side*D).toFixed(1)+' 270L':'M'):'L')+P(side*e).toFixed(1)+' '+Q(n).toFixed(1);first=false}}
 g+='<path d="'+d+'" fill="none" stroke="var(--red)" stroke-width="3"/>'
 $('#mbGapPlot').innerHTML=g
 $('#mbGapRead').innerHTML=D?'The gap has <b>'+round(100*D,1)+'%</b> of its size at zero temperature. No single electron has an energy between −'+round(D,2)+' and '+round(D,2)+'.':'The gap is <b>closed</b>, and the metal is a normal one.'
})
practice('#mbPractice',[
['A quasiparticle comes three times closer to the Fermi energy. By which factor does its width fall?','units',9,.05,'The width grows like the square of the energy.','3² = 9.'],
['Two electrons sit on two sites with U = 8t. How far is the singlet below the triplet?','units of t',.472,.005,'Insert U = 8 in ½(U − √(U² + 16t²)).','½(√80 − 8) = 0.472. The estimate 4t²/U gives 0.5.'],
['In a condensate of rubidium-87, gn corresponds to 50 nK. What is the speed of sound? One atom has the mass 1.44 × 10⁻²⁵ kg.','millimeters per second',2.19,.03,'c = √(gn/m), and gn is Boltzmann’s constant times 50 nK.','√(6.90 × 10⁻³¹/1.44 × 10⁻²⁵) = 2.19 × 10⁻³ m/s.'],
['Niobium becomes superconducting at 9.25 K. Which gap 2Δ₀ does the theory for weak coupling predict?','meV',2.81,.03,'Multiply 9.25 K by Boltzmann’s constant, 0.0862 meV per kelvin, and by 3.53.','3.53 × 0.0862 × 9.25 = 2.81 meV.'],
['The largest vibration energy ħω of a crystal corresponds to 400 K, and λ = 0.30. Which critical temperature does BCS theory give?','kelvin',16.1,.3,'Use 1.13 times the temperature 400 K times e^(−1/λ).','1.13 × 400 K × 0.0357 = 16.1 K.'],
['A state on a line has an entropy of 5 bits across a cut. How large must the matrices of a product state be at least?','rows',32,.01,'Matrices of size D can hold log₂ D bits.','2⁵ = 32.']])
})();
