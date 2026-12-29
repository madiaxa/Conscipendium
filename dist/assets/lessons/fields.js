'use strict';
;(function(){
const arrow=(x,y,u,v,color,w=1.8)=>{
 const L=Math.hypot(u,v)
 if(L<.2)return ''
 const t=Math.min(7,.36*L)
 return '<path transform="translate('+x+' '+y+') rotate('+Math.atan2(v,u)*180/Math.PI+')" stroke="var(--'+color+')" stroke-width="'+w+'" fill="none" d="M0 0H'+L+'l-'+t+' -'+t/2+'M'+L+' 0l-'+t+' '+t/2+'"/>'
}
sliders('#headingControls',[['Heading (degrees)',0,360,.1,63.4],['Step length',.05,1.5,.05,.8]],(a,h)=>{
 const c=Math.cos(a*Math.PI/180),s=Math.sin(a*Math.PI/180),x=321,y=135
 let g='<path d="M10 190H530M266 8V314" stroke="var(--line)"/>'
 for(let n of [1,2,3,5,8,12,16,22])g+='<ellipse cx="266" cy="190" rx="'+55*Math.sqrt(n)+'" ry="'+55*Math.sqrt(n/2)+'" stroke="var(--'+(n==3?'ink':'line')+')" fill="none"/>'
 $('#contourMap').innerHTML=g+arrow(x,y,45,-90,'neg',3)+arrow(x,y,55*h*c,-55*h*s,'red',3)+'<circle cx="'+x+'" cy="'+y+'" r="4" fill="var(--ink)"/>'
 const rate=2*c+4*s,err=h*h*(c*c+2*s*s)
 $('#headingRead').textContent='Directional derivative '+round(rate)+' · Linear change '+round(h*rate)+' · Exact change '+round(h*rate+err)+' · Error '+round(err)
})
sliders('#fieldVars',[['Expansion a',-2,2,.1,.5],['Rotation b',-2,2,.1,1],['Radius',.5,2.5,.1,2],['Polygon sides',3,120,1,8]],(a,b,r,n)=>{
 const pt=i=>[r*Math.cos(i*2*Math.PI/n),r*Math.sin(i*2*Math.PI/n)],F=(x,y)=>[a*x-b*y,b*x+a*y]
 let g='',pts=[],work=0,flux=0
 for(let i=-7;i<=7;i++)for(let j=-4;j<=4;j++){
 const [u,v]=F(i/1.7,j/1.7),m=26/(1+Math.hypot(u,v))
 g+=arrow(270+35*i,165-35*j,m*u,-m*v,'neg')
 }
 for(let i=0;i<n;i++){
 const [x,y]=pt(i),[p,q]=pt(i+1),[u,v]=F((p+x)/2,(q+y)/2)
 pts.push((270+59.5*x)+','+(165-59.5*y));work+=u*(p-x)+v*(q-y);flux+=u*(q-y)-v*(p-x)
 }
 $('#fieldView').innerHTML=g+'<circle cx="270" cy="165" r="'+59.5*r+'" fill="none" stroke="var(--ink)" stroke-dasharray="4 4"/><polygon points="'+pts.join(' ')+'" stroke="var(--red)" stroke-width="2" fill="var(--red)" fill-opacity=".055"/>'
 $('#fieldRead').innerHTML='<b>Polygon / exact circle</b><br>Circulation '+round(work)+' / '+round(2*b*Math.PI*r*r)+'<br>Outward flux '+round(flux)+' / '+round(2*a*Math.PI*r*r)
})
practice('#fieldProblems',[
 ['A helix has radius 3 m and rises 4 m per radian. Find its length over a full turn.','meters',10*Math.PI,.03,'Find the constant speed with respect to angle.','The speed per radian is 5, so a full turn gives 10π m.'],
 ['For F = (x, 2y, 3z), find outward flux through the unit sphere.','flux units',8*Math.PI,.04,'Multiply the divergence by enclosed volume.','6 × 4π/3 = 8π.'],
 ['For f(x,y) = xy, evaluate the directional derivative at (2,1) toward (5,5).','units per distance',2.2,.01,'Normalize (3,4) before taking the dot product.','The gradient (1,2) dotted with (3/5,4/5) gives 11/5.']
])
})();
;(()=>{
sliders('#quadControl',[['Even panels',2,48,2,6]],n=>{
 let h=1/n,f=x=>4/(1+x*x),m=0,t=(f(0)+f(1))/2,s=2*t
 for(let i=0;i<n;i++){
  m+=f((i+.5)*h)
  if(i){t+=f(i*h);s+=(i%2?4:2)*f(i*h)}
 }
 $('#quadResult').innerHTML='<table><thead><tr><th>Rule</th><th>Estimate</th><th>Absolute error</th></tr></thead><tbody>'+[['Midpoint',m*h],['Trapezoid',t*h],['Simpson',s*h/3]].map(([k,v])=>'<tr><td>'+k+'</td><td>'+round(v,9)+'</td><td>'+Math.abs(v-Math.PI).toExponential(3)+'</td></tr>').join('')+'</tbody></table>'
})
sliders('#sumControl',[['Terms N',1,300,1,12]],n=>{
 let x=0,y=0
 for(let i=1;i<=n;i++){x+=1/i**2;y+=(i%2?1:-1)/i}
 $('#sumRead').innerHTML='Positive tail · '+round(1/(n+1),6)+' ≤ '+round(Math.PI**2/6-x,6)+' ≤ '+round(1/n,6)+'<br>Alternating error · '+round(Math.abs(Math.log(2)-y),6)+' ≤ '+round(1/(n+1),6)
})
practice('#secondExam',[
 ['Evaluate ∫ from 1 to e of ln x dx.','area',1,.001,'Use parts with dv = dx.','x ln x−x evaluates to zero at e and −1 at 1.'],
 ['Evaluate ∫ from 1 to infinity of x^(−5/2) dx.','area',2/3,.001,'Keep a finite upper bound first.','The primitive −(2/3)x^(−3/2) tends to zero at infinity.'],
 ['Find the radius of Σ (4x−8)ⁿ/n², n ≥ 1.','units',.25,.001,'Solve the strict ratio inequality.','|4(x−2)| < 1 gives radius 1/4. Both endpoints also converge.'],
 ['What is the length of (3 cos t,3 sin t) on 0 ≤ t ≤ π/2?','units',1.5*Math.PI,.001,'Integrate the speed.','The speed is 3 throughout the quarter turn.'],
 ['With the alternating-series bound, how many terms of Σ (−1)ⁿ⁺¹/n starting at 1 guarantee error ≤ 0.01? Give the smallest N under that bound.','terms',99,0,'Use the next term.','1/(N+1) ≤ 0.01 gives N ≥ 99.']
])
})();
