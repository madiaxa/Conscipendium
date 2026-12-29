'use strict';
;(function(){
const {PI,sqrt,exp,abs}=Math,al=1/137.036,me=510.99895
const run=(a,b,n,f)=>Array.from({length:n+1},(_,i)=>{const x=a+(b-a)*i/n;return [x,f(x)]})
const wrong=p=>(1-p/sqrt(p*p+1))/2
sliders('#diHel',[['Momentum in units of m',0,6,.1,0]],p=>{
 const v=p/sqrt(p*p+1),w=wrong(p)
 plotChart('#diHelPlot',[['right',run(0,6,120,x=>1-wrong(x)),'red'],['left',run(0,6,120,wrong),'neg']],[0,6,0,1],'momentum / m','share',[[p,1-w,'','red'],[p,w,'','neg']])
 $('#diHelRead').innerHTML='Speed '+round(v,4)+' of the speed of light. Right-handed share <b>'+round(100*(1-w),2)+'%</b>, left-handed share <b>'+round(100*w,2)+'%</b>. '+(p===0?'At rest there is no direction of motion, and both halves are equal.':'The share (1 − v)/2 belongs to the half that does not fit the helicity.')
})
sliders('#diAtom',[['Charge Z of the nucleus',1,137,1,1]],Z=>{
 const E=z=>sqrt(1-(z*al)**2),S=z=>1-(z*al)**2/2
 plotChart('#diAtomPlot',[['Dirac',run(1,137,136,E),'red'],['Schrödinger',run(1,137,136,S),'neg']],[1,137,0,1],'charge Z','energy / m',[[Z,E(Z),'','red'],[Z,S(Z),'','neg']])
 const d=1e3*me*(1-E(Z)),s=1e3*me*(1-S(Z)),show=x=>x<1e4?round(x,3)+' eV':round(x/1e3,1)+' keV'
 $('#diAtomRead').innerHTML='Binding energy of the lowest level: <b>'+show(d)+'</b> with the Dirac equation and '+show(s)+' without relativity, a difference of '+(100*(d/s-1)<.1?round(100*(d/s-1),4):round(100*(d/s-1),1))+'%.'+(Z>130?' The level is close to the end of the formula at Zα = 1.':'')
})
const pass=(E,V)=>{const e=E-V,q2=e*e-1;if(q2<=0)return 0;const p=sqrt(E*E-1),q=Math.sign(e)*sqrt(q2),r=q/(e+1)/(p/(E+1));return 4*r/(1+r)**2}
sliders('#diStep',[['Height V of the step in units of m',0,8,.1,.5],['Energy E in units of m',1.2,4,.1,2]],(V,E)=>{
 const T=pass(E,V)
 plotChart('#diStepPlot',[['share that passes',run(0,8,800,x=>pass(E,x)),'red']],[0,8,0,1],'height of the step / m','share',[[V,T,'','ink']])
 $('#diStepRead').innerHTML='<b>'+round(100*T,1)+'% passes.</b> '+(V<=E-1+1e-9?(V===0?'There is no step.':'The step is lower than the kinetic energy.'):V<E+1-1e-9?'The momentum behind the step is imaginary. The wave fades, and everything is reflected.':'V is larger than E + m = '+round(E+1,1)+'. Behind the step the electron runs through levels of negative energy.')
})
sliders('#diPack',[['Width w of the packet in units of 1/m',.1,4,.1,2]],w=>{
 // density has standard deviation w, so |φ(p)|² has standard deviation 1/(2w)
 const s=.5/w,g=p=>exp(-p*p/2/s/s)/s/sqrt(2*PI),neg=p=>.5*(1-1/sqrt(1+p*p)),lim=Math.max(1,Math.min(8,4*s)),top=g(0)*1.1
 let N=0;for(let i=-4000;i<=4000;i++){const p=i*8*s/4000;N+=g(p)*neg(p)*8*s/4000}
 plotChart('#diPackPlot',[['all',run(-lim,lim,300,g),'ink'],['negative energy',run(-lim,lim,300,p=>g(p)*neg(p)),'red']],[-lim,lim,0,top],'momentum / m','density')
 $('#diPackRead').innerHTML='The momentum has the spread '+round(s,2)+' m. <b>'+round(100*N,2)+'%</b> of the packet belongs to negative energies. '+(N<.01?'For most purposes this can be neglected.':N<.1?'The one-particle picture begins to fail.':'A theory of a single electron makes no sense here.')
})
practice('#diPractice',[
['Convert the reduced Compton wavelength 1/m of a muon with m = 105.66 MeV into femtometers.','fm',1.8676,.01,'Divide ħc = 197.327 MeV fm by the mass.','197.327/105.66 = 1.87 fm.'],
['An electron with positive helicity has the speed 0.98. What share of it is left-handed?','percent',1,.02,'Use (1 − v)/2.','(1 − 0.98)/2 = 0.01, which is 1%.'],
['By how many GHz are the levels j = 3/2 and j = 1/2 with n = 2 separated in the ion He⁺, if hydrogen has 10.95 GHz?','GHz',175.2,1,'The fine structure grows like Z⁴.','16 × 10.95 = 175 GHz.'],
['An electron with E = 3m meets a step. From which height V on does it pass again, in units of m?','units of m',4,.01,'The levels of negative energy behind the step reach up to V − m.','V must exceed E + m = 4m.'],
['What is the energy of the lowest level for Zα = 0.6, in units of m, for a point nucleus?','units of m',.8,.001,'For n = 1 and j = 1/2 the formula reduces to a root.','√(1 − 0.36) = 0.8. A fifth of the mass is bound.']])
})();
