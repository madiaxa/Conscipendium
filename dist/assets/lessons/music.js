'use strict';
const keys=['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'],letters='CDEFGAB',pcs=[0,2,4,5,7,9,11];
const types=[
 ['Major','',[0,4,7]],['Minor','m',[0,3,7]],['Diminished','°',[0,3,6]],['Augmented','+',[0,4,8]],
 ['Major seventh','maj7',[0,4,7,11]],['Dominant seventh','7',[0,4,7,10]],['Minor seventh','m7',[0,3,7,10]],['Half-diminished','ø7',[0,3,6,10]],['Diminished seventh','°7',[0,3,6,9]],['Minor-major seventh','m(maj7)',[0,3,7,11]]
];
const mod=(n,m=12)=>(n%m+m)%m;
function spell(p,l){
 l=mod(l,7);const d=mod(p-pcs[l]+6)-6;
 return letters[l]+(d<0?'♭':'♯').repeat(Math.abs(d))
}
const harmonic={
 I:[0,0,0],ii:[2,1,1],iii:[4,2,1],IV:[5,3,0],V:[7,4,0],vi:[9,5,1],'vii°':[11,6,2],
 Imaj7:[0,0,4],ii7:[2,1,6],iii7:[4,2,6],IVmaj7:[5,3,4],V7:[7,4,5],vi7:[9,5,6],'viiø7':[11,6,7],
 i:[0,0,1],i7:[0,0,6],'iiø7':[2,1,7],'♭III':[3,2,0],iv:[5,3,1],v:[7,4,1],'♭VI':[8,5,0],'♭VII':[10,6,0],'vii°7':[11,6,8],
 'V7/ii':[9,5,5],'V7/V':[2,1,5],'V7/vi':[4,2,5],'♭II7':[1,1,5],I7:[0,0,5],IV7:[5,3,5],II:[2,1,0]
};
const presets=[
 ['Authentic cadence','I IV V7 I','Follow the third of V7 up a semitone to the tonic. Listen for the bass falling a fifth or rising a fourth.'],
 ['Deceptive cadence','I IV V7 vi','Notice how the last bass note changes the sense of arrival.'],
 ['Pop loop','I V vi IV','Loop this pattern. Which chord feels most like home?'],
 ['Major ii–V–I','ii7 V7 Imaj7','Track the seventh of ii7 moving down one semitone to the third of V7.'],
 ['Minor ii–V–i','iiø7 V7 i','Listen for the lowered fifth of iiø7 and the raised leading tone in V7.'],
 ['Descending fifths','I IV vii° iii vi ii V I','Find the one root motion of six semitones.'],
 ['Jazz turnaround','Imaj7 V7/ii ii7 V7','Loop to hear the final dominant resolve to the opening tonic.'],
 ['Tritone substitution','ii7 ♭II7 Imaj7','Listen to three consecutive bass notes a semitone apart.'],
 ['Borrowed minor iv','I IV iv I','Follow scale degree 6 down through ♭6 to 5.'],
 ['Secondary dominant','I V7/V V7 I','Hear the raised fourth lead into the dominant.'],
 ['Dorian vamp','i7 IV','Loop the two chords. Listen for natural 6 in the major IV.'],
 ['Eight-bar study','Imaj7 V7/ii ii7 V7 I iv V7 I','Hear the applied dominant in chord two and borrowed subdominant in chord six.'],
 ['Twelve-bar blues','I7 I7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7','Each chord lasts four beats in this preset. The last V7 turns back toward I7.']
];
function opts(selector,items){$(selector).innerHTML=items.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('');$(selector).value=0}
opts('#key',keys);opts('#root',keys);opts('#quality',types.map(t=>t[0]));opts('#preset',presets.map(p=>p[0]).concat('Custom'));
const hz=n=>440*2**((n-69)/12);
function noteName(p,l){
 const name=spell(p,l),oct=Math.round((p-pcs[mod(l,7)]-(name.includes('♭')?-1:1)*(name.length-1))/12)-1;
 return name+oct
}
function keyboard(el,notes,low,high){
 let whites='',blacks='',u=0;const n=Array.from({length:high-low+1},(_,i)=>low+i).filter(p=>pcs.includes(p%12)).length;
 for(let k=low;k<=high;k++){
 const white=pcs.includes(k%12),on=notes.includes(k),left=(u-(white?0:.32))/n*100;
 const s='<span class="'+(white?'ivory':'ebony')+(on?' sounding':'')+'" style="left:'+left+'%;width:'+(white?1:.64)*100/n+'%">'+(k%12===0?'C'+(k/12-1):'')+'</span>';
 if(white){whites+=s;u++}else blacks+=s
 }
 $(el).innerHTML='<div aria-hidden="true" class="piano">'+whites+blacks+'</div>'
}
let audio,master,job,highlights=[],playing=false,loop=false,bpm=90,chosen=0,arr=[],sequence=[],custom=false,generation=0;
function stop(){
 generation++;clearTimeout(job);highlights.forEach(clearTimeout);highlights=[];
 if(master){const now=audio.currentTime;master.gain.cancelScheduledValues(now);master.gain.setTargetAtTime(0,now,.008);const old=master;setTimeout(()=>old.disconnect(),80);master=null}
 playing=false;$('#start').innerHTML=icon('play')+'Play progression';
}
let stopMelody=()=>{}
const stopHarmony=stop
async function sound(action){
 stopMelody();
 stop();const id=generation;
 try{
 if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
 if(audio.state!=='running')await audio.resume();if(generation!==id)return;
 master=audio.createGain();master.gain.value=.16;master.connect(audio.destination);action(audio.currentTime+.045)
 }catch(err){stop();toast('Sound is unavailable in this browser. Open the page in a browser with Web Audio enabled.')}
}
function tone(f,when,duration,rich=false){
 const partials=rich?[1,.42,.36,.31,.24,.19,.16,.12]:[1,.3,.16,.09];
 partials.forEach((level,i)=>{
 const osc=audio.createOscillator(),g=audio.createGain();
 osc.frequency.value=f*(i+1);g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(level*.54,when+.016);g.gain.exponentialRampToValueAtTime(level*(rich?.41:.16/(1+i)),when+duration*.85);g.gain.exponentialRampToValueAtTime(.00001,when+duration+.04);osc.connect(g);g.connect(master);osc.start(when);osc.stop(when+duration+.08)
 })
}
function realize(seq,key,nearest){
 let last=null;
 return seq.map(symbol=>{
 const [root,letter,type]=harmonic[symbol],q=types[type],pc=mod(key+root),l=letters.indexOf(keys[key][0])+letter,bass=36+pc;
 const moves=q[2].length===4?[1,2,3]:[0,1,2];
 let upper=moves.map(i=>[bass+12+q[2][i],l+2*i]);
 while(upper[0][0]>=60)upper=upper.map(([p,c])=>[p-12,c]);
 const trial=[];
 for(let r=0;r<3;r++)for(let o=-1;o<=2;o++){
 const candidate=upper.map((_,i)=>{const [p,c]=upper[(i+r)%3];return [p+(o+Math.floor((i+r)/3))*12,c]});
 if(candidate[0][0]>=48&&candidate[2][0]<=79)trial.push(candidate)
 }
 const travel=a=>a.reduce((s,[p],i)=>s+Math.abs(p-last[i][0]),0);
 if(nearest&&last)upper=trial.sort((a,b)=>travel(a)-travel(b))[0];
 const distance=last?travel(upper):0;last=upper;
 const pairs=[[bass,l],...upper];
 return {symbol,name:spell(pc,l)+q[1],notes:pairs.map(t=>t[0]),labels:pairs.map(([p,c])=>noteName(p,c)),distance}
 })
}
function selectChord(i){
 chosen=i;const c=arr[i];$$('#sequence button').forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
 keyboard('#keys',c.notes,36,84);
 $('#now').innerHTML='<b>'+c.name+'</b> &nbsp; '+c.labels.join(' · ')+(i?' &nbsp; <small>Upper voices moved '+c.distance+' semitones total</small>':'')
}
function showSequence(){
 arr=realize(sequence,+$('#key').value,$('#mode').selectedIndex===0);
 $('#sequence').innerHTML=arr.map((c,i)=>'<button aria-label="Play '+c.name+', chord '+(i+1)+'"><small>'+c.symbol+'</small><b>'+c.name+'</b></button>').join('');
 $$('#sequence button').forEach((b,i)=>b.onclick=()=>{selectChord(i);sound(at=>arr[i].notes.forEach(p=>tone(hz(p),at,1.6)))});
 $('#ear').textContent=custom?'Select any chord to hear it. Up to eight chords fit in a custom sequence.':presets[+$('#preset').value][2];
 $('#remove').disabled=arr.length===1;
 selectChord(Math.min(chosen,arr.length-1))
}
function changePreset(){
 stop();let i=+$('#preset').value;custom=i===presets.length;chosen=0;sequence=custom?sequence.slice(0,8):presets[i][1].split(' ');showSequence()
}
$('#preset').onchange=changePreset;
$('#key').onchange=$('#mode').onchange=()=>{stop();showSequence()};
$('#palette').innerHTML=Object.keys(harmonic).map(k=>'<button>'+k+'</button>').join('');
function editSeq(seq,i){stop();custom=true;$('#preset').value=presets.length;sequence=seq;chosen=i;showSequence()}
$$('#palette button').forEach(b=>b.onclick=()=>{if(sequence.length>=8){toast('Remove a chord or start with I to make room.');return}editSeq(sequence.concat(b.textContent),sequence.length)});
$('#clear').onclick=()=>editSeq(['I'],0);
$('#remove').onclick=()=>editSeq(sequence.filter((_,i)=>i!==chosen),Math.max(0,chosen-1));
const speed=range($('#speed'),'tempo','Tempo',45,160,1,bpm,v=>{stop();bpm=v},n=>n+' bpm');
$('#repeat').onclick=()=>{loop=!loop;$('#repeat').setAttribute('aria-pressed',String(loop))};
$('#resetMusic').onclick=()=>{$('#key').value=$('#preset').value=0;$('#mode').selectedIndex=0;speed.value=90;speed.oninput();loop=false;$('#repeat').setAttribute('aria-pressed','false');changePreset()};
$('#start').onclick=()=>{
 if(playing){stop();return}
 sound(at=>{
 playing=true;$('#start').innerHTML=icon('pause')+'Stop playback';
 const seconds=60/bpm*(+$('#preset').value===12?4:2);
 function next(i,t){
 if(i===arr.length){if(!loop){job=setTimeout(stop,Math.max(0,(t-audio.currentTime)*1000));return}i=0}
 t=Math.max(t,audio.currentTime+.012);
 arr[i].notes.forEach(p=>tone(hz(p),t,seconds*.94));
 highlights.forEach(clearTimeout);highlights=[setTimeout(()=>selectChord(i),Math.max(0,(t-audio.currentTime)*1000))];
 job=setTimeout(()=>next(i+1,t+seconds),Math.max(20,(t+seconds-audio.currentTime-.09)*1000))
 }
 next(0,at)
 })
};changePreset();
let lensNotes=[];
function lens(){
 const root=+$('#root').value,q=types[+$('#quality').value],r=+$('#inversion').value,l=letters.indexOf(keys[root][0]);
 let pairs=q[2].map((p,i)=>[48+root+p+(i<r?12:0),l+i*2]).sort((a,b)=>a[0]-b[0]);
 lensNotes=pairs.map(pair=>pair[0]);
 keyboard('#lens',lensNotes,48,84);
 $('#lensRead').innerHTML='<b>'+keys[root]+q[1]+(r?'/'+spell(...pairs[0]):'')+'</b><span>'+pairs.map(a=>noteName(...a)).join(' · ')+'</span><span>Above bass &nbsp; '+lensNotes.map(n=>n-lensNotes[0]).join(', ')+'</span>'
}
$('#quality').onchange=()=>{opts('#inversion',['Root position','First inversion','Second inversion','Third inversion'].slice(0,types[+$('#quality').value][2].length));lens()};
$('#quality').onchange();$('#root').onchange=$('#inversion').onchange=lens;
$('#listen').onclick=()=>sound(at=>lensNotes.forEach(p=>tone(hz(p),at,1.9)));
$('#broken').onclick=()=>sound(at=>lensNotes.forEach((p,i)=>tone(hz(p),at+i*.32,1.25)));
function ratios(){
 const [n,p,q]=[[4,5,4],[7,3,2],[3,6,5],[10,7,4]][$('#interval').selectedIndex],base=+$('#fund').value,e=base*2**(n/12),pure=base*p/q,cents=100*n-1200*Math.log2(p/q);
 $('#tuneRead').innerHTML='12edo &nbsp;<b>'+round(e,2)+' Hz</b> &nbsp; · &nbsp; '+p+':'+q+' &nbsp;<b>'+round(pure,2)+' Hz</b><br>'+(cents>0?'+':'')+round(cents,3)+' cents &nbsp; · &nbsp; Partial difference '+round(Math.abs(e*q-base*p),2)+' Hz';
 return [base,e,pure]
}
$('#fund').onchange=$('#interval').onchange=()=>{stop();ratios()};ratios();
['#equal','#pure'].forEach((id,i)=>$(id).onclick=()=>sound(at=>{const tones=ratios();tone(tones[0],at,3.2,true);tone(tones[i+1],at,3.2,true)}));$('#silence').onclick=stop;
addEventListener('pagehide',stop);document.addEventListener('keydown',e=>{if(e.key==='Escape')stop()});

const endings=[
 ['Authentic · V7–I','I V7 I','The dominant resolves to the tonic. Listen for scale degree 5 in the bass returning to 1.'],
 ['Deceptive · V7–vi','I V7 vi','The dominant rises a step in the bass to degree 6, landing on a minor chord.'],
 ['Plagal · IV–I','I IV I','The bass moves from degree 4 to 1. There is no dominant seventh.'],
 ['Half · ii–V','I ii V','The bass stops on degree 5. Listen for the open major dominant at the end.']
];
let mystery=-1,example=[],attempted=false;
function playMystery(){
 if(!example.length){newExample();return}
 sound(at=>{
 example.forEach((c,j)=>c.notes.forEach(p=>tone(hz(p),at+j*.95,.89)));
 if(!attempted){$('#cadenceAnswer').textContent='Which ending did you hear?';$$('#choices button').forEach(b=>b.disabled=false)}
 });
}
function newExample(){
 let n=Math.floor(Math.random()*4);if(n===mystery)n=(n+1+Math.floor(Math.random()*3))%4;
 mystery=n;attempted=false;
 example=realize(endings[mystery][1].split(' '),Math.floor(Math.random()*12),true);
 $('#cadenceAnswer').textContent='Listen to the three chords.';
 $$('#choices button').forEach(b=>{b.disabled=true;b.className='';b.style.opacity=''});
 $('#mystery').innerHTML=icon('play')+'Replay';playMystery()
}
$('#choices').innerHTML=endings.map(e=>'<button disabled>'+e[0]+'</button>').join('');
$$('#choices button').forEach((b,i,buttons)=>b.onclick=()=>{
 attempted=true;buttons.forEach((el,k)=>{el.className=k===mystery?'correct':k===i?'wrong':'';el.disabled=true;el.style.opacity='1'});
 $('#cadenceAnswer').textContent=(i===mystery?'Correct. ':'The answer is '+endings[mystery][0]+'. ')+example.map(c=>c.name).join(' – ')+'. '+endings[mystery][2]
});
$('#mystery').onclick=playMystery;$('#another').onclick=newExample;$('#muteQuiz').onclick=stop;

// Silent reading and scoring exercises.
;(function(){
const clefs=['Treble','Bass','Alto','Tenor'],bottom=[30,18,24,22],letters='CDEFGAB'
const pitch=n=>letters[n%7]+Math.floor(n/7)
const position=n=>n<0||n>8?Math.abs(n<0?n:n-8)+' staff step'+(n===-1||n===9?'':'s')+(n<0?' below':' above')+' the staff':(n%2?'Space ':'Line ')+(1+Math.floor(n/2))
let clef=0,level=0
function staffDrawing(clef,level,sharp=false){
 const y=156-level*8,ref=clef===3?108:124
 let drawing='<path stroke="currentColor" stroke-width="1.4" d="M60 92H500M60 108H500M60 124H500M60 140H500M60 156H500"/>'
 for(let n=-2;n>=level;n-=2)drawing+='<path stroke="currentColor" stroke-width="2" d="M298 '+(156-8*n)+'h44"/>'
 for(let n=10;n<=level;n+=2)drawing+='<path stroke="currentColor" stroke-width="2" d="M298 '+(156-8*n)+'h44"/>'
 drawing+='<g fill="currentColor">'
 if(clef===0)drawing+='<path fill="none" stroke="currentColor" stroke-width="4" d="M106 149C87 139 108 116 123 133C137 151 112 169 95 154C63 125 137 104 109 69Q95 80 105 120L116 173Q119 191 101 184"/><circle cx="101" cy="180" r="6"/>'
 else if(clef===1)drawing+='<circle cx="88" cy="108" r="6"/><path d="M83 108C83 82 127 83 119 113Q114 134 83 147Q110 128 110 106C110 88 86 90 86 108Z"/><circle cx="129" cy="100" r="3.4"/><circle cx="129" cy="116" r="3.4"/>'
 else drawing+='<g transform="translate(82 '+ref+')"><path d="M0 -32H6V32H0ZM10 -32H12V32H10Z"/><path stroke="currentColor" stroke-width="4" fill="none" d="M20 -21C17 -36 45 -36 42 -16Q39 -3 23 -8L16 0L23 8Q39 3 42 16C45 36 17 36 20 21"/></g>'
 if(sharp)drawing+='<g transform="translate(284 '+y+')"><path stroke="currentColor" stroke-width="2" d="M-5 -15V19M5 -19V15"/><path stroke="currentColor" stroke-width="4" d="M-10 -3L10 -9M-10 9L10 3"/></g>'
 return drawing+'</g><ellipse cx="320" cy="'+y+'" rx="11" ry="7" transform="rotate(-18 320 '+y+')" fill="var(--red)"/>'
}
function showStaff(){
 $('#mrStaff').innerHTML=staffDrawing(clef,level)
 const title=clefs[clef]+' clef · '+position(level)
 $('#mrStaff').setAttribute('aria-label',title)
 $('#mrPitch').textContent=title
}
bank('#mrClefs',clefs,i=>{clef=i;showStaff()})
const place=range($('#mrLevel'),'mrSpot','Staff position',-6,14,1,0,n=>{level=n;showStaff()},position)
$('#mrName').onclick=()=>{$('#mrPitch').textContent=position(level)+' in '+clefs[clef].toLowerCase()+' clef · '+pitch(bottom[clef]+level)}
$('#mrMiddle').onclick=()=>{place.value=28-bottom[clef];place.oninput();$('#mrName').onclick()}
const signatures=[["7♭","B♭ E♭ A♭ D♭ G♭ C♭ F♭","C♭","A♭"],
 ["6♭","B♭ E♭ A♭ D♭ G♭ C♭","G♭","E♭"],
 ["5♭","B♭ E♭ A♭ D♭ G♭","D♭","B♭"],
 ["4♭","B♭ E♭ A♭ D♭","A♭","F"],
 ["3♭","B♭ E♭ A♭","E♭","C"],
 ["2♭","B♭ E♭","B♭","G"],
 ["1♭","B♭","F","D"],
 ["None","None","C","A"],
 ["1♯","F♯","G","E"],
 ["2♯","F♯ C♯","D","B"],
 ["3♯","F♯ C♯ G♯","A","F♯"],
 ["4♯","F♯ C♯ G♯ D♯","E","C♯"],
 ["5♯","F♯ C♯ G♯ D♯ A♯","B","G♯"],
 ["6♯","F♯ C♯ G♯ D♯ A♯ E♯","F♯","D♯"],
 ["7♯","F♯ C♯ G♯ D♯ A♯ E♯ B♯","C♯","A♯"]]
let signature=signatures[7]
function signed(n){return n===0?'No alterations':Math.abs(n)+(n>0?' sharp':' flat')+(Math.abs(n)===1?'':'s')}
function signaturePrompt(n){
 signature=signatures[n+7]
 $('#mrAltered').textContent='Altered letters · '+signature[1]
 $('#mrKeys').textContent=''
}
range($('#mrKeyCount'),'mrCount','Key signature',-7,7,1,0,signaturePrompt,signed)
signaturePrompt(0)
$('#mrKeysCheck').onclick=()=>{$('#mrKeys').textContent=signature[2]+' major and '+signature[3]+' minor'}
const meters=[[4,4,4],[4,4,4,4],[6,6],[4,6],[6,4]]
let groups=meters[0],used=0
function total(){
 const size=groups.reduce((a,b)=>a+b),left=size-used
 const message=left===0?'Complete bar':Math.abs(left)+' sixteenth'+(Math.abs(left)===1?'':'s')+(left>0?' left':' over')
 $('#mrTotal').textContent=used+' of '+size+' sixteenths · '+message
 let x=16
 $('#mrFill').innerHTML='<rect x="16" y="10" width="528" height="42" fill="var(--line)"/><rect x="16" y="10" width="'+528*Math.min(1,used/size)+'" height="42" fill="var(--red)"/>'+groups.map((g,i)=>{
  const left=x,w=528*g/size;x+=w
  return '<rect x="'+left+'" y="10" width="'+w+'" height="42" fill="none" stroke="currentColor" stroke-width="2"/><text fill="currentColor" x="'+(left+w/2)+'" y="80" text-anchor="middle" font-size="18">Beat '+(i+1)+'</text>'
 }).join('')
 $('#mrFill').setAttribute('aria-label',message+'. Beat lengths in sixteenths are '+groups.join(', '))
}
bank('#mrMeter',['3/4','4/4','6/8','5/8 (2 + 3)','5/8 (3 + 2)'],i=>{groups=meters[i];total()})
sliders('#mrLengths',[['Halves',0,2,1,0],['Dotted quarters',0,3,1,1],['Quarters',0,4,1,0],['Eighths',0,8,1,1],['Sixteenths',0,16,1,0]],(h,d,q,e,s)=>{used=h*8+d*6+q*4+e*2+s;total()})
$('#mrClear').onclick=()=>{for(let i=0;i<5;i++){const el=$('#mrLengthsParam'+i);el.value=0;el.oninput()}}
const landmarks=['Opening','Repeated section','First ending','Second ending','Bridge','Coda'],route=[0,1,2,1,3,4,0,5]
const clues=['Start at the top.','Continue past the sign on the first visit.','Use the first ending on this pass.','Follow the repeat back.','Skip the ending already played.','Continue to the return instruction.','Find the sign.','Take the jump this time.']
let steps=0
function pathMessage(note){
 $('#mrPath').textContent=route.slice(0,steps).map(i=>landmarks[i]).join(' → ')+(steps?' · ':'')+(steps===route.length?'Complete. Both endings were used once.':note)
}
bank('#mrRoutes',landmarks,i=>{
 if(steps===route.length)return
 if(i===route[steps]){steps++;pathMessage('Choose the next destination.')}
 else pathMessage(clues[steps])
},-1)
$('#mrReset').onclick=()=>{steps=0;$$('#mrRoutes button').forEach(b=>b.setAttribute('aria-pressed','false'));pathMessage(clues[0])}
$('#mrReset').onclick()
const players=[["B♭ clarinet",-2,-1],
 ["Flute",0,0],
 ["Piccolo",12,7],
 ["Oboe",0,0],
 ["English horn in F",-7,-4],
 ["A clarinet",-3,-2],
 ["E♭ clarinet",3,2],
 ["B♭ bass clarinet",-14,-8],
 ["Bassoon",0,0],
 ["Contrabassoon",-12,-7],
 ["E♭ alto saxophone",-9,-5],
 ["B♭ tenor saxophone",-14,-8],
 ["E♭ baritone saxophone",-21,-12],
 ["Horn in F",-7,-4],
 ["B♭ trumpet",-2,-1],
 ["Trumpet in C",0,0],
 ["Tenor trombone",0,0],
 ["Euphonium in bass clef",0,0],
 ["B♭ euphonium in treble clef",-14,-8],
 ["Tuba in bass clef",0,0],
 ["Violin",0,0],
 ["Viola",0,0],
 ["Cello",0,0],
 ["Double bass",-12,-7],
 ["Xylophone",12,7],
 ["Glockenspiel",24,14],
 ["Marimba",0,0],
 ["Vibraphone",0,0],
 ["Harp",0,0],
 ["Piano",0,0]]
const controls=['mrPlayer','mrDirection','mrLetter','mrAlter','mrOctave'].map(id=>$('#'+id))
const [instrument,direction,letter,alter,octave]=controls
function options(box,items,value){
 box.innerHTML=items.map((s,i)=>'<option value="'+i+'">'+esc(String(s))+'</option>').join('')
 box.value=String(value)
}
options(instrument,players.map(p=>p[0]),0)
options(letter,[...letters],0)
options(octave,[0,1,2,3,4,5,6,7,8],4)
alter.value='0'
const natural=n=>12*Math.floor(n/7)+[0,2,4,5,7,9,11][(n%7+7)%7]
function spell(n,a){
 return letters[(n%7+7)%7]+(a<0?'♭':'♯').repeat(Math.abs(a))+Math.floor(n/7)
}
function checkDesk(reveal=false,reverse=false){
 const [name,semi,move]=players[+instrument.value],sign=direction.selectedIndex===1?-1:1
 const from=+octave.value*7+(+letter.value),to=from+sign*move
 const acc=natural(from)+(+alter.value)+sign*semi-natural(to)
 const a=(sign===1?'Written ':'Concert ')+spell(from,+alter.value),b=(sign===1?'Concert ':'Written ')+spell(to,acc)
 $('#mrProblem').textContent=name+' · '+a
 const displacement=sign*(reverse?-1:1)*semi
 $('#mrSolution').textContent=!reveal?'':(reverse?b+' → '+a:a+' → '+b)+' · '+(displacement===0?'Same pitch':(displacement<0?'Down ':'Up ')+Math.abs(displacement)+' semitones and '+Math.abs(move)+' staff step'+(Math.abs(move)===1?'':'s'))
}
controls.forEach(c=>c.onchange=()=>checkDesk())
$('#mrSolve').onclick=()=>checkDesk(true)
$('#mrReverse').onclick=()=>checkDesk(true,true)
checkDesk()
// One isolated vertical sonority, read either at concert pitch or in the players' parts.
let written=true,bass=0
function scoreColumn(){
 const desks=[['Flute',0,32],['B♭ clarinet',0,30],['Horn in F',0,28],['Cello',1,[21,23,18][bass]]]
 let labels=[],description=[],drawing=''
 desks.forEach(([name,c,n],i)=>{
  const [,semi,move]=players.find(row=>row[0]===name)
  const p=written?n-move:n,acc=written?natural(n)-semi-natural(p):0
  const dy=124*i
  drawing+='<g transform="translate(0 '+dy+')"><text x="5" y="66" font-size="20" fill="currentColor">'+name+'</text><g transform="translate(86 -63)">'+staffDrawing(c,p-bottom[c],acc===1)+'</g></g>'
  labels.push(name+' '+spell(p,acc))
  description.push(name+', '+clefs[c]+' clef, '+position(p-bottom[c])+(acc?' sharp':''))
 })
 $('#mrStack').innerHTML=drawing
 $('#mrStack').setAttribute('aria-label',description.join('. '))
 $('#mrReadStack').textContent=written?'Read the players’ written pitches.':'Read the pitches that sound.'
 $('#mrDescribe').onclick=()=>{$('#mrReadStack').textContent=labels.join(' · ')+'. Sounding chord · '+['C major in root position','C/E in first inversion','C/G in second inversion'][bass]+'.'}
}
bank('#mrConvention',['Written parts','Concert pitch'],i=>{written=i===0;scoreColumn()})
bank('#mrBass',['Bass 1','Bass 2','Bass 3'],i=>{bass=i;scoreColumn()})
function margin(t){return round(Math.abs(t),2)+' seconds '+(t<0?'short':'to spare')}
sliders('#mrSwitch',[['Free beats',0,32,1,8],['Beats per minute',40,200,1,120],['Seconds needed',1,25,.5,5]],(beats,bpm,need)=>{
 const gap=beats*60/bpm
 $('#mrWindow').textContent=round(gap,2)+' seconds available · '+margin(gap-need)
})
let separate=false,times=[5,4,7]
function checkHands(){
 const [release,change,next]=times
 $('#mrReady').textContent=separate?'The second player can prepare independently. Check that both have their own equipment.':(next<release?'The actions overlap by '+round(release-next,1)+' seconds. ':'')+'One player · '+margin(next-release-change)
}
bank('#mrSeats',['One player','Two players'],i=>{separate=i===1;checkHands()})
sliders('#mrHands',[['First release (s)',0,30,.5,5],['Time to change (s)',0,15,.5,4],['Next entrance (s)',0,45,.5,7]],(...args)=>{times=args;checkHands()})
})();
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
stopMelody=stop
async function play(events,ticks,offset=null){
 stopHarmony()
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
