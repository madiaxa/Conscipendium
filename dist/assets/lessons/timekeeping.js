'use strict';
;(()=>{
const pi=Math.PI,rad=pi/180
const txt=(x,y,s,c='ink',size=17)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+size+'" fill="var(--'+c+')">'+s+'</text>'
const line=(a,b,x,y,c='muted',w=2)=>'<path d="M'+a+' '+b+'L'+x+' '+y+'" fill="none" stroke="var(--'+c+')" stroke-width="'+w+'"/>'
const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="var(--'+c+')"/>'
const clock=m=>Math.floor(m/60).toString().padStart(2,'0')+':'+(m%60).toString().padStart(2,'0')
sliders('#sunVars',[['Latitude north (°)',15,75,1,40],['Standard hour',7,17,.25,12],['Longitude difference (°)',-7,7,1,3],['Equation of time (min)',-16,16,1,-8]],(lat,t,d,e)=>{
 const minutes=60*t+4*d+e
 const angle=h=>Math.atan2(Math.sin(lat*rad)*Math.sin((h-12)*15*rad),Math.cos((h-12)*15*rad))
 const pos=(a,r)=>[310+r*Math.sin(a),279-r*Math.cos(a)]
 let s='<path d="M65 279 A245 245 0 0 1 555 279Z" fill="var(--soft)" stroke="var(--line)"/>'
 for(let h=6;h<=18;h++){
  const a=angle(h)
  s+=line(310,279,...pos(a,240),h===12?'ink':'muted',h===12?2:1)+txt(...pos(a,263),h)
 }
 const a=angle(minutes/60)
 $('#sunDial').innerHTML=s+line(310,279,...pos(a,235),'red',4)+circle(310,279,6,'ink')+txt(310,308,'Base of style')
 $('#sunRead').textContent='Standard '+clock(60*t)+' · Apparent '+clock(minutes)+' · Offset '+(4*d+e)+' min · Hour line '+round(a/rad,2)+'° from noon'
})
sliders('#waterVars',[['Minutes since filling',0,60,1,30]],m=>{
 const f=m/60,hs=[(1-f)**2,1-f]
 let s=''
 hs.forEach((h,i)=>{
  const x=95+i*273
  s+='<rect x="'+x+'" y="'+(259-208*h)+'" width="144" height="'+208*h+'" fill="var(--neg)" opacity=".35"/>'+line(x,51,x,259)+line(x,259,x+144,259)+line(x+144,51,x+144,259)+txt(x+72,29,i?'Constant rate':'Falling head')
  for(let j=0;j<=4;j++){
   const y=259-208*(1-j/4)**(i?1:2)
   s+=line(x+131,y,x+151,y,'ink',1.5)+txt(x+176,y+4,j*15,'muted',13)
  }
  s+=line(x,259-h*208,x+144,259-h*208,'red',3)+txt(x+72,290,round(h*100,1)+'% full')
 })
 $('#waterArt').innerHTML=s
 $('#waterRead').textContent='At minute '+m+' the draining clock reads '+round(100*hs[0],2)+'% of initial depth. A linear depth scale would report '+round((1-hs[0])*60,2)+' min elapsed.'
})
sliders('#pendVars',[['Length (mm)',960,1030,.1,994],['Amplitude (degrees)',1,15,1,5],['Gravity (m/s²)',9.78,9.84,.0001,9.8066]],(l,a,g)=>{
 const T=2*pi*Math.sqrt(l/1000/g)*(1+(a*rad)**2/16)
 $('#pendRead').textContent='Period '+round(T,6)+' s · Display gain after one day '+round((2/T-1)*86400,2)+' s · Negative gain means a slow clock.'
})
sliders('#driftVars',[['Initial offset (s)',-10,10,.1,4],['Rate error (ppm)',-40,40,.5,-10]],(x,y)=>{
 const z=x+7*y*.0864,scale=Math.ceil(Math.max(Math.abs(z),Math.abs(x),1))
 graph('#driftPlot',[['Offset',[[0,x],[7,z]],'red'],['Zero',[[0,0],[7,0]],'neg']],[0,7,-scale,scale],'Days','Seconds')
 $('#driftRead').textContent='Offset after 7 days '+round(z,4)+' s · '+(y===0?(x===0?'Always aligned':'Never aligned'):x*y<=0?'Next alignment at day '+round(Math.abs(x/(y*.0864)),3):'Moving farther apart')
})
sliders('#decayVars',[['Half-life (years)',10,10000,10,1000],['Reference counts',100,100000,100,10000],['Fraction remaining (%)',1,100,1,25]],(h,n,f)=>{
 const v=n*f/100
 $('#decayRead').textContent=v+' sample counts · '+round(Math.log2(n/v),4)+' half-lives · Age '+round(h*Math.log2(n/v),1)+' years · Approximate counting uncertainty (1σ) '+round(h/Math.LN2*Math.sqrt(1/n+1/v),1)+' years'
})
let start=.12,d=.12,T=.5,steps=0
const prob=q=>(1+Math.cos(2*pi*q))/2
function ramsey(){
 const lo=prob(d*T-.25),hi=prob(d*T+.25),err=lo-hi
 graph('#ramseyPlot',[['Probability',Array.from({length:181},(_,i)=>[(i-90)/180,prob((i-90)/180)]),'ink']],[-.5,.5,0,1],'Detuning × T','Transition')
 $('#ramseyPlot').innerHTML+=circle(66+(d*T+.25)*505,294-238*lo,7,'neg')+circle(66+(d*T+.75)*505,294-238*hi,7,'red')
 $('#ramseyRead').innerHTML='Step '+steps+' · Error '+round(d,6)+' Hz · Probe difference '+round(err,6)+'<br>Lower '+round(lo,5)+' · Upper '+round(hi,5)+' · '+(Math.abs(d)<.000001?'Within 1 μHz of center':d>0?'Reduce oscillator frequency':'Increase oscillator frequency')
}
function restart(){d=start;steps=0;ramsey()}
sliders('#ramseyVars',[['Initial error (Hz)',-.24,.24,.01,.12],['Free flight (s)',.1,1,.05,.5]],(v,t)=>{start=v;T=t;restart()})
$('#ramseyReset').onclick=restart
$('#ramseyStep').onclick=()=>{d-=.8*(prob(d*T-.25)-prob(d*T+.25))/(2*pi*T);steps++;ramsey()}
sliders('#clockEnsemble',[['C offset (ns)',-100,100,1,25],['C uncertainty (ns)',.5,20,.5,5]],(x,u)=>{
 const w=1/(u*u),sum=1.25+w
 $('#ensembleRead').textContent='Equal mean '+round((1+x)/3)+' ns · Weighted mean '+round((2-.25+w*x)/sum)+' ns · C weight '+round(100*w/sum,1)+'% · Nominal uncertainty '+round(1/Math.sqrt(sum))+' ns'
})
sliders('#ntpVars',[['Server ahead (ms)',-40,40,1,5],['Outbound delay (ms)',1,80,1,20],['Return delay (ms)',1,80,1,8],['Server work (ms)',0,100,1,3]],(offset,a,b,work)=>{
 const t1=1000,t2=t1+a+offset,t3=t2+work,t4=t1+a+b+work,est=(t2-t1+t3-t4)/2
 $('#ntpRead').innerHTML='t₁ = '+t1+' · t₂ = '+t2+' · t₃ = '+t3+' · t₄ = '+t4+' ms<br>Estimated offset '+est+' ms · True offset '+offset+' ms · Bias '+(est-offset)+' ms · Round trip '+(t4-t1-(t3-t2))+' ms'
})
const controls=['#unitName','#unitDiv','#unitDay','#unitElapsed','#unitHz'].map(s=>$(s))
let mode=0,definition=''
function convert(){
 const [name,n,day,t,f]=controls.map((el,i)=>i?Number(el.value):String(el.value).trim())
 const out=$('#unitRead'),button=$('#unitSave')
 const warn=msg=>{definition='';button.disabled=true;out.textContent=msg}
 if(controls.some(el=>String(el.value).trim()==='')||!Number.isInteger(n)||n<1||n>1e9||![day,t,f].every(Number.isFinite)||day<80000||day>90000||t<0||t>1e9||f<1||f>1e10)return warn('Enter a name, 1 to 1 billion whole divisions, day length 80,000–90,000 s, elapsed time 0–1 billion s and frequency 1–10 billion Hz.')
 if(mode&&t>day)return warn('For a variable unit, provide elapsed time within this day. Later days need their own boundaries.')
 const base=mode?day:86400,secs=base/n,cycles=f*secs,ticks=t*n/base
 const fmt=v=>String(+v.toPrecision(12))
 const lines=['Unit · '+name,'Definition · '+base+' SI seconds / '+n+' = '+fmt(secs)+' s per unit.',mode?'Observed interval only. Day zero begins at the supplied opening event. Recompute for each new pair of boundaries.':'Fixed interval. Time origin is an independent choice.','Elapsed '+t+' s = '+fmt(ticks)+' units.','Reference '+f+' Hz · '+fmt(cycles)+' oscillator cycles per unit.','The observed '+day+' s day spans '+fmt(day*n/86400)+' fixed units and '+n+' observed-day units.',cycles<1?'Several unit boundaries can fall within one oscillator cycle. A faster reference is needed to resolve them.':Number.isInteger(cycles)?'An integer divider works at this nominal rate.':'Carry the fractional cycle remainder to avoid cumulative rounding error.','Displayed numbers are rounded to 12 significant digits. Preserve the defining ratio.']
 definition=lines.join('\n')
 button.disabled=false
 out.textContent=definition
 out.style.whiteSpace='pre-line'
}
controls.forEach(el=>el.oninput=convert)
bank('#unitMode',['Fixed SI duration','Observed solar day'],i=>{mode=i;convert()})
$('#unitSave').onclick=()=>{
 if(!definition)return
 const link=document.createElement('a'),url=URL.createObjectURL(new Blob([definition+'\n'],{type:'text/plain;charset=utf-8'}))
 link.href=url;link.download='Conscipendium-time-unit.txt';link.click();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
practice('#timeQuiz',[
 ['A device runs fast by 5 ppm. How many seconds does it gain in 48 hours?','seconds',.864,.0001,'Multiply 172800 by the fractional rate.','172800 × 0.000005 = 0.864 s.'],
 ['A closed sample retains 12.5% of its parent atoms. How many half-lives have passed?','half-lives',3,0,'12.5% is one eighth.','Three halvings leave 1/8.'],
 ['A reference transmits at 100 ms. A server receives at 117 and sends at 122. The client receives at 129. Estimate server minus client time.','milliseconds',5,.001,'Average the outbound difference and the reversed return difference.','[(117−100)+(122−129)]/2 = 5 ms.'],
 ['You choose 144,000 fixed ticks per reference day. How many seconds does one tick last?','seconds',.6,.00001,'Divide the reference day by the number of ticks.','86400/144000 = 0.6 s.']
])
})();
