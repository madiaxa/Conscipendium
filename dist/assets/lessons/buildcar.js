'use strict';
;(function(){
// BEGIN CORE
const g=9.81
function needs(mass,kmh,slope){
 const v=kmh/3.6,a=Math.atan(slope/100),k=v/.9
 return {roll:.025*mass*g*Math.cos(a)*k,air:.5*1.225*.8*v*v*k,climb:mass*g*Math.sin(a)*k}
}
const topSpeed=(rpm,ratio,cm)=>rpm/ratio/60*Math.PI*cm/100*3.6
function stop(kmh,grip,wait){const v=kmh/3.6;return {roll:v*wait,brake:v*v/(2*grip*g)}}
// Sideways push in a bend, and the push at which the inner wheels lift, both as a share of the weight.
const bend=(kmh,radius)=>(kmh/3.6)**2/radius/g,lift=(track,high)=>track/(2*high)
// END CORE

sliders('#carPowerVars',[['Mass with driver (kg)',180,350,5,235],['Speed (km/h)',5,25,1,25],['Slope (%)',0,15,1,0]],(m,v,s)=>{
 const p=needs(m,v,s),sum=p.roll+p.air+p.climb,watts=w=>commas(Math.round(w/10)*10)+' W'
 $('#carPowerBars').innerHTML=[['Rolling',p.roll],['Air',p.air],['Climbing',p.climb]].map(([n,w])=>n+' · '+watts(w)+'<div class="scorebar"><i style="width:'+Math.min(100,w/25)+'%"></i></div>').join('')
 $('#carPowerRead').innerHTML='<b>The motor has to give about '+round(sum/1000,1)+' kW.</b> '+(sum<=2000?'A motor of 2 kW is enough.':'That is more than 2 kW. The car would slow down on this slope, and that is acceptable. Do not choose a stronger motor for it.')
})

sliders('#carGearVars',[['Motor turns for one turn of the wheel',3,15,.5,5],['Height of the tire (cm)',30,55,1,40]],(ratio,cm)=>{
 const v=topSpeed(3000,ratio,cm)
 $('#carGearRead').innerHTML='<b>Top speed '+round(v,0)+' km/h.</b> The wheel turns '+commas(Math.round(3000/ratio))+' times a minute. '+(v>26?'Too fast for this car. Choose a larger ratio.':v<18?'Safe but slow. A smaller ratio would do.':'This stays within the plan.')
})

sliders('#carStopVars',[['Speed (km/h)',5,60,1,25],['Grip of the tires',.1,.9,.05,.6],['Time to react (s)',.5,2.5,.1,1]],(v,grip,wait)=>{
 const s=stop(v,grip,wait),line=Array.from({length:61},(_,i)=>[i,stop(i,grip,wait).roll+stop(i,grip,wait).brake]),top=Math.max(20,Math.ceil(line[60][1]/20)*20)
 plotChart('#carStop',[['all',line,'red'],['reaction only',line.map(([x])=>[x,stop(x,grip,wait).roll]),'neg']],[0,60,0,top],'Speed (km/h)','Distance (m)',[[v,s.roll+s.brake,'','ink']])
 const twice=stop(2*v,grip,wait)
 $('#carStopRead').innerHTML='<b>The car needs '+round(s.roll+s.brake,1)+' m to stop.</b> It rolls '+round(s.roll,1)+' m before you press the pedal, and brakes for '+round(s.brake,1)+' m. At '+2*v+' km/h it would need '+round(twice.roll+twice.brake,1)+' m.'+(v>25?' This car is not made for more than 25 km/h.':'')
})

sliders('#carTipVars',[['Height of the center of gravity (cm)',30,100,5,45],['Track (cm)',70,140,5,110],['Speed (km/h)',5,40,1,20],['Radius of the bend (m)',3,20,1,6]],(high,track,v,r)=>{
 const push=bend(v,r),limit=lift(track,high),grip=.7,k=1.6,X=310,Y=250,half=track/2*k,h=high*k
 let s=svgSeg(40,Y,580,Y,'ink',2)
 for(const side of [-1,1])s+='<rect x="'+(X+side*half-14).toFixed(1)+'" y="'+(Y-64)+'" width="28" height="64" rx="8" fill="var(--soft)" stroke="var(--ink)" stroke-width="3"/>'
 s+=svgSeg(X-half,Y-32,X+half,Y-32,'ink',4)+svgSeg(X,Y-32,X,Y-h,'muted',2,'5 5')
 s+='<circle cx="'+X+'" cy="'+(Y-h).toFixed(1)+'" r="8" fill="var(--ink)"/>'
 s+=svgArrow(X,Y-h,X,Y-h+70,'neg',4)+svgArrow(X,Y-h,X+Math.min(2.4,push)*70+4,Y-h,'red',5)
 s+=svgTag(20,24,'seen from behind, in a left bend','muted')+svgTag(X+12,Y-h+30,'weight','neg')+svgTag(X+16,Y-h-14,'push of the bend','red')
 $('#carTip').innerHTML=s
 $('#carTipRead').innerHTML='The bend pushes with '+round(100*push,0)+'% of the weight. The inner wheels lift at '+round(100*limit,0)+'%, and the tires slide on dry asphalt at about '+round(100*grip,0)+'%. '+(push<Math.min(grip,limit)?'<b>The car holds its line.</b>':limit<=grip?'<b>It tips over before it slides.</b>':'<b>It slides outward.</b> Slow down before the bend.')+(limit<=grip&&push<limit?' But this car would tip before it slides, so do not build it this way.':'')
})
})();
