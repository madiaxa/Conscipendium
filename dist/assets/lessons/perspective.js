'use strict';
;(function(){
 const rad=Math.PI/180
 const line=(x,y,u,v,c='muted',w=2,dash='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="var(--'+c+')" stroke-width="'+w+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'
 const label=(x,y,s,a='middle',c='ink')=>'<text x="'+x+'" y="'+y+'" font-size="16" fill="var(--'+c+')" text-anchor="'+a+'">'+s+'</text>'
 const dot=(x,y,r=5,c='red')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="var(--'+c+')"/>'

 // One post on the pane. The eye is 1.5 m above level ground.
 sliders('#pvWinVars',[['Eye to glass (mm)',200,1000,50,500],['Eye to post (m)',2,30,.5,5],['Post height (m)',.5,4,.1,2]],(mm,z,H)=>{
  const d=mm/1000,eye=1.5,scale=Math.min(500/z,150/Math.max(H,eye)),X=x=>56+x*500/z,Y=h=>214-h*150/4.2
  let g=line(20,214,600,214,'line',2)
  g+=line(X(0),Y(eye),X(z),Y(H),'red',2)+line(X(0),Y(eye),X(z),Y(0),'red',2)
  g+=line(X(d),Y(4.2),X(d),Y(0),'neg',3)+line(X(z),Y(0),X(z),Y(H),'ink',6)
  const top=eye+(H-eye)*d/z,foot=eye-eye*d/z
  g+=line(X(d),Y(foot),X(d),Y(top),'red',7)+dot(X(0),Y(eye),7,'ink')
  g+=label(X(0)-6,Y(eye)-14,'Eye')+label(X(d)+8,Y(4.2)+4,'Glass','start','neg')+label(X(z)-10,Y(H)-8,'Post','end')
  $('#pvSide').innerHTML=g
  // The pane shows 700 mm of width and 340 mm of height.
  const s=620/700,hy=100
  let p=line(0,hy,620,hy,'muted',1.5,'6 5')+label(612,hy-8,'Horizon','end','muted')
  ;[1,2,3].forEach((k,i)=>{
   const foot=mm*eye/(z*k)*s,up=mm*(H-eye)/(z*k)*s,x=140+i*170
   p+=line(x,Math.min(296,hy+foot),x,Math.max(4,hy-up),i?'neg':'red',i?5:8)+label(x+14,Math.min(290,hy+foot),round(mm*H/(z*k),0)+' mm','start')
  })
  $('#pvGlass').innerHTML=p
  $('#pvWinRead').textContent='Traced height '+mm+' × '+round(H,1)+' / '+round(z,1)+' = '+round(mm*H/z,1)+' mm. '+(mm*eye/z*s>196||mm*(H-eye)/z*s>96?'Part of this tracing runs off the pane shown. ':'')+'The next two posts are '+round(mm*H/z/2,1)+' mm and '+round(mm*H/z/3,1)+' mm.'
 })

 // Floor with its front edge on the picture plane. One tile is 77.5 units there.
 let even=0,floorVals=[1.5,4,0]
 const unit=77.5,rows=10
 const drop=(k,E,D)=>even?E*(1-k/(rows+2)):E*D/(D+k)
 function floor(){
  const [E,D,side]=floorVals,base=318,hy=base-E*unit,vx=310+side*unit
  const at=(i,k)=>{const f=drop(k,E,D)/E;return [vx+(i*unit-vx)*f,hy+E*unit*f]}
  let g=line(0,hy,620,hy,'muted',1.5,'6 5')
  for(let i=0;i<=8;i++){const a=at(i,0),b=at(i,rows);g+=line(...a,...b,'ink',1.6)}
  for(let k=0;k<=rows;k++){const a=at(0,k),b=at(8,k);g+=line(...a,...b,'ink',1.6)}
  for(const i of [0,3])g+='<polyline fill="none" stroke="var(--red)" stroke-width="3" points="'+Array.from({length:9-i},(_,k)=>at(i+k,k).map(n=>round(n,2).replace('−','-')).join(',')).join(' ')+'"/>'
  g+=dot(vx,hy,6,'neg')
  const px=vx+D*unit
  if(!even&&px<=612){const a=at(8,8);g+=line(...a,px,hy,'red',1.5,'5 5')+dot(px,hy,6)}
  $('#pvFloor').innerHTML=g+label(8,hy-9,'Horizon','start','muted')
  $('#pvFloorRead').textContent=(even?'Equal rows. The red corners no longer lie on straight lines, so these cannot be square tiles.':'The first four rows end at '+[1,2,3,4].map(k=>round(100*D/(D+k),0)+'%').join(', ')+' of the drop from the horizon. Both diagonals are straight and aim for a distance point '+round(D,1)+' tile widths right of the vanishing point'+(px>612?', beyond the edge of this drawing.':'.'))
 }
 bank('#pvFloorMode',['Perspective spacing','Equal spacing'],i=>{even=i;floor()})
 sliders('#pvFloorVars',[['Eye height (tiles)',.5,3.5,.1,1.5],['Viewer to front edge (tiles)',1,12,.5,4],['Viewer moves sideways (tiles)',-3,3,.5,0]],(...v)=>{floorVals=v;floor()})

 // Cube, camera at the origin, picture distance 230 units.
 const f=230
 const boxRows=[['Turn of the box (°)',0,90,1,45],['Look down (°)',-30,30,1,0],['Eye above box center (m)',-3,3,.1,1.4],['Distance to box (m)',3.2,10,.1,4.6]]
 function camera(p,down){
  const c=Math.cos(down*rad),s=Math.sin(down*rad),depth=-p[1]*s+p[2]*c
  return [p[0],p[1]*c+p[2]*s,depth]
 }
 function vanish(dir,down){
  const q=camera(dir,down)
  return Math.abs(q[2])<1e-6?null:[f*q[0]/q[2],f*q[1]/q[2]]
 }
 function box(turn,down,eye,dist){
  const c=Math.cos(turn*rad),s=Math.sin(turn*rad),axes=[[c,0,-s],[0,1,0],[s,0,c]]
  const world=v=>[0,1,2].map(j=>v[0]*axes[0][j]+v[1]*axes[1][j]+v[2]*axes[2][j]+[0,-eye,dist][j])
  const toPaper=p=>{const q=camera(p,down);return q[2]<.05?null:[310+f*q[0]/q[2],190-f*q[1]/q[2]]}
  const pts=[];for(let i=0;i<8;i++)pts.push(toPaper(world([i&1?1:-1,i&2?1:-1,i&4?1:-1])))
  const vp=axes.map(a=>vanish(a,down)),colors=['red','ink','neg']
  const hy=190-f*Math.tan(down*rad)
  let g=line(0,hy,620,hy,'muted',1.5,'6 5')+label(8,hy-8,'Horizon','start','muted')
  // Visible faces have an outward normal pointing back at the eye.
  const faces=[]
  for(let ax=0;ax<3;ax++)for(const sg of [-1,1]){
   const mid=[0,0,0];mid[ax]=sg
   const w=world(mid),n=axes[ax].map(v=>v*sg)
   if(w[0]*n[0]+w[1]*n[1]+w[2]*n[2]<-1e-9)faces.push([ax,sg])
  }
  const edges=new Set()
  for(const [ax,sg] of faces){
   const u=(ax+1)%3,v=(ax+2)%3,ids=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{const t=[0,0,0];t[ax]=sg;t[u]=a;t[v]=b;return (t[0]>0?1:0)+(t[1]>0?2:0)+(t[2]>0?4:0)})
   if(ids.some(i=>!pts[i]))continue
   g+='<polygon points="'+ids.map(i=>pts[i].join(',')).join(' ')+'" fill="var(--'+['tint','soft','line'][ax]+')"/>'
   ids.forEach((a,i)=>{const b=ids[(i+1)%4];edges.add(Math.min(a,b)+' '+Math.max(a,b))})
  }
  let guides='',solid=''
  for(const e of edges){
   const [a,b]=e.split(' ').map(Number),ax=Math.log2(b-a),v=vp[ax]
   if(v&&Math.hypot(...v)<4000){
    const far=[310+v[0],190-v[1]],near=Math.hypot(pts[a][0]-far[0],pts[a][1]-far[1])<Math.hypot(pts[b][0]-far[0],pts[b][1]-far[1])?a:b
    guides+=line(...pts[near],...far,colors[ax],1.2,'4 5')
   }
   solid+=line(...pts[a],...pts[b],colors[ax],3.2)
  }
  g+=guides+solid
  vp.forEach((v,i)=>{if(v&&Math.abs(v[0])<305&&Math.abs(v[1])<185)g+=dot(310+v[0],190-v[1],6,colors[i])})
  $('#pvBox').innerHTML=g
  const say=v=>v?round(Math.abs(v[0]),0)+(v[0]<0?' left':' right'):'none'
  const level=[vp[0],vp[2]].filter(v=>v&&Math.hypot(...v)<1e5),third=vp[1]&&Math.abs(vp[1][1])<1e5
  $('#pvBoxRead').textContent=(level.length+(third?1:0))+'-point view. Level edges vanish '+level.map(say).join(' and ')+' of center. '+(level.length===2&&!third?'Product '+round(Math.abs(level[0][0]*level[1][0]),0)+'. ':'')+(third?'Uprights vanish '+round(Math.abs(vp[1][1]),0)+(vp[1][1]<0?' below':' above')+' center.':'Uprights stay parallel.')
 }
 const drawBox=()=>sliders('#pvBoxVars',boxRows,box)
 bank('#pvBoxSet',['Two-point','One-point','Three-point, looking down','Three-point, looking up'],i=>{
  const set=[[45,0,1.4,4.6],[0,0,1.4,4.6],[38,27,2.6,4.8],[38,-24,-2.2,4.8]][i]
  boxRows.forEach((r,k)=>r[4]=set[k]);drawBox()
 })

 // Third post under three rules. Distances are measured from the vanishing point.
 let rule=0,second=160
 function fence(){
  const first=440,vx=590,vy=96,s=[first],b=second
  for(let i=1;i<6;i++)s.push(i===1?b:rule===0?1/(1/first+i*(1/b-1/first)):rule===1?first-i*(first-b):b*(b/first)**(i-1))
  const top=x=>vy-x*.16,foot=x=>vy+x*.3
  let g=line(0,vy,620,vy,'muted',1.5,'6 5')+line(vx,vy,vx-first,top(first),'line',2)+line(vx,vy,vx-first,foot(first),'line',2)
  s.forEach((x,i)=>{if(x>2)g+=line(vx-x,top(x),vx-x,foot(x),i<2?'ink':'red',Math.max(1.5,7*x/first+1))})
  const mid=(top(b)+foot(b))/2,x1=vx-first,x2=vx-b,m=(mid-top(first))/(x2-x1),k=.3
  // Meet y=vy+k(vx-x) with the line through the first top and second midpoint.
  const hit=(vy+k*vx-top(first)+m*x1)/(m+k)
  g+=line(x1,top(first),hit,vy+k*(vx-hit),'neg',2.5,'7 5')+dot(hit,vy+k*(vx-hit),5,'neg')+dot(vx,vy,5,'ink')
  $('#pvFence').innerHTML=g
  const want=1/(2/b-1/first)
  $('#pvFenceRead').textContent='Distances from the vanishing point '+s.slice(0,4).map(x=>round(Math.max(0,x),0)).join(', ')+'. The diagonal asks for '+round(want,0)+' and this rule gives '+round(Math.max(0,s[2]),0)+'. '+(Math.abs(want-s[2])<.5?'They agree, so the real gaps are equal.':'They disagree, so the real gaps are not equal.')+(s[3]<=0?' The fourth post has reached or passed the vanishing point.':'')
 }
 bank('#pvFenceRule',['Diagonal rule','Same gap each time','Same ratio each time'],i=>{rule=i;fence()})
 sliders('#pvFenceVars',[['Second post, distance from vanishing point',240,400,4,320]],v=>{second=v;fence()})

 const ridges=[[30,'M0 118 70 84 140 110 226 62 300 104 392 70 470 108 556 80 620 104V260H0Z'],[15,'M0 150 92 112 178 146 270 106 372 152 470 118 562 148 620 126V260H0Z'],[6,'M0 176 110 150 230 188 340 152 452 194 548 164 620 184V260H0Z'],[2,'M0 224 130 196 270 226 420 202 540 232 620 214V260H0Z']]
 sliders('#pvAirVars',[['Clear-air distance L (km)',3,80,1,20]],L=>{
  const left=z=>Math.exp(-z/L)
  $('#pvAir').innerHTML='<rect width="620" height="260" fill="var(--soft)"/>'+ridges.map(([z,d])=>'<path d="'+d+'" fill="var(--soft)"/><path d="'+d+'" fill="var(--ink)" opacity="'+(left(z)*.85).toFixed(3)+'"/>').join('')
  $('#pvAirRead').textContent='Contrast remaining. '+ridges.slice().reverse().map(([z])=>z+' km '+round(100*left(z),0)+'%').join(' · ')+'. '+(left(30)<.02?'The farthest ridge is below 2%, close to the limit of what a person can see.':'All four ridges keep some contrast.')
 })

 practice('#pvPractice',[
  ['A 1.8 m door is 6 m from your eye and the glass is 0.4 m from your eye. How tall is the tracing?','millimeters',120,.5,'Multiply 400 by 1.8 and divide by 6.','400 × 1.8 / 6 = 120.'],
  ['Your eyes are 1.6 m above a level street. The horizon crosses a lamp post one fifth of the way up. How tall is the lamp post?','meters',8,.01,'The part below the horizon is 1.6 m.','Five times 1.6 is 8.'],
  ['You stand 6 tiles from the front of a square-tiled floor. The horizon is 200 mm above the front edge. How far below the horizon is the back of the second row?','millimeters',150,.5,'The depth is now 6 + 2 tiles.','200 × 6/8 = 150.'],
  ['The viewer is 400 mm from the sheet. One vanishing point of a box is 250 mm right of center. How far left is the other?','millimeters',640,.5,'The two distances multiply to 400².','160,000 / 250 = 640.'],
  ['Two evenly spaced posts are drawn 180 mm and 90 mm from their vanishing point. How far is the third?','millimeters',60,.5,'Work with 1/180 and 2/180.','The next reciprocal is 3/180, so the distance is 60.']
 ])
})();
