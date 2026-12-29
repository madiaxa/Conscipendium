'use strict';
;(function(){
 const TAU=2*Math.PI,air=343
 const line=(x,y,u,v,c='muted',w=2,dash='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="var(--'+c+')" stroke-width="'+w+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'
 const dot=(x,y,r=4,c='red')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="var(--'+c+')"/>'
 const poly=(pts,c='red',w=3,extra='')=>'<polyline fill="none" stroke="var(--'+c+')" stroke-width="'+w+'" '+extra+' points="'+pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')+'"/>'

 // Tones start only from a button, stay quiet and fade in and out.
 let audio,live=null
 function hush(){
  if(!live)return
  const {gain,oscs}=live,now=audio.currentTime;live=null
  gain.gain.cancelScheduledValues(now);gain.gain.setTargetAtTime(0,now,.02)
  oscs.forEach(o=>o.stop(now+.15))
 }
 async function tone(parts,seconds=2.5){
  hush()
  const total=parts.reduce((s,p)=>s+Math.abs(p[1]),0)
  if(!total){toast('Every part is set to zero.');return}
  try{
   audio??=new (window.AudioContext||window.webkitAudioContext)()
   if(audio.state!=='running')await audio.resume()
   const now=audio.currentTime+.03,gain=audio.createGain()
   gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.13,now+.04)
   gain.gain.setValueAtTime(.13,now+seconds-.15);gain.gain.linearRampToValueAtTime(0,now+seconds)
   gain.connect(audio.destination)
   const oscs=parts.filter(p=>p[1]).map(([f,a])=>{
    const o=audio.createOscillator(),g=audio.createGain()
    o.frequency.value=f;g.gain.value=a/total;o.connect(g);g.connect(gain);o.start(now);o.stop(now+seconds);return o
   })
   live={gain,oscs}
  }catch{live=null;toast('Sound is unavailable in this browser.')}
 }
 const leave=()=>{hush();audio?.close?.();audio=undefined}
 addEventListener('pagehide',leave)
 for(const id of ['#snModeStop','#snMixStop','#snBeatStop'])$(id).onclick=hush

 // 3.43 m of air. Displacement is exaggerated.
 sliders('#snWaveVars',[['Frequency (Hz)',100,600,10,200],['Time (% of one cycle)',0,100,1,0]],(f,pct)=>{
  const lambda=air/f,W=560,meters=3.43,k=TAU/lambda*meters/W,amp=Math.min(16,.62/k),w=TAU*pct/100
  let g=''
  for(let i=0;i<=56;i++)for(let j=0;j<5;j++){
   const x=i*10,X=30+x+amp*Math.sin(k*x-w),ring=i===28&&j===2
   g+=dot(X.toFixed(1),24+j*24,ring?5:3.4,ring?'red':'neg')+(ring?'<circle cx="'+X+'" cy="'+(24+j*24)+'" r="11" fill="none" stroke="var(--red)" stroke-width="2.5"/>':'')
  }
  // Pressure is highest where neighbors crowd together.
  g+=line(30,220,590,220,'line')+poly(Array.from({length:281},(_,i)=>[30+i*2,220+44*Math.cos(k*i*2-w)]),'red',3)
  g+='<text x="30" y="166" font-size="16" fill="var(--ink)">Pressure</text><text x="590" y="290" font-size="16" text-anchor="end" fill="var(--muted)">3.43 m of air</text>'
  $('#snWave').innerHTML=g
  $('#snWaveRead').textContent='Wavelength 343 / '+f+' = '+round(lambda,2)+' m. One cycle lasts '+round(1000/f,2)+' ms. In that time the pattern moves '+round(lambda,2)+' m to the right and each parcel of air returns to its starting place.'
 })

 sliders('#snLevelVars',[['One machine at 1 m (dBA)',60,105,1,85],['Number of machines',1,20,1,1],['Distance (m)',1,32,1,1]],(one,n,d)=>{
  const L=one+10*Math.log10(n)-20*Math.log10(d),h=8*2**((85-L)/3)
  $('#snLevelRead').textContent='Level '+round(L,1)+' dBA. '+n+(n===1?' machine adds 0.0 dB':' machines add '+round(10*Math.log10(n),1)+' dB')+' and the distance removes '+round(20*Math.log10(d),1)+' dB. The recommended daily limit at this level is '+(h>=24?'more than a full day.':h>=1?round(h,1)+' hours.':h*60>=1?round(h*60,1)+' minutes.':round(h*3600,0)+' seconds.')
 })

 let type=0,mode=[]
 const names=['String fixed at both ends','Pipe open at both ends','Pipe closed at one end']
 function modes(...v){
  mode=v
  const [cm,k]=v,L=cm/100,speed=type?air:v[2],n=type===2?2*k-1:k,f=n*speed/((type===2?4:2)*L)
  const shape=x=>type===0?Math.sin(n*Math.PI*x):type===1?Math.cos(n*Math.PI*x):Math.sin(n*Math.PI*x/2)
  const wave=s=>Array.from({length:201},(_,i)=>[60+2.5*i,100-s*58*shape(i/200)])
  let g=''
  if(type===0)g+=line(60,60,60,140,'ink',6)+line(560,60,560,140,'ink',6)
  else g+=line(60,28,560,28,'ink',4)+line(60,172,560,172,'ink',4)+(type===2?line(60,26,60,174,'ink',7):'')
  g+=line(60,100,560,100,'line',1.5)+poly(wave(1),'red',3.5)+poly(wave(-1),'neg',2.5,'stroke-dasharray="7 5"')
  const zeros=type===0?Array.from({length:n+1},(_,i)=>i/n):type===1?Array.from({length:n},(_,i)=>(i+.5)/n):Array.from({length:k},(_,i)=>2*i/n)
  g+=zeros.map(x=>dot(60+500*x,100,5,'ink')).join('')
  $('#snMode').innerHTML=g
  mode.f=f
  $('#snModeRead').textContent='Harmonic '+n+'. Wavelength '+round(speed/f,3)+' m. Frequency '+round(f,1)+' Hz. '+zeros.length+(zeros.length===1?' node':' nodes')+' marked, where the '+(type?'air':'string')+' stays still. The fundamental is '+round(f/n,1)+' Hz.'
 }
 bank('#snModeType',names,i=>{
  hush();type=i
  sliders('#snModeVars',[['Length (cm)',20,100,1,i?39:65],['Pattern number',1,6,1,1]].concat(i?[]:[['Wave speed on the string (m/s)',60,450,1,143]]),modes)
 })
 $('#snModePlay').onclick=()=>tone([[mode.f,1]])

 let mix=[]
 const recipes=[['Pure tone',[1,0,0,0,0,0]],['Sawtooth',[1,1/2,1/3,1/4,1/5,1/6]],['Square',[1,0,1/3,0,1/5,0]],['No fundamental',[0,1,.8,.6,.4,.3]]]
 bank('#snMixSet',recipes.map(r=>r[0]),i=>{
  sliders('#snMixVars',recipes[i][1].map((a,k)=>['Harmonic '+(k+1)+' · '+220*(k+1)+' Hz (%)',0,100,1,Math.round(100*a)]),(...v)=>{
   mix=v
   const wave=t=>v.reduce((s,a,k)=>s+a/100*Math.sin(TAU*(k+1)*t),0),pts=Array.from({length:401},(_,i)=>[i/200/220*1000,wave(i/200)]),m=Math.max(.5,...pts.map(p=>Math.abs(p[1])))*1.05
   graph('#snMix',[['Sum',pts,'red']],[0,2000/220,-m,m],'Time (ms)','Pressure (relative)')
   const on=v.map((a,k)=>a?k+1:0).filter(Boolean),gcd=(a,b)=>b?gcd(b,a%b):a,base=on.reduce(gcd,0)
   $('#snMixRead').textContent=on.length?'Harmonics present '+on.join(', ')+'. The shape repeats '+220*base+' times per second'+(on.includes(base)?'.':', although no tone at '+220*base+' Hz is present.'):'Silence. Raise at least one harmonic.'
  })
 },1)
 $('#snMixPlay').onclick=()=>tone(mix.map((a,k)=>[220*(k+1),a/100]))

 let pair=[440,443]
 sliders('#snBeatVars',[['First tone (Hz)',220,660,1,440],['Difference (Hz)',0,60,.5,3]],(f,d)=>{
  pair=[f,f+d]
  // The outline is exact. The rapid cycles are drawn as a filled band.
  const env=t=>Math.abs(Math.cos(Math.PI*d*t)),N=1200,up=Array.from({length:N+1},(_,i)=>[30+560*i/N,110-80*env(i/N)]),down=up.map(([x,y])=>[x,220-y]).reverse()
  $('#snBeat').innerHTML='<polygon points="'+up.concat(down).map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')+'" fill="var(--tint)" stroke="var(--red)" stroke-width="1.5"/>'+line(30,110,590,110,'muted',1)+'<text x="590" y="214" font-size="16" text-anchor="end" fill="var(--muted)">1 second</text>'
  $('#snBeatRead').textContent=round(f,1)+' Hz and '+round(f+d,1)+' Hz. '+(d===0?'The tones match, so there are no beats.':round(d,1)+(d===1?' beat':' beats')+' per second. '+(d<8?'Slow enough to count or follow.':d<=20?'A fast flutter.':'Too fast to follow, heard as roughness or as two notes.'))
 })
 $('#snBeatPlay').onclick=()=>tone(pair.map(f=>[f,1]),4)

 sliders('#snRoomVars',[['Floor length (m)',4,30,1,10],['Floor width (m)',3,20,1,8],['Ceiling height (m)',2.4,10,.1,3],['Ceiling absorption',.02,1,.01,.05],['Floor absorption',.02,1,.01,.05],['Wall absorption',.02,1,.01,.05]],(l,w,h,c,f,s)=>{
  const V=l*w*h,floor=l*w,walls=2*h*(l+w),A=floor*(c+f)+walls*s,T=.161*V/A
  $('#snRoomRead').textContent='Volume '+round(V,0)+' m³. Absorption '+round(A,1)+' m². Reverberation time '+round(T,2)+' s. '+(T<.3?'Very dead. The formula is unreliable here.':T<=.8?'Comfortable for speech.':T<=1.4?'Lively. Speech needs care.':'Speech will blur.')+(A/(2*floor+walls)>.35?' With this much absorption treat the result as rough.':'')
 })

 sliders('#snDopVars',[['Speed of the source (m/s)',0,480,1,120]],u=>{
  // Crests every 0.1 s of drawing time. One second of sound travels 260 units.
  const s=260/air,x0=u>air?520:310+u*s*.35
  let g=line(0,165,620,165,'line',1.5)
  for(let k=1;k<=12;k++){const age=k*.1;g+='<circle cx="'+(x0-u*age*s).toFixed(1)+'" cy="165" r="'+(air*age*s).toFixed(1)+'" fill="none" stroke="var(--neg)" stroke-width="2" opacity="'+(1-k*.055).toFixed(2)+'"/>'}
  if(u>air){const a=Math.asin(air/u),r=600;for(const q of [-1,1])g+=line(x0,165,x0-r*Math.cos(a),165+q*r*Math.sin(a),'red',2.5,'7 5')}
  $('#snDop').innerHTML=g+dot(x0,165,9)
  const back=440*air/(air+u)
  $('#snDopRead').textContent='A 440 Hz source at '+u+' m/s, '+round(u/air,2)+' times the speed of sound. Behind it a listener hears '+round(back,0)+' Hz. '+(u<air?'Ahead, '+round(440*air/(air-u),0)+' Hz.':u===air?'Ahead, the crests arrive all together.':'Ahead there is silence until the cone passes, at '+round(Math.asin(air/u)*180/Math.PI,1)+'° to the path.')
 })

 sliders('#snAliasVars',[['Wave (Hz)',1,20,1,7],['Samples per second',4,40,1,8]],(f,S)=>{
  const k=Math.round(f/S),alias=f-k*S,X=t=>30+560*t,Y=v=>110-80*v,sine=q=>t=>Math.sin(TAU*q*t)
  const pts=(q,n=1000)=>Array.from({length:n+1},(_,i)=>[X(i/n),Y(sine(q)(i/n))])
  let g=line(30,110,590,110,'line',1.5)+poly(pts(f),'muted',1.6)+poly(pts(alias),'red',3)
  for(let i=0;i<=S;i++)g+=dot(X(i/S).toFixed(1),Y(sine(f)(i/S)).toFixed(1),5,'ink')
  $('#snAlias').innerHTML=g
  const a=Math.abs(alias),edge=Math.abs(2*a-S)<1e-9
  $('#snAliasRead').textContent=(edge?'Exactly two samples per cycle. Every sample of this wave lands on zero, so it vanishes.':a===0?'The samples see no change at all. The wave is taken for silence.':a===f?'The samples follow the wave. It is below half the sampling rate, '+round(S/2,1)+' Hz.':'The samples are taken for a '+a+' Hz wave. The limit is '+round(S/2,1)+' Hz.')+' Gray is the true wave and red passes through the same dots.'
 })

 practice('#snPractice',[
  ['Thunder arrives 9 s after the flash. At 340 m/s, how far away was the lightning?','kilometers',3.06,.03,'Multiply speed by time, then convert meters.','340 × 9 = 3,060 m.'],
  ['Four identical fans each give 60 dB at your desk. What is the total level?','decibels',66.02,.1,'Each doubling adds about 3 dB.','Two doublings add 6 dB, so 66 dB.'],
  ['A string 0.5 m long carries waves at 200 m/s. What is its fundamental frequency?','hertz',200,.5,'Use v/(2L).','200/1.0 = 200.'],
  ['A pipe closed at one end is 0.245 m long. With sound at 343 m/s, what is its lowest frequency?','hertz',350,.5,'A quarter wavelength fits.','343/(4 × 0.245) = 350.'],
  ['You hear 4 beats per second between a 330 Hz fork and a string. Tightening the string makes the beats faster. What was the string’s frequency?','hertz',334,.01,'Tightening raises it, and the gap grew.','The string was already higher, so 330 + 4 = 334.'],
  ['A 26,000 Hz tone slips into a recorder that takes 44,100 samples per second. At what frequency does it appear?','hertz',18100,1,'Subtract from the sampling rate.','44,100 − 26,000 = 18,100.']
 ])
})();
