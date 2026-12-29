'use strict';
;(function(){
 // Size of a rectangular rupture.
 const moment=(L,W,D,mu)=>mu*1e9*L*1e3*W*1e3*D,mw=m=>(Math.log10(m)-9.1)*2/3
 const power=m=>{const e=Math.floor(Math.log10(m));return round(m/10**e,2)+' × 10'+String(e).replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}
 sliders('#kamSizeVars',[['Length (km)',50,1100,10,520],['Width down the fault (km)',20,200,5,140],['Average slip (m)',.5,20,.1,7.8],['Rigidity (GPa)',20,70,1,40]],(L,W,D,mu)=>{
  const m=moment(L,W,D,mu),M=mw(m),times=m/10**(1.5*8+9.1)
  $('#kamSizeRead').textContent='Area '+commas(L*W)+' km². Moment '+power(m)+' N m. Magnitude '+round(M,2)+'. This is '+(times>=1?round(times,times<10?1:0)+' times the moment of a magnitude 8.0.':round(100*times,0)+'% of the moment of a magnitude 8.0.')
 })

 // Vertical motion above a slipping sheet, two-dimensional elastic half-space. Positions in km from the trench.
 const dip=15*Math.PI/180,W=120,L=500,M0=10**(1.5*8.8+9.1),coast=150
 const edge=(x,top)=>{const z=(x-top/Math.tan(dip))/top;return (Math.sin(dip)*Math.atan(z)+(Math.cos(dip)+z*Math.sin(dip))/(1+z*z))/Math.PI}
 const lift=(x,top,slip)=>slip*(edge(x,top)-edge(x,top+W*Math.sin(dip)))
 const water=x=>x<=0?6:Math.max(0,6*(1-x/coast))
 // A layer of water of depth h smooths any hump narrower than itself. Its weights are sech(πs/2h)/2h.
 const surface=(x,h,slip)=>{
  let sum=0,all=0
  for(let s=-4*h;s<=4*h;s+=h/4){const w=1/Math.cosh(Math.PI*s/(2*h));sum+=w*lift(x+s,top,slip);all+=w}
  return sum/all
 }
 let top=1,mu=20
 function floor(){
  const slip=M0/(mu*1e9*L*1e3*W*1e3),pts=[]
  let peak=[0,0],sea=[0,0]
  for(let x=-50;x<=250;x+=1){
   const u=lift(x,top,slip),h=water(x),far=h?surface(x,h,slip)*(h/5.5)**.25:0
   pts.push([x,u])
   if(u>peak[1])peak=[x,u]
   if(far>sea[1])sea=[x,far]
  }
  plotChart('#kamFloor',[['Sea floor',pts,'red'],['Coast',[[coast,-6],[coast,10]],'neg']],[-50,250,-6,10],'Distance from the trench (km)','Rise of the ground (m)',[[peak[0],peak[1],'Highest','red']])
  const h=water(peak[0])
  $('#kamFloorRead').textContent='Magnitude 8.8 in every case. The fault slips '+round(slip,1)+' m. The ground rises most '+round(peak[0],0)+' km from the trench, by '+round(peak[1],1)+' m, '+(h>0?'under '+round(h,1)+' km of water':'on land')+'. The water above rises less where the hump is narrow. In the deep ocean the wave would be about '+round(sea[1],1)+' m high, before it spreads out.'
 }
 function controls(){
  sliders('#kamFloorVars',[['Depth of the upper edge of the slip (km)',1,30,1,top],['Rigidity of the rock (GPa)',15,75,1,mu]],(a,b)=>{top=a;mu=b;floor()})
 }
 bank('#kamFloorPick',['At the trench, soft rock','25 km down, stiff rock'],i=>{[top,mu]=i?[25,60]:[1,20];controls()})

 askSeries('kamDesk',[
  ['It is 13:33 in Hawaii, eight minutes after the earthquake. The magnitude is 8.0, and it may rise. No sensor at sea has seen the wave yet. The first wave could arrive in more than five hours.',0,'This is what the center did. A great earthquake under the sea can make a dangerous tsunami, so people should get ready. There are still hours to learn more before anyone has to move. A warning now would also be defensible, but it would empty the coast on the weakest evidence of the day.'],
  ['It is 14:43. The magnitude is now 8.7, more than ten times the moment of the first estimate. The first wave is expected shortly after 19:00. Clearing the shore of every island takes hours.',2,'A warning was issued. Waves of more than 1 m were now a real possibility, and the time needed to clear the shore sets the latest moment to decide. Better numbers would arrive too late to be used.'],
  ['It is 18:20. Midway reports a wave of 6 feet from trough to crest, which is about 0.9 m above the normal level. Some callers say that this is small and ask to go home.',2,'Keep the warning. Midway is a small atoll in deep water, and the bays of Hawaii can make the same wave higher. At Kahului it later reached 1.7 m above normal.'],
  ['It is 22:30. Gauges on all islands have recorded several waves. The highest reached 1.7 m above normal at Kahului, and the waves are getting smaller. Currents in the harbors are still strong.',1,'The center went down to an advisory. Flooding of the land was no longer expected, but the water was still dangerous. Ending every alert at once would have sent people back into the currents.']
 ],['Watch','Advisory','Warning'],'Choose the message that fits what is known at this moment.')
})();
