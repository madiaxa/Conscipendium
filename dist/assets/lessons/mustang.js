'use strict';
;(function(){
 const g=9.80665,S=21.65,area=.353,k=.072,mph=.44704,kmh=v=>commas(v*3.6)
 function air(h){
  const T=h<11000?288.15-.0065*h:216.65,p=h<11000?101325*(T/288.15)**5.25588:22632.06*Math.exp(-g*(h-11000)/(287.053*T))
  return {T,p,rho:p/(287.053*T),a:Math.sqrt(1.4*287.053*T)}
 }

 // Friction on a plate that is laminar up to the fraction x of its length.
 const reynolds=1.39e7
 function friction(x){
  const all=.074/reynolds**.2,R=x*reynolds
  return x>0?all-x*(.074/R**.2-1.33/Math.sqrt(R)):all
 }
 const wing=x=>36*1.3*friction(x),rest=area-wing(.1)
 sliders('#muLamVars',[['Part of the chord with a smooth layer (%)',0,60,5,10]],pct=>{
  const x=pct/100,now=rest+wing(x),X=s=>50+520*s,Y=s=>95*s**.6*(1-s)**.75
  const side=(a,b,sign)=>{let d='';for(let i=0;i<=40;i++){const s=a+(b-a)*i/40;d+=(i?'L':'M')+X(s).toFixed(1)+' '+(80-sign*Math.max(0,Y(s))).toFixed(1)}return d}
  let d=side(0,1,1)+side(1,0,-1).replace('M','L')+'Z'
  let s='<path d="'+d+'" fill="var(--soft)" stroke="var(--ink)" stroke-width="2"/>'
  for(const sign of [1,-1]){
   if(x>0)s+='<path d="'+side(0,x,sign)+'" fill="none" stroke="var(--neg)" stroke-width="5"/>'
   s+='<path d="'+side(x,1,sign)+'" fill="none" stroke="var(--red)" stroke-width="5" stroke-dasharray="4 5"/>'
  }
  s+=svgTag(50,18,'Solid: smooth layer','neg')+svgTag(570,18,'Dashed: turbulent layer','red','end')
  const w=v=>v/.42*520
  s+=svgTag(50,150,'Drag area of the airplane, '+round(now,3)+' m²')
  s+='<path d="M50 162H'+(50+w(rest)).toFixed(1)+'V192H50Z" fill="var(--line)" stroke="var(--ink)"/><path d="M'+(50+w(rest)).toFixed(1)+' 162H'+(50+w(now)).toFixed(1)+'V192H'+(50+w(rest)).toFixed(1)+'Z" fill="var(--tint)" stroke="var(--ink)"/>'
  s+=svgTag(58,183,'Everything else')+svgTag(58+w(rest),183,'Wing')+svgSeg(50+w(area),156,50+w(area),200,'ink',3)+svgTag(50+w(area),218,'Published value','ink','middle')
  $('#muLam').innerHTML=s
  const change=100*(now/area-1),speed=195.4*(area/now)**(1/3)
  $('#muLamRead').textContent='Wing friction coefficient '+round(friction(x),4)+'. The drag area is '+(Math.abs(change)<.05?'the published value':round(Math.abs(change),0)+'% '+(change<0?'smaller':'larger')+' than the published value')+'. With the same power the top speed is about '+kmh(speed)+' km/h, or '+round(speed/mph,0)+' miles an hour.'+(pct>45?' In the 1941 test, even a specially smoothed panel stayed laminar over only 42%.':'')
 })

 // Top level speed. Each gear holds its power up to its critical altitude, then follows the intake pressure.
 const allison=[[1150,3597]],merlin=[[1565,3734],[1390,7163]]
 function power(gears,h,V){
  const s=air(h),M=V/s.a,intake=s.p*(1+.8*((1+.2*M*M)**3.5-1))
  return Math.max(...gears.map(([hp,top])=>hp*Math.min(1,intake/air(top).p)))
 }
 function best(gears,mass,h){
  const rho=air(h).rho
  let found=[0,0]
  for(let V=80;V<=240;V+=.5){
   const q=.5*rho*V*V,cl=mass*g/(q*S),hp=power(gears,h,V)
   if((q*area+q*S*k*cl*cl)*V<=hp*745.7*.8)found=[V,hp]
  }
  return found
 }
 const curve=(gears,mass)=>Array.from({length:45},(_,i)=>[i*250,best(gears,mass,i*250)[0]*3.6||NaN]),lines=[['Allison',curve(allison,3900),'neg'],['Merlin',curve(merlin,4380),'red']]
 sliders('#muAltVars',[['Altitude (m)',0,10000,250,0]],h=>{
  const a=best(allison,3900,h),m=best(merlin,4380,h)
  plotChart('#muAlt',lines,[0,11000,400,800],'Altitude (m)','Top speed (km/h)',[[h,a[0]*3.6,'','neg'],[h,m[0]*3.6,'','red']])
  $('#muAltRead').textContent='At '+commas(h)+' m, or '+commas(h*3.28084)+' feet, the air has '+round(100*air(h).rho/1.225,0)+'% of its density at sea level. '+(a[0]?'Allison: '+commas(a[1])+' horsepower and '+kmh(a[0])+' km/h. ':'Allison: too little power for level flight in this model. ')+'Merlin: '+commas(m[1])+' horsepower and '+kmh(m[0])+' km/h.'+(a[0]?' The Merlin airplane is '+round(100*(m[0]/a[0]-1),0)+'% faster.':'')
 })

 // Escort. Distances in miles, fuel in US gallons.
 const perGallon=5.2,berlin=550,sizes=[0,150,216]
 let tank=1,keep=0
 function plan(){
  const out=(85-keep)*perGallon*.85+sizes[tank]*perGallon/1.1*.85,home=(184+keep-100)*perGallon
  // If the outer fuel ends first, the airplane goes on with internal fuel until just enough is left for the way home.
  const radius=out>=home?home:out+(home-out)/(1+1/.85)
  const X=v=>60+v/1300*530,km=v=>commas(v*1.609)
  const bar=(y,v,name,c)=>svgTag(60,y-8,name)+'<path d="M60 '+y+'H'+X(Math.min(1300,v)).toFixed(1)+'V'+(y+26)+'H60Z" fill="var(--'+c+')" stroke="var(--ink)"/>'+svgTag(X(v)+(v>1050?-8:8),y+19,km(v)+' km',v>1050?'paper':'ink',v>1050?'end':'start')
  let s=bar(54,out,'Fuel burned before the fight reaches','neg')+bar(126,home,'Fuel left after the fight brings you home from','red')
  for(const [y,z] of [[50,84],[122,156],[176,190]])s+=svgSeg(X(berlin),y,X(berlin),z,'ink',4)
  s+=svgTag(X(berlin),172,'Berlin','ink','middle')
  s+=svgSeg(60,190,590,190,'muted',2)
  for(const v of [0,500,1000,1500,2000]){const x=X(v/1.609);s+=svgSeg(x,190,x,197,'muted',2)+svgTag(x,214,commas(v),'muted','middle')}
  s+=svgTag(590,240,'Distance from the base (km)','muted','end')
  $('#muEsc').innerHTML=s
  const mass=keep*2.72,shift=1.5*mass/(3850+mass+350)
  $('#muEscRead').textContent='Greatest distance from the base: about '+km(radius)+' km, or '+commas(radius)+' miles. '+(radius>=berlin?'Berlin is within reach. ':'Berlin is out of reach. ')+(out>=home?'The way home sets the limit, so larger drop tanks would not help. ':'The way out sets the limit, so more fuel for the outward flight would help. ')+(keep?'The rear tank holds '+round(mass,0)+' kg and moves the balance back by about '+round(100*shift,0)+' cm. ':'The rear tank is empty and does not disturb the balance. ')+(keep<=25?'The handbook accepts this load for combat maneuvers.':keep<=40?'This is above the 25 gallons that the handbook advises for combat.':'The handbook forbids aerobatics with this load, and in a tight turn the stick force may reverse.')
 }
 sliders('#muEscVars',[['Fuel left in the rear tank when the fight begins (gallons)',0,85,5,0]],v=>{keep=v;plan()})
 bank('#muTank',['No drop tanks','Two of 75 gallons','Two of 108 gallons'],i=>{tank=i;plan()},2)
})()
