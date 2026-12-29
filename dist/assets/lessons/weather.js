'use strict';
;(function(){
sliders('#columnVars',[['Temperature (K)',240,315,1,270],['Height (km)',0,12,.1,5]],(t,h)=>{
 const H=287*t/9810,p=z=>1000*Math.exp(-z/H)
 graph('#columnPlot',[['Pressure',Array.from({length:61},(_,i)=>[p(i/5),i/5]),'red']],[0,1000,0,12],'Pressure (hPa)','Height (km)')
 $('#columnRead').textContent='At '+h+' km · '+round(p(h),1)+' hPa · Scale height '+round(H,2)+' km · 500 hPa surface at '+round(H*Math.log(2),2)+' km.'
})
sliders('#humidVars',[['Air temperature (°C)',0,40,1,25],['Initial dew point (°C)',0,30,1,15]],(t,d)=>{
 const sat=x=>6.112*Math.exp(17.67*x/(x+243.5)),e=sat(Math.min(d,t)),r=x=>622*x/(1000-x)
 $('#humidRead').innerHTML=bars(['Relative humidity'],[100*e/sat(t)])+'Vapor pressure '+round(e,2)+' hPa · Water vapor '+round(r(e),2)+' g/kg dry air · Condensed '+round(r(sat(d))-r(e),2)+' g/kg · Estimated cloud base '+Math.max(0,125*(t-d))+' m above the parcel. '+(t<d?'Cooling below the initial dew point leaves saturated air and condensed water.':'The remaining temperature gap sets the lift required.')
})
sliders('#lapseVars',[['Environment (K/km)',3,11,.1,8],['Dew point spread (°C)',0,24,1,8]],(g,d)=>{
 const cloud=d/8,env=z=>28-g*z,par=z=>28-9.8*Math.min(z,cloud)-6*Math.max(0,z-cloud),temp=f=>Array.from({length:241},(_,i)=>[f(i/40),i/40])
 let pos=0,neg=0,lfc=null
 for(let i=0;i<240;i++){
 const z=(i+.5)/40,B=9.81*(par(z)-env(z))/(273.15+env(z))
 if(B>1e-10){pos+=25*B;if(lfc===null)lfc=i/40}else if(lfc===null)neg+=25*B
 }
 graph('#lapseGraph',[['Air',temp(env),'neg'],['Parcel',temp(par),'red']],[-40,32,0,6],'Temperature (°C)','Height (km)')
 $('#lapseRead').textContent='LCL '+round(cloud,2)+' km · '+(lfc===null?'No positive layer below 6 km':'Buoyancy turns positive near '+round(lfc,2)+' km')+' · Positive energy '+round(pos,1)+' J/kg · Negative energy '+round(neg,1)+' J/kg. '+(pos?'No upper crossing here. This is a partial energy integral.':'')
})
practice('#waterExam',[
 ['Find the total water vapor between 1000 and 500 hPa in the three layers.','mm',345/9.81,.25,'Convert g/kg to kg/kg and hPa to Pa. Add the pressure-weighted terms before dividing by gravity.','The contributions are 18.35, 10.70 and 6.12 mm, totaling about 35.17 mm.'],
 ['In six hours, 2 mm evaporate, 15 mm fall and the net horizontal import is 9 mm. What is the signed change in storage?','mm',-4,.02,'Give precipitation a negative sign and net import a positive sign.','2 + 9 − 15 = −4 mm.'],
 ['A wet surface uses 250 W/m² for evaporation for four hours. Use L = 2.5 million J/kg. How much liquid evaporates?','mm',1.44,.02,'Convert hours to seconds. Divide energy per area by energy per kilogram.','250 × 14,400 / 2,500,000 = 1.44 kg/m².']
])

// ---------------------------------------------------------------- Rules for moist air, shared by the laboratories below
// Temperatures are in °C, pressures in hPa, mixing ratios in kg of vapor per kg of dry air.
const curve=(fn,a,b,n=80)=>Array.from({length:n+1},(_,i)=>{const x=a+(b-a)*i/n;return [x,fn(x)]})
const sat=t=>6.112*Math.exp(17.67*t/(t+243.5)),mix=(t,p)=>.622*sat(t)/(p-sat(t))
const wetBulb=(t,d,p=1000)=>{let lo=Math.min(d,t),hi=t;for(let i=0;i<40;i++){const w=(lo+hi)/2;if(sat(w)-.00066*p*(t-w)>sat(d))hi=w;else lo=w}return (lo+hi)/2}
// Cooling of saturated air in K per meter of ascent, when the water falls out at once.
const cloudRate=(t,p)=>{const T=t+273.15,r=mix(t,p);return 9.81*(1+2.5e6*r/(287*T))/(1004+6.25e12*r/(461*T*T))}
const clock=h=>{const m=Math.round(h*60);return Math.floor(m/60)+' h '+String(m%60).padStart(2,'0')+' min'}

sliders('#wxSeaVars',[['Height of the station (m)',0,3000,10,1600],['Pressure at the station (hPa)',650,1040,1,835],['Temperature at the station (°C)',-30,40,1,15]],(z,p,t)=>{
 const down=t=>p*Math.exp(9.81*z/(287*(t+273.15+.00325*z)))
 $('#wxSeaRead').textContent='Sea-level pressure '+round(down(t),1)+' hPa. If the thermometer showed 10 degrees less, the answer would be '+round(down(t-10),1)+' hPa, a difference of '+round(down(t-10)-down(t),1)+' hPa.'
})

sliders('#wxGlassVars',[['Albedo (%)',0,80,1,30],['Infrared absorbed by the layer (%)',0,100,1,77],['Sunlight, compared with today (%)',70,130,1,100]],(a,e,s)=>{
 const f=(a,e)=>(3.4025*s*(1-a/100)/5.67e-8)**.25*(2/(2-e/100))**.25-273.15,t=f(a,e)
 $('#wxGlassRead').textContent='Absorbed sunlight '+round(3.4025*s*(1-a/100),0)+' W/m². From space the planet looks like '+round(f(a,0),1)+' °C. Its ground is at '+round(t,1)+' °C, '+round(t-f(a,0),1)+' degrees warmer. One percent less albedo would add '+round(f(Math.max(0,a-1),e)-t,2)+' °C, and one percent more absorption '+round(f(a,Math.min(100,e+1))-t,2)+' °C.'
})

sliders('#wxSunVars',[['Latitude (° north)',-90,90,1,45],['Day of the year',1,365,1,172]],(lat,n)=>{
 const r=Math.PI/180,dec=23.44*Math.sin(2*Math.PI*(284+n)/365),a=Math.sin(lat*r)*Math.sin(dec*r),b=Math.cos(lat*r)*Math.cos(dec*r)
 const h=Math.acos(Math.max(-1,Math.min(1,-a/Math.max(b,1e-9)))),up=t=>Math.asin(a+b*Math.cos((t-12)*Math.PI/12))/r,q=Math.max(0,1361/Math.PI*(h*a+b*Math.sin(h)))
 const date=new Date(Date.UTC(2025,0,n)).toLocaleDateString('en-US',{month:'long',day:'numeric',timeZone:'UTC'})
 plotChart('#wxSun',[['Sun',curve(up,0,24,96),'red']],[0,24,0,100],'Local solar time (hours)','Elevation (°)')
 $('#wxSunRead').textContent=date+'. '+(up(12)<=0?'The Sun does not rise.':'The Sun reaches '+round(up(12),1)+'° at noon and shines for '+clock(24*h/Math.PI)+'. Averaged over 24 hours, '+round(q,0)+' W/m² arrive on level ground above the air. At noon it is '+round(1361*Math.sin(up(12)*r),0)+' W/m².')
})

sliders('#wxGroundVars',[['Net radiation (W/m²)',50,800,10,500],['Share that evaporates water (%)',0,90,1,60],['Depth of the mixed layer (m)',200,3000,50,1000]],(R,s,h)=>{
 const G=.1*R,LE=s/100*R,H=R-G-LE,k=580/R,parts=[['Warm air',H,'red'],['Evaporation',LE,'neg'],['Soil',G,'muted']]
 let x=20,g=svgTag(20,40,'Net radiation '+commas(R)+' W/m²')
 parts.forEach(([name,v,c],i)=>{const w=Math.max(0,v*k);g+='<rect x="'+x.toFixed(1)+'" y="60" width="'+Math.max(0,w-2).toFixed(1)+'" height="50" fill="var(--'+c+')"/><rect x="'+(20+i*200)+'" y="142" width="14" height="14" fill="var(--'+c+')"/>'+svgTag(42+i*200,155,name+' '+commas(v));x+=w})
 $('#wxGround').innerHTML=g
 $('#wxGroundRead').textContent='The layer warms by '+round(H*3600/(1.2*1004*h),2)+' °C per hour. '+round(LE*3600/2.5e6,2)+' mm of water evaporate in an hour. '+(s>=55?'This is a wet surface, such as a watered meadow.':s>=20?'This is a dry field.':'This is close to a parking lot or a desert.')
})

{const T=z=>z<11?288.15-6.5*z:z<20?216.65:z<32?196.65+z:z<47?139.05+2.8*z:270.65
 const P=z=>{let p=1013.25,h=0;while(h<z){const d=Math.min(.05,z-h);p*=Math.exp(-9810*d/(287.05*T(h+d/2)));h+=d}return p}
 sliders('#wxLayerVars',[['Height (km)',0,50,.5,11]],z=>{
  const p=P(z)
  plotChart('#wxLayer',[['Standard air',curve(z=>T(z)-273.15,0,50,200).map(([z,t])=>[t,z]),'red']],[-70,30,0,60],'Temperature (°C)','Height (km)',[[T(z)-273.15,z,round(z,1)+' km','ink']])
  $('#wxLayerRead').textContent='At '+round(z,1)+' km it is '+round(T(z)-273.15,1)+' °C. The pressure is '+round(p,p<100?1:0)+' hPa, so '+round(100*(1-p/1013.25),1)+'% of the air lies below. The density is '+round(p*100/(287.05*T(z)),p<20?4:2)+' kg/m³. '+(z<11?'You are in the troposphere.':z<=47?'You are in the stratosphere.':'You are at the top of the stratosphere.')
 })}

sliders('#wxParcelVars',[['Starting pressure (hPa)',200,1000,10,250],['Starting temperature (°C)',-60,40,1,-50],['New pressure (hPa)',200,1000,10,800]],(p,t,q)=>{
 const at=x=>(t+273.15)*(x/p)**.286-273.15,theta=at(1000)
 plotChart('#wxParcel',[['Parcel',curve(at,200,1000),'red']],[200,1000,-100,Math.max(60,Math.ceil(theta/20)*20+20)],'Pressure (hPa)','Temperature (°C)',[[p,t,'start','muted'],[q,at(q),'end','red']])
 $('#wxParcelRead').textContent='The temperature changes from '+round(t,1)+' °C to '+round(at(q),1)+' °C. The potential temperature is '+round(theta+273.15,1)+' K, or '+round(theta,1)+' °C, before and after.'
})

sliders('#wxWetVars',[['Air temperature (°C)',-5,50,1,32],['Relative humidity (%)',5,100,1,70]],(t,h)=>{
 const e=h/100*sat(t),l=Math.log(e/6.112),d=243.5*l/(17.67-l),w=wetBulb(t,d)
 $('#wxWetRead').textContent='Dew point '+round(d,1)+' °C. Wet-bulb temperature '+round(w,1)+' °C. '+(w>=35?'No healthy person survives this for many hours, even at rest in the shade.':w>=31?'Experiments with young, healthy adults found that the body can no longer hold its temperature here.':w>=26?'Heavy work outdoors is dangerous.':w<=-2.5&&t>-2.5?'Cold enough for a snow machine to work.':w<=0?'Water drops cool to the freezing point or below.':'Evaporation still cools the skin well.')
})

sliders('#wxMixVars',[['Air temperature (°C)',-20,25,1,2],['Relative humidity of the air (%)',10,100,1,50]],(t,h)=>{
 const b=33,eb=.95*sat(b),line=(x,t)=>h/100*sat(t)+(eb-h/100*sat(t))*(x-t)/(b-t),best=t=>{let m=[-99,0];for(let i=1;i<400;i++){const x=t+(b-t)*i/400,d=line(x,t)-sat(x);if(d>m[0])m=[d,x]}return m},[d,x]=best(t)
 let limit=25;while(limit>-20&&best(limit)[0]<=0)limit-=.5
 plotChart('#wxMix',[['Saturation',curve(sat,-20,40),'neg'],['Mixtures',[[t,h/100*sat(t)],[b,eb]],'red']],[-20,40,0,60],'Temperature (°C)','Vapor pressure (hPa)',[[t,h/100*sat(t),'air','ink'],[b,eb,'breath','ink']])
 $('#wxMixRead').textContent=(d>0?'You see your breath. The mixture passes above the curve, most of all near '+round(x,0)+' °C, where it holds '+round(d,1)+' hPa of vapor too much.':'No cloud forms. Every mixture stays below the curve.')+' At this humidity, breath becomes visible below about '+round(limit,0)+' °C.'
})

sliders('#wxMoistVars',[['Temperature in the cloud (°C)',-60,35,1,17],['Pressure (hPa)',200,1000,10,900]],(t,p)=>{
 const f=t=>1000*cloudRate(t,p)
 plotChart('#wxMoist',[['In cloud',curve(f,-60,35),'red'],['Dry',[[-60,9.77],[35,9.77]],'neg']],[-60,40,0,12],'Temperature (°C)','Cooling (K per km)',[[t,f(t),'','red']])
 $('#wxMoistRead').textContent='Air in this cloud cools by '+round(f(t),1)+' K for each kilometer. Saturated air holds '+round(1000*mix(t,p),2)+' g/kg here. Condensation supplies '+round(100*(1-f(t)/9.77),0)+'% of the cooling that dry air would show.'
})

sliders('#wxSeedVars',[['Width of the dry salt grain (μm)',.03,.3,.01,.05],['Humidity above saturation in the cloud (%)',0,1,.01,.3]],(D,s)=>{
 const a=.00112,b=1.2*(D/2)**3,f=r=>100*(a/r-b/r**3),rc=Math.sqrt(3*b/a),top=f(rc)
 plotChart('#wxSeed',[['Needed',curve(x=>f(10**x),-2,1,300).filter(q=>q[1]>-1),'red'],['Offered',[[-2,s],[1,s]],'neg']],[-2,1,-1,1],'Radius, power of ten in μm (0 is 1 μm)','Above saturation (%)',[[Math.log10(rc),top,'peak','ink']])
 $('#wxSeedRead').textContent='The curve peaks at '+round(top,2)+'% above saturation, at a radius of '+round(rc,2)+' μm. '+(s>top?'The cloud offers more, so this drop is activated and grows into a cloud drop.':'The cloud offers less, so this drop stays a haze droplet.')
})

askSeries('wxCloud',[
 ['White heaps with flat bases drift by at noon. They are as wide as they are tall.',0,'Warm air rises from the ground, and the flat bases mark the height at which it becomes saturated.'],
 ['A thin white veil covers the sky, and there is a large ring around the Sun.',1,'Ice crystals bend the light by 22 degrees. The veil often comes hours ahead of a warm front.'],
 ['A dark gray layer without edges, and it has been raining steadily for hours.',2,'Wide, slow lifting makes a thick layer cloud. Nimbus means that it rains.'],
 ['A white tower whose top spreads out flat and looks fibrous.',3,'The top has reached the tropopause and turned to ice. Below it there is a thunderstorm.'],
 ['An even gray ceiling at 200 m, with no rain. In the morning it was fog.',4,'The Sun has warmed the ground and lifted the fog. The layer lies below an inversion.'],
 ['Small towers grow out of a row of lumps at a height of 4 km, early in the morning.',5,'The air at middle height is unstable. When the ground warms in the afternoon, storms may follow.']
],['Cumulus','Cirrostratus','Nimbostratus','Cumulonimbus','Stratus','Altocumulus'],'Choose a name.')

// Speed of a falling water drop. Width in mm. Small drops use the drag of a sphere, large ones the measured curve of Atlas and others.
const dropSpeed=D=>{
 if(D>1.2)return 9.65-10.3*Math.exp(-.6*D)
 let v=.001;const d=D/1000
 for(let i=0;i<200;i++){const re=1.2*v*d/1.8e-5,cd=24/re*(1+.15*re**.687);v=.5*(v+Math.sqrt(4*9.81*d*1000/(3*cd*1.2)))}
 return v
}
sliders('#wxFallVars',[['Width of the drop (mm)',.02,6,.02,2],['Height of the cloud (m)',200,4000,100,1500]],(D,h)=>{
 const v=dropSpeed(D),t=h/v
 plotChart('#wxFall',[['Speed',curve(dropSpeed,.02,6,150),'red']],[0,6,0,10],'Width (mm)','Speed (m/s)',[[D,v,'','red']])
 $('#wxFallRead').textContent='This drop falls at '+round(v,v<1?3:1)+' m/s and needs '+(t<120?round(t,0)+' seconds':t<7200?round(t/60,0)+' minutes':round(t/3600,0)+' hours')+' in still air. It holds as much water as '+commas((D/.02)**3)+' cloud drops of 0.02 mm. '+(D<.2?'The slightest updraft carries it.':D<.5?'This is drizzle.':D<5?'This is rain.':'Drops of this size soon break up.')
})

sliders('#wxKindVars',[['Warmest air aloft (°C)',-5,8,.5,4],['Air at the ground (°C)',-10,8,.5,-2],['Depth of the air below it (m)',100,2000,50,500]],(w,g,d)=>{
 const D=d/1000,temp=z=>z<D?g+(w-g)*z/D:w+(-8-w)*(z-D)/(3-D)
 let ice=1,cold=0
 for(let z=3;z>0;z-=.005){const t=temp(z-.0025);if(t>0){ice=Math.max(0,ice-t*.005/.35);cold=0}else if(ice<1){cold-=t*.005;if(cold>(ice>0?.3:1.2))ice=2}}
 const kind=ice===1?'Snow':ice===2?'Ice pellets':g>0?(ice>0?'Wet snow mixed with rain':'Rain'):ice>0?'Snow and ice pellets, partly melted':'Freezing rain'
 plotChart('#wxKind',[['Air',[[g,0],[w,D],[-8,3]],'red'],['Freezing',[[0,0],[0,3]],'neg']],[-12,12,0,3],'Temperature (°C)','Height (km)')
 $('#wxKindRead').textContent=kind+'. '+({Snow:'The flakes do not meet enough warm air to melt.','Ice pellets':'The melted flakes freeze again on the way through the cold air.',Rain:'The flakes melt and stay liquid.','Freezing rain':'The drops arrive liquid but below 0 °C, and freeze on whatever they touch. Roads become deadly.'}[kind]||'The flakes melt only in part.')
})

// ---------------------------------------------------------------- A sounding on a skewed diagram
// Each level is pressure, temperature, dew point.
const flights={
 'Capped summer day':[27,20,[[1000,27,20],[925,21.5,18],[850,20,8],[700,7,-6],[500,-13,-25],[400,-26,-38],[300,-41,-52],[250,-50,-62],[200,-56,-70],[150,-56,-80],[120,-57,-84]]],
 'Tropical rain':[28,24,[[1000,28,24],[925,23.5,21],[850,18.5,15.5],[700,8.5,4],[500,-7,-14],[400,-18,-28],[300,-33,-45],[250,-43,-56],[200,-54,-67],[150,-67,-80],[120,-75,-88]]],
 'Quiet high':[18,8,[[1000,18,8],[850,12,-5],[800,12,-15],[700,6,-20],[500,-12,-35],[400,-24,-45],[300,-40,-58],[250,-50,-66],[200,-57,-75],[150,-57,-82],[120,-57,-85]]],
 'Foggy winter morning':[-2,-2.2,[[1000,-2,-2.2],[970,-1.2,-1.5],[950,4,-1],[850,2,-8],[700,-7,-18],[500,-25,-38],[400,-38,-49],[300,-54,-64],[250,-57,-68],[200,-56,-70],[150,-56,-78],[120,-56,-82]]]
}
const virtual=(t,r)=>(t+273.15)*(1+.61*r)
function sounding(rows,t0,d0){
 const between=(p,k)=>{let i=0;while(i<rows.length-2&&p<rows[i+1][0])i++;const a=rows[i],b=rows[i+1],s=Math.log(a[0]/p)/Math.log(a[0]/b[0]);return a[k]+s*(b[k]-a[k])}
 d0=Math.min(d0,t0)
 const dry=p=>(t0+273.15)*(p/1000)**.286-273.15,r0=mix(d0,1000)
 const out=[];let t=t0,z=0,lcl=null,lclP=null,mixed=true
 for(let p=1000;p>=120;p-=2){
  // Air that the warm ground stirs has the dry slope, until it meets the air of the morning.
  if(mixed&&p<1000&&dry(p)<=between(p,1))mixed=false
  const env=p===1000?t0:mixed?dry(p):between(p,1)
  let l=Math.log(r0*p/(.622+r0)/6.112);const wet=243.5*l/(17.67-l),dew=Math.min(env,p===1000?d0:mixed?Math.min(wet,env):between(p,2))
  if(p<1000){
   const q=out[out.length-1],Tm=virtual((q.env+env)/2,mix((q.dew+dew)/2,p+1)),dz=287*Tm*Math.log((p+2)/p)/9.81
   z+=dz
   if(lcl===null)t=dry(p);else t-=cloudRate(t,p+1)*dz*(t+273.15)/(env+273.15)
  }
  if(lcl===null&&mix(t,p)<=r0){lcl=z;lclP=p}
  out.push({p,z,env,dew,t,lift:virtual(t,lcl===null?r0:mix(t,p))-virtual(env,mix(dew,p))})
 }
 // The stretch with the most energy decides which layer counts.
 let runs=[],run=null
 for(let i=1;i<out.length;i++){const a=out[i-1],b=out[i],m=(a.lift+b.lift)/2,e=287*m*Math.log(a.p/b.p);if(a.p>lclP)continue;if(m>0){if(!run){run={from:i-1,e:0};runs.push(run)}run.e+=e;run.to=i}else run=null}
 const best=runs.reduce((a,b)=>b.e>(a?a.e:20)?b:a,null)
 let cin=0,water=0
 for(let i=1;i<out.length;i++){const a=out[i-1],b=out[i],m=(a.lift+b.lift)/2;if(best&&i<=best.from&&m<0)cin+=287*m*Math.log(a.p/b.p);water+=mix((a.dew+b.dew)/2,a.p-1)*200/9.81}
 return {rows:out,lcl,cape:best?best.e:0,cin,lfc:best?out[best.from]:null,el:best?out[best.to]:null,water}
}
bank('#wxSoundPick',Object.keys(flights),i=>{
 const [t0,d0,rows]=Object.values(flights)[i]
 sliders('#wxSoundVars',[['Temperature at the ground (°C)',-10,42,1,Math.round(t0)],['Dew point at the ground (°C)',-15,28,1,Math.round(d0)]],(t,d)=>{
  const s=sounding(rows,t,d),X=(t,p)=>70+530*(t+30+38*Math.log(1000/p))/75,Y=p=>365-320*Math.log(1000/p)/Math.log(1000/120)
  const path=(pts,c,w,dash='')=>{let q='',down=false;for(const [t,p] of pts){const x=X(t,p);if(x<70||x>600){down=false;continue}q+=(down?'L':'M')+x.toFixed(1)+' '+Y(p).toFixed(1);down=true}return '<path d="'+q+'" fill="none" stroke="var(--'+c+')" stroke-width="'+w+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'}
  const steps=Array.from({length:89},(_,i)=>1000-10*i)
  let g=''
  for(const p of [1000,850,700,500,300,200])g+=svgSeg(70,Y(p),600,Y(p),'line',1)+svgTag(62,Y(p)+5,p,'muted','end')
  for(let t=-100;t<=40;t+=20){g+=path(steps.map(p=>[t,p]),'line',1);if(t>=-20)g+=svgTag(X(t,1000),386,round(t,0)+'°','muted','middle')}
  for(let k=250;k<=430;k+=20)g+=path(steps.map(p=>[k*(p/1000)**.286-273.15,p]),'line',1,'2 4')
  if(s.lfc){const c=s.rows.filter(r=>r.p<=s.lfc.p&&r.p>=s.el.p);g+='<path d="M'+c.map(r=>X(r.t,r.p).toFixed(1)+' '+Y(r.p).toFixed(1)).join('L')+'L'+c.reverse().map(r=>X(r.env,r.p).toFixed(1)+' '+Y(r.p).toFixed(1)).join('L')+'Z" fill="var(--red)" fill-opacity=".18"/>'}
  g+=path(s.rows.map(r=>[r.dew,r.p]),'neg',3)+path(s.rows.map(r=>[r.env,r.p]),'ink',3)+path(s.rows.map(r=>[r.t,r.p]),'red',3,'7 5')
  g+=svgTag(12,20,'Pressure (hPa)','muted')+svgTag(600,406,'Temperature (°C)','muted','end')+svgTag(190,20,'Air','ink')+svgTag(260,20,'Dew point','neg')+svgTag(420,20,'Lifted parcel','red')
  $('#wxSound').innerHTML=g
  $('#wxSoundRead').textContent='The parcel becomes a cloud at '+commas(s.lcl)+' m. '+(s.lfc?'It rises freely from '+commas(s.lfc.z)+' m to '+commas(s.el.z)+' m. CAPE '+commas(s.cape)+' J/kg. CIN '+commas(s.cin)+' J/kg. '+(s.cin<-60?'The lid is strong. Without a push, no storm forms.':s.cin<-15?'A small push is enough.':'Almost nothing holds it back.'):'It never becomes lighter than the air around it by a useful amount.')+' The whole column holds '+round(s.water,0)+' mm of water as vapor.'
 })
})

sliders('#wxStormVars',[['CAPE (J/kg)',100,6000,50,2500],['Share that becomes motion (%)',10,100,5,50]],(c,s)=>{
 const w=Math.sqrt(2*c*s/100),D=w*w*3*.6*.65/(4*9.81*900),v=Math.sqrt(4*9.81*D*900/(3*.6*1.15))
 $('#wxStormRead').textContent='The updraft reaches '+round(w,0)+' m/s, or '+commas(w*3.6)+' km/h. It can hold up hailstones as wide as '+round(D*100,1)+' cm, '+(D<.01?'smaller than a pea or about its size':D<.022?'about the size of a marble':D<.05?'about the size of a walnut or a golf ball':D<.08?'about the size of a tennis ball':'larger than a baseball')+'. Such a stone would reach the ground at about '+commas(v*3.6)+' km/h.'
})

sliders('#wxRidgeVars',[['Height of the ridge above the valley (m)',500,4000,100,2500],['Dew point spread in the valley (°C)',0,24,1,6],['Condensed water that falls as rain (%)',0,100,5,100]],(h,d,s)=>{
 const t=18,cb=Math.min(h,125*d),wet=h-cb,top=t-9.8*cb/1000-6*wet/1000,edge=h-(1-s/100)*wet,end=top+6*(h-edge)/1000+9.8*edge/1000
 const X=x=>60+500*x,Y=z=>270-210*z/4000,m=x=>h*Math.exp(-(((x-.5)/.17)**2))
 let g='<path d="M60 270'+curve(m,0,1).map(([x,z])=>'L'+X(x).toFixed(1)+' '+Y(z).toFixed(1)).join('')+'L560 270Z" fill="var(--soft)" stroke="var(--ink)" stroke-width="2"/>'
 const side=(z,k)=>.5+k*.17*Math.sqrt(Math.max(0,-Math.log(Math.max(z,1)/h)))
 if(wet>0){const a=side(cb,-1),b=side(edge,1);g+='<path d="M'+curve(x=>m(x)+90,a,b,60).map(([x,z])=>X(x).toFixed(1)+' '+Y(z).toFixed(1)).join('L')+'" fill="none" stroke="var(--neg)" stroke-width="12" stroke-linecap="round" stroke-opacity=".55"/>'}
 g+=svgArrow(20,250,80,250,'red',4)+svgTag(60,300,round(t,1)+' °C','ink')+svgTag(310,Y(h)-22,round(top,1)+' °C','ink','middle')+svgTag(560,300,round(end,1)+' °C','red','end')
 $('#wxRidge').innerHTML=g
 $('#wxRidgeRead').textContent=(wet>0?'The cloud begins at '+commas(cb)+' m. ':'No cloud forms. ')+'At the crest it is '+round(top,1)+' °C. On the far side the air arrives at '+round(end,1)+' °C, '+(end-t<.05?'as warm as it was before.':round(end-t,1)+' degrees warmer than before.')
})

sliders('#wxSmokeVars',[['Height of the lid (m)',50,2000,10,100],['Wind (m/s)',.5,10,.5,1],['Smoke given off (μg per m² and second)',.1,3,.1,.5],['Length of the town (km)',1,40,1,10]],(h,u,E,L)=>{
 const C=E*L*1000/(u*h),y=215-175*Math.sqrt(h/2000)
 let g='<rect x="20" y="'+y.toFixed(1)+'" width="580" height="'+(215-y).toFixed(1)+'" fill="var(--ink)" fill-opacity="'+Math.min(.6,C/250).toFixed(3)+'"/>'+svgSeg(20,y,600,y,'neg',3,'8 5')+svgSeg(20,215,600,215,'ink',3)
 for(let x=150;x<470;x+=40)g+='<path d="M'+x+' 215v-14l12 -9l12 9v14Z" fill="var(--red)"/>'
 $('#wxSmoke').innerHTML=g+svgTag(24,y-8,'Lid at '+commas(h)+' m','neg')+svgArrow(30,238,30+Math.max(20,u*14),238,'neg',4)+svgTag(190,244,'Wind '+round(u,1)+' m/s','neg')
 $('#wxSmokeRead').textContent='Each cubic meter holds '+round(C,C<10?1:0)+' μg of smoke. '+(C>150?'That is a dangerous episode.':C>15?'The World Health Organization advises no more than 15 μg of fine dust as an average over a day.':'That is within the 15 μg that the World Health Organization advises for a day.')
})

{const bell=(x,m,s)=>Math.exp(-(((x-m)/s)**2)/2)/(s*Math.sqrt(2*Math.PI)),above=(x,m,s)=>{let q=0;for(let v=x+.025;v<x+60;v+=.05)q+=bell(v,m,s)*.05;return q}
 sliders('#wxShiftVars',[['Warming (°C)',0,5,.1,2],['Scatter of the days (°C)',2,7,.5,4],['A hot day is above (°C)',28,42,1,35]],(w,s,x)=>{
  const a=92*above(x,26,s),b=92*above(x,26+w,s),q=n=>round(n,n<10?1:0)
  plotChart('#wxShift',[['Before',curve(v=>100*bell(v,26,s),10,50,160),'neg'],['After',curve(v=>100*bell(v,26+w,s),10,50,160),'red'],['',[[x,0],[x,24]],'ink']],[10,50,0,24],'Daily high (°C)','Share of days per degree (%)')
  $('#wxShiftRead').textContent='Of 92 summer days, '+q(a)+' were above '+x+' °C before and '+q(b)+' are now'+(a>.005?', '+round(b/a,1)+' times as many.':'.')
 })}

sliders('#wxBowVars',[['Distance from the middle of the drop (% of its radius)',0,99,1,60],['Color (0 is violet, 100 is red)',0,100,5,100]],(b,c)=>{
 const n=1.343-.012*c/100,turn=q=>{const i=Math.asin(q),r=Math.asin(q/n);return (4*r-2*i)*180/Math.PI},q=b/100,i=Math.asin(q),r=Math.asin(q/n)
 let top=[0,0];for(let k=0;k<1000;k++){const a=turn(k/1000);if(a>top[0])top=[a,k/10]}
 // Light comes from the left. The drop has its middle at (330, 150) and a radius of 110.
 const P=a=>[330+110*Math.cos(a),150-110*Math.sin(a)],one=Math.PI-i,two=one-Math.PI+2*r,three=two-Math.PI+2*r,A=P(one),B=P(two),C=P(three),out=turn(q)*Math.PI/180
 $('#wxBow').innerHTML='<circle cx="330" cy="150" r="110" fill="var(--soft)" stroke="var(--ink)" stroke-width="2"/>'+svgSeg(220,150,440,150,'line',1,'4 4')+svgArrow(20,A[1],A[0],A[1],'red',3)+svgSeg(A[0],A[1],B[0],B[1],'red',3)+svgSeg(B[0],B[1],C[0],C[1],'red',3)+svgArrow(C[0],C[1],C[0]-95*Math.cos(out),C[1]+95*Math.sin(out),'red',3)+svgTag(20,28,'Sunlight comes from the left')+svgTag(600,28,round(turn(q),1)+'°','red','end')
 $('#wxBowRead').textContent='This ray comes back at '+round(turn(q),1)+'° from the direction of the sunlight. The largest angle for this color is '+round(top[0],1)+'°, for rays that hit at '+round(top[1],0)+'% of the radius.'
})

practice('#wxDrill',[
 ['The pressure at the ground is 1,000 hPa and the average temperature of the lower air is 7 °C. How high must you climb to reach 900 hPa?','m',863,12,'Use the thickness formula with 280 K. The logarithm of 1000/900 is 0.105.','287 × 280 / 9.81 × ln(1000/900) = 8,192 × 0.1054 = 863 m.'],
 ['Find the density of dry air at 700 hPa and 0 °C.','kg/m³',.893,.01,'Use pascals and kelvins in ρ = p / (R T).','70,000 / (287 × 273.15) = 0.893 kg/m³.'],
 ['A planet absorbs 150 W/m² on average. At what temperature does it radiate?','K',226.8,1,'Set σT⁴ = 150 and take the fourth root.','(150 / 5.67 × 10⁻⁸) to the power 1/4 = 227 K.'],
 ['How high does the Sun stand at noon on 21 June at 60° north?','degrees',53.4,.5,'Take 90 minus the latitude and add the declination.','90 − 60 + 23.4 = 53.4 degrees.'],
 ['Air at 500 hPa is at −20 °C. What is its potential temperature?','K',308.6,1,'Use kelvins. The factor is (1000/500) to the power 0.286.','253.15 × 1.219 = 308.7 K.'],
 ['The air is at 30 °C, and the vapor pressure is 20 hPa. What is the relative humidity?','%',47.1,1,'Saturation at 30 °C is 42.5 hPa.','20 / 42.5 = 0.47, or 47%.'],
 ['It is 24 °C at an airfield with a dew point of 13 °C. Estimate the height of the cloud base.','m',1375,30,'Use 125 m for each degree of the spread.','125 × 11 = 1,375 m above the airfield.'],
 ['Air starts at 24 °C, becomes a cloud at 1,400 m and rises to 3,000 m. Use 9.8 and 6 K per kilometer. How warm is it there?','°C',.68,.3,'Split the climb into 1.4 km of dry air and 1.6 km of cloud.','24 − 13.72 − 9.6 = 0.7 °C.'],
 ['A parcel is 4 K warmer than its surroundings at 260 K. What is its upward acceleration?','m/s²',.151,.004,'Divide the difference by the temperature of the surroundings and multiply by gravity.','9.81 × 4 / 260 = 0.151 m/s².'],
 ['You see lightning and hear the thunder 12 seconds later. How far away was it? Use 340 m/s.','km',4.08,.1,'The light arrives at once. Only the sound needs time.','340 × 12 = 4,080 m, about 4 km.']
])
})();
