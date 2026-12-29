'use strict';
;(function(){
const {PI,sin,cos,sqrt,exp,abs}=Math
const curve=(pts,c,w=3,dash='')=>'<path d="M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'" fill="none" stroke="var(--'+c+')" stroke-width="'+w+'" stroke-linejoin="round"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'
const dot=(x,y,r,c)=>'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r+'" fill="var(--'+c+')"/>'
// Sum of exp(i k u²) over detours from -w to w
sliders('#paArrow',[['Largest detour u',.1,4,.05,.6],['Weight of the particle k',1,20,1,3]],(w,k)=>{
 const n=1600,du=2*w/n,pts=[[0,0]];let x=0,y=0
 for(let i=0;i<n;i++){const u=-w+(i+.5)*du;x+=cos(k*u*u)*du;y+=sin(k*u*u)*du;pts.push([x,y])}
 const whole=sqrt(PI/k),s=235/whole,mid=[x/2,y/2],X=p=>310+s*(p[0]-mid[0]),Y=p=>165-s*(p[1]-mid[1]),far=whole/2/sqrt(2)
 let g=dot(310-s*far,165+s*far,6,'neg')+dot(310+s*far,165-s*far,6,'neg')
 g+=curve(pts.map(p=>[X(p),Y(p)]),'muted',2)+svgArrow(X([0,0]),Y([0,0]),X([x,y]),Y([x,y]),'red',5)
 $('#paArrowPlot').innerHTML=g
 const size=Math.hypot(x,y),turn=k*w*w/(2*PI)
 $('#paArrowRead').innerHTML='The sum has the length <b>'+round(size,3)+'</b>. With all detours it would be '+round(whole,3)+'. The outermost arrow is turned by '+round(turn,2)+' full turns. '+(turn<.17?'All arrows still point nearly the same way.':abs(size-whole)<.06*whole?'Wider detours hardly change the sum any more.':'The outer arrows are beginning to work against the inner ones.')
})
// Oscillator from 1 to .5 in the time T = half periods
sliders('#paWig',[['Time in half periods',.3,1.7,.1,.6],['Number n of the wiggle',1,5,1,1],['Size A of the wiggle',-1,1,.05,.4]],(h,n,A)=>{
 const s=abs(h-1)<.05?.95:h,T=s*PI,a=1,b=.5,B=(b-a*cos(T))/sin(T),c=[],d=[]
 for(let i=0;i<=200;i++){const t=T*i/200,x=a*cos(t)+B*sin(t);c.push([i/200,x]);d.push([i/200,x+A*sin(n*PI*t/T)])}
 const top=Math.max(2,Math.ceil(Math.max(...c.map(p=>abs(p[1])))+1))
 plotChart('#paWigPlot',[['with wiggle',d,'red'],['classical path',c,'ink']],[0,1,-top,top],'time as a share of T','x')
 const S=T/4*(n*n*PI*PI/T/T-1)*A*A
 $('#paWigRead').innerHTML='The wiggle changes the action by <b>'+(S>0?'+':'')+round(S,3)+'</b>. '+(A===0?'Give it some size.':S>0?'It costs action.':'It lowers the action. The classical path is not a minimum here, only stationary.')+(s!==h?' (Shown for 0.95, because at exactly half a period only x = −1 can be reached from 1.)':'')
})
// Two slits with flux. Angle in milliradians
const lam=.05006,sep=280,wid=50
let kind=0,flux=0
function fluxDraw(){
 const f=(m,phi)=>{const th=m*1e-3,e=PI*wid*th/lam,env=abs(e)<1e-9?1:(sin(e)/e)**2;return env*(kind?1/4:cos(PI*sep*th/lam+PI*phi)**2)}
 const a=[],b=[];for(let i=0;i<=600;i++){const m=-1+i/300;a.push([m,f(m,flux)]);b.push([m,f(m,0)])}
 plotChart('#paFluxPlot',kind?[['one slit',a,'red']]:[['with flux',a,'red'],['no flux',b,'muted']],[-1,1,0,1],'angle in thousandths of a radian','probability')
 $('#paFluxRead').innerHTML=kind?'<b>One slit gives no stripes, and the flux changes nothing.</b> There are no paths on the other side to compare with.':'In the middle the probability is <b>'+round(100*f(0,flux),0)+'%</b> of its largest value. The phase between the two sides is '+round(360*flux,0)+'°.'+(flux===1?' A full unit of flux cannot be noticed.':'')
}
bank('#paFluxKind',['Both slits open','One slit open'],k=>{kind=k;fluxDraw()})
sliders('#paFlux',[['Flux in units of h/e',0,1,.05,.25]],v=>{flux=v;fluxDraw()})
// Closed random paths of the oscillator, exact for N slices
let beta=4,N=32,path=[],total=0,count=0
const gauss=()=>sqrt(-2*Math.log(1-Math.random()))*cos(2*PI*Math.random())
const lam2=k=>{const e=beta/N;return 4/e*sin(PI*k/N)**2+e}
function onePath(){
 const x=Array(N).fill(gauss()/sqrt(lam2(0)*N))
 for(let k=1;k<=N/2;k++){const s=1/sqrt(lam2(k)),u=gauss()*s,v=gauss()*s,q=k===N/2?sqrt(1/N):sqrt(2/N);for(let j=0;j<N;j++)x[j]+=q*(u*cos(2*PI*k*j/N)+(k===N/2?0:v*sin(2*PI*k*j/N)))}
 return x
}
function ringDraw(){
 const pts=path.map((x,i)=>[i*beta/N,x]);if(pts.length)pts.push([beta,path[0]])
 plotChart('#paRingPlot',[['one path',pts,'red'],['classical width',[[0,1/sqrt(beta)],[beta,1/sqrt(beta)]],'neg']],[0,beta,-3,3],'imaginary time','x')
 let l=0;for(let k=0;k<N;k++)l+=1/lam2(k)/N
 const e=.5/Math.tanh(beta/2)
 $('#paRingRead').innerHTML=(count?'<b>Average of x² over '+commas(count)+' paths: '+round(total/count,3)+'.</b> ':'')+'The exact value is <b>'+round(e,3)+'</b>, and '+round(l,3)+' for '+N+' slices. A classical particle would have '+round(1/beta,3)+'.'
}
function sample(m){for(let i=0;i<m;i++){path=onePath();total+=path.reduce((s,x)=>s+x*x,0)/N;count++}ringDraw()}
sliders('#paRing',[['Inverse temperature βħω',.5,12,.5,4],['Number of slices',4,128,4,32]],(b,n)=>{beta=b;N=n;total=0;count=0;sample(1)})
$('#paRingGo').onclick=()=>sample(200)
// Double well: V = (x²-a²)²/(8a²), S0 = 2a²/3, levels by bisection on a grid
function levels(a){
 const L=a+4.5,n=700,h=2*L/(n+1),d=[],o=-.5/h/h
 for(let i=1;i<=n;i++){const x=-L+i*h;d.push(1/h/h+(x*x-a*a)**2/(8*a*a))}
 const below=E=>{let c=0,q=1;for(let i=0;i<n;i++){q=d[i]-E-(i?o*o/q:0);if(q===0)q=1e-300;if(q<0)c++}return c}
 return [1,2].map(k=>{let lo=0,hi=5;for(let j=0;j<46;j++){const m=(lo+hi)/2;if(below(m)>=k)hi=m;else lo=m}return (lo+hi)/2})
}
sliders('#paWell',[['Action S₀ of the instanton in units of ħ',2,10,.5,5]],S=>{
 const a=sqrt(1.5*S),[E0,E1]=levels(a),gap=E1-E0,f=2*sqrt(6*S/PI)*exp(-S),V=[],top=Math.max(1,a*a/8*1.35)
 for(let i=0;i<=300;i++){const x=-6+i/25;V.push([x,(x*x-a*a)**2/(8*a*a)])}
 plotChart('#paWellPlot',[['potential',V,'ink'],['level 2',[[-6,E1],[6,E1]],'neg'],['level 1',[[-6,E0],[6,E0]],'red']],[-6,6,0,top],'x','energy')
 $('#paWellRead').innerHTML='Exact splitting <b>'+gap.toPrecision(3)+'</b>, instanton formula <b>'+f.toPrecision(3)+'</b>. The formula is '+round(100*(f/gap-1),0)+'% too large. The barrier has the height '+round(a*a/8,2)+' and the lowest level lies at '+round(E0,3)+'.'
})
practice('#paPractice',[
['A free electron has 1 ns to travel. Up to which detour √(ħT/2m) do paths matter? Take ħ = 1.055 × 10⁻³⁴ J s and m = 9.11 × 10⁻³¹ kg.','micrometers',.2406,.004,'Put T = 10⁻⁹ s into the root and convert meters to micrometers.','√(1.055 × 10⁻³⁴ × 1e-9 / 1.822e-30) = 2.41e-7 m = 0.24 micrometers.'],
['An oscillator with m = ω = ħ = 1 has βħω = 2. What is the average of x²?','units',.6565,.002,'Use ½ coth(1).','coth 1 = 1.3130, so the average is 0.657. The classical value would be 0.5.'],
['Electrons pass on both sides of a hidden flux of 0.2 h/e. By how many degrees do their phases differ?','degrees',72,.1,'One unit h/e gives a full turn.','0.2 × 360° = 72°.'],
['A Gaussian variable has the average square 2. What is the average of its fourth power?','units',12,.01,'Count the pairings of four factors.','Three pairings, each worth 2 × 2, give 12.'],
['Between two valleys S₀/ħ grows from 5 to 8 while ω stays the same. By which factor does the splitting change?','units (a number below 1)',.06298,.0006,'Take the exponential and the square root of S₀.','e⁻³ × √(8/5) = 0.0498 × 1.265 = 0.063.']])
})();
