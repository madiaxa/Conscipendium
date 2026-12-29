'use strict';
;(function(){
const tidy=(x,d)=>String(Number(x.toFixed(d))).replace('-','−')
const path=(pts,fill,stroke,w=2.5,close=true)=>'<path d="M'+pts.map(([x,y])=>x.toFixed(1)+' '+y.toFixed(1)).join('L')+(close?'Z':'')+'" fill="'+(fill?'var(--'+fill+')':'none')+'" stroke="var(--'+stroke+')" stroke-width="'+w+'" stroke-linejoin="round"/>'
const ring=(x,y,r,fill,stroke='red')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r.toFixed(1)+'" fill="'+(fill?'var(--'+fill+')':'none')+'" stroke="var(--'+stroke+')" stroke-width="2.5"/>'
// Angle marks and a parallel through the top
const mark=(x,y,from,to,r,c)=>'<path d="M'+x+' '+y+'L'+(x+r*Math.cos(from)).toFixed(1)+' '+(y-r*Math.sin(from)).toFixed(1)+'A'+r+' '+r+' 0 0 0 '+(x+r*Math.cos(to)).toFixed(1)+' '+(y-r*Math.sin(to)).toFixed(1)+'Z" fill="var(--'+c+')" stroke="var(--ink)" stroke-width="1.5"/>'
sliders('#shAngle',[['Top corner, left to right',0,10,.5,3],['Height',2,6,.5,4]],(t,h)=>{
 const S=36,ax=130,by=260,bx=ax+10*S,tx=ax+t*S,ty=by-h*S,a=Math.atan2(h,t),b=Math.atan2(h,10-t),c=Math.PI-a-b,A=Math.round(a*180/Math.PI),B=Math.round(b*180/Math.PI),C=180-A-B
 let g=svgSeg(20,ty,600,ty,'muted',2,'7 5')+mark(ax,by,0,a,30,'node')+mark(bx,by,Math.PI-b,Math.PI,30,'node')+mark(tx,ty,Math.PI,Math.PI+a,30,'node')+mark(tx,ty,2*Math.PI-b,2*Math.PI,30,'node')
 g+=path([[ax,by],[bx,by],[tx,ty]],'','red',3)
 g+=svgTag(ax-10,by+24,A+'°','ink','end')+svgTag(bx+10,by+24,B+'°')+svgTag(tx-40,ty-10,A+'°','ink','end')+svgTag(tx+40,ty-10,B+'°')+svgTag(tx,ty-10,C+'°','red','middle')
 $('#shAnglePlot').innerHTML=g
 $('#shAngleRead').innerHTML='<b>'+A+'° + '+B+'° + '+C+'° = 180°.</b> The angles are rounded to whole degrees. The two angles beside the top corner equal the angles at the base.'
})
sliders('#shFence',[['Width in meters',.5,11.5,.5,2]],w=>{
 const h=12-w,S=23,x0=40,y1=288;let g=''
 for(let i=0;i<=24;i++)g+=svgSeg(x0+i*S,y1-12*S,x0+i*S,y1,'line',1)
 for(let i=0;i<=12;i++)g+=svgSeg(x0,y1-i*S,x0+24*S,y1-i*S,'line',1)
 g+='<rect x="'+x0+'" y="'+(y1-h*S)+'" width="'+w*S+'" height="'+h*S+'" fill="var(--node)" stroke="var(--red)" stroke-width="3"/>'+svgTag(x0+w*S+12,y1-h*S/2+5,tidy(h,1)+' m','red')+svgTag(x0+w*S+12,y1-8,'width '+tidy(w,1)+' m','red')
 $('#shFencePlot').innerHTML=g
 $('#shFenceRead').innerHTML='<b>Area '+tidy(w*h,2)+' m².</b> The perimeter is 2 × '+tidy(w,1)+' + 2 × '+tidy(h,1)+' = 24 m. '+(w===6?'This is the square, and no other rectangle holds more.':'The square with sides of 6 m would hold '+tidy(36-w*h,2)+' m² more.')
})
sliders('#shPush',[['Position of the top',-3,11,.5,2],['Height',1,5,.5,4]],(t,h)=>{
 const S=40,x0=150,y1=250,P=(x,y)=>[x0+x*S,y1-y*S],side=(u,v)=>Math.hypot(u,v)
 $('#shPushPlot').innerHTML=svgSeg(10,y1-h*S,610,y1-h*S,'muted',1.5,'7 5')+svgSeg(10,y1,610,y1,'muted',1.5)+path([P(0,0),P(6,0),P(t,h)],'node','red',3)+svgSeg(...P(t,h),...P(t,0),'ink',2,'4 4')+svgTag(x0+3*S,y1+24,'base 6','ink','middle')+svgTag(P(t,0)[0]+(t>10?-8:8),y1-h*S/2,'height '+tidy(h,1),'ink',t>10?'end':'start')
 $('#shPushRead').innerHTML='<b>Area 6 × '+tidy(h,1)+' / 2 = '+tidy(3*h,1)+'.</b> The perimeter is '+tidy(6+side(t,h)+side(6-t,h),1)+'. '+(t<0||t>6?'The height now lies outside the triangle, and the formula still holds.':'')
})
// Two arrangements of four right triangles
let kind=0,legs=[4,2]
function pyth(){
 const [a,b]=legs,S=290/(a+b),x0=165,y0=20,P=(x,y)=>[x0+x*S,y0+y*S],n=a+b,tri=pts=>path(pts.map(p=>P(...p)),'node','muted',2);let g=''
 if(kind===0)g=tri([[0,0],[a,0],[0,b]])+tri([[a,0],[n,0],[n,a]])+tri([[n,a],[n,n],[b,n]])+tri([[0,b],[b,n],[0,n]])+path([P(a,0),P(n,a),P(b,n),P(0,b)],'','red',4)+svgTag(...P(n/2,n/2+.1),'c²','red','middle')
 else g=tri([[a,0],[n,0],[n,a]])+tri([[a,0],[n,a],[a,a]])+tri([[0,a],[a,a],[a,n]])+tri([[0,a],[a,n],[0,n]])+path([P(0,0),P(a,0),P(a,a),P(0,a)],'','red',4)+path([P(a,a),P(n,a),P(n,n),P(a,n)],'','red',4)+svgTag(...P(a/2,a/2+.1),'a²','red','middle')+svgTag(...P(a+b/2,a+b/2+.1),'b²','red','middle')
 g+=path([P(0,0),P(n,0),P(n,n),P(0,n)],'','ink',3)
 $('#shPythPlot').innerHTML=g
 const c=a*a+b*b
 $('#shPythRead').innerHTML='<b>'+(kind?a+'² + '+b+'² = '+a*a+' + '+b*b+' = '+c+'.':'c² = '+n*n+' − 4 × '+tidy(a*b/2,1)+' = '+c+'.')+'</b> '+(kind?'The two free squares have this area together.':'The large square has the area '+n*n+', and each triangle has '+tidy(a*b/2,1)+'.')+' So c = '+(Number.isInteger(Math.sqrt(c))?Math.sqrt(c):'√'+c+', about '+tidy(Math.sqrt(c),2))+'.'
}
bank('#shPythKind',['First arrangement','Second arrangement'],i=>{kind=i;pyth()},0)
sliders('#shPyth',[['Side a',1,8,1,4],['Side b',1,8,1,2]],(a,b)=>{legs=[a,b];pyth()})
// A cube made of unit cubes
sliders('#shScale',[['Scale factor',1,6,1,2]],k=>{
 const S=Math.min(60,190/k),d=S*.42,x0=310-k*(S+d)/2,y0=270;let g=''
 g+=path([[x0,y0],[x0+k*S,y0],[x0+k*S,y0-k*S],[x0,y0-k*S]],'node','red')+path([[x0,y0-k*S],[x0+k*S,y0-k*S],[x0+k*(S+d),y0-k*(S+d)],[x0+k*d,y0-k*(S+d)]],'paper','red')+path([[x0+k*S,y0],[x0+k*(S+d),y0-k*d],[x0+k*(S+d),y0-k*(S+d)],[x0+k*S,y0-k*S]],'paper','red')
 for(let i=1;i<k;i++)g+=svgSeg(x0+i*S,y0,x0+i*S,y0-k*S,'red',1)+svgSeg(x0+i*S,y0-k*S,x0+i*S+k*d,y0-k*(S+d),'red',1)+svgSeg(x0,y0-i*S,x0+k*S,y0-i*S,'red',1)+svgSeg(x0+k*S,y0-i*S,x0+k*(S+d),y0-i*S-k*d,'red',1)+svgSeg(x0+i*d,y0-k*S-i*d,x0+k*S+i*d,y0-k*S-i*d,'red',1)+svgSeg(x0+k*S+i*d,y0-i*d,x0+k*S+i*d,y0-k*S-i*d,'red',1)
 $('#shScalePlot').innerHTML=g
 $('#shScaleRead').innerHTML='<b>Length × '+k+', surface × '+k*k+', volume × '+k**3+'.</b> The large cube has '+k**3+(k===1?' small cube':' small cubes')+' inside and '+6*k*k+' small squares outside. For each small cube there '+(6/k===1?'is 1 square':'are '+tidy(6/k,2)+' squares')+' of surface.'
})
// Slices of a circle in a row
sliders('#shPizza',[['Slices',4,48,2,8]],n=>{
 const r=88,cx=100,cy=165,step=2*Math.PI/n;let g=''
 const slice=(x,y,mid,on)=>{const p=q=>(x+r*Math.cos(q)).toFixed(1)+' '+(y-r*Math.sin(q)).toFixed(1);return '<path d="M'+x.toFixed(1)+' '+y.toFixed(1)+'L'+p(mid-step/2)+'A'+r+' '+r+' 0 0 0 '+p(mid+step/2)+'Z" fill="var(--'+(on?'node':'paper')+')" stroke="var(--red)" stroke-width="1.5"/>'}
 for(let i=0;i<n;i++)g+=slice(cx,cy,(i+.5)*step,i%2)
 const half=r*Math.sin(step/2),deep=r*Math.cos(step/2),x0=265
 for(let i=0;i<n;i++)g+=i%2?slice(x0+(i+1)*half,cy+deep/2,Math.PI/2,1):slice(x0+(i+1)*half,cy-deep/2,-Math.PI/2,0)
 const w=n*half
 g+=svgSeg(x0,cy+70,x0+w,cy+70,'ink',2)+svgTag(x0+w/2,cy+94,'about '+tidy(w/r,3)+' × r','ink','middle')+svgTag(cx,cy+120,'radius r','muted','middle')
 $('#shPizzaPlot').innerHTML=g
 $('#shPizzaRead').innerHTML='<b>The row is about '+tidy(w/r,3)+' × r wide.</b> With more slices the width approaches π × r, which is 3.142 × r. The height approaches r.'
})
// Equal cross-sections
sliders('#shBall',[['Height of the cut in parts of r',0,1,.05,.3]],h=>{
 const r=105,y1=140,L=150,R=465,y=y1-h*r,s=Math.sqrt(1-h*h)*r
 let g='<path d="M'+(L-r)+' '+y1+'A'+r+' '+r+' 0 0 1 '+(L+r)+' '+y1+'Z" fill="var(--paper)" stroke="var(--ink)" stroke-width="2.5"/>'
 g+=path([[R-r,y1],[R-r,y1-r],[R,y1],[R+r,y1-r],[R+r,y1]],'paper','ink')+svgSeg(R-r,y1-r,R+r,y1-r,'muted',1.5,'5 4')
 g+=svgSeg(L-s,y,L+s,y,'red',5)+svgSeg(R-r,y,R-h*r,y,'red',5)+svgSeg(R+h*r,y,R+r,y,'red',5)
 const k=.72,cy=242
 g+=ring(L,cy,Math.max(.5,s*k),'node')+ring(R,cy,r*k,'node')+(h?ring(R,cy,h*r*k,'paper'):'')+svgTag(310,20,'from the side','muted','middle')+svgTag(310,cy+5,'the cut','muted','middle')
 $('#shBallPlot').innerHTML=g
 $('#shBallRead').innerHTML='<b>Both cuts have the area '+tidy(1-h*h,4)+' × πr².</b> Left: a disk whose squared radius is 1 − '+tidy(h*h,4)+' = '+tidy(1-h*h,4)+' in units of r². Right: the full disk, 1, without a hole of '+tidy(h*h,4)+'.'
})
})();
