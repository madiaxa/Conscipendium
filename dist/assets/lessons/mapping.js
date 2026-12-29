'use strict';
;(function(){
// BEGIN CORE
const scales=[100,200,250,500,1000,2000,2500,5000,10000,20000,25000,50000]
const fit=(ground,paper)=>scales.find(n=>ground*100/n<=paper-4+1e-9)
const rad=Math.PI/180
// Points of a walk. A leg is [compass bearing, paces]. x points east and y north, in meters.
function track(legs,pace,shift){
 const out=[[0,0]];let way=0
 for(const [b,n] of legs){const d=n*pace,a=(b+shift)*rad,[x,y]=out.at(-1);out.push([x+d*Math.sin(a),y+d*Math.cos(a)]);way+=d}
 return {points:out,way,gap:Math.hypot(...out.at(-1))}
}
function share(legs,pace,shift){
 const {points,way}=track(legs,pace,shift),[ex,ey]=points.at(-1);let done=0
 return points.map(([x,y],i)=>{if(i)done+=legs[i-1][1]*pace;const k=way?done/way:0;return [x-ex*k,y-ey*k]})
}
// Two points 100 m apart, the tower on the line between them and upward, and an error of 3 degrees.
function crossing(a,b){const p=Math.tan(a*rad),q=Math.tan(b*rad),x=100*q/(p+q);return [x,x*p]}
function sight(meet){const a=(180-meet)/2;return {center:crossing(a,a),area:[crossing(a-3,a-3),crossing(a-3,a+3),crossing(a+3,a+3),crossing(a+3,a-3)]}}
// END CORE
globalThis.MAPCORE={fit,track,share,sight}
sliders('#mapScaleVars',[['Width of the area (m)',50,3000,50,400],['Width of the paper (cm)',10,60,1,21]],(ground,paper)=>{
 const n=fit(ground,paper),w=ground*100/n,k=Math.min(560/paper,230/(paper*.7)),pw=paper*k,ph=pw*.7,x=310-pw/2,y=16
 $('#mapScalePlot').innerHTML='<rect x="'+x.toFixed(1)+'" y="'+y+'" width="'+pw.toFixed(1)+'" height="'+ph.toFixed(1)+'" fill="var(--soft)" stroke="var(--ink)" stroke-width="2.5"/><rect x="'+(310-w*k/2).toFixed(1)+'" y="'+(y+ph*.16).toFixed(1)+'" width="'+(w*k).toFixed(1)+'" height="'+(ph*.5).toFixed(1)+'" fill="var(--node)" stroke="var(--red)" stroke-width="3"/>'+svgTag(310,y+ph*.41+7,ground+' m','red','middle')+svgTag(310,y+ph-12,round(w,1)+' cm on paper','ink','middle')+svgTag(310,y+ph+30,'sheet, '+paper+' cm wide','muted','middle')
 $('#mapScaleRead').innerHTML='<b>Use 1:'+commas(n)+'.</b> One centimeter stands for '+round(n/100,n%100?1:0)+' m, and your area becomes '+round(w,1)+' cm wide. A house 10 m long becomes '+round(10000/n,1)+' mm long.'+(10000/n<1.5?' That is too small to draw, so show blocks and not houses.':'')
})
const walked=[13.5,13.5,14,13]
$('#mapPaceForm').innerHTML='<label>Length of the course (m) <input type="number" min="1" step="any" id="mapCourse" value="20"></label>'+walked.map((v,i)=>'<label>Walk '+(i+1)+' (paces) <input type="number" min="1" step="0.5" id="mapCount'+i+'" value="'+v+'"></label>').join('')
function pace(){
 const d=+$('#mapCourse').value,n=walked.map((_,i)=>String($('#mapCount'+i).value).trim()).filter(Boolean).map(Number),box=$('#mapPaceRead')
 if(!(d>0)||!n.length||n.some(v=>!(v>0))){box.textContent='Enter the length of the course and at least one count, all above zero.';return}
 const mean=n.reduce((a,b)=>a+b)/n.length,p=d/mean,wide=Math.max(...n)-Math.min(...n)
 box.innerHTML='<b>Your pace is '+round(p,2)+' m long.</b> 100 m take about '+round(100/p,0)+' paces. '+(n.length<2?'Walk the course again to see how steady you are.':wide>1?'Your counts differ by '+round(wide,1)+' paces. Walk the course again.':'Your counts agree within '+round(wide,1)+(wide===1?' pace.':' paces.'))
}
$$('#mapPaceForm input').forEach(i=>i.oninput=pace);pace()

const example=[[98,122],[186,84],[279,118],[12,80],['',''],['','']]
$('#mapLegs').innerHTML=example.map(([b,n],i)=>'<tr><th>'+(i+1)+'</th><td><input class="datum" type="number" min="0" max="360" step="any" id="mapB'+i+'" value="'+b+'" aria-label="Compass bearing of leg '+(i+1)+' in degrees"></td><td><input class="datum" type="number" min="0" step="any" id="mapN'+i+'" value="'+n+'" aria-label="Paces of leg '+(i+1)+'"></td></tr>').join('')
let length=1.48,shift=-10,even=false
function loop(){
 const legs=[],box=$('#mapLoopRead')
 for(let i=0;i<6;i++){
  const b=String($('#mapB'+i).value).trim(),n=String($('#mapN'+i).value).trim()
  if(b===''&&n==='')continue
  if(b===''||n===''||!(+b>=0&&+b<=360)||!(+n>0)){$('#mapLoop').innerHTML='';box.textContent='Leg '+(i+1)+' needs a bearing from 0 to 360 and a number of paces above zero.';return}
  legs.push([+b,+n])
 }
 if(legs.length<3){$('#mapLoop').innerHTML='';box.textContent='Enter at least three legs to make a loop.';return}
 const {points,way,gap}=track(legs,length,shift),pts=even?share(legs,length,shift):points
 const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),lo=[Math.min(...xs),Math.min(...ys)],hi=[Math.max(...xs),Math.max(...ys)]
 const k=Math.min(430/Math.max(1,hi[0]-lo[0]),290/Math.max(1,hi[1]-lo[1])),X=x=>285+(x-(lo[0]+hi[0])/2)*k,Y=y=>195-(y-(lo[1]+hi[1])/2)*k
 let g=''
 pts.slice(1).forEach(([x,y],i)=>{
  const [u,v]=pts[i];g+=svgSeg(X(u),Y(v),X(x),Y(y),'ink',4)
  const d=Math.hypot(x-u,y-v)||1,mx=(X(u)+X(x))/2,my=(Y(v)+Y(y))/2,cx=X((lo[0]+hi[0])/2),cy=Y((lo[1]+hi[1])/2),nx=(y-v)/d,ny=(x-u)/d,s=(mx-cx)*nx+(my-cy)*ny>0?1:-1
  g+=svgTag(mx+nx*s*20,my+ny*s*20+7,i+1,'neg','middle')
 })
 if(!even&&gap>.5)g+=svgSeg(X(pts.at(-1)[0]),Y(pts.at(-1)[1]),X(0),Y(0),'red',4,'6 5')
 pts.forEach(([x,y],i)=>{if(i&&i<pts.length-1)g+='<circle cx="'+X(x).toFixed(1)+'" cy="'+Y(y).toFixed(1)+'" r="6" fill="var(--ink)"/>'})
 g+='<circle cx="'+X(0).toFixed(1)+'" cy="'+Y(0).toFixed(1)+'" r="9" fill="var(--paper)" stroke="var(--red)" stroke-width="4"/>'
 const bar=[10,20,50,100,200,500,1000,2000].find(v=>v*k>=70)||5000
 g+=svgSeg(20,398,20+bar*k,398,'ink',5)+svgTag(30+bar*k,404,bar+' m','ink')+svgArrow(585,120,585,50,'ink',4)+svgTag(585,36,'N','ink','middle')
 $('#mapLoop').innerHTML=g
 const part=gap/way*100
 box.innerHTML='<b>The gap is '+round(gap,1)+' m after a walk of '+commas(way)+' m, or '+round(part,1)+'%.</b> '+(part<=5?'That is good for paces and a hand compass.':'That is too much. One leg is probably wrong.')+(even?' It is now shared among the corners, so the drawing closes.':' The dashed line shows it, and the ring marks the start.')+(shift?' Every bearing was turned by '+String(shift).replace('-','−')+'°.':' The bearings are used as the compass gave them.')
}
bank('#mapShare',['Show the gap','Share the gap'],i=>{even=i===1;loop()},-1)
$$('#mapShare button')[0]?.setAttribute('aria-pressed','true')
sliders('#mapLoopVars',[['Declination (°, east positive)',-25,25,1,-10],['Length of a pace (m)',1,2,.01,1.48]],(d,p)=>{shift=d;length=p;loop()})
$$('#mapLegs input').forEach(i=>i.oninput=loop)

sliders('#mapSightVars',[['Angle at which the lines meet (°)',10,140,1,90]],meet=>{
 const {center,area}=sight(meet),top=Math.max(...area.map(p=>p[1])),k=Math.min(4.4,305/top),X=x=>310+(x-50)*k,Y=y=>345-y*k,a=(180-meet)/2
 let g='<path d="M'+area.map(p=>X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('L')+'Z" fill="var(--node)" stroke="var(--red)" stroke-width="3"/>'
 for(const [x,s] of [[0,1],[100,-1]]){
  for(const e of [-3,3]){const r=(a+e)*rad,reach=top*1.02/Math.sin(r);g+=svgSeg(X(x),Y(0),X(x+s*reach*Math.cos(r)),Y(reach*Math.sin(r)),'muted',1.5,'5 5')}
  g+=svgSeg(X(x),Y(0),X(center[0]),Y(center[1]),'ink',3)+'<circle cx="'+X(x).toFixed(1)+'" cy="345" r="7" fill="var(--ink)"/>'
 }
 g+=svgSeg(X(0),345,X(100),345,'neg',2.5)+svgTag(310,374,'100 m','neg','middle')
 const deep=top-Math.min(...area.map(p=>p[1])),xs=area.map(p=>p[0]),wide=Math.max(...xs)-Math.min(...xs)
 $('#mapSight').innerHTML=g
 $('#mapSightRead').innerHTML='<b>The tower stands somewhere in an area '+round(deep,0)+' m deep and '+round(wide,0)+' m wide.</b> The lines cross '+round(center[1],0)+' m away from the line between your two points. '+(meet<35?'The angle is too narrow. Look for points farther apart.':meet<60?'That may do, but a wider angle is better.':'That is a useful crossing.')
})
})();
