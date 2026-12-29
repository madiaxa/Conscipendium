'use strict';
;(function(){
 const TAU=2*Math.PI
 const line=(x,y,u,v,c='muted',w=2,dash='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="var(--'+c+')" stroke-width="'+w+'" stroke-linecap="round"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'
 const ball=(x,y,r,c='red',o=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="var(--'+c+')" opacity="'+o+'"/>'
 const poly=(pts,c,w,o=1)=>'<polyline fill="none" stroke="var(--'+c+')" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" opacity="'+o+'" points="'+pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')+'"/>'

 // One film clock for the whole page. Starting one player stops the others.
 let running=null
 function halt(){
  if(!running)return
  clearInterval(running.id);running.button.textContent='Play';running=null
 }
 function player(id,tick){
  const b=$(id)
  b.onclick=()=>{
   const mine=running?.button===b
   halt()
   if(!mine){running={button:b,id:setInterval(tick,1000/24)};b.textContent='Pause'}
  }
 }
 addEventListener('pagehide',halt)

 // Two bounces in 48 frames, then a short rest.
 const holds=[1,2,3,4,6];let hold=2,hf=0
 const hop=f=>[45+530*f/48,178-140*(1-((f%24-12)/12)**2)]
 function holdDraw(){
  const f=Math.min(48,Math.floor(hf/hold)*hold)
  let g=line(10,196,610,196,'ink',2)
  for(let k=0;k<=48;k+=hold)g+=ball(...hop(k),4,'neg')
  $('#anHoldPlot').innerHTML=g+ball(...hop(f),18)
  $('#anHoldRead').textContent='Frame '+(Math.min(48,hf)+1)+' of 49 · Drawing '+(f/hold+1)+' of '+(48/hold+1)+'. '+round(24/hold,0)+' drawings per second.'
 }
 bank('#anHold',['On ones','On twos','On threes','On fours','On sixes'],i=>{hold=holds[i];hf=0;holdDraw()},1)
 const holdNext=()=>{hf=(hf+1)%60;holdDraw()}
 player('#anHoldPlay',holdNext);$('#anHoldStep').onclick=()=>{halt();holdNext()}

 const eases=[['Even',t=>t],['Slow out',t=>t*t],['Slow in',t=>1-(1-t)**2],['Slow out and slow in',t=>t*t*(3-2*t)]]
 let ease=3,count=12,ef=0
 function easeDraw(){
  const e=eases[ease][1],k=Math.min(count-1,Math.floor(ef/2)),X=t=>50+520*t
  let g=line(50,40,570,40,'ink',2)
  for(let i=0;i<count;i++){
   const t=i/(count-1)
   g+=line(X(e(t)),i%(count-1)?30:22,X(e(t)),i%(count-1)?50:58,i===k?'red':'ink',i===k?5:2)+ball(X(e(t)),104,20,'red',.12)+ball(X(t),172,20,'neg',.12)
  }
  $('#anEasePlot').innerHTML=g+ball(X(e(k/(count-1))),104,20)+ball(X(k/(count-1)),172,20,'neg')
  const gaps=Array.from({length:count-1},(_,i)=>100*(e((i+1)/(count-1))-e(i/(count-1))))
  $('#anEaseRead').textContent='Drawing '+(k+1)+' of '+count+'. First gap '+round(gaps[0],1)+'% of the path, widest '+round(Math.max(...gaps),1)+'%, last '+round(gaps.at(-1),1)+'%. The move takes '+2*count+' frames on twos, '+round(count/12,2)+' s.'
 }
 bank('#anEase',eases.map(x=>x[0]),i=>{ease=i;ef=0;easeDraw()},3)
 sliders('#anEaseVars',[['Drawings in the move',5,24,1,12]],n=>{count=n;ef=0;easeDraw()})
 player('#anEasePlay',()=>{ef=(ef+1)%(2*count+14);easeDraw()})

 // Free fall and rebounds. Drawings fall on twos and snap to each contact.
 let plan=[],bf=0
 function bouncePlan(h,keep,q,slow){
  const g=9.8/slow**2,segs=[],fall=Math.sqrt(2*h/g)
  let t=fall,height=h
  segs.push({a:-fall,b:fall,h})
  for(let i=0;i<7;i++){
   height*=keep/100
   const half=Math.sqrt(2*height/g)
   if(half<.07)break
   segs.push({a:t,b:t+2*half,h:height});t+=2*half
  }
  const step=1/12,end=t+4*step,hits=segs.map(s=>s.b),times=[]
  for(let u=0;u<=end+1e-9;u+=step){
   const hit=hits.find(c=>Math.abs(c-u)<=step/2)
   times.push(hit===undefined?u:hit)
  }
  const top=Math.sqrt(2*g*h),scale=235/h,speed=520/end
  return times.map(u=>{
   const s=segs.find(s=>u<s.b-1e-9),x=50+speed*u,contact=hits.some(c=>Math.abs(c-u)<1e-9)
   if(contact)return {x,y:0,contact,w:1+q/100,tall:1/(1+q/100),turn:0}
   if(!s)return {x,y:0,w:1,tall:1,turn:0}
   const mid=(s.a+s.b)/2,vy=-g*(u-mid),y=Math.max(0,s.h-g*(u-mid)**2/2),long=1+q/100*.7*Math.abs(vy)/top
   return {x,y:y*scale,w:long,tall:1/long,turn:-Math.atan2(vy*scale,speed)*180/Math.PI}
  })
 }
 function ballDraw(){
  const r=17,k=Math.min(plan.length-1,Math.floor(bf/2)),floor=306
  const oval=(d,c,o)=>'<ellipse rx="'+(r*d.w).toFixed(2)+'" ry="'+(r*d.tall).toFixed(2)+'" fill="var(--'+c+')" opacity="'+o+'" transform="translate('+d.x.toFixed(1)+' '+(floor-d.y-(d.contact?r*d.tall:r)).toFixed(1)+') rotate('+d.turn.toFixed(1)+')"/>'
  $('#anBallPlot').innerHTML=line(10,floor,610,floor,'ink',2)+plan.map((d,i)=>oval(d,d.contact?'red':'neg',d.contact?.4:.22)).join('')+oval(plan[k],'red',1)
  const first=plan.findIndex(d=>d.contact)
  $('#anBallRead').textContent='Drawing '+(k+1)+' of '+plan.length+(plan[k].contact?', a contact.':'.')+' The first contact is drawing '+(first+1)+', after about '+2*first+' frames. At contact the ball is '+round(plan[first].w,2)+' times as wide and '+round(plan[first].tall,2)+' times as tall.'
 }
 sliders('#anBallVars',[['First height (m)',.3,3,.1,1.2],['Height kept at each bounce (%)',0,90,5,60],['Squash (%)',0,60,5,25],['Time stretched (×)',1,3,.1,1]],(...v)=>{plan=bouncePlan(...v);bf=0;ballDraw()})
 player('#anBallPlay',()=>{bf=(bf+1)%(2*plan.length+10);ballDraw()})
 $('#anBallStep').onclick=()=>{halt();bf=(2*Math.floor(bf/2)+2)%(2*plan.length);ballDraw()}

 // Flip book. Every page is a list of strokes and every stroke a list of points.
 const blank=()=>Array.from({length:12},()=>[])
 let pages=blank(),at=0,rate=8,beat=0,stroke=null
 function example(){
  return Array.from({length:12},(_,i)=>{
   const ground=[[60,240],[420,240]],out=[ground],tall=Math.max(0,i-1)*15,sway=6*Math.sin(i*.9)
   const stem=k=>[240+sway*k*k,240-tall*k]
   if(i<2)out.push(Array.from({length:13},(_,k)=>[240+9*Math.cos(TAU*k/12),240-9*(i+1)*.6+6*Math.sin(TAU*k/12)]))
   else out.push([0,.25,.5,.75,1].map(stem))
   if(i>3)for(const s of [-1,1]){
    const [x,y]=stem(.45),n=Math.min(1,(i-3)/4)
    out.push([[x,y],[x+s*20*n,y-16*n],[x+s*46*n,y-14*n],[x+s*24*n,y-2*n],[x,y]])
   }
   if(i>6){
    const [x,y]=stem(1),n=(i-6)/5
    for(let p=0;p<7;p++){const a=TAU*p/7+.2,b=.36;out.push([[x,y],[x+26*n*Math.cos(a-b),y+26*n*Math.sin(a-b)],[x+38*n*Math.cos(a),y+38*n*Math.sin(a)],[x+26*n*Math.cos(a+b),y+26*n*Math.sin(a+b)],[x,y]])}
   }
   return out
  })
 }
 const ink=(page,c,w,o)=>page.map(s=>s.length===1?ball(...s[0],w/2+.5,c,o):poly(s,c,w,o)).join('')
 function bookDraw(){
  const ghost=$('#anOnion').checked&&!(running?.button===$('#anBookPlay'))
  $('#anPad').innerHTML='<rect x="1" y="1" width="478" height="298" fill="var(--paper)" stroke="var(--muted)"/>'+(ghost&&at?ink(pages[at-1],'neg',3,.35):'')+ink(pages[at],'ink',4,1)+'<text x="466" y="24" font-size="16" text-anchor="end" fill="var(--muted)">'+(at+1)+'</text>'
  const lines=pages[at].length
  const drawn=pages.filter(p=>p.length).length
  $('#anBookRead').textContent='Page '+(at+1)+' of 12 with '+lines+(lines===1?' line':' lines')+'. '+drawn+(drawn===1?' page has':' pages have')+' drawings. One pass takes '+round(12/rate,2)+' s.'
 }
 const turn=n=>{halt();at=(at+n+12)%12;bookDraw()}
 $('#anPrev').onclick=()=>turn(-1);$('#anNext').onclick=()=>turn(1)
 $('#anUndo').onclick=()=>{halt();pages[at].pop();bookDraw()}
 $('#anCopy').onclick=()=>{halt();if(at)pages[at]=pages[at-1].map(s=>s.map(p=>p.slice()));bookDraw()}
 $('#anClear').onclick=()=>{halt();pages[at]=[];bookDraw()}
 $('#anClearAll').onclick=()=>{halt();pages=blank();at=0;bookDraw()}
 $('#anExample').onclick=()=>{halt();pages=example();at=0;bookDraw()}
 $('#anOnion').onchange=bookDraw
 const pad=$('#anPad'),where=e=>{const b=pad.getBoundingClientRect();return [Math.max(2,Math.min(478,(e.clientX-b.left)*480/b.width)),Math.max(2,Math.min(298,(e.clientY-b.top)*300/b.height))]}
 pad.onpointerdown=e=>{halt();stroke=[where(e)];pages[at].push(stroke);pad.setPointerCapture(e.pointerId);bookDraw()}
 pad.onpointermove=e=>{
  if(!stroke)return
  const p=where(e),q=stroke.at(-1)
  if(Math.hypot(p[0]-q[0],p[1]-q[1])>2){stroke.push(p);bookDraw()}
 }
 pad.onpointerup=pad.onpointercancel=()=>{stroke=null}
 function sheet(){
  // Plain colors so the printed sheet does not depend on the page theme.
  const cell=pages.map((page,i)=>{
   const x=10+(i%3)*260,y=10+Math.floor(i/3)*150
   return '<g transform="translate('+x+' '+y+')"><rect width="250" height="140" fill="white" stroke="#999" stroke-dasharray="4 4"/><path d="M24 0V140" stroke="#ccc"/><text x="12" y="74" font-size="12" text-anchor="middle" font-family="sans-serif">'+(i+1)+'</text><g transform="translate(26 2) scale(.4533)" fill="none" stroke="black" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">'+page.map(s=>'<polyline points="'+(s.length===1?[s[0],[s[0][0]+.1,s[0][1]]]:s).map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')+'"/>').join('')+'</g></g>'
  }).join('')
  return '<svg xmlns="http://www.w3.org/2000/svg" width="277mm" height="216mm" viewBox="0 0 790 616"><rect width="790" height="616" fill="white"/>'+cell+'</svg>'
 }
 $('#anSheet').onclick=()=>{
  const link=document.createElement('a'),url=URL.createObjectURL(new Blob([sheet()],{type:'image/svg+xml'}))
  link.href=url;link.download='flip-book.svg';link.click()
  setTimeout(()=>URL.revokeObjectURL(url),1000)
 }
 pages=example()
 sliders('#anBookVars',[['Pages per second',2,24,1,8]],n=>{rate=n;bookDraw()})
 player('#anBookPlay',()=>{beat+=rate/24;if(beat>=1){beat-=1;at=(at+1)%12;bookDraw()}})

 let tail=[35,2,7],tf=0
 function tailPoints(f){
  const [swing,late,n]=tail,pts=[[310+40*Math.sin(TAU*f/24),30]]
  for(let i=0;i<n;i++){
   const a=swing*Math.PI/180*Math.sin(TAU*(f-(i+1)*late)/24),L=230/n
   pts.push([pts.at(-1)[0]+L*Math.sin(a),pts.at(-1)[1]+L*Math.cos(a)])
  }
  return pts
 }
 function tailDraw(){
  const now=tailPoints(tf)
  $('#anTail').innerHTML=line(250,30,370,30,'line',4)+[6,4,2].map(b=>poly(tailPoints(tf-b),'neg',3,.3)).join('')+poly(now,'red',7)+now.map((p,i)=>ball(...p,i?5:11,'ink')).join('')
  const lag=tail[1]*tail[2]
  $('#anTailRead').textContent='Frame '+(tf+1)+' of 24. The tip runs '+lag+(lag===1?' frame':' frames')+' behind the base. '+(lag===0?'Every segment points the same way, like a board.':lag>=24?'The delay spans a whole cycle or more, so several waves fit along the tail.':'The curve travels from base to tip.')
 }
 sliders('#anTailVars',[['Swing (°)',0,60,1,35],['Delay per segment (frames)',0,5,1,2],['Segments',2,10,1,7]],(...v)=>{tail=v;tailDraw()})
 const tailNext=()=>{tf=(tf+1)%24;tailDraw()}
 player('#anTailPlay',tailNext);$('#anTailStep').onclick=()=>{halt();tailNext()}

 // Walk cycle. Each leg has two 62-unit bones solved from hip and foot.
 const bone=62,walkRows=[['Frames per step',8,24,4,12],['Step length',50,150,10,110],['Rise and fall',0,24,1,9],['Ground speed (% of foot speed)',50,150,5,100]]
 let gait=[12,110,9,100],wf=0
 function joint(a,b,L,side){
  const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.min(2*L-.01,Math.max(1,Math.hypot(dx,dy))),h=Math.sqrt(L*L-d*d/4)*side
  return [a[0]+dx/2+h*dy/d,a[1]+dy/2-h*dx/d]
 }
 function foot(u,S){
  u=(u%1+1)%1
  if(u<.5)return [S/2-2*u*S,0]
  const v=2*u-1
  return [-S/2+S*v*v*(3-2*v),30*Math.sin(Math.PI*v)]
 }
 function walkDraw(){
  const [N,S,b,pct]=gait,base=286,step=(wf%N)/N,cycle=(wf%(2*N))/(2*N)
  const H=.985*Math.min(Math.sqrt(4*bone*bone-S*S/4),Math.sqrt(4*bone*bone-S*S/16)-b)
  const hip=[310,base-H+b*Math.sin(TAU*step)],lean=8+S/20,neck=[hip[0]+lean,hip[1]-84]
  const move=wf*S/N*pct/100,shift=move%80
  let g=line(0,base,620,base,'ink',2)
  for(let x=-shift;x<700;x+=80)g+=line(x,base,x-14,base+16,'muted',3)
  const post=700-(move%800);g+=line(post,base,post,base-52,'line',9)
  const parts=[cycle+.5,cycle].map((u,i)=>{
   const [fx,lift]=foot(u,S),ankle=[310+fx,base-lift-3],knee=joint(hip,ankle,bone,1),c=i?'red':'neg'
   const a=-.55*foot(u,S)[0]/75-.05,elbow=[neck[0]+44*Math.sin(a),neck[1]+8+44*Math.cos(a)],hand=[elbow[0]+38*Math.sin(a+.5),elbow[1]+38*Math.cos(a+.5)]
   return poly([neck,elbow,hand],c,5,i?1:.75)+poly([hip,knee,ankle],c,8,i?1:.75)+line(...ankle,ankle[0]+17,ankle[1]+(lift>4?5:0),c,7)
  })
  g+=parts[0]+line(...hip,...neck,'ink',9)+ball(neck[0]+5,neck[1]-22,19,'ink')+parts[1]
  $('#anWalk').innerHTML=g
  const pose=['Contact','Down','Passing','Up'][Math.round(step*4)%4],per=S/N
  $('#anWalkRead').textContent=pose+' · Frame '+(wf%(2*N)+1)+' of '+2*N+'. The planted foot moves back '+round(per,1)+' units per frame and the ground moves '+round(per*pct/100,1)+'. '+(pct===100?'The foot holds its place on the ground.':pct>100?'The ground outruns the foot, so the figure slides forward.':'The foot outruns the ground, so the figure slips backward.')+' '+round(24/N,1)+' steps per second.'
 }
 const walkBuild=()=>sliders('#anWalkVars',walkRows,(...v)=>{gait=v;walkDraw()})
 bank('#anWalkPick',['Natural','Tired','Hurried','Sliding fault'],i=>{
  const set=[[12,110,9,100],[20,70,4,100],[8,140,12,100],[12,110,9,70]][i]
  walkRows.forEach((r,k)=>r[4]=set[k]);wf=0;walkBuild()
 })
 const walkNext=()=>{wf=(wf+1)%(gait[0]*4000);walkDraw()}
 player('#anWalkPlay',walkNext)
 $('#anWalkStep').onclick=()=>{halt();walkNext()}
 $('#anWalkPose').onclick=()=>{halt();const q=gait[0]/4;wf=(Math.floor(wf/q)+1)*q;walkDraw()}

 practice('#anPractice',[
  ['A shot lasts 3 seconds at 24 frames per second. One layer moves on twos. How many drawings does it need?','drawings',36,.01,'Count the frames, then halve.','3 × 24 / 2 = 36.'],
  ['A ball falls 100 mm on paper in 5 drawings. How far below the top is it on the third?','millimeters',36,.1,'Five drawings make 25 parts. After three it has fallen 9.','100 × 9/25 = 36.'],
  ['A ball is squashed to 1.6 times its width. How many times its height should it be to keep its area?','decimal form',.625,.003,'Width factor times height factor is 1.','1/1.6 = 0.625.'],
  ['A step covers 96 units in 16 frames. How far must the ground move each frame?','units',6,.01,'The planted foot and the ground share one speed.','96/16 = 6.'],
  ['Music plays at 90 beats per minute. How many frames fit in one beat at 24 frames per second?','frames',16,.01,'Find the seconds per beat first.','60/90 of a second is 24 × 2/3 = 16 frames.'],
  ['In a sideways camera move a near layer shifts 12 mm. How far should a layer three times as distant shift?','millimeters',4,.01,'The shift is inversely proportional to distance.','12/3 = 4.']
 ])
})();
