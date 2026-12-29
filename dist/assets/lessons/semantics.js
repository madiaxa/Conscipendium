'use strict';
;(function(){
askSeries('sxUnit',[
 ['“The reader in the hall closed the window.” Are the words “in the hall” a unit?',0,'You can ask “Which reader?” and move or drop the phrase as a whole.'],
 ['“The reader in the hall closed the window.” Are the words “hall closed” a unit?',1,'“Hall” belongs to the subject and “closed” to the verb phrase. No test applies to the two together.'],
 ['“Ben put the letter on the desk.” Are the words “put the letter on the desk” a unit?',0,'“Did so” can replace them, as in “Ben did so, and Ada did so too.”'],
 ['“Ada called up the archive.” Are the words “up the archive” a unit here?',1,'You cannot ask “Up what did Ada call?” The word “up” belongs to the verb, as in “called the archive up.”'],
 ['“Ada walked up the stairs.” Are the words “up the stairs” a unit here?',0,'“Up the stairs walked Ada” is possible, and “there” can replace the phrase. The same word “up” behaves differently from its use in “call up.”']
],['A unit','Not a unit'],'Try to replace the words, ask for them or move them.')
askSeries('sxFrame',[
 ['“The boxes on the shelf is heavy.”',0,'The head of the subject is “boxes,” which is plural. “Shelf” is only nearer.'],
 ['“Ben devoured.”',1,'“Devour” requires an object. “Ben ate” would be complete.'],
 ['“Ada put the letter.”',1,'“Put” requires a place as well as an object.'],
 ['“The ideas slept a map.”',1,'“Sleep” takes no object. That ideas do not sleep is a separate, factual oddity.'],
 ['“The quiet number drank seven.”',2,'The subject agrees with the verb and “drink” may have an object. Only the content is absurd.'],
 ['“This letters are old.”',0,'“This” is singular and “letters” is plural.']
],['Agreement','Frame of the verb','Form is fine, content is odd'],'Ask which demand is not met.')
askSeries('sxBind',[
 ['“Ada said that Clara admired herself.” Whom does “herself” mean?',1,'The partner must be in the same clause. That clause is “Clara admired herself.”'],
 ['“Ada said that Clara admired her.” Can “her” mean Clara?',2,'Clara is in the same clause as the pronoun, so she is ruled out. “Her” can mean Ada or somebody else.',['Yes, only Clara','Yes, Clara or Ada','No']],
 ['“Ada’s sister admired herself.” Whom does “herself” mean?',2,'Ada is buried inside the subject. The partner is the whole subject, the sister.',['Ada','Either of them','The sister']],
 ['“Ada’s sister admired her.” Can “her” mean Ada?',0,'Ada does not c-command the pronoun, so nothing forbids it. Only the sister is ruled out.',['Yes','No']],
 ['“She smiled when Ada came in.” Can “she” mean Ada?',1,'The pronoun is the subject of the whole sentence and c-commands the name. A name may not have such a partner. In “When she came in, Ada smiled,” it is possible.',['Yes','No']]
],['Ada','Clara','Either of them'],'Find the clause of the pronoun, then look at the tree.')
// Categories and meanings. Each step lists the pieces that are left.
const deriv=[
 [[['Ada','NP','Ada'],['smiled','S\\NP','λx. Smile(x)']],[['Ada smiled','S','Smile(Ada)']]],
 [[['Ada','NP','Ada'],['chose','(S\\NP)/NP','λy. λx. Choose(x, y)'],['Atlas','NP','Atlas']],[['Ada','NP','Ada'],['chose Atlas','S\\NP','λx. Choose(x, Atlas)']],[['Ada chose Atlas','S','Choose(Ada, Atlas)']]],
 [[['Ada','NP','Ada'],['smiled','S\\NP','λx. Smile(x)'],['quickly','(S\\NP)\\(S\\NP)','λK. λx. Quickly(K)(x)']],[['Ada','NP','Ada'],['smiled quickly','S\\NP','λx. Quickly(Smile)(x)']],[['Ada smiled quickly','S','Quickly(Smile)(Ada)']]],
 [[['chose','(S\\NP)/NP','λy. λx. Choose(x, y)'],['Ada','NP','Ada']],[['chose Ada','S\\NP','λx. Choose(x, Ada)']]]]
let cat=1,at=0
function drawCat(){
 const row=deriv[cat][at],end=at===deriv[cat].length-1
 $('#sxCatRows').innerHTML='<table><tr><th>Piece</th><th>Category</th><th>Meaning</th></tr>'+row.map(r=>'<tr>'+r.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</table>'
 $('#sxCatStep').disabled=end
 $('#sxCatRead').textContent=!end?'Find a piece that looks for its neighbor. A forward slash looks to the right and a backslash to the left.':row[0][1]==='S'?'One piece with the category S is left. The words form a sentence, and its meaning is '+row[0][2]+'.':'One piece is left, but its category is '+row[0][1]+'. It still looks for a noun phrase on its left, so this is not a sentence.'
}
bank('#sxCatPick',['Ada smiled','Ada chose Atlas','Ada smiled quickly','chose Ada'],i=>{cat=i;at=0;drawCat()},1)
$('#sxCatStep').onclick=()=>{if(at<deriv[cat].length-1)at++;drawCat()};$('#sxCatAgain').onclick=()=>{at=0;drawCat()}
// Tall for a group. Invented heights in cm.
const groups=[['Jockeys',[152,155,157,160,163,166]],['Adults in a city',[158,164,170,174,179,187]],['Basketball players',[186,193,198,203,207,213]]]
let who=1,margin=5
function drawTall(){
 const h=groups[who][1],mean=h.reduce((a,b)=>a+b)/h.length,cut=mean+margin,X=v=>40+540*(v-145)/75
 let g=svgSeg(40,110,580,110,'ink',2)
 for(let v=150;v<=220;v+=10)g+=svgSeg(X(v),110,X(v),117,'ink',1)+(v%20===0?svgTag(X(v),140,v,'muted','middle'):'')
 g+=h.map(v=>'<circle cx="'+X(v).toFixed(1)+'" cy="96" r="7" fill="var(--'+(v>=cut?'red':'neg')+')"/>').join('')
 g+=svgSeg(X(cut),46,X(cut),118,'ink',2,'6 4')+svgTag(X(cut),36,'threshold','ink',X(cut)>480?'end':'middle')
 g+='<path d="M'+(X(180)-8)+' 60h16l-8 14z" fill="var(--ink)"/>'+svgTag(X(180)+(X(180)>X(cut)?14:-14),72,'180',  'ink',X(180)>X(cut)?'start':'end')+svgTag(580,164,'height in cm','muted','end')
 $('#sxTall').innerHTML=g
 const n=h.filter(v=>v>=cut).length
 $('#sxTallRead').textContent='The average is '+round(mean,1)+' cm and the threshold '+round(cut,1)+' cm. In this group '+n+' of '+h.length+' count as tall. Beside them, a person of 180 cm '+(180>=cut?'counts as tall.':'does not count as tall.')
}
bank('#sxTallPick',groups.map(x=>x[0]),i=>{who=i;drawTall()},1)
sliders('#sxTallVars',[['Margin above the average (cm)',0,12,1,5]],v=>{margin=v;drawTall()})
// Possible worlds. A world is [locked, alarm on, Ada in].
const cases=[...Array(8).keys()].map(i=>[!(i&4),!(i&2),!(i&1)])
const say=[['The case is locked.',w=>w[0]],['If the case is locked, the alarm is on.',w=>!w[0]||w[1]],['The case is locked or the alarm is on.',w=>w[0]||w[1]],['Ada is in.',w=>w[2]],['Ada is not in.',w=>!w[2]],['Ada might be in.',null]]
let left=cases.map(()=>true)
function drawWorlds(msg){
 $('#sxUpRows').innerHTML='<table><tr><th>World</th><th>Case</th><th>Alarm</th><th>Ada</th><th>Status</th></tr>'+cases.map((w,i)=>'<tr><td>'+(i+1)+'</td><td>'+(w[0]?'locked':'open')+'</td><td>'+(w[1]?'on':'off')+'</td><td>'+(w[2]?'in':'away')+'</td><td>'+(left[i]?'<strong>possible</strong>':'removed')+'</td></tr>').join('')+'</table>'
 $('#sxUpRead').textContent=msg
}
function utter(i){
 const [text,test]=say[i],now=left.filter(Boolean).length
 if(!test){drawWorlds('“'+text+'” '+(cases.some((w,k)=>left[k]&&w[2])?'The test succeeds, since a remaining world has Ada in. No world is removed.':'The test fails. In every remaining world Ada is away, so the statement clashes with what is accepted.'));return}
 const next=cases.map((w,k)=>left[k]&&test(w)),n=next.filter(Boolean).length
 if(!n){drawWorlds('“'+text+'” would remove every remaining world. It contradicts what is accepted, so nothing was changed.');return}
 left=next;drawWorlds('“'+text+'” '+(now===n?'No world is removed, so the statement was no news.':'It removes '+(now-n)+' of '+now+' worlds.')+' '+n+(n===1?' remains.':' remain.'))
}
bank('#sxUpPick',say.map(s=>s[0]),utter,-1)
$('#sxUpAgain').onclick=()=>{left=cases.map(()=>true);drawWorlds('All eight worlds are possible.')};$('#sxUpAgain').onclick()
// Rational speech acts. Objects are the square and the circle, both blue.
let extra=0,prior=.5,alpha=1
function rsa(more,prior,alpha){
 const words=[['blue',[1,1]],['square',[1,0]],...(more?[['circle',[0,1]]]:[])],start=[1-prior,prior]
 const literal=words.map(([,fit])=>{const t=fit[0]+fit[1];return fit.map(v=>v/t)})
 const speaker=words.map(()=>[0,0])
 for(const o of [0,1]){
  const weight=words.map(([,fit],u)=>fit[o]?literal[u][o]**alpha:0),t=weight.reduce((a,b)=>a+b)
  weight.forEach((v,u)=>speaker[u][o]=v/t)
 }
 const listener=words.map((_,u)=>{const s=speaker[u].map((v,o)=>v*start[o]),t=s[0]+s[1];return s.map(v=>v/t)})
 return {words:words.map(w=>w[0]),literal,speaker,listener}
}
function drawRsa(){
 const r=rsa(extra,prior,alpha)
 $('#sxRsaRows').innerHTML='<table><tr><th>Word</th><th>Literal listener: circle</th><th>Speaker, for the square</th><th>Speaker, for the circle</th><th>Reasoning listener: circle</th></tr>'+r.words.map((w,u)=>'<tr><td>'+w+'</td>'+[r.literal[u][1],r.speaker[u][0],r.speaker[u][1],r.listener[u][1]].map(v=>'<td>'+round(100*v,1)+'%</td>').join('')+'</tr>').join('')+'</table>'
 const a=100*prior,b=100*r.listener[0][1]
 $('#sxRsaRead').textContent='At the start the circle had '+round(a,1)+'%. After “blue,” the reasoning listener gives it '+round(b,1)+'%. '+(Math.abs(a-b)<.05?'What was left unsaid makes no difference here.':'The speaker did not say “square,” and that counts as evidence for the circle.')
}
bank('#sxRsaWords',['Words: blue, square','Words: blue, square, circle'],i=>{extra=i;drawRsa()})
sliders('#sxRsaVars',[['Circle at the start (share)',.05,.95,.05,.5],['Strictness α of the speaker',0,8,.5,1]],(p,a)=>{prior=p;alpha=a;drawRsa()})
})();
;(function(){
 const catalan=n=>{let c=1;for(let i=0;i<n;i++)c=c*2*(2*i+1)/(i+2);return Math.round(c)}
 sliders('#sxTreeVars',[['Prepositional phrases',0,10,1,2]],n=>{
  const pts=[...Array(11).keys()].map(k=>[k,Math.log10(catalan(k+1))])
  plotChart('#sxTrees',[['Trees',pts,'red']],[0,10,0,5],'Prepositional phrases','Trees (powers of ten)',[[n,pts[n][1],'','ink']])
  $('#sxTreeRead').textContent=n+(n===1?' phrase gives ':' phrases give ')+commas(catalan(n+1))+(n?' trees.':' tree.')+' On this axis 3 means a thousand and 4 means ten thousand.'
 })
 const w=['readers','study','old','maps'],gold={0:1,2:3,3:1};let pile,next,arcs,moves
 const X=i=>80+i*150
 function dep(msg){
  let g=w.map((t,i)=>svgTag(X(i),130,t,'ink','middle')).join('')
  for(const [h,d] of arcs){const a=X(h),b=X(d),y=108,top=y-24-Math.abs(h-d)*22;g+='<path d="M'+a+' '+y+'C'+a+' '+top+' '+b+' '+top+' '+b+' '+y+'" fill="none" stroke="var(--red)" stroke-width="2.5"/><path d="M'+(b-6)+' '+(y-10)+'L'+b+' '+y+'L'+(b+6)+' '+(y-10)+'" fill="none" stroke="var(--red)" stroke-width="2.5"/>'}
  g+=svgTag(30,185,'Pile:','muted')+svgTag(90,185,pile.map(i=>w[i]).join('  ')||'empty','neg')+svgTag(30,220,'To come:','muted')+svgTag(120,220,w.slice(next).join('  ')||'nothing','ink')
  $('#sxDep').innerHTML=g
  const done=next===4&&pile.length===1
  if(done){const ok=arcs.filter(([h,d])=>gold[d]===h).length;msg=ok===3?'Finished in '+moves+' moves. All three words have the head we wanted, and “study” is the root.':'Finished, with '+ok+' of 3 heads as intended. The root is “'+w[pile[0]]+'.” Start again and attach a word only when its own dependents are complete.'}
  $('#sxDepRead').textContent=msg||'Moves so far: '+moves+'.'
  $('#sxShift').disabled=next===4;$('#sxLeft').disabled=$('#sxRight').disabled=pile.length<2
 }
 const fresh=()=>{pile=[];next=0;arcs=[];moves=0;dep('The pile is empty. Only a shift is possible.')}
 $('#sxShift').onclick=()=>{pile.push(next++);moves++;dep()}
 $('#sxLeft').onclick=()=>{const t=pile.pop(),b=pile.pop();arcs.push([t,b]);pile.push(t);moves++;dep()}
 $('#sxRight').onclick=()=>{const t=pile.pop();arcs.push([pile[pile.length-1],t]);moves++;dep()}
 $('#sxAgain').onclick=fresh;fresh()
 sliders('#sxSetVars',[['Readers who did not smile',0,10,1,2],['Readers who smiled',0,10,1,3],['Others who smiled',0,10,1,4]],(a,b,c)=>{
  $('#sxSet').innerHTML='<circle cx="240" cy="135" r="100" fill="var(--neg)" opacity=".2" stroke="var(--neg)" stroke-width="2"/><circle cx="380" cy="135" r="100" fill="var(--red)" opacity=".2" stroke="var(--red)" stroke-width="2"/>'+svgTag(185,142,String(a),'ink','middle')+svgTag(310,142,String(b),'ink','middle')+svgTag(435,142,String(c),'ink','middle')+svgTag(130,40,'Readers','neg','end')+svgTag(490,40,'Smiled','red')
  const rows=[['Every reader smiled',a===0],['Some reader smiled',b>0],['No reader smiled',b===0],['Most readers smiled',b>a],['At least three readers smiled',b>=3],['Not every reader smiled',a>0]]
  $('#sxSetTable').innerHTML='<table><tr><th>Sentence</th><th>Truth</th></tr>'+rows.map(r=>'<tr><td>'+r[0]+'</td><td>'+(r[1]?'true':'false')+'</td></tr>').join('')+'</table>'
  $('#sxSetRead').textContent=a+b===0?'There are no readers. “Every” is true, because nobody breaks the claim, and “no” is true as well.':'There are '+(a+b)+' readers. “Most” compares '+b+' with '+a+'.'
 })
 const tenses=[['She left',[['E, R',220],['S',420]],'The event and the reference time coincide, before the speech.'],['She has left',[['E',220],['R, S',420]],'The event is earlier, and we view it from the present.'],['She had left',[['E',140],['R',300],['S',460]],'We look from a past moment back to something even earlier.'],['She will leave',[['S',220],['R, E',420]],'Speech comes first. The event is viewed from its own time.'],['She will have left',[['S',140],['E',300],['R',460]],'From a future moment, the event already lies behind. English leaves open whether the event is still ahead of the speech, and the drawing shows the usual case.']]
 bank('#sxTensePick',tenses.map(t=>t[0]),i=>{
  $('#sxTense').innerHTML=svgSeg(50,100,560,100,'ink',2.5)+'<path d="M550 92L562 100L550 108" fill="none" stroke="var(--ink)" stroke-width="2.5"/>'+tenses[i][1].map(([k,x])=>'<circle cx="'+x+'" cy="100" r="8" fill="var(--'+(k.includes('E')?'red':'neg')+')"/>'+svgTag(x,76,k,'ink','middle')).join('')+svgTag(560,140,'time','muted','end')
  $('#sxTenseRead').textContent=tenses[i][2]
 })
 askSeries('sxLayer',[
  ['“Ada chose an atlas.” Conclusion: Ada chose a book.',0,'If every atlas is a book, the first sentence cannot be true while the second is false.'],
  ['“Ben returned the map again.” Conclusion: Ben had returned the map before.',1,'“Did Ben return the map again?” and “Ben did not return the map again” still take the earlier return for granted.'],
  ['“Ada read some of the letters.” Conclusion: Ada did not read all of them.',2,'You can continue with “in fact, all of them.” The conclusion is canceled without contradiction.'],
  ['“Ben knows that the archive is closed.” Conclusion: The archive is closed.',1,'“Ben does not know that the archive is closed” still suggests that it is closed. The positive sentence also entails it.'],
  ['“Is there a café nearby?” “There is one behind the station.” Conclusion: It is probably open.',2,'The answer would be of little use otherwise. The speaker could add that it is closed today.']
 ],['Entailment','Presupposition','Implicature'],'Use the three tests: cancel it, negate the sentence, deny the conclusion.')
 practice('#sxPractice',[
  ['How many trees does our grammar give for a sentence with three prepositional phrases after the object?','trees',14,.01,'The counts run 1, 2, 5 and on.','The next Catalan number is 14.'],
  ['How many moves does a transition parser need for 9 words?','moves',17,.01,'2n − 1.','9 shifts and 8 arcs.'],
  ['How many spans of length two or more does a chart for 6 words contain?','spans',15,.01,'Count the spans by length.','5 + 4 + 3 + 2 + 1 = 15.'],
  ['A verb is followed by “from” in 24 of 1,000 uses and a noun in 6 of 1,000. How many times as strongly does the verb attract it?','times',4,.01,'Divide the shares.','0.024 / 0.006 = 4.'],
  ['Two trees have the weights 0.0018 and 0.0006. What share belongs to the first?','percent',75,.05,'Divide by the sum.','0.0018 / 0.0024 = 75%.'],
  ['A parser returns 20 spans, the reference has 25, and 18 agree. What is F1?','percent',80,.05,'F1 = 2 × 18 / (20 + 25).','36 / 45 = 80%.'],
  ['Of 11 readers, how many must smile at least for “most readers smiled” to be true?','readers',6,.01,'More inside than outside.','6 is more than 5.']
 ])
})();
;(function(){
const phrase=['readers','study','maps','with','notes']
function tree(high){
 const pp=['PP',['P','with'],['NP','notes']],vp=['VP',['V','study'],['NP','maps']]
 const root=['S',['NP','readers'],high?['VP',vp,pp]:['VP',['V','study'],['NP',['NP','maps'],pp]]]
 let i=0,g='',nodes=''
 function visit(t,depth){
 const leaf=typeof t==='string',label=leaf?t:t[0],y=leaf?289:26+depth*50
 const children=leaf?[]:t.slice(1).map(c=>visit(c,depth+1))
 const x=leaf?67+121*i++:children.reduce((s,a)=>s+a.x,0)/children.length
 for(const c of children)g+='<path d="M'+x+' '+(y+12)+'L'+c.x+' '+(c.y-14)+'" stroke="var(--'+(c.label==='PP'?'red':'muted')+')" stroke-width="'+(c.label==='PP'?3:1.5)+'"/>'
 nodes+='<text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" font-size="'+(leaf?18:16)+'" fill="var(--'+(label==='PP'?'red':'ink')+')">'+label+'</text>'
 return {x,y,label}
 }
 visit(root,0)
 $('#syntaxTree').innerHTML=g+nodes
 $('#parseMeaning').textContent=high?'VP attachment · The readers use notes to study.':'NP attachment · The maps have notes.'
}
bank('#parseChoices',['Modify maps','Modify study'],tree)
let words=phrase,p=.3,q=.2
function parse(w,p,q){
 const n=w.length,c=Array.from({length:n},()=>Array.from({length:n+1},()=>({})))
 const rules=[['S','NP','VP',1],['VP','V','NP',1-q],['VP','VP','PP',q],['NP','NP','PP',p],['PP','P','NP',1]]
 w.forEach((word,i)=>{const tag=word==='study'?'V':word==='with'?'P':'NP',a=tag==='NP'?(1-p)/3:1;c[i][i+1][tag]=[1,a,a]})
 for(let l=2;l<=n;l++)for(let i=0;i<=n-l;i++){
 const j=i+l
 for(let k=i+1;k<j;k++)for(const [A,B,C,a] of rules){
 const b=c[i][k][B],d=c[k][j][C]
 if(!b||!d)continue
 const z=c[i][j][A]??=[0,0,0]
 z[0]+=b[0]*d[0];z[1]+=a*b[1]*d[1];z[2]=Math.max(z[2],a*b[2]*d[2])
 }
 }
 return c
}
function chart(){
 const c=parse(words,p,q),n=words.length,z=c[0][n].S
 $('#chartWords').textContent=words.map((s,i)=>i+' '+s).join(' ')+' '+n
 $('#chartGrid').innerHTML='<table class="squares"><tr><th>i / j</th>'+words.map((_,j)=>'<th>'+(j+1)+'</th>').join('')+'</tr>'+c.map((row,i)=>'<tr><th>'+i+'</th>'+row.slice(1).map((v,j)=>'<td>'+(j<i?'':Object.entries(v).map(([a,b])=>a+(b[0]>1?'<sup>'+b[0]+'</sup>':'')).join(', ')||'·')+'</td>').join('')+'</tr>').join('')+'</table>'
 $('#insideScore').textContent=z?z[0]+(z[0]===1?' tree':' trees')+'. Probability of the sentence '+z[1].toPrecision(4)+', of the best tree '+z[2].toPrecision(4)+'. The best tree has a share of '+round(100*z[2]/z[1],1)+'%.'+(n===5?' The reading “maps with notes” has '+round(100*p/(p+q),1)+'%.':''):'No complete parse under these rules.'
}
bank('#chartSentence',['One PP','Two PPs','No PP','Missing object'],i=>{words=[phrase,[...phrase,'with','maps'],phrase.slice(0,3),phrase.slice(0,2)][i];chart()})
sliders('#chartParams',[['NP recursion p',.05,.45,.01,.3],['VP recursion q',.05,.8,.01,.2]],(a,b)=>{p=a;q=b;chart()})
const maps=['Coast','River','Valley'],names=['Lin','Noor','Ari']
$('#readingMatrix').innerHTML='<table><tr><th>Chooses</th>'+maps.map(t=>'<th>'+t+'</th>').join('')+'</tr>'+names.map((s,i)=>'<tr><th>'+s+'</th>'+maps.map((t,j)=>'<td><input type="checkbox" id="choiceMap'+(i*3+j)+'" aria-label="'+s+' chooses '+t+'"></td>').join('')+'</tr>').join('')+'</table>'
const cells=Array.from({length:9},(_,i)=>$('#choiceMap'+i))
function scope(){
 const empty=names.filter((_,i)=>!cells.slice(3*i,3*i+3).some(c=>c.checked)),common=maps.filter((m,j)=>names.every((_,i)=>cells[3*i+j].checked))
 $('#readingResult').textContent='“For every reader there is a map” is '+(empty.length?'false, because nothing was chosen by '+empty.join(' and ')+'.':'true.')+' “There is a map that every reader chose” is '+(common.length?'true, with '+common.join(' and ')+'.':'false.')
}
cells.forEach(c=>c.onchange=scope)
bank('#readingOptions',['Separate maps','One shared map','Clear'],k=>{cells.forEach((c,i)=>c.checked=k===0?i%4===0:k===1?i%3===0:false);scope()})
practice('#languageChecks',[
 ['For p = 0.25, q = 0.15, what is the posterior probability of low attachment with one PP?','percent',62.5,.05,'Cancel the shared base rules.','0.25/(0.25 + 0.15) = 0.625.'],
 ['How many nonempty contiguous spans does a five-word sentence have?','spans',15,0,'There are five one-word spans, four two-word spans and so on.','5 + 4 + 3 + 2 + 1 = 15.'],
 ['Of 20 predicted labeled spans, 16 match a set of 30 reference spans. Compute F1.','percent',64,.01,'Twice the matches divided by the total size of both sets.','32/50 = 0.64.']
])
})();
