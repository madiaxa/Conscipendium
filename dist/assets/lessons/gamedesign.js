'use strict';
;(function(){
 // One question at a time, with feedback for every choice.
 function quiz(id,rows,labels,start){
  let at=0
  const show=()=>{
   const [ask,right,why,own]=rows[at]
   $(id+'Ask').textContent=(at+1)+' of '+rows.length+'. '+ask;$(id+'Read').textContent=start
   bank(id+'Pick',own||labels,i=>{$(id+'Read').textContent=(i===right?'Yes. ':'Not quite. ')+why},-1)
  }
  $(id+'Next').onclick=()=>{at=(at+1)%rows.length;show()}
  show()
 }
 const verbs=[
  ['“The kingdom was betrayed by its youngest prince.”',1,'It happened before the game begins and nobody plays it. It may still give the player a reason to act.'],
  ['“You bend light with mirrors to open doors.”',0,'Bending light is a verb, and a door is a goal. You could test this tomorrow with paper and a flashlight.'],
  ['“You feel lonely under a huge sky.”',2,'This is a feeling the game is meant to produce. It belongs among the design pillars. The next question is which rules would cause it.'],
  ['“You have three lamps and four dark rooms.”',0,'It is short, and it already contains a decision. Which room stays dark?'],
  ['“The heroine learns to forgive her brother.”',1,'The heroine does this and not the player. It becomes play if the player has to decide whether to forgive.']
 ]
 quiz('#gdVerb',verbs,['Something the player does','Something that happens in the story','A feeling to aim for'],'What does this sentence describe?')

 // Fights needed for each level when the need and the reward grow at different rates.
 const fightsFor=(need,reward,levels=12)=>Array.from({length:levels},(_,i)=>10*(1+need/100)**i/(2*(1+reward/100)**i))
 sliders('#gdLevelVars',[['Growth of the need per level (%)',0,100,5,50],['Growth of the reward per level (%)',0,100,5,20]],(need,reward)=>{
  const f=fightsFor(need,reward),top=Math.max(8,...f)
  plotChart('#gdLevelPlot',[['fights',f.map((y,i)=>[i+2,y]),'red']],[2,13,0,top*1.05],'level to reach','fights')
  const count=n=>n<10?round(n,1):commas(n)
  $('#gdLevelRead').textContent='Level 2 takes '+count(f[0])+' fights, level 7 takes '+count(f[5])+' and level 13 takes '+count(f[11])+'. '+(need===reward?'The numbers grow, but every level takes equally long.':need>reward?'Each level takes '+round(((1+need/100)/(1+reward/100)-1)*100,0)+'% more fights than the one before.':'Each level comes faster than the one before. Soon levels stop meaning anything.')
 })

 sliders('#gdMoveVars',[['Jab: damage, always hits',1,10,1,5],['Swing: damage',1,20,1,9],['Swing: chance to hit (%)',5,100,5,50],['Throw: damage, hits 80%',1,12,1,3]],(jab,swing,chance,toss)=>{
  const names=['jab','swing','throw'],plain=[jab,swing*chance/100,toss*.8],armor=[Math.max(0,jab-3),Math.max(0,swing-3)*chance/100,Math.max(0,toss-3)*.8]
  const say=v=>names.map((n,i)=>n+' '+round(v[i],1)).join(', '),best=v=>{const m=Math.max(...v);return names.filter((_,i)=>m-v[i]<1e-9)}
  const rule=names.filter((_,i)=>[0,1,2].every(k=>k===i||(plain[i]>=plain[k]-1e-9&&armor[i]>=armor[k]-1e-9&&(plain[i]>plain[k]+1e-9||armor[i]>armor[k]+1e-9))))
  const useless=names.filter((_,i)=>!best(plain).includes(names[i])&&!best(armor).includes(names[i]))
  $('#gdMoveRead').textContent='Average damage to a plain enemy: '+say(plain)+'. To an armored enemy: '+say(armor)+'. '+(rule.length?'On average the '+rule[0]+' is never worse and sometimes better. It is a dominant strategy.':'Best against the plain enemy: '+best(plain).join(' and ')+'. Best against the armored one: '+best(armor).join(' and ')+'.')+(useless.length?' No situation here calls for the '+useless.join(' or the ')+'.':'')
 })

 const doc=[
  ['Pitch','Low Lantern is a role-playing game for one quiet evening. You walk through the woods of a small harbor, grow a little stronger and bring back the flame that a giant moth has stolen.','Without it, nobody knows whether the game is for them. It names the kind of game, the player’s task and the mood.'],
  ['Pillars','Small and warm. Danger gives a warning. Finished in one sitting.','Without them, every suggestion sounds equally good.'],
  ['Verbs and controls','Walk with the arrow keys or W, A, S and D. Space talks, fights and confirms. B opens the bag.','Without them, the first person to write code decides how the game feels.'],
  ['Core loop','Explore, meet a moth, fight, collect or learn, go a little further.','Without it, the plan is a list of parts and nobody can say what a typical minute looks like.'],
  ['Goal and end','Bring the ember to Oda. The lantern lights up. A lost fight sends you back to the harbor with your health restored, and you keep everything.','Without it, the team cannot tell when the game is complete, or what a defeat costs.'],
  ['World','One map of 24 by 15 tiles. Harbor and house in the west, woods in the north, a clearing in the southeast. Three small moths and one dusk moth. Two jars of honey, one staff.','Without it, nobody can count what has to be drawn.'],
  ['Rules and numbers','Damage is attack minus defense plus a roll of −1, 0 or 1, and at least 1. Guarding lets a third through. The hero begins with 20 health, attack 5 and defense 1.','Without them, two programmers build two games.'],
  ['Look and sound','Tiles of 16 by 16 pixels with dark outlines, enlarged four times. No sound in the first version.','Without it, an artist has to guess, and the pictures will not fit together.'],
  ['Not this time','Shops, a second map, music, a choice of hero, saving.','Without it, a helpful friend builds a shop.'],
  ['Risks and tests','Will players notice the warning before the heavy blow? Watch five people fight the dusk moth and count who guards at the right moment.','Without it, everyone hopes and nobody finds out.']
 ]
 bank('#gdDoc',doc.map(p=>p[0]),i=>{$('#gdDocText').textContent=doc[i][1];$('#gdDocNote').textContent=doc[i][2]})

 const hours=(maps,foes,talks)=>(60+12*maps+5*foes+.5*talks)*1.5
 sliders('#gdScopeVars',[['Maps',1,40,1,10],['Kinds of enemy',1,60,1,20],['Pages of conversation',0,600,10,320],['Hours you have per week',1,40,1,6]],(maps,foes,talks,week)=>{
  const h=hours(maps,foes,talks),w=Math.ceil(h/week),parts=[['maps',12*maps],['enemies',5*foes],['conversations',.5*talks],['the program',60]].sort((a,b)=>b[1]-a[1])
  $('#gdScopeRead').textContent='About '+commas(h)+' hours in all, or '+commas(w)+' weeks. That is '+(w<9?'under two months.':w<52?'about '+round(w/4.35,0)+' months.':round(w/52,1)+' years.')+' The largest part is '+parts[0][0]+' with '+commas(parts[0][1])+' hours before testing.'+(w>104?' Few people keep going that long without showing anybody a finished game.':'')
 })

 // The level board. Walls, floor, a start, a goal, a key and a door.
 const EXAMPLE=['############','#S...#....G#','#.##.#.#####','#.#..#.....#','#.#.######.#','#.#...D....#','#K..#.#..#.#','############']
 const W=12,H=8,KINDS=[['Wall','#'],['Floor','.'],['Start','S'],['Goal','G'],['Key','K'],['Door','D']],WORDS={'#':'wall','.':'floor',S:'start',G:'goal',K:'key',D:'door'}
 let board=EXAMPLE.join(''),tool=0
 function reach(from,cells,openDoor){
  const far=Array(W*H).fill(-1),queue=[from];far[from]=0
  for(let i=0;i<queue.length;i++){
   const at=queue[i],x=at%W,y=Math.floor(at/W)
   for(const [u,v] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){
    const to=v*W+u
    if(u<0||v<0||u>=W||v>=H||far[to]>=0||cells[to]==='#'||(cells[to]==='D'&&!openDoor))continue
    far[to]=far[at]+1;queue.push(to)
   }
  }
  return far
 }
 function judge(cells){
  const s=cells.indexOf('S'),g=cells.indexOf('G'),k=cells.indexOf('K'),d=cells.indexOf('D')
  if(s<0||g<0)return {steps:-1,text:'The level needs a start and a goal.'}
  const closed=reach(s,cells,false),direct=closed[g],toKey=k<0?-1:closed[k],after=toKey<0?-1:reach(k,cells,true)[g]
  const withKey=after<0?-1:toKey+after,both=[direct,withKey].filter(n=>n>=0),steps=both.length?Math.min(...both):-1
  const secs=n=>round(n/5,1)+' seconds at five tiles a second'
  if(steps<0)return {steps,text:toKey<0&&k>=0&&d>=0&&reach(s,cells,true)[g]>=0?'Impossible. The way needs the door, and the key cannot be reached without it. This is a soft lock from the first step.':'Impossible. No way leads to the goal.'}
  if(direct>=0&&(withKey<0||direct<=withKey))return {steps,text:'The goal is '+direct+' steps away, or '+secs(direct)+'.'+(d>=0?' The door is not needed, so the key is only a side path.':'')}
  return {steps,text:'The key is '+toKey+' steps from the start and the goal '+after+' steps from the key. The whole way takes '+steps+' steps, or '+secs(steps)+'.'+(direct>=0?' A longer way of '+direct+' steps avoids the door.':'')}
 }
 function place(i){
  const kind=KINDS[tool][1],cells=[...board]
  if('SGKD'.includes(kind)&&cells.includes(kind))cells[cells.indexOf(kind)]='.'
  cells[i]=kind;board=cells.join('');drawBoard(i)
 }
 function drawBoard(focus=-1){
  $('#gdBoard').innerHTML=[...board].map((k,i)=>'<button type="button" class="'+(k==='#'?'wall':'')+'" aria-label="Row '+(Math.floor(i/W)+1)+', column '+(i%W+1)+', '+WORDS[k]+'">'+('SGKD'.includes(k)?k:'')+'</button>').join('')
  const all=$$('#gdBoard button');all.forEach((b,i)=>b.onclick=()=>place(i))
  if(focus>=0)all[focus]?.focus()
  $('#gdBoardRead').textContent=judge(board).text
 }
 bank('#gdTool',KINDS.map(k=>k[0]+('SGKD'.includes(k[1])?' ('+k[1]+')':'')),i=>{tool=i})
 $('#gdBoardReset').onclick=()=>{board=EXAMPLE.join('');drawBoard()}
 drawBoard()

 const lines={lit:'“Listen. Oars. They saw the light.”',ember:'“You are glowing. Is that the ember?”',promised:'“No light yet. Look for my staff in the north.”',none:'“Mind the step. It is dark with the harbor lantern out.”'}
 let order=0
 const greet=(f,reversed)=>{const asks=reversed?['promised','ember','lit']:['lit','ember','promised'];return asks.find(k=>f[k])||'none'}
 function drawOda(){
  const f={promised:$('#gdPromised').checked,ember:$('#gdEmber').checked,lit:$('#gdLit').checked},now=greet(f,order===1),right=greet(f,false)
  $('#gdOdaRead').textContent='Oda says '+lines[now]+' '+(now!==right?'That is wrong. The promise is an old fact, and a newer one should win.':f.lit&&f.ember?'In play this cannot happen, because the ember leaves the bag when the lantern is lit.':f.ember&&!f.promised?'This player found the ember without ever talking to Oda. It can happen, and the line still fits.':'That fits.')
 }
 for(const id of ['#gdPromised','#gdEmber','#gdLit'])$(id).onchange=drawOda
 bank('#gdOrder',['Ask about the newest fact first','Ask about the promise first'],i=>{order=i;drawOda()})

 const states={Explore:[250,30],Bag:[30,210],Talk:[250,210],Battle:[470,210]}
 const moves={Explore:{'Press B':'Bag','Press Space facing Oda':'Talk','Press Space facing a moth':'Battle'},Bag:{'Press B':'Explore'},Talk:{'Choose the last answer':'Explore'},Battle:{'Win, lose or escape':'Explore'}}
 const orders=['Press B','Press Space facing Oda','Press Space facing a moth','Choose the last answer','Win, lose or escape']
 let state='Explore'
 function drawState(note){
  const box=([x,y],s)=>'<rect x="'+x+'" y="'+y+'" width="120" height="56" rx="8" stroke-width="3" fill="var(--'+(s===state?'tint':'soft')+')" stroke="var(--'+(s===state?'red':'ink')+')"/>'+svgTag(x+60,y+34,s,s===state?'red':'ink','middle')
  $('#gdStatePlot').innerHTML=svgArrow(252,80,112,206,'muted',2.5)+svgArrow(132,214,268,92,'muted',2.5)+svgArrow(300,90,300,206,'muted',2.5)+svgArrow(322,206,322,90,'muted',2.5)+svgArrow(368,80,508,206,'muted',2.5)+svgArrow(488,214,352,92,'muted',2.5)+Object.entries(states).map(([s,p])=>box(p,s)).join('')
  $('#gdStateRead').textContent=note
 }
 function step(i){
  const to=moves[state][orders[i]],from=state
  if(to)state=to
  drawState(to?from+' changes to '+to+'.':'Nothing happens. '+from+' has no arrow for this, and so the program needs no special case.')
 }
 bank('#gdStateKeys',orders,step,-1);drawState('You are exploring. Try every order, also those that seem senseless.')

 let fps=60
 const walked=(rate,seconds)=>[2*rate*seconds,120*seconds]
 function drawClock(){
  const [a,b]=walked(fps,3),X=d=>20+d/900*570
  $('#gdClockPlot').innerHTML=svgTag(20,34,'2 pixels in every frame')+svgSeg(20,58,590,58,'line',10)+svgSeg(20,58,X(a),58,'red',10)+svgTag(20,108,'120 pixels in every second')+svgSeg(20,132,590,132,'line',10)+svgSeg(20,132,X(b),132,'neg',10)
  $('#gdClockRead').textContent='After three seconds at '+fps+' frames a second, the first hero has walked '+commas(a)+' pixels and the second '+commas(b)+'. '+(fps===60?'They agree, which is why the mistake is hard to notice on your own computer.':fps<60?'On a slow computer the first hero crawls.':'On a fast computer the first hero races.')+' One step of the second hero is '+round(120/fps,1)+' pixels.'
 }
 range($('#gdClockVars'),'gdClockFps','Frames per second',15,150,5,60,n=>{fps=n;drawClock()});drawClock()

 const COLUMNS=['Place','Picture','Health','Item','Solid','Keys'],ENTITIES=[['Hero','110001'],['Moth','111010'],['Oda','110010'],['Honey','110100'],['Lantern','110010'],['Camera','100000']]
 const query=(need,not)=>ENTITIES.filter(([,has])=>COLUMNS.every((_,i)=>(!need[i]||has[i]==='1')&&(!not[i]||has[i]==='0'))).map(e=>e[0])
 const boxes=(prefix,word)=>'<strong>'+word+'</strong>'+COLUMNS.map((c,i)=>'<label><input type="checkbox" id="'+prefix+i+'"> '+c+'</label>').join('')
 $('#gdEcsWith').innerHTML=boxes('gdWith','With');$('#gdEcsWithout').innerHTML=boxes('gdNot','Without')
 function drawQuery(){
  const need=COLUMNS.map((_,i)=>$('#gdWith'+i).checked),not=COLUMNS.map((_,i)=>$('#gdNot'+i).checked),hits=query(need,not),clash=COLUMNS.filter((_,i)=>need[i]&&not[i])
  $('#gdEcsTable').innerHTML='<thead><tr><th>Entity</th>'+COLUMNS.map(c=>'<th>'+c+'</th>').join('')+'<th>Found</th></tr></thead><tbody>'+ENTITIES.map(([n,has])=>'<tr class="'+(hits.includes(n)?'hit':'')+'"><th>'+n+'</th>'+[...has].map(h=>'<td>'+(h==='1'?'✓':'–')+'</td>').join('')+'<td>'+(hits.includes(n)?'yes':'')+'</td></tr>').join('')+'</tbody>'
  $('#gdEcsRead').textContent=clash.length?'Nothing can have '+clash[0]+' and lack it, so the query is always empty.':hits.length?'Found: '+hits.join(', ')+'.':'No entity fits.'
 }
 COLUMNS.forEach((_,i)=>{$('#gdWith'+i).checked=i===2;$('#gdNot'+i).checked=false;$('#gdWith'+i).onchange=$('#gdNot'+i).onchange=drawQuery});drawQuery()

 const MAP='########################/#~~~~~~#######,,..######/#~~~~~~##s...m..h..#####/#..L...##.######...,####/#.=O=..##.#######.######/#.=...,##.####....######/#.=RRR.##.m..,.######,##/#.=RRR.#####.######..,.#/#.=WWW.#####.#####.,...#/#.==@=======.##,,..D...#/#.,...,##..=.##m##.,...#/##..h.###..=....###..,.#/#########..===..####.###/###########....,########/########################'.split('/'),GROUND={'#':'a tree','~':'water','.':'grass',',':'flowers','=':'path','@':'the start','O':'Oda','L':'the lantern',R:'roof',W:'wall',h:'honey',s:'the staff',m:'a moth',D:'the dusk moth'}
 sliders('#gdGridVars',[['Column',0,23,1,4],['Row',0,14,1,9]],(c,r)=>{
  const at=r*24+c
  $('#gdGridRead').textContent='Place '+at+' = '+r+' × 24 + '+c+'. The letter there is '+MAP.join('')[at]+', which stands for '+GROUND[MAP.join('')[at]]+'.'
 })

 sliders('#gdHitVars',[['Hero, left edge',0,500,5,120],['Hero, top edge',0,180,5,40]],(x,y)=>{
  const a=[x,y,100,70],b=[290,100,130,80],hits=overlap(a,b),names=['hero’s left edge is left of the moth’s right edge','hero’s right edge is right of the moth’s left edge','hero’s top is above the moth’s bottom','hero’s bottom is below the moth’s top'],good=hits.filter(Boolean).length
  const box=([x,y,w,h],c,s)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="var(--'+(good===4?'tint':'soft')+')" fill-opacity=".8" stroke="var(--'+c+')" stroke-width="3"/>'+svgTag(x+w/2,y+h/2+6,s,c,'middle')
  $('#gdHitPlot').innerHTML=box(b,'neg','moth')+box(a,'red','hero')
  $('#gdHitRead').textContent=(good===4?'All four comparisons are true, so the boxes overlap.':good+' of 4 are true. There is a gap, because it is false that the '+names.filter((_,i)=>!hits[i]).join(' and that the ')+'.')
 })
 function overlap([ax,ay,aw,ah],[bx,by,bw,bh]){return [ax<bx+bw,ax+aw>bx,ay<by+bh,ay+ah>by]}

 quiz('#gdSave',[
  ['The number of jars of honey in the bag',0,'The player collected them, and nothing else records it.'],
  ['The shape of the map',1,'It is the same in every game. The program has it already.'],
  ['Which moths have been defeated',0,'Without this, every moth returns when the game is loaded.'],
  ['The average damage of the next strike',1,'It follows from attack, staff and defense. If you store it as well, it can one day disagree with them.'],
  ['The hero’s place on the map',0,'It is a fact about this game. If you leave it out, you have decided that every game resumes at the harbor. That can be a fair choice.'],
  ['The picture of the lantern',1,'It follows from the flag that says whether the lantern is lit. Save the flag.'],
  ['Which line of the menu is highlighted',1,'Nobody will miss it. It exists for a moment and starts again at the top.']
 ],['Save it','Leave it out'],'Does it belong in the file?')

 // The last battle, by the rules of the finished game.
 const roll=random=>Math.floor(random()*3)-1,harm=(a,d,r)=>Math.max(1,a-d+r)
 function fight({hp,attack,honey,plan},random=Math.random){
  const max=hp
  let foe=36,turn=0,turns=0
  while(turns<200){
   turns++
   // The harm that may come before the next good moment to eat.
   const beat=(turn+1)%3,worst=beat===1?5:beat===2?(plan?10:0):15
   let guard=false
   if(plan&&beat===0)guard=true
   else if(honey&&hp<=worst&&hp<max){honey--;hp=Math.min(max,hp+10)}
   else{foe-=harm(attack,2,roll(random));if(foe<=0)return {win:true,hp,turns}}
   turn++
   if(beat===2)continue
   let hit=harm(5,1,roll(random));if(beat===0)hit*=3;if(guard)hit=Math.ceil(hit/3)
   hp-=hit;if(hp<=0)return {win:false,hp:0,turns}
  }
  return {win:false,hp,turns}
 }
 function many(setup,n=2000,random=Math.random){
  let wins=0,left=0,turns=0
  for(let i=0;i<n;i++){const r=fight(setup,random);turns+=r.turns;if(r.win){wins++;left+=r.hp}}
  return {rate:100*wins/n,left:wins?left/wins:0,turns:turns/n}
 }
 let plan=0,setup=[25,8,1]
 function drawSim(){
  const [hp,attack,honey]=setup,both=[0,1].map(p=>many({hp,attack,honey,plan:p})),r=both[plan]
  $('#gdSimRead').textContent='With this plan the hero wins '+round(r.rate,0)+'% of 2,000 fights. A fight lasts '+round(r.turns,1)+' turns on average'+(r.rate>0?', and a winner has '+round(r.left,0)+' health left.':'.')
  $('#gdSimBars').innerHTML=bars(['Strikes every time','Guards when the wings open'],both.map(b=>b.rate))
 }
 bank('#gdPlan',['Strike every time','Guard when the wings open'],i=>{plan=i;drawSim()})
 sliders('#gdSimVars',[['Health',10,40,1,25],['Attack, with the staff',3,14,1,8],['Jars of honey',0,5,1,1]],(...v)=>{setup=v;drawSim()})

 quiz('#gdNote',[
  ['“Tester 2 walked past the staff twice, 40 seconds apart.”',0,'It says what happened, where and when. You can now ask what the staff looked like from there.'],
  ['“Tester 4 is bad at games.”',2,'It is a judgment about a person and gives you nothing to change. What did they do that made you think so?'],
  ['“Tester 1 said the moth is unfair.”',1,'It is a report of what somebody felt, and worth keeping. Find the event behind it. Did they see the wings open?'],
  ['“We should add a map.”',2,'It is a solution. Perhaps a tester was lost. Perhaps a landmark would help more than a map.'],
  ['“Three of five opened the bag during the first fight.”',0,'It counts something you can see again. It suggests that players look for the honey there.']
 ],['An observation','A player’s opinion','The note taker’s own conclusion'],'What kind of note is this?')

 const rows=$$('#gdTerms tbody tr'),find=$('#gdTermFind')
 const drawTerms=()=>{
  const want=String(find.value||'').toLowerCase().trim();let n=0
  rows.forEach(r=>{r.hidden=!r.textContent.toLowerCase().includes(want);if(!r.hidden)n++})
  $('#gdTermCount').textContent=n+' of '+rows.length+' terms'
 }
 find.oninput=drawTerms;drawTerms()

 practice('#gdPractice',[
  ['A game has 6 villages with 5 people each. Every person has 3 pages of conversation. How many pages is that?','pages',90,0,'Multiply all three numbers.','6 × 5 × 3 = 90.'],
  ['The hero should move at 90 pixels a second. How far is one step at 30 frames a second?','pixels',3,.001,'Speed multiplied by delta time, and delta time is 1/30 of a second.','90 / 30 = 3.'],
  ['A map is 40 tiles wide. In which place of memory is the tile in column 7 of row 5? Both are counted from 0.','place',207,0,'Row × width + column.','5 × 40 + 7 = 207.'],
  ['In the same map, in which row is place 130?','row',3,0,'Divide by the width and keep the whole part.','130 / 40 = 3, remainder 10. It is column 10 of row 3.'],
  ['An enemy has 30 health and defense 2. The hero’s attack is 8, without a roll. How many hits does it take?','hits',5,0,'First subtract the defense.','8 − 2 = 6, and 30 / 6 = 5.'],
  ['A quest has 4 independent flags. How many combinations can occur?','combinations',16,0,'Each flag doubles the number.','2 × 2 × 2 × 2 = 16.'],
  ['60 things move freely. How many pairs could touch?','pairs',1770,0,'Each of 60 meets 59 others, and every pair has been counted twice.','60 × 59 / 2 = 1,770.']
 ])
})();
