'use strict';
;(function(){
// Many weak witnesses
sliders('#oqLeak',[['Overlap of two records',.5,1,.01,.99],['Number of particles',0,500,5,20]],(s,n)=>{
 const C=s**n,a=[],b=[],c=[];for(let i=0;i<=600;i++){const x=-3+i/100;a.push([x,(1+C*Math.cos(2*Math.PI*x))/2])}
 plotChart('#oqLeakPlot',[['fringes',a,'red'],['average',[[-3,.5],[3,.5]],'ink']],[-3,3,0,1],'position in fringe spacings','counts')
 $('#oqLeakRead').innerHTML='The remaining contrast is <b>'+(C===1?'100':C<.0001?'less than 0.01':round(100*C,C<.1?2:1))+'%</b>.'+(s<1&&s>.5?' With this overlap, half of the contrast is lost after about '+commas(Math.max(1,Math.log(.5)/Math.log(s)))+' particle'+(Math.round(Math.log(.5)/Math.log(s))>1?'s':'')+'.':'')
})
// Relaxation in the turning frame. Time in units of T₁.
sliders('#oqBloch',[['Pure dephasing in units of 1/T₁',0,3,.1,0],['Time in units of T₁',0,5,.05,.5]],(d,t)=>{
 const k=.5+d,at=u=>[Math.sin(2*Math.PI/3)*Math.exp(-k*u),1+(Math.cos(2*Math.PI/3)-1)*Math.exp(-u)],X=x=>220+130*x,Y=z=>172-130*z
 let g='<circle cx="220" cy="172" r="130" fill="var(--node)" stroke="var(--muted)" stroke-width="2"/>'+svgSeg(220,42,220,302,'line',1.5)+svgSeg(90,172,350,172,'line',1.5)+svgTag(220,30,'0','muted','middle')+svgTag(220,328,'1','muted','middle'),p='',q=''
 for(let i=0;i<=200;i++){const [x,z]=at(i/20);p+=(i?'L':'M')+X(x).toFixed(1)+' '+Y(z).toFixed(1);if(i/20<=t+1e-9)q+=(i?'L':'M')+X(x).toFixed(1)+' '+Y(z).toFixed(1)}
 const [x,z]=at(t),r=Math.hypot(x,z)
 g+='<path d="'+p+'" fill="none" stroke="var(--muted)" stroke-width="2" stroke-dasharray="5 5"/><path d="'+q+'" fill="none" stroke="var(--red)" stroke-width="3"/>'+svgArrow(220,172,X(x),Y(z),'red',4)+(r<.02?'<circle cx="220" cy="172" r="5" fill="var(--red)"/>':'')
 g+=svgTag(390,130,'population','muted')+svgTag(390,154,'of |1⟩ '+round(50*(1-z),1)+'%','ink')+svgTag(390,200,'coherence','muted')+svgTag(390,224,round(100*x/Math.sin(2*Math.PI/3),1)+'% of start','ink')
 $('#oqBlochPlot').innerHTML=g
 $('#oqBlochRead').innerHTML='T₂ = <b>'+round(1/k,2)+' T₁</b>. The arrow has the length <b>'+round(r,2)+'</b>, so the purity is '+round((1+r*r)/2,2)+'.'+(d===0?' This is the longest T₂ that T₁ allows.':'')
})
// Zurek’s estimate. Relaxation in one year at 300 K.
const hbar=1.054571817e-34,kT=1.380649e-23*300,year=3.156e7,sup=n=>(n<0?'⁻':'')+String(Math.abs(n)).split('').map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('')
sliders('#oqSize',[['Mass: power of ten in kilograms',-26,0,1,-12],['Distance: power of ten in meters',-12,-2,1,-6]],(m,d)=>{
 const wave=u=>Math.log10(hbar/Math.sqrt(2*10**u*kT)),f=u=>Math.log10(year)+2*(wave(u)-d),pts=[];for(let u=-26;u<=0;u+=.1){if(wave(u)<d)pts.push([u,f(u)])}
 const ok=wave(m)<d,L=f(m),e=Math.floor(L+1e-9)
 plotChart('#oqSizePlot',[['coherence time',pts,'red'],['one second',[[-26,0],[0,0]],'ink']],[-26,0,-40,10],'mass: power of ten in kg','power of ten in seconds',ok?[[m,L,'','red']]:[])
 $('#oqSizeRead').innerHTML='The thermal wavelength is about 10'+sup(Math.round(wave(m)))+' m. '+(ok?'The superposition lasts about <b>'+(e>=-2&&e<=3?round(10**L,e<0?3:e>1?0:1)+' s':round(10**(L-e),1)+' × 10'+sup(e)+' s')+'</b>. '+(L>0?'That is longer than a second.':'That is shorter than a second.'):'The distance is smaller than that, so the formula does not apply. The loss is then no faster than the friction.')
})
// Quantum jumps of a driven, decaying atom, with Ω = 1. In the turning frame the amplitudes are c and −ib with real c and b.
let decay=.3,count=1,seed=1
function drawJumps(){
 let s=seed*7919+13;const rnd=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648}
 for(let i=0;i<5;i++)rnd()
 const dt=.02,N=1000,mean=Array(N+1).fill(0);let clicks=0
 for(let h=0;h<count;h++){
  let c=1,b=0,r=rnd()
  for(let i=0;i<=N;i++){
   mean[i]+=b*b/(c*c+b*b)/count
   const c1=c-b*dt/4,b1=b+(c-decay*b)*dt/4;c-=b1*dt/2;b+=(c1-decay*b1)*dt/2
   if(c*c+b*b<r){c=1;b=0;r=rnd();clicks++}
  }
 }
 const smooth=[];let p=0,y=0
 for(let i=0;i<=N;i++){smooth.push([i*dt,p]);const fp=(p,y)=>y-decay*p,fy=(p,y)=>(1-2*p)/2-decay*y/2,p1=p+fp(p,y)*dt/2,y1=y+fy(p,y)*dt/2;p+=fp(p1,y1)*dt;y+=fy(p1,y1)*dt}
 plotChart('#oqJumpPlot',[[count>1?'average of '+count:'one atom',mean.map((v,i)=>[i*dt,v]),'red'],['master equation',smooth,'ink']],[0,20,0,1],'time','chance of the upper state')
 $('#oqJumpRead').innerHTML='<b>'+round(clicks/count,count>1?1:0)+'</b> photon'+(count>1?'s per atom on average':clicks===1?'':'s')+' in this time. The smooth curve settles at Ω²/(γ² + 2Ω²) = <b>'+round(1/(decay*decay+2),3)+'</b>.'
}
sliders('#oqJump',[['Decay rate γ in units of Ω',.1,2,.1,.3],['Histories averaged',1,200,1,1]],(g,n)=>{decay=g;count=n;drawJumps()})
$('#oqJumpNew').onclick=()=>{seed++;drawJumps()}
// Watching a transition
function zeno(g,T=20){const pts=[],h=.002;let z=-1,y=0,hit=null;for(let i=0;i<=T/h;i++){if(i%20===0)pts.push([i*h,(1+z)/2]);if(hit===null&&z>=-.5)hit=i*h;const z1=z+y*h/2,y1=y+(-z-g*y)*h/2;z+=y1*h;y+=(-z1-g*y1)*h}return[pts,hit]}
sliders('#oqZeno',[['Rate of watching γ',0,20,.5,2]],g=>{
 const [pts,hit]=zeno(g)
 plotChart('#oqZenoPlot',[['upper level',pts,'red'],['25%',[[0,.25],[20,.25]],'ink']],[0,20,0,1],'time','probability',[[hit,.25,'','red']])
 $('#oqZenoRead').innerHTML='The upper level reaches 25% at the time <b>'+round(hit,1)+'</b>. '+(g===0?'Nobody watches, and the qubit swings without end.':g<2?'The qubit still swings.':'The swinging has stopped. The slow rate Ω²/γ is '+round(1/g,2)+'.')
})
// A cavity that leaks at the rate λ, with Γ = 1
const survive=(l,t)=>{const q=l*l-2*l;if(Math.abs(q)<1e-9)return Math.exp(-l*t/2)*(1+l*t/2);const s=Math.sqrt(Math.abs(q));return Math.exp(-l*t/2)*(q>0?Math.cosh(s*t/2)+l/s*Math.sinh(s*t/2):Math.cos(s*t/2)+l/s*Math.sin(s*t/2))}
sliders('#oqMemory',[['Leak rate λ',.1,10,.1,10]],l=>{
 const a=[],b=[];for(let i=0;i<=600;i++){const t=i/24;a.push([t,survive(l,t)**2]);b.push([t,Math.exp(-t)])}
 const q=2*l-l*l,s=Math.sqrt(Math.max(0,q)),zero=q>1e-9?2*(Math.PI-Math.atan2(s,l))/s:null,back=zero?Math.exp(-l*Math.PI/s):0
 plotChart('#oqMemoryPlot',[['atom',a,'red'],['no memory',b,'ink']],[0,25,0,1],'time','excitation')
 $('#oqMemoryRead').innerHTML=zero?'The atom is empty at the time <b>'+round(zero,1)+'</b> and is then excited again, up to <b>'+(back**2<.0001?'less than 0.01':round(100*back**2,2))+'%</b>.':'The excitation falls all the time. '+(l>=5?'The two curves are close.':'')
})
practice('#oqPractice',[
['A qubit has T₁ = 50 μs, and pure dephasing alone would take 100 μs. What is T₂?','μs',50,.2,'The rates add: 1/T₂ is 1/(2T₁) plus the rate of pure dephasing.','0.01 + 0.01 = 0.02 per μs, so 50 μs.'],
['Each passing atom has records with the overlap 0.98. After how many atoms is the contrast halved?','atoms',34.3,.8,'Solve 0.98ⁿ = 0.5.','ln 0.5/ln 0.98 = 34.3.'],
['A qubit with the frequency 5 GHz is in equilibrium at 50 mK. How often is it excited? The energy hf corresponds to 0.240 K.','percent',.82,.02,'The ratio of the two populations is e^(−0.240/0.050).','e^(−4.8) = 0.0082, and dividing by 1.0082 hardly changes it.'],
['Friction takes 100 s, the thermal wavelength is 1 pm, and the two places are 1 μm apart. How long does the coherence last?','picoseconds',100,2,'Multiply the time of friction by (λ/Δx)².','100 s × (10⁻⁶)² = 10⁻¹⁰ s.'],
['A pulse that should move all ions is interrupted by 16 looks. Which share arrives in the upper level?','percent',13.3,.3,'Use ½(1 − cosⁿ(π/n)).','cos(π/16) = 0.98079, and its 16th power is 0.733. Half of the rest is 0.133.'],
['A laser drives an atom with Ω = 2γ. Which share is excited in the steady state?','units',.4444,.004,'Insert Ω = 2γ in Ω²/(γ² + 2Ω²).','4/9 = 0.444.']])
})();
