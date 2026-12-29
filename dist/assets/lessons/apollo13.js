'use strict';
;(function(){
 const views=['Points to a gauge','Points to the ship','Fits both']
 askSeries('apSign',[
  ['Nine hours before the bang, the gauge for the quantity in oxygen tank 2 jumped to 100% and stayed there. The pressure and the fuel cells were normal.',0,'One number changed and nothing else did. That is how a broken gauge looks. It also teaches the controllers to distrust this tank’s readings, which matters later.'],
  ['55 hours and 55 minutes. The radio signal drops out for about two seconds. When it returns, many values have changed.',2,'A gap in the signal can scramble readings, and a violent event can cause a gap. This alone cannot decide.'],
  ['The crew reports a loud bang and a warning for low voltage on one of the two main power lines.',1,'People heard and felt something, and their ears share no wires with the gauges. The controllers received this report together with many confusing values, so its weight was easier to see later.'],
  ['The pressure and quantity of oxygen tank 2 read zero. Tank 2 is the one with the gauge that failed before.',2,'A real loss would look like this. So would a failure in the electronics of a tank that has already given false readings.'],
  ['Fuel cells 1 and 3 deliver no current. The crew reads the same on its own panel, and one power line is dead.',1,'Equipment on that line really has stopped. A false number on a screen cannot switch off a device.'],
  ['The ship keeps turning by itself, and the small thrusters fire again and again to stop it.',1,'Something is pushing the ship. A broken gauge cannot do that, but escaping gas can.'],
  ['About 14 minutes after the bang, Lovell looks out of the window and sees a gas streaming into space.',1,'This is a witness that needs no instrument at all. With the turning ship and the dead fuel cells, it settles the question.'],
  ['The pressure in oxygen tank 1, which seemed healthy, falls slowly and steadily.',1,'The rate agrees with the escaping gas. Now the most important question is no longer what broke. It is how long tank 1 will last.']
 ],views,'Decide what this signal tells you.')

 // Seconds after 55:53:20, when the fans were switched on, and pounds per square inch absolute.
 const tank=[[-20,891],[15,891],[21,953.8],[40,953.8],[85,1008.3],[92.5,995.7]]
 const pressure=t=>{const i=Math.max(1,tank.findIndex(q=>q[0]>=t)),[a,p]=tank[i-1],[b,q]=tank[i];return p+(q-p)*(t-a)/(b-a)}
 sliders('#apTankVars',[['Seconds after the fans were switched on',-20,92,1,-20]],t=>{
  const now=pressure(t),seen=tank.filter(q=>q[0]<t).concat([[t,now]])
  plotChart('#apTank',[['Tank 2',seen,'red']],[-20,100,850,1050],'Time after the fans were switched on (s)','Pressure (psia)',[[t,now,'','red']])
  const clock=20+t,stamp='55:'+(clock<0?'52:'+(60+clock):(53+Math.floor(clock/60))+':'+String(clock%60).padStart(2,'0'))
  $('#apTankRead').textContent=stamp+' after launch. The pressure is '+commas(now)+' psia. '+(t<0?'This is a normal value.':t<15?'The fans are running, and the pressure is still normal.':t<=21?'It rises quickly, by some 60 psia in six seconds.':t<=40?'It is about 7% above normal and seems to hold.':t<85?'It rises again. Heaters are off, so nothing on board should be warming the tank.':t<=86?'This is the highest value, where a relief valve opens.':t<92?'It falls again. The valve may be open, or the tank may be giving way.':'This is the last value before the signal breaks off. The next one will read zero.')
 })

 // Supplies of the lander from 63:20, fitted to the projections in the flight director’s report.
 const start=63.33,charge0=2014,water0=306,burn=82.9,early=25.6
 let landing=142.9,amps=26
 const landings=[['133 hours',133],['143 hours',142.9],['152 hours',152]]
 const need=a=>1.3+.108*a
 function left(t,supply,rate){return supply-(Math.min(t,burn)-start)*rate(early)-Math.max(0,t-burn)*rate(amps)}
 const charge=t=>left(t,charge0,a=>a),water=t=>left(t,water0,need)
 const end=f=>{for(let t=start;t<400;t+=.1)if(f(t)<=0)return t;return 400}
 function supplies(){
  const off=landing-1.4,pts=(f,all)=>Array.from({length:91},(_,i)=>start+i*(off-start)/90).map(t=>[t,100*f(t)/all]).filter(q=>q[1]>=0)
  const c=charge(off),w=water(off),tc=end(charge),tw=end(water)
  plotChart('#apUse',[['Charge',pts(charge,charge0),'red'],['Water',pts(water,water0),'neg']],[60,160,0,100],'Hours since launch','Left (%)',[[off,Math.max(0,100*Math.min(c,w)/(c/charge0<w/water0?charge0:water0)),'','ink']])
  $('#apUseRead').textContent='Aquarius is needed until about '+round(off,1)+' hours. '+(c>0&&w>0?'Both supplies last. About '+commas(c)+' ampere-hours and '+commas(w)+' pounds of water remain. '+(Math.min(tc,tw)-off<8?'The margin is less than eight hours, so one surprise could use it up.':'The first supply would end '+round(Math.min(tc,tw)-off,0)+' hours later.')+(landing<140?' This plan also uses nearly all the propellant, so little is left for corrections.':''):(c<=0&&w<=0?'Neither supply lasts.':c<=0?'The batteries do not last.':'The water does not last.')+' The '+(tc<tw?'charge':'water')+' ends after '+round(Math.min(tc,tw),0)+' hours.')
 }
 sliders('#apUseVars',[['Current after the long burn (A)',10,30,1,26]],a=>{amps=a;supplies()})
 bank('#apLand',landings.map(l=>'Land after '+l[0]),i=>{landing=landings[i][1];supplies()},1)
})()
