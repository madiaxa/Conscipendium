'use strict';
;(function(){
 const rad=Math.PI/180,log=Math.log10,size=v=>v>=10?commas(v):v>=1?round(v,1):String(+v.toFixed(Math.max(2,1-Math.floor(log(v)))))
 const area=v=>size(v)+' m²'
 const seconds=s=>s<120?round(s,0)+' s':round(s/60,1)+' minutes'

 // The invented radar sees an echo of 1 m² at 200 km. Range follows the fourth root of the echo.
 const reach=echo=>200*echo**.25
 sliders('#slRangeVars',[['Echo size, as a power of ten of 1 m²',-4,3,.1,1]],p=>{
  const echo=10**p,R=reach(echo),X=x=>40+x*.6,y=190,gap=300-2*R
  let g=svgTag(12,22,'Three radars, 300 km apart, seen from above','muted')+'<clipPath id="slRangeClip"><rect x="0" y="34" width="620" height="306"/></clipPath><g clip-path="url(#slRangeClip)">'
  for(const x of [150,450,750])g+='<circle cx="'+X(x)+'" cy="'+y+'" r="'+(R*.6).toFixed(1)+'" fill="var(--tint)" fill-opacity=".7" stroke="var(--red)" stroke-width="2"/>'
  g+='</g>'
  for(const x of [150,450,750])g+='<circle cx="'+X(x)+'" cy="'+y+'" r="6" fill="var(--ink)"/>'
  if(gap>0)g+=svgArrow(X(300),330,X(300),50,'neg',4)+svgTag(X(300)+10,66,round(gap,0)+' km open','neg')
  $('#slRange').innerHTML=g
  $('#slRangeRead').textContent='An echo of '+area(echo)+' is seen from '+round(R,0)+' km. '+(gap>0?'Between two radars a gap of '+round(gap,0)+' km has opened. ':'The circles overlap, so there is no way through. ')+'Each radar watches '+round(100*(R/reach(10))**2,(R/reach(10))**2<.1?1:0)+'% of the area it covers for an echo of 10 m². At 900 km per hour the aircraft is over the radar '+round(R/900*60,1)+' minutes after it is first seen.'
 })

 // Rays that bounce off mirrors. The radar is far away, so its rays arrive parallel.
 function trace(x,y,a,b,walls,limit=6){
  const pts=[[x,y]];let hits=0,last=-1
  for(;hits<limit;hits++){
   let best=1e9,k=-1
   walls.forEach(([p,q,u,v],i)=>{
    if(i===last)return
    const ex=u-p,ey=v-q,d=a*ey-b*ex
    if(Math.abs(d)<1e-9)return
    const t=((p-x)*ey-(q-y)*ex)/d,s=((p-x)*b-(q-y)*a)/d
    if(t>1e-6&&s>=-1e-9&&s<=1+1e-9&&t<best){best=t;k=i}
   })
   if(k<0)break
   const [p,q,u,v]=walls[k],l=Math.hypot(u-p,v-q),nx=-(v-q)/l,ny=(u-p)/l,dot=a*nx+b*ny
   x+=a*best;y+=b*best;a-=2*dot*nx;b-=2*dot*ny;pts.push([x,y]);last=k
  }
  return {pts,hits,a,b,last}
 }
 const edges=p=>p.map((q,i)=>[...q,...p[(i+1)%p.length]])
 const drawRay=(r,c)=>{const e=r.pts.at(-1),end=[e[0]+r.a*700,e[1]+r.b*700];return '<path d="M'+r.pts.concat([end]).map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'" fill="none" stroke="var(--'+c+')" stroke-width="1.8"/>'}
 const outline=p=>'<path d="M'+p.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L')+'Z" fill="var(--soft)" stroke="var(--ink)" stroke-width="3.5" stroke-linejoin="round"/>'
 const forms=[
  ['Box',[[-70,-55],[70,-55],[70,55],[-70,55]],'A flat face works like a mirror.'],
  ['Barrel',Array.from({length:180},(_,i)=>[62*Math.cos(i*2*rad),62*Math.sin(i*2*rad)]),'Some part of a round body always faces the radar, however you turn it.'],
  ['Inside corner',[[-60,-70],[10,0],[-60,70],[70,70],[70,-70]],'Two faces at a right angle send a ray back the way it came, even when you turn them.'],
  ['Wedge with sharp edges',[[-120,0],[80,-52],[56,0],[80,52]],'']]
 let form=0,turn=0
 function drawForm(){
  const [name,shape,text]=forms[form],c=Math.cos(turn*rad),s=Math.sin(turn*rad),p=shape.map(([x,y])=>[380+x*c-y*s,170+x*s+y*c]),walls=edges(p)
  let g='',hit=0,back=0
  for(let i=0;i<=600;i++){const r=trace(-400,20+i/2,1,0,walls);if(r.hits){hit++;if(-r.a>Math.cos(5*rad))back++}}
  for(let i=0;i<19;i++){const r=trace(0,37.3+14.8*i,1,0,walls);g+=drawRay(r,r.hits?-r.a>Math.cos(5*rad)?'red':'neg':'line')}
  $('#slRay').innerHTML=g+outline(p)+svgTag(10,22,'Radar, far to the left','ink')
  const share=100*back/hit
  $('#slRayRead').textContent=name+', turned '+turn+'°. '+(share<.5?'No ray that strikes it goes':round(share,0)+'% of the rays that strike it go')+' back toward the radar. '+(text||(share<.5?'Every face leans away from the radar, so the echo goes somewhere else.':'One long face now meets the rays squarely. Every shape has directions like this one.'))
 }
 bank('#slRayPick',forms.map(f=>f[0]),i=>{form=i;drawForm()})
 sliders('#slRayVars',[['Turn the shape (°)',0,90,1,0]],v=>{turn=v;drawForm()})

 // Echo of a square metal plate, 3 m on a side, in the approximation of physical optics. The peaks of the ripples are joined.
 const plate=(tilt,wave,corner)=>{
  const k=2*Math.PI/wave,s=Math.sin(tilt*rad),fall=u=>u<1?1:1/u,u=k*3*s
  return 4*Math.PI*81/wave**2*Math.cos(tilt*rad)**2*(corner?fall(u/Math.SQRT2)**4:fall(u)**2)
 }
 const waves=[['Missile guidance, 3 cm',.03],['Air traffic control, 10 cm',.1],['Long-range search, 25 cm',.25],['Old early warning, 2 m',2]]
 let wave=0,corner=0,tilt=0
 function drawPlate(){
  const w=waves[wave][1],line=c=>Array.from({length:181},(_,i)=>[i/3,log(plate(i/3,w,c))]),now=plate(tilt,w,corner)
  plotChart('#slLobe',[['Edge toward radar',line(0),corner?'muted':'red'],['Corner toward radar',line(1),corner?'red':'muted']],[0,60,-5,7],'Tilt of the plate (°)','Echo in m², as a power of ten',[[tilt,log(now),'','ink']])
  $('#slLobeRead').textContent='Wavelength '+(w<1?round(w*100,0)+' cm':round(w,0)+' m')+', tilt '+tilt+'°, '+(corner?'corner':'edge')+' toward the radar. The echo is '+area(now)+'. '+(tilt===0?'Face on, the plate counts for far more than its 9 m², because it sends the whole echo one way.':'Face on it was '+area(plate(0,w,0))+', which is '+commas(plate(0,w,0)/now)+' times as much.')
 }
 bank('#slLobePick',waves.map(w=>w[0]),i=>{wave=i;drawPlate()})
 bank('#slLobeEdge',['Edge toward the radar','Corner toward the radar'],i=>{corner=i;drawPlate()})
 sliders('#slLobeVars',[['Tilt of the plate (°)',0,60,1,0]],v=>{tilt=v;drawPlate()})

 // A resistive sheet in front of metal with an air gap (Salisbury screen).
 const bounce=(GHz,mm,ohm)=>{const g=376.7/ohm,b=-1/Math.tan(2*Math.PI*mm*GHz/299.792);return Math.min(1,((1-g)**2+b*b)/((1+g)**2+b*b))}
 sliders('#slSkinVars',[['Gap between sheet and metal (mm)',3,30,.5,7.5],['Resistance of the sheet (ohms)',50,1500,1,377]],(mm,ohm)=>{
  const dB=f=>Math.max(-40,10*log(bounce(f,mm,ohm)+1e-9)),best=299.792/4/mm,low=bounce(best,mm,ohm)
  plotChart('#slSkin',[['Echo that is left',Array.from({length:381},(_,i)=>[1+i*.05,dB(1+i*.05)]),'red'],['One tenth',[[1,-10],[20,-10]],'neg']],[1,20,-40,0],'Frequency (GHz)','Echo left (dB)')
  const lo=[],step=.01;for(let f=step;f<2*best;f+=step)if(bounce(f,mm,ohm)<=.1)lo.push(f)
  $('#slSkinRead').textContent='The coat works best at '+round(best,1)+' GHz, a wavelength of '+round(4*mm/10,1)+' cm. There '+(low<.0005?'almost nothing':round(100*low,1)+'% of the echo')+' is left. '+(lo.length?'It removes at least nine tenths of the echo from '+round(lo[0],1)+' to '+round(lo.at(-1),1)+' GHz.':'It never removes nine tenths of the echo, because the sheet does not match the wave.')
 })

 // Skin temperature at 24 km. Heating by the air balances the glow of the skin. One average heat transfer number.
 const air=221,glow=5.67e-8
 function skin(M,e){
  const hot=air*(1+.178*M*M),h=60*(M/3.2)**.8;let a=150,b=hot
  for(let i=0;i<50;i++){const T=(a+b)/2;if(h*(hot-T)>e*glow*(T**4-air**4*.2))a=T;else b=T}
  return a-273.15
 }
 let mach=3.2,paint=0
 function drawHeat(){
  const e=[.93,.38][paint],T=skin(mach,e),K=T+273.15,grow=32.7*9e-6*(T-15)*100,at=e=>Array.from({length:59},(_,i)=>[.6+i*.05,skin(.6+i*.05,e)])
  plotChart('#slHeat',[['Black paint',at(.93),'ink'],['Bare metal',at(.38),'neg']],[.5,3.5,-100,400],'Mach number','Skin (°C)',[[mach,T,round(T,0)+' °C','red']])
  $('#slHeatRead').textContent='At Mach '+round(mach,1)+' the average skin settles near '+round(T,0)+' °C. The airplane is '+(grow>=0?round(grow,1)+' cm longer':round(-grow,1)+' cm shorter')+' than in its hangar. Each square meter gives off '+commas(e*glow*K**4)+' watts of heat rays, strongest at a wavelength of '+round(2898/K,1)+' micrometers.'+(T>150?' Ordinary aluminum would have lost much of its strength.':'')
 }
 bank('#slHeatPick',['Black paint','Bare titanium'],i=>{paint=i;drawHeat()})
 sliders('#slHeatVars',[['Mach number',.6,3.5,.1,3.2]],v=>{mach=v;drawHeat()})

 // Warning time: detection range over speed, less the time the defenders need
 const flyers=[['Jet at airliner speed',250,40],['Blackbird',950,10],['Blackbird with an echo of 0.1 m²',950,.1],['Slow and stealthy',250,.003]]
 let flyer=0,need=300
 function drawRace(){
  const [name,v,echo]=flyers[flyer],R=reach(echo),t=R*1000/v,left=R-v*need/1000,X=k=>580-Math.min(540,k)
  let g=svgTag(12,24,'Distance to the missile site','muted')+svgSeg(40,170,580,170,'line',3)
  for(let k=0;k<=500;k+=100)g+=svgSeg(X(k),162,X(k),178,'muted',2)+svgTag(X(k),204,k+(k===500?' km':''),'muted','middle')
  g+=svgSeg(X(R),70,X(R),170,'neg',3)+svgTag(X(R),60,'First seen','neg',R>470?'start':'middle')
  g+=svgArrow(X(R),130,Math.min(612,X(left)),130,left>0?'neg':'red',5)
  g+='<circle cx="580" cy="170" r="9" fill="var(--ink)"/>'+svgTag(608,240,'Site','ink','end')+svgTag(40,290,'The arrow is the way flown while the defenders get ready.','muted')
  $('#slRace').innerHTML=g
  $('#slRaceRead').textContent=name+': '+commas(v)+' m per second, echo '+area(echo)+'. The radar first sees it '+round(R,0)+' km away, '+seconds(t)+' before it is overhead. '+(left>0?'The defenders are ready while it is still '+round(left,0)+' km away.':'The defenders are ready '+seconds(need-t)+' too late. It has already passed.')
 }
 bank('#slRacePick',flyers.map(f=>f[0]),i=>{flyer=i;drawRace()})
 sliders('#slRaceVars',[['Time the defenders need (s)',30,480,10,300]],v=>{need=v;drawRace()})

 // Side of a ship and the sea, both as mirrors
 sliders('#slShipVars',[['Lean of the ship’s side (° inward)',-15,15,1,0],['Radar above the horizon (°)',2,30,1,10]],(lean,up)=>{
  const sea=262,h=150,x0=330,off=h*Math.tan(lean*rad),hull=[[x0,sea],[x0+off,sea-h],[x0+230-off,sea-h],[x0+230,sea]],walls=[[-5000,sea,x0,sea],[x0,sea,x0+off,sea-h],[x0+off,sea-h,x0+230-off,sea-h]]
  const a=Math.cos(up*rad),b=Math.sin(up*rad),shot=y=>trace(x0-1500*a,y-1500*b,a,b,walls),good=r=>-(r.a*a+r.b*b)>Math.cos(3*rad)
  // y is the height at which the ray would cross the foot of the side
  let hit=0,back=0,g=''
  const touches=r=>r.pts.slice(1).some(p=>p[0]>=x0-60&&p[1]<sea-.01)
  for(let i=0;i<=800;i++){const r=shot(sea-h-20+i*(2*h+40)/800);if(r.hits&&touches(r)){hit++;if(good(r))back++}}
  for(let i=0;i<17;i++){const r=shot(sea-h+6+i*2*h/17);g+=drawRay(r,r.hits&&touches(r)?good(r)?'red':'neg':'line')}
  $('#slShip').innerHTML=g+outline(hull)+svgSeg(0,sea,620,sea,'ink',3)+'<path d="M0 '+(sea+2)+'H620V340H0Z" fill="var(--soft)"/>'+svgTag(12,sea+30,'Sea','muted')+svgTag(445,sea-60,'Ship','ink','middle')+svgTag(10,22,'Radar, high on the left','ink')
  const share=hit?100*back/hit:0
  $('#slShipRead').textContent=(lean?'The side leans '+Math.abs(lean)+'° '+(lean>0?'inward':'outward'):'The side stands upright')+', and the radar looks down at '+up+'°. '+(share<.5?'No ray returns':round(share,0)+'% of the rays that strike the ship return')+' to the radar. '+(Math.abs(lean)<2?'The side and the sea form an inside corner.':share>0?'The side now faces this radar squarely, like a mirror.':'The rays leave in other directions.')
 })

 // Listening for a submarine: level falls by 20 dB for each factor of ten in distance
 sliders('#slSoundVars',[['Noise of the submarine, at 1 m (dB)',90,140,1,130],['Noise of the sea (dB)',50,80,1,65]],(source,noise)=>{
  const floor=noise-20,r=10**((source-floor)/20)
  plotChart('#slSound',[['Submarine',[[0,source],[5,source-100]],'red'],['Faintest sound heard',[[0,floor],[5,floor]],'neg']],[0,5,20,140],'Distance, as a power of ten of 1 m','Level (dB)',log(r)<=5?[[log(r),floor,r>=1000?round(r/1000,1)+' km':round(r,0)+' m','ink']]:[])
  $('#slSoundRead').textContent='The listeners can pick out '+floor+' dB. They hear this submarine from '+(r>50000?'more than 50 km, where this simple rule no longer holds.':r>=1000?round(r/1000,1)+' km.':round(r,0)+' m.')+' Making it 6 dB quieter would halve the distance.'
 })

 // Lamps on an airplane against the sky, fitted to the result of 1945
 sliders('#slLampVars',[['Brightness of the lamps (% of what is needed)',0,150,1,0]],p=>{
  const contrast=Math.max(.0022,.9*Math.abs(p/100-1)),seen=d=>{const c=contrast*Math.exp(-3.912*d/30);return c>=.0015&&c*10/(d*d*1e6)>=2.09e-9}
  let a=.1,b=40;for(let i=0;i<40;i++){const m=(a+b)/2;if(seen(m))a=m;else b=m}
  const tone=Math.min(1,.1+.9*p/100),w=.12*(1-Math.min(1,p/100))
  $('#slLamp').innerHTML='<rect x="20" y="40" width="580" height="190" rx="8" fill="#b9c6d3"/><g fill="'+(p<=100?'rgb('+[185,198,211].map(v=>Math.round(v*tone)).join()+')':'rgb('+[185,198,211].map(v=>Math.round(Math.min(255,v*(p/100)))).join()+')')+'"><ellipse cx="310" cy="135" rx="25" ry="28"/><path d="M170 128L310 120L450 128L450 134L310 146L170 134Z"/><path d="M304 80H316V112H304Z"/></g>'+svgSeg(20,280,600,280,'line',4)+svgSeg(20,280,20+a*28,280,'red',6)+svgTag(20,316,'0','muted')+svgTag(600,316,'20 km','muted','end')+svgTag(20+a*28,268,'Seen from '+round(a,1)+' km','red',a>9?'end':'start')
  $('#slLampRead').textContent='The front of the airplane has '+round(Math.max(0,10+.9*p),0)+'% of the brightness of the sky behind it. A lookout sees it from '+round(a,1)+' km. At 100 m per second that is '+round(a*10,0)+' s of warning.'+(p>112?' Too much light gives it away again, now as a bright spot.':'')
 })

 askSeries('slSense',[
  ['A submarine hangs in the water with every motor stopped. Which search could still find it?',2,'It makes no sound and gives off no light, and radar waves hardly enter seawater. A ship that sends out its own pulse of sound can still hear the echo.',['Listening for its noise','Radar from an airplane','Sending out sound and waiting for an echo']],
  ['A flat-sided stealth jet flies on a clear, cold night with its radar off. Which sensor has the best chance at close range?',0,'The jet’s engines and warm skin glow in the infrared against a cold sky. Its shape is no help there.',['An infrared camera','A radio receiver','A microphone']],
  ['A wooden sailing boat with no engine is caught on a radar screen. What is the most likely reason?',1,'A metal mast, a stove and above all inside corners return waves. Many small boats even carry a corner reflector so that ships can see them.',['Its hull is warm','It has metal parts that form corners','Its sails are white']],
  ['A pilot switches on a powerful search radar to look for enemies. What does that do to the airplane’s own cover?',2,'The wave reaches others at more than twice the distance at which its echo is still useful. A receiver hears the radar long before the radar sees the receiver.',['Nothing, if its shape is good','It hides it behind the noise','It announces it to every receiver in reach']]
 ],[],'Choose an answer.')

 practice('#slPractice',[
  ['A radar pulse comes back after 0.8 milliseconds, which is 0.0008 s. How far away is the target?','km',120,1,'Light covers 300,000 km in a second. The pulse went there and back.','300,000 × 0.0008 = 240 km for both ways, so 120 km for one.'],
  ['A new shape makes an echo 10,000 times smaller. A radar used to see the airplane from 300 km. From how far does it see it now?','km',30,.5,'Take the square root of 10,000, and then the square root of the result.','The fourth root of 10,000 is 10. 300 / 10 = 30 km.'],
  ['An absorbing sheet with an air gap should work best at a wavelength of 10 cm. How wide must the gap be?','mm',25,.5,'The gap is a quarter of the wavelength.','10 cm is 100 mm, and a quarter of that is 25 mm.'],
  ['An airplane flies at 950 m per second. A missile needs 60 s to reach its height. How far does the airplane fly in that time?','km',57,1,'Multiply speed by time. Then turn meters into kilometers.','950 × 60 = 57,000 m, which is 57 km.'],
  ['A crew makes its submarine 12 dB quieter. It used to be heard from 8 km. From how far is it heard now?','km',2,.1,'Each 6 dB halves the distance.','12 dB is two steps of 6. Half of 8 is 4, and half of 4 is 2 km.']
 ])
})()
