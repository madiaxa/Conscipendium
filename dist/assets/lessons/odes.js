'use strict';
;(function(){
// The empty bucket
sliders('#odTank',[['Time at which it ran dry',-3,0,.1,-1]],T=>{
 const h=(t,T)=>t<T?(T-t)**2:0,line=T=>{const p=[];for(let i=0;i<=200;i++){const t=-5+i/40;p.push([t,h(t,T)])}return p}
 plotChart('#odTankPlot',[['your history',line(T),'red'],['others',line(-2.5),'muted'],['',[],'muted'],['',line(-1.5),'muted'],['',[],'muted'],['',line(-.5),'muted']],[-5,0,0,16],'time','water height',[[0,0,'now','ink']])
 $('#odTankRead').innerHTML='<b>The rule accepts this history.</b> The bucket was empty from time '+round(T,1)+' on, and at time −4 the water stood '+round(h(-4,T),2)+' units high. At every moment the height falls at the rate 2√h. So the empty bucket at time 0 does not fix its past.'
})
// Picard iteration
let eq=0,corr=2
const mul=(a,b)=>{const c=Array(a.length+b.length-1).fill(0);a.forEach((x,i)=>b.forEach((y,j)=>c[i+j]+=x*y));return c}
const integral=p=>[0,...p.map((c,i)=>c/(i+1))],val=(p,x)=>p.reduceRight((s,c)=>s*x+c,0)
function drawPic(){
 let p=[eq?0:1]
 for(let k=0;k<corr;k++){if(eq){const q=mul(p,p);q[0]+=1;p=integral(q)}else{p=integral(p);p[0]=1}p=p.slice(0,70)}
 const b=eq?1.5:2,exact=eq?Math.tan:Math.exp,far=eq?1.2:1,a=[],s=[]
 for(let i=0;i<=300;i++){const x=b*i/300;a.push([x,val(p,x)]);s.push([x,exact(x)])}
 plotChart('#odPicPlot',[['guess after '+corr,a,'red'],['true solution',s,'ink']],[0,b,0,4],'t','y')
 const d=t=>Math.abs(val(p,t)-exact(t))
 $('#odPicRead').innerHTML='After '+corr+(corr===1?' correction':' corrections')+' the guess is off by <b>'+round(d(.5),5)+'</b> at t = 0.5 and by <b>'+round(d(far),5)+'</b> at t = '+far+'. The curves agree first near the start.'+(eq?' The true solution tan t leaves every picture before t = π/2 ≈ 1.571.':'')
}
sliders('#odPic',[['Corrections',0,6,1,2]],n=>{corr=n;drawPic()})
bank('#odPicKind',['y′ = y, y(0) = 1','y′ = 1 + y², y(0) = 0'],k=>{eq=k;drawPic()})
// Door closer
const door=(c,t)=>{const d=c*c/4-1,g=Math.exp(-c*t/2)
 if(Math.abs(d)<1e-9)return g*(1+t)
 if(d<0){const w=Math.sqrt(-d);return g*(Math.cos(w*t)+c/(2*w)*Math.sin(w*t))}
 const r=Math.sqrt(d),p=-c/2+r,q=-c/2-r;return (p*Math.exp(q*t)-q*Math.exp(p*t))/(p-q)}
sliders('#odOsc',[['Damping c',0,4,.1,.4]],c=>{
 const pts=[],crit=[];let last=0
 for(let i=0;i<=400;i++){const t=i/20;pts.push([t,door(c,t)]);crit.push([t,door(2,t)])}
 for(let i=0;i<=8000;i++){const t=i/20;if(Math.abs(door(c,t))>.05)last=t}
 plotChart('#odOscPlot',[['this door',pts,'red'],['c = 2',crit,'muted']],[0,20,-1,1],'time','opening')
 $('#odOscRead').innerHTML=(c===0?'<b>Undamped.</b> The door swings for ever.':c<1.999?'<b>Underdamped.</b> The door swings through and comes back.':c<2.001?'<b>Critically damped.</b> The door closes without swinging through.':'<b>Overdamped.</b> The door creeps toward the frame and never swings through.')+(c===0?'':' From time '+round(last,1)+' on it stays within 5% of the closed position.')
})
// Phase portrait
sliders('#odPhase',[['Trace T',-3,3,.1,-1],['Determinant D',-3,3,.1,-1]],(T,D)=>{
 const X=x=>310+58*x,Y=y=>200-58*y,f=(x,y)=>[y,-D*x+T*y]
 let g='<defs><clipPath id="odClip"><rect x="20" y="10" width="580" height="380"/></clipPath></defs><rect x="20" y="10" width="580" height="380" fill="none" stroke="var(--line)"/>'+svgSeg(20,200,600,200,'line',2)+svgSeg(310,10,310,390,'line',2)
 const starts=[[2,1],[-2,-1],[1,-2.4],[-1,2.4],[3.6,-2.2],[-3.6,2.2],[.7,.3],[-.7,-.3]]
 g+='<g clip-path="url(#odClip)">'
 for(const s of starts)for(const dir of [1,-1]){
  let [x,y]=s,d='M'+X(x).toFixed(1)+' '+Y(y).toFixed(1);const h=.02*dir,way=[]
  for(let i=0;i<(dir>0?700:350);i++){
   const a=f(x,y),b=f(x+h/2*a[0],y+h/2*a[1]),c=f(x+h/2*b[0],y+h/2*b[1]),e=f(x+h*c[0],y+h*c[1])
   x+=h*(a[0]+2*b[0]+2*c[0]+e[0])/6;y+=h*(a[1]+2*b[1]+2*c[1]+e[1])/6
   if(Math.abs(x)>7||Math.abs(y)>5)break
   if(i%2){d+='L'+X(x).toFixed(1)+' '+Y(y).toFixed(1);way.push([X(x),Y(y)])}
  }
  g+='<path d="'+d+'" fill="none" stroke="var(--'+(dir>0?'red':'muted')+')" stroke-width="2.2"/>'
  if(dir>0&&way.length>12){const [p,q]=[way[9],way[12]],r=Math.hypot(q[0]-p[0],q[1]-p[1]);if(r>1)g+=svgArrow(q[0]-(q[0]-p[0])/r*14,q[1]-(q[1]-p[1])/r*14,q[0],q[1],'red',2.2)}
 }
 g+='</g>'+starts.map(([x,y])=>'<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="5" fill="var(--ink)"/>').join('')+svgTag(592,192,'x','muted','end')+svgTag(320,28,'y','muted')
 $('#odPhasePlot').innerHTML=g
 const q=T*T-4*D,zero=v=>Math.abs(v)<1e-9;let name,why
 if(zero(D)){name='A line of rest points.';why='One eigenvalue is 0'+(zero(T)?' and there is only one direction of eigenvectors':', the other is '+round(T,2))+'.'}
 else if(D<0){const r=Math.sqrt(q);name='Saddle, unstable.';why='The eigenvalues '+round((T+r)/2,2)+' and '+round((T-r)/2,2)+' have different signs. Only two solutions run into the origin.'}
 else if(q<-1e-9){const w=Math.sqrt(-q)/2;name=zero(T)?'Center, stable.':T<0?'Spiral into the origin, stable.':'Spiral away from the origin, unstable.';why='The eigenvalues are '+(zero(T)?'±':round(T/2,2)+' ± ')+round(w,2)+'i.'+(zero(T)?' Every solution closes on itself.':'')}
 else{const r=Math.sqrt(Math.max(0,q));name=T<0?'Node, stable.':'Node, unstable.';why=r<1e-6?'Both eigenvalues are '+round(T/2,2)+'.':'The eigenvalues are '+round((T+r)/2,2)+' and '+round((T-r)/2,2)+'.'}
 $('#odPhaseRead').innerHTML='<b>'+name+'</b> '+why
})
// Lorenz equations
const lorenz=x0=>{let p=[x0,1,20];const f=([x,y,z])=>[10*(y-x),x*(28-z)-y,x*y-8/3*z],go=(p,k,h)=>p.map((v,i)=>v+h*k[i]),out=[[0,p[0]]],h=.005,all=[p]
 for(let i=1;i<=10000;i++){const a=f(p),b=f(go(p,a,h/2)),c=f(go(p,b,h/2)),d=f(go(p,c,h));p=p.map((v,j)=>v+h*(a[j]+2*b[j]+2*c[j]+d[j])/6);all.push(p);if(i%4===0)out.push([i*h,p[0]])}
 return {out,all}}
const base=lorenz(1)
sliders('#odLor',[['First difference 10⁻ᵏ with k',1,12,1,3]],k=>{
 const other=lorenz(1+10**-k);let at=-1
 for(let i=0;i<base.all.length;i++)if(Math.hypot(...base.all[i].map((v,j)=>v-other.all[i][j]))>5){at=i*.005;break}
 const end=Math.min(50,Math.max(20,Math.ceil((at<0?50:at)/10)*10+10))
 plotChart('#odLorPlot',[['first start',base.out,'ink'],['second start',other.out,'red']],[0,end,-24,24],'time','x')
 $('#odLorRead').innerHTML='The starts differ by '+(k<7?(10**-k).toFixed(k):'10 to the power −'+k)+'. '+(at<0?'Up to time 50 the solutions stay closer than 5.':'<b>At time '+round(at,1)+' the solutions are more than 5 apart.</b> From then on one says nothing about the other.')
})
// Shooting
sliders('#odShoot',[['λ',.2,17,.1,2.5]],l=>{
 const w=Math.sqrt(l),pts=[];for(let i=0;i<=200;i++){const x=Math.PI*i/200;pts.push([x,Math.sin(w*x)/w])}
 const end=Math.sin(w*Math.PI)/w,hit=[1,2,3,4].find(n=>Math.abs(n*n-l)<1e-6)
 plotChart('#odShootPlot',[['solution',pts,'red'],['',[[0,0],[Math.PI,0]],'muted']],[0,3.1416,-2.4,2.4],'x','height',[[Math.PI-.001,Math.max(-2.4,Math.min(2.4,end)),'','ink']])
 $('#odShootRead').innerHTML=hit?'<b>A hit.</b> The curve ends at height 0 with '+hit+(hit===1?' arch':' arches')+'. So λ = '+hit*hit+' is an eigenvalue.':'The curve ends at height <b>'+round(end,3)+'</b>, '+(end>0?'above':'below')+' the peg.'
})
practice('#odPractice',[
['A capacitor obeys y′ = −0.5y with y(0) = 12 volts, t in seconds. What is the voltage after 4 seconds?','volts',1.624,.01,'The solution is 12 e to the power −0.5t.','12 e⁻² ≈ 1.62.'],
['Solve y′ + 2y = 6 with y(0) = 0. What is y(1)?','units',2.594,.01,'The constant solution is 3. The rest decays like e to the power −2t.','y = 3 − 3e⁻²ᵗ, so y(1) ≈ 2.594.'],
['A mass of 2 kg hangs on a spring with k = 50 newtons per meter. Which damping coefficient c is critical?','kg per second',20,.01,'Set c² = 4mk.','c² = 4 × 2 × 50 = 400.'],
['The equation y′ = y² with y(0) = 4 has a solution that ends in finite time. When?','units of time',.25,.002,'Separate the variables. The solution is 1/(1/y(0) − t).','The denominator 1/4 − t vanishes at t = 0.25.'],
['A string obeys −y″ = λy with y(0) = y(2) = 0. What is the smallest eigenvalue?','units',2.467,.01,'sin(√λ × 2) must vanish for the first time.','√λ × 2 = π, so λ = π²/4 ≈ 2.467.']])
})();
