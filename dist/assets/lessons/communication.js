'use strict';
;(function(){
 const clock=s=>s<1?round(s*1000,0)+' ms':s<90?round(s,s<10?1:0)+' s':s<5400?round(s/60,1)+' minutes':s<172800?round(s/3600,1)+' hours':round(s/86400,1)+' days'
 // Fixed pseudo-random numbers, so that a drawing changes only when a control does.
 function dice(seed){let a=seed;return ()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
 const bell=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())

 // Towers
 sliders('#cmTowerVars',[['Distance (km)',50,800,10,230],['Distance between towers (km)',5,20,1,11],['Signals in the message',1,120,1,36],['Signals per minute',1,6,.5,2.5]],(km,gap,signs,rate)=>{
  const hops=Math.ceil(km/gap),first=hops*6,all=first+signs*60/rate,horse=km/15*3600
  $('#cmTowerRead').textContent=hops+(hops===1?' gap':' gaps')+' between towers. The first signal needs '+clock(first)+'. Feeding in '+signs+(signs===1?' signal':' signals')+' takes '+clock(signs*60/rate)+'. In all '+clock(all)+', against '+clock(horse)+' for riders who average 15 km/h with fresh horses. If each tower waited for the whole message before passing it on, it would take '+clock(hops*signs*60/rate)+'.'
 })

 // One line, or several shorter loops that each have a battery
 let split=1
 const wire={volts:40,km:100}
 function drawWire(){
  const each=wire.km/split,ohms=each*8+100,mA=1000*wire.volts/ohms,works=mA>=20,reach=(wire.volts/.02-100)/8
  let g=svgSeg(20,130,600,130,'line',2)
  for(let i=0;i<=split;i++){
   const x=60+500*i/split
   g+='<rect x="'+(x-18).toFixed(1)+'" y="88" width="36" height="42" rx="4" fill="var(--soft)" stroke="var(--ink)" stroke-width="2"/>'+svgTag(x,154,i===0?'Key':i===split?'Sounder':'Relay','ink','middle')
   if(i<split){
    const alive=works||i===0
    g+=svgSeg(x+18,70,60+500*(i+1)/split-18,70,alive?'red':'muted',alive?Math.max(1.5,Math.min(8,mA/12)):1.5,works?'':'6 5')+svgSeg(x+18,70,x+18,88,'muted')+svgSeg(60+500*(i+1)/split-18,70,60+500*(i+1)/split-18,88,'muted')
    g+=svgTag(60+500*(i+.5)/split,52,(works||i===0)?round(mA,0)+' mA':'nothing','muted','middle')
   }
  }
  $('#cmWire').innerHTML=g
  $('#cmWireRead').textContent=(split>1?split+' stretches of '+round(each,0)+' km, each with its own '+wire.volts+' V battery. ':'')+'Each loop has '+round(each,0)+' × 8 + 100 = '+commas(ohms)+' Ω and carries '+round(mA,1)+' mA. '+(works?'That is enough to move the arm, so the message arrives.':'The arm needs 20 mA and stays still. '+(split>1?'The first relay never closes.':'The message is lost.'))+' With this battery one stretch can reach '+(reach>0?commas(reach)+' km.':'no distance at all.')
 }
 sliders('#cmWireVars',[['Battery (V)',2,120,2,40],['Length of the line (km)',10,1000,10,100]],(v,km)=>{wire.volts=v;wire.km=km;drawWire()})
 const kinds=[['One long line',1],['One relay',2],['Three relays',4]]
 bank('#cmWireKind',kinds.map(k=>k[0]),i=>{split=kinds[i][1];drawWire()})

 // Morse code
 const code={A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',K:'-.-',L:'.-..',M:'--',N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..',1:'.----',2:'..---',3:'...--',4:'....-',5:'.....',6:'-....',7:'--...',8:'---..',9:'----.',0:'-----'}
 const letterOf=Object.fromEntries(Object.entries(code).map(([k,v])=>[v,k]))
 const pretty=s=>s.replaceAll('.','·').replaceAll('-','−').split('').join(' ')
 const span=s=>[...s].reduce((n,c)=>n+(c==='.'?1:3),0)+s.length-1
 const clean=s=>s.toUpperCase().replace(/[^A-Z0-9 ]/g,'').replace(/ +/g,' ').trim()
 // Units from the first dot to the end of the last sign
 const units=text=>{const words=text.split(' ').filter(Boolean);return words.reduce((n,w)=>n+[...w].reduce((m,c)=>m+span(code[c]),0)+3*(w.length-1),0)+7*Math.max(0,words.length-1)}
 let audio,playing=[],finish
 function silence(){
  clearTimeout(finish)
  playing.forEach(o=>{try{o.stop()}catch{}})
  playing=[]
 }
 addEventListener('pagehide',silence)
 function sound(text,unit){
  silence()
  const Kind=window.AudioContext||window.webkitAudioContext
  if(!Kind)return false
  audio??=new Kind()
  audio.resume?.()
  let t=audio.currentTime+.08
  const start=t
  for(const word of text.split(' ')){
   for(const c of word){
    for(const sign of code[c]){
     const o=audio.createOscillator(),g=audio.createGain(),len=unit*(sign==='.'?1:3)
     o.frequency.value=600;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.2,t+.005);g.gain.setValueAtTime(.2,t+len-.005);g.gain.linearRampToValueAtTime(0,t+len)
     o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+len+.01);playing.push(o)
     t+=len+unit
    }
    t+=2*unit
   }
   t+=4*unit
  }
  return t-start
 }
 let wpm=12
 function translate(){
  const text=clean($('#cmText').value)
  if(!text){$('#cmCode').textContent='';$('#cmCodeRead').textContent='Type letters or digits.';return}
  const n=units(text),letters=text.replaceAll(' ','').length
  $('#cmCode').textContent=text.split(' ').map(w=>[...w].map(c=>pretty(code[c])).join('   ')).join('   /   ')
  $('#cmCodeRead').textContent=letters+(letters===1?' sign, ':' signs, ')+commas(n)+' units. At '+wpm+' words per minute a dot lasts '+round(1200/wpm,0)+' ms and the message '+clock(n*1.2/wpm)+'. On average '+round(n/letters,1)+' units for each letter or digit, counting the gaps.'
 }
 $('#cmText').oninput=()=>{silence();translate()}
 sliders('#cmSpeed',[['Speed (words per minute)',5,25,1,12]],v=>{wpm=v;silence();translate()})
 $('#cmPlay').onclick=()=>{const text=clean($('#cmText').value);if(text&&sound(text,1.2/wpm)===false)$('#cmCodeRead').textContent='This browser cannot play sound. Read the signs above.'}
 $('#cmStop').onclick=silence

 // Listening practice
 const sets=[['E T A N',['E','T','A','N']],['+ I M',['E','T','A','N','I','M']],['+ S O',['E','T','A','N','I','M','S','O']],['+ R K D U',['E','T','A','N','I','M','S','O','R','K','D','U']]]
 let pool=sets[0][1],asked='',tries=0,right=0
 function offer(){
  $('#cmPick').innerHTML=pool.map(c=>'<button type="button">'+c+'</button>').join('')
  $$('#cmPick button').forEach((b,i)=>b.onclick=()=>{
   if(!asked){$('#cmHearRead').textContent='Play a letter first.';return}
   const c=pool[i];tries++
   if(c===asked){right++;$('#cmHearRead').textContent='Yes, '+c+' is '+pretty(code[c])+'. '+right+' right out of '+tries+'. Play the next one.';asked=''}
   else $('#cmHearRead').textContent='Not '+c+', which is '+pretty(code[c])+'. Listen again. '+right+' right out of '+tries+'.'
  })
 }
 bank('#cmSet',sets.map(s=>s[0]),i=>{pool=sets[i][1];asked='';offer()})
 const ask=()=>sound(asked,.1)===false?'This browser cannot play sound. Use “Show the signal.”':'Which letter was it?'
 $('#cmHear').onclick=()=>{asked=pool[Math.floor(Math.random()*pool.length)];$('#cmHearRead').textContent=ask()}
 $('#cmAgain').onclick=()=>{if(asked)$('#cmHearRead').textContent=ask()}
 $('#cmShow').onclick=()=>{$('#cmHearRead').textContent=asked?'The signal was '+pretty(code[asked])+'. Which letter is it?':'Play a letter first.'}

 // The key. A press longer than two units counts as a dash.
 let unit=240,sent='',line='',down=0,gapTimer,wordTimer
 function showKey(){
  $('#cmKeyLog').textContent=(line||'')+(sent?' '+pretty(sent):'')||' '
  $('#cmKeyRead').textContent=sent?'Current letter: '+pretty(sent)+(letterOf[sent]?', which is '+letterOf[sent]+' so far.':', which is not in the alphabet.'):line.trim()?'Received: '+line.trim()+(line.trim().endsWith('SOS')?'. Help is on its way.':''):'Nothing sent yet.'
 }
 function endLetter(){clearTimeout(gapTimer);if(sent){line+=letterOf[sent]||'?';sent=''}if(line.length>60)line=line.slice(-60);showKey()}
 function sign(s){
  clearTimeout(gapTimer);clearTimeout(wordTimer)
  if(sent.length<6)sent+=s
  showKey()
 }
 function wait(){
  gapTimer=setTimeout(endLetter,unit*3.2)
  wordTimer=setTimeout(()=>{if(line&&!line.endsWith(' '))line+=' ';showKey()},unit*9)
 }
 let hum
 function press(){
  if(down)return
  down=performance.now();clearTimeout(gapTimer);clearTimeout(wordTimer);silence()
  const Kind=window.AudioContext||window.webkitAudioContext
  if(!Kind)return
  audio??=new Kind();audio.resume?.()
  hum=audio.createOscillator();const g=audio.createGain();hum.frequency.value=600;g.gain.value=.15;hum.connect(g);g.connect(audio.destination);hum.start();playing.push(hum)
 }
 function lift(){
  if(!down)return
  const held=performance.now()-down;down=0;silence()
  sign(held>unit*2?'-':'.');wait()
 }
 const key=$('#cmKey')
 key.onpointerdown=e=>{e.preventDefault();key.focus();key.setPointerCapture?.(e.pointerId);press()}
 key.onpointerup=key.onpointercancel=lift
 key.oncontextmenu=e=>e.preventDefault()
 key.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)press()}}
 key.onkeyup=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();lift()}}
 key.onblur=lift
 $('#cmDot').onclick=()=>sign('.');$('#cmDash').onclick=()=>sign('-');$('#cmGap').onclick=endLetter
 $('#cmClear').onclick=()=>{clearTimeout(gapTimer);clearTimeout(wordTimer);sent=line='';showKey()}
 sliders('#cmKeySpeed',[['Length of a dot (ms). Choose a longer one if you are new to it.',100,500,20,240]],v=>{unit=v})

 // Undersea cable: current at the far end after a step at the near end, short-circuited receiver.
 const RC=1.2e-6
 const rise=x=>{if(x<=.004)return 0;let s=1;for(let n=1;n<200;n++){const e=Math.exp(-n*n*Math.PI*Math.PI*x);s+=2*(n%2?-1:1)*e;if(e<1e-12)break}return Math.max(0,s)}
 const pattern=[1,0,1,1,1]
 function sea(km,dot){
  const T=RC*km*km,total=dot*14,at=t=>{let y=0,last=0;for(let i=0;i<=5;i++){const v=pattern[i]||0;if(v!==last){const x=(t-(i+1)*dot)/T;if(x>0)y+=(v-last)*rise(x);last=v}}return y}
  const pts=Array.from({length:281},(_,i)=>[total*i/280,at(total*i/280)])
  // The letter is readable if the current dips clearly between the dot and the dash.
  let best=0
  const top=Math.max(...pts.map(p=>p[1]))
  for(let i=1;i<280;i++){
   const left=Math.max(...pts.slice(0,i).map(p=>p[1])),after=Math.max(...pts.slice(i+1).map(p=>p[1]))
   best=Math.max(best,Math.min(left,after)-pts[i][1])
  }
  return {T,total,pts,top,dip:top>0?best/top:0}
 }
 sliders('#cmSeaVars',[['Length of the cable (km)',50,4000,50,3200],['Length of a dot (s)',.05,6,.05,.5]],(km,dot)=>{
  const r=sea(km,dot),input=[[0,0]]
  pattern.forEach((v,i)=>{input.push([(i+1)*dot,v],[(i+2)*dot,v])});input.push([6*dot,0],[r.total,0])
  input.splice(1,0,[dot,0])
  plotChart('#cmSea',[['Received',r.pts,'red'],['Sent',input,'neg']],[0,r.total,0,1.1],'Time (s)','Strength of the current')
  const chars=60/(dot*10)
  $('#cmSeaRead').textContent=(r.dip>.15?'Readable. The current clearly falls between the dot and the dash.':r.dip>.02?'Doubtful. The dip between dot and dash is only '+round(100*r.dip,0)+'% of the peak.':'Unreadable. The dot and the dash have merged into one swell.')+' The received peak is '+round(100*r.top,r.top<.1?1:0)+'% of a steady current. The cable’s time constant is '+clock(r.T)+'. At this pace a letter takes about '+clock(dot*10)+', or '+round(chars,1)+' letters a minute. A higher voltage would stretch both curves upward and leave the dip the same share of the peak.'
 })

 // Antennas
 const bands=[['AM radio',1,'a tall broadcasting mast'],['FM radio',100,'the rod on a portable radio'],['Mobile phone',1900,'the side of a phone'],['Wi-Fi',5500,'a fingertip'],['5G millimeter wave',28000,'a grain of rice']]
 const metric=m=>m>=1000?round(m/1000,m<1e4?1:0)+' km':m>=1?round(m,m<10?2:0)+' m':m>=.01?round(m*100,1)+' cm':round(m*1000,1)+' mm'
 const MHz=f=>f>=1000?round(f/1000,1)+' GHz':f>=1?round(f,f<10?2:0)+' MHz':round(f*1000,0)+' kHz'
 function antenna(p){
  const f=10**p,wave=300/f
  let d='M40 100'
  for(let i=1;i<=200;i++)d+='L'+(40+2.7*i)+' '+(100-58*Math.sin(2*Math.PI*i/200)).toFixed(1)
  let g=svgSeg(40,100,580,100,'line',1.5)+'<path d="'+d+'" fill="none" stroke="var(--red)" stroke-width="3"/>'+svgSeg(40,178,580,178,'muted',1.5)+svgSeg(40,170,40,186,'muted')+svgSeg(580,170,580,186,'muted')+svgTag(310,200,'One wavelength, '+metric(wave),'ink','middle')
  g+=svgSeg(40,18,175,18,'neg',7)+svgTag(187,24,'Quarter-wave rod, '+metric(wave/4),'neg')
  $('#cmAnt').innerHTML=g
  const near=bands.reduce((a,b)=>Math.abs(Math.log10(b[1])-p)<Math.abs(Math.log10(a[1])-p)?b:a)
  $('#cmAntRead').textContent='300 / '+(f<1?round(f,3):f<10?round(f,2):commas(f))+' = '+metric(wave)+' at '+MHz(f)+'. The rod is '+metric(wave/4)+' long.'+(Math.abs(Math.log10(near[1])-p)<.12?' Compare '+near[2]+'.':'')
 }
 function antennaSlider(p){sliders('#cmAntVars',[['Frequency, as a power of ten of 1 MHz',-1,4.6,.02,p]],antenna)}
 bank('#cmAntPick',bands.map(b=>b[0]),i=>antennaSlider(+Math.log10(bands[i][1]).toFixed(2)),1)

 // Modulation at complex baseband. The receiver works from the noisy envelope or the noisy phase.
 let how=1,rough=0
 const speech=t=>.62*Math.sin(2*Math.PI*2*t)+.38*Math.sin(2*Math.PI*5*t+1)
 const same=(a,b)=>{const m=v=>v.reduce((s,x)=>s+x,0)/v.length,p=m(a),q=m(b);let u=0,v=0,w=0;a.forEach((x,i)=>{u+=(x-p)*(b[i]-q);v+=(x-p)**2;w+=(b[i]-q)**2});return v&&w?u/Math.sqrt(v*w):0}
 const smooth=(v,k)=>v.map((_,i)=>{let s=0,n=0;for(let j=Math.max(0,i-k);j<=Math.min(v.length-1,i+k);j++){s+=v[j];n++}return s/n})
 function broadcast(kind,noise){
  const N=1200,r=dice(11),raw=[[],[]]
  for(let i=0;i<N;i++){raw[0].push(bell(r));raw[1].push(bell(r))}
  const hiss=raw.map(v=>{const s=smooth(v,5),rms=Math.sqrt(s.reduce((a,x)=>a+x*x,0)/N);return s.map(x=>noise*x/rms*.7071)})
  const morse=t=>{const u=Math.floor(t*22)-1;return [1,0,1,1,1][u]?1:0}
  const msg=[],air=[],out=[]
  let phase=0,last=0,turn=0
  for(let i=0;i<N;i++){
   const t=i/N,m=kind?speech(t):morse(t)
   msg.push(m)
   const height=kind===0?m:kind===1?1+.75*m:1
   if(kind===2)phase+=2*Math.PI*38*m/N
   const re=height*Math.cos(phase)+hiss[0][i],im=height*Math.sin(phase)+hiss[1][i],angle=2*Math.PI*60*t
   air.push(re*Math.cos(angle)-im*Math.sin(angle))
   if(kind===2){const now=Math.atan2(im,re);let step=now-last;step-=2*Math.PI*Math.round(step/(2*Math.PI));last=now;turn=step*N/(2*Math.PI*38);out.push(i?turn:0)}
   else out.push(Math.hypot(re,im))
  }
  const got=smooth(out,kind===0?8:14)
  return {msg,air,got,match:same(msg,got)}
 }
 function drawMod(){
  const r=broadcast(how,rough),row=(v,mid,size,color,w)=>{const lo=Math.min(...v),hi=Math.max(...v),c=(lo+hi)/2,h=Math.max(.2,(hi-lo)/2);return '<path d="M'+v.map((y,i)=>(20+580*i/(v.length-1)).toFixed(1)+' '+(mid-size*(y-c)/h).toFixed(1)).join('L')+'" fill="none" stroke="var(--'+color+')" stroke-width="'+w+'"/>'}
  $('#cmMod').innerHTML=svgTag(20,20,'The message')+row(r.msg,68,34,'ink',3)+svgTag(20,132,'The wave in the air')+row(r.air,206,58,'neg',1.5)+svgTag(20,290,'What the receiver recovers')+row(r.got,342,36,'red',3)
  const pct=Math.max(0,Math.round(100*r.match))
  $('#cmModRead').textContent=['The carrier is on or off.','The outline of the wave follows the voice.','The height stays constant and the waves crowd together or spread out.'][how]+' '+(rough?'With noise at '+round(100*rough,0)+'% of the carrier’s height, the':'Without noise the')+' recovered message agrees with the original to '+pct+' points out of 100. '+(pct>95?'You would hardly notice a difference.':pct>80?'You would hear it with hiss or errors.':'Little of it could be understood.')
 }
 bank('#cmModKind',['On or off','AM','FM'],i=>{how=i;drawMod()},1)
 sliders('#cmModVars',[['Noise (% of the carrier’s height)',0,100,5,0]],v=>{rough=v/100;drawMod()})

 // Tuned circuit
 const stations=[[600,'600'],[900,'900'],[1200,'1200']]
 sliders('#cmTuneVars',[['Capacitor C (pF)',60,500,1,200],['Quality factor Q',5,150,5,60]],(pF,Q)=>{
  const f0=1/(2*Math.PI*Math.sqrt(180e-6*pF*1e-12))/1000,gain=f=>1/Math.sqrt(1+(Q*(f/f0-f0/f))**2)
  plotChart('#cmTune',[['Response',Array.from({length:241},(_,i)=>[400+i*5,gain(400+i*5)]),'red']],[400,1600,0,1.05],'Frequency (kHz)','Current, compared with the greatest',stations.map(([f,n])=>[f,gain(f),n,'neg']))
  const order=stations.map(([f])=>[f,gain(f)]).sort((a,b)=>b[1]-a[1]),lead=order[0][1]/order[1][1]
  $('#cmTuneRead').textContent='The circuit is tuned to '+commas(f0)+' kHz. The station at '+commas(order[0][0])+' kHz is strongest, at '+round(100*order[0][1],0)+'% of the greatest response and '+round(lead,1)+' times the next one, '+commas(order[1][0])+' kHz. '+(order[0][1]>.7&&lead>10?'You hear it clearly.':order[0][1]>.7?'You hear it with '+commas(order[1][0])+' kHz murmuring behind it.':'You are between stations or not quite on one.')
 })

 // Constellations
 const grids=[[1,'2 dots'],[2,'4 dots'],[4,'16 dots'],[6,'64 dots']]
 let per=2,ratio=15
 function dots(bits){
  if(bits===1)return [[-1,0],[1,0]]
  const n=2**(bits/2),raw=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++)raw.push([2*i-n+1,2*j-n+1])
  const s=Math.sqrt(raw.reduce((a,[x,y])=>a+x*x+y*y,0)/raw.length)
  return raw.map(([x,y])=>[x/s,y/s])
 }
 function receive(bits,dB,count=600){
  const list=dots(bits),r=dice(5),sd=Math.sqrt(10**(-dB/10)/2),seen=[]
  let wrong=0
  for(let i=0;i<count;i++){
   const k=Math.floor(r()*list.length),x=list[k][0]+sd*bell(r),y=list[k][1]+sd*bell(r)
   let near=0,d=1e9;list.forEach(([u,v],j)=>{const e=(u-x)**2+(v-y)**2;if(e<d){d=e;near=j}})
   if(near!==k)wrong++
   seen.push([x,y,near!==k])
  }
  return {list,seen,wrong,count}
 }
 function drawCon(){
  const r=receive(per,ratio),X=x=>310+x*88,Y=y=>165-y*88
  let g=svgSeg(150,165,470,165,'line',1.5)+svgSeg(310,8,310,322,'line',1.5)
  for(const [x,y,bad] of r.seen)if(Math.abs(x)<1.8&&Math.abs(y)<1.8)g+=bad?'<path d="M'+(X(x)-4).toFixed(1)+' '+(Y(y)-4).toFixed(1)+'l8 8m0 -8l-8 8" stroke="var(--red)" stroke-width="2.2"/>':'<circle cx="'+X(x).toFixed(1)+'" cy="'+Y(y).toFixed(1)+'" r="2.4" fill="var(--neg)" opacity=".7"/>'
  for(const [x,y] of r.list)g+='<circle cx="'+X(x).toFixed(1)+'" cy="'+Y(y).toFixed(1)+'" r="5" fill="var(--paper)" stroke="var(--ink)" stroke-width="2.2"/>'
  g+=svgTag(16,30,'Rings: allowed')+svgTag(16,54,'Dots: read rightly','neg')+svgTag(16,78,'Crosses: misread','red')
  $('#cmCon').innerHTML=g
  const share=r.wrong/r.count
  $('#cmConRead').textContent=per+(per===1?' bit':' bits')+' for each symbol. The signal is '+(ratio===0?'as strong as':round(10**(ratio/10),ratio<10?1:0)+' times as strong as')+' the noise. '+r.wrong+' of '+r.count+' symbols were misread, '+round(100*share,1)+'%. '+(share===0?'There may be room for more dots.':share<.05?'Error correction can repair this.':'Too many errors. Use fewer dots.')
 }
 bank('#cmConKind',grids.map(g=>g[1]),i=>{per=grids[i][0];drawCon()},1)
 sliders('#cmConVars',[['Signal-to-noise ratio (dB)',0,30,1,15]],v=>{ratio=v;drawCon()})

 // Shannon's limit
 const paths=[['Telephone line',3100,30],['Mobile channel, 20 MHz',20e6,20],['Wi-Fi channel, 80 MHz',80e6,25],['Deep-space link, 1 MHz',1e6,-10]]
 let band=paths[0]
 const rateText=b=>b>=1e9?round(b/1e9,2)+' Gbit/s':b>=1e6?round(b/1e6,b<1e7?2:0)+' Mbit/s':b>=1e3?round(b/1e3,1)+' kbit/s':round(b,0)+' bit/s'
 const perHertz=dB=>Math.log2(1+10**(dB/10))
 function capacity(dB){
  const C=band[1]*perHertz(dB)
  plotChart('#cmCap',[['Limit',Array.from({length:111},(_,i)=>[-15+i*.5,perHertz(-15+i*.5)]),'red']],[-15,40,0,14],'Signal-to-noise ratio (dB)','Bits per second for each hertz',[[dB,perHertz(dB),round(perHertz(dB),2),'ink']])
  $('#cmCapRead').textContent=band[0].split(',')[0]+' with '+(band[1]>=1e6?round(band[1]/1e6,0)+' MHz':commas(band[1])+' Hz')+'. At '+round(dB,0)+' dB the signal is '+(dB<0?round(10**(dB/10),2):commas(10**(dB/10)))+' times the noise. The limit is '+round(perHertz(dB),2)+' bits per second for each hertz, or '+rateText(C)+'. A photo of 3 MB would need at least '+clock(24e6/C)+'.'+(dB<0?' The signal is weaker than the noise, and still the limit is not zero.':'')
 }
 bank('#cmCapPick',paths.map(p=>p[0].split(',')[0]),i=>{band=paths[i];sliders('#cmCapVars',[['Signal-to-noise ratio (dB)',-15,40,1,band[2]]],capacity)})

 practice('#cmPractice',[
  ['Four lamps are each on or off. How many different messages can they show at one time?','messages',16,.01,'Each lamp doubles the number.','2 × 2 × 2 × 2 = 16.'],
  ['A telegraph loop has 760 Ω and needs 25 mA. What voltage is required?','volts',19,.05,'Multiply current by resistance. 25 mA is 0.025 A.','0.025 × 760 = 19.'],
  ['How many units does the Morse letter R (dot dash dot) take, without the gap after it?','units',7,.01,'Add 1, 3 and 1, and the two gaps between them.','1 + 1 + 3 + 1 + 1 = 7.'],
  ['A station broadcasts at 150 MHz. How long is a quarter-wave rod?','centimeters',50,.5,'Find the wavelength first. It is 300 divided by the megahertz.','300 / 150 = 2 m, and a quarter of that is 50 cm.'],
  ['You move from 2 km to 10 km from a transmitter. By what factor does the received power fall?','times',25,.01,'Square the ratio of the distances.','(10 / 2)² = 25.'],
  ['A channel of 10 MHz has S/N = 63. What is its capacity?','Mbit/s',60,.1,'Work out log₂(64).','2⁶ = 64, so log₂ 64 = 6 and 10 × 6 = 60.']
 ])
})();
