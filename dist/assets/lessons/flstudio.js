'use strict';
;(function(){
// BEGIN CORE
// The song. Pitches are MIDI numbers and times are steps, 16 to a bar. FL Studio calls number 60 C5.
const keys=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'],called=n=>keys[n%12]+Math.floor(n/12)
const bars=[
 {quality:' major',root:0,chord:[60,64,67],bass:36,tune:[76,79,76]},
 {quality:' major',root:7,chord:[59,62,67],bass:43,tune:[74,76,74]},
 {quality:' minor',root:9,chord:[60,64,69],bass:45,tune:[72,74,76]},
 {quality:' major',root:5,chord:[60,65,69],bass:41,tune:[72,69,72]}
]
const bassTimes=[[0,8],[8,2],[10,6]],tuneTimes=[[0,4],[4,2],[6,6]]
const readRow=s=>[...s].map(c=>c==='x'),beats=[
 ['The beat of this song',['x.......x.x.....','....x.......x...','x.x.x.x.x.x.x.x.']],
 ['Kick on every beat',['x...x...x...x...','....x.......x...','..x...x...x...x.']],
 ['Half as many claps',['x.....x...x.....','........x.......','x.x.x.x.x.x.x.x.']],
 ['Empty',['................','................','................']]
]
// Notes that start in one step of the four bars: [voice, pitch, length in steps].
function notesAt(step,part,first=0,up=0){
 const bar=bars[(Math.floor(step/16)+first)%4],at=step%16
 if(part==='chords')return at?[]:bar.chord.map(n=>['chords',n+up,16])
 if(part==='bass')return bassTimes.filter(t=>t[0]===at).map(t=>['bass',bar.bass+up,t[1]])
 return tuneTimes.flatMap((t,i)=>t[0]===at?[['melody',bar.tune[i]+up,t[1]]]:[])
}
const drumsAt=(step,rows)=>rows.flatMap((row,i)=>row[step%16]?[[['kick','clap','hat'][i],0,1]]:[])
const height=db=>10**(db/20),level=h=>20*Math.log10(h)
const clock=s=>Math.floor(Math.round(s)/60)+' min '+String(Math.round(s)%60).padStart(2,'0')+' s'
// END CORE
const songBeat=beats[0][1].map(readRow),parts=['drums','chords','bass','melody'],title=s=>s[0].toUpperCase()+s.slice(1)

// One player for the whole page. "at" lists the sounds of a step. Without an end the player repeats.
let audio,out,timer=null,noise,lights=[]
function stop(){
 clearInterval(timer);timer=null
 lights.forEach(clearTimeout);lights=[];mark(-1)
 if(out){out.disconnect();out=null}
}
function sound(at,[voice,pitch,long],step){
 const g=audio.createGain(),drum=voice==='kick'||voice==='clap'||voice==='hat'
 g.connect(out)
 if(voice==='clap'||voice==='hat'){
  const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),end=voice==='hat'?.05:.16
  src.buffer=noise;filter.type=voice==='hat'?'highpass':'bandpass';filter.frequency.value=voice==='hat'?7000:1700
  g.gain.setValueAtTime(voice==='hat'?.12:.5,at);g.gain.exponentialRampToValueAtTime(.0001,at+end)
  src.connect(filter);filter.connect(g);src.start(at);src.stop(at+end)
  return
 }
 const o=audio.createOscillator(),end=drum?.25:long*step,loud={kick:.8,chords:.09,bass:.3,melody:.16}[voice]
 o.type={kick:'sine',chords:'triangle',bass:'triangle',melody:'square'}[voice]
 if(drum){o.frequency.setValueAtTime(140,at);o.frequency.exponentialRampToValueAtTime(48,at+.12)}
 else o.frequency.value=440*2**((pitch-69)/12)
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(loud,at+.008)
 if(!drum)g.gain.exponentialRampToValueAtTime(loud*.45,at+end*.85)
 g.gain.exponentialRampToValueAtTime(.0001,at+end)
 if(voice==='melody'){const f=audio.createBiquadFilter();f.type='lowpass';f.frequency.value=1800;o.connect(f);f.connect(g)}else o.connect(g)
 o.start(at);o.stop(at+end+.02)
}
async function play(at,tempo,end=()=>0,light=false){
 stop()
 try{
  audio??=new (window.AudioContext||window.webkitAudioContext)()
  if(audio.state!=='running')await audio.resume()
 }catch{toast('Sound is unavailable in this browser.');return}
 stop()
 if(!noise){noise=audio.createBuffer(1,audio.sampleRate/4,audio.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 out=audio.createGain();out.gain.value=.6;out.connect(audio.destination)
 let next=audio.currentTime+.08,step=0
 timer=setInterval(()=>{
  if(next<audio.currentTime-.5)next=audio.currentTime+.05
  while(next<audio.currentTime+.15){
   const last=end(),long=15/tempo()
   if(last&&step>=last){if(audio.currentTime>next)stop();return}
   at(step).forEach(s=>sound(next,s,long))
   if(light&&!reduceMotion()){const s=step%16;lights=lights.slice(-8);lights.push(setTimeout(()=>mark(s),Math.max(0,next-audio.currentTime)*1000))}
   next+=long;step++
  }
 },40)
}
addEventListener('pagehide',()=>{stop();audio?.close?.();audio=undefined;noise=undefined})
for(const id of ['Hear','Beat','Key','Plan'])$('#fs'+id+'Stop').onclick=stop

// The parts, alone and together.
let heard=1
const hearing=[['drums'],['chords'],['bass'],['melody'],parts]
function drawParts(){
 const on=hearing[heard],X=s=>76+s*8.3,Y=n=>232-(n-36)*4.6
 let g=''
 for(let b=0;b<=4;b++)g+=svgSeg(X(b*16),20,X(b*16),320,b%4?'line':'muted',b%4?2:1)
 for(let b=0;b<4;b++)g+=svgTag(X(b*16)+6,18,'bar '+(b+1),'muted')
 for(const n of [36,48,60,72])g+=svgSeg(70,Y(n),X(64),Y(n),'line',1)+svgTag(62,Y(n)+6,called(n),'muted','end')
 g+=svgTag(62,292,'drums','muted','end')
 for(let s=0;s<64;s++){
  for(const part of ['chords','bass','melody'])if(on.includes(part))for(const [,n,long] of notesAt(s,part))g+='<rect x="'+(X(s)+1).toFixed(1)+'" y="'+(Y(n)-4).toFixed(1)+'" width="'+(long*8.3-3).toFixed(1)+'" height="8" rx="2" fill="var(--'+{chords:'neg',bass:'ink',melody:'red'}[part]+')"/>'
  if(on.includes('drums'))songBeat.forEach((row,i)=>{if(row[s%16])g+='<rect x="'+(X(s)+1).toFixed(1)+'" y="'+(302-i*18)+'" width="6" height="12" fill="var(--'+['ink','red','muted'][i]+')"/>'})
 }
 $('#fsHearPlot').innerHTML=g
 $('#fsHearRead').innerHTML=[
  '<b>Drums.</b> One bar, played four times. The lowest row is the kick, the middle row the clap and the upper row the hat.',
  '<b>Chords.</b> Four stacks of three notes: C major, G major, A minor and F major. Each lasts one bar.',
  '<b>Bass.</b> One low note at a time: C, G, A and F. Each is played three times in its bar.',
  '<b>Melody.</b> Three notes in each bar, always in the same rhythm, and then a rest.',
  '<b>Everything.</b> The melody lies on top, the chords in the middle and the bass far below. Only the A5 in bar 4 belongs to both the melody and its chord.'
 ][heard]
}
bank('#fsHearPick',['Drums','Chords','Bass','Melody','Everything'],i=>{heard=i;drawParts()},1)
$('#fsHearPlay').onclick=()=>play(s=>hearing[heard].flatMap(p=>p==='drums'?drumsAt(s,songBeat):notesAt(s,p)),()=>96,()=>64)

// The drum machine. Eight steps stand on a line so that a phone can show them.
let rows=beats[0][1].map(readRow),pace=96
const drums=['Kick','Clap','Hat']
$('#fsBeatGrid').innerHTML=drums.map((name,r)=>'<p style="margin:12px 0 4px"><strong>'+name+'</strong></p><div class="bank" style="display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:5px" role="group" aria-label="'+name+', sixteen steps">'+rows[r].map((_,i)=>'<button type="button" data-fs="'+r+' '+i+'" aria-pressed="false" aria-label="'+name+', step '+(i+1)+'" style="min-width:0;padding-inline:0">'+(i+1)+'</button>').join('')+'</div>').join('')
const cells=$$('#fsBeatGrid button')
function mark(step){cells.forEach((b,i)=>{b.style.boxShadow=i%16===step?'0 0 0 3px var(--ink)':''})}
function drawBeat(){
 cells.forEach((b,i)=>{const on=rows[Math.floor(i/16)][i%16];b.setAttribute('aria-pressed',String(on));b.style.background=on?'var(--red)':'';b.style.color=on?'var(--paper)':''})
 const list=r=>rows[r].map((on,i)=>on?i+1:0).filter(Boolean),said=drums.map((n,r)=>list(r).length?n+' on '+list(r).join(', ')+'.':'No '+n.toLowerCase()+'.').join(' ')
 $('#fsBeatRead').innerHTML=rows.flat().some(Boolean)?'<b>'+said+'</b> At '+pace+' bpm a step lasts '+round(15000/pace,0)+' ms and the bar '+round(240/pace,2)+' s.':'<b>Every step is off.</b> Click a number to place a hit.'
}
cells.forEach((b,i)=>b.onclick=()=>{const r=Math.floor(i/16);rows[r][i%16]=!rows[r][i%16];$$('#fsBeatSet button').forEach(x=>x.setAttribute('aria-pressed','false'));drawBeat()})
bank('#fsBeatSet',beats.map(b=>b[0]),i=>{rows=beats[i][1].map(readRow);drawBeat()})
sliders('#fsBeatVars',[['Tempo (bpm)',60,180,1,96]],v=>{pace=v;drawBeat()})
$('#fsBeatPlay').onclick=()=>play(s=>drumsAt(s,rows),()=>pace,()=>0,true)

// Another key or another first chord.
let first=0,up=0
const chordName=(bar,up)=>keys[(bar.root+up+12)%12]+bar.quality
function drawKey(){
 const order=[0,1,2,3].map(i=>bars[(i+first)%4])
 $('#fsKeyRead').innerHTML='<b>'+order.map(b=>chordName(b,up)).join(', ')+'.</b> '+(up?'Everything is '+Math.abs(up)+(Math.abs(up)===1?' row ':' rows ')+(up>0?'higher':'lower')+' than on this page.':'These are the pitches on this page.')+order.map((b,i)=>'<br>Bar '+(i+1)+': chord '+b.chord.map(n=>called(n+up)).join(' ')+' · bass '+called(b.bass+up)+' · melody '+b.tune.map(n=>called(n+up)).join(' ')).join('')
}
bank('#fsKeyPick',['Begin on chord 1','Begin on chord 3, the minor one','Begin on chord 4'],i=>{first=[0,2,3][i];drawKey()})
sliders('#fsKeyVars',[['Rows up or down',-6,6,1,0]],v=>{up=v;drawKey()})
$('#fsKeyPlay').onclick=()=>play(s=>[...drumsAt(s,songBeat),...['chords','bass','melody'].flatMap(p=>notesAt(s,p,first,up))],()=>96,()=>64)

// The plan of the song.
const sections=[['Intro',4,'chords'],['Verse',8,'drums chords bass'],['Chorus',8,'drums chords bass melody'],['Break',4,'chords melody'],['Chorus',8,'drums chords bass melody'],['Ending',4,'chords bass']]
const places=sections.map((s,i)=>sections.slice(0,i).reduce((n,x)=>n+x[1],0)),total=places[5]+sections[5][1]
const firstPlan=()=>sections.map(s=>parts.map(p=>s[2].split(' ').includes(p)))
let plan=firstPlan(),speed=96
$('#fsPlanGrid').innerHTML='<thead><tr><th>Section</th>'+parts.map(p=>'<th style="padding-inline:5px">'+title(p)+'</th>').join('')+'</tr></thead><tbody>'+sections.map((s,i)=>'<tr><th>'+s[0]+'</th>'+parts.map((p,k)=>'<td style="padding-inline:5px"><input type="checkbox" id="fsPlan'+i+'x'+k+'" style="width:24px;height:24px" aria-label="'+title(p)+' in the '+(i===2?'first chorus':i===4?'second chorus':s[0].toLowerCase())+'"></td>').join('')+'</tr>').join('')+'</tbody>'
function drawPlan(){
 const X=b=>92+b*14.4
 let g=svgTag(84,26,'Bar','muted','end')
 parts.forEach((p,k)=>{
  g+=svgTag(84,72+k*46,title(p),'ink','end')
  sections.forEach((s,i)=>{if(plan[i][k])g+='<rect x="'+(X(places[i])+1.5).toFixed(1)+'" y="'+(48+k*46)+'" width="'+(s[1]*14.4-3).toFixed(1)+'" height="36" rx="4" fill="var(--'+['ink','neg','muted','red'][k]+')"/>'})
 })
 places.concat(total).forEach((b,i)=>{g+=svgSeg(X(b),34,X(b),234,'line',2)+(i<6?svgTag(X(b)+3,26,b+1,'muted'):'')})
 $('#fsPlanPlot').innerHTML=g
 const clips=sections.reduce((n,s,i)=>n+parts.reduce((m,p,k)=>m+(plan[i][k]?s[1]/(k?4:1):0),0),0)
 const same=sections.findIndex((s,i)=>i&&plan[i].every((on,k)=>on===plan[i-1][k])),silent=plan.findIndex(p=>!p.some(Boolean)),grown=plan[4].filter((on,k)=>on&&!plan[3][k]).length
 const nameOf=i=>i===2?'first chorus':i===4?'second chorus':sections[i][0].toLowerCase()
 $('#fsPlanRead').innerHTML='<b>'+total+' bars, '+clock(total*240/speed)+', '+clips+(clips===1?' clip.':' clips.')+'</b> '+(!clips?'Nothing is playing. Switch on at least one part.':silent>=0?'The '+nameOf(silent)+' is silent.':same>=0?'The '+nameOf(same)+' has the same parts as the section before it, so a listener may not notice that it began.':grown?'The second chorus adds '+['','one part','two parts','three parts','four parts'][grown]+' to the break.':'The second chorus adds nothing to the break, so it will not feel like an arrival.')
}
const boxes=sections.map((s,i)=>parts.map((p,k)=>$('#fsPlan'+i+'x'+k)))
const setBoxes=()=>boxes.forEach((row,i)=>row.forEach((b,k)=>{b.checked=plan[i][k]}))
boxes.forEach((row,i)=>row.forEach((b,k)=>{b.onchange=()=>{plan[i][k]=b.checked;drawPlan()}}))
setBoxes()
sliders('#fsPlanVars',[['Tempo (bpm)',60,180,1,96]],v=>{speed=v;drawPlan()})
$('#fsPlanReset').onclick=()=>{plan=firstPlan();setBoxes();drawPlan()}
$('#fsPlanPlay').onclick=()=>play(s=>{
 const bar=Math.floor(s/16),i=places.findLastIndex(b=>b<=bar)
 return parts.flatMap((p,k)=>!plan[i][k]?[]:p==='drums'?drumsAt(s,songBeat):notesAt(s,p))
},()=>speed,()=>total*16)

// Peaks that meet.
sliders('#fsMixVars',parts.map(p=>[title(p)+', highest peak (dB)',-30,0,1,-6]),(...db)=>{
 const h=db.map(height),sum=h.reduce((a,b)=>a+b),top=level(sum),X=v=>20+v*142
 let g='',at=0
 h.forEach((v,i)=>{g+='<rect x="'+X(at).toFixed(1)+'" y="70" width="'+(v*142).toFixed(1)+'" height="50" fill="var(--'+['ink','neg','muted','red'][i]+')" stroke="var(--paper)" stroke-width="2"/>';if(v>.42)g+=svgTag(X(at+v/2),146,title(parts[i]),'ink','middle');at+=v})
 $('#fsMixPlot').innerHTML=g+svgSeg(X(1),40,X(1),160,'red',3,'7 5')+svgTag(X(1)+8,50,'limit, 0 dB','red')+svgTag(20,182,'Each length is the height of a peak.','muted')
 $('#fsMixRead').innerHTML='<b>If all four peaks meet, the total is '+(top>0?'+':'')+round(top,1)+' dB.</b> '+(top>.05?'That is above the limit. Lower the Master by '+round(top+1,1)+' dB to stay 1 dB below it.':'That fits below the limit, even in the worst case.')
})
})();
