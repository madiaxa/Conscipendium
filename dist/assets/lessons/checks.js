'use strict';
;(function(){
let veto=1,a=65,b=20,rule=1
function votes(){
 const needed=rule?[67,20]:[60,18]
 const passed=a>=51&&b>=16
 const result=!passed?'The bill stops before the executive sees it.':!veto?'The executive signs. The bill becomes law.':a>=needed[0]&&b>=needed[1]?'Both chambers override. The bill becomes law.':'The veto stands. Missing votes in the assembly and council respectively — '+Math.max(0,needed[0]-a)+' and '+Math.max(0,needed[1]-b)+'.'
 $('#cbRead').textContent='Passage needs 51 and 16. Override needs '+needed.join(' and ')+'. '+result
}
bank('#cbVeto',['Sign','Veto'],i=>{veto=i;votes()},1)
bank('#cbRule',['Three fifths','Two thirds'],i=>{rule=i;votes()},1)
sliders('#cbVotes',[['Assembly yes votes out of 100',0,100,1,65],['Council yes votes out of 30',0,30,1,20]],(x,y)=>{a=x;b=y;votes()})
let renew=0,court=0,obey=0
function emergency(){
 const day=renew===0?14:30
 const order=court===0?5:court===1?21:Infinity
 const end=obey?30:Math.min(day,order)
 const timeline=['Day 1 · The executive closes all meeting halls.']
 if(order===5)timeline.push('Day 5 · The court orders the blanket closure lifted.')
 if(order===5)timeline.push('Day 14 · The earlier judgment bars any effective renewal, even if one is attempted.')
 else timeline.push('Day 14 · '+['No legislative approval. Authority expires at the end of today.','The legislature approves an extension through day 30.','The executive renews its own authority through day 30.'][renew])
 timeline.push('Day 18 · '+(end<18?'Doors open for the debate.':'Doors remain shut.'))
 if(order===21)timeline.push('Day 21 · The court rules after the scheduled debate. '+(day===14?'The original authority already expired.':'The extended order is now barred.'))
 if(order===Infinity)timeline.push('No court hears the appeal during this period.')
 timeline.push('Day 30 · '+(obey?(day===30&&order===Infinity?'Closure was authorized through day 30. No earlier limit tested compliance.':'Officials kept doors shut even after authority ended.'):'Officials honor whichever limit takes effect first.'))
 $('#cbTrace').textContent=timeline.join('\n')
 $('#cbOutcome').textContent=(end<18?'The day-18 meeting can go ahead. ':'The day-18 meeting is lost. ')+(obey&&!(day===30&&order===Infinity)?'The written limits alone cannot reopen a hall.':end===30?'All 30 days are closed.':('The halls reopen on day '+(end+1)+'.'))+(renew===2&&order!==5?' Renewal has no independent gatekeeper.':'')
}
bank('#cbRenew',['Assembly declines','Assembly approves','Executive renews alone'],i=>{renew=i;emergency()})
bank('#cbCourt',['Ruling on day 5','Ruling on day 21','No hearing'],i=>{court=i;emergency()})
bank('#cbObey',['Honor limits','Ignore limits'],i=>{obey=i;emergency()})
practice('#cbTest',[['How many no votes block a two-thirds override in a 30-seat council if everyone votes?','votes',11,0,'Ten opponents leave 20 supporters.','Eleven opponents leave only 19 possible yes votes.']])
})();
