'use strict';
;(function(){
 const line=(x,y,u,v,c='muted',w=2,dash='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="var(--'+c+')" stroke-width="'+w+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'
 const dot=(x,y,r=5,c='red')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="var(--'+c+')"/>'
 const poly=(pts,c='red',w=3,extra='')=>'<polyline fill="none" stroke="var(--'+c+')" stroke-width="'+w+'" '+extra+' points="'+pts.map(p=>p[0].toFixed(2)+','+p[1].toFixed(2)).join(' ')+'"/>'
 const TAU=2*Math.PI

 // Position and velocity for each named timetable.
 const paths=[
  ['Straight walk',0,3,t=>[-4+3*t,-1.5+t],t=>[3,1]],
  ['Uneven walk',0,3,t=>[-4+t*t,-1.5+t*t/3],t=>[2*t,2*t/3]],
  ['Circle',0,TAU,t=>[2.5*Math.cos(t),2.5*Math.sin(t)],t=>[-2.5*Math.sin(t),2.5*Math.cos(t)]],
  ['Ellipse',0,TAU,t=>[4.5*Math.cos(t),1.8*Math.sin(t)],t=>[-4.5*Math.sin(t),1.8*Math.cos(t)]],
  ['Cusp',-1.4,1.4,t=>[t*t*1.8-2,t*t*t],t=>[3.6*t,3*t*t]]
 ]
 let which=0,part=25
 function path(){
  const [,a,b,p,v]=paths[which],X=q=>[310+q[0]*52,180-q[1]*52],t=a+(b-a)*part/100,now=p(t),vel=v(t)
  let g=line(20,180,600,180,'line')+line(310,10,310,350,'line')
  g+=poly(Array.from({length:201},(_,i)=>X(p(a+(b-a)*i/200))),'muted',2)
  for(let i=0;i<=24;i++)g+=dot(...X(p(a+(b-a)*i/24)),4,'neg')
  const A=X(now),B=X([now[0]+vel[0]/3,now[1]+vel[1]/3]),n=Math.hypot(B[0]-A[0],B[1]-A[1])
  if(n>3){
   const u=[(B[0]-A[0])/n,(B[1]-A[1])/n]
   g+=line(...A,...B,'red',3.5)+'<path d="M'+B[0]+' '+B[1]+'L'+(B[0]-11*u[0]-6*u[1])+' '+(B[1]-11*u[1]+6*u[0])+'L'+(B[0]-11*u[0]+6*u[1])+' '+(B[1]-11*u[1]-6*u[0])+'Z" fill="var(--red)"/>'
  }
  $('#pcPath').innerHTML=g+dot(...A,8)
  const speed=Math.hypot(...vel)
  $('#pcPathRead').textContent='t = '+round(t,2)+' · Position ('+now.map(n=>round(n,2)).join(', ')+') · Velocity ('+vel.map(n=>round(n,2)).join(', ')+') · Speed '+round(speed,2)+'. '+(speed<.02?'The point has stopped for an instant.':Math.abs(vel[0])<.02?'The tangent is vertical, so there is no slope.':'Slope '+round(vel[1]/vel[0],2)+'.')
 }
 bank('#pcPick',paths.map(p=>p[0]),i=>{which=i;path()})
 sliders('#pcPathVars',[['Progress through the range of t (%)',0,100,1,25]],n=>{part=n;path()})

 sliders('#pcRollVars',[['Wheel has turned (°)',0,720,5,240],['Light from center (× radius)',0,1.6,.05,1]],(deg,p)=>{
  const r=38,base=178,X=a=>70+r*(a-p*Math.sin(a)),Y=a=>base-r*(1-p*Math.cos(a)),a=deg*Math.PI/180
  const trail=n=>Array.from({length:241},(_,i)=>[X(n*i/240),Y(n*i/240)])
  let g=line(10,base,610,base,'ink',2)+poly(trail(2*TAU),'line',2)+(deg?poly(trail(a),'red',3.5):'')
  const cx=70+r*a,cy=base-r
  g+='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="var(--ink)" stroke-width="3"/>'+line(cx,cy,X(a),Y(a),'neg',2.5)+dot(cx,cy,4,'ink')+dot(X(a),Y(a),8)
  $('#pcRoll').innerHTML=g
  const vx=1-p*Math.cos(a),vy=p*Math.sin(a),s=Math.hypot(vx,vy)
  $('#pcRollRead').textContent='Center has moved '+round(a,2)+' radii. Light is at ('+round(a-p*Math.sin(a),2)+', '+round(1-p*Math.cos(a),2)+') radii. Its speed is '+round(s,2)+' times the bicycle’s. '+(s<.005?'It is standing still.':vx<-.005?'It is moving backward.':'It is moving forward.')
 })

 const gcd=(a,b)=>b?gcd(b,a%b):a
 let outside=0,teeth=[96,36,80]
 function gears(){
  const [R,r,pct]=teeth,sg=outside?1:-1,arm=R+sg*r,p=r*pct/100,k=arm/r,g0=gcd(R,r),turns=r/g0
  const reach=arm+p,s=190/Math.max(reach,R),n=Math.min(6000,Math.ceil(turns*180))
  const at=t=>outside?[arm*Math.cos(t)-p*Math.cos(k*t),arm*Math.sin(t)-p*Math.sin(k*t)]:[arm*Math.cos(t)+p*Math.cos(k*t),arm*Math.sin(t)-p*Math.sin(k*t)]
  const pts=Array.from({length:n+1},(_,i)=>at(TAU*turns*i/n).map(v=>v*s))
  $('#pcGear').innerHTML='<circle r="'+R*s+'" fill="none" stroke="var(--line)" stroke-width="3"/><circle cx="'+arm*s+'" r="'+r*s+'" fill="none" stroke="var(--neg)" stroke-width="1.5" stroke-dasharray="4 4"/>'+poly(pts,'red',1.8)+dot(...pts[0],5,'ink')
  $('#pcGearRead').textContent='Greatest common divisor '+g0+'. The figure closes after '+turns+(turns===1?' trip':' trips')+' around the ring with '+R/g0+(R/g0===1?' point':' points')+'. '+(!outside&&R===2*r?pct===100?'The half-size wheel draws a straight line.':'The half-size wheel draws an ellipse.':pct===0?'With the pen at the center it draws a plain circle.':'')
 }
 bank('#pcGearSide',['Roll inside','Roll outside'],i=>{outside=i;gears()})
 const gearRows=()=>sliders('#pcGearVars',[['Ring teeth',48,144,4,teeth[0]],['Wheel teeth',12,44,2,teeth[1]],['Pen from center (% of wheel radius)',0,100,5,teeth[2]]],(...v)=>{teeth=v;gears()})
 gearRows()
 $('#pcHalf').onclick=()=>{
  teeth=[80,40,100]
  if(outside)$$('#pcGearSide button')[0].onclick()
  gearRows()
 }

 sliders('#pcSwingVars',[['Side to side, a',1,7,1,3],['Up and down, b',1,7,1,2],['Phase φ (°)',0,180,5,40]],(a,b,deg)=>{
  const f=deg*Math.PI/180,pts=Array.from({length:721},(_,i)=>{const t=TAU*i/720;return [180*Math.sin(a*t+f),-180*Math.sin(b*t)]})
  $('#pcSwing').innerHTML='<rect x="-180" y="-180" width="360" height="360" fill="none" stroke="var(--line)" stroke-width="2"/>'+poly(pts,'red',3)
  const d=gcd(a,b),A=a/d,B=b/d
  const retraces=folded(A,B,f/d)
  $('#pcSwingRead').textContent='Ratio '+a+' : '+b+(d>1?', which reduces to '+A+' : '+B+' and runs '+d+' times':'')+'. '+(retraces?'At this phase the point retraces its track. Change the phase before counting touches.':'It touches the right side '+A+(A===1?' time':' times')+' and the top '+B+(B===1?' time.':' times.'))
 })
 function folded(A,B,f){
  // Sample the reversal t -> c - t that fixes y. y is symmetric about its own maxima.
  for(let m=0;m<2*B;m++){
   const c=(Math.PI*(2*m+1))/B
   let same=true
   for(let i=1;i<9&&same;i++)same=Math.abs(Math.sin(A*i*.37+f)-Math.sin(A*(c-i*.37)+f))<1e-6
   if(same)return true
  }
  return false
 }

 sliders('#pcLenVars',[['Half-width a (half-height is 1)',1,6,.25,3],['Number of chords',3,60,1,12]],(a,n)=>{
  const at=t=>[a*Math.cos(t),Math.sin(t)],sum=m=>{let s=0;for(let i=0;i<m;i++){const p=at(TAU*i/m),q=at(TAU*(i+1)/m);s+=Math.hypot(p[0]-q[0],p[1]-q[1])}return s}
  const s=Math.min(270/a,105),P=q=>[310+q[0]*s,135-q[1]*s],pts=m=>Array.from({length:m+1},(_,i)=>P(at(TAU*i/m)))
  $('#pcLen').innerHTML=poly(pts(240),'muted',2)+poly(pts(n),'red',3)+pts(n).slice(1).map(p=>dot(...p,4,'ink')).join('')
  const L=sum(n),T=sum(20000)
  $('#pcLenRead').textContent=n+' chords total '+round(L,4)+'. A very fine sum gives '+round(T,4)+'. The chords fall short by '+round(100*(T-L)/T,2)+'%.'
 })

 // Bézier control points in SVG units. Sliders mirror the selected point.
 let ctrl=[[70,280],[130,50],[430,40],[550,270]],chosen=1,tee=.5
 const mix=(p,q,t)=>[p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]
 const rounds=t=>{const out=[ctrl];while(out.at(-1).length>1)out.push(out.at(-1).slice(1).map((q,i)=>mix(out.at(-1)[i],q,t)));return out}
 function bezier(){
  const [,one,two,[at]]=rounds(tee)
  let g=poly(ctrl,'muted',1.5,'stroke-dasharray="6 5"')
  g+=poly(Array.from({length:121},(_,i)=>rounds(i/120)[3][0]),'red',4)
  g+=poly(one,'neg',2)+poly(two,'ink',2)+one.map(p=>dot(...p,4,'neg')).join('')+two.map(p=>dot(...p,4,'ink')).join('')
  ctrl.forEach((p,i)=>{
   g+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(i===chosen?13:10)+'" fill="var(--paper)" stroke="var(--'+(i===chosen?'red':'ink')+')" stroke-width="3"/><text x="'+p[0]+'" y="'+(p[1]+5)+'" font-size="14" text-anchor="middle" fill="var(--ink)">'+i+'</text>'
  })
  $('#pcBez').innerHTML=g+dot(...at,8)
  const v=[0,1,2].reduce((s,i)=>{const w=[(1-tee)**2,2*(1-tee)*tee,tee*tee][i]*3;return [s[0]+w*(ctrl[i+1][0]-ctrl[i][0]),s[1]-w*(ctrl[i+1][1]-ctrl[i][1])]},[0,0])
  const w=[(1-tee)**3,3*(1-tee)**2*tee,3*(1-tee)*tee*tee,tee**3]
  $('#pcBezRead').textContent='At t = '+round(tee,2)+' the weights are '+w.map(x=>round(x,3)).join(', ')+'. The curve is at ('+round(at[0],0)+', '+round(340-at[1],0)+') with speed '+round(Math.hypot(...v),0)+' units per unit of t.'
 }
 function setPoint(i,x,y){
  ctrl[i]=[Math.max(14,Math.min(606,x)),Math.max(14,Math.min(326,y))]
  bezier()
 }
 function fields(){
  const [x,y]=ctrl[chosen]
  sliders('#pcBezVars',[['Fraction t',0,1,.01,tee],['Point '+chosen+' across',14,606,1,Math.round(x)],['Point '+chosen+' up',14,326,1,Math.round(340-y)]],(t,a,b)=>{tee=t;setPoint(chosen,a,340-b)})
 }
 bank('#pcBezPick',['Point 0','Handle 1','Handle 2','Point 3'],i=>{chosen=i;fields()},1)
 const pad=$('#pcBez'),where=e=>{const b=pad.getBoundingClientRect();return [(e.clientX-b.left)*620/b.width,(e.clientY-b.top)*340/b.height]}
 let held=false
 pad.onpointerdown=e=>{
  const p=where(e),d=ctrl.map(q=>Math.hypot(q[0]-p[0],q[1]-p[1])),i=d.indexOf(Math.min(...d))
  if(d[i]>38)return
  held=true;pad.setPointerCapture(e.pointerId);$$('#pcBezPick button')[i].onclick()
 }
 pad.onpointermove=e=>{if(held)setPoint(chosen,...where(e))}
 pad.onpointerup=pad.onpointercancel=()=>{if(held){held=false;fields()}}

 practice('#pcPractice',[
  ['A point follows x = 4 − 2t, y = 1 + 3t. What is y when x = 0?','units',7,.01,'First find the t that makes x zero.','t = 2 gives y = 1 + 6 = 7.'],
  ['For x = 5 cos t, y = 5 sin t with t in seconds, what is the speed?','units per second',5,.01,'Square and add −5 sin t and 5 cos t.','√(25 sin² t + 25 cos² t) = 5.'],
  ['A wheel of radius 0.35 m rolls one full turn. How far along its path does a point on the rim travel?','meters',2.8,.005,'One arch of a cycloid has length 8r.','8 × 0.35 = 2.8. The bicycle itself moves about 2.2 m.'],
  ['A ring has 105 teeth and the wheel inside it has 30. How many points does the figure have?','points',7,.01,'The greatest common divisor is 15.','105 / 15 = 7.'],
  ['A cubic Bézier has control points at heights 0, 6, 6 and 0. How high is it at t = 1/2?','units',4.5,.001,'The weights at one half are 1/8, 3/8, 3/8 and 1/8.','(0 + 18 + 18 + 0)/8 = 4.5.'],
  ['What is the curvature of a circle of radius 0.2 m?','units of 1/m',5,.01,'Curvature is one divided by the radius.','1/0.2 = 5.']
 ])
})();
