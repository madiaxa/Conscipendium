'use strict';
;(function(){
 // A small repeatable random source, so that a simulation can be replayed and tested.
 function chance(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
 const plural=(n,word)=>n+' '+word+(n===1?'':'s')

 askSeries('ogSort',[
  ['“Tuesday, 4 p.m., keys from the baker.”',0,'It has a fixed time. On a list it would be read too late.'],
  ['“New shelves.”',2,'Measuring, choosing, ordering and mounting are at least four actions. Put it on the project list and write down the first, such as “Measure the back wall.”'],
  ['“Ask Deborah whether she still has the old truck.”',1,'One person can do it in one go. If Deborah does not answer, it moves to the waiting list with a date.'],
  ['“Emil sends the floor plan.”',3,'The next move is his. Note his name and the day on which you will ask again.'],
  ['“The bakery’s ceiling is 11 feet high.”',4,'Nothing has to be done about it. Somebody will need it when the shelves are chosen.'],
  ['“Build a library app.”',5,'It is not needed for the move, and nobody has asked for it. The someday list would also be a fair answer.']
 ],['Appointment','Action','Project','Waiting','Reference','Delete'],'Where does it go?')

 askSeries('ogDone',[
  ['Which goal for the catalog can a stranger check?',1,'Anyone can walk to the shelf and count. The others depend on a feeling or on effort.',['The catalog is in better order.','By 30 May, 20 books picked at random all stand where the catalog says.','We work on the catalog every evening.']],
  ['Which goal for learning the guitar can be finished?',2,'It has a result, a date and a listener. Whether it was beautiful is another matter.',['Get good at the guitar','Practice more','On 3 July, play two songs for my sister without stopping']],
  ['The goal is “answer all mail.” What is wrong with it?',0,'New mail arrives while you write. Take “At five o’clock no message is older than two days” as a goal that can be reached.',['It can never be finished','It has too many words','It is not important enough']]
 ],[],'Choose one.')

 // Share of the whole that each branch covers. Rooms and shelves overlap with the bakery on purpose.
 const parts=['Building','Books','Catalog','Equipment','People'],branches=[
  ['The bakery, ready for use',[1,0,0,0,0]],
  ['Books, selected and moved',[0,1,0,0,0]],
  ['Shelves and equipment',[0,0,0,1,0]],
  ['Painted walls',[1,0,0,0,0]],
  ['Catalog that matches the shelves',[0,0,1,0,0]],
  ['Visitors and volunteers informed',[0,0,0,0,1]]
 ]
 const taken=new Set([0,1,3])
 const drawTree=()=>{
  $('#ogTreePick').innerHTML=branches.map((b,i)=>'<button type="button" aria-pressed="'+taken.has(i)+'">'+esc(b[0])+'</button>').join('')
  $$('#ogTreePick button').forEach((b,i)=>b.onclick=()=>{taken.has(i)?taken.delete(i):taken.add(i);drawTree();const again=$$('#ogTreePick button')[i];if(again&&again.focus)again.focus()})
  const cover=parts.map((p,k)=>[...taken].filter(i=>branches[i][1][k]).length),missing=parts.filter((p,k)=>!cover[k]),twice=parts.filter((p,k)=>cover[k]>1)
  let g='<rect x="225" y="14" width="170" height="44" rx="8" fill="var(--tint)" stroke="var(--red)" stroke-width="3"/>'+svgTag(310,42,'The move','ink','middle')
  parts.forEach((p,k)=>{
   const x=66+122*k,c=cover[k]===1?'neg':cover[k]?'red':'line'
   g+='<path d="M310 58V84H'+x+'V110" fill="none" stroke="var(--'+(cover[k]?'muted':'line')+')" stroke-width="2.5"'+(cover[k]?'':' stroke-dasharray="6 5"')+'/><rect x="'+(x-56)+'" y="110" width="112" height="52" rx="8" fill="var(--'+(cover[k]?'soft':'paper')+')" stroke="var(--'+c+')" stroke-width="3"'+(cover[k]?'':' stroke-dasharray="6 5"')+'/>'+svgTag(x,142,p,cover[k]?'ink':'muted','middle')+svgTag(x,196,cover[k]===1?'covered':cover[k]?'twice':'missing',cover[k]===1?'neg':cover[k]?'red':'muted','middle')
  })
  $('#ogTree').innerHTML=g
  $('#ogTreeRead').textContent=!missing.length&&!twice.length?'One hundred percent. Nothing is missing and nothing is counted twice. “Painted walls” has its place one level lower, below the bakery.':(missing.length?'Missing: '+missing.join(', ').toLowerCase()+'. ':'')+(twice.length?'Counted twice: '+twice.join(', ').toLowerCase()+'. Painted walls are a part of a bakery that is ready for use, so they belong below it.':'')
 }
 drawTree()

 // [name, length in weeks, tasks that must be finished before]
 function schedule(paint,shelves,sort){
  const jobs=[['Measure',1,[]],['Paint',paint,[0]],['Shelves arrive',shelves,[0]],['Mount shelves',1,[1,2]],['Sort books',sort,[]],['Pack books',1,[4]],['Move books',2,[3,5]]]
  const start=[],end=[]
  jobs.forEach(([,n,need],i)=>{start[i]=Math.max(0,...need.map(k=>end[k]));end[i]=start[i]+n})
  const total=Math.max(...end),late=jobs.map(()=>total)
  for(let i=jobs.length-1;i>=0;i--)jobs[i][2].forEach(k=>late[k]=Math.min(late[k],late[i]-jobs[i][1]))
  return {jobs,start,end,total,slack:late.map((v,i)=>v-end[i])}
 }
 sliders('#ogPathVars',[['Painting (weeks)',1,7,1,2],['Shelves arrive after (weeks)',1,8,1,4],['Sorting the books (weeks)',1,9,1,3]],(paint,shelves,sort)=>{
  const s=schedule(paint,shelves,sort),end=Math.max(10,s.total),X=v=>160+440*v/end
  let g=''
  for(let v=0;v<=end;v+=2)g+=svgSeg(X(v),20,X(v),284,'line',1)+svgTag(X(v),310,String(v),'muted','middle')
  s.jobs.forEach(([name,n],i)=>{const y=28+36*i,hot=s.slack[i]===0;g+=svgTag(152,y+18,name,hot?'red':'ink','end')+(s.slack[i]?'<rect x="'+X(s.end[i]).toFixed(1)+'" y="'+(y+4)+'" width="'+(X(s.end[i]+s.slack[i])-X(s.end[i])).toFixed(1)+'" height="18" fill="none" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="4 4"/>':'')+'<rect x="'+X(s.start[i]).toFixed(1)+'" y="'+y+'" width="'+(X(s.end[i])-X(s.start[i])).toFixed(1)+'" height="26" rx="4" fill="var(--'+(hot?'red':'neg')+')"/>'})
  g+='<path d="M'+X(10).toFixed(1)+' 14V288" stroke="var(--ink)" stroke-width="2.5" stroke-dasharray="7 5"/>'
  $('#ogPath').innerHTML=g+svgTag(152,310,'Week','muted','end')
  const room=s.jobs.map((j,i)=>[j[0],s.slack[i]]).filter(j=>j[1])
  $('#ogPathRead').textContent='The library can open after '+s.total+' weeks. '+(s.total<=10?plural(10-s.total,'week')+' remain'+(10-s.total===1?'s':'')+' before the date. ':'That is '+plural(s.total-10,'week')+' too late. ')+'Critical: '+s.jobs.filter((j,i)=>!s.slack[i]).map(j=>j[0].toLowerCase()).join(', ')+'. '+(room.length?'Room to spare: '+room.map(j=>j[0].toLowerCase()+' '+j[1]).join(', ')+'.':'')
 })

 // Each part has a typical length of one day. Its real length is skewed, so that delays are longer than gains.
 function attempts(count,doubt,forgot){
  const r=chance(7),out=[]
  const bell=()=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())
  for(let i=0;i<2000;i++){let t=0;for(let k=0;k<count+forgot;k++)t+=Math.exp(doubt*bell());out.push(t)}
  return out.sort((a,b)=>a-b)
 }
 sliders('#ogEstVars',[['Parts of about one day each',1,20,1,10],['Uncertainty of each part',.1,1,.1,.6],['Parts you forgot',0,6,1,1]],(count,doubt,forgot)=>{
  const all=attempts(count,doubt,forgot),good=all.filter(t=>t<=count).length/2000,safe=all[1599],top=Math.max(count*1.3,all[1959]),bins=Array(30).fill(0)
  all.forEach(t=>{const b=Math.floor(t/top*30);if(b<30)bins[b]++})
  const high=Math.max(...bins),X=v=>40+540*v/top
  let g=''
  bins.forEach((n,i)=>{const h=220*n/high;g+='<rect x="'+(40+18*i+1)+'" y="'+(270-h).toFixed(1)+'" width="16" height="'+h.toFixed(1)+'" fill="var(--'+((i+.5)*top/30<=count?'neg':'red')+')" opacity=".85"/>'})
  g+=svgSeg(40,270,580,270,'muted',2)
  ;[[count,'plan','ink'],[safe,'80% done','red']].forEach(([v,n,c],i)=>g+='<path d="M'+X(v).toFixed(1)+' '+(i?26:48)+'V270" stroke="var(--'+c+')" stroke-width="2.5" stroke-dasharray="7 5"/>'+svgTag(X(v)+(i&&X(v)<490?6:-6),i?32:54,n,c,i&&X(v)<490?'start':'end'))
  $('#ogEst').innerHTML=g+svgTag(40,296,'0','muted','middle')+svgTag(580,296,round(top,0)+' days','muted','end')+svgTag(310,322,'Length of the whole project','muted','middle')
  $('#ogEstRead').textContent='The plan says '+plural(count,'day')+'. Only '+round(100*good,0)+'% of the attempts manage that. The middle one takes '+round(all[1000],1)+' days, and to be right four times out of five you would have to promise '+Math.ceil(safe)+'. '+(good>.4?'With few surprises, the plan is about as good as a coin.':'Nobody was lazy here. Each part was estimated at its most typical length.')
 })

 // [task, hours, deadline in hours]
 const pile=[['Grant form',5,16],['Key for Emil',1,9],['Poster text',3,8],['Truck booking',2,3],['Thank-you note',1,14]]
 function runPile(rule){
  const order=[...pile.keys()]
  if(rule===1)order.sort((a,b)=>pile[a][1]-pile[b][1]||a-b)
  if(rule===2)order.sort((a,b)=>pile[a][2]-pile[b][2]||a-b)
  let t=0
  const rows=order.map(i=>{const from=t;t+=pile[i][1];return [i,from,t,Math.max(0,t-pile[i][2])]})
  return {rows,mean:rows.reduce((a,r)=>a+r[2],0)/rows.length,late:rows.filter(r=>r[3]>0).length,worst:Math.max(...rows.map(r=>r[3]))}
 }
 bank('#ogRulePick',['As they lie there','Shortest first','Nearest deadline first'],i=>{
  const s=runPile(i),X=v=>170+400*v/16
  let g=''
  for(let v=0;v<=16;v+=4)g+=svgSeg(X(v),16,X(v),252,'line',1)+svgTag(X(v),280,String(v),'muted','middle')
  s.rows.forEach(([k,a,b,over],row)=>{const y=22+46*row;g+=svgTag(160,y+20,pile[k][0],over?'red':'ink','end')+'<rect x="'+X(a)+'" y="'+y+'" width="'+(X(b)-X(a))+'" height="28" rx="4" fill="var(--'+(over?'red':'neg')+')"/><path d="M'+X(pile[k][2])+' '+(y-6)+'V'+(y+34)+'" stroke="var(--ink)" stroke-width="4"/>'})
  $('#ogRule').innerHTML=g+svgTag(160,280,'Hour','muted','end')
  $('#ogRuleRead').textContent='The upright marks are deadlines. '+(s.late?plural(s.late,'task')+(s.late===1?' is':' are')+' late, the worst by '+plural(s.worst,'hour')+'. ':'Nothing is late. ')+'On average a task is finished after '+round(s.mean,1)+' hours. '+['Whoever came first is served first. It feels fair, and it fits nobody’s needs.','People get their answers soonest on average. The rule does not look at the deadlines.','The deadlines are safe. On average people wait a little longer than with the shortest first.'][i]
 })

 // Projects of equal length. Alternating gives each one day in turn and costs a little at every change.
 function finish(count,days,loss){
  const one=[],turns=[]
  for(let k=1;k<=count;k++)one.push(k*days+(k-1)*loss)
  for(let k=1;k<=count;k++){const slot=count*(days-1)+k;turns.push(slot+(count>1?(slot-1)*loss:0))}
  return {one,turns}
 }
 sliders('#ogFewVars',[['Open projects',1,8,1,3],['Days of work in each',2,20,1,10],['Lost at each change (days)',0,.5,.05,.1]],(count,days,loss)=>{
  const f=finish(count,days,loss),end=Math.max(f.turns[count-1],1),X=v=>40+540*v/end,mean=a=>a.reduce((x,y)=>x+y,0)/a.length
  let g=''
  ;[['One after another',f.one,40,'neg'],['One day each in turn',f.turns,160,'red']].forEach(([name,list,y,c])=>{
   g+=svgTag(40,y,name,c)+svgSeg(40,y+50,580,y+50,'line',3)
   list.forEach((v,i)=>g+='<circle cx="'+X(v).toFixed(1)+'" cy="'+(y+50)+'" r="12" fill="var(--'+c+')" stroke="var(--paper)" stroke-width="2"/>'+(i===0||i===list.length-1||X(list[1])-X(list[0])>40?svgTag(X(v),y+(i%2||(i&&i===list.length-1)?88:30),round(v,0),c,i&&v>end*.96?'end':'middle'):''))
  })
  $('#ogFew').innerHTML=g+svgTag(40,290,'Each dot is a finished project. Numbers are days.','muted')
  $('#ogFewRead').textContent='One after another, a project is finished on day '+round(mean(f.one),1)+' on average, and the last on day '+round(f.one[count-1],1)+'. In turn, the average is day '+round(mean(f.turns),1)+' and the last comes on day '+round(f.turns[count-1],1)+'. '+(count===1?'With a single project there is nothing to choose.':loss?'The changes alone cost '+round((count*days-1)*loss,1)+' days.':'Nothing was lost in switching, and still nearly everyone waited longer.')
 })

 const burst=(free,usual)=>free<=0?1:Math.exp(-free/usual)
 sliders('#ogWeekVars',[['Meetings and mail (hours of 40)',0,25,1,12],['Planned work (hours)',0,40,1,24],['Usual size of surprises (hours)',1,10,1,4]],(fixed,plan,usual)=>{
  const free=40-fixed-plan,risk=100*burst(free,usual),pts=[]
  for(let v=0;v<=40;v++)pts.push([v,100*burst(40-fixed-v,usual)])
  plotChart('#ogWeek',[['',pts,'neg']],[0,40,0,100],'Planned hours','Chance that the week overflows (%)',[[plan,risk,round(risk,0)+'%','red']])
  $('#ogWeekRead').textContent=free<=0?'The plan is larger than the week before anything has happened. Take out '+(1-free)+' hours or more.':free+' hours are empty. The week overflows with a chance of '+round(risk,0)+'%, or in about '+round(risk/10,risk<10?1:0)+' weeks out of ten. '+(risk>50?'It is more likely to fail than to hold.':risk>20?'Cut four more hours and look again.':'This is a week that you can promise to somebody.')
 })

 askSeries('ogTrig',[
  ['Take the library stamp along when you leave the house tomorrow.',1,'Put the stamp into your shoes or hang it on the door handle. You will act exactly there.'],
  ['Join a video call at 2:30 p.m.',0,'The hour decides. Set the alarm a few minutes earlier, with the link in it.'],
  ['Thank Emil the next time you see him.',2,'Nobody knows when that will be. Tie it to Emil. A note under his name in your phone does it too.'],
  ['Water the plants when the soil is dry.',1,'The soil is the signal. Put the can next to the plants, where you see both. A weekly alarm would drown them in winter.'],
  ['Ask for the money back if it has not arrived within 14 days.',0,'It is an entry on the waiting list with a date. If the money comes, delete the reminder.']
 ],['Time','Place or object','Event'],'What should set it off?')

 const months=['January','February','March','April','May','June'],monthDays=[31,28,31,30,31,30]
 function dayName(n){let m=0;while(n>monthDays[m]){n-=monthDays[m];m++}return n+' '+months[m]}
 sliders('#ogBackVars',[['Printing (days)',1,30,1,14],['Approval by the council (days)',0,20,1,7],['Your own draft (days)',1,20,1,5],['Buffer (days)',0,20,1,5]],(print,agree,write,spare)=>{
  // 157 is 6 June. The posters must hang two weeks earlier.
  const hang=157-14,start=hang-spare-print-agree-write,X=v=>30+560*(v-(hang-92))/94
  const steps=[['Draft',write,'red'],['Approval',agree,'neg'],['Print',print,'muted'],['Buffer',spare,'line']]
  let at=start,g=svgSeg(30,120,590,120,'line',2)
  steps.forEach(([name,n,c],i)=>{if(n){g+='<rect x="'+X(at).toFixed(1)+'" y="96" width="'+(X(at+n)-X(at)).toFixed(1)+'" height="46" fill="var(--'+c+')" stroke="var(--paper)" stroke-width="2"/>'+svgTag((X(at)+X(at+n))/2,[84,166,62,188][i],name,c==='line'?'muted':c,'middle')}at+=n})
  g+='<path d="M'+X(hang).toFixed(1)+' 40V156" stroke="var(--ink)" stroke-width="3"/>'+svgTag(590,34,'Posters hang','ink','end')+svgArrow(X(start),216,X(start),148,'red',3)+svgTag(X(start)+(X(start)>330?-10:10),222,'Reminder on '+dayName(start),'red',X(start)>330?'end':'start')
  $('#ogBack').innerHTML=g
  $('#ogBackRead').textContent='The opening is on 6 June, and the posters should hang two weeks before, on '+dayName(hang)+'. Counting back '+(print+agree+write+spare)+' days, the work begins on '+dayName(start)+'. A useful reminder on that day says, “Write the poster text and send it to the council by '+dayName(start+write)+'.” A reminder on 6 June would say only that you are late.'
 })

 const styles=[
  ['However it came',['lease draft.pdf','lease new.pdf','IMG_4471.jpg','minutes.docx','plan.pdf','lease FINAL.pdf'],'Which lease is true, and what is on the picture? Only the author knows, and only this week.'],
  ['Day first',['4.12.2025 lease draft.pdf','17.1.2026 lease draft.pdf','28.2.2026 photo back wall.jpg','9.5.2026 minutes.docx','12.5.2026 floor plan.pdf','3.6.2026 lease signed.pdf'],'The computer compares the day first, so June 2026 stands before December 2025. The order means nothing.'],
  ['Month as a word',['2025 December lease draft.pdf','2026 January lease draft.pdf','2026 February photo back wall.jpg','2026 May minutes.docx','2026 May floor plan.pdf','2026 June lease signed.pdf'],'The alphabet puts February before January and June before May. Words for months sort by their letters.'],
  ['Year, month, day',['2025-12-04 lease draft.pdf','2026-01-17 lease draft.pdf','2026-02-28 photo back wall.jpg','2026-05-09 minutes.docx','2026-05-12 floor plan.pdf','2026-06-03 lease signed.pdf'],'The list is a history. The last lease is the valid one, and you can guess the content of each file without opening it.']
 ]
 // The list is sorted by the same rule that a simple program uses, character by character.
 bank('#ogNamePick',styles.map(s=>s[0]),i=>{
  $('#ogNameList').innerHTML=[...styles[i][1]].sort((a,b)=>{const u=a.toLowerCase(),v=b.toLowerCase();return i===1?parseInt(u)-parseInt(v):u<v?-1:1}).map(s=>'<li>'+esc(s)+'</li>').join('')
  $('#ogNameRead').textContent=styles[i][2]
 })

 // Every search returns the one wanted file and a crowd that grows with the pile.
 function burden(files,useful,searches,clear){
  const keep=clear?files*useful/100:files,check=keep*.002*3/3600,fixed=clear?files*4/3600:0
  return {fixed,week:searches*check,hits:keep*.002}
 }
 sliders('#ogHoardVars',[['Files in the pile',1000,60000,1000,20000],['Share that is any use (%)',5,95,5,20],['Searches a week',0,40,1,12]],(files,useful,searches)=>{
  const a=burden(files,useful,searches,false),b=burden(files,useful,searches,true),gain=a.week-b.week,back=gain>0?b.fixed/gain:Infinity,top=Math.max(1,b.fixed+b.week*104,a.week*104)*1.05
  plotChart('#ogHoard',[['Leave it',[[0,0],[104,a.week*104]],'red'],['Clear it',[[0,b.fixed],[104,b.fixed+b.week*104]],'neg']],[0,104,0,top],'Weeks','Hours spent in total')
  $('#ogHoardRead').textContent='A search now brings up '+round(a.hits,0)+' files. After clearing, it would be '+round(b.hits,0)+'. At 4 seconds for each file, clearing takes '+round(b.fixed,1)+' hours. '+(back<=52?'It pays for itself after '+Math.ceil(back)+' weeks.':back<=104?'It pays for itself after '+Math.ceil(back)+' weeks, more than a year.':'It does not pay for itself within two years. Leave the pile alone, and put new files where you can find them.')
 })

 askSeries('ogKeep',[
  ['A signed lease that runs until 2031.',0,'It is a proof. Keep it as long as it runs and as long after as claims are possible in your country.'],
  ['Eleven nearly equal photographs of the new shelves.',2,'Keep one. The others make it harder to find.'],
  ['A manual for a printer that you still own. The maker offers it on its website.',2,'You can get it again in a minute. Save a link in the inventory if you like.'],
  ['The spreadsheet from which last year’s budget was calculated.',0,'Someone will ask how a number came about, and you will need it for the next budget. Give it a clear name.'],
  ['A folder “Misc 2019.” You do not know what is in it, and it worries you.',1,'Put today’s date on it and a reminder in six months. If you never needed it, let it go unopened. If it may hold contracts, check for those first.'],
  ['A list with the addresses and birthdays of former members.',2,'It holds facts about people who have left. Check first whether a law obliges you to keep it. If not, delete it for their sake.']
 ],['Keep it','Waiting room','Let it go'],'What would you do with it?')

 sliders('#ogCopyVars',[['Copies in the same place',1,5,1,2],['Copies in another place',0,3,1,0],['One copy is lost in a year (%)',1,20,1,5],['Everything in one place is lost (%)',0,5,.5,1]],(here,away,single,place)=>{
  const s=single/100,p=place/100,near=p+(1-p)*s**here,far=away?p+(1-p)*s**away:1,all=near*far
  $('#ogCopyRead').textContent='The chance of losing everything within a year is '+(all<1e-6?'less than 1 in a million':'about 1 in '+commas(Math.round(1/all)))+'. '+(!away?(here>2&&p>0?'More copies in the same room hardly help now, because the fire takes them all.':'Try one copy in another place.'):here+away>=3?'With '+(here+away)+' copies in two places, this fits the 3 and the 1 in the rule. Use a second kind of storage for the 2.':'Two copies in two places are already far better than two in one.')
 })

 practice('#ogPractice',[
  ['You have 18 open tasks and finish 6 a week. How long does a task stay open on average?','weeks',3,.05,'By Little’s law, divide what is open by the rate.','18 ÷ 6 = 3 weeks.'],
  ['Five helpers each finish on time with a chance of 80 percent, independently. How likely is it that all five are on time?','percent',32.8,.6,'Multiply 0.8 by itself five times.','0.8⁵ ≈ 0.328, or about 33 percent. Even good helpers rarely all finish on time together.'],
  ['A volunteer packs 60 books an hour. There are 4,000 books and eight volunteers. How many hours does each work?','hours',8.33,.1,'Find the books for each volunteer first.','4,000 ÷ 8 = 500 books each, and 500 ÷ 60 ≈ 8.3 hours. That is more than one Saturday morning, so plan two or three.'],
  ['Your last three reports were planned at 4, 6 and 10 days. They took 7, 9 and 16. A new one is planned at 5 days. What does your own record predict?','days',8,.2,'Add the plans and add the real times. Their ratio is your factor.','32 ÷ 20 = 1.6, and 1.6 × 5 = 8 days.']
 ])
})();
