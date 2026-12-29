'use strict';
;(function(){
// A bead in V(x) = (x² − 1)². It starts in the right valley.
const V=x=>(x*x-1)**2
sliders('#moWell',[['Total energy E (J)',.05,2,.05,.5]],E=>{
 const pts=[],s=Math.sqrt(E),out=Math.sqrt(1+s),inn=E<1?Math.sqrt(1-s):-out
 for(let i=0;i<=300;i++){const x=-1.8+3.6*i/300;pts.push([x,V(x)])}
 // x = middle + half·sin u removes the root at both turning points
 let T=0;const N=4000,m=(out+inn)/2,h=(out-inn)/2
 for(let i=0;i<N;i++){const u=-Math.PI/2+Math.PI*(i+.5)/N,x=m+h*Math.sin(u);T+=h*Math.cos(u)/Math.sqrt(Math.max(1e-15,2*(E-V(x))))*Math.PI/N}
 T*=2
 const marks=[[inn,E,'','ink'],[out,E,'','ink']]
 plotChart('#moWellPlot',[['V(x)',pts,'ink'],['allowed',[[inn,E],[out,E]],'red']],[-2,2,0,2.4],'x (m)','energy (J)',marks)
 $('#moWellRead').innerHTML='The bead moves between x = <b>'+round(inn,2)+'</b> and <b>'+round(out,2)+' m</b>. Its greatest speed is '+round(Math.sqrt(2*E),2)+' m/s, at the bottom. '+(Math.abs(E-1)<1e-9?'This is exactly the energy of the top. The bead creeps toward it and never arrives.':'One round trip takes '+round(T,2)+' s. '+(E<1?'It cannot reach the left valley, because the hill is 1 J high.':'It crosses the hill and visits both valleys.'))
})
// Resonance
sliders('#moRes',[['Push, as a multiple of the natural frequency',.2,2,.01,1],['Quality factor Q',1,20,1,5]],(w,Q)=>{
 const a=u=>1/Math.hypot(1-u*u,u/Q),pts=[];for(let i=0;i<=600;i++){const u=.2+1.8*i/600;pts.push([u,a(u)])}
 const top=Q<=5?6:Q<=10?12:24,lag=Math.atan2(w/Q,1-w*w)*180/Math.PI
 plotChart('#moResPlot',[['amplitude',pts,'red']],[.2,2,0,top],'push / natural frequency','times the steady shift',[[w,a(w),'','ink']])
 $('#moResRead').innerHTML='The swing is <b>'+round(a(w),2)+' times</b> the steady shift and lags the push by <b>'+round(lag,0)+'°</b>. '+(Math.abs(w-1)<.004?'At resonance the amplitude equals Q, and the push always acts along the velocity.':w<1?'Below resonance the swing mostly follows the push.':'Above resonance the swing mostly moves against the push.')
})
// Two coupled pendulums
const starts=[['Pull the left one',1,0],['Pull both alike',1,1],['Pull them apart',1,-1]];let kind=0,stiff=.1
function drawModes(){
 const [,p,q]=starts[kind],w1=Math.PI,w2=w1*Math.sqrt(1+2*stiff),s=(p+q)/2,d=(p-q)/2,a=[],b=[]
 for(let i=0;i<=1500;i++){const t=40*i/1500,c1=s*Math.cos(w1*t),c2=d*Math.cos(w2*t);a.push([t,c1+c2]);b.push([t,c1-c2])}
 plotChart('#moModePlot',[['left',a,'red'],['right',b,'ink']],[0,40,-1.2,1.2],'time (s)','displacement')
 $('#moModeRead').innerHTML=kind?'Both swing with the period <b>'+round(2*Math.PI/(kind===1?w1:w2),2)+' s</b> for ever. '+(kind===1?'The spring is never stretched, so its stiffness has no effect.':'The spring helps to pull them back, so the period is shorter than 2 s.'):'The modes have the periods 2.00 s and '+round(2*Math.PI/w2,2)+' s. The left pendulum has handed over its motion after <b>'+round(Math.PI/(w2-w1),1)+' s</b>, and has it back after '+round(2*Math.PI/(w2-w1),1)+' s.'
}
sliders('#moMode',[['Stiffness κ of the spring, as a part of ω₀²',.03,.4,.01,.1]],k=>{stiff=k;drawModes()})
bank('#moModeKind',starts.map(x=>x[0]),i=>{kind=i;drawModes()})
// Orbits. Units with GM = 1 and the start at distance 1, so the circular speed is 1.
sliders('#moOrbit',[['Speed, as a multiple of the circular speed',.5,1.6,.01,1.2]],v=>{
 const L=v,E=v*v/2-1,p=L*L,e=v*v-1,pts=[]   // r = p/(1 + e cos θ), the start is at θ = 0
 const free=E>=-1e-9,far=free?6:Math.max(1,p/(1-e)),span=Math.max(1.3,free?6:far)
 for(let i=0;i<=720;i++){const th=-Math.PI+2*Math.PI*i/720,den=1+e*Math.cos(th);if(den<=1e-6)continue;const r=p/den;if(r<=(free?9:1e9))pts.push([r*Math.cos(th),r*Math.sin(th)])}
 const x0=free?-6:-Math.max(1.3,p/(1-e)),x1=free?3:1.3,wide=x1-x0,b=free?6:Math.max(1.3,p/Math.sqrt(Math.max(1e-9,1-e*e)))
 const z=Math.min(540/wide,300/(2*b)),X=x=>310+(x-(x0+x1)/2)*z,Y=y=>190-y*z
 let d='',on=false;for(const [x,y] of pts){const u=X(x),w=Y(y);if(u<5||u>615||w<5||w>345){on=false;continue}d+=(on?'L':'M')+u.toFixed(1)+' '+w.toFixed(1);on=true}
 let g='<circle cx="'+X(0).toFixed(1)+'" cy="190" r="'+z.toFixed(1)+'" fill="none" stroke="var(--muted)" stroke-width="2" stroke-dasharray="6 6"/><path d="'+d+'" fill="none" stroke="var(--red)" stroke-width="3.5"/><circle cx="'+X(0).toFixed(1)+'" cy="190" r="8" fill="var(--ink)"/><circle cx="'+X(1).toFixed(1)+'" cy="190" r="6" fill="var(--red)"/>'
 g+=svgTag(310,372,'dashed: circular orbit','muted','middle')
 $('#moOrbitPlot').innerHTML=g
 const other=p/(1-e)
 $('#moOrbitRead').innerHTML=free?'The energy is '+(Math.abs(E)<.0075?'about 0':'positive')+'. The stone <b>never comes back</b>.':Math.abs(e)<1e-9?'The orbit is a <b>circle</b>.':'The orbit is an ellipse. The opposite point is <b>'+round(other,2)+' units</b> from the center, and there the speed is '+round(v/other,2)+'. One round takes '+round((1/(2-v*v))**1.5,2)+' times as long as on the circle.'
})
practice('#moPractice',[
['A car of 1,200 kg brakes with a constant force from 20 m/s to rest within 40 m. How large is the force?','N',6000,1,'The work of the brakes equals the kinetic energy at the start.','½ × 1,200 × 400 = 240,000 J. Divide by 40 m: 6,000 N.'],
['A freight car of 30 t at 2 m/s hits one of 20 t at rest and couples to it. How fast do they roll on?','m/s',1.2,.005,'The couplings use up kinetic energy. Which quantity stays?','Momentum: 30 × 2/(30 + 20) = 1.2 m/s.'],
['A mass of 0.2 kg on a spring has a period of 0.50 s. What is the spring constant k?','N/m',31.6,.15,'ω₀ = 2π/T and k = mω₀².','ω₀ = 12.57 per second, so k = 0.2 × 157.9 = 31.6 N/m.'],
['A particle of mass 1 kg moves in V(x) = x⁴/4 (joules, meters) with total energy 4 J. Where is its right turning point?','m',2,.005,'At a turning point the speed is 0.','x⁴/4 = 4 gives x⁴ = 16 and x = 2 m.'],
['A satellite circles a planet in 8 hours. Another circles at 4 times the distance from the center. What is its period?','h',64,.1,'T² is proportional to r³.','4 to the power 1.5 is 8, and 8 × 8 h = 64 h.']])
})();
