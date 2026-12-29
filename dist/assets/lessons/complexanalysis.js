'use strict';
;(function(){
const num=(x,y,d=2)=>{const a=Math.abs(x)<.5*10**-d?0:x,b=Math.abs(y)<.5*10**-d?0:y;return b===0?round(a,d):(a===0?'':round(a,d)+' ')+(b<0?'− ':a===0?'':'+ ')+round(Math.abs(b),d)+'i'}
// A small cross and its image
let which=0,spot=[.8,.6]
const maps=[['z²',(x,y)=>[x*x-y*y,2*x*y],(x,y)=>[2*x,2*y]],['The conjugate z̄',(x,y)=>[x,-y]],['eᶻ',(x,y)=>[Math.exp(x)*Math.cos(y),Math.exp(x)*Math.sin(y)],(x,y)=>[Math.exp(x)*Math.cos(y),Math.exp(x)*Math.sin(y)]]]
function drawMap(){
 const [name,f,d]=maps[which],[x,y]=spot,h=.2
 const w=f(x,y),r=f(x+h,y),u=f(x,y+h),scale=Math.min(260,95/Math.max(.05,Math.hypot(r[0]-w[0],r[1]-w[1]),Math.hypot(u[0]-w[0],u[1]-w[1])))
 const arms=(cx,a,b,label,small)=>{let g='<rect x="'+(cx-140)+'" y="40" width="280" height="245" fill="none" stroke="var(--line)"/>'+svgTag(cx,28,label,'ink','middle')+svgTag(cx,312,small,'muted','middle')
  g+=svgArrow(cx,162,cx+a[0]*scale,162-a[1]*scale,'red',5)+svgSeg(cx,162,cx+b[0]*scale,162-b[1]*scale,'neg',5,'9 5')+'<circle cx="'+cx+'" cy="162" r="6" fill="var(--ink)"/>'
  return g+'<circle cx="'+(cx+b[0]*scale).toFixed(1)+'" cy="'+(162-b[1]*scale).toFixed(1)+'" r="6" fill="var(--neg)"/>'}
 const A=[r[0]-w[0],r[1]-w[1]],B=[u[0]-w[0],u[1]-w[1]]
 $('#caMapPlot').innerHTML=arms(155,[h,0],[0,h],'at z','z = '+num(x,y))+arms(465,A,B,'at the image','f(z) = '+num(w[0],w[1]))
 if(which===1)$('#caMapRead').innerHTML='<b>No derivative.</b> The step to the right is kept and the step upward is turned into a step downward. The quotients are 1 and −1. No single complex number does both.'
 else{const [a,b]=d(x,y),m=Math.hypot(a,b);$('#caMapRead').innerHTML=m<.005?'<b>The derivative is 0 here.</b> Turning by a fixed angle fails at this point, and the image of the cross is much smaller than the cross.':'<b>f′(z) = '+num(a,b)+'.</b> Both arms are stretched by about '+round(m,2)+' and turned by about '+round(Math.atan2(b,a)*180/Math.PI,0)+'°. The dashed arm stays a quarter turn ahead, up to the size of the step.'}
}
sliders('#caMap',[['Real part of z',-1.5,1.5,.1,.8],['Imaginary part of z',-1.5,1.5,.1,.6]],(x,y)=>{spot=[x,y];drawMap()})
bank('#caMapKind',maps.map(m=>m[0]),k=>{which=k;drawMap()})
// Taylor series of the hill
sliders('#caRad',[['Center a',-2,2,.1,0],['Terms',1,40,1,8]],(a,n)=>{
 const R=Math.sqrt(1+a*a),c=[],t=Math.atan2(-1,a),pts=[],hill=[]
 for(let k=0;k<n;k++)c.push((k%2?-1:1)*R**-(k+1)*-Math.sin((k+1)*t))
 // 1/(1+x²) is the imaginary part of 1/(x − i), so the coefficient is Im((−1)ᵏ/(a − i)ᵏ⁺¹).
 for(let i=0;i<=600;i++){const x=-3.5+7*i/600;hill.push([x,1/(1+x*x)]);pts.push([x,c.reduceRight((s,v)=>s*(x-a)+v,0)])}
 plotChart('#caRadPlot',[['partial sum',pts,'red'],['the hill',hill,'ink'],['',[[a-R,-1],[a-R,2]],'muted'],['',[],'muted'],['',[[a+R,-1],[a+R,2]],'muted']],[-3.5,3.5,-1,2],'x','height',[[a,1/(1+a*a),'a','ink']])
 $('#caRadRead').innerHTML='The radius is √(1 + a²) = <b>'+round(R,3)+'</b>. The series converges between '+round(a-R,2)+' and '+round(a+R,2)+', marked by the two upright lines. More terms do not move them.'
})
// Poles in a circle
const poles=[[0,1],[2,2],[-2,-4]]
sliders('#caRes',[['Center, real part',-3,3,.1,0],['Center, imaginary part',-2,2,.1,0],['Radius',.3,4,.1,1]],(p,q,r)=>{
 const X=x=>310+48*x,Y=y=>165-34*y*48/34,on=poles.find(([a])=>Math.abs(Math.hypot(a-p,q)-r)<.02)
 let g='<rect x="10" y="8" width="600" height="314" fill="none" stroke="var(--line)"/>'+svgSeg(10,165,610,165,'line',2)+svgSeg(310,8,310,322,'line',2)
 g+='<defs><clipPath id="caClip"><rect x="10" y="8" width="600" height="314"/></clipPath></defs><circle clip-path="url(#caClip)" cx="'+X(p).toFixed(1)+'" cy="'+Y(q).toFixed(1)+'" r="'+(48*r).toFixed(1)+'" fill="none" stroke="var(--ink)" stroke-width="3"/>'
 for(const [a,c] of poles){const inside=Math.hypot(a-p,q)<r;g+='<circle cx="'+X(a)+'" cy="165" r="8" fill="var(--'+(inside?'red':'paper')+')" stroke="var(--red)" stroke-width="3"/>'+svgTag(X(a),a?195:148,'residue '+(c<0?'−'+-c:c),'ink','middle')}
 $('#caResPlot').innerHTML=g
 if(on){$('#caResRead').innerHTML='<b>The circle runs through a pole.</b> The integral does not exist. Move the circle or change its radius a little.';return}
 let u=0,v=0;const n=4000
 for(let k=0;k<n;k++){const t=2*Math.PI*(k+.5)/n,x=p+r*Math.cos(t),y=q+r*Math.sin(t),dx=-r*Math.sin(t)*2*Math.PI/n,dy=r*Math.cos(t)*2*Math.PI/n
  let a=0,b=0;for(const [s,c] of poles){const m=(x-s)**2+y*y;a+=c*(x-s)/m;b-=c*y/m}
  u+=a*dx-b*dy;v+=a*dy+b*dx}
 const inside=poles.filter(([a])=>Math.hypot(a-p,q)<r),sum=inside.reduce((s,z)=>s+z[1],0)
 $('#caResRead').innerHTML='The integral divided by 2πi is <b>'+num(v/(2*Math.PI),-u/(2*Math.PI),3)+'</b>. '+(inside.length?'The circle holds '+inside.length+(inside.length===1?' pole':' poles')+' with the sum of residues '+(sum<0?'−'+-sum:sum)+'.':'The circle holds no pole.')
})
// Turns of the image around the origin
sliders('#caArg',[['Radius of the circle',.2,3,.05,.8]],r=>{
 const f=t=>{const c=k=>Math.cos(k*t),s=k=>Math.sin(k*t);return [r**3*c(3)-2*r*c(1)+2,r**3*s(3)-2*r*s(1)]},pts=[];let turn=0,least=1e9
 for(let i=0;i<=1440;i++){const w=f(Math.PI*2*i/1440);least=Math.min(least,Math.hypot(...w));if(i){const v=pts[i-1];turn+=Math.atan2(v[0]*w[1]-v[1]*w[0],v[0]*w[0]+v[1]*w[1])}pts.push(w)}
 const big=Math.max(...pts.map(p=>Math.max(Math.abs(p[0])/1.75,Math.abs(p[1])))),S=148/big,X=x=>310+S*x,Y=y=>172-S*y,n=Math.round(turn/(2*Math.PI))
 let g=svgSeg(20,172,600,172,'line',2)+svgSeg(310,16,310,328,'line',2)
 g+='<path d="M'+pts.map(p=>X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('L')+'Z" fill="none" stroke="var(--red)" stroke-width="3"/>'
 for(const i of [200,560,920,1280]){const u=X(pts[i][0]),v=Y(pts[i][1]),a=X(pts[i-12][0])-u,b=Y(pts[i-12][1])-v,d=Math.hypot(a,b);if(d>.5)g+=svgArrow(u+a/d*18,v+b/d*18,u,v,'red',4)}
 g+='<circle cx="310" cy="172" r="7" fill="var(--ink)"/>'+svgTag(300,196,'0','ink','end')
 $('#caArgPlot').innerHTML=g
 $('#caArgRead').innerHTML='The image goes around the origin <b>'+(n===0?'0 times':n===1?'once':n===2?'2 times':n+' times')+'</b>. So '+(n===0?'no zero has':n===1?'one zero has':n+' zeros have')+' an absolute value below '+round(r,2)+'. The curve comes as close to the origin as '+round(least,2)+'.'
})
practice('#caPractice',[
['What is the radius of convergence of the Taylor series of 1/(z² + 9) around z = 4?','units',5,.01,'The poles are at 3i and −3i. Measure the distance from 4.','√(16 + 9) = 5.'],
['What is the residue of z/((z − 1)(z − 3)) at z = 3?','units',1.5,.01,'Multiply by z − 3 and insert z = 3.','3/(3 − 1) = 1.5.'],
['Compute the integral of e²ᶻ/z² once counterclockwise around |z| = 1 and divide it by πi.','units',4,.01,'Find the coefficient of 1/z in the Laurent series.','e²ᶻ/z² = 1/z² + 2/z + …, so the integral is 2πi × 2 = 4πi.'],
['Compute the integral of 1/(x² + 4) over the whole real line.','units',1.5708,.002,'Close the path in the upper half-plane. The pole there is 2i.','The residue at 2i is 1/(4i), and 2πi/(4i) = π/2.'],
['How many zeros does z⁵ + 10z + 3 have with |z| below 1?','zeros',1,0,'On |z| = 1 compare 10z with the rest.','On the circle |10z| = 10 is larger than |z⁵ + 3| ≤ 4. So there are as many zeros as for 10z.']])
})();
