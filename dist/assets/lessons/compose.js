'use strict';
;(function(){
const chords={C:[48,52,55],Dm:[50,53,57],Em:[52,55,59],F:[41,48,53,57],G:[43,50,55,59],G7:[43,50,53,59],Am:[45,52,57,60],'B°':[47,50,53],Fm:[41,48,53,56],D7:[50,54,57,60],E7:[40,47,50,56],A7:[45,52,55,61],Cmaj7:[48,52,55,59],Dm7:[50,53,57,60],'B♭':[46,50,53],Cm:[48,51,55],F7:[41,48,51,57]}
const label=n=>n===0?'Rest':n<0?'Hold':'C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' ')[n%12]+(Math.floor(n/12)-1)
const member=(n,c)=>chords[c].some(x=>x%12===n%12)
const counts=['1','1 &','2','2 &','3','3 &','4','4 &']
const make=(c,...v)=>({c,v:v.concat(Array(8-v.length).fill(-1))})
const phrase=[make('C',64,-1,65,67,67,-1,0,0),make('Dm',65,-1,67,69,69,-1,0,0),make('G7',62,-1,60,59,59,-1,0,0),make('C',60,-1,-1,-1,-1,-1,0,0)]
const demos=[
 ['Four long notes','Follow E, F, D and C. Change the chord under a held note.',phrase.map(b=>make(b.c,b.v[0]))],
 ['Filled phrase','Listen for each first note returning inside a moving line.',phrase],
 ['Question and answer','Compare bars 1 and 5. Which close invites a reply?',phrase.slice(0,2).concat([make('F',69,-1,71,72,72),make('G',71,-1,-1,-1,0,0,0,0),{...phrase[0],c:'Am'},{...phrase[1],c:'F'},...phrase.slice(2)])],
 ['Minor reply','Sing the raised G♯ into A. Replace it with G over Em.',[make('Am',60,-1,62,64,64,-1,0,0),make('Dm',62,-1,64,65,65,-1,0,0),make('E7',59,-1,57,56,56,-1,0,0),make('Am',57,-1,-1,-1,-1,-1,0,0)]],
 ['Blank score','Set the chords, then place your landing notes. Hold extends the last sound.',phrase.map(b=>make(b.c,0))]
]
const clone=x=>JSON.parse(JSON.stringify(x))
let pattern=0,song=[],len=4,at=0,speed=80,story='',history=[],ac=null,voices=[],jobs=[],token=0
function stop(){
 ++token
 jobs.forEach(clearTimeout);jobs=[]
 voices.forEach(x=>{try{x.stop()}catch{}});voices=[]
 $('#songTime').textContent='Ready · '+round(len*240/speed,1)+' seconds for '+len+' bars'
 $('#songCursor')?.setAttribute('visibility','hidden')
}
async function play(events,ticks,offset=null){
 stop()
 const ticket=token
 try{
 ac=ac||new (window.AudioContext||window.webkitAudioContext)()
 await ac.resume()
 if(ticket!==token)return
 const start=ac.currentTime+.055,u=30/speed
 for(const [tick,dur,p,part] of events){
  const t=start+tick*u,end=t+dur*u,osc=ac.createOscillator(),vol=ac.createGain()
  osc.frequency.value=440*2**((p-69)/12);osc.type=part?'sine':'triangle'
  vol.gain.setValueAtTime(0,t);vol.gain.linearRampToValueAtTime(part ? .052 : .16,t+.018);vol.gain.setValueAtTime(part ? .043 : .132,end-.05);vol.gain.linearRampToValueAtTime(0,end-.006)
  osc.connect(vol);vol.connect(ac.destination);osc.start(t);osc.stop(end);voices.push(osc)
 }
 if(offset!==null){
  $('#songTime').textContent='Playing · '+ticks/2+' beats'
  for(let k=0;k<ticks;k++)jobs.push(setTimeout(()=>{
    const line=$('#songCursor')
    line.setAttribute('visibility','visible')
    line.setAttribute('x',String(37+(offset+k)*592/(8*len)))
  },55+1000*k*u))
 }
 jobs.push(setTimeout(stop,100+1000*ticks*u))
 }catch{stop();toast('Audio unavailable. Use the written score or MIDI download.')}
}
function dispose(){stop();ac?.close?.();ac=null}
window.addEventListener('pagehide',dispose)
document.addEventListener('keydown',e=>{if(e.key==='Escape')stop()})
if(typeof signal!=='undefined')signal.addEventListener('abort',dispose)
let next='Dm'
bank('#hearHome',['C to Dm','C to Am','C to C'],i=>{
 stop();next=['Dm','Am','C'][i]
 $('#eRead').textContent='E over '+next+' · '+(member(64,next)?'inside the chord.':'outside D F A. Try releasing E down to D.')
})
function listen(move){
 const events=['C',next].flatMap((c,i)=>chords[c].map(p=>[4*i,4,p,1]))
 play(events.concat(move?[[0,6,64,0],[6,2,62,0]]:[[0,8,64,0]]),8)
}
$('#holdE').onclick=()=>listen(false);$('#moveE').onclick=()=>listen(true);$('#stopE').onclick=stop
function save(){
 stop();history.push(clone({song,len,at,story}));if(history.length>80)history.shift()
 story='Your variation · '+len+' bars in 4/4'
}
function loadSong(i){
 if(song.length)save()
 const [name,info,bars]=demos[i];story=name+' · '+info
 song=clone(bars);len=bars.length;at=0
 while(song.length<8)song.push(make(phrase[song.length%4].c,0))
 $('#songSpan').value='all';render()
}
function held(){
 let last=0
 return song.slice(0,len).flatMap(b=>b.v).map(p=>p===-1?last:(last=p))
}
const styles=['Blocks','Pulses','Broken chord']
bank('#songPattern',styles,i=>{stop();pattern=i})
function score(start=0,end=len,mode=0){
 const track=[],sounds=held()
 for(let bar=start;bar<end;bar++){
  const b=song[bar],t=(bar-start)*8
  if(mode!==1){
   const tones=chords[b.c]
   if(pattern===2){
    const order=tones.length===3?[0,1,2,1]:[0,1,2,3]
    for(let j=0;j<8;j++)track.push([t+j,1,tones[order[j%4]],1])
   }else{
    const duration=pattern===1?2:8
    for(let j=0;j<8;j+=duration)tones.forEach(n=>track.push([t+j,duration,n,1]))
   }
  }
  if(mode===2)continue
  b.v.forEach((p,k)=>{
   const pos=t+k,n=sounds[bar*8+k]
   if(!n||(p<0&&pos))return
   let l=1
   while(pos+l<(end-start)*8&&song[start+Math.floor((pos+l)/8)].v[(pos+l)%8]<0)l++
   track.push([pos,l,n,0])
  })
 }
 return track
}
function draw(){
 const h=held(),w=592/(len*8),y=n=>176-(n-55)*6.2
 let s='<g font-size="12" fill="var(--muted)">'
 for(const n of [55,60,64,67,72,76])s+='<text x="6" y="'+(y(n)+4)+'">'+label(n)+'</text><path d="M37 '+y(n)+'h592" stroke="var(--line)"/>'
 for(let b=0;b<len;b++){
  const x=37+8*b*w
  s+='<rect x="'+x+'" y="7" width="'+8*w+'" height="195" fill="'+(b===at?'var(--tint)':'none')+'" opacity=".62" stroke="var(--line)"/><text x="'+(x+6)+'" y="27" font-size="15" fill="var(--ink)">'+(b+1)+' · '+song[b].c+'</text>'
 }
 h.forEach((p,k)=>{
  if(!p)return
  const x=37+k*w,on=member(p,song[k>>3].c),c=on?'var(--red)':'var(--neg)'
  s+='<path d="M'+x+' '+y(p)+'h'+w+'" stroke="'+c+'" stroke-width="3" '+(on?'':'stroke-dasharray="4 2"')+'/>'
  if(song[k>>3].v[k%8]>0)s+='<circle cx="'+(x+1.5)+'" cy="'+y(p)+'" r="3.8" fill="'+c+'" stroke="var(--paper)"/>'
 })
 $('#songPlot').innerHTML=s+'</g><rect id="songCursor" visibility="hidden" y="35" width="2" height="152" fill="var(--ink)"/>'
}
function update(){
 const b=song[at],h=held().slice(at*8,at*8+8)
 const outside=h.map((p,k)=>p&&!member(p,b.c)?counts[k]+' '+label(p):'').filter(Boolean)
 $('#songRead').textContent='Bar '+(at+1)+' · '+b.c+' contains '+chords[b.c].map(p=>label(p).slice(0,-1)).join(' ')+' · '+(outside.length?'Outside at '+outside.join(', ')+'. Listen to where each note goes.':h.some(Boolean)?'Every sounding note belongs to this chord.':'A bar of silence in the melody.')
 $('#songList').innerHTML='<table><tr><th>Bar</th><th>Chord</th>'+counts.map(v=>'<th>'+esc(v)+'</th>').join('')+'</tr>'+song.slice(0,len).map((b,i)=>'<tr><td>'+(i+1)+'</td><td>'+b.c+'</td>'+b.v.map(n=>'<td>'+label(n)+'</td>').join('')+'</tr>').join('')+'</table>'
 $('#songUndo').disabled=!history.length
 $('#songStory').textContent=story;draw()
}
function render(){
 stop()
 $('#songLength').value=len;$('#songChord').value=song[at].c
 $('#songCopy').disabled=at===len-1
 $('#songBars').innerHTML=song.slice(0,len).map((b,i)=>'<button aria-pressed="'+(at===i)+'">'+(i+1)+' · '+b.c+'</button>').join('')
 $$('#songBars button').forEach((b,i)=>b.onclick=()=>{at=i;render();$$('#songBars button')[i].focus()})
 song[at].v.forEach((n,i)=>$('#slot'+i).value=n)
 update()
}
$('#songExamples').innerHTML=demos.map(d=>'<button class="secondary">'+d[0]+'</button>').join('')
$$('#songExamples button').forEach((b,i)=>b.onclick=()=>loadSong(i))
$('#songChord').innerHTML=Object.keys(chords).map(c=>'<option>'+c+'</option>').join('')
const choices=[0,-1,...Array.from({length:22},(_,i)=>55+i)]
$('#songSlots').innerHTML=counts.map((c,i)=>'<label>'+esc(c)+'<select id="slot'+i+'">'+choices.map(n=>'<option value="'+n+'">'+label(n)+'</option>').join('')+'</select></label>').join('')
counts.forEach((_,i)=>$('#slot'+i).onchange=()=>{save();song[at].v[i]=+$('#slot'+i).value;update()})
$('#songChord').onchange=()=>{save();song[at].c=$('#songChord').value;render()}
$('#songLength').onchange=()=>{save();len=+$('#songLength').value;at=Math.min(at,len-1);render()}
$('#songUndo').onclick=()=>{if(!history.length)return;({song,len,at,story}=history.pop());render()}
$('#songCopy').onclick=()=>{if(at+1<len){save();song[at+1]=clone(song[at]);at++;render()}}
$('#songRest').onclick=()=>{save();song[at].v.fill(0);update()}
range($('#songSpeed'),'tuneTempo','Tempo (bpm)',45,160,1,speed,n=>{speed=n;stop()})
;['Play','Solo','Backing'].forEach((key,i)=>$('#song'+key).onclick=()=>{
 const one=$('#songSpan').value==='one',start=one?at:0,end=one?at+1:len
 play(score(start,end,i),(end-start)*8,start*8)
})
$('#songStop').onclick=stop
function midi(){
 const seq=[],us=Math.round(60000000/speed)
 score().forEach(([t,d,n,c])=>seq.push([120*t,144+c,n,c?61:91],[120*(t+d),128+c,n,0]))
 seq.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
 function delay(value){
  const bytes=[value&127]
  while(value>>=7)bytes.unshift(128|(value&127))
  return bytes
 }
 let last=0
 const data=[0,255,81,3,us>>16,(us>>8)&255,us&255,0,255,88,4,4,2,24,8,0,192,73,0,193,0]
 for(const [t,...msg] of seq){data.push(...delay(t-last),...msg);last=t}
 data.push(...delay(len*960-last),255,47,0)
 return new Uint8Array([77,84,104,100,0,0,0,6,0,0,0,1,0,240,77,84,114,107,0,0,data.length>>8,data.length&255,...data])
}
function exportFile(body,name,type){
 const link=document.createElement('a'),url=URL.createObjectURL(new Blob([body],{type}))
 link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1500)
}
$('#songMidi').onclick=()=>exportFile(midi(),'Melody.mid','audio/midi')
$('#songText').onclick=()=>exportFile(['12edo · 4/4 · '+speed+' bpm · '+styles[pattern]+' · Hold continues previous sound or silence','Bar\tChord\t'+counts.join('\t'),...song.slice(0,len).map((b,i)=>[i+1,b.c,...b.v.map(label)].join('\t'))].join('\n'),'Melody.txt','text/plain;charset=utf-8')
loadSong(0)
practice('#songProblems',[
 ['At 96 bpm how long is an eight-bar phrase in 4/4?', 'seconds',20,.01,'Count all 32 beats.','32 × 60/96 = 20 seconds.'],
 ['How many eighth-note slots remain after a dotted quarter and a half note in 4/4?', 'slots',1,0,'A dotted quarter takes three slots.','Eight minus three minus four leaves one.'],
 ['How many semitones from B3 up to D4?', 'semitones',3,0,'B to C takes one move.','B to C, C to C♯, C♯ to D.']
])
})();
