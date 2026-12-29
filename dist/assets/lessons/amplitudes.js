'use strict';
;(function(){
const dice=seed=>()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296}
// Two slits. Angles are in thousandths of a radian, lengths in nanometers.
const wave=1.22643/Math.sqrt(600*(1+600*.978e-6)),slitW=50,slitD=280
let slits=0,known=0,count=200
const envelope=a=>{const u=Math.PI*slitW*a/1000/wave;return Math.abs(u)<1e-9?1:(Math.sin(u)/u)**2}
const chance=a=>slits?envelope(a)/2:envelope(a)*(1+Math.sqrt(1-known*known)*Math.cos(2*Math.PI*slitD*a/1000/wave))
function drawSlits(){
 const X=a=>310+290*a/.9,n=360,xs=[],cum=[];let sum=0
 for(let i=0;i<n;i++){const a=-.9+1.8*(i+.5)/n;xs.push(a);sum+=chance(a);cum.push(sum)}
 const r=dice(7);let dots='',near=0,gap=wave/slitD*500
 for(let k=0;k<count;k++){const u=r()*sum;let lo=0,hi=n-1;while(lo<hi){const m=lo+hi>>1;cum[m]<u?lo=m+1:hi=m}
  const a=xs[lo]+(r()-.5)*1.8/n;if(Math.abs(Math.abs(a)-gap)<.018)near++;dots+='M'+X(a).toFixed(1)+' '+(18+r()*136).toFixed(1)+'h.1'}
 let d='';for(let i=0;i<=360;i++){const a=-.9+1.8*i/360;d+=(i?'L':'M')+X(a).toFixed(1)+' '+(320-68*chance(a)).toFixed(1)}
 let g='<rect x="20" y="10" width="580" height="150" fill="var(--soft)" stroke="var(--line)"/><path d="'+dots+'" stroke="var(--ink)" stroke-width="'+(count>2000?2.2:3.4)+'" stroke-linecap="round"/>'+svgSeg(20,320,600,320,'muted',1.5)+'<path d="'+d+'" fill="none" stroke="var(--red)" stroke-width="3"/>'
 for(const a of [-.8,-.4,0,.4,.8])g+=svgSeg(X(a),320,X(a),326,'muted',1.5)+svgTag(X(a),348,round(a,1),'muted','middle')
 $('#qaSlitPlot').innerHTML=g
 const v=slits?0:Math.sqrt(1-known*known)
 $('#qaSlitRead').innerHTML=slits?'<b>One slit, no stripes.</b> '+commas(count)+(count===1?' electron':' electrons')+' spread over one wide hill.':'<b>'+(v>.995?'Clear stripes.':v>.05?'Weaker stripes.':'No stripes.')+'</b> In the first dark place on each side the probability is '+round((1-v)*100,0)+'% of the value for recorded paths. '+commas(count)+(count===1?' electron has':' electrons have')+' arrived, '+near+' of them near these two places.'
}
sliders('#qaSlit',[['Electrons',1,6000,1,200],['Path recorded (%)',0,100,1,0]],(n,k)=>{count=n;known=k/100;drawSlits()})
bank('#qaSlitKind',['Both slits','Left slit only','Right slit only'],k=>{slits=k;drawSlits()})
// Three magnets
let middle=0,tilt=90
function drawMagnets(){
 const h=tilt*Math.PI/360,c=Math.cos(h)**2,s=Math.sin(h)**2
 const after=middle===1?c:1,end=middle===1?c*s:middle===2?2*c*s:0
 const box=(x,a,t)=>'<g transform="rotate('+a+' '+x+' 110)"><rect x="'+(x-34)+'" y="66" width="68" height="88" rx="7" fill="var(--soft)" stroke="var(--ink)" stroke-width="2"/>'+svgArrow(x,140,x,80,'red',4)+'</g>'+svgTag(x,28,t,'ink','middle')
 const beam=(x,u,p)=>p<.0005?svgSeg(x,110,u,110,'line',2,'5 6'):svgSeg(x,110,u,110,'red',2+12*p)
 $('#qaGerPlot').innerHTML=beam(10,72,1)+beam(140,middle?266:466,1)+(middle?beam(354,466,after):'')+beam(534,610,end)+box(106,0,'first')+(middle?box(310,tilt,'middle, '+tilt+'°'):'')+box(500,180,'last')
  +svgTag(196,middle?200:200,'100%','muted','middle')+(middle?svgTag(410,200,round(100*after,1)+'%','muted','middle'):'')+svgTag(608,200,round(100*end,1)+'%','red','end')
 $('#qaGerRead').innerHTML=middle===0?'<b>Nothing arrives.</b> Atoms that left the first magnet as |+⟩ are never found as |−⟩.':middle===1?'<b>'+round(100*end,1)+'% of the atoms arrive.</b> The middle magnet passes '+round(100*c,1)+'% and leaves them pointing along its own direction. Of these the last magnet accepts '+round(100*s,1)+'%.':middle===2?'<b>'+round(100*end,1)+'% of the atoms arrive.</b> Nothing is blocked, but a record tells the two beams apart, so the probabilities of the two ways are added.':'<b>Nothing arrives.</b> The amplitudes of the two ways are +'+round(Math.sqrt(c*s),3)+' and −'+round(Math.sqrt(c*s),3)+'. They cancel at every tilt.'
}
sliders('#qaGer',[['Tilt of the middle magnet (°)',0,180,5,90]],t=>{tilt=t;drawMagnets()})
bank('#qaGerKind',['No middle magnet','Blocks its lower beam','Records the path, joins the beams','Joins the beams, no record'],k=>{middle=k;drawMagnets()})
// One spin state, three questions
sliders('#qaBloch',[['Tilt θ from the vertical (°)',0,180,5,60],['Turn φ around it (°)',0,360,5,40]],(t,f)=>{
 const a=t*Math.PI/180,b=f*Math.PI/180,n=[Math.sin(a)*Math.cos(b),Math.sin(a)*Math.sin(b),Math.cos(a)].map(x=>Math.abs(x)<1e-12?0:x)
 const P=([x,y,z])=>[160+118*(y*.94-x*.42),160-118*(z*.95-x*.3-y*.1)]
 const ring=g=>{let d='';for(let i=0;i<=72;i++){const p=P(g(i*Math.PI/36));d+=(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)}return '<path d="'+d+'" fill="none" stroke="var(--line)" stroke-width="2"/>'}
 const axis=(v,s)=>{const p=P(v),q=P(v.map(x=>x*1.17));return svgSeg(160,160,p[0],p[1],'muted',1.5)+svgTag(q[0],q[1]+6,s,'muted','middle')}
 const e=P(n);let g='<circle cx="160" cy="160" r="124" fill="none" stroke="var(--line)" stroke-width="2"/>'+ring(u=>[Math.cos(u),Math.sin(u),0])+ring(u=>[Math.sin(u)*Math.cos(b),Math.sin(u)*Math.sin(b),Math.cos(u)])+axis([1,0,0],'x')+axis([0,1,0],'y')+axis([0,0,1],'z')+svgArrow(160,160,e[0],e[1],'red',5)+'<circle cx="'+e[0].toFixed(1)+'" cy="'+e[1].toFixed(1)+'" r="6" fill="var(--red)"/>'
 g+=svgTag(340,36,'Chance of +','muted');['x','y','z'].forEach((s,i)=>{const y=62+82*i,p=(1+n[i])/2;g+=svgTag(340,y+28,s,'ink')+'<rect x="366" y="'+y+'" width="160" height="40" fill="var(--soft)" stroke="var(--line)"/><rect x="366" y="'+y+'" width="'+(160*p).toFixed(1)+'" height="40" fill="var(--pos)"/>'+svgTag(612,y+27,round(100*p,0)+'%','ink','end')})
 $('#qaBlochPlot').innerHTML=g
 const dx=Math.sqrt(Math.max(0,1-n[0]**2)),dy=Math.sqrt(Math.max(0,1-n[1]**2)),l=dx*dy,m=Math.abs(n[2])
 $('#qaBlochRead').innerHTML='The spreads of Sx and Sy are '+round(dx,3)+' and '+round(dy,3)+'. Their product is <b>'+round(l,3)+'</b> and the bound is <b>'+round(m,3)+'</b>. '+(l<.0005?'Both are zero, because one of the two results is certain.':l-m<.0005?'The bound is reached.':'The product lies above the bound.')
})
// Driven spin
sliders('#qaRabi',[['Pulse length Ωt',0,12.6,.1,1],['Detuning δ/Ω',0,4,.1,0]],(t,d)=>{
 const w=Math.sqrt(1+d*d),p=t=>Math.sin(w*t/2)**2/(w*w),pts=[],ref=[]
 for(let i=0;i<=400;i++){const x=12.6*i/400;pts.push([x,p(x)]);ref.push([x,Math.sin(x/2)**2])}
 plotChart('#qaRabiPlot',[['this drive',pts,'red'],['on resonance',ref,'muted']],[0,12.6,0,1],'Ωt','chance of a flip',[[t,p(t),'','ink']])
 $('#qaRabiRead').innerHTML='At this moment the spin is flipped with probability <b>'+round(p(t),3)+'</b>. '+(d===0?'On resonance the first complete flip comes at Ωt = π ≈ 3.14.':'With this detuning the probability never exceeds <b>'+round(1/(w*w),3)+'</b>, however long the pulse is.')
})
// Watched spin
sliders('#qaZeno',[['Checks N',1,64,1,1]],N=>{
 const pts=[],free=[];for(let i=0;i<=640;i++){const s=i/640,k=Math.min(N-1,Math.floor(s*N+1e-9));pts.push([s,Math.cos(Math.PI/2/N)**(2*k)*Math.cos(Math.PI/2*(s-k/N))**2]);free.push([s,Math.cos(Math.PI/2*s)**2])}
 plotChart('#qaZenoPlot',[['watched',pts,'red'],['unwatched',free,'muted']],[0,1,0,1],'fraction of the pulse','chance of |+⟩')
 const p=Math.cos(Math.PI/2/N)**(2*N)
 $('#qaZenoRead').innerHTML=N===1?'<b>0.0%.</b> The only check comes at the end, and the spin has flipped.':'With '+N+' checks the spin is found unflipped every time with probability <b>'+round(100*p,1)+'%</b>.'+(p>.9?' Watching has nearly stopped the flip.':'')
})
practice('#qaPractice',[
['Two paths lead to a detector with the amplitudes 0.3 and 0.4i. Nothing records the path. What is the probability of a click?','probability',.25,.001,'Add the complex numbers first, then take the squared size.','|0.3 + 0.4i|² = 0.09 + 0.16 = 0.25. The arrows are at right angles, so here the interference term is zero.'],
['A spin is prepared along a direction 40° from the vertical. How likely is the result +ħ/2 along the vertical?','percent',88.3,.2,'Use half of the angle.','cos² 20° ≈ 0.883.'],
['A state is (2|1⟩ + |2⟩)/√5. The energies are 1 eV and 6 eV. What is the average energy?','eV',2,.01,'The probabilities are 4/5 and 1/5.','0.8 × 1 + 0.2 × 6 = 2.'],
['In the same state, how large is the spread ΔE?','eV',2,.01,'Calculate the average of the squares, 0.8 × 1 + 0.2 × 36.','⟨E²⟩ = 8, so ΔE = √(8 − 4) = 2.'],
['A two-level system has an energy difference of 0.002 eV. With what frequency do its probabilities swing? Use h = 4.136 × 10⁻¹⁵ eV s.','GHz',483.6,1,'Divide the energy difference by h.','0.002/4.136 × 10⁻¹⁵ ≈ 4.836 × 10¹¹ Hz.']])
})();
