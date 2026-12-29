'use strict';
;(function(){
const dot=(x,y,r,c)=>'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r+'" fill="var(--'+c+')"/>'
const line=(pts,c,w=3,extra='')=>'<path d="M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'" fill="none" stroke="var(--'+c+')" stroke-width="'+w+'" stroke-linejoin="round" '+extra+'/>'
const rad=Math.PI/180

sliders('#mfLinesVars',[['Direction of the arrow (°)',0,360,1,30],['Distance d (m)',-2,2,.1,1]],(t,d)=>{
 const c=Math.cos(t*rad),s=Math.sin(t*rad),X=x=>150+55*x,Y=y=>150-55*y,k=Math.floor(t/180),th=t-180*k,e=k%2?-d:d
 const a=[d*c-2.4*s,d*s+2.4*c],b=[d*c+2.4*s,d*s-2.4*c]
 const SX=x=>360+220*x/180,SY=y=>150-50*y,flip=e===0?0:-e
 $('#mfLinesPlot').innerHTML='<circle cx="150" cy="150" r="7" fill="var(--ink)"/>'+svgTag(138,172,'nail','muted','end')+svgSeg(X(a[0]),Y(a[1]),X(b[0]),Y(b[1]),'red',4)+(d?svgArrow(150,150,X(d*c),Y(d*s),'neg',3):'')+
  '<rect x="360" y="40" width="220" height="220" fill="var(--soft)" stroke="none"/>'+svgArrow(360,260,360,40,'ink',3)+svgArrow(580,40,580,260,'ink',3)+svgSeg(360,150,580,150,'line',2)+dot(SX(th),SY(e),9,'red')+(th===0?dot(SX(180),SY(flip),9,'red'):'')+svgTag(360,284,'0°','muted','middle')+svgTag(580,284,'180°','muted','middle')+svgTag(470,28,'strip of all lines','muted','middle')
 $('#mfLinesRead').innerHTML='<b>This line has the coordinates '+round(th,0)+'° and '+round(e,1)+' m in the strip.</b> '+(th===0&&t?'The arrow has turned by '+t+'°. '+(k%2?'The line is the one that began with d = '+round(-d,1)+' m.':'It is the line from the beginning.'):th===0?'The same line appears at the other edge, at 180° with d = '+round(flip,1)+' m. The arrows show how the edges are glued.':'An arrow turned by 180° with d = '+round(-d,1)+' m would give the same line.')
})

sliders('#mfVelVars',[['Position on the circle (°)',-85,265,5,20]],t=>{
 const c=Math.cos(t*rad),s=Math.sin(t*rad),R=95,X=x=>310+R*x,Y=y=>165-R*y,north=Math.abs(1-s)<1e-9,south=Math.abs(1+s)<1e-9
 let g='<circle cx="310" cy="165" r="'+R+'" fill="none" stroke="var(--ink)" stroke-width="3"/>'+svgSeg(20,165,600,165,'muted',2)+dot(310,70,6,'ink')+dot(310,260,6,'ink')+svgTag(322,62,'N','ink')+svgTag(322,284,'S','ink')
 const u=c/(1-s),w=c/(1+s),cl=v=>Math.max(-2.95,Math.min(2.95,v))
 if(!north){const k=cl(u)/u||0;g+=svgSeg(310,70,Math.abs(u)<1e-9?310:X(cl(u)),Math.abs(u)<1e-9?165:70+95*k,'red',2);if(Math.abs(u)<2.95)g+=dot(X(u),165,7,'red')+svgTag(X(u),190,'u','red','middle')}
 if(!south){const k=cl(w)/w||0;g+=svgSeg(310,260,Math.abs(w)<1e-9?310:X(cl(w)),Math.abs(w)<1e-9?165:260-95*k,'neg',2,'8 5');if(Math.abs(w)<2.95)g+=dot(X(w),165,7,'neg')+svgTag(X(w),148,'w','neg','middle')}
 g+=dot(X(c),Y(s),8,'ink')+svgArrow(X(c),Y(s),X(c)-42*s,Y(s)-42*c,'ink',3)
 $('#mfVelPlot').innerHTML=g
 const du=1/(1-s),dw=-1/(1+s)
 $('#mfVelRead').innerHTML=north?'<b>The point is at the north pole.</b> The first chart does not reach it. In the second, w = 0 and the velocity is '+round(dw,2)+'.':south?'<b>The point is at the south pole.</b> The second chart does not reach it. In the first, u = 0 and the velocity is '+round(du,2)+'.':'<b>u = '+round(u,2)+' with velocity '+round(du,2)+', and w = '+round(w,2)+' with velocity '+round(dw,2)+'.</b> '+(Math.abs(u)>1e-9?'The rule gives '+round(du,2)+' × (−1/u²) = '+round(-du/u/u,2)+', which agrees.':'')
})

sliders('#mfLevelVars',[['Level c',-4,4,.1,0]],c=>{
 const f=x=>x**3-3*x+c,X=x=>330+80*x,Y=y=>180-42*y,N=1400,runs=[];let run=[]
 for(let i=0;i<=N;i++){const x=-3.2+6.4*i/N,v=f(x);if(v>=-1e-9)run.push([x,Math.sqrt(Math.max(0,v))]);else if(run.length){runs.push(run);run=[]}}
 if(run.length)runs.push(run)
 let g=svgSeg(40,180,600,180,'line',2)+svgSeg(330,15,330,345,'line',2)
 for(const r of runs){const up=r.filter(p=>p[1]<=4),lo=r[0][0]>-3.19;g+=line((lo?[[r[0][0],0]]:[]).concat(up).map(([x,y])=>[X(x),Y(y)]),'red',3.5)+line((lo?[[r[0][0],0]]:[]).concat(up).map(([x,y])=>[X(x),Y(-y)]),'red',3.5);if(r[r.length-1][0]<3.19)g+=svgSeg(X(r[r.length-1][0]),Y(r[r.length-1][1]),X(r[r.length-1][0]),Y(-r[r.length-1][1]),'red',3.5)}
 const up=Math.abs(c-2)<.01,down=Math.abs(c+2)<.01
 if(up)g+=dot(X(1),180,9,'ink');if(down)g+=dot(X(-1),180,9,'ink')
 $('#mfLevelPlot').innerHTML=g+svgTag(596,172,'x','muted','end')+svgTag(340,28,'y','muted')
 $('#mfLevelRead').innerHTML=up?'<b>Not a manifold.</b> At (1, 0) two strands cross, and both partial derivatives are 0.':down?'<b>Not a manifold of dimension 1.</b> The point (−1, 0) stands alone, and both partial derivatives are 0 there.':'<b>A smooth curve with '+(Math.abs(c)<2?'two pieces, one of them closed':'one piece')+'.</b> At every point of it some partial derivative is not 0.'
})

function roll(p,th,s){ // exact motion of the front axle at constant steering angle
 const w=Math.sin(th),h=p[2]+th
 return Math.abs(w)<1e-12?[p[0]+s*Math.cos(h),p[1]+s*Math.sin(h),p[2]]:[p[0]+(Math.sin(h+w*s)-Math.sin(h))/w,p[1]-(Math.cos(h+w*s)-Math.cos(h))/w,p[2]+w*s]
}
sliders('#mfParkVars',[['Size of a step',.05,.6,.05,.4],['Repeat the four steps',1,8,1,1]],(e,n)=>{
 let p=[0,0,0];for(let i=0;i<n;i++){p=roll(p,e,e);p=roll(p,0,-e)}
 const X=x=>330+105*x,Y=y=>235-105*y
 const car=([x,y,a],c,dash)=>{const T=(u,v)=>[X(x+u*Math.cos(a)-v*Math.sin(a)),Y(y+u*Math.sin(a)+v*Math.cos(a))],pts=[T(.3,.35),T(.3,-.35),T(-1.3,-.35),T(-1.3,.35),T(.3,.35)];return line(pts,c,3,dash?'stroke-dasharray="8 5"':'')+line([T(0,-.35),T(0,.35)],c,4)+line([T(-1,-.35),T(-1,.35)],c,4)+dot(...T(0,0),6,c)}
 $('#mfParkPlot').innerHTML=svgTag(20,28,'dashed: before, solid: after','muted')+car([0,0,0],'neg',true)+car(p,'red',false)
 const move=Math.hypot(p[0],p[1])
 $('#mfParkRead').innerHTML='<b>The front axle moved '+round(100*move,1)+' cm, and the car turned by '+round(p[2]/rad,1)+'°.</b> '+(n===1?'The square of the step is '+round(e*e,4)+', which would be '+round(100*e*e,1)+' cm and '+round(e*e/rad,1)+'°.':'The steering wheel is straight again.')
})

sliders('#mfIndexVars',[['Index at the left zero',-2,2,1,1],['Index at the right zero',-2,2,1,-1]],(p,q)=>{
 const ang=(x,y)=>p*Math.atan2(y,x+1.2)+q*Math.atan2(y,x-1.2),X=x=>310+58*x,Y=y=>200-58*y
 let g='<circle cx="310" cy="200" r="174" fill="none" stroke="var(--neg)" stroke-width="2.5" stroke-dasharray="8 6"/>'
 for(let i=-10;i<=10;i++)for(let j=-6;j<=6;j++){const x=i*.48,y=j*.48+.02;if(Math.min(Math.hypot(x+1.2,y),Math.hypot(x-1.2,y))<.3)continue;const a=ang(x,y),u=9*Math.cos(a),v=9*Math.sin(a);g+=svgArrow(X(x)-u,Y(y)+v,X(x)+u,Y(y)-v,Math.hypot(x,y)<3?'ink':'muted',2)}
 $('#mfIndexPlot').innerHTML=g+dot(X(-1.2),200,9,'red')+dot(X(1.2),200,9,'red')
 let turn=0,last=ang(3,0);for(let k=1;k<=720;k++){const b=k*Math.PI/360,a=ang(3*Math.cos(b),3*Math.sin(b));let d=a-last;d-=2*Math.PI*Math.round(d/2/Math.PI);turn+=d;last=a}
 const t=Math.round(turn/2/Math.PI)
 $('#mfIndexRead').innerHTML='<b>On the large circle the arrow turns '+Math.abs(t)+(Math.abs(t)===1?' time':' times')+(t?(t>0?' with':' against')+' the direction of travel':'')+', and '+round(p,0)+(q<0?' − '+(-q):' + '+q)+' = '+round(p+q,0)+'.</b> '+(p+q===2?'This is the total that a wind on a sphere needs.':p+q===0?'This is the total that a wind on a torus needs. The two zeros could be removed together.':'')
})

sliders('#mfRimVars',[['The number a',0,1,.05,0],['Dent in the rim',0,.6,.05,.3]],(a,w)=>{
 const N=720,P=Array.from({length:N+1},(_,i)=>{const t=2*Math.PI*i/N,r=1+w*Math.cos(3*t);return [1.6*r*Math.cos(t)+.4,r*Math.sin(t)]})
 let total=0,area=0,g='';const parts=[]
 for(let i=0;i<N;i++){const [x,y]=P[i],[u,v]=P[i+1],mx=(x+u)/2,my=(y+v)/2,c=(1-a)*mx*(v-y)-a*my*(u-x);total+=c;area+=(x*v-u*y)/2;parts.push(c)}
 const X=x=>270+92*x,Y=y=>165-92*y
 for(let k=0;k<48;k++){const c=parts.slice(k*15,k*15+15).reduce((s,z)=>s+z,0);g+=line(P.slice(k*15,k*15+16).map(([x,y])=>[X(x),Y(y)]),c<0?'neg':'red',Math.min(20,2+90*Math.abs(c)),c<0?'stroke-dasharray="4 4"':'')}
 $('#mfRimPlot').innerHTML='<path d="M'+P.map(([x,y])=>X(x).toFixed(1)+' '+Y(y).toFixed(1)).join('L')+'Z" fill="var(--soft)"/>'+g+svgTag(20,318,'Thicker means more. Dashed parts are negative.','muted')
 $('#mfRimRead').innerHTML='<b>The integral around the rim is '+round(total,3)+', and the area is '+round(area,3)+'.</b> '+(a===0?'Here the form is x dy. Parts that run left or right contribute little.':a===1?'Here the form is −y dx. Parts that run up or down contribute little.':'The contributions have moved along the rim, and the total has not changed.')
})
})();
