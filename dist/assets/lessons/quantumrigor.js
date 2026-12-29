'use strict';
;(function(){
// Allowed momenta of −iħ d/dx on an interval, for each boundary condition
sliders('#qrTheta',[['Angle θ in degrees',0,360,5,0]],a=>{
 const f=a/360,X=n=>310+88*n
 let g=svgTag(20,28,'Allowed momenta','muted')+svgSeg(30,80,590,80,'muted',2)
 for(let n=-3;n<=3;n++)g+=svgSeg(X(n),74,X(n),86,'muted',2)+svgTag(X(n),112,String(n).replace('-','−'),'muted','middle')
 for(let n=-4;n<=3;n++){const x=X(n+f);if(x>=X(-3)-1&&x<=X(3)+1)g+='<circle cx="'+x.toFixed(1)+'" cy="80" r="'+(n===1?10:7)+'" fill="var(--'+(n===1?'red':'ink')+')"/>'}
 g+=svgTag(20,152,'Wave with n = 1','muted')+svgSeg(70,220,550,220,'line',1.5)+svgSeg(70,170,70,270,'muted',2)+svgSeg(550,170,550,270,'muted',2)
 let d='';for(let i=0;i<=240;i++)d+=(i?'L':'M')+(70+2*i)+' '+(220-44*Math.cos(2*Math.PI*(1+f)*i/240)).toFixed(1)
 g+='<path d="'+d+'" fill="none" stroke="var(--red)" stroke-width="3"/>'
 for(const [x,v] of [[70,1],[550,Math.cos(2*Math.PI*f)]])g+='<circle cx="'+x+'" cy="'+(220-44*v).toFixed(1)+'" r="6" fill="var(--red)"/>'
 $('#qrThetaPlot').innerHTML=g
 $('#qrThetaRead').innerHTML='The marked value with n = 1 stands at <b>'+round(1+f,2)+'</b>. '+(a===0?'The wave has the same value at both ends.':a===360?'The list is the same as for 0°, but every value has moved up by one step.':a===180?'The wave has opposite values at the ends, and 0 is not an allowed momentum.':'The list is shifted by '+round(f,2)+' of a step.')
})
// Partial sums over the levels of a box for the parabola
const powers=[['Probability',1,1.25,'1'],['Energy E',5,6,'5'],['E squared',30,36,'30'],['E cubed',Infinity,5000,'']]
let power=1,terms=1
function drawSum(){
 const [name,limit,top]=powers[power],pts=[];let s=0
 for(let i=0;i<40;i++){const n=2*i+1;s+=960/(Math.PI*n)**6*(n*n*Math.PI*Math.PI/2)**power;pts.push([i+1,s])}
 plotChart('#qrSumPlot',[['sum',pts.slice(0,terms),'red'],...(Number.isFinite(limit)?[['limit',[[0,limit],[40,limit]],'ink']]:[])],[0,40,0,top],'number of odd levels','sum',[[terms,pts[terms-1][1],'','red']])
 const v=pts[terms-1][1]
 $('#qrSumRead').innerHTML='After '+terms+' odd level'+(terms>1?'s':'')+' the sum is <b>'+(v>=1000?commas(v):round(v,3))+'</b>. '+(power===3?'Every level adds another 120, so there is no limit.':'The full sum is '+powers[power][3]+'.')
}
sliders('#qrSum',[['Odd levels included',1,40,1,1]],n=>{terms=n;drawSum()})
bank('#qrSumPower',powers.map(p=>p[0]),i=>{power=i;drawSum()},1)
// A normalized packet with average momentum 2
sliders('#qrPacket',[['Width σ',.5,20,.5,1]],s=>{
 const h=(2*Math.PI*s*s)**-.25,wave=[],env=[]
 for(let i=0;i<=1200;i++){const x=-30+i/20,e=h*Math.exp(-x*x/(4*s*s));wave.push([x,e*Math.cos(2*x)]);env.push([x,e])}
 plotChart('#qrPacketPlot',[['real part',wave,'red'],['envelope',env,'ink']],[-30,30,-1,1],'x','height')
 $('#qrPacketRead').innerHTML='The error ‖(P − p)ψ‖ is <b>'+round(1/(2*s),3)+'</b>, and the height of the packet is <b>'+round(h,3)+'</b>.'+(1/(2*s)<.05?' The error is below 0.05 and still not 0.':'')
})
// Spreads on a circle with a cut at φ = 0
const spread=k=>{let z=0,a=0,b=0;const N=720;for(let i=0;i<N;i++){const t=2*Math.PI*(i+.5)/N,w=Math.exp(-k*Math.cos(t)-k);z+=w;a+=w*(t-Math.PI)**2;b+=w*Math.sin(t)**2};return{product:Math.sqrt(a/z*k*k/4*b/z),bound:.5*Math.abs(1-Math.exp(-2*k)*N/z),rho:t=>Math.exp(-k*Math.cos(t)-k)*N/(2*Math.PI*z)}}
const spreads=Array.from({length:61},(_,i)=>[i/5,spread(i/5)])
sliders('#qrCircle',[['Concentration k',0,12,.2,10]],k=>{
 const s=spread(k);let g='',d=''
 const P=t=>40+230*t/(2*Math.PI),Q=y=>270-150*y,X=x=>350+240*x/12,Y=y=>270-330*y
 g+=svgTag(155,34,'Density','muted','middle')+svgSeg(40,270,270,270,'muted',2)+svgTag(40,298,'0°','muted','start')+svgTag(155,298,'180°','muted','middle')+svgTag(270,298,'360°','muted','end')
 for(let i=0;i<=200;i++){const t=2*Math.PI*i/200;d+=(i?'L':'M')+P(t).toFixed(1)+' '+Q(s.rho(t)).toFixed(1)}
 g+='<path d="'+d+'" fill="none" stroke="var(--red)" stroke-width="3"/>'
 g+=svgTag(470,34,'Product of the spreads','muted','middle')+svgSeg(350,270,590,270,'muted',2)+svgSeg(350,60,350,270,'muted',2)+svgTag(590,298,'k','muted','end')+svgTag(350,298,'0','muted','middle')+svgSeg(350,Y(.5),590,Y(.5),'muted',2,'6 5')+svgTag(590,Y(.5)-12,'ħ/2','muted','end')
 const line=f=>spreads.map(([x,v],i)=>(i?'L':'M')+X(x).toFixed(1)+' '+Y(f(v)).toFixed(1)).join('')
 g+='<path d="'+line(v=>v.product)+'" fill="none" stroke="var(--red)" stroke-width="3"/><path d="'+line(v=>v.bound)+'" fill="none" stroke="var(--ink)" stroke-width="3" stroke-dasharray="3 5"/>'
 g+='<circle cx="'+X(k).toFixed(1)+'" cy="'+Y(s.product).toFixed(1)+'" r="7" fill="var(--red)"/>'
 $('#qrCirclePlot').innerHTML=g
 $('#qrCircleRead').innerHTML='Δφ ΔL = <b>'+round(s.product,3)+' ħ</b>. The bound with the boundary term is <b>'+round(s.bound,3)+' ħ</b> (dotted), and the usual one is 0.5 ħ. '+(s.product<.5-1e-9?'The product lies below the usual bound.':'')
})
// Trial states in the potential −g/r²
sliders('#qrFall',[['Strength g',.05,1,.05,.2],['Exponent a',.55,2,.05,1],['Radius R',.2,2,.05,1]],(g,a,R)=>{
 const c=(a-2*g)/(a*(2*a-1)),E=c/(R*R),pts=[];for(let r=.1;r<=2.0001;r+=.01)pts.push([r,c/(r*r)])
 plotChart('#qrFallPlot',[['energy',pts,'red'],['',[[0,0],[2,0]],'ink']],[0,2,-20,20],'radius R','energy',[[R,E,'','red']])
 $('#qrFallRead').innerHTML='E = <b>'+round(Math.abs(E)<5e-4?0:E,2)+'</b>. '+(Math.abs(c)<1e-9?'The energy is 0 for every radius.':c>0?'Shrinking this state costs energy.'+(g<=.25?' For this g no exponent above ½ gives a negative energy.':' Another exponent may give a negative energy.'):'Shrinking this state lowers the energy without limit.')
})
practice('#qrPractice',[
['On an interval of length L the boundary condition is ψ(L) = iψ(0). What is the smallest positive momentum, in units of 2πħ/L?','units of 2πħ/L',.25,.002,'i is e^(iθ) with θ = 90°.','p = (ħ/L)(2πn + π/2), so the smallest positive value is a quarter of a step.'],
['An electron is in a Gaussian packet of width σ = 5 nm. How large is ‖(P − p)ψ‖?','10⁻²⁶ kg m/s',1.055,.02,'The error equals ħ/(2σ), with ħ = 1.055 × 10⁻³⁴ J s.','1.055 × 10⁻³⁴/10⁻⁸ = 1.055 × 10⁻²⁶ kg m/s.'],
['A particle in a box has a parabola as its wavefunction. With which probability is its energy that of the ground state?','percent',99.86,.02,'Use 960/(π⁶n⁶) with n = 1.','960/π⁶ = 0.9986.'],
['For the same parabola the average energy is 5 and the average of E² is 30, in units of ħ²/(mL²) and its square. What is the standard deviation?','units of ħ²/(mL²)',2.236,.01,'Subtract the square of the average.','√(30 − 25) = √5 = 2.236.'],
['A symmetric operator has the deficiency indices n₊ = n₋ = 2. How many real numbers fix a self-adjoint extension?','numbers',4,.01,'The extensions correspond to unitary 2 × 2 matrices.','A unitary n × n matrix has n² real parameters, so 4.'],
['A particle with ℓ = 1 feels the potential −għ²/(2mr²). Above which g does it fall to the center?','units',2.25,.01,'The rotation adds ℓ(ℓ + 1) to the ¼ of the s wave.','¼ + 2 = 9/4, which is (ℓ + ½)².']])
})();
