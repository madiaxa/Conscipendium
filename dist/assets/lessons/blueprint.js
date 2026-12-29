'use strict';
;(function(){
 const poly=(p,f='none',c='ink',w=2.5,d='')=>'<path d="M'+p.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L')+'Z" fill="'+f+'" stroke="var(--'+c+')" stroke-width="'+w+'" stroke-linejoin="round"'+(d?' stroke-dasharray="'+d+'"':'')+'/>'
 // A block w × d × h with a step cut from its right half, down to height s.
 sliders('#bxIsoVars',[['Width (mm)',40,100,5,80],['Depth (mm)',30,80,5,50],['Height (mm)',40,90,5,70],['Height of the step (mm)',10,90,5,30]],(w,d,h,s0)=>{
  const s=Math.min(s0,h),k=1.25,x=40,y=375,m=w/2,rect=(a,b,c,e)=>poly([[a,b],[a+c,b],[a+c,b-e],[a,b-e]])
  let g=poly([[x,y],[x+w*k,y],[x+w*k,y-s*k],[x+m*k,y-s*k],[x+m*k,y-h*k],[x,y-h*k]])+svgTag(x,y+20,'Front','muted')
  const ty=y-h*k-40;g+=rect(x,ty,w*k,d*k)+(s<h?svgSeg(x+m*k,ty,x+m*k,ty-d*k,'ink',2.5):'')+svgTag(x+w*k+10,ty-d*k/2,'Top','muted')
  const sx=x+w*k+45;g+=rect(sx,y,d*k,h*k)+(s<h?svgSeg(sx,y-s*k,sx+d*k,y-s*k,'ink',2.5):'')+svgTag(sx,y+20,'Right side','muted')
  const q=1.35,ox=455,oy=360,P=(a,b,c)=>[ox+(a-w/2)*.866*q+(b-d/2)*.866*q,oy-c*q+(a-w/2)*.5*q-(b-d/2)*.5*q-30],F='var(--soft)',T='var(--paper)'
  g+=poly([P(0,0,0),P(w,0,0),P(w,0,s),P(m,0,s),P(m,0,h),P(0,0,h)],F)+poly([P(w,0,0),P(w,d,0),P(w,d,s),P(w,0,s)],T)+poly([P(m,0,s),P(w,0,s),P(w,d,s),P(m,d,s)],T)+(s<h?poly([P(m,0,s),P(m,d,s),P(m,d,h),P(m,0,h)],F):'')+poly([P(0,0,h),P(m,0,h),P(m,d,h),P(0,d,h)],T)+svgTag(400,28,'Isometric','muted')
  $('#bxIso').innerHTML=g
  $('#bxIsoRead').textContent='Front: '+w+' × '+h+'. Top: '+w+' × '+d+'. Side: '+d+' × '+h+'. Volume '+commas((m*h+m*s)*d)+' mm³. '+(s<h?'The step appears in all three flat views, twice as a line.':'With the step at full height it disappears, and the block is plain.')
 })
 sliders('#bxStairVars',[['Height between floors (mm)',2400,3600,50,2800],['Number of risers',10,24,1,16],['Going (mm)',200,340,5,280]],(H,n,b)=>{
  const r=H/n,run=(n-1)*b,k=Math.min(520/run,230/H),x=45,y=280
  let p='M'+x+' '+y
  for(let i=0;i<n;i++){const X=x+i*b*k,Y=y-(i+1)*r*k;p+='L'+X.toFixed(1)+' '+Y.toFixed(1);if(i<n-1)p+='L'+(X+b*k).toFixed(1)+' '+Y.toFixed(1)}
  const rule=2*r+b
  $('#bxStair').innerHTML=svgSeg(10,y,600,y,'ink',3)+'<path d="'+p+'L'+Math.min(610,x+run*k+40).toFixed(1)+' '+(y-H*k).toFixed(1)+'" fill="none" stroke="var(--red)" stroke-width="3" stroke-linejoin="round"/>'+svgSeg(x,y+14,x+run*k,y+14,'neg',2)+svgTag(x+run*k/2,y+36,commas(run)+' mm','neg','middle')
  $('#bxStairRead').textContent='Riser '+round(r,1)+' mm, '+(n-1)+' goings, run '+commas(run)+' mm. Twice the riser plus the going is '+round(rule,0)+' mm, '+(rule<600?'below the comfortable range. The steps feel short.':rule>640?'above the comfortable range. The steps feel long or steep.':'inside the comfortable range.')
 })
 const fits=[['H7 with g6',19.980,19.993],['H7 with k6',20.002,20.015],['H7 with p6',20.022,20.035]]
 bank('#bxFitPick',fits.map(f=>f[0]),i=>{
  const [,a,b]=fits[i],Y=v=>150-(v-20)*3000,box=(x,lo,hi,c,n)=>'<rect x="'+x+'" y="'+Y(hi).toFixed(1)+'" width="120" height="'+(Y(lo)-Y(hi)).toFixed(1)+'" fill="var(--'+c+')" opacity=".5" stroke="var(--'+c+')"/>'+svgTag(x+60,288,n,c,'middle')
  $('#bxFit').innerHTML=svgSeg(40,150,590,150,'ink',2)+svgTag(590,142,'20.000 mm','ink','end')+box(110,20,20.021,'neg','Hole H7')+box(270,a,b,'red','Shaft '+fits[i][0].slice(-2))+svgTag(40,24,'Diameter, drawn 3,000 times larger','muted')
  const lo=20-b,hi=20.021-a
  $('#bxFitRead').textContent='Tightest case '+lo.toFixed(3).replace('-','−')+' mm, loosest case '+hi.toFixed(3).replace('-','−')+' mm. '+(lo>=0?'Always clearance. The shaft turns.':hi<=0?'Always interference. The parts must be pressed together.':'Sometimes clearance and sometimes interference. This is a transition fit.')
 })
 sliders('#bxPosVars',[['Error in x (hundredths of a mm)',-20,20,1,12],['Error in y (hundredths of a mm)',-20,20,1,-9],['Hole larger than its minimum by (hundredths)',0,20,1,0]],(a,b,s)=>{
  const dist=Math.hypot(a,b)/100,zone=.28+s/100,k=600,cx=310,cy=165
  const sq=Math.abs(a)<=10&&Math.abs(b)<=10,plain=2*dist<=.28+1e-9,bonus=2*dist<=zone+1e-9
  $('#bxPos').innerHTML='<rect x="'+(cx-60)+'" y="'+(cy-60)+'" width="120" height="120" fill="none" stroke="var(--neg)" stroke-width="2.5"/><circle cx="'+cx+'" cy="'+cy+'" r="'+.14*k+'" fill="none" stroke="var(--red)" stroke-width="2.5"/>'+(s?'<circle cx="'+cx+'" cy="'+cy+'" r="'+(zone/2*k).toFixed(1)+'" fill="none" stroke="var(--red)" stroke-width="2" stroke-dasharray="7 6"/>':'')+svgSeg(cx-150,cy,cx+150,cy,'line',1.5)+svgSeg(cx,cy-150,cx,cy+150,'line',1.5)+'<circle cx="'+(cx+a*k/100)+'" cy="'+(cy-b*k/100)+'" r="6" fill="var(--ink)"/>'
  $('#bxPosRead').textContent='The axis is '+round(dist,3)+' mm off and needs a zone of '+round(2*dist,3)+' mm diameter. Square: '+(sq?'accept':'reject')+'. Circle of 0.28: '+(plain?'accept':'reject')+'.'+(s?' With Ⓜ the zone is '+round(zone,2)+' mm: '+(bonus?'accept':'reject')+'.':'')
 })
 practice('#bxPractice',[
  ['A wall 4,250 mm long is drawn at 1:50. How long is it on the sheet?','mm',85,.05,'Divide by 50.','4,250 / 50 = 85 mm.'],
  ['A line measures 36 mm on a drawing at 1:200. What is the real length?','m',7.2,.005,'Multiply, then convert to meters.','36 × 200 = 7,200 mm = 7.2 m.'],
  ['A floor is 3,060 mm high and a stair has 18 risers. How high is each riser?','mm',170,.05,'Divide.','3,060 / 18 = 170 mm.'],
  ['The same stair has a going of 290 mm. How long is the run?','mm',4930,.5,'Count one going fewer than risers.','17 × 290 = 4,930 mm.'],
  ['A door sill is 300 mm above the path. How long must a 1:12 ramp be, without landings?','mm',3600,.5,'Multiply the height by 12.','300 × 12 = 3,600 mm.'],
  ['A hole is off by 0.06 mm in x and 0.08 mm in y. What zone diameter does it need?','mm',.2,.001,'Find the distance, then double it.','√(0.0036 + 0.0064) = 0.10, so 0.20 mm.'],
  ['A thread is M10 × 1.5. How many full turns move the screw by 12 mm?','turns',8,.01,'Divide by the pitch.','12 / 1.5 = 8.']
 ])
})();
;(function(){
const svg=$('#drawingSheet'),navy='#193450',thin='#466988',accent='#a1422a'
let mode=0
const line=(x,y,u,v,w=.3,c=navy,d='')=>'<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+(d||'none')+'" fill="none"/>'
const box=(x,y,w,h,c='none',s=.35)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" stroke="'+navy+'" stroke-width="'+s+'"/>'
const txt=(x,y,t,s=3.2,a='middle',c=navy)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+a+'" font-size="'+s+'" font-family="Arial,sans-serif" fill="'+c+'">'+t+'</text>'
const dim=(x,y,l,n)=>line(x,y,x+l,y,.22,thin)+[x,x+l].map(p=>line(p,y-2,p,y+2,.2,thin)+line(p-1,y+1,p+1,y-1,.35,navy)).join('')+txt(x+l/2,y-1.7,n,3)
const vert=(x,y,l,n)=>'<g transform="translate('+x+' '+(y+l)+') rotate(-90)">'+dim(0,0,l,n)+'</g>'
function sheet(scale,param){
 const w=mode?120/scale:6000/scale,h=mode?80/scale:4000/scale,x=96-w/2,y=87-h/2,X=x+w,Y=y+h
 let s='<rect width="297" height="210" fill="#fdfbf5"/>'+box(8,8,281,194)+txt(16,20,mode?'DISPLAY PLATE   /   BROAD FACE':'READING ROOM   /   PLAN',5,'start')+line(8,26,289,26)+line(185,26,185,180)+line(8,180,289,180)+line(185,180,185,202)+txt(194,189,'EDUCATIONAL DRAFT    ·    REV 01',3.3,'start',accent)+txt(194,197,(mode?'M-101':'A-101')+'    /    mm    /    1:'+scale+'    /    A4',3.5,'start')+dim(20,194,50,50)+txt(81,194,'Print check  ·  50 mm at actual size',3,'start')
 s+=dim(x,y-9,w,mode?120:6000)+vert(x-10,y,h,mode?80:4000)
 for(const a of [x,X])s+=line(a,y-1,a,y-11,.18,thin)
 for(const b of [y,Y])s+=line(x-1,b,x-12,b,.18,thin)
 let notes=[]
 if(mode){
 const m=param/scale
 s+=box(x,y,w,h,'none',.65)+box(x,Y+16,w,6/scale,'none',.5)+vert(X+7,Y+16,6/scale,6)
 for(const a of [x+m,X-m])for(const b of [y+m,Y-m]){
 s+='<circle cx="'+a+'" cy="'+b+'" r="'+4/scale+'" stroke="'+navy+'" fill="none" stroke-width=".45"/>'+line(a-6,b,a+6,b,.22,thin,'3 1 .5 1')+line(a,b-6,a,b+6,.22,thin,'3 1 .5 1')
 }
 for(const a of [x+m,X-m])for(const b of [a-4/scale,a+4/scale])s+=line(b,Y+16,b,Y+16+6/scale,.22,thin,'1 1')
 s+=txt(96,Y+12,'4× Ø8 THRU',3.3)+txt(96,Y+30,'Edge view · first angle',3)
 notes=['HOLE CENTERS','Origin at lower left','X / Y  (mm)',...[param,80-param].flatMap(v=>[param,120-param].map(u=>u+'      /      '+v)),'Thickness     6 mm','Nominal sizes only','No release tolerances']
 $('#sheetRead').textContent='Edge offset '+param+' mm · Horizontal pitch '+(120-2*param)+' mm · Vertical pitch '+(80-2*param)+' mm · Narrowest edge margin '+(param-4)+' mm.'
 }else{
 const m=150/scale,a=x+param/scale,l=900/scale,wx=x+2100/scale,ww=1800/scale
 s+=box(x,y,w,h,navy)+box(x+m,y+m,w-2*m,h-2*m,'#fdfbf5',.2)+box(wx,y,ww,m,'#fdfbf5')+line(wx,y+m/2,wx+ww,y+m/2,.25)+box(a,Y-m,l,m,'#fdfbf5',0)+line(a,Y-m,a,Y-m-l,.55)+
 '<path d="M'+a+' '+(Y-m-l)+'a'+l+' '+l+' 0 0 1 '+l+' '+l+'" fill="none" stroke="'+thin+'" stroke-width=".28"/>'+txt(96,y+8,'W01',3)+txt(96,y+h*.43,'Reading room',3.3)+txt(a+l/2,Y+6,'D01',2.8)
 const D=Y+17
 for(const z of [x,a,a+l,X])s+=line(z,Y+.5,z,D+2,.18,thin)
 s+=dim(x,D,a-x,param)+dim(a,D,l,900)+dim(a+l,D,X-a-l,5100-param)
 s+=txt(168,40,'N',3.5)+line(168,58,168,43,.6)+line(168,43,165,50,.6)+line(168,43,171,50,.6)
 notes=['OPENING NOTES','D01   ·   South','Opening   900','West return   '+param,'W01   ·   North','Centered   1800','Sill level   +900','Head level   +2100','Wall   150','Inside   5700 × 3700']
 $('#sheetRead').textContent='At 1:'+scale+' the wall plots at '+w+' mm. South chain · '+param+' + 900 + '+(5100-param)+' = 6000 mm.'
 }
 svg.innerHTML=s+notes.map((t,i)=>txt(194,41+i*12,t,i===0?4:3.6,'start')).join('')
}
function init(i){mode=i;sliders('#sheetSettings',i?[['Scale denominator',1,2,1,1],['Offset (mm)',12,25,1,15]]:[['Scale denominator',50,100,50,50],['West return (mm)',900,3900,100,1200]],sheet)}
bank('#sheetMode',['Room plan','Plate and edge'],init)
$('#sheetReset').onclick=()=>init(mode)
$('#sheetSave').onclick=()=>{
 const a=document.createElement('a')
 a.download=mode?'M-101.svg':'A-101.svg';a.href=URL.createObjectURL(new Blob(['<svg xmlns="http://www.w3.org/2000/svg" width="297mm" height="210mm" viewBox="0 0 297 210">'+svg.innerHTML+'</svg>'],{type:'image/svg+xml'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
sliders('#sillVars',[['Sill level (mm)',450,1300,50,900],['Head level (mm)',1800,2600,50,2100]],(s,h)=>{
 const t=235-h*.065,b=235-s*.065
 $('#windowSection').innerHTML='<rect width="600" height="275" fill="#fdfbf5"/>'+box(40,40,240,195)+box(96,t,128,b-t,'#e1ecf3',2)+box(384,40,18,t-40,navy)+box(384,b,18,235-b,navy)+line(393,t,393,b,2,thin)+txt(160,25,'Elevation',15)+txt(393,25,'Section',15)+[0,s,h,3000].map(n=>line(225,235-.065*n,458,235-.065*n,1,thin,'5 4')+txt(470,240-.065*n,'+'+n+' mm',14,'start')).join('')
 $('#sillRead').textContent='Opening height '+(h-s)+' mm · From head to ceiling '+(3000-h)+' mm.'
})
sliders('#fitVars',[['Tolerance A (± mm)',0,.6,.05,.2],['Tolerance B (± mm)',0,.6,.05,.3],['Nominal recess (mm)',100,102,.1,100.3]],(a,b,r)=>{
 const l=r-100-a-b-.1
 $('#fitRead').textContent='Clearance '+round(l,2)+' to '+round(r-100+a+b+.1,2)+' mm. '+(l>1e-8?'Positive in this size-only model.':l< -1e-8?'Interference is possible.':'The limit includes zero clearance.')
})
practice('#draftCheck',[
 ['A 4800 mm wall is drawn at 1:50. Find its printed length.','mm',96,.01,'Divide the real length by 50.','4800/50 = 96 mm.'],
 ['The 120 mm plate has equal offsets of 20 mm. What is the horizontal pitch?','mm',80,.01,'Account for both ends.','120 − 2 × 20 = 80 mm.'],
 ['The original room has 150 mm walls. Find interior area.','m²',21.09,.02,'Remove two wall thicknesses in each direction.','5.7 × 3.7 = 21.09 m².']
])
})();
