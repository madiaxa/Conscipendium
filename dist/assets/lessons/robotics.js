'use strict';
;(function(){
 const box=k=>$('#hr'+k),output=(k,s)=>box(k).textContent=s,svg=(k,s)=>box(k).innerHTML=s
 const lab=(k,rows,f)=>sliders('#hr'+k,rows,f),choice=(k,names,f)=>bank('#hr'+k,names,f)
 const {cos,sin,PI,atan2,hypot,sqrt,exp,abs}=Math,rad=x=>x*PI/180,deg=x=>180*x/PI
 const series=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
 const label=(x,y,t,c='ink',anchor='middle')=>'<text x="'+x+'" y="'+y+'" font-size="17" text-anchor="'+anchor+'" fill="var(--'+c+')">'+t+'</text>'
 const line=(a,b,c='muted',w=2)=>'<path d="M'+a+'L'+b+'" stroke="var(--'+c+')" fill="none" stroke-linecap="round" stroke-width="'+w+'"/>'
 const dot=([x,y],r=6,c='red')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="var(--'+c+')"/>'
 const link=(a,b,c='ink')=>line(a,b,c,9)+dot(a,6)+dot(b,6)
 const arrow=(p,v,c)=>{
  const q=[p[0]+v[0],p[1]+v[1]],a=atan2(v[1],v[0])
  return hypot(...v)<1?dot(p,3,c):line(p,q,c,3)+[-.48,.48].map(d=>line(q,[q[0]-10*cos(a+d),q[1]-10*sin(a+d)],c,3)).join('')
 }
 lab('Joints',[['Per leg',3,7,1,6],['Per arm',3,7,1,6],['Per gripper',0,5,1,1],['Waist',0,3,1,1],['Neck',0,3,1,2]],(leg,arm,hand,waist,neck)=>{
  let g=dot([300,39],26,'ink')+line([300,72],[300,192],'ink',17)+dot([300,75],7)+dot([300,158],8)
  for(const side of [1,-1]){
   const p=(x,y)=>[300+x*side,y]
   for(const chain of [[[0,92],[65,92],[97,147],[115,203]],[[0,190],[38,190],[42,264],[48,337],[74,337]]])
    for(let i=1;i<chain.length;i++)g+=link(p(...chain[i-1]),p(...chain[i]))
   for(const d of [-10,10])g+=line(p(115+d,203),p(115+d,222),'neg',5)
  }
  svg('Body',g+label(404,58,'Neck '+neck)+label(122,120,'Arm '+arm)+label(471,219,'Grip '+hand)+label(223,165,'Waist '+waist)+label(155,290,'Leg '+leg))
  const n=2*(leg+arm+hand)+waist+neck
  output('Count',n+' driven axes · '+(n+6)+' local coordinates with the floating base. Numbers beside paired parts apply to each side.')
 })
 lab('Camera',[['Right (cm)',-15,15,1,4],['Down (cm)',-20,30,1,12],['Forward (cm)',5,50,1,30],['Yaw (°)',-90,90,5,0]],(r,d,f,yaw)=>{
  const a=rad(yaw),x=10+f*cos(a)+r*sin(a),y=f*sin(a)-r*cos(a)
  const p=[300,244],v=[300-y*3,274-x*3]
  svg('View',line([300,300],[300,25])+line([38,274],[562,274])+label(350,30,'Forward')+label(50,260,'Left')+dot([300,274],6,'ink')+line(p,v,'muted')+arrow(p,[-72*sin(a),-72*cos(a)],'neg')+arrow(p,[56*cos(a),-56*sin(a)],'ink')+dot(p)+dot(v,8)+label(300,321,'Blue · view direction     Dark · camera right'))
  output('Point','Body (cm) · forward '+round(x,1)+' · left '+round(y,1)+' · up '+(90-d)+' · distance from shoulder at (0, −12, 78) cm is '+round(hypot(x,y+12,12-d),1)+' cm.')
 })
 const L=23,M=20
 let X=23,Z=20,sign=1
 function reach(){
  const v=(X*X+Z*Z-L*L-M*M)/(2*L*M),p=(x,z)=>[300+x*5,250-z*5],target=p(X,Z)
  let g=line([40,250],[560,250],'line')+line([300,10],[300,490],'line')+label(535,278,'x')+label(322,25,'z')
  for(const r of [43,3])g+='<circle cx="300" cy="250" r="'+5*r+'" stroke="var(--muted)" stroke-dasharray="6 4" fill="none"/>'
  let msg='Outside the reach interval of 3 to 43 cm.'
  if(abs(v)<=1){
   const b=sign*Math.acos(v),a=atan2(Z,X)-atan2(M*sin(b),L+M*cos(b)),e=p(L*cos(a),L*sin(a))
   g+=link(p(0,0),e)+link(e,target,'neg')
   msg='Shoulder '+round(deg(a),1)+'° · elbow '+round(deg(b),1)+'° · '+(abs(v)===1?'Singular posture':'Jacobian determinant '+round(.046*sin(b),5)+' m²')
  }
  svg('Reach',g+dot(target,9,'red')+dot(target,4,'paper'))
  output('Angles',msg)
 }
 lab('Arm',[['Forward (cm)',-46,46,1,23],['Height (cm)',-46,46,1,20]],(x,z)=>{X=x;Z=z;reach()})
 choice('Branch',['Positive elbow','Negative elbow'],i=>{sign=i?-1:1;reach()})
 lab('Rates',[['Elbow (°)',0,180,1,90],['Shoulder rad/s',-1,1,.1,1],['Elbow rad/s',-1,1,.1,-1]],(angle,a,b)=>{
  const t=rad(angle),x=-.2*sin(t),z=.2*cos(t),u=[x*a,(.23+z)*a],v=[x*b,z*b],w=[u[0]+v[0],u[1]+v[1]]
  const seg=(p,d,c)=>arrow(p,[225*d[0],-225*d[1]],c)
  svg('Velocity',line([34,158],[566,158],'line')+seg([300,158],u,'red')+seg([300+225*u[0],158-225*u[1]],v,'neg')+seg([300,158],w,'ink')+label(142,329,'Shoulder','red')+label(300,329,'Elbow','neg')+label(458,329,'Sum'))
  output('Speed','At a = 0° · x speed '+round(w[0])+' m/s · z speed '+round(w[1])+' m/s · '+(angle%180?'Two independent directions.':'Singular. Horizontal motion is unavailable.'))
 })
 lab('Load',[['Carton (kg)',0,1,.05,.25],['Shoulder (°)',-90,90,5,0],['Elbow (°)',-120,120,5,0]],(m,a,b)=>{
  const e=9.81*(.55*.12+.2*m)*cos(rad(a+b)),s=9.81*(.7*.115+(.55+m)*.23)*cos(rad(a))+e
  output('Torques','Countertorque · shoulder '+round(s)+' N m · elbow '+round(e)+' N m. A negative sign means the opposite direction.')
 })
 lab('Gear',[['Reduction',5,100,1,30],['Output torque (N m)',1,10,.5,4],['Speed (rad/s)',.5,5,.5,2]],(n,t,v)=>{
  const i=t/(.8*n*.08)
  output('Motor','At η = 0.8 and 0.08 N m/A · '+round(i,2)+' A '+(i>3?'(over 3 A)':'(within 3 A)')+' · '+round(n*v,1)+' rad/s '+(n*v>160?'(over 160)':'(within 160)')+' · reflected inertia '+round(.00002*n*n,5)+' kg m².')
 })
 lab('Heat',[['High current (A)',1,8,.5,6],['High fraction (%)',0,100,5,25]],(i,d)=>{
  const sq=1+(i*i-1)*d/100,T=1.6*sq,heat=m=>T*(1-exp(-m/8))
  graph('#hrThermal',[['Rise',series(90,u=>[30*u,heat(30*u)]),'red']],[0,30,0,Math.max(10,Math.ceil(T))],'Minutes','Rise (°C)')
  output('Degrees','RMS '+round(sqrt(sq),2)+' A · loss '+round(sq*.4,2)+' W · 10 min rise '+round(heat(10),1)+'°C · limiting rise '+round(T,1)+'°C.')
 })
 lab('Finger',[['Base (°)',0,85,5,30],['Middle (°)',0,95,5,30],['Tip (°)',0,85,5,30]],(a,b,c)=>{
  let x=0,y=0,g=''
  const pt=()=>[202+2.75*x,290-2.75*y]
  for(const [t,l] of [[a,45],[a+b,30],[a+b+c,20]]){
   const old=pt()
   x+=l*cos(rad(t));y+=l*sin(rad(t));g+=link(old,pt())
  }
  svg('Curl',line([30,290],[564,290],'line')+g)
  output('Pull','Tip ('+round(x,1)+', '+round(y,1)+') mm · 4 mm routing radius · excursion '+round(4*rad(a+b+c),2)+' mm.')
 })
 const gripMin=(m,u,a)=>m*(9.81+a)/(2*u)
 lab('Grip',[['Mass (kg)',.1,.7,.05,.25],['Friction μ',.1,.8,.05,.4],['Upward m/s²',0,4,.5,2],['Limit (N)',1,12,.5,6],['Selected (N)',0,15,.25,4]],(m,u,a,h,n)=>{
  const low=gripMin(m,u,a),x=v=>42+510*v/Math.max(15,Math.ceil(low))
  svg('Band',line([42,71],[552,71],'line',10)+(low<=h?line([x(low),71],[x(h),71],'neg',10):'')+line([x(low),43],[x(low),71],'red')+line([x(h),71],[x(h),99],'ink')+label(x(low),32,'Min')+label(x(h),122,'Max')+dot([x(n),71],9))
  output('Hold','Minimum '+round(low,3)+' N per pad · '+(low>h?'No feasible interval.':n>h?'Above the carton limit.':n<low?'Insufficient friction.':'Within both bounds.'))
 })
 lab('Pads',['A','B','C','D'].map((s,i)=>['Pad '+s+' (N)',0,8,.5,[1,2,3,4][i]]),(...v)=>{
  const total=v.reduce((a,b)=>a+b),m=v.reduce((a,b,i)=>a+b*(10*i-15),0)
  let g=v.map((f,i)=>'<rect x="'+(80+i*112)+'" y="'+(136-13*f)+'" width="104" height="'+13*f+'" fill="var(--neg)" opacity=".6"/>'+label(132+112*i,161,(-15+i*10)+' mm')).join('')
  if(total)g+=line([300+11.2*m/total,15],[300+11.2*m/total,139],'red',4)
  svg('Strip',g)
  output('Center','Total '+total+' N · center '+(total?round(m/total,2)+' mm':'undefined without load'))
 })
 lab('Stereo',[['Baseline (mm)',30,120,5,60],['Disparity (pixels)',2,120,1,60]],(b,d)=>{
  const f=600*b
  output('Range','Estimated depth '+round(f/d,1)+' mm · one-pixel interval '+round(f/(d+1),1)+' to '+round(f/(d-1),1)+' mm · width '+round(2*f/(d*d-1),1)+' mm.')
 })
 lab('Estimate',[['Reading (cm)',10,35,.5,26],['Prediction σ (cm)',.5,6,.5,2],['Reading σ (cm)',.5,6,.5,2]],(z,p,r)=>{
  const s=p*p+r*r,k=p*p/s,m=20+k*(z-20),u=p*r/sqrt(s)
  svg('Fusion',[[20,p,'Prediction','muted'],[z,r,'Sensor','red'],[m,u,'Estimate','neg']].map(([a,b,t,c],i)=>{
   const x=112+11*a,y=40+i*60
   return label(12,y+6,t,c,'start')+line([x-11*b,y],[x+11*b,y],c,4)+dot([x,y],8,c)+label(x,y+28,round(a,1))
  }).join(''))
  output('Fused','Gain '+round(k)+' · estimate '+round(m,2)+' cm · σ '+round(u,2)+' cm · standardized innovation '+round((z-20)/sqrt(s),2)+'.')
 })
function response(z,t){
  if(z===1)return 1-exp(-t)*(1+t)
  const w=sqrt(abs(1-z*z))
  if(z<1)return 1-exp(-z*t)*(cos(w*t)+z*sin(w*t)/w)
  return 1-((z+w)*exp((-z+w)*t)-(z-w)*exp((-z-w)*t))/(2*w)
 }
 lab('Servo',[['Damping ratio',0,2,.1,.5],['Natural rad/s',2,12,.5,6],['Target (°)',5,45,5,30]],(z,w,q)=>{
  const pts=series(240,x=>[3*x,q*response(z,3*x*w)])
  graph('#hrResponse',[['Angle',pts,'red'],['Target',[[0,q],[3,q]],'neg']],[0,3,0,2.1*q],'Seconds','Angle (°)')
  output('Damping',(!z?'Undamped':z===1?'Critical damping':z<1?'Underdamped':'Overdamped')+' · at one second '+round(q*response(z,w),2)+'° · peak overshoot '+round(z<1?100*exp(-PI*z/sqrt(1-z*z)):0,1)+'%.')
 })
 lab('Age',[['Capture (ms)',0,40,1,8],['Processing (ms)',0,100,1,22],['Delivery (ms)',0,50,1,4],['Wait for use (ms)',0,40,1,6],['Speed (m/s)',0,1,.01,.18]],(a,b,c,d,v)=>{
  const t=a+b+c+d
  output('Stale',t+' ms · possible movement '+round(t*v,2)+' mm · '+(t*v>8?'Exceeds 8 mm. Obtain a fresh observation.':'Within the modeled motion allowance.'))
 })
 const capture=(x,v,h)=>x+v*sqrt(h/9.81)
 let stance=0,values
 function balance(){
  const [x,v,h]=values,cp=capture(x,v,h),a=stance===2?.04:-.14,b=stance===1?-.04:.14,X=x=>300+500*x
  const test=u=>u<a||u>b?'outside':'inside'
  let g=line([X(a),110],[X(b),110],'neg',12)
  for(const j of [-1,1])g+=line([X(.09*j-.05),144],[X(.09*j+.05),144],stance&&stance!==(j<0?1:2)?'line':'ink',15)+label(X(.09*j),180,j<0?'L':'R')
  svg('Feet',g+line([X(x),55],[X(x),110],'ink')+dot([X(x),55],7,'ink')+line([X(cp),82],[X(cp),110],'red')+dot([X(cp),82])+label(300,25,'Dark · projection      Red · capture point'))
  output('Base','Support ['+a+', '+b+'] m · projection '+test(x)+' · capture point '+round(cp,4)+' m, '+test(cp)+'.')
 }
 lab('Balance',[['Lateral x (m)',-.2,.2,.01,.03],['Velocity (m/s)',-1,1,.01,.18],['Height (m)',.35,1,.05,.6]],(...v)=>{values=v;balance()})
 choice('Stance',['Both feet','Left only','Right only'],i=>{stance=i;balance()})
 const blend=u=>u**3*(10-15*u+6*u*u)
 lab('Step',[['Lift (mm)',10,100,5,60],['Duration (s)',.3,1.5,.1,.5],['Obstacle at (mm)',5,195,5,100],['Obstacle height (mm)',5,95,5,40]],(h,t,x,y)=>{
  const lift=u=>16*h*u*u*(1-u)**2
  let a=0,b=1
  for(let i=0;i<40;i++){const mid=(a+b)/2;if(200*blend(mid)<x)a=mid;else b=mid}
  const u=(a+b)/2,gap=lift(u)-y
  graph('#hrSwing',[['Path',series(120,v=>[200*blend(v),lift(v)]),'neg'],['Obstacle',[[x,0],[x,y]],'red']],[0,200,0,110],'Forward (mm)','Lift (mm)')
  output('Clear','At '+round(u*t,3)+' s · clearance '+round(gap,2)+' mm · '+(gap>1e-6?'Point clears.':'Contact or collision.')+' Peak forward speed '+round(375/t,1)+' mm/s.')
 })
 function pose(l,r){
  const a=(r-l)/.4,d=(r+l)/2
  return abs(a)<1e-9?[d,0,0]:[d*sin(a)/a,d*(1-cos(a))/a,a]
 }
 lab('Wheels',[['Left (cm)',-60,60,1,30],['Right (cm)',-60,60,1,30],['Right error (%)',-20,20,1,5]],(l,r,e)=>{
  l/=100;r/=100
  const travel=r*(1+e/100)
  function plot(v,c){
   const pts=series(80,u=>{
    const [x,y]=pose(u*l,u*v)
    return [300+245*x,178-245*y]
   })
   const p=pts[80],a=pose(l,v)[2]
   return '<polyline points="'+pts.join(' ')+'" stroke="var(--'+c+')" fill="none" stroke-width="3"/>'+arrow(p,[34*cos(a),-34*sin(a)],c)
  }
  svg('Track',line([42,178],[556,178],'line')+line([300,24],[300,330],'line')+plot(r,'ink')+plot(travel,'red')+label(300,345,'Dark · requested     Red · actual'))
  const [x,y,a]=pose(l,travel),[dx,dy]=pose(l,r)
  output('Drive','Actual · forward '+round(x)+' m · left '+round(y)+' m · heading '+round(deg(a),1)+'° · position error '+round(1000*hypot(x-dx,y-dy),1)+' mm.')
 })
 let trial
 lab('Mission',[['Measured mass (kg)',.1,.8,.05,.5],['Upward m/s²',0,3,.1,2],['Image age (ms)',5,120,5,60],['Body speed (m/s)',0,.5,.01,.18]],(m,a,t,v)=>{
  trial=[gripMin(m,.45,a),9.81*(.7*.115+.55*.35+.43*m),.18*t,capture(.03,v,.6)]
  for(const b of $$('#hrDecide button'))b.setAttribute('aria-pressed','false')
  output('Verdict','Choose a decision to inspect the four checks.')
 })
 bank('#hrDecide',['Lift','Wait for a fresh image','Leave supported and replan'],i=>{
  const checks=['Pad force (N)','Shoulder (N m)','Drift (mm)','Capture (m)'],limits=[6,5,8,.1]
  const fail=trial.map((x,j)=>x>limits[j]),right=fail[0]||fail[1]||fail[3]?2:fail[2]?1:0
  output('Verdict',(right===i?'Decision fits. ':'Reconsider. ')+['All four checks pass for centered loading.','Wait for fresh evidence.','Keep the load supported and replan.'][right]+' '+checks.map((s,j)=>s+' '+round(trial[j],4)+(fail[j]?' exceeds ':' within ')+limits[j]).join(' · '))
 },-1)
})();
