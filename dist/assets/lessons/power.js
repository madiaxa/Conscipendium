'use strict';
;(()=>{
const pi=Math.PI,svgText=(x,y,t,col='ink',s=17)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+s+'" fill="var(--'+col+')">'+t+'</text>'
const path=(d,c='ink',w=2)=>'<path d="'+d+'" fill="none" stroke="var(--'+c+')" stroke-width="'+w+'"/>'
const box=(x,y,w,h,c='soft',stroke='muted')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="3" fill="var(--'+c+')" stroke="var(--'+stroke+')" stroke-width="2"/>'
let dc=0,turns=400,mt=10,hz=2,deg=45
function dyn(){
 const peak=turns*mt*.0012*2*pi*hz,u=deg*pi/180,f=t=>hz?(dc?Math.abs(Math.sin(t)):Math.sin(t)):0
 let pic=svgText(132,23,'Flux / maximum','neg')+svgText(462,23,'Output / peak','red')
 for(let j=0;j<=4;j++){
  const x=54+j*128
  pic+=path('M'+x+' 42V292','line',1)+svgText(x,316,j*90+'°','muted')
 }
 for(let s=-1;s<=1;s++)pic+=path('M54 '+(167-116*s)+'H566','line')+svgText(32,173-116*s,s)
 for(const [fn,c] of [[Math.cos,'neg'],[f,'red']]){
  const p=Array.from({length:181},(_,j)=>(54+512*j/180)+','+(167-116*fn(pi*j/90)))
  pic+=path('M'+p.join('L'),c,3.5)
 }
 pic+=path('M'+(54+512*deg/360)+' 42V292','ink',1.6)+svgText(310,346,'Shaft angle')
 $('#dynPlot').innerHTML=pic
 $('#dynReport').innerHTML='Peak '+round(peak,2)+' mV · RMS '+round(peak/Math.SQRT2,2)+' mV · Mean '+round(dc?2*peak/pi:0,2)+' mV<br>At '+deg+'° · Instantaneous output '+round(peak*f(u),2)+' mV · Flux per turn '+round(mt*1.2*Math.cos(u),2)+' μWb'
}
bank('#dynMode',['AC · slip rings','DC · split ring'],k=>{dc=k;dyn()})
sliders('#dynParams',[['Winding turns',50,800,25,400],['Effective field (mT)',1,40,1,10],['Revolutions per second',0,6,.25,2],['Shaft angle (degrees)',0,360,5,45]],(a,b,c,d)=>{turns=a;mt=b;hz=c;deg=d;dyn()})
sliders('#loadParams',[['Source RMS (mV)',10,300,5,60],['Winding r (Ω)',5,80,5,30],['Load R (Ω)',1,200,1,100]],(e,r,R)=>{
 const i=e/(r+R),use=x=>x*(e/(r+x))**2,peak=use(r)
 graph('#loadPlot',[['Load',Array.from({length:201},(_,i)=>[i,use(i)]),'red'],['R',[[R,0],[R,use(R)]],'neg']],[0,200,0,Math.max(.1,Math.ceil(peak*1.1*10)/10)],'Resistance (Ω)','Power (μW)')
 $('#loadReport').innerHTML='Current '+round(i)+' mA · Useful '+round(use(R),2)+' μW · Copper loss '+round(i*i*r,2)+' μW<br>Delivered '+round(100*R/(r+R),1)+'% · Peak available '+round(peak,2)+' μW at '+r+' Ω'
})
bank('#stationMode',['Hydro','Wind','Sunlight'],k=>{
 const params=[
 [['Net head (m)',1,60,1,10],['Flow (L/s)',5,250,5,40],['Efficiency (%)',10,95,1,70]],
 [['Wind speed (m/s)',1,16,.5,8],['Rotor radius (m)',1,20,1,5],['Rotor coefficient (%)',5,59,1,40]],
 [['Irradiance (W/m²)',0,1200,25,800],['Panel area (m²)',1,100,1,25],['Net efficiency (%)',5,30,1,20]]
 ][k]
 sliders('#stationVars',params,(a,b,c)=>{
  const raw=[9.81*a*b,.5*1.225*pi*b*b*a**3,a*b][k],out=raw*c/100*(k===1?.9:1)
  $('#stationRead').textContent=[ 'Water at 1,000 kg/m³','Air at 1.225 kg/m³ and 90% drivetrain efficiency','Incident light on the panel plane'][k]+' · Input '+round(raw/1000)+' kW · Output '+round(out/1000)+' kW · Energy over 6 steady hours '+round(6*out/1000)+' kWh'
 })
})
bank('#dynView',['Rotor and field','Split ring','Half a turn later'],k=>{
 let s=''
 if(!k){
  s=box(108,35,404,15)+box(108,353,404,15)+box(108,47,12,306)+box(500,47,12,306)+box(304,13,12,342,'paper')+box(266,8,88,11,'ink')+box(55,136,112,118,'tint','red')+box(453,136,112,118,'soft','neg')+svgText(112,201,'N','red',30)+svgText(507,201,'S','neg',30)
  for(let y of [145,185,225])s+=path('M176 '+y+'H443l-9 -5m9 5l-9 5','muted',1.4)
  s+=box(249,110,122,169,'paper','red')
  for(let i=1;i<=5;i++)s+=box(249+i*2,110+i*2,122-i*4,169-i*4,'paper','red')
  s+=path('M310 84V311','muted',5)+box(297,59,12,27,'tint','red')+box(311,59,12,27,'soft','neg')+path('M252 111L303 86M368 111L317 86','ink')+path('M178 71H296M324 71H436','ink',4)+svgText(211,97,'Brush')+svgText(410,97,'Brush')+svgText(398,329,'Shaft')+path('M365 323H320','ink',1.5)+svgText(310,392,'Coil plane parallel to the field')+svgText(403,287,'400 turns')+path('M380 281L365 268','ink',1.5)
  $('#dynCaption').textContent='Front view at peak voltage. The magnetic field lies in the plane of the coil. The axle runs beside its vertical centerline. Turn the wheel a quarter turn to put the coil face toward a pole.'
 }else{
  const ca=k===1?'red':'neg',cb=k===1?'neg':'red'
  s='<circle cx="310" cy="172" r="99" fill="var(--soft)" stroke="var(--line)" stroke-width="3"/><circle cx="310" cy="172" r="32" fill="var(--paper)" stroke="var(--muted)" stroke-width="2"/>'
  s+=path('M303 68A104 104 0 0 0 303 276',ca,12)+path('M317 68A104 104 0 0 1 317 276',cb,12)
  s+=path('M200 172H92V342H272M420 172H528V342H348','ink',3)+box(141,166,58,12,'ink')+box(421,166,58,12,'ink')+box(272,318,76,48,'paper')+svgText(310,349,'mV')+svgText(310,178,'axle','muted',15)
  s+=svgText(247,180,k===1?'A':'B',ca,25)+svgText(373,180,k===1?'B':'A',cb,25)+svgText(310,24,'Insulating gaps')+path('M310 32V58M310 287V304','muted')+svgText(145,149,'Brush 1')+svgText(476,149,'Brush 2')+svgText(310,390,'Stationary meter')
  $('#dynCaption').textContent='Looking down the shaft. '+(k===1?'Brush 1 touches A, brush 2 touches B.':'Brush 1 now touches B, brush 2 touches A. The winding voltage reversed too, so the meter polarity is unchanged.')+' The copper halves rotate together. The brushes stay still.'
 }
 $('#dynAssembly').innerHTML=s
})
const fields=['#dynOpen','#dynLoad','#dynOhm','#dynTurns'].map(s=>$(s))
function measure(){
 const [a,b,r,n]=fields.map(el=>+el.value)
 const result=$('#dynBench')
 if(fields.some(el=>String(el.value).trim()===''||!Number.isFinite(+el.value)||+el.value<=0)||b>a){result.textContent='Use positive readings with loaded voltage no larger than the open reading. Check speed and meter range.';return}
 result.textContent='Speed '+round(n/10,2)+' turns/s · Mean current '+round(b/r,4)+' mA · Lower bound '+round(b*b/r,3)+' μW · Estimated internal resistance '+round(r*(a/b-1),2)+' Ω'
}
fields.forEach(el=>el.oninput=measure);measure()
practice('#powerQuiz',[
 ['A 4-pole alternator spins at 1,500 rpm. What is its electrical frequency?','Hz',50,0,'Four poles form two pairs.','2 × 1500 / 60 = 50 cycles per second.'],
 ['A 500-turn coil loses 20 μWb of flux per turn over 0.1 s. Find the magnitude of the average emf.','volts',.1,.0001,'Convert micro to 10⁻⁶.','500 × 0.000020/0.1 = 0.1 volt.'],
 ['A 3 kW load draws power for 90 minutes. How much energy does it receive?','kWh',4.5,.001,'Convert minutes to hours.','3 kW × 1.5 h = 4.5 kWh.'],
 ['A plant converts 35% of its input in stage one and 20% of the remaining heat in stage two. Total efficiency?','percent',48,.001,'Apply the second fraction to the remaining 65%.','35 + 0.2×65 = 48%.']
])
})();
