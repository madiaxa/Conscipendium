'use strict'
// Music. Every sound comes from the Web Audio API, and only after the reader asks for it.
;(()=>{
 const tone=(a,out,f,at,length,volume=.2,shape='triangle')=>{const o=a.createOscillator(),g=a.createGain();o.type=shape;o.frequency.value=f;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(volume,at+.012);g.gain.setTargetAtTime(0,at+length*.55,length*.18);o.connect(g).connect(out);o.start(at);o.stop(at+length+.5);return {o,g}}
 const player=k=>{let a=null,out;return ()=>{if(!a){a=k.sound();if(!a)return null;out=a.createDynamicsCompressor();const g=a.createGain();g.gain.value=.7;out.connect(g).connect(a.destination)}if(a.state==='suspended')a.resume();return {a,out}}}
 const NONE='This browser cannot make sound here.'
window.simulations.music={
'beat-maker'(k){
 const ready=player(k),tracks=['Hi-hat','Clap','Snare','Kick','Bass G','Bass F','Bass E♭','Bass C'],pitch=[98,87.31,77.78,65.41]
 const beats=[['Steady',['x-x-x-x-x-x-x-x-','','----x-------x---','x-------x-------','','','','x-------x-----x-']],['Four on the floor',['--x---x---x---x-','----x-------x---','','x---x---x---x---','------------x---','','--x---x-------x-','x---x---x-x-----']],['Offbeat',['x-xxx-xxx-xxx-xx','------------x---','----x--x-x--x---','x-x-------xx----','','----------x-----','','x--x--x---------']],['Empty',[]]]
 const grid=k.add(k.box,'div','stepper');let on=tracks.map(()=>Array(16).fill(false)),step=0,next=0,timer=0,sound=null,marks=[]
 const cells=tracks.map((name,t)=>{const row=k.add(grid,'div');k.add(row,'span','',name);return Array.from({length:16},(_,i)=>{const b=k.add(row,'button');b.type='button';b.setAttribute('aria-label',name+', step '+(i+1));b.onclick=()=>{on[t][i]=!on[t][i];show()};b.onkeydown=e=>{const d={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key];if(d){e.preventDefault();cells[(t+d[0]+8)%8][(i+d[1]+16)%16].focus()}};return b})})
 const show=()=>{cells.forEach((r,t)=>r.forEach((b,i)=>b.setAttribute('aria-pressed',String(on[t][i]))));const n=on.flat().filter(Boolean).length;box.textContent=n?n+' sounds in a bar of 16 steps. '+(on.every(r=>!r[0])?'The first beat is empty, so the bar has no clear beginning.':'A bar holds 4 beats of 4 steps.'):'Fill some squares, then press Play.'}
 const {view,panel}=k.split();const row=k.row(view),play=k.button(row,'Play',()=>timer?stop():start(),true);k.button(row,'Surprise me',()=>{const odds=[.5,.12,.2,.3,.08,.08,.1,.2];on=tracks.map((_,t)=>Array.from({length:16},(_,i)=>Math.random()<odds[t]*(i%4===0&&t===3?2.4:1)));show()})
 const speed=k.slider(view,'Beats per minute',60,180,1,104),swing=k.slider(view,'Swing',0,60,1,0,null,v=>v+'%')
 const start0=k.choice(panel,'Begin with',beats.map(b=>b[0]),i=>{on=tracks.map((_,t)=>Array.from({length:16},(_,j)=>beats[i][1][t]?.[j]==='x'));show()});const box=k.status(panel)
 const noise=(a,out,at,length,volume,high)=>{const n=a.sampleRate*length|0,b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**2;const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;f.type='highpass';f.frequency.value=high;g.gain.value=volume;s.connect(f).connect(g).connect(out);s.start(at)}
 function hit(t,at){const {a,out}=sound;if(t===0)noise(a,out,at,.05,.22,7000);if(t===1){noise(a,out,at,.13,.35,1400);noise(a,out,at+.018,.1,.25,1400)}if(t===2){noise(a,out,at,.17,.38,900);tone(a,out,185,at,.1,.22)}if(t===3){const {o}=tone(a,out,130,at,.26,.8,'sine');o.frequency.exponentialRampToValueAtTime(42,at+.13)}if(t>3)tone(a,out,pitch[t-4],at,.22,.32,'sawtooth')}
 // Notes are placed a little ahead of time, because a browser timer is not steady enough for music.
 function tick(){const a=sound.a;while(next<a.currentTime+.12){const len=15/speed.value,late=step%2?len*swing.value/100*.66:0;on.forEach((r,t)=>r[step]&&hit(t,next+late));marks.push([step,next+late]);step=(step+1)%16;next+=len}let now=-1;while(marks.length&&marks[0][1]<=a.currentTime)now=marks.shift()[0];if(now>=0)cells.forEach(r=>r.forEach((b,i)=>b.classList.toggle('now',i===now)))}
 function start(){sound=ready();if(!sound){box.textContent=NONE;return}step=0;marks=[];next=sound.a.currentTime+.06;timer=setInterval(tick,25);play.textContent='Stop'}
 function stop(){clearInterval(timer);timer=0;play.textContent='Play';cells.flat().forEach(b=>b.classList.remove('now'))}
 k.ends(stop);k.listen(document,'visibilitychange',()=>{if(document.hidden)stop()});on=tracks.map((_,t)=>Array.from({length:16},(_,j)=>beats[0][1][t][j]==='x'));show();void start0
},

'tuning-keyboard'(k){
 const ready=player(k),{view,panel}=k.split(),row='zxcvbnmasdfghjklqwertyuiop1234567890'
 let steps=12,base=220,held=new Map(),last=[]
 k.select(panel,'Equal steps in an octave',[5,7,10,12,15,17,19,22,24,31,41,53].map(x=>x+(x===12?' (piano)':x===5?' (like slendro)':x===7?' (near some Thai tunings)':'')),i=>{steps=[5,7,10,12,15,17,19,22,24,31,41,53][i];silence();build()},3)
 const hold=k.choice(panel,'A key',['Rings while pressed','Stays on'],()=>silence()),pad=k.add(view,'div','simPalette'),row1=k.row(panel)
 k.button(row1,'Major chord',()=>chord([5/4,3/2]),true);k.button(row1,'Minor chord',()=>chord([6/5,3/2]));k.button(row1,'Pure major chord',()=>{silence();[1,5/4,3/2].forEach((r,i)=>on('p'+i,base*r));last=[];box.innerHTML='These three notes stand in the exact ratios 4 : 5 : 6. Listen for the stillness.';k.after(1700,silence)});k.button(row1,'Silence',()=>silence())
 const box=k.status(panel),table=k.add(panel,'div'),near=r=>Math.round(steps*Math.log2(r)),cents=r=>1200*Math.log2(r)
 k.note(view,'Use the keys '+row.slice(0,7).toUpperCase()+' and onward, or press the squares. The red squares are the closest match for a pure major chord.')
 function on(id,f){const s=ready();if(!s){box.textContent=NONE;return}if(held.has(id))return;const o=s.a.createOscillator(),g=s.a.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,s.a.currentTime);g.gain.linearRampToValueAtTime(.14,s.a.currentTime+.02);o.connect(g).connect(s.out);o.start();held.set(id,{o,g,a:s.a});light()}
 function off(id){const h=held.get(id);if(!h)return;held.delete(id);h.g.gain.setTargetAtTime(0,h.a.currentTime,.05);h.o.stop(h.a.currentTime+.4);light()}
 const silence=()=>[...held.keys()].forEach(off),light=()=>keys.forEach((b,i)=>b.setAttribute('aria-pressed',String(held.has(i))))
 function press(i){if(held.has(i)&&hold.value){off(i);return}on(i,base*2**(i/steps));last=[...last.slice(-1),i];const c=i*1200/steps;box.innerHTML='Step <b>'+i+'</b>, '+k.round(c,0)+' cents above the lowest note, '+k.round(base*2**(i/steps),1)+' Hz.'+(last.length>1&&last[0]!==last[1]?' The distance from the note before is '+k.round(Math.abs(last[1]-last[0])*1200/steps,0)+' cents.':'')}
 function chord(rs){silence();[0,...rs.map(near)].forEach(i=>on(i,base*2**(i/steps)));k.after(1700,()=>hold.value||silence());box.innerHTML='Steps '+[0,...rs.map(near)].join(', ')+'. '+(Math.abs(near(rs[0])*1200/steps-cents(rs[0]))<4?'The third is almost pure.':'The third misses the pure one by '+k.round(Math.abs(near(rs[0])*1200/steps-cents(rs[0])),0)+' cents, so you may hear it beat.')}
 let keys=[]
 function build(){
  pad.innerHTML='';last=[];const count=Math.min(54,steps*2+1),marks=[0,near(5/4),near(3/2),steps]
  keys=Array.from({length:count},(_,i)=>{const b=k.add(pad,'button','',i%steps===0?'<b>'+i+'</b>':String(i));b.type='button';b.style.minWidth='48px';b.style.minHeight='54px';if(marks.includes(i%steps)||i===steps)b.style.borderColor='var(--red)',b.style.color='var(--red)';b.setAttribute('aria-pressed','false');b.setAttribute('aria-label','Step '+i);b.onpointerdown=e=>{e.preventDefault();b.focus();press(i)};b.onpointerup=b.onpointerleave=()=>{if(!hold.value)off(i)};b.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&!e.repeat){e.preventDefault();press(i)}};b.onkeyup=e=>{if((e.key==='Enter'||e.key===' ')&&!hold.value)off(i)};return b})
  const rows=[['Fifth 3/2',3/2],['Major third 5/4',5/4],['Minor third 6/5',6/5],['Seventh 7/4',7/4]].map(([name,r])=>{const s=near(r),d=s*1200/steps-cents(r);return '<tr><td>'+name+'</td><td>'+s+'</td><td>'+(d>0?'+':'')+k.round(d,1)+'</td></tr>'})
  table.innerHTML='<table><thead><tr><th>Pure interval</th><th>Step</th><th>Error (cents)</th></tr></thead><tbody>'+rows.join('')+'</tbody></table>';box.innerHTML='One step is <b>'+k.round(1200/steps,1)+' cents</b>. A piano step is 100 cents.'
 }
 const typed=e=>e.target.matches('input,select,textarea')||e.metaKey||e.ctrlKey||e.altKey||document.querySelector('dialog[open]')?-1:row.indexOf(e.key.toLowerCase())
 k.listen(document,'keydown',e=>{const i=e.key.length===1?typed(e):-1;if(i>=0&&i<keys.length&&!e.repeat)press(i)});k.listen(document,'keyup',e=>{const i=e.key.length===1?row.indexOf(e.key.toLowerCase()):-1;if(i>=0&&!hold.value)off(i)});k.listen(window,'blur',silence);k.ends(silence);build()
},

'interval-trainer'(k){
 const ready=player(k),all=['Minor second','Major second','Minor third','Major third','Fourth','Tritone','Fifth','Minor sixth','Major sixth','Minor seventh','Major seventh','Octave'],hints=['two neighbors on a piano','the first step of a scale','a sad beginning','a bright beginning','the start of many anthems','restless, halfway to the octave','open and hollow','a wide, dark leap','a wide, warm leap','wants to fall','almost an octave, very tense','the same note, higher']
 const {view,panel}=k.split(),sets=[[2,4,7,12],[2,3,4,5,7,12],[1,2,3,4,5,6,7,8,9,10,11,12]]
 let low=60,gap=0,done=true,right=0,asked=0,miss={}
 const level=k.choice(panel,'Intervals',['Four','Six','All twelve'],()=>build()),way=k.choice(panel,'Play the notes',['Upward','Downward','Together'])
 const row=k.row(view);k.button(row,'New interval',()=>ask(),true);const again=k.button(row,'Hear it again',()=>sing());const pad=k.add(view,'div','simChoice'),box=k.status(view),score=k.status(panel)
 const sing=()=>{const s=ready();if(!s){box.textContent=NONE;return}const f=n=>440*2**((n-69)/12),t=s.a.currentTime+.05,[a,b]=way.value===1?[low+gap,low]:[low,low+gap];tone(s.a,s.out,f(a),t,.75,.25);tone(s.a,s.out,f(b),t+(way.value===2?0:.75),.9,.25)}
 function ask(){const s=sets[level.value],hard=s.flatMap(g=>Array(1+2*(miss[g]||0)).fill(g));gap=hard[Math.random()*hard.length|0];low=55+(Math.random()*12|0);done=false;again.disabled=false;box.textContent='Which interval is it?';[...pad.children].forEach(b=>{b.disabled=false;b.style.borderColor=''});sing()}
 function pick(g,b){if(done||!gap){box.textContent='Press New interval first.';return}asked++;done=true;const ok=g===gap;if(ok){right++;miss[gap]=Math.max(0,(miss[gap]||0)-1)}else miss[gap]=Math.min(4,(miss[gap]||0)+1);b.style.borderColor=ok?'#40896d':'var(--red)';box.innerHTML=(ok?'<b>Yes.</b> ':'<b>Not quite.</b> ')+'It was the '+all[gap-1].toLowerCase()+', '+gap+(gap===1?' step':' steps')+' of the piano: '+hints[gap-1]+'.';tally()}
 const tally=()=>score.innerHTML=asked?'<b>'+right+' of '+asked+'</b> right. Intervals you miss come back more often.':'No answers yet.'
 function build(){pad.innerHTML='';gap=0;done=true;again.disabled=true;sets[level.value].forEach(g=>{const b=k.button(pad,all[g-1],()=>pick(g,b));b.className=''});box.textContent='Press New interval. Hum both notes before you answer.'}
 build();tally()
}
}
})()
