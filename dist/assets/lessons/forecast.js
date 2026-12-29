'use strict';
;(function(){
sliders('#carryVars',[['Courant number C',0,1.25,.05,.5],['Steps',0,12,1,5]],(c,n)=>{
 const start=Array.from({length:32},(_,i)=>i>=5&&i<=7?1:0)
 let a=start.slice()
 for(let j=0;j<n;j++)a=a.map((v,i)=>(1-c)*v+c*a[(i+31)%32])
 const points=x=>x.map((v,i)=>[i,v])
 graph('#carryPlot',[['Original',points(start),'neg'],['Moved',points(a),'red']],[0,32,Math.min(0,Math.floor(Math.min(...a))),Math.max(1,Math.ceil(Math.max(...a)))],'Cell number','Tracer')
 $('#carryRead').textContent='Total '+round(a.reduce((s,v)=>s+v,0),3)+' · Peak '+round(Math.max(...a),3)+' · Minimum '+round(Math.min(...a),3)+(c>1?' · Outside this scheme’s stability range.':' · Ideal transport distance '+round(n*c,2)+' cells. Compare peak height with the starting value of 1.')
})
const obs=[1,0,0,1,0,1,0,0,1,0],p=[.8,.5,.2,.7,.1,.4,.1,.3,.6,.2],sets=[p,p.map(x=>x>=.5?1:0),p.map(()=>.4)]
let k=0,t=.5
function score(){
 let hits=0,miss=0,falseA=0,neg=0,b=0
 const row=(title,x)=>'<tr><th>'+title+'</th>'+x.map(v=>'<td>'+v+'</td>').join('')+'</tr>'
 const a=sets[k]
 a.forEach((v,i)=>{b+=(v-obs[i])**2;if(v>=t){if(obs[i])hits++;else falseA++}else if(obs[i])miss++;else neg++})
 $('#forecastTable').innerHTML='<table style="min-width:440px">'+row('Case',a.map((_,i)=>i+1))+row('Chance %',a.map(x=>Math.round(x*100)))+row('Rain',obs)+'</table>'
 $('#verifyRead').innerHTML='<b>Brier score '+round(b/10,3)+' · Skill vs 40% baseline '+round(1-b/2.4,3)+'</b><br>Hits '+hits+' · Misses '+miss+' · False alarms '+falseA+' · Correct negatives '+neg+'<br>Detection '+round(hits/4,2)+' · False alarm ratio '+(hits+falseA?round(falseA/(hits+falseA),2):'undefined')
}
bank('#forecastChoice',['Ensemble','Rounded to 0 or 100%','Constant 40%'],i=>{k=i;score()})
range($('#forecastLimit'),'alertLevel','Yes at or above (%)',0,100,5,50,v=>{t=v/100;score()})
practice('#deskExam',[
 ['Compute the mean squared probability error for the four model forecasts.','Brier units',.125,.001,'Use probabilities from zero to one. The second event contributes (0.70 − 1)².','(0.01 + 0.09 + 0.04 + 0.36)/4 = 0.125.'],
 ['Compute the Brier skill score against the constant 25% reference.','skill units',1/3,.005,'The reference Brier score is (3 × 0.25² + 0.75²)/4.','1 − 0.125/0.1875 ≈ 0.333. A positive score here does not establish skill over an entire season.'],
 ['Keeping the velocity 25 m/s and C at most one, find the longest time step in the upstream example for cells 1.5 km wide.','seconds',60,.05,'Write distance and speed in matching units before dividing.','1,500/25 = 60 seconds. Other waves can impose tighter restrictions.']
])

// ---------------------------------------------------------------- The other laboratories
const curve=(fn,a,b,n=80)=>Array.from({length:n+1},(_,i)=>{const x=a+(b-a)*i/n;return [x,fn(x)]})
const hourOf=h=>{const m=Math.round(h*60);return String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')+(m>=1440?' the next day':'')}
// The same seed gives the same numbers, so that every reader sees the same case.
const dice=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}
const digits=n=>{if(n<1e6)return commas(n);const e=Math.floor(Math.log10(n)+1e-9);return round(n/10**e,1)+' × 10'+String(e).replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}

sliders('#fcFrontVars',[['Distance at noon (km)',20,400,5,120],['Distance at 10:00 (km)',20,480,2,192],['The speed could be off by (%)',0,50,5,20]],(d,b,e)=>{
 const v=(b-d)/2
 if(v<=0){$('#fcFrontRead').textContent='The front has not come closer in the last two hours. This method gives no arrival time.';$('#fcFront').innerHTML='';return}
 const at=v=>12+d/v,early=at(v*(1+e/100)),late=at(v*(1-e/100)),X=h=>50+520*(h-12)/12
 let g=svgSeg(50,90,570,90,'ink',3)
 for(let h=12;h<=24;h+=3)g+=svgSeg(X(h),82,X(h),98,'ink',2)+svgTag(X(h),122,h+':00','muted','middle')
 if(early<24)g+='<rect x="'+X(early).toFixed(1)+'" y="55" width="'+Math.max(2,X(Math.min(24,late))-X(early)).toFixed(1)+'" height="35" fill="var(--red)" fill-opacity=".3"/>'
 if(at(v)<24)g+=svgSeg(X(at(v)),45,X(at(v)),90,'red',4)+svgTag(X(at(v)),36,hourOf(at(v)),'red','middle')
 $('#fcFront').innerHTML=g
 $('#fcFrontRead').textContent='The front moved at '+round(v,0)+' km/h, or '+round(v/3.6,1)+' m/s. At this speed it arrives at '+hourOf(at(v))+'. With the error you allow, it arrives between '+hourOf(early)+' and '+hourOf(late)+'.'
})

sliders('#fcSimpleVars',[['Likeness of one day to the next',.2,.95,.05,.7],['Scatter of the season (°C)',2,8,.5,5]],(r,s)=>{
 const keep=t=>s*Math.sqrt(2*(1-r**t)),mix=t=>s*Math.sqrt(1-r**(2*t)),cross=Math.log(.5)/Math.log(r)
 plotChart('#fcSimple',[['Persistence',curve(keep,0,7),'red'],['Average',[[0,s],[7,s]],'neg'],['Blend',curve(mix,0,7),'ink']],[0,7,0,12],'Days ahead','Typical error (°C)')
 $('#fcSimpleRead').textContent='For tomorrow, persistence is wrong by '+round(keep(1),1)+' °C, the average of the season by '+round(s,1)+' °C and the best blend by '+round(mix(1),1)+' °C. Persistence is the better of the two simple rules up to '+round(cross,1)+' days ahead.'
})

sliders('#fcBeamVars',[['Distance from the radar (km)',5,250,5,100],['Tilt of the beam (°)',.5,5,.1,.5],['Top of the rain cloud (km)',1,14,.5,4]],(r,t,top)=>{
 const a=8495,H=(r,t)=>Math.sqrt(r*r+a*a+2*r*a*Math.sin(t*Math.PI/180))-a,h=H(r,t),low=Math.max(0,H(r,t-.5)),high=H(r,t+.5)
 plotChart('#fcBeam',[['Middle of the beam',curve(r=>H(r,t),0,250),'red'],['Cloud top',[[0,top],[250,top]],'neg']],[0,250,0,16],'Distance (km)','Height (km)',[[r,h,'','red']])
 $('#fcBeamRead').textContent='The middle of the beam is '+round(h,1)+' km above the radar. The beam is '+round(high-H(r,t-.5),1)+' km thick here, from '+round(low,1)+' to '+round(high,1)+' km. '+(low>top?'It passes over this cloud and sees nothing.':low>1.5?'It sees the cloud but not what happens below '+round(low,1)+' km.':'It sees the lower part of the cloud.')
})

sliders('#fcEchoVars',[['Reflectivity (dBZ)',5,65,1,40],['Width of the drops (mm)',.5,5,.1,2]],(z,D)=>{
 const Z=10**(z/10),R=(Z/200)**.625,n=Z/D**6,v=9.65-10.3*Math.exp(-.6*D),real=Math.PI/6*n*D**3*v*3.6e-3
 $('#fcEchoRead').textContent='Z is '+digits(Z)+' mm⁶ per m³. The usual rule turns this into '+round(R,R<10?1:0)+' mm of rain per hour. If all the drops were '+round(D,1)+' mm wide, there would be '+(n<10?round(n,2):digits(n))+' of them in a cubic meter, and '+(real<10?round(real,1):digits(real))+' mm would fall in an hour.'+(z>=55?' An echo this strong usually contains hail.':'')
})

sliders('#fcDopplerVars',[['Wind blows from (°)',0,355,5,250],['Wind speed (m/s)',0,50,1,20],['The beam points to (°)',0,355,5,90]],(w,s,b)=>{
 const r=Math.PI/180,seen=-s*Math.cos((w-b)*r),x=200,y=165,u=-Math.sin(w*r),v=Math.cos(w*r),bx=Math.sin(b*r),by=-Math.cos(b*r)
 $('#fcDoppler').innerHTML='<circle cx="'+x+'" cy="'+y+'" r="125" fill="none" stroke="var(--line)" stroke-width="2"/>'+svgTag(x,28,'N','muted','middle')+svgSeg(x,y,x+125*bx,y+125*by,'ink',3,'8 5')+svgArrow(x-u*s*2,y-v*s*2,x+u*s*2,y+v*s*2,'neg',5)+'<circle cx="'+x+'" cy="'+y+'" r="6" fill="var(--ink)"/>'+svgTag(380,110,'Dashed: the beam')+svgTag(380,145,'Arrow: the wind','neg')+svgTag(380,190,Math.abs(seen)<.5?'Seen: nothing':'Seen: '+round(Math.abs(seen),0)+' m/s '+(seen>0?'away':'toward'),'red')
 $('#fcDopplerRead').textContent='The radar measures '+round(Math.abs(seen),1)+' m/s '+(Math.abs(seen)<.05?'along the beam.':seen>0?'away from it.':'toward it.')+' The part of the wind across the beam, '+round(Math.abs(s*Math.sin((w-b)*r)),1)+' m/s, stays hidden.'
})

askSeries('fcSky',[
 ['Bright white in visible light. Very cold in the infrared.',0,'It reflects much light, so it is thick, and its top is cold, so it is high.'],
 ['Bright white in visible light. Almost as warm as the ground in the infrared.',1,'It is thick enough to reflect light, but its top is low and warm.'],
 ['Hardly visible by day. Cold in the infrared.',2,'It lets most light through but is high and cold. The real top is even colder than it looks, because warm ground shines through.'],
 ['It is night. The visible channel is black, and the infrared shows nothing unusual. Yet the airport reports fog.',1,'Fog has almost the temperature of the ground. Forecasters compare two infrared channels to find it at night.'],
 ['Dark in visible light and warm in the infrared.',3,'Nothing reflects light and the heat comes from the surface.'],
 ['Bright white and cold, but it does not move or change in any picture of the day, and rivers show as dark lines in it.',4,'Clouds move. Snow stays and shows the landscape.']
],['Thunderstorm','Fog or low cloud','Thin cirrus','Clear ground','Snow'],'What do you see?')

sliders('#fcBlendVars',[['Forecast from the last run (°C)',-10,35,1,15],['Its usual error (°C)',.5,5,.1,2],['Thermometer (°C)',-10,35,1,18],['Its usual error (°C)',.2,5,.1,1]],(b,eb,o,eo)=>{
 const err=a=>Math.sqrt(((1-a)*eb)**2+(a*eo)**2),a=eb*eb/(eb*eb+eo*eo)
 plotChart('#fcBlend',[['Error of the blend',curve(err,0,1),'red']],[0,1,0,5],'Weight of the thermometer','Usual error (°C)',[[a,err(a),'best','ink']])
 $('#fcBlendRead').textContent='Best weight for the thermometer '+round(a,2)+'. The estimate is '+round(b+a*(o-b),1)+' °C with a usual error of '+round(err(a),2)+' °C, smaller than either error alone.'+(Math.abs(o-b)>3*Math.hypot(eb,eo)?' But the two differ far more than their errors allow. A center would check or reject this reading.':'')
})

sliders('#fcGridVars',[['Width of a cell (km)',1,200,1,9],['Layers',10,150,1,137],['Days to forecast',1,15,1,10]],(d,n,t)=>{
 const cells=5.1e8/d/d*n,dt=d*1000/100,steps=t*86400/dt,work=cells*steps*1e4
 const long=s=>s<100?round(s,1)+' seconds':s<7200?round(s/60,0)+' minutes':s<172800?round(s/3600,1)+' hours':s<6e7?commas(s/86400)+' days':commas(s/3.156e7)+' years'
 $('#fcGridRead').textContent=digits(cells)+' cells. If the jet at 100 m/s may cross one cell in a step, a step lasts '+round(dt,0)+' seconds, and '+commas(steps)+' steps are needed. At 10,000 operations for each cell and step, that makes '+digits(work)+' operations. A laptop with 10¹¹ operations per second needs '+long(work/1e11)+', and a supercomputer with 10¹⁶ needs '+long(work/1e16)+'.'
})

{const day=(cloud,wet,wind)=>{
  // One box of air near the ground, 15 °C at midnight. Warm ground stirs it deeply by day. At night only the wind stirs it.
  const pts=[],dt=300;let T=15
  for(let i=0;i<=48*12;i++){
   const h=i*dt/3600;pts.push([h,T])
   const sun=Math.max(0,Math.sin((h-6)*Math.PI/12)),net=800*sun*(1-.7*cloud)-(100+5*(T-15))*(1-.8*cloud)
   const depth=net>0?800:220+80*wind,share=net>0?.9*(1-.8*wet):.8
   T+=net*share*dt/(1.2*1004*depth+5e4)
  }return pts}
 sliders('#fcDayVars',[['Cloud cover (%)',0,100,5,0],['Water in the soil (%)',0,90,5,40],['Wind at night (m/s)',0,10,.5,1]],(c,w,u)=>{
  const p=day(c/100,w/100,u),t=p.map(q=>q[1]),hi=Math.max(...t.slice(0,288)),lo=Math.min(...t.slice(0,288)),at=v=>hourOf(p[t.indexOf(v)][0])
  plotChart('#fcDay',[['This day',p,'red'],['Clear, moist soil, calm',day(0,.4,1),'neg']],[0,48,-5,35],'Hours after midnight','Temperature (°C)')
  $('#fcDayRead').textContent='Highest '+round(hi,1)+' °C at '+at(hi)+'. Lowest '+round(lo,1)+' °C at '+at(lo)+'. The day swings by '+round(hi-lo,1)+' degrees.'
 })}

// Three equations that Edward Lorenz studied in 1963, stepped with the Runge–Kutta method.
const flow=([x,y,z])=>[10*(y-x),x*(28-z)-y,x*y-8*z/3],ahead=(s,d,h)=>s.map((v,i)=>v+h*d[i])
const step=(s,h=.01)=>{const a=flow(s),b=flow(ahead(s,a,h/2)),c=flow(ahead(s,b,h/2)),d=flow(ahead(s,c,h));return s.map((v,i)=>v+h/6*(a[i]+2*b[i]+2*c[i]+d[i]))}
const path=(s,n)=>{const out=[s];for(let i=0;i<n;i++)out.push(s=step(s));return out}
{const base=path([1,3,20],500)[500],one=path(base,3000)
 sliders('#fcChaosVars',[['Error at the start: one part in ten to the power',1,10,1,3],['Show time up to',5,30,1,20]],(k,end)=>{
  const two=path([base[0]+10**-k,base[1],base[2]],3000),i=two.findIndex((s,i)=>Math.abs(s[0]-one[i][0])>5),x=a=>a.map((s,i)=>[i/100,s[0]]).filter((_,i)=>i%2===0&&i<=end*100)
  plotChart('#fcChaos',[['First run',x(one),'neg'],['Second run',x(two),'red']],[0,end,-20,20],'Time','x')
  $('#fcChaosRead').textContent='The second run starts with x larger by '+(10**-k).toFixed(k)+'. '+(i<0?'The two stay together during the whole calculation.':'The two part at time '+round(i/100,1)+'.')
 })}

{const starts=[['A quiet start',[12.7,-1,43.2]],['An uncertain start',[13.7,20.8,25.1]],['A start on the edge',[8.1,13.7,16]]]
 bank('#fcSpreadPick',starts.map(s=>s[0]),i=>{
  sliders('#fcSpreadVars',[['Error of the first measurement',.05,2,.05,.5],['Time ahead',.5,6,.1,2]],(e,t)=>{
   const r=dice(7),g=()=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r()),n=Math.round(t*100),runs=Array.from({length:40},()=>path(starts[i][1].map(v=>v+e*g()),600))
   let art=''
   const X=q=>70+530*q/600,Y=v=>171-111*v/22
   for(const v of [-20,-10,0,10,20])art+=svgSeg(70,Y(v),600,Y(v),v?'line':'muted',1)+svgTag(62,Y(v)+5,round(v,0),'muted','end')
   for(const q of runs)art+='<path d="M'+q.filter((_,j)=>j%5===0).map((s,j)=>X(j*5).toFixed(1)+' '+Y(s[0]).toFixed(1)).join('L')+'" fill="none" stroke="var(--neg)" stroke-width="1.3" stroke-opacity=".45"/>'
   art+=svgSeg(X(n),60,X(n),282,'red',3)
   for(let j=0;j<=6;j++)art+=svgTag(X(j*100),304,j,'muted','middle')
   $('#fcSpread').innerHTML=art+svgTag(12,20,'x in 40 runs','muted')+svgTag(600,334,'Time ahead','muted','end')
   const x=runs.map(q=>q[n][0]),m=x.reduce((a,b)=>a+b)/40,sd=Math.sqrt(x.reduce((a,b)=>a+(b-m)**2,0)/40),up=x.filter(v=>v>0).length
   $('#fcSpreadRead').textContent=up+' of 40 runs end above zero, so the chance is about '+commas(up*2.5)+'%. The mean is '+round(m,1)+', and the runs scatter around it by '+round(sd,1)+'.'+(up>5&&up<35&&sd>5&&x.filter(v=>Math.abs(v-m)<2).length<5?' There are two groups. Hardly any run ends near the mean.':'')
  })
 },1)}

sliders('#fcLimitVars',[['Error at the start (m/s)',.05,3,.05,1],['Doubling time of the error (days)',.5,4,.1,1.5],['The forecast is useless at (m/s)',4,16,1,10]],(e,d,l)=>{
 // Growth slows as the error comes close to that of two unrelated maps.
 const top=l*1.25,E=t=>top/(1+(top/e-1)*Math.exp(-Math.LN2*t/d)),life=e=>d*Math.log((top/e-1)/(top/l-1))/Math.LN2
 plotChart('#fcLimit',[['Error of the wind',curve(E,0,20),'red'],['Useless',[[0,l],[20,l]],'neg']],[0,20,0,20],'Days ahead','Error (m/s)',[[life(e),l,'','ink']])
 $('#fcLimitRead').textContent='This forecast is useful for '+round(life(e),1)+' days. With half the error at the start it would last '+round(life(e/2),1)+' days. '+(life(e)>12?'Do you believe in measurements this good?':'')
})

{const law=x=>10+.9*x+.022*x*x,r=dice(11),past=Array.from({length:120},()=>{const x=-10+24*(r()+r()+r())/3+2*(r()-.5);return [x,law(x)+3*(r()-.5)]}),far=Math.max(...past.map(q=>q[0]))
 const learned=x=>{const near=past.slice().sort((a,b)=>Math.abs(a[0]-x)-Math.abs(b[0]-x)).slice(0,7);return near.reduce((s,q)=>s+q[1],0)/7}
 sliders('#fcLearnVars',[['Warmth of the upper air today (°C)',-8,22,.5,5]],x=>{
  plotChart('#fcLearn',[['Law',curve(law,-8,22),'neg'],['Learned',curve(learned,-8,22,150),'red']],[-10,22,0,45],'Upper air (°C)','High at the ground (°C)',[...past.filter((_,i)=>i%3===0).map(([a,b])=>[a,b,'','muted']),[x,learned(x),'','red'],[x,law(x),'','ink']])
  $('#fcLearnRead').textContent='The learned rule expects '+round(learned(x),1)+' °C. The law gives '+round(law(x),1)+' °C. '+(x>far?'No day in the 120 days of the past was like this one. The learned rule can only repeat the warmest days it knows.':Math.abs(learned(x)-law(x))<1.2?'Many past days were similar, and both agree.':'Few past days were similar here, and the two differ.')
 })}

askSeries('fcWarn',[
 ['Storms with large hail are possible this afternoon in your county. None has formed yet.',0,'The ingredients are there. Know where you would go, and keep an ear on the news.'],
 ['Radar shows strong rotation 15 km west of your town, and it is moving toward you.',1,'It is about to happen here. Go to the lowest floor, away from windows, now.'],
 ['Rain of 80 mm has fallen upstream, and the creek near the road is rising fast.',1,'A flood is under way. Move to higher ground and stay off the road.'],
 ['A hurricane may reach the coast in about two days.',0,'There is time to prepare: supplies, windows, the route out. If an official tells you to leave, leave.'],
 ['Light snow, 2 cm, will make roads slippery during the morning commute.',2,'It is a nuisance and calls for care, but it does not threaten most people’s lives.']
],['Watch','Warning','Advisory'],'Which message fits?')

{const kinds=[p=>p,p=>.5+(p-.5)*.45,p=>Math.max(0,Math.min(1,.5+(p-.5)*1.7)),()=>.3],names=['Honest','Too sure of itself','Too timid','Always 30%']
 bank('#fcTrustPick',names,i=>sliders('#fcTrustVars',[['Number of forecasts',50,5000,50,300]],n=>{
  const r=dice(5+i),count=Array(11).fill(0),rain=Array(11).fill(0);let b=0,wet=0
  for(let j=0;j<n;j++){const k=i===3?3:Math.floor(r()*11),p=k/10,o=r()<kinds[i](p)?1:0;count[k]++;rain[k]+=o;b+=(p-o)**2;wet+=o}
  const pts=count.map((c,k)=>[k/10,c?rain[k]/c:NaN]).filter(q=>Number.isFinite(q[1])),base=wet/n
  plotChart('#fcTrust',[['Honest line',[[0,0],[1,1]],'neg'],['This forecaster',pts,'red']],[0,1,0,1],'Announced chance','Share of days with rain',pts.map(q=>[...q,'','red']))
  $('#fcTrustRead').textContent='Brier score '+round(b/n,3)+'. A constant forecast of the average, '+round(100*base,0)+'%, would score '+round(base*(1-base),3)+'. '+['The points lie close to the line. With few forecasts they scatter, even though this forecaster is honest.','When this forecaster says 90%, it rains far less often, and after 10% it rains far more often.','This forecaster knows more than the numbers admit. After 70% it rains nearly always.','The announced chance is right on average, but it never tells one day from another.'][i]
 }))}

sliders('#fcCostVars',[['Cost of protecting',1,100,1,30],['Damage without protection',10,200,5,100],['Damage that remains with it',0,100,5,0],['Chance of rain (%)',0,100,1,40]],(c,l,q,p)=>{
 q=Math.min(q,l);const yes=x=>c+x*q,no=x=>x*l,x=p/100,limit=l>q?c/(l-q):9
 plotChart('#fcCost',[['Protect',[[0,yes(0)],[1,yes(1)]],'neg'],['Do nothing',[[0,0],[1,no(1)]],'red']],[0,1,0,200],'Chance of rain','Average cost',[[x,Math.min(yes(x),no(x)),'','ink']])
 $('#fcCostRead').textContent='Protecting costs '+round(yes(x),1)+' on average, doing nothing '+round(no(x),1)+'. '+(yes(x)<no(x)?'Protect.':'Do nothing.')+(limit<=1?' The turning point is a chance of '+round(100*limit,0)+'%.':' Protection never pays here.')
})

askSeries('fcSign',[
 ['The wind turns from southwest to northwest within ten minutes. The dew point falls from 14 to 5 °C, and the pressure begins to rise.',1,'Dry, cold air has arrived and stays. The rising pressure shows that heavy air is flowing in.'],
 ['It has rained steadily for five hours at 6 °C. Now it only drizzles, it is 12 °C, and the wind has turned from southeast to south.',0,'Warm moist air has reached the ground. The rain fell ahead of the front, where that air slid up over the cold air.'],
 ['On a hot afternoon a cool gust arrives and the temperature falls by 9 degrees. Half an hour later it rains hard. After two hours it is warm and humid again.',2,'Rain has cooled the air below a storm, and this air ran ahead of it. The air of the region has not changed.'],
 ['On a sunny day at the coast, the wind turns at 13:00 and blows from the water. It becomes 4 degrees cooler and more humid. The pressure does not change.',3,'The land has warmed and draws in air from the sea. At night the wind will turn again.'],
 ['The Sun has just set, and the sky is clear. The temperature falls by 6 degrees in three hours. The dew point and the pressure stay the same.',4,'The ground loses heat to the clear sky. No new air has come, as the steady dew point shows.']
],['Warm front','Cold front','Outflow of a storm','Sea breeze','Nothing but evening'],'Choose an explanation.')

sliders('#fcMissVars',[['The band is misplaced by (km)',0,150,5,40],['Width of the rain band (km)',20,100,5,40],['Neighborhood (km)',10,150,10,50]],(d,w,n)=>{
 const band=(x,m,s,top)=>top*Math.exp(-(((x-m)/s)**2)/2),s=w/2.35,b=60,x=Array.from({length:401},(_,i)=>i),real=x.map(x=>band(x,180,s,20)),sharp=x.map(x=>band(x,180+d,s,20)),wide=Math.hypot(s,b),soft=x.map(x=>band(x,180,wide,20*s/wide))
 const err=(a,b)=>Math.sqrt(a.reduce((q,v,i)=>q+(v-b[i])**2,0)/a.length)
 const heavy=a=>a.map((_,i)=>{let q=0;for(let j=i-n;j<=i+n;j++)if(a[j]>10)q++;return q/(2*n+1)})
 const score=(a,b)=>{a=heavy(a);b=heavy(b);return 1-a.reduce((q,v,i)=>q+(v-b[i])**2,0)/a.reduce((q,v,i)=>q+v*v+b[i]**2,0)}
 plotChart('#fcMiss',[['Rain',real.map((v,i)=>[i,v]),'ink'],['Sharp',sharp.map((v,i)=>[i,v]),'red'],['Blurred',soft.map((v,i)=>[i,v]),'neg']],[0,400,0,24],'Distance (km)','Rain (mm)')
 const a=err(real,sharp),c=err(real,soft)
 $('#fcMissRead').textContent='Point by point, the error is '+round(a,2)+' mm for the sharp forecast and '+round(c,2)+' mm for the blurred one, so '+(Math.abs(a-c)<.01?'it is a tie':a<c?'the sharp forecast wins':'the blurred forecast wins')+'. For heavy rain within '+n+' km of each point, the scores are '+round(score(sharp,real),2)+' and '+round(score(soft,real),2)+'.'
})

sliders('#fcDiceVars',[['Chance of the favored season (%)',34,70,1,50],['Years',5,60,1,30]],(p,n)=>{
 const r=dice(21),runs=Array.from({length:200},()=>{let m=0;return [0,...Array.from({length:n},()=>m+=r()<p/100?2:-1)]}),good=runs.filter(q=>q[n]>0).length,mean=n*(3*p/100-1),top=Math.max(20,Math.ceil(n*.09)*10)
 plotChart('#fcDice',[['',runs[0].map((v,i)=>[i,v]),'muted'],['On average',[[0,0],[n,mean]],'red'],['Four companies',runs[1].map((v,i)=>[i,v]),'muted'],['',runs[2].map((v,i)=>[i,v]),'neg'],['',runs[3].map((v,i)=>[i,v]),'ink']],[0,n,-top/2,top],'Years','Balance')
 $('#fcDiceRead').textContent='On average the company gains '+round(mean,1)+' units in '+n+' years. In 200 such histories, '+round(good/2,0)+'% end with a gain.'
})

sliders('#fcRiverVars',[['Rain (mm)',5,150,5,60],['Duration (hours)',1,24,1,6],['Share that runs off (%)',5,95,5,30],['Time to pass each store (hours)',1,12,1,4]],(P,d,s,k)=>{
 let a=0,b=0;const pts=[],dt=.05
 for(let i=0;i<=960;i++){const t=i*dt,q=t<d?P/d*s/100:0;pts.push([t,10+b/k*200*1000/3600]);const out=a/k;a+=dt*(q-out);b+=dt*(out-b/k)}
 const top=pts.reduce((m,q)=>q[1]>m[1]?q:m),over=pts.filter(q=>q[1]>150).length*dt
 plotChart('#fcRiver',[['Flow',pts,'red'],['Banks',[[0,150],[48,150]],'neg']],[0,48,0,Math.max(200,Math.ceil(top[1]/100)*100)],'Hours after the rain began','Flow (m³ per second)',[[top[0],top[1],'','red']])
 $('#fcRiverRead').textContent=round(P*s/100*.2,1)+' million m³ run off. The river peaks at '+commas(top[1])+' m³ per second, '+round(top[0],0)+' hours after the rain began. '+(over?'It stays above its banks for about '+Math.max(1,Math.round(over))+' hours.':'It stays within its banks.')
})

sliders('#fcSnowVars',[['Average temperature (°C)',-4,4,.5,0],['Its usual error (°C)',.5,3,.5,1.5],['Average amount of water (mm)',2,40,1,12],['Its scatter (mm)',1,15,1,5]],(t,et,w,ew)=>{
 const r=dice(3),g=()=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r()),deep=[],bins=Array(13).fill(0);let sum=0
 for(let i=0;i<4000;i++){
  const T=t+et*g(),W=Math.max(0,w+ew*g()),part=Math.max(0,Math.min(1,(1.2-T)/1)),S=W*part*(T>-.5?.8:Math.min(1.8,1+.12*-T))
  deep.push(S);sum+=S;bins[S<1?0:Math.min(12,1+Math.floor(S/3))]++
 }
 const chance=n=>deep.filter(s=>s>=n).length/40,top=Math.max(...bins)/40,m=Math.ceil((top+4)/10)*10
 let g2='';const X=i=>70+530*i/13,Y=v=>282-222*v/m
 for(let i=0;i<=4;i++)g2+=svgSeg(70,Y(m*i/4),600,Y(m*i/4),'line',1)+svgTag(62,Y(m*i/4)+5,round(m*i/4,m%20?1:0),'muted','end')
 bins.forEach((b,i)=>{const h=Y(0)-Y(b/40);g2+='<rect x="'+(X(i)+2).toFixed(1)+'" y="'+Y(b/40).toFixed(1)+'" width="36" height="'+h.toFixed(1)+'" fill="var(--'+(i?i>3?'red':'neg':'muted')+')"/>'+(i%2?'':svgTag(X(i)+20,304,i===0?'none':i===12?'33+':3*(i-1),'muted','middle'))})
 $('#fcSnow').innerHTML=g2+svgTag(12,20,'Share of the nights (%)','muted')+svgTag(600,334,'Snow (cm)','muted','end')
 $('#fcSnowRead').textContent='Chance of less than 1 cm: '+round(100-chance(1),0)+'%. Chance of at least 10 cm: '+round(chance(10),0)+'%. Chance of at least 20 cm: '+round(chance(20),0)+'%. The average is '+round(sum/4000,0)+' cm.'
})

practice('#fcDrill',[
 ['A line of showers was 90 km away at 14:00 and is 60 km away at 15:00. How long after 15:00 does it arrive at the same speed?','hours',2,.02,'Divide the remaining distance by the speed.','It moves at 30 km/h, so 60 km take 2 hours.'],
 ['A radar echo returns after 0.0008 seconds. How far away is the rain? Use 300,000 km/s.','km',120,.5,'The pulse travels out and back.','300,000 × 0.0008 / 2 = 120 km.'],
 ['By what factor is Z larger at 45 dBZ than at 25 dBZ?','times',100,1,'Each 10 dBZ is a factor of ten.','20 dBZ more is 10 × 10 = 100 times.'],
 ['The last forecast says 10 °C with an error of 3 °C. A thermometer says 14 °C with an error of 1 °C. Find the best estimate.','°C',13.6,.05,'The weight of the thermometer is 9 / (9 + 1).','The weight is 0.9, and 10 + 0.9 × 4 = 13.6 °C.'],
 ['Cells are 5 km wide and the fastest wind is 80 m/s. How long may a step last for a Courant number of 1?','seconds',62.5,.5,'Divide the width in meters by the speed.','5,000 / 80 = 62.5 seconds.'],
 ['A model halves the width of its cells in both horizontal directions and keeps its layers. By what factor does the work grow, if the time step also shrinks?','times',8,.05,'Count the cells first, then the steps.','Four times the cells and twice the steps make 8 times the work.'],
 ['An error doubles every 2 days. How many times larger is it after 8 days?','times',16,.1,'Count the doublings.','8 / 2 = 4 doublings, and 2⁴ = 16.'],
 ['The forecast chances were 20%, 80% and 50%. It rained only on the second day. Find the Brier score.','Brier units',.11,.002,'Average the squares of 0.2, 0.2 and 0.5.','(0.04 + 0.04 + 0.25) / 3 = 0.11.'],
 ['In a season there were 18 hits, 6 misses and 12 false alarms. What share of the alarms was false?','%',40,.3,'Divide the false alarms by all alarms.','12 / (18 + 12) = 0.4. The probability of detection is 18 / 24 = 75%.'],
 ['Protection costs 45 and prevents a loss of 300. From what chance on does it pay?','%',15,.2,'Set the cost equal to the chance times the loss.','45 / 300 = 0.15.']
])
})();
