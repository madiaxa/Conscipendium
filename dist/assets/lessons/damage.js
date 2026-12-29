'use strict';
;(function(){
 const line=(x,y,u,v,c='muted',w=2,dash='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="var(--'+c+')" stroke-width="'+w+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'
 const label=(x,y,s,c='ink',a='start')=>'<text x="'+x+'" y="'+y+'" font-size="16" text-anchor="'+a+'" fill="var(--'+c+')">'+s+'</text>'
 const path=(d,c='ink',w=3,fill='none')=>'<path d="'+d+'" fill="'+fill+'" stroke="var(--'+c+')" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>'
 const g0=9.81

 // Steady sideways shaking of a single swaying mode with 5% damping by default.
 function sway(floors,groundPeriod,accel,damping){
  const T=.1*floors,r=T/groundPeriod,boost=1/Math.hypot(1-r*r,2*damping*r)
  const move=accel*g0*(T/(2*Math.PI))**2*boost
  return {T,boost,move,drift:move/(3.2*floors)}
 }
 sliders('#dmShakeVars',[['Ground sways once every (s)',.2,3,.1,1],['Peak ground acceleration (% of g)',2,40,1,8],['Damping (%)',2,20,1,5]],(Tg,a,z)=>{
  const set=[2,5,10,15,25].map(n=>({n,...sway(n,Tg,a/100,z/100)}))
  let g=line(20,235,600,235,'muted',3)
  set.forEach((b,i)=>{
   const x=40+i*118,H=b.n*7.6,lean=Math.min(46,b.drift*100*7),c=b.drift>.02?'red':b.drift>.01?'pos':'neg'
   g+='<path d="M'+x+' 235Q'+x+' '+(235-H*.5)+' '+(x+lean)+' '+(235-H)+'H'+(x+44+lean)+'Q'+(x+44)+' '+(235-H*.5)+' '+(x+44)+' 235Z" fill="var(--soft)" stroke="var(--'+c+')" stroke-width="3"/>'
   g+=label(x+22,258,b.n+' floors','muted','middle')+label(x+22+lean,225-H,round(100*b.drift,2)+'%',b.drift>.01?'red':'ink','middle')
  })
  $('#dmShake').innerHTML=g
  const worst=set.reduce((p,q)=>q.drift>p.drift?q:p)
  $('#dmShakeRead').textContent='Average story drift is written above each building. The worst is the '+worst.n+'-floor building, with a natural period of '+round(worst.T,1)+' s and a drift of '+round(100*worst.drift,2)+'%. The ground’s sideways force on it is multiplied by '+round(worst.boost,1)+'. '+(worst.drift>.02?'Drift above 2% usually means damage to the frame.':worst.drift>.01?'Between 1% and 2%, expect broken partitions and possibly a damaged frame.':'Below 1%, damage is likely to be light in the frame, though finishes may crack.')
 })

 // Elastic then perfectly plastic. The force is scaled to its yield value.
 sliders('#dmPushVars',[['Greatest drift reached (%)',0,4,.1,2],['Drift at which it yields (%)',.2,1,.05,.5]],(peak,y)=>{
  const X=d=>60+d*130,Y=f=>235-f*160,force=Math.min(1,peak/y),left=Math.max(0,peak-y)
  let g=line(60,235,600,235,'muted',1.5)+line(60,235,60,50,'muted',1.5)
  for(const d of [0,1,2,3,4])g+=label(X(d),257,d,'muted','middle')
  if(left)g+='<path d="M'+X(0)+' '+Y(0)+'L'+X(y)+' '+Y(1)+'H'+X(peak)+'L'+X(left)+' '+Y(0)+'Z" fill="var(--tint)"/>'
  g+=path('M'+X(0)+' '+Y(0)+'L'+X(Math.min(y,peak))+' '+Y(force)+'H'+X(peak),'red',4)+path('M'+X(peak)+' '+Y(force)+'L'+X(left)+' '+Y(0),'neg',3)
  g+='<circle cx="'+X(left)+'" cy="'+Y(0)+'" r="6" fill="var(--neg)"/>'+label(60,36,'Force')+label(600,284,'Drift (%)','muted','end')
  $('#dmPush').innerHTML=g
  $('#dmPushRead').textContent=left<1e-9?'The story stayed elastic. It springs back to 0% drift.':'The story yielded and was pushed '+round(peak/y,1)+' times as far as its yield drift. On release it springs back by '+round(y,2)+'% and keeps '+round(left,2)+'%. In a story 3.2 m high that is a lean of '+round(left/100*3200,0)+' mm.'
 })

 const brick=(x,y,w,h)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="var(--soft)" stroke="var(--ink)" stroke-width="3"/>'
 const pane=(x,y,w,h)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="var(--paper)" stroke="var(--muted)" stroke-width="2"/>'
 const causes=['Sideways shaking in both directions','Bending under weight','One corner of the ground sank','A ground floor too flexible','A tank wall squeezed as the tank rocked']
 const marks=[
  ['The wall between two windows.',brick(80,40,460,220)+pane(110,80,130,130)+pane(380,80,130,130)+path('M252 86L290 128 318 160 368 206M368 86L330 126 300 162 252 206','red',4),0,'Crossing diagonals show that the pull changed direction. The narrow strip between the windows is the weakest part of the wall’s sideways path.'],
  ['The underside of a concrete beam.',path('M90 250V110H530V250','ink',3)+brick(90,90,440,60)+[250,284,318,352].map((x,i)=>path('M'+x+' 149l'+(i%2?3:-3)+' -14l3 -'+(i===1||i===2?16:8),'red',3)).join('')+[180,310,440].map(x=>path('M'+x+' 40V80M'+(x-8)+' 70L'+x+' 80L'+(x+8)+' 70','muted',2.5)).join(''),1,'The cracks start at the bottom edge near the middle, where the beam is stretched. Whether they matter depends on their width and on what the beam still carries.'],
  ['The corner of a brick house.',brick(120,50,380,190)+pane(180,90,60,70)+pane(310,90,60,70)+path('M500 90h-22v20h-24v22h-26v22h-24v22h-24v22h-22v42','red',4)+path('M60 240H440Q480 242 520 262H580','muted',3),2,'The crack follows the mortar like a staircase and opens toward the sinking corner. It points to the soil or a leaking drain, and it may be years old.'],
  ['An apartment block above a row of garages.',path('M150 260L190 196H430L390 260','ink',5)+path('M270 260L310 196','ink',5)+brick(190,46,240,150)+[0,1,2,3].map(i=>pane(208+i*55,66,34,40)+pane(208+i*55,130,34,40)).join('')+line(100,260,520,260,'muted',3),3,'The upper floors moved as one block and are almost unmarked. All the drift gathered in the open ground floor. This is a soft story, and its weight now acts off center.'],
  ['A steel water tank.',path('M200 60H420V206Q420 218 438 226Q446 240 420 248H200Q174 240 182 226Q200 218 200 206Z','ink',3,'var(--soft)')+path('M182 226Q174 240 200 248M438 226Q446 240 420 248','red',5)+line(120,250,500,250,'muted',3),4,'This is elephant’s foot. As the tank rocked, its lower edge was squeezed while the water pressed outward. The wall buckled where both were greatest.']
 ]
 let mark=0
 function showMark(){
  const [ask,art]=marks[mark]
  $('#dmCrack').innerHTML=art;$('#dmCrackAsk').textContent='Drawing '+(mark+1)+' of '+marks.length+'. '+ask
  $('#dmCrackRead').textContent='Choose the most likely cause.'
  bank('#dmCrackPick',causes,i=>{$('#dmCrackRead').textContent=i===marks[mark][2]?'Yes. '+marks[mark][3]:'Look again. Ask which way the material was pulled, and what lies beside or below the mark.'},-1)
 }
 $('#dmCrackNext').onclick=()=>{mark=(mark+1)%marks.length;showMark()}
 showMark()

 let tie=0,open=0,mph=100
 const ties=[['Angled nails · 0.9 kN',900],['Metal clip · 2.5 kN',2500],['Wrapped strap · 4.5 kN',4500]]
 function roof(){
  const need=(v,o)=>((o?1.6:1)*.613*v*v-600)*2.4,v=mph*.44704,lift=need(v,open),hold=ties[tie][1]
  const fail=Math.sqrt((hold/2.4+600)/(.613*(open?1.6:1)))/.44704
  $('#dmRoofRead').textContent='Wind pressure '+round(.613*v*v,0)+' pascals. '+(lift<=0?'The roof’s weight is enough to hold it down.':'Each connection must hold '+round(lift/1000,2)+' kN and can hold '+round(hold/1000,1)+' kN. '+(lift>hold?'It pulls out and the roof begins to lift.':'It holds.'))+' This connection gives way near '+round(fail,0)+' mph.'
 }
 bank('#dmRoofTie',ties.map(t=>t[0]),i=>{tie=i;roof()})
 bank('#dmRoofOpen',['House closed','Window broken on the windward side'],i=>{open=i;roof()})
 sliders('#dmRoofVars',[['Wind speed (mph)',40,200,1,100]],v=>{mph=v;roof()})

 // Expected, lower and upper speeds for one- and two-family houses (indicator FR12), in mph.
 const house=[['Damage is barely visible',65,53,80],['Less than a fifth of the roof covering is gone',79,63,97],['Doors and windows are broken',96,79,114],['Roof deck lifted, chimney or garage door failed',97,81,116],['The whole house has shifted off its foundation',121,103,141],['Large sections of roof are gone, most walls stand',122,104,142],['Exterior walls have collapsed',132,113,153],['Most walls are down, except small inner rooms',152,127,178],['All walls are down',170,142,198],['The house is gone and the slab is swept clean',200,165,220]]
 const rate=v=>v<65?'below the scale':v<86?'EF0':v<111?'EF1':v<136?'EF2':v<166?'EF3':v<=200?'EF4':'EF5'
 let quality=1
 function survey(){
  const [,mid,low,high]=house[+$('#dmHouse').value||0],v=[low,mid,high][quality]
  $('#dmHouseRead').textContent='Estimated wind '+v+' mph, '+rate(v)+'. The published bounds for this step run from '+low+' to '+high+' mph, '+rate(low)+' to '+rate(high)+'. '+['A weak house failed early, so the wind may have been near the lower bound.','With ordinary construction, start from the expected value.','A house that was stronger than usual needed more wind, up to the upper bound.'][quality]
 }
 $('#dmHouse').innerHTML=house.map((h,i)=>'<option value="'+i+'"'+(i===5?' selected':'')+'>'+(i+1)+' · '+h[0]+'</option>').join('')
 $('#dmHouse').value='5'
 $('#dmHouse').onchange=survey
 bank('#dmHouseQuality',['Poorly connected or neglected','Ordinary construction','Unusually strong'],i=>{quality=i;survey()},1)

 const tags=['INSPECTED','RESTRICTED USE','UNSAFE']
 const calls=[
  ['A timber house. Books are on the floor and some plaster has hairline cracks. It is upright on its foundation. The chimney is intact. There is no smell of gas.',0,'No sign of danger was found outside or inside. The plaster needs paint. The placard still tells the owner to report anything new.'],
  ['A bakery with sound walls. Its brick chimney has cracked through at the roof line and leans over the side yard. The front door is on the opposite side.',1,'The danger is real but local. Close off the side yard and the rooms the chimney could hit, say so on the placard, and allow use of the rest if the evaluator is satisfied.'],
  ['A three-story block. The ground floor leans by about 6 cm and the upper floors look perfect.',2,'A lean of 6 cm in a story about 3 m high is 2%. The ground floor carries everything above and could collapse in an aftershock. Clean upper floors are typical of a soft story.'],
  ['A sound new office. The empty brick building beside it has lost part of its wall, which overlooks the office entrance.',2,'The office itself is fine, and its neighbor could fall on it. Until that hazard is removed, the exposed part must be kept clear. If another safe entrance and a clear zone can be arranged, restricted use may be possible.'],
  ['A warehouse. The walls look sound, but the inspector could not reach the roof joints and several ceiling lights hang by their wires.',1,'Falling objects are a known hazard, and the roof has not been judged. Restrict entry, state what was not seen and ask for a detailed evaluation.']
 ]
 let call=0
 function showCall(){
  $('#dmTagAsk').textContent='Building '+(call+1)+' of '+calls.length+'. '+calls[call][0];$('#dmTagRead').textContent='Choose one.'
  bank('#dmTagPick',tags,i=>{const [,right,why]=calls[call];$('#dmTagRead').textContent=(i===right?'A sound choice. ':i<right?'That accepts too much risk. ':'More cautious than needed, although caution is reasonable when in doubt. ')+why},-1)
 }
 $('#dmTagNext').onclick=()=>{call=(call+1)%calls.length;showCall()}
 showCall()

 sliders('#dmPipeVars',[['Pipe diameter (mm)',20,200,5,60],['Free length (m)',1,10,.1,3],['Relative movement (mm)',0,150,5,50]],(D,L,d)=>{
  const s=3*200000*(D/1000)*(d/1000)/L**2
  $('#dmPipeRead').textContent='Stress '+(s<240?round(s,0)+' MPa. Below 240 MPa, so the pipe springs back.':'would be '+round(s,0)+' MPa if the steel stayed elastic. It is above 240 MPa, so the pipe yields, and joints or threads may leak or crack.')+' To stay below yield with this movement, the free length should be at least '+round(Math.sqrt(3*200000*D*d/1e6/240),1)+' m.'
 })

 let inside=false,probe=30
 const crackAt=[96,134],crackDepth=12
 function echo(){
  const X=mm=>40+mm*2.7,hit=probe>=crackAt[0]&&probe<=crackAt[1],T=us=>60+us*42,back=2*30/5.9,early=2*crackDepth/5.9
  let g='<rect x="40" y="52" width="540" height="90" fill="var(--soft)" stroke="var(--ink)" stroke-width="3"/><rect x="'+(X(probe)-16)+'" y="26" width="32" height="26" rx="4" fill="var(--neg)"/>'
  if(inside)g+=path('M'+X(crackAt[0])+' '+(52+crackDepth*3)+'l26 -3l24 5l28 -4l24 2','red',4)
  g+=line(60,290,600,290,'muted',1.5)
  const pulse=(us,h,c)=>path('M'+(T(us)-7).toFixed(1)+' 290L'+T(us).toFixed(1)+' '+(290-h)+'L'+(T(us)+7).toFixed(1)+' 290',c,3)
  g+=pulse(0.17,110,'muted')+(hit?pulse(early,80,'red')+pulse(back,14,'neg'):pulse(back,85,'neg'))
  for(const us of [0,2,4,6,8,10,12])g+=label(T(us),312,us,'muted','middle')
  g+=label(600,338,'Time (microseconds)','muted','end')+label(60,168,'Echo strength')
  $('#dmEcho').innerHTML=g
  $('#dmEchoRead').textContent='Probe at '+probe+' mm. '+(hit?'An early echo returns after '+round(early,1)+' µs. Half of 5.9 × '+round(early,1)+' is '+round(5.9*early/2,0)+' mm. Something lies above the far side, and little sound gets past it.':'One echo returns after '+round(back,1)+' µs, from a depth of 30 mm. That is the far side of the plate. The metal here is sound.')
 }
 sliders('#dmEchoVars',[['Probe position (mm)',0,200,2,30]],x=>{probe=x;echo()})
 $('#dmEchoShow').onclick=()=>{inside=!inside;$('#dmEchoShow').textContent=inside?'Hide the inside':'Show the inside';echo()}

 practice('#dmPractice',[
  ['A 20,000 kg water tank is shaken sideways at 0.25 g. With g = 9.8 m/s², what force must its anchors supply?','newtons',49000,300,'Force is mass times acceleration.','20,000 × 0.25 × 9.8 = 49,000 N.'],
  ['One floor moves 24 mm sideways relative to the floor 3 m below. What is the drift?','percent',.8,.01,'Divide by the height in the same unit.','24 / 3,000 = 0.008, or 0.8%.'],
  ['The wind speed rises from 40 to 60 m/s. By what factor does the pressure grow?','times',2.25,.01,'The speed is squared.','1.5² = 2.25.'],
  ['An echo in steel returns after 6.0 µs. Sound covers 5.9 mm per µs. How deep is the reflector?','millimeters',17.7,.1,'The sound goes there and back.','5.9 × 6.0 / 2 = 17.7.'],
  ['A bridge’s natural frequency falls from 3.0 to 2.7 Hz with no change in mass. What percentage of its stiffness remains?','percent',81,.2,'Stiffness follows the square of frequency.','0.9² = 0.81.'],
  ['A pipe crossing a gap is given twice the free length. By what factor is its bending stress divided?','times',4,.01,'Look at the power of L.','The stress has L² below the line, so it falls to a quarter.']
 ])
})();
