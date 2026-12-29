'use strict';
;(function(){
 // Hammond's twelve pairs of gears, from C to B. The shaft turns 20 times a second and the wheel has 16 bumps.
 const notes=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'],own=[[85,104],[71,82],[67,73],[105,108],[103,100],[84,77],[74,64],[98,80],[96,74],[88,64],[67,46],[108,70]]
 const pitch=(a,b)=>320*a/b,wanted=i=>440*2**((i-9)/12),cents=(f,g)=>1200*Math.log2(f/g)
 function closest(i){
  let best=null
  for(let a=40;a<=110;a++)for(let b=40;b<=110;b++){const e=Math.abs(cents(pitch(a,b),wanted(i)));if(!best||e<best[2]-1e-9)best=[a,b,e]}
  return best
 }
 const offered=[0,5,8,9]
 let note=0,teeth=[80,100]
 const near=(v,d)=>round(Math.abs(v),d)
 function draw(){
  const [a,b]=teeth,f=pitch(a,b),e=cents(f,wanted(note)),X=v=>310+Math.max(-1,Math.min(1,v/100))*250
  let g=svgTag(12,24,'Flat','muted')+svgTag(608,24,'Sharp','muted','end')+svgSeg(60,110,560,110,'ink',2)
  for(const v of [-100,-50,0,50,100])g+=svgSeg(X(v),v?98:74,X(v),122,v?'muted':'red',v?2:4)+svgTag(X(v),150,(v>0?'+':v<0?'−':'')+Math.abs(v),'muted','middle')
  g+='<path d="M'+X(e).toFixed(1)+' 100l-11 -24h22z" fill="var(--ink)"/>'+svgTag(600,190,'Cents from '+notes[note],'muted','end')
  $('#hmDial').innerHTML=g
  $('#hmRead').textContent='Gears with '+a+' and '+b+' teeth give '+round(f,2)+' Hz. The '+notes[note]+' should be '+round(wanted(note),2)+' Hz. '+(Math.abs(e)<1e-6?'This is exact.':'You are '+(Math.abs(e)>=100?commas(Math.abs(e)):near(e,2))+' cents too '+(e>0?'high':'low')+(Math.abs(e)>100?', more than a semitone.':Math.abs(e)<1?', which nobody would hear.':'.'))
 }
 function set(a,b){teeth=[a,b];$('#hmTeethParam0').value=a;$('#hmTeethParam1').value=b;$('#hmTeethParam0Value').textContent=a;$('#hmTeethParam1Value').textContent=b;draw()}
 sliders('#hmTeeth',[['Teeth of the driving gear',40,110,1,80],['Teeth of the driven gear',40,110,1,100]],(a,b)=>{teeth=[a,b];draw()})
 bank('#hmNote',offered.map(i=>notes[i]),i=>{note=offered[i];draw()})
 $('#hmOwn').onclick=()=>set(...own[note])
 $('#hmBest').onclick=()=>set(...closest(note).slice(0,2))

 // The nine drawbars for the key A at 220 Hz: multiple of the key and the wheel that is borrowed.
 const wheel=(i,octave)=>pitch(...own[i])*2**octave
 const bars=[[.5,wheel(9,-2)],[1.5,wheel(4,0)],[1,wheel(9,-1)],[2,wheel(9,0)],[3,wheel(4,1)],[4,wheel(9,1)],[5,wheel(1,2)],[6,wheel(4,2)],[8,wheel(9,2)]]
 const mixes=[['Only the note','008000000'],['Hollow, 00 8080 000','008080000'],['Jazz, 88 8000 000','888000000'],['With a strong fifth harmonic','006400800'],['All nine, 88 8888 888','888888888']]
 // Position 8 is full strength and each step down takes 3 decibels away.
 const level=d=>d?10**(-3*(8-d)/20):0
 let mix=3,borrowed=true,audio=null,playing=null
 const tones=()=>bars.map(([m,w],i)=>({m,f:borrowed?w:220*m,off:cents(w,220*m),d:+mixes[mix][1][i]}))
 function show(){
  const list=tones(),Y=d=>262-22*d
  let g=svgTag(12,20,'Drawbar position','muted')
  for(const d of [0,4,8])g+=svgSeg(54,Y(d),606,Y(d),d?'line':'ink',d?1:2)+svgTag(44,Y(d)+6,d,'muted','end')
  const order=list.map((t,i)=>[t,i]).sort((a,b)=>a[0].m-b[0].m)
  order.forEach(([t],k)=>{const x=84+k*61;if(t.d)g+='<rect x="'+(x-19)+'" y="'+Y(t.d)+'" width="38" height="'+(22*t.d)+'" fill="var(--'+(borrowed&&Math.abs(t.off)>5?'red':'neg')+')"/>';g+=svgTag(x,290,'×'+(t.m===.5?'½':t.m===1.5?'1½':t.m),'ink','middle')})
  $('#hmBars').innerHTML=g+svgTag(606,328,'Multiple of the key’s frequency','muted','end')
  const on=list.filter(t=>t.d),worst=on.slice().sort((a,b)=>Math.abs(b.off)-Math.abs(a.off))[0]
  $('#hmMixRead').textContent=(on.length===1?'One wheel sounds.':on.length+' wheels sound.')+' '+(!borrowed?'Every tone is an exact multiple, which no Hammond could do.':Math.abs(worst.off)<.01?'Octaves are exact, so nothing is off.':'The largest error is at ×'+(worst.m===1.5?'1½':worst.m)+'. The borrowed wheel gives '+worst.f.toLocaleString('en-US',{maximumFractionDigits:1})+' Hz where '+commas(220*worst.m)+' Hz is wanted, '+near(worst.off,1)+' cents '+(worst.off>0?'sharp.':'flat.'))
 }
 function stop(){
  if(!playing)return
  const {gain,oscs}=playing,t=audio.currentTime;playing=null
  gain.gain.cancelScheduledValues(t);gain.gain.setTargetAtTime(0,t,.02);oscs.forEach(o=>o.stop(t+.2))
 }
 function play(){
  stop()
  const Kind=window.AudioContext||window.webkitAudioContext
  if(!Kind){$('#hmMixRead').textContent='This browser cannot play the sound. The bars show the same mixture.';return}
  audio??=new Kind();audio.resume()
  const list=tones().filter(t=>t.d),sum=list.reduce((n,t)=>n+level(t.d),0),t=audio.currentTime,gain=audio.createGain()
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.14,t+.02);gain.gain.setValueAtTime(.14,t+3.8);gain.gain.linearRampToValueAtTime(0,t+4);gain.connect(audio.destination)
  const oscs=list.map(p=>{const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=p.f;g.gain.value=level(p.d)/sum;o.connect(g);g.connect(gain);o.start(t);o.stop(t+4.05);return o})
  playing={gain,oscs}
 }
 bank('#hmMix',mixes.map(m=>m[0]),i=>{mix=i;stop();show()},3)
 bank('#hmFrom',['Borrowed wheels','Exact multiples'],i=>{borrowed=!i;stop();show()})
 $('#hmPlay').onclick=play;$('#hmStop').onclick=stop
 addEventListener('pagehide',stop)
})();
