'use strict';
;(function(){
const ink='var(--ink)',blue='var(--neg)',red='var(--red)',paper='var(--paper)',tint='var(--tint)',soft='var(--soft)'
const line=(x,y,a,b,c=ink,dash=false,width=2)=>'<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="'+c+'" stroke-width="'+width+'" '+(dash?'stroke-dasharray="7 4"':'')+'/>'
const path=(d,c=ink,f='none',width=2)=>'<path d="'+d+'" stroke="'+c+'" fill="'+f+'" stroke-width="'+width+'" stroke-linejoin="round"/>'
const box=(x,y,w,h,f=soft,c=ink)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'" stroke="'+c+'" stroke-width="2"/>'
const txt=(x,y,t,c=ink,size=17)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+size+'" text-anchor="middle">'+t+'</text>'
const circle=(x,y,r,c=ink,f=paper)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+c+'" stroke-width="2"/>'
function arrow(x,y,a,b,c=red){
 const ang=Math.atan2(b-y,a-x)
 return line(x,y,a,b,c,false,3)+'<path transform="translate('+a+' '+b+') rotate('+ang*180/Math.PI+')" d="M0 0l-13 -6v12Z" fill="'+c+'"/>'
}
const examples=[
 [box(105,85,390,22)+box(145,119,310,42)+box(145,107,310,12,tint,red)+[190,410].map(x=>box(x-8,76,16,113,soft,blue)+box(x-22,63,44,22,soft,blue)+box(x-21,161,42,22,soft,blue)).join('')+txt(300,50,'Screws')+line(258,45,190,63,blue)+txt(300,215,'Continuous gasket',red)+line(300,197,300,113,red),'Cover · remove monthly','Screws supply clamp. The gasket closes the water path. Check access below each nut.','No rear access','Use captive threads in the frame or a suitable insert. A permanent rivet across the cover would frustrate maintenance.'],
 [box(137,33,31,174)+box(168,50,24,132)+box(192,158,238,24)+box(112,67,106,14,tint,blue)+box(192,56,26,36,tint,blue)+box(123,58,14,32,tint,blue)+arrow(397,62,397,153)+txt(397,49,'Motor load',red)+txt(291,106,'Upper bolt',blue)+line(217,73,285,88,blue)+txt(298,215,'Bracket on frame'),'Bracket · replaceable','The projecting arm turns the load into a pull on the upper attachment. Account for rotation as well as downward shear.','Permanent support','A welded bracket removes the need for bolt access. Check heating, alignment and repeated stress at the weld ends.'],
 [box(100,148,400,30)+box(263,38,32,110)+path('M295 95L348 148H295Z',red,tint)+txt(417,63,'Joined corner',red)+line(377,72,312,124,red)+txt(295,212,'Check continuity along the seam'),'Seam · permanent','A continuous weld can close a water path on compatible metals. Check distortion and leaks.','Heat-sensitive finish','Investigate a folded, bonded seam or a sealed mechanical joint. Test adhesion to the finish and exposure to water.']
]
let job=0
function choose(i){
 job=i;const [art,name,note,alt,changed]=examples[i]
 $('#jointScene').innerHTML=art
 bank('#jointChange',['Original brief',alt],k=>$('#jointChoice').textContent=name+' · '+(k?changed:note))
}
bank('#jointJobs',['Cover','Bracket','Seam'],choose)
const plate=box(119,76,342,31)+box(119,111,342,31)+box(119,107,342,4,tint,red)
const loadTypes=[
 [plate+arrow(290,75,290,22)+arrow(290,143,290,196),'Tension pulls across the interface.'],
 [plate+arrow(290,16,290,73)+arrow(290,201,290,145),'Compression presses the surfaces together.'],
 [plate+arrow(119,91,40,91)+arrow(461,126,540,126),'Shear tends to slide one member over the other.'],
 [box(125,55,330,108)+circle(285,109,43)+circle(289,109,39,blue,soft)+arrow(208,109,307,109)+path('M317 81Q340 109 317 137',red,'none',5)+txt(290,195,'Contact on hole wall'),'Bearing concentrates compression on the side that the pin pushes against.'],
 [box(102,152,370,21)+path('M105 148H265Q389 148 395 65L412 65Q406 164 265 152H105Z',ink,tint)+line(100,152,270,152,red,false,5)+arrow(404,65,404,12)+txt(182,79,'Peel front')+line(199,87,270,150,blue),'Peel lifts a flexible sheet. The opening force travels with the advancing edge.']
]
bank('#loadKind',['Tension','Compression','Shear','Bearing','Peel'],i=>{
 $('#loadSketch').innerHTML=loadTypes[i][0];$('#loadNote').textContent=loadTypes[i][1]
})
let planes=1,pin=[1200,6,24,2,10]
function pinCalc(f,d,w,t,e,m){
 const h=d+.5
 return [f/(m*Math.PI*d*d/4),f/(d*t),f/((w-h)*t),f/(2*t*(e-h/2))]
}
function showPin(){
 const [f,d,w,t,e]=pin,r=(d+.5)*3.6,x=135+e*7.2,y=122,h=w*3.6
 $('#pinDiagram').innerHTML=box(135,y-h,342,h*2)+line(x,y-h,x,y+h,blue,true,3)+line(135,y-r,x,y-r,red,true,3)+line(135,y+r,x,y+r,red,true,3)+circle(x,y,r)+circle(x,y,3.6*d,blue,tint)+arrow(x,y,49,y)+arrow(477,y,553,y)+txt(68,103,'Pin pull',red)+txt(406,116,'Strip')+txt(406,140,w+' mm wide')+txt(161,232,'End distance '+e+' mm')+txt(395,232,'Hole '+(d+.5)+' mm')
 const v=pinCalc(...pin,planes)
 $('#pinRead').innerHTML='<b>Nominal stress in MPa</b><br>'+['Pin shear','Strip bearing','Net tension · vertical cut','End tear · two horizontal paths'].map((s,i)=>s+' &nbsp; '+round(v[i],2)).join('<br>')+'<br>Clear end distance '+round(e-(d+.5)/2,2)+' mm.'
}
bank('#pinPlanes',['Single shear','Double shear'],i=>{planes=i+1;showPin()})
sliders('#pinInputs',[['Load (N)',0,3000,100,1200],['Pin diameter (mm)',3,10,1,6],['Strip width (mm)',14,26,1,24],['Strip thickness (mm)',1,6,.5,2],['Hole center to end (mm)',6,22,1,10]],(...v)=>{pin=v;showPin()})
function clamp(f,c,p){
 const left=Math.max(0,f-(1-c)*p)
 return [left+p,left]
}
sliders('#clampInputs',[['Preload (kN)',0,12,1,8],['Opening pull (kN)',0,24,.5,5],['Bolt stiffness (kN/mm)',20,100,10,50],['Member stiffness (kN/mm)',100,400,25,200]],(f,p,k,m)=>{
 const c=k/(k+m),limit=f/(1-c),[b,a]=clamp(f,c,p),xs=[0,limit,24]
 graph('#clampGraph',['Bolt tension','Clamp left'].map((name,i)=>[name,xs.map(x=>[x,clamp(f,c,x)[i]]),i?'neg':'red']),[0,24,0,24],'Opening pull (kN)','Force (kN)')
 const x=66+505*p/24
 $('#clampGraph').innerHTML+=line(x,56,x,294,ink,true)+circle(x,294-238*b/24,5,red)+circle(x,294-238*a/24,5,blue)
 $('#clampRead').textContent='C = '+round(c,3)+' · Bolt '+round(b,2)+' kN · Clamp '+round(a,2)+' kN. Contact reaches zero at '+round(limit,2)+' kN. '+(p>limit?'Open. All further pull reaches the bolt.':Math.abs(p-limit)<1e-8?'At the threshold.':'Faces remain compressed in this model.')
})
$('#heatSection').innerHTML=box(40,89,520,93)+path('M152 89Q216 177 267 182H333Q384 177 448 89Z',blue,soft)+path('M212 89Q300 62 388 89Q349 160 300 181Q251 160 212 89Z',red,tint)+txt(300,40,'Fusion zone',red)+line(300,49,300,110,red)+txt(92,57,'Parent')+line(92,64,92,105)+txt(491,35,'Solid, heat affected',blue)+line(453,44,391,111,blue)
sliders('#heatInputs',[['Measured power (W)',500,4000,100,2000],['Fraction reaching plate (%)',25,100,5,75],['Distance (mm)',50,300,10,100],['Elapsed time (s)',5,60,1,20]],(p,u,l,t)=>{
 const e=p*u/100*t
 $('#heatRead').textContent='Travel '+round(l/t,2)+' mm/s · Heat transferred '+round(e/1000,2)+' kJ · '+round(e/l,2)+' J/mm. '+(e/l>300?'Above':e/l<300?'Below':'Equal to')+' the initial 300 J/mm.'
})
function weld(z,L,n,f){
 const a=z/Math.SQRT2,A=a*L*n
 return [a,A,1000*f/A,n*L*z*z/2]
}
sliders('#filletInputs',[['Leg z (mm)',2,10,1,4],['Effective length per seam (mm)',20,150,5,60],['Equal seams',1,2,1,2],['Direct load (kN)',0,25,1,12]],(z,L,n,f)=>{
 const [a,A,s,v]=weld(z,L,n,f),size=z*16,h=size/2
 $('#filletDrawing').innerHTML=box(121,22,43,177)+box(54,199,456,34)+path('M164 199v-'+size+'l'+size+' '+size+'Z',red,tint)+line(164,199,164+h,199-h,blue,false,3)+circle(164,199,4,ink)+txt(83,184,'Root')+line(100,187,160,199)+txt(414,45,'Toe on upright',red)+line(346,48,164,199-size,red)+txt(443,112,'Throat '+round(a,2)+' mm',blue)+line(344,115,164+h,199-h,blue)+txt(443,182,'Toe on base',red)+line(367,179,164+size,199,red)+txt(232,253,'Equal legs · '+z+' mm')
 $('#filletRead').textContent='Total throat area '+round(A,1)+' mm² · Average shear '+round(s,2)+' MPa · Ideal triangle volume '+round(v/1000,2)+' cm³. Volume uses the same lengths as the model. Doubling leg size quadruples volume.'
})
const cases=[
 ['Buried planar flaw',['No access to a buried face.','No path from surface to flaw.','A candidate. Choose an angle that reflects from the suspected plane and check coverage.','A tight planar flaw can hide at an unfavorable beam angle.','A buried flaw need not leak.']],
 ['Surface crack in aluminum',['May find a visible crack. A tight opening can escape the eye.','A useful first choice on clean nonporous aluminum. A sealed opening can defeat it.','Near-surface sensitivity needs special attention. Consider penetrant first.','A tight crack can be hard to see in projection.','Only a through path can leak.']],
 ['Water ingress',['Look for missing seals but verify sealing separately.','A surface flaw is not necessarily a through path.','Sound echoes do not measure water passage.','A sound image alone cannot prove leak tightness.','Choose a qualified leak test with specified sensitivity. A pass gives no assurance of fatigue life.']],
 ['Internal gas cavities',['Only exposed cavities are visible.','Liquid cannot reach sealed pores.','Reflections may reveal cavities. Geometry and pore size influence detection.','A useful choice for internal cavities. Small pores can still fall below the resolution.','Pores may be isolated and never leak.']]
]
bank('#inspectCase',cases.map(c=>c[0]),i=>{
 $('#inspectRead').textContent='Select a method for '+cases[i][0].toLowerCase()+'.'
 bank('#inspectMethod',['Visual','Penetrant','Ultrasound','Radiography','Leak test'],k=>$('#inspectRead').textContent=cases[i][1][k],-1)
})
practice('#joinProblems',[
 ['A 2,000 N pull acts on an 8 mm pin in ideal double shear. Find mean pin shear stress.','MPa',2000/(32*Math.PI),.06,'Count two circular areas.','2,000/(2 × π × 4²) ≈ 19.89 MPa.'],
 ['Preload is 6 kN and C is 0.25. At what pull does contact first reach zero?','kN',8,.01,'Each kN releases 0.75 kN of clamp.','6/0.75 = 8 kN.'],
 ['One 5 mm equal-leg fillet has 80 mm effective length. Find its theoretical throat area.','mm²',400/Math.SQRT2,.2,'Use the throat, not the leg.','80 × 5/√2 ≈ 282.84 mm².'],
 ['Two strips both grow when heated. One grows 0.8 mm and the other 0.3 mm. Find the free mismatch.','mm',.5,.001,'Find the difference.','The joint has to accommodate 0.8 − 0.3 = 0.5 mm.']
])
})();
