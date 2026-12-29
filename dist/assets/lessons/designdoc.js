'use strict';
;(function(){
 const line=(x,y,u,v,c='muted',w=2,dash='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="var(--'+c+')" stroke-width="'+w+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'
 const label=(x,y,s,c='ink',a='middle')=>'<text x="'+x+'" y="'+y+'" font-size="16" text-anchor="'+a+'" fill="var(--'+c+')">'+s+'</text>'
 const box=(x,y,w,h,s,on=false)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="7" fill="var(--'+(on?'tint':'soft')+')" stroke="var(--'+(on?'red':'ink')+')" stroke-width="2.5"/>'+[].concat(s).map((t,i,all)=>label(x+w/2,y+h/2+6+(i-(all.length-1)/2)*21,t)).join('')
 const arrow=(x,y,u,v,c='muted')=>{const d=Math.hypot(u-x,v-y),p=(u-x)/d,q=(v-y)/d;return line(x,y,u,v,c,2.5)+'<path d="M'+(u-11*p-6*q).toFixed(1)+' '+(v-11*q+6*p).toFixed(1)+'L'+u+' '+v+'L'+(u-11*p+6*q).toFixed(1)+' '+(v-11*q-6*p).toFixed(1)+'" fill="none" stroke="var(--'+c+')" stroke-width="2.5"/>'}

 sliders('#ddWorthVars',[['Hours to write and review',1,60,1,8],['Chance of a serious wrong turn (%)',0,100,5,30],['Hours to repair it late',1,400,1,100],['Share that review catches (%)',0,100,5,50]],(w,p,r,s)=>{
  const gain=p*s*r/1e4,net=gain-w,need=s*r?100*w/(s*r/100):Infinity
  $('#ddWorthRead').textContent='Expected repair hours avoided: '+round(gain,1)+'. Cost: '+w+'. '+(Math.abs(net)<.05?'It breaks even.':net>0?'The document saves about '+round(net,1)+' hours on average.':'It costs about '+round(-net,1)+' hours more than it saves. Write less, or nothing.')+' '+(need<=100?'It pays off once the chance of a wrong turn exceeds '+round(need,0)+'%.':'With these costs it would not pay off even if a wrong turn were certain.')
 })

 const parts=[
  ['Summary','Members will reserve and return tools on a web page. One database holds tools and loans. We chose this over an app and rented software, because it works on every device and stays within $120 a year.','Without it, every reader has to go through everything to learn whether it concerns them.'],
  ['Context','The shed lends 310 tools to 400 members. Loans are written in a notebook. Last year 14 tools were lost, and volunteers answered about 20 calls a week asking whether something was in.','Without it, a reader cannot judge the solution, because they do not know the problem. Keep it to facts that can be checked.'],
  ['Goals','1. Any member can see from home whether a tool is in. 2. No tool is promised to two people for the same day. 3. Members’ phone numbers are visible to volunteers only. 4. At most 3 tools are lost in a year.','Without them, nobody can say when the project is finished or whether it succeeded.'],
  ['Non-goals','We will not collect late fees, lend to other towns or predict demand in this version.','Without them, a helpful person will build these things, or a member will feel deceived when they are missing.'],
  ['Design','A web page talks to one database. A reservation is accepted only if no other exists for that tool and day. Each hook in the shed has a printed code that a volunteer scans when a tool comes back.','Without it, three people build three systems. Describe what others depend on and leave small details to the builder.'],
  ['Alternatives','A shared spreadsheet, rented library software and a phone app were considered. The reasons for rejecting them are in the table below.','Without them, the first new colleague asks, “Why didn’t you just use a spreadsheet?” and nobody remembers.'],
  ['Risks','The shed has a weak connection. A printed list of the day’s reservations is the reserve. If the only person who knows the database leaves, the project stops, so two volunteers will learn it.','Without them, reviewers assume that you have not noticed. An admitted risk can be shared.'],
  ['Plan and test','First 30 members and 40 tools for four weeks. We count double reservations, calls and lost tools. If there are more than 5 calls a week, we revise the page before inviting everyone.','Without it, the design cannot be proved wrong, and so nobody learns whether it was right.'],
  ['Open questions','Who may cancel somebody else’s reservation? Ines asks the board by February 10.','Without them, a gap is mistaken for a decision. A name and a date turn a gap into a task.']
 ]
 bank('#ddPart',parts.map(p=>p[0]),i=>{$('#ddPartText').textContent=parts[i][1];$('#ddPartNote').textContent=parts[i][2]})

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
 const sentences=[
  ['“Any member can see from home whether a tool is in.”',0,'It is a result that members care about, and you can check it. It says nothing about how.'],
  ['“We store loans in a database.”',3,'This is a means. Ask what for. The goal behind it is that no tool is promised twice.'],
  ['“This version does not collect late fees.”',1,'Somebody could reasonably expect it, and the team has decided against it for now.'],
  ['“Running costs may not exceed $120 a year.”',2,'The board set this limit. The team did not choose it and has to live within it.'],
  ['“The page loads in under three seconds in the shed.”',0,'It is a measurable result for the volunteer at the counter.'],
  ['“Each hook has a printed code to scan.”',3,'A hook with a number to type would serve the same goal, so this is a decision about the means.'],
  ['“We do not lend to neighboring towns yet.”',1,'It marks the boundary, and the word yet tells readers that the question may return.']
 ]
 quiz('#ddSort',sentences,['Goal','Non-goal','Constraint','Design decision'],'What kind of sentence is this?')
 const reasons=[
  ['Why did the team choose a web page and not an app?',1,'It names a fact about the members and links it to a goal. A reader can check it, and will notice if it stops being true.',['Web pages are the modern way to do things','60 members have no smartphone, and goal 1 covers any member','Everyone on the team voted for it']],
  ['Why is there a paper list in the shed?',2,'It names the failure and its consequence. The others describe a habit or a taste.',['We have always had one','Paper feels more personal','If the connection fails on Saturday, lending must go on']],
  ['Why may a ladder be reserved for two days at most?',0,'This reason has a source and a condition. If the fire service buys its own ladders, the rule can go.',['The fire service relies on borrowing one at short notice','Two is a sensible number','Longer loans seemed wrong']]
 ]
 quiz('#ddWhy',reasons,null,'Which reason would still help a stranger in two years?')
 const drafts=[
  ['“Volunteers scan the code when a tool comes back.”',0,'It finds a case the draft forgot and shows what would follow. The author can choose the remedy.',['What happens if two tools come back together and only one is scanned? The page would show the other as lent.','Scanning is a bad idea.','“Comes back” should be “is returned.”']],
  ['“The system will be secure.”',2,'It turns an empty word into something that can be designed and tested.',['Good, security is important.','I would use a different database.','Who can see a member’s phone number, and how would we test that nobody else can?']],
  ['“We expect about 9,600 loans a year.”',1,'It questions the assumption on which the number rests, and says why it matters.',['That sounds like a lot.','This assumes the same rate all year. Are spring weekends much busier? The Saturday queue depends on that.','Please write 9.6 thousand.']]
 ]
 quiz('#ddRev',drafts,null,'Which comment helps the author most?')

 const lane=(x,s)=>box(x-62,14,124,40,s)+line(x,54,x,318,'line',2.5,'6 6')
 const say=(a,b,y,s,c='muted')=>arrow(a,y,b,y,c)+label((a+b)/2,y-9,s)
 const views=[
  ['Context',()=>box(220,125,180,84,['Tool library','system'],true)+box(20,40,130,54,'Members')+box(20,238,130,54,'Volunteers')+box(470,40,130,54,'Email')+box(470,238,130,54,'Board')+arrow(150,80,222,130)+arrow(150,254,222,204)+arrow(400,130,470,80)+arrow(400,204,470,254)+label(196,70,'reserve','muted','start')+label(196,276,'lend, return','muted','start')+label(424,70,'remind','muted','end')+label(424,276,'figures','muted','end'),'Answers “Who and what does it deal with?” Members reserve. Volunteers lend and take back. The system sends reminders by email and a yearly summary to the board. Late fees are nowhere to be seen, and that is a decision.'],
  ['Parts',()=>box(20,120,140,90,['Web page'])+box(240,120,140,90,['Rules'],true)+box(460,120,140,90,['Database'])+box(240,256,140,54,'Reminders')+arrow(160,150,240,150)+arrow(240,182,160,182)+arrow(380,150,460,150)+arrow(460,182,380,182)+arrow(460,210,380,272)+label(200,104,'request, answer','muted')+label(420,104,'read, write','muted'),'Answers “What is inside, and who is responsible for what?” Only the rules may write to the database. So the promise that no tool is given out twice is kept in a single place. The arrows are the interfaces.'],
  ['Data',()=>box(20,60,160,210,['Member','','name','phone','email'])+box(230,60,160,210,['Loan','','day','returned?'],true)+box(440,60,160,210,['Tool','','name','hook','state'])+line(180,165,230,165,'ink',2.5)+line(390,165,440,165,'ink',2.5)+label(205,50,'1 to many','muted')+label(415,50,'many to 1','muted'),'Answers “What does it remember?” One member can have many loans, and each loan concerns one tool. The phone number sits with the member, so it can be protected in one place. This view also shows what is not stored, for example a home address.'],
  ['Sequence',()=>lane(90,'Member')+lane(310,'Rules')+lane(530,'Database')+say(90,310,100,'reserve drill, Friday')+say(310,530,146,'save if free')+say(530,310,192,'saved','red')+say(310,90,238,'confirmed','red')+say(310,90,296,'reminder on Thursday'),'Answers “What happens, and in which order?” Time runs downward. Following one ordinary case to the end is a good start. Then follow the case in which the answer is no, and the case in which no answer comes.']
 ]
 bank('#ddView',views.map(v=>v[0]),i=>{$('#ddViewPlot').innerHTML=views[i][1]();$('#ddViewRead').textContent=views[i][2]})

 // Each person advances step by step. In the draft, looking and saving are separate steps.
 let rule=0,race
 const people=['Ana','Ben']
 function resetRace(){race={at:[0,0],saw:[null,null],booked:[],log:[]};drawRace()}
 function advance(k){
  const who=people[k],r=race
  if(r.at[k]>=2)return
  if(rule===0){
   if(r.at[k]===0){r.saw[k]=r.booked.length===0;r.log.push(who+' looks. The drill is '+(r.saw[k]?'free.':'taken.'));r.at[k]=r.saw[k]?1:2}
   else{r.booked.push(who);r.log.push(who+' saves a reservation.');r.at[k]=2}
  }else if(r.at[k]===0){r.log.push(who+' presses Reserve.');r.at[k]=1}
  else{const free=r.booked.length===0;if(free)r.booked.push(who);r.log.push(who+'’s request arrives. '+(free?'No reservation exists, so it is saved.':'One exists, so it is refused.'));r.at[k]=2}
  drawRace()
 }
 function drawRace(){
  const r=race,done=r.at.every(x=>x===2)
  $('#ddRaceLog').textContent=r.log.map((s,i)=>(i+1)+'. '+s).join('\n')||'Nothing has happened yet.'
  $('#ddRaceRead').textContent=r.booked.length>1?'Both hold a reservation for one drill. The design has failed.':done?r.booked[0]+' has the drill, and '+people.find(n=>n!==r.booked[0])+' was told that it is taken.'+(rule===0?' This order worked. Is there one that does not?':' Try every order you like.'):'Reservations saved: '+(r.booked.join(', ')||'none')+'.'
  $('#ddRaceAna').disabled=r.at[0]>=2;$('#ddRaceBen').disabled=r.at[1]>=2
 }
 $('#ddRaceAna').onclick=()=>advance(0);$('#ddRaceBen').onclick=()=>advance(1);$('#ddRaceReset').onclick=resetRace
 bank('#ddRaceRule',['Draft: look, then save','Revised: save only if free'],i=>{rule=i;resetRace()})

 sliders('#ddSizeVars',[['Members',50,50000,50,400],['Loans per member and month',.5,10,.5,2]],(m,l)=>{
  const year=m*l*12,mb=year*10*200/1e6,rate=year/52*.5*30/(4*3600)
  $('#ddSizeRead').textContent=year.toLocaleString('en-US')+' loans a year. Ten years need about '+(mb<1000?round(mb,mb<10?1:0)+' MB':round(mb/1000,1)+' GB')+'. In the busiest hours '+round(rate,rate<1?2:1)+' requests arrive per second. '+(rate<20?'One small server is plenty.':rate<50?'The point for reopening the decision has been reached, though the server still copes.':'This exceeds the assumed server. The design needs another look.')
 })

 practice('#ddPractice',[
  ['A document takes 10 hours. The chance of a wrong turn is 25%, a late repair costs 80 hours, and review catches 60%. How many hours does it save on average?','hours',2,.001,'Multiply the chance, the share caught and the repair, then subtract the writing.','0.25 × 0.6 × 80 = 12, and 12 − 10 = 2.'],
  ['A service may be down 1% of the time. How many hours is that in a year of 8,760 hours?','hours',87.6,.1,'Take one hundredth.','8,760 × 0.01 = 87.6 hours, more than three and a half days.'],
  ['A town has 1,500 members who borrow 3 times a month. How many loans is that in a year?','loans',54000,0,'Members × loans × months.','1,500 × 3 × 12 = 54,000.'],
  ['Each of those 54,000 loans needs 200 bytes. How many megabytes is one year? Use 1 MB = 1,000,000 bytes.','megabytes',10.8,.05,'Multiply, then divide by a million.','54,000 × 200 = 10,800,000 bytes.'],
  ['Writing takes 6 hours, review catches 50% and a late repair costs 40 hours. Above which chance of a wrong turn does the document pay off?','percent',30,.1,'Set p × 0.5 × 40 equal to 6.','6 / (0.5 × 40) = 0.3.']
 ])
})();
