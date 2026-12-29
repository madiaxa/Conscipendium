'use strict';
;(function(){
 const dull=['It was a dark and windy evening.','Noor was a really nice woman who worked at the ferry office and had done so for many years.','She was feeling somewhat bored, as she often did on evenings like this.','Suddenly, something very strange happened.','She found a ticket, and it was a mysterious ticket which would change her life forever.']
 const live=['The ticket was for tomorrow, one way, and Noor had not sold it.','She had sold every ticket on this pier for nineteen years.','She held it under the lamp and looked at the number, the date and the crooked seven.','She always made her sevens like that.','Below the seat it said, in the same blue ink, bring the green coat.']
 let text=dull,seen=1
 const showStop=()=>{
  $('#stStopText').innerHTML=text.slice(0,seen).map(s=>'<p>'+esc(s)+'</p>').join('')
  $('#stStopNext').disabled=seen===text.length
  $('#stStopNote').textContent=seen<text.length?'Sentence '+seen+' of '+text.length+'. Do you want the next one?':text===dull?'Five sentences. Try to draw any of them. Then try to say what Noor will do next.':'Five sentences. How many questions are you carrying now? Nobody told you that this was strange.'
 }
 bank('#stStopPick',['Version A','Version B'],i=>{text=i?live:dull;seen=1;showStop()})
 $('#stStopNext').onclick=()=>{if(seen<text.length)seen++;showStop()}

 // Every question opens at one beat and is answered at another. A question with its answer first was never open.
 const wonders=['Who wrote it?','Deniz’s secret?','Will she go?']
 function openAt(rows,beat){return rows.map(([from,to],i)=>beat>=from&&beat<to?i:-1).filter(i=>i>=0)}
 sliders('#stGapVars',[['First answer comes at beat',1,9,1,3],['Second question opens at beat',1,8,1,5],['Third question opens at beat',1,8,1,7]],(a,b,c)=>{
  const rows=[[1,a],[b,8],[c,9]],X=k=>214+48*(k-1),counts=[1,2,3,4,5,6,7,8].map(k=>openAt(rows,k).length)
  let g=''
  for(let k=1;k<=8;k++)g+=svgTag(X(k)+24,28,String(k),'muted','middle')+(counts[k-1]?'':'<rect x="'+X(k)+'" y="40" width="48" height="200" fill="var(--tint)"/>')
  wonders.forEach((name,i)=>{
   const y=78+58*i,[from,to]=rows[i]
   g+=svgTag(8,y+5,name,'ink')+svgSeg(X(1),y,X(9),y,'line',2)
   if(to>from)g+='<rect x="'+X(from)+'" y="'+(y-13)+'" width="'+48*(to-from)+'" height="26" rx="6" fill="var(--'+(i===0?'red':i===1?'neg':'muted')+')"/>'
  })
  for(let k=1;k<=8;k++)g+=svgTag(X(k)+24,258,String(counts[k-1]),'muted','middle')
  $('#stGap').innerHTML=g+svgTag(8,28,'Beat','muted')+svgTag(8,258,'Questions open','muted')
  const empty=counts.map((n,i)=>n?0:i+1).filter(Boolean),full=Math.max(...counts)
  $('#stGapRead').textContent=(b>=8?'The second question opens too late to matter in this scene. ':'')+(empty.length?'Nothing is open at beat'+(empty.length>1?'s ':' ')+empty.join(', ').replace(/, (\d)$/,' and $1')+'. A reader can put the book down there without missing anything. ':'At least one question is open at every beat. ')+(a>8?'The first question is not answered in this scene, so the next one owes the reader an answer. ':'')+(a===1?'The first answer comes together with the question, so nobody had time to wonder. ':'')+(full===3?'At the busiest point the reader carries three questions.':'')
 })

 askSeries('stLink',[
  ['Noor finds the ticket. ___ she looks up who was on duty.',0,'Finding the ticket is the reason for the search. If the first event had not happened, the second would not either.'],
  ['She wants to ask Deniz. ___ Deniz has not come to work.',1,'The second event stands in the way of what she wants. That is a new obstacle.'],
  ['She buys bread. ___ she meets her neighbor.',2,'Nothing connects these. Cut one, or let the neighbor be the reason why she does not get the bread home.'],
  ['The drawer is locked. ___ she takes the key from the harbor master’s coat.',0,'The lock forces a choice, and the choice has a price. This is what moves a plot.'],
  ['She has the key. ___ the harbor master is standing in the door.',1,'She has reached one thing, and it brings the next problem with it.']
 ],['so','but','and then'],'Choose the word that belongs in the gap.')

 // [short label, sentence, scenes that must come before it]
 const scenes=[
  ['The green coat','Noor finds the green coat in the locker of a woman who drowned in 1974.',[3]],
  ['The boat','At 6:10 Noor boards the boat, wearing the coat.',[0,2]],
  ['The choice','Deniz begs her not to go, and she has to choose between his fear and her question.',[0,4]],
  ['The key','Noor steals the key to the lockers, because the ticket mentions a coat.',[5]],
  ['The ledger','Deniz sees the key in her hand and admits that such a ticket turns up in the ledger every nineteen years.',[3]],
  ['The ticket','Noor finds a ticket for tomorrow in her own handwriting.',[]]
 ]
 let told=[]
 const missing=i=>scenes[i][2].filter(k=>!told.includes(k))
 const showCards=note=>{
  $('#stCardPick').innerHTML=scenes.map((s,i)=>'<button type="button"'+(told.includes(i)?' disabled':'')+'>'+esc(s[0])+'</button>').join('')
  $$('#stCardPick button').forEach((b,i)=>b.onclick=()=>addCard(i))
  $('#stCardList').innerHTML=told.map(i=>'<li>'+esc(scenes[i][1])+'</li>').join('')
  $('#stCardRead').textContent=note
 }
 const addCard=i=>{
  const need=missing(i)
  if(told.includes(i))return
  if(need.length){showCards('“'+scenes[i][0]+'” does not work yet. Something that causes it is missing: '+need.map(k=>'“'+scenes[k][0].toLowerCase()+'”').join(' and ')+'.');return}
  told.push(i)
  showCards(told.length<scenes.length?'That follows. What does it lead to?':'Every scene has its cause before it. The coat and the ledger can change places, since neither needs the other. That is a real choice. Which of the two should Noor know first?')
 }
 $('#stCardReset').onclick=()=>{told=[];showCards('Which scene needs nothing before it?')}
 showCards('Which scene needs nothing before it?')

 const talk='<p>“You’re early,” Deniz said.</p><p>“I couldn’t sleep.” Noor put her bag on the counter. “Is there coffee?”</p><p>He looked at the clock. “There’s always coffee.”</p>'
 const knows=[
  ['Surprise',talk+'<p>Under the coffee machine lay the page he had torn from the ledger.</p>','Nobody knew anything until the last line. The jolt is real, and it lasts for one line. A reader who goes back will find that he looked at the clock.'],
  ['Suspense','<p>At ten to six Deniz had torn the page from the ledger, heard her step on the stairs and pushed it under the coffee machine.</p>'+talk,'The same talk, word for word. Now you know where the page is and Noor does not. “Is there coffee?” has become a dangerous question.'],
  ['Mystery','<p>A page was missing from the ledger. It had been there last night.</p>'+talk,'You know what Noor knows. Deniz may know more than both of you. You begin to weigh each of his words.']
 ]
 bank('#stKnowPick',knows.map(k=>k[0]),i=>{$('#stKnowText').innerHTML=knows[i][1];$('#stKnowNote').textContent=knows[i][2]})

 const views=[
  ['I, Noor','I counted the money twice. The man at the window had been standing there since the second bell, and I was not going to be the first to look up.','First person. You hear her voice and get her pride for free. You can know only what she knows, and only what she is willing to tell you.'],
  ['Close to Noor','Noor counted the money twice. The man was still there. Did he have nowhere to go? She would not look up first.','Close third person. The question in the middle is hers, although nobody says that she thought it.'],
  ['Close to the man','She counted the money, and then she counted it again. He had rehearsed the sentence all the way across on the boat, and now it was gone.','The same seconds from outside her. Now we wonder about his sentence, and Noor has become the riddle.'],
  ['From far above','Neither of them knew that the last boat had already been cancelled, or that they would laugh about this evening in thirty years.','An all-knowing narrator. It can go anywhere, compare and joke. It pays with distance, since we are no longer in the room.']
 ]
 bank('#stViewPick',views.map(v=>v[0]),i=>{$('#stViewText').textContent=views[i][1];$('#stViewNote').textContent=views[i][2]})

 askSeries('stShow',[
  ['Mr. Vale, the harbor master, is vain.',1,'It is an action, it is odd, and you draw the conclusion yourself.',['He was the vainest man in the harbor.','He had the clock moved so that his portrait would hang in the light.','He had brown eyes, a gray jacket and a cap with a badge.']],
  ['The office has seen better days.',2,'One particular thing carries the age, the neglect and the hope that was once there. The long list makes the reader do the sorting.',['The office was old and shabby and had an atmosphere of decay.','The office had a desk, two chairs, a lamp, a calendar, a rug, a stove, a shelf and a window.','The sign still promised four boats a day, and someone had painted out the four.']],
  ['Noor misses her daughter.',0,'It is a habit that makes no sense without the feeling behind it. She would not say it herself.',['She still bought the cereal with the bear on it, and gave it to the gulls.','Tears ran down her cheeks, for she missed her daughter terribly.','She thought about her daughter, who was tall and lived far away.']],
  ['Nineteen quiet years have passed.',1,'Here telling is better. The reader only has to know that nothing happened, and the voice makes it a pleasure.',['Show five ordinary days, one for each season and one for the anniversary.','For nineteen years the most exciting thing to arrive was the ferry.','Time passed, as it always does, and then more time passed.']]
 ],[],'Which version would you keep?')

 askSeries('stLand',[
  ['The news is that the boat never arrived.',0,'The blow falls on the last word.',['They waited on the pier until it got dark, but the boat never came.','The boat never came, although they waited on the pier until it got dark.','That the boat did not come was noticed by them as they waited.']],
  ['The paragraph is about the lighthouse. The new fact is a woman named Ada.',2,'It begins with what the reader knows and ends with the new name. The next sentence can start with Ada.',['Ada, a woman from the village, was the one who kept the lighthouse.','There was a woman named Ada, and the lighthouse was kept by her at that time.','The lighthouse was kept by a woman from the village, whose name was Ada.']],
  ['A comic line about a hat.',1,'A joke ends on the word that turns it. Anything after that word is an explanation.',['He had lost his hat, which was not his, in the war, as he told everybody.','He told everybody that he had lost his hat in the war. It was not his hat.','It was not his hat that he told everybody he had lost, in the war.']],
  ['A safety notice about a valve.',1,'A reader in danger needs the action first and the reason after. The end position is for emphasis, and a notice is no place for suspense.',['Because of the pressure that may have built up overnight, which can cause burns, open the valve slowly.','Open the valve slowly. Pressure builds up overnight and can cause burns.','It is recommended that the slow opening of the valve be considered.']]
 ],[],'Read all three aloud before you choose.')

 // The bench only counts words and matches short lists.
 const fillers=['very','really','quite','rather','somewhat','just','actually','basically','suddenly','literally','perhaps','simply'],beings=['is','are','was','were','been','being','be']
 const small=new Set('the a an and or but so of to in on at for from with by as if it its he she they we you i his her their our your my is are was were be been had has have that this which who not no would could did do then than there when what up out into over'.split(' '))
 const wordsOf=t=>t.toLowerCase().match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+|[.,]\d+)*/gu)||[]
 function measure(raw){
  const sentences=(raw.match(/[^.!?…]+(?:[.!?…]+(?=[^\s"”’)])[^.!?…]*)*[.!?…]*["”’)]*/g)||[]).map(s=>s.trim()).filter(s=>wordsOf(s).length),lengths=sentences.map(s=>wordsOf(s).length),all=wordsOf(raw)
  const extra=all.filter(w=>fillers.includes(w)),passive=sentences.filter(s=>{const w=wordsOf(s);return w.some((x,i)=>beings.includes(x)&&/(ed|wn|en|ught|ade|old)$/.test(w[i+1]||'')&&!['often','then','when','even','old','cold','been','seven','ten','open'].includes(w[i+1]))}).length
  const seen={}
  all.filter(w=>w.length>3&&!small.has(w)).forEach(w=>seen[w]=(seen[w]||0)+1)
  // The longest stretch in which no two sentences differ by more than two words.
  let best=0
  lengths.forEach((k,i)=>{let low=k,high=k,j=i;while(j<lengths.length&&Math.max(high,lengths[j])-Math.min(low,lengths[j])<=2){low=Math.min(low,lengths[j]);high=Math.max(high,lengths[j]);j++}best=Math.max(best,j-i)})
  return {lengths,total:all.length,extra,passive,run:best,repeats:Object.entries(seen).filter(e=>e[1]>=3).sort((a,b)=>b[1]-a[1]).slice(0,4)}
 }
 const samples=['She took the ticket. She put on her coat. She closed the door. She walked down to the pier. She was very tired. She looked at the boat. The boat was really quite small. The boat was painted white.','She took the ticket and her coat. The door she left open, because if she stopped to lock it she would have time to think, and she had been thinking for nineteen years. The boat was there. It was smaller than she remembered, and someone had painted over the name.','']
 const readBench=()=>{
  const m=measure($('#stBench').value),n=m.lengths.length,top=Math.max(10,...m.lengths),shown=m.lengths.slice(0,60),w=Math.min(54,540/Math.max(1,shown.length))
  let g=svgTag(8,20,'Words in each sentence','muted')+svgSeg(50,170,610,170,'line',2)+svgTag(42,176,'0','muted','end')+svgTag(42,48,String(top),'muted','end')
  shown.forEach((k,i)=>g+='<rect x="'+(56+i*w).toFixed(1)+'" y="'+(170-128*k/top).toFixed(1)+'" width="'+(w*.78).toFixed(1)+'" height="'+(128*k/top).toFixed(1)+'" fill="var(--'+(k===Math.max(...m.lengths)?'red':'neg')+')"/>')
  $('#stBenchPlot').innerHTML=g
  $('#stBenchRead').textContent=!n?'Write or paste a few sentences.':m.total+' words in '+n+' sentence'+(n>1?'s':'')+', '+round(m.total/n,1)+' on average. The shortest has '+Math.min(...m.lengths)+' and the longest '+Math.max(...m.lengths)+'. '+(m.run>=4?'There are '+m.run+' in a row of nearly the same length. ':'')+(m.extra.length?'Words to question: '+[...new Set(m.extra)].join(', ')+'. ':'No words from the filler list. ')+(m.passive?(m.passive===1?'One sentence looks':m.passive+' sentences look')+' passive. ':'')+(m.repeats.length?'Often used: '+m.repeats.map(e=>e[0]+' ('+e[1]+')').join(', ')+'.':'')+(n>60?' The chart shows the first 60 sentences.':'')
 }
 $('#stBench').oninput=readBench
 bank('#stBenchPick',['A flat sample','A livelier sample','Empty page'],i=>{$('#stBench').value=samples[i];readBench()})

 // [part of the sentence, 1 for a part that carries meaning]
 const pieces=[['In the end,',0],['Noor',1],['very',0],['slowly',2],['and carefully',0],['opened up',3],['the old',1],['antique',0],['wooden',2],['door,',1],['which was made of wood,',0],['and she saw that',0],['there was a man',4],['who was',0],['standing there',0],['in the dark.',1]]
 const gone=new Set()
 const showCut=()=>{
  $('#stCut').innerHTML=pieces.map((p,i)=>'<button type="button" aria-pressed="'+gone.has(i)+'">'+esc(p[0])+'</button>').join('')
  $$('#stCut button').forEach((b,i)=>b.onclick=()=>{gone.has(i)?gone.delete(i):gone.add(i);showCut();const again=$$('#stCut button')[i];if(again&&again.focus)again.focus()})
  const left=pieces.filter((p,i)=>!gone.has(i)).map(p=>p[0]).join(' '),count=wordsOf(left).length
  const lost=pieces.filter((p,i)=>p[1]&&p[1]!==2&&gone.has(i)).map(p=>p[0].replace(/[.,]/g,'')),waste=pieces.filter((p,i)=>!p[1]&&!gone.has(i)).length
  $('#stCutText').textContent=left||'Nothing is left. That is one way to be brief.'
  $('#stCutRead').textContent=count+' of 35 words are left. '+(lost.length?'You have cut something that the reader needs: “'+lost.join('”, “')+'.” ':waste?waste+' part'+(waste>1?'s':'')+' still add nothing new. ':'Every empty part is gone. Now smooth it by hand, for example “Slowly Noor opened the old wooden door. A man stood in the dark.” That is 13 words. “Slowly” and “wooden” are a matter of taste. ')
 }
 showCut()

 askSeries('stTalk',[
  ['Noor’s daughter calls after two years. Noor is hurt and will not say so.',1,'She talks about the soup. The reader hears the two years.',['“I am very hurt that you have not called me for two years.”','“There’s soup on the stove. I should go and look at it.”','“Hello! How are you? I am fine. How is the weather there?”']],
  ['The reader must learn that Noor and Deniz have worked together for nineteen years.',2,'It comes up as a weapon in a quarrel, so there is a reason to say it now.',['“As you know, Deniz, we have been colleagues for nineteen years.”','“Good morning, Deniz, my colleague of nineteen years.”','“Nineteen years, and you still can’t lie to me.”']],
  ['Deniz threatens her without a threat.',0,'The politeness makes it worse. An open threat would tell her where she stands.',['“You park behind the shed, don’t you? It gets dark there.”','“I will hurt you if you go on asking questions!” he threatened menacingly.','“I am warning you. Something bad could happen.”']]
 ],[],'Which line would you write?')

 askSeries('stOpen',[
  ['An article about why bridges hum.',1,'It is a particular place with a strange fact, and it leaves a question open. The first line is true and gives nobody a reason to continue.',['Bridges have played an important role in human history for thousands of years.','Every autumn the residents of Elm Street call the police about a choir. The choir is a bridge.','The dictionary defines a bridge as a structure carrying a road across an obstacle.']],
  ['A report to your manager, who has five minutes. The new system costs too much.',0,'A report is no place for suspense. The decision and the number come first. Curiosity can carry the why.',['I recommend that we cancel the new system in March. It will save $40,000 a year, and two teams would notice.','What if I told you that a silent thief is hiding in our server room?','This report was prepared in the fourth quarter and has six chapters.']],
  ['A talk about sleep for teenagers.',2,'It starts with their own experience and makes a promise that the talk can keep.',['Sleep is a naturally recurring state of mind and body.','You are all ruining your lives, and I will tell you why.','At six in the morning your alarm rings, and for some of you it is still the middle of the night. I can show you why that is not laziness.']]
 ],[],'Which opening would you print?')

 askSeries('stFix',[
  ['The dialogue is stiff, and two scenes have no effect on anything later.',1,'If the scenes go, their dialogue goes with them. Look at the structure first.',['The dialogue','The two scenes','Both at the same time']],
  ['There are spelling mistakes, and three readers did not understand why the hero leaves town.',0,'A missing reason is a hole in the chain of causes. Spelling comes last, since new sentences bring new mistakes.',['The reason for leaving','The spelling','The title']],
  ['Readers skim chapter 3. Its sentences are good.',2,'Good sentences can still tell what nobody asked. Check which question is open and whether anything changes.',['Better adjectives','Shorter sentences','What is open and what changes in chapter 3']]
 ],[],'What would you work on first?')

 const people=['A piano tuner','A night nurse','A retired judge','A boy who collects keys','A bus driver on the last tour','A translator'],wants=['wants to return something','wants to be forgiven','wants to win a bet','wants to keep a secret until Sunday','wants to be alone for one hour','wants to find out who sent the letter'],blocks=['but the only witness is asleep','but the street has been renamed','but somebody has been there before','but a child asks to come along','but it would cost a friend the job','but the train does not stop here any more']
 const draw=()=>{const one=a=>a[Math.floor(Math.random()*a.length)];$('#stDraw').textContent=one(people)+' '+one(wants)+', '+one(blocks)+'.'}
 $('#stDrawNew').onclick=draw
 draw()
})();
