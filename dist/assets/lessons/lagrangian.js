'use strict';
;(function(){
// Action of h·t(2−t) + b·sin πt for a ball of 1 kg during 2 s, found by adding up
const action=(h,b)=>{let S=0;const N=2000,dt=2/N;for(let i=0;i<N;i++){const t=(i+.5)*dt,x=h*t*(2-t)+b*Math.sin(Math.PI*t),v=h*(2-2*t)+b*Math.PI*Math.cos(Math.PI*t);S+=(v*v/2-9.8*x)*dt}return S}
const least=action(4.9,0)
sliders('#laPath',[['Greatest height h (m)',0,9,.1,2],['Bump b (m)',-2,2,.1,0]],(h,b)=>{
 const a=[],r=[];for(let i=0;i<=300;i++){const t=2*i/300;a.push([t,h*t*(2-t)+b*Math.sin(Math.PI*t)]);r.push([t,4.9*t*(2-t)])}
 plotChart('#laPathPlot',[['your path',a,'red'],['real flight',r,'ink']],[0,2,-2,10],'time (s)','height (m)')
 const S=action(h,b),d=S-least
 $('#laPathRead').innerHTML='The action of your path is <b>'+round(S,2)+' J s</b>. '+(d<.005?'No path between these ends has a smaller one. This is the free fall.':'That is '+round(d,2)+' J s more than the real flight has.')
})
// Bead on a turning hoop, R = 0.2 m
const wc=Math.sqrt(9.8/.2)
sliders('#laHoop',[['Turning rate Ω (radians per second)',0,14,.1,5]],w=>{
 const k=(w/wc)**2,U=a=>1-Math.cos(a)-k*Math.sin(a)**2/2,p=[];for(let i=0;i<=360;i++){const a=-180+i;p.push([a,U(a*Math.PI/180)])}
 const th=k>1?Math.acos(1/k):0,d=th*180/Math.PI
 plotChart('#laHoopPlot',[['effective energy',p,'ink']],[-180,180,-1,2.2],'angle from the bottom (°)','energy / mgR',k>1?[[d,U(th),'','red'],[-d,U(th),'','red']]:[[0,0,'','red']])
 $('#laHoopRead').innerHTML=k>1?'The bottom is now a hilltop. The bead rests at <b>'+round(d,1)+'°</b> on one side or the other.':'The bead rests at the <b>bottom</b>. The critical turning rate is '+round(wc,1)+' radians per second.'
})
// A patch of states of the pendulum, followed with the Verlet method
const edge=[];for(let i=0;i<720;i++){const a=2*Math.PI*i/720;edge.push([1.2+.35*Math.cos(a),.35*Math.sin(a)])}
sliders('#laPhase',[['Time',0,40,.5,6]],t=>{
 const n=Math.max(1,Math.round(t/.02)),h=t/n,now=edge.map(([q,p])=>{for(let i=0;i<n;i++){p-=h/2*Math.sin(q);q+=h*p;p-=h/2*Math.sin(q)}return [q,p]})
 let A=0,B=0;now.forEach(([q,p],i)=>{const [u,v]=now[(i+1)%720];A+=(q*v-u*p)/2;B+=Math.hypot(u-q,v-p)})
 const X=q=>310+q*118,Y=p=>160-p*68;let g=svgSeg(20,Y(0),600,Y(0),'muted',1.5)+svgSeg(X(0),20,X(0),300,'muted',1.5)
 for(const E of [-.8,-.4,0,.4,.8]){const m=Math.acos(-E);let d='';for(let i=0;i<=120;i++){const a=2*Math.PI*i/120,q=m*Math.sin(a),p=Math.sign(Math.cos(a))*Math.sqrt(Math.max(0,2*(E+Math.cos(q))));d+=(i?'L':'M')+X(q).toFixed(1)+' '+Y(p).toFixed(1)}g+='<path d="'+d+'" fill="none" stroke="var(--line)" stroke-width="2"/>'}
 g+='<path d="M'+now.map(([q,p])=>X(q).toFixed(1)+' '+Y(p).toFixed(1)).join('L')+'Z" fill="var(--node)" stroke="var(--red)" stroke-width="2"/>'+svgTag(600,Y(0)+24,'angle q','muted','end')+svgTag(X(0)+10,24,'momentum p','muted')
 $('#laPhasePlot').innerHTML=g
 $('#laPhaseRead').innerHTML='The area is <b>'+round(Math.abs(A),3)+'</b>, as at the start. The edge has grown from 2.20 to <b>'+round(B,2)+'</b>.'
})
practice('#laPractice',[
['A free particle of 2 kg goes 6 m in 3 s at constant speed. What is its action?','J s',12,.02,'L is the kinetic energy, and it is constant.','v = 2 m/s, L = 4 J, and S = 4 × 3 = 12 J s.'],
['L = 3q̇² + 2q̇ − 5q². What is the canonical momentum at q̇ = 2?','units',14,.01,'Differentiate with respect to q̇.','p = 6q̇ + 2 = 14.'],
['For L = 3q̇² − 5q², what is the angular frequency of the motion?','per second',1.291,.005,'Write the Euler–Lagrange equation.','6q″ = −10q, so ω² = 10/6 and ω = 1.291.'],
['Compute the Poisson bracket {q², p²} at q = 3 and p = 0.5.','units',6,.01,'Only one of the two products of derivatives survives.','2q × 2p = 4qp = 6.'],
['An oscillator with ω = 5 per second has the energy 20 J. What is its action variable J?','J s',4,.01,'The area of the ellipse is 2πE/ω.','J = E/ω = 4 J s.']])
})();
