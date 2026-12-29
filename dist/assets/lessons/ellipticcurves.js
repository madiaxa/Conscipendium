'use strict';
;(function(){
// Exact fractions as pairs of BigInt, with a positive denominator.
const gcd=(a,b)=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b)[a,b]=[b,a%b];return a}
const Q=(n,d=1n)=>{if(d<0n){n=-n;d=-d}const g=gcd(n,d)||1n;return [n/g,d/g]}
const add=(a,b)=>Q(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),neg=a=>[-a[0],a[1]],sub=(a,b)=>add(a,neg(b)),mul=(a,b)=>Q(a[0]*b[0],a[1]*b[1]),div=(a,b)=>Q(a[0]*b[1],a[1]*b[0])
const eq=(a,b)=>a[0]===b[0]&&a[1]===b[1],num=a=>Number(a[0])/Number(a[1]),show=a=>(String(a[0])+(a[1]===1n?'':'/'+a[1])).replace('-','−')
const q=(n,d=1)=>Q(BigInt(n),BigInt(d))

// The cannonball curve 6y² = x(x + 1)(2x + 1).
const first=()=>[[q(0),q(0)],[q(-1),q(0)],[q(-1,2),q(0)],[q(1),q(1)],[q(1),q(-1)]]
let list=first(),I=0,J=3,third=null
function join(P,R){
 let m
 if(eq(P[0],R[0])){if(!eq(P[1],R[1])||P[1][0]===0n)return null
  m=div(add(mul(q(6),mul(P[0],P[0])),add(mul(q(6),P[0]),q(1))),mul(q(12),P[1]))}
 else m=div(sub(R[1],P[1]),sub(R[0],P[0]))
 const x=sub(sub(mul(q(3),mul(m,m)),q(3,2)),add(P[0],R[0]))
 return {m,p:[x,add(P[1],mul(m,sub(x,P[0])))]}
}
const name=P=>'('+show(P[0])+', '+show(P[1])+')'
function hunt(note=''){
 const P=list[I],R=list[J],r=join(P,R);third=r&&r.p
 const pts=[P,R].concat(third?[third]:[]).map(p=>p.map(num)),far=Math.max(2,...pts.map(p=>Math.abs(p[0])*1.08)),L=-Math.max(1.5,far*.12),W=560/(far-L)
 const f=x=>x*(x+1)*(2*x+1)/6,H=Math.max(1.6,...pts.map(p=>Math.abs(p[1])*1.12),Math.sqrt(f(Math.min(far,2)))*.8)
 const X=x=>30+(x-L)*W,Y=y=>170-155*y/H
 let g=svgSeg(20,170,600,170,'line',2)+svgSeg(X(0),10,X(0),330,'line',2)
 for(const [a,b] of [[-1,-.5],[0,far]])for(const e of [1,-1]){const s=[];for(let i=0;i<=160;i++){const t=i/160,x=a+(b-a)*(b===far?t*t:(1-Math.cos(Math.PI*t))/2),y=e*Math.sqrt(Math.max(0,f(x)));if(Math.abs(y)<=H*1.05)s.push(X(x).toFixed(1)+','+Y(y).toFixed(1))}g+='<polyline points="'+s.join(' ')+'" fill="none" stroke="var(--ink)" stroke-width="3"/>'}
 if(r){const m=num(r.m),x0=pts[0][0],y0=pts[0][1],at=x=>y0+m*(x-x0);let a=L,b=far;if(m){const u=x0+(-H-y0)/m,v=x0+(H-y0)/m;a=Math.max(a,Math.min(u,v));b=Math.min(b,Math.max(u,v))}g+=svgSeg(X(a),Y(at(a)),X(b),Y(at(b)),'red',2)}
 else g+=svgSeg(X(pts[0][0]),10,X(pts[0][0]),330,'red',2)
 pts.forEach((p,i)=>{g+='<circle cx="'+X(p[0]).toFixed(1)+'" cy="'+Y(p[1]).toFixed(1)+'" r="'+(i>1?9:7)+'" fill="var(--'+(i>1?'red':'ink')+')" stroke="var(--paper)" stroke-width="2"/>'})
 $('#ecHuntPlot').innerHTML=g
 const big=third&&third[0][1]===1n&&third[0][0]>1n
 $('#ecHuntRead').innerHTML=(note?'<b>'+note+'</b> ':'')+(I===J?'Tangent at '+name(P):'Line through '+name(P)+' and '+name(R))+': '+(third?'the third point is <b>'+name(third)+'</b>.'+(big?' <b>This is a whole number larger than 1.</b>':''):'<b>it is vertical, so the third point is at infinity.</b>')+' The list: '+list.map((p,i)=>(i+1)+'. '+name(p)).join(', ')+'.'
}
function controls(){
 $('#ecHunt').innerHTML=''
 const last=list.length-1
 range($('#ecHunt'),'ecHuntA','First point',1,last+1,1,I+1,v=>{I=v-1;hunt()})
 range($('#ecHunt'),'ecHuntB','Second point',1,last+1,1,J+1,v=>{J=v-1;hunt()})
}
controls();hunt()
$('#ecHuntAdd').onclick=()=>{
 if(!third)return hunt('There is no point to add.')
 if(list.some(p=>eq(p[0],third[0])&&eq(p[1],third[1])))return hunt('This point is already in the list.')
 if(list.length>=12)return hunt('The list is full. Start again to try another way.')
 list.push(third);controls();hunt('Point '+list.length+' was added.')
}
$('#ecHuntNew').onclick=()=>{list=first();I=0;J=3;controls();hunt()}

// Multiples of (0, 0) on y² + y = x³ − x. The slope, then the reflection y → −y − 1.
const P0=[q(0),q(0)],plus=(A,B)=>{
 const m=eq(A[0],B[0])?div(sub(mul(q(3),mul(A[0],A[0])),q(1)),add(mul(q(2),A[1]),q(1))):div(sub(B[1],A[1]),sub(B[0],A[0]))
 const x=sub(sub(mul(m,m),A[0]),B[0]),y=add(A[1],mul(m,sub(x,A[0])));return [x,sub(neg(y),q(1))]
}
const mult=[P0];while(mult.length<40)mult.push(plus(mult.at(-1),P0))
const size=a=>{const t=[a[0]<0n?-a[0]:a[0],a[1]].reduce((u,v)=>u>v?u:v);return Math.log(Number(t))}
const hs=mult.map(p=>size(p[0]))
sliders('#ecMult',[['Multiple n',1,40,1,6]],n=>{
 const X=v=>40+13.8*v,Y=v=>315-3.55*v
 let g=svgSeg(40,315,600,315,'line',2)+svgSeg(40,15,40,315,'line',2),path=''
 for(let v=0;v<=40;v++)path+=(v?'L':'M')+X(v).toFixed(1)+' '+Y(.0511114*v*v).toFixed(1)
 g+='<path d="'+path+'" fill="none" stroke="var(--muted)" stroke-width="2"/>'
 hs.forEach((h,i)=>{g+='<circle cx="'+X(i+1).toFixed(1)+'" cy="'+Y(h).toFixed(1)+'" r="'+(i+1===n?8:4)+'" fill="var(--'+(i+1===n?'red':'ink')+')"/>'})
 $('#ecMultPlot').innerHTML=g+svgTag(52,32,'height h(nP)','muted')+svgTag(600,335,'n','muted','end')
 const x=mult[n-1][0],d=String(x[0]<0n?-x[0]:x[0]).length,e=String(x[1]).length
 $('#ecMultRead').innerHTML='<span style="overflow-wrap:anywhere">x('+n+'P) = <b>'+show(x)+'</b></span>. The longer of the two numbers has '+Math.max(d,e)+(Math.max(d,e)===1?' digit':' digits')+'. The height is '+round(hs[n-1],2)+', and h/n² is '+round(hs[n-1]/n/n,4)+'.'
})

// Products of N_p/p for y² + y = x³ + ax² + bx + c. The bad prime of each curve is left out.
const four=[['A','y² + y = x³ + x² − 2x',1,-2,0,389],['B','y² + y = x³ − x²',-1,0,0,11],['C','y² + y = x³ − 7x + 6',0,-7,6,5077],['D','y² + y = x³ − x',0,-1,0,37]]
const primes=[];for(let n=2;n<2000;n++){let ok=true;for(let d=2;d*d<=n;d++)if(n%d===0){ok=false;break}if(ok)primes.push(n)}
const curves=four.map(([,,a,b,c,bad])=>{let v=0;return primes.map(p=>{
 if(p!==bad){const r=new Int8Array(p);for(let y=0;y<p;y++)r[(y*y+y)%p]++;let n=1;for(let x=0;x<p;x++)n+=r[(((((x+a)*x+b)%p*x+c)%p)+p)%p];v+=Math.log(n/p)}return Math.exp(v)})})
let pick=0,limit=120
bank('#ecBsdBank',four.map(c=>'Curve '+c[0]),i=>{pick=i;bsd()})
range($('#ecBsd'),'ecBsdX','Primes up to X',10,1999,1,limit,v=>{limit=v;bsd()})
function bsd(){
 const X=p=>40+90*(Math.log(p)-Math.log(2)),top=Math.max(...curves.flatMap(c=>c)),Y=v=>315-290*Math.log(v+1)/Math.log(top+1)
 let g=svgSeg(40,315,600,315,'line',2)+svgSeg(40,15,40,315,'line',2)
 curves.forEach((c,k)=>{let d='';primes.forEach((p,i)=>{if(p<=limit)d+=(d?'L':'M')+X(p).toFixed(1)+' '+Y(c[i]).toFixed(1)});const n=primes.filter(p=>p<=limit).length-1
  g+='<path d="'+d+'" fill="none" stroke="var(--'+(k===pick?'red':'ink')+')" stroke-width="'+(k===pick?4:2)+'"/>'+svgTag(X(primes[n])+8,Y(c[n])+5,four[k][0],k===pick?'red':'ink')})
 ;[10,100,1000].forEach(v=>{g+=svgTag(X(v),335,v,'muted','middle')})
 $('#ecBsdPlot').innerHTML=g
 const n=primes.filter(p=>p<=limit).length-1
 $('#ecBsdRead').innerHTML='Curve '+four[pick][0]+' is '+four[pick][1]+'. The product up to '+limit+' is <b>'+round(curves[pick][n],1)+'</b>. The largest prime used is '+primes[n]+'. Both scales are logarithmic.'
}
practice('#ecPractice',[
 ['On y² = x³ − 2, double the point (3, 5). What is its new x, as a decimal?','decimal form',1.29,.005,'λ = 27/10 and x₃ = λ² − 6.','7.29 − 6 = 1.29, which is 129/100.'],
 ['How many points of order exactly 5 has an elliptic curve over ℂ?','points',24,.01,'E[5] ≅ (ℤ/5)².','25 − 1 = 24.'],
 ['A curve has 9 points modulo 7. What is the trace of Frobenius at 7?','whole numbers',-1,.01,'a = p + 1 − N.','7 + 1 − 9 = −1.'],
 ['A curve has E(ℚ) ≅ ℤ/2 × ℤ³. How many elements has E(ℚ)/2E(ℚ)?','elements',16,.01,'Each factor contributes a factor 2.','2 × 2³ = 16.']
])
})();
