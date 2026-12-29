'use strict';
;(function(){
// The map of the vowels. Averages for men from Peterson and Barney, 1952.
const vowels=[['beet',270,2290,'i'],['bit',390,1990,'ɪ'],['bet',530,1840,'ɛ'],['bat',660,1720,'æ'],['father',730,1090,'ɑ'],['bought',570,840,'ɔ'],['book',440,1020,'ʊ'],['boot',300,870,'u'],['but',640,1190,'ʌ'],['bird',490,1350,'ɝ']]
let f1=700,f2=1100,voice
const vx=f=>600-520*(f-700)/1700,vy=f=>40+250*(f-230)/570
// Distances are compared on a logarithmic scale, because hearing is closer to ratios than to differences.
const nearest=(a,b)=>vowels.map((v,i)=>[Math.hypot(Math.log(v[1]/a),Math.log(v[2]/b)),i]).sort((p,q)=>p[0]-q[0])
sliders('#lgVowelVars',[['F1, lower formant (Hz)',250,780,10,700],['F2, higher formant (Hz)',800,2350,10,1100]],(a,b)=>{
 f1=a;f2=b
 const [n]=nearest(a,b),v=vowels[n[1]]
 $('#lgVowelMap').innerHTML=svgSeg(60,310,605,310,'line',1)+svgSeg(60,20,60,310,'line',1)+svgTag(64,332,'front · F2 2,400 Hz','muted')+svgTag(605,332,'back · F2 700 Hz','muted','end')+svgTag(66,24,'closed · low F1','muted')+svgTag(66,302,'open · high F1','muted')+vowels.map((w,i)=>'<circle cx="'+vx(w[2]).toFixed(1)+'" cy="'+vy(w[1]).toFixed(1)+'" r="6" fill="var(--'+(i===n[1]?'red':'neg')+')"/>'+svgTag(vx(w[2])+(w[0]==='father'?-10:10),vy(w[1])+(w[0]==='father'?16:-7),w[0],i===n[1]?'red':'ink',w[0]==='father'?'end':'start')).join('')+'<path d="M'+(vx(b)-9)+' '+vy(a)+'h18M'+vx(b)+' '+(vy(a)-9)+'v18" stroke="var(--ink)" stroke-width="3"/>'
 $('#lgVowelRead').textContent='Nearest average: the vowel of “'+v[0]+'” ['+v[3]+'], with F1 = '+v[1]+' Hz and F2 = '+commas(v[2])+' Hz. The cross marks your setting.'
})
$('#lgVowelPlay').onclick=()=>{
 const Sound=window.AudioContext||window.webkitAudioContext
 if(!Sound){$('#lgVowelRead').textContent='This browser cannot make the sound. The map still works.';return}
 voice=voice||new Sound();if(voice.resume)voice.resume()
 const t=voice.currentTime+.03,osc=voice.createOscillator(),out=voice.createGain()
 osc.type='sawtooth';osc.frequency.value=125
 out.gain.setValueAtTime(0,t);out.gain.linearRampToValueAtTime(.5,t+.04);out.gain.setValueAtTime(.5,t+.42);out.gain.linearRampToValueAtTime(0,t+.5)
 for(const [f,g] of [[f1,1],[f2,.6],[2500,.2]]){
  const band=voice.createBiquadFilter(),level=voice.createGain()
  band.type='bandpass';band.frequency.value=f;band.Q.value=f/90;level.gain.value=g
  osc.connect(band);band.connect(level);level.connect(out)
 }
 out.connect(voice.destination);osc.start(t);osc.stop(t+.55)
}
// Consonants by voicing, place and manner.
const cons={
 '0,0,0':['p','pin'],'1,0,0':['b','bin'],'1,0,2':['m','man'],
 '0,1,1':['f','fan'],'1,1,1':['v','van'],
 '0,2,1':['θ','thin'],'1,2,1':['ð','this'],
 '0,3,0':['t','tin'],'1,3,0':['d','din'],'0,3,1':['s','sip'],'1,3,1':['z','zip'],'1,3,2':['n','nap'],
 '0,4,1':['ʃ','ship'],'1,4,1':['ʒ','measure'],
 '0,5,0':['k','kin'],'1,5,0':['g','gap'],'1,5,2':['ŋ','sing'],'0,5,1':['x','German Bach']}
const pick=[0,0,0],voicing=['Still (voiceless)','Vibrating (voiced)'],places=['Both lips','Lip and teeth','Tongue and teeth','Ridge behind the teeth','Behind the ridge','Soft palate'],manners=['Stop','Fricative','Nasal']
function consonant(){
 const c=cons[pick.join()],name=['voiceless','voiced'][pick[0]]+' '+['stop','fricative','nasal'][pick[2]]
 let near=[]
 for(let i=0;i<3;i++)for(let k=0;k<[2,6,3][i];k++){const q=[...pick];q[i]=k;const d=cons[q.join()];if(k!==pick[i]&&d)near.push('['+d[0]+']')}
 $('#lgConsRead').textContent=(c?'['+c[0]+'], as in “'+c[1]+',” a '+name+'. ':'No English word uses a '+name+' at this place, although some other language may. ')+'One change leads to '+(near.join(', ')||'no sound in this table')+'.'
}
bank('#lgConsVoice',voicing,i=>{pick[0]=i;consonant()})
bank('#lgConsPlace',places,i=>{pick[1]=i;consonant()})
bank('#lgConsManner',manners,i=>{pick[2]=i;consonant()})
// Two ordered rules.
const forms=[['write','raɪt'],['ride','raɪd'],['writer','raɪtɚ'],['rider','raɪdɚ']]
const ruleSet={Raising:s=>s.replace(/aɪ(?=[tpkfs])/,'ʌɪ'),Tapping:s=>s.replace(/(ɪ)[td](?=ɚ)/,'$1ɾ')}
let word=2,ruleOrder=0
function derive(i,o){
 let s=forms[i][1],steps=[]
 for(const r of o?['Tapping','Raising']:['Raising','Tapping']){const t=ruleSet[r](s);steps.push([r,t,t!==s]);s=t}
 return {steps,out:s}
}
function drawRule(){
 const d=derive(word,ruleOrder),a=derive(2,ruleOrder).out,b=derive(3,ruleOrder).out
 $('#lgRuleRows').innerHTML='<table><tr><th>Step</th><th>Form</th><th>Effect</th></tr><tr><td>Stored</td><td>'+forms[word][1]+'</td><td></td></tr>'+d.steps.map(([r,t,hit])=>'<tr><td>'+r+'</td><td>'+t+'</td><td>'+(hit?'applies':'finds nothing to change')+'</td></tr>').join('')+'</table>'
 $('#lgRuleRead').textContent='“'+forms[word][0]+'” is pronounced ['+d.out+']. In this order “writer” is ['+a+'] and “rider” is ['+b+'], so the two '+(a===b?'sound alike.':'differ in their vowels.')
}
bank('#lgRuleWord',forms.map(f=>f[0]),i=>{word=i;drawRule()},2)
bank('#lgRuleOrder',['Raising, then Tapping','Tapping, then Raising'],i=>{ruleOrder=i;drawRule()})
// Ranked demands.
const demand=['Open','Keep','No extras'],rank=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]],cand=[['tak',[1,0,0]],['ta',[0,1,0]],['taka',[0,0,1]]]
bank('#lgOtOrder',rank.map(r=>r.map(i=>demand[i]).join(' > ')),k=>{
 const r=rank[k],best=[...cand].sort((a,b)=>{for(const i of r)if(a[1][i]!==b[1][i])return a[1][i]-b[1][i];return 0})[0]
 $('#lgOtRows').innerHTML='<table><tr><th>Candidate</th>'+r.map(i=>'<th>'+demand[i]+'</th>').join('')+'<th>Result</th></tr>'+cand.map(c=>'<tr><td>'+c[0]+'</td>'+r.map(i=>'<td>'+(c[1][i]?'broken':'met')+'</td>').join('')+'<td>'+(c===best?'winner':'')+'</td></tr>').join('')+'</table>'
 $('#lgOtRead').textContent='The winner is “'+best[0]+'.” It breaks only the lowest demand, '+demand[r[2]]+'.'
})
askSeries('lgCog',[
 ['Latin “decem” and English “ten”',0,'Latin d matches English t again and again, as in duo and two, and in dent- and tooth.'],
 ['English “day” and Spanish “día”',2,'By the regular pattern a Latin or Spanish d should match an English t. The two words have different ancestors.'],
 ['French “restaurant” and English “restaurant”',1,'The forms are almost identical and the word is recent. Shared ancestry would have left regular differences.'],
 ['Latin “genu” and English “knee”',0,'Latin g matches English k, as in genus and kin. English spelling still shows the k that speakers no longer say.'],
 ['Persian “bad” and English “bad,” with the same meaning',2,'No regular correspondence supports a common origin. With thousands of words in each language, some matches occur by chance.']
],['Cognates','Loan','Accident'],'Look for a correspondence that other words repeat.')
// A nondeterministic machine for strings that end in ab.
let read=''
function nfa(s){let on=new Set([0]);for(const c of s){const next=new Set([0]);if(c==='a')next.add(1);if(c==='b'&&on.has(1))next.add(2);on=next}return on}
function drawNfa(){
 const on=nfa(read),X=[110,310,510]
 let g=svgTag(12,24,'filled = active','muted')
 g+='<path d="M95 92C70 30 150 30 125 92" fill="none" stroke="var(--muted)" stroke-width="2"/>'+svgTag(150,58,'a, b','muted')+svgArrow(138,120,280,120,'muted',2)+svgTag(208,108,'a','muted','middle')+svgArrow(338,120,474,120,'muted',2)+svgTag(405,108,'b','muted','middle')
 X.forEach((x,i)=>{const a=on.has(i);g+='<circle cx="'+x+'" cy="120" r="28" fill="var(--'+(a?'red':'paper')+')" stroke="var(--'+(a?'red':'ink')+')" stroke-width="2"/>'+(i===2?'<circle cx="'+x+'" cy="120" r="34" fill="none" stroke="var(--ink)" stroke-width="2"/>':'')+svgTag(x,126,i,a?'paper':'ink','middle')})
 g+=svgTag(110,186,'start','muted','middle')+svgTag(510,186,'accepts','muted','middle')
 $('#lgNfa').innerHTML=g
 $('#lgNfaRead').textContent='Read so far: '+(read||'nothing')+'. Active states: '+[...on].sort().join(' and ')+'. '+(on.has(2)?'Accepted, because one path has reached state 2.':'Not accepted at this point.')
 $('#lgNfaA').disabled=$('#lgNfaB').disabled=read.length>=16
}
$('#lgNfaA').onclick=()=>{read+='a';drawNfa()};$('#lgNfaB').onclick=()=>{read+='b';drawNfa()};$('#lgNfaClear').onclick=()=>{read='';drawNfa()};drawNfa()
// English spelling as a chain of rules. The plus sign marks the seam.
const verbs=['fix','watch','try','play','bake','panic'],ends=['s','ing','ed']
const spelling=[
 ['Add e between a hiss and -s',s=>s.replace(/(x|z|s|ch|sh)\+s$/,'$1e+s')],
 ['After a consonant, y becomes ie before -s and i before -ed',s=>s.replace(/([^aeiou])y\+s$/,'$1ie+s').replace(/([^aeiou])y\+ed$/,'$1i+ed')],
 ['Drop a final e before -ing and -ed',s=>s.replace(/e\+(ing|ed)$/,'+$1')],
 ['Add k after a final c before -ing and -ed',s=>s.replace(/c\+(ing|ed)$/,'ck+$1')],
 ['Erase the seam',s=>s.replace('+','')]]
let stem=2,end=0
function spell(v,e){let s=v+'+'+e;return spelling.map(([n,f])=>{const t=f(s),hit=t!==s;s=t;return [n,t,hit]})}
function drawSpell(){
 const rows=spell(verbs[stem],ends[end])
 $('#lgSpRows').innerHTML='<table><tr><th>Step</th><th>Form</th></tr><tr><td>Join the pieces</td><td>'+verbs[stem]+'+'+ends[end]+'</td></tr>'+rows.map(([n,t,hit])=>'<tr><td>'+n+'</td><td>'+(hit?'<strong>'+t+'</strong>':t)+'</td></tr>').join('')+'</table>'
 const used=rows.slice(0,4).filter(r=>r[2]).length
 $('#lgSpRead').textContent='Result: '+rows[4][1]+'. '+(used?'One spelling rule found its surroundings.':'No spelling rule found its surroundings, so the pieces were only joined.')
}
bank('#lgSpStem',verbs,i=>{stem=i;drawSpell()},2)
bank('#lgSpEnd',ends.map(e=>'-'+e),i=>{end=i;drawSpell()})
// Dividing a line without spaces. Frequencies are invented uses per 1,000 words.
const line='theyouthevent',lex={the:60,they:5,you:8,youth:1,event:1,out:3,he:8,vent:.1}
let how=0
function divisions(s){return s?Object.keys(lex).filter(w=>s.startsWith(w)).flatMap(w=>divisions(s.slice(w.length)).map(r=>[w,...r])):[[]]}
const chance=d=>d.reduce((p,w)=>p*lex[w]/1000,1)
function segment(k){
 const all=divisions(line)
 if(k===0){let s=line,out=[];while(s){const w=Object.keys(lex).filter(x=>s.startsWith(x)).sort((a,b)=>b.length-a.length)[0];out.push(w);s=s.slice(w.length)}return out.join(' ')}
 return [...all].sort(k===1?(a,b)=>a.length-b.length:(a,b)=>chance(b)-chance(a))[0].join(' ')
}
function drawSeg(){
 const best=segment(how)
 $('#lgSegRows').innerHTML='<table><tr><th>Division</th><th>Words</th><th>Product of frequencies</th></tr>'+divisions(line).map(d=>'<tr><td>'+(d.join(' ')===best?'<strong>'+d.join(' ')+'</strong>':d.join(' '))+'</td><td>'+d.length+'</td><td>'+round(chance(d)*1e9,2)+' in a billion</td></tr>').join('')+'</table>'
 $('#lgSegRead').textContent=['The longest word from the left','The fewest words','The likeliest words'][how]+': '+best+'.'
}
bank('#lgSegHow',['Longest first','Fewest words','Likeliest words'],i=>{how=i;drawSeg()})
sliders('#lgSegVars',[['Uses of “vent” per 1,000 words',.1,5,.1,.1]],v=>{lex.vent=v;drawSeg()})
// Finite memory against counting.
const many=(c,n)=>n>8?c+' × '+n:c.repeat(n)||'nothing'
sliders('#lgCapVars',[['Highest number the machine can remember',1,20,1,3]],c=>{
 $('#lgCapRead').textContent='After '+c+' or more a’s the machine is in one and the same state. So it treats '+many('a',c)+' and '+many('a',c+1)+' alike. It accepts '+many('a',c)+' followed by '+many('b',c)+', which is right. It then also accepts '+many('a',c+1)+' followed by '+many('b',c)+', which is wrong.'
})
function brackets(text){
 const pair={')':'(',']':'[','}':'{'},stack=[],rows=[]
 let bad=''
 for(const c of text){
  if('([{'.includes(c))stack.push(c)
  else if(pair[c]){const top=stack.at(-1);if(top!==pair[c]){bad=top?'“'+c+'” does not match “'+top+'” on top of the stack.':'“'+c+'” arrives while the stack is empty.';rows.push([c,'stop']);break}stack.pop()}
  else{bad='Only the brackets ( ) [ ] { } are allowed here.';rows.push([c,'stop']);break}
  rows.push([c,stack.join(' ')||'empty'])
 }
 if(!bad&&stack.length)bad='The input is over and the stack still holds '+stack.join(' ')+'.'
 return {rows,bad}
}
function drawStack(){
 const {rows,bad}=brackets($('#lgStackIn').value.replace(/\s/g,''))
 $('#lgStackRows').innerHTML='<table><tr><th>Symbol</th>'+rows.map(r=>'<td>'+esc(r[0])+'</td>').join('')+'</tr><tr><th>Stack after it</th>'+rows.map(r=>'<td>'+esc(r[1])+'</td>').join('')+'</tr></table>'
 $('#lgStackRead').textContent=bad?'Rejected. '+bad:'Accepted. Every bracket found its partner and the stack is empty.'
}
$('#lgStackIn').oninput=drawStack;drawStack()
practice('#lgDrill',[
 ['A voice repeats its pattern 200 times in a second. How long is one period?','ms',5,.01,'Divide 1,000 ms by the number of repetitions.','1,000 / 200 = 5 ms.'],
 ['A voice has a fundamental of 110 Hz. What is the frequency of its fourth harmonic?','Hz',440,.01,'Harmonics are whole-number multiples.','4 × 110 = 440 Hz.'],
 ['A machine for words allows 3 prefixes or none, 5 roots, and 2 suffixes or none. How many words does it accept?','words',60,.01,'“Or none” is one more choice.','4 × 5 × 3 = 60.'],
 ['A suffix occurs 20,000 times, and 50 of its words occur once. How many new words do you expect in the next 1,000 occurrences?','words',2.5,.01,'Find the share of words that occur once.','50 / 20,000 = 0.0025, and 0.0025 × 1,000 = 2.5.'],
 ['Two paths lead to one output, with probabilities 0.12 and 0.15. What is the total probability of that output?','decimal form',.27,.001,'Alternatives add.','0.12 + 0.15 = 0.27.'],
 ['A nondeterministic machine has 6 states. How many subsets of states exist?','subsets',64,.01,'Each state is either in the set or not.','2 × 2 × 2 × 2 × 2 × 2 = 64.'],
 ['In how many ways can a line of 6 letters be divided, if any piece may be a word?','ways',32,.01,'There are 5 gaps, and each has a border or not.','2 to the power 5 is 32.']
])
})();
;(function(){
sliders('#voiceVars',[['Fundamental (Hz)',80,260,5,125],['Resonance (Hz)',300,1500,25,750]],(f,r)=>{
 const amp=x=>.08+.92*Math.exp(-((x-r)**2)/(2*160**2)),X=x=>46+x*.26
 let g='<path d="M46 14V211H566" fill="none" stroke="var(--ink)"/>',peak=0,best=-1
 for(let x=0;x<=2000;x+=500)g+='<text x="'+X(x)+'" y="234" text-anchor="middle" fill="var(--ink)">'+x+' Hz</text>'
 for(let i=1;i*f<=2000;i++){
 const x=i*f,y=amp(x)/Math.sqrt(i)
 if(y>best){best=y;peak=x}
 g+='<path stroke="var(--neg)" stroke-width="5" d="M'+X(x)+' 211V'+(211-182*y)+'"/>'
 }
 const env=Array.from({length:201},(_,i)=>[X(i*10),211-182*amp(i*10)].join(','))
 $('#harmonicMap').innerHTML=g+'<polyline fill="none" stroke="var(--red)" stroke-width="2" points="'+env.join(' ')+'"/>'
 $('#voiceReport').textContent='One period lasts '+round(1000/f,2)+' ms. The lines are '+f+' Hz apart. The strongest harmonic in this model is '+peak+' Hz. The red curve shows the filter alone.'
})
const nouns=[['cat','/t/',0],['dog','/g/',1],['bus','/s/',2],['judge','/dʒ/',2],['key','/iː/',1],['cliff','/f/',0]]
bank('#pluralStem',nouns.map(v=>v[0]),i=>{
 const [w,x,k]=nouns[i]
 $('#pluralPrompt').textContent='Stem '+w+' ends in '+x+'. Which ending follows?'
 $('#pluralFeedback').textContent='Listen for the final sound, then pick an ending.'
 bank('#pluralAnswers',['/s/','/z/','/ɪz/'],j=>$('#pluralFeedback').textContent=(j===k?'Correct. ':'Reconsider. ')+['The final sound is voiceless and nonsibilant.','A voiced nonsibilant takes /z/.','The final sibilant calls for an extra syllable.'][k],-1)
})
let sequence=[]
const tokens=['RE','READ','LOCK','ABLE','S'],states=['Start','Prefix','Root','End','Dead']
function trace(){
 let q=0,s=''
 sequence.forEach(i=>{
 const prev=q;q=q===0&&i===0?1:q<2&&(i===1||i===2)?2:q===2&&i>2?3:4
 s+='<tr><td>'+states[prev]+'</td><td>'+tokens[i]+'</td><td>'+states[q]+'</td></tr>'
 })
 $('#morphState').textContent=states[q]+' · '+(q===2||q===3?'Accepted':q===4?'Rejected. Undo the first invalid transition.':'Incomplete')+' · '+(sequence.map(i=>tokens[i]).join(' + ')||'ε')
 $('#morphHistory').innerHTML=s?'<table><tr><th>From</th><th>Symbol</th><th>To</th></tr>'+s+'</table>':''
 $('#morphBack').disabled=!sequence.length
 return q
}
bank('#morphTokens',tokens,i=>{sequence.push(i);trace()},-1)
$('#morphBack').onclick=()=>{sequence.pop();trace()};$('#morphClear').onclick=()=>{sequence=[];trace()};trace()
const corpus=[['low',5],['lower',2],['newest',6],['widest',3]]
let merges=[],pending
function encodeWord(word){
 return merges.reduce((list,[a,b])=>{
 let out=[]
 for(let i=0;i<list.length;i++){if(list[i]===a&&list[i+1]===b){out.push(a+b);i++}else out.push(list[i])}
 return out
 },Array.from(word))
}
function bpe(){
 const counts=new Map()
 let sum=0
 const rows=corpus.map(([word,times])=>{
 const parts=encodeWord(word);sum+=times*parts.length
 parts.slice(1).forEach((s,i)=>{const pair=parts[i]+' '+s;counts.set(pair,(counts.get(pair)||0)+times)})
 return '<tr><td>'+word+'</td><td>'+times+'</td><td>'+parts.join(' · ')+'</td></tr>'
 })
 pending=[...counts.keys()].sort((a,b)=>counts.get(b)-counts.get(a)||(a<b?-1:1))[0]
 $('#mergeList').innerHTML='<table><tr><th>Word</th><th>Count</th><th>Segmentation</th></tr>'+rows.join('')+'</table>'
 $('#mergeRead').textContent=merges.length+' merges · '+sum+' training tokens · '+(pending?'Next pair ['+pending+'] occurs '+counts.get(pending)+' times.':'No pairs remain.')+' Test segmentation · '+encodeWord($('#unseenWord').value).join(' · ')
 $('#mergeNext').disabled=!pending
}
$('#mergeNext').onclick=()=>{if(pending)merges.push(pending.split(' '));bpe()};$('#mergeReset').onclick=()=>{merges=[];bpe()};$('#unseenWord').oninput=bpe;bpe()
})();
