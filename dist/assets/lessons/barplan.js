'use strict';
;(function(){
 let rotate=0,weeks=10,hours=20,weak=3
 const show=()=>{
  const sessions=Math.floor(weeks*hours*.85*.5/1.5),units=13+weak,strong=Math.max(1,Math.floor(sessions/units)),often=weak?strong*2:0,days=weeks*7,perDay=sessions/days
  const place=(n,start)=>Array.from({length:n},(x,i)=>rotate?days*(i+.5)/n:start+i/perDay)
  const last=weak*often,rows=weak?[['A weak subject',place(often,0)],['A strong subject',place(strong,last/perDay)]]:[['Any subject',place(strong,0)]]
  $('#barplanPlot').innerHTML=rows.map(([name,at],i)=>{const y=62+i*80;return '<text x="20" y="'+(y-28)+'" font-size="20" fill="var(--ink)">'+name+'</text><path d="M20 '+y+'H360" stroke="var(--line)" stroke-width="4"/><path d="M360 '+(y-18)+'V'+(y+18)+'" stroke="var(--red)" stroke-width="5"/>'+at.map(d=>'<circle cx="'+(20+340*Math.min(d,days)/days)+'" cy="'+y+'" r="7" fill="var(--tint)" stroke="var(--ink)" stroke-width="2"/>').join('')}).join('')+'<text x="20" y="184" font-size="18" fill="var(--muted)">First day</text><text x="380" y="184" text-anchor="end" font-size="18" fill="var(--muted)">Exam</text>'
  const at=rows[0][1],left=Math.max(0,Math.round(days-at[at.length-1])),times=n=>n===1?'once':n===2?'twice':n+' times'
  $('#barplanSpaced').textContent='There is time for '+sessions+' meetings. '+(sessions<units?'That is too few even for one with every subject and two with each weak one. You need more weeks or hours. ':'')+(weak?'You meet a weak subject '+times(often)+' and a strong one '+times(strong)+'. ':'You meet each subject '+times(strong)+'. ')+(rotate?(strong>1?'A strong subject returns about every '+Math.round(days/strong)+' days. ':'')+'The last meeting with '+(weak?'a weak subject':'a subject')+' is about '+left+' days before the exam.':'But '+(weak?'the first weak subject':'the first subject')+' ends about '+left+' days before the exam and never comes back.')
 }
 bank('#barplanOrder',['One subject after another','A rotation'],i=>{rotate=i;show()})
 sliders('#barplanTime',[['Weeks until the exam',4,26,1,10],['Hours of study each week',8,50,1,20],['Weak subjects',0,6,1,3]],(a,b,c)=>{weeks=a;hours=b;weak=c;show()})
 askSeries('barplan',[
  ['Property: 6 of 12. In every wrong answer you could not say what the rule was.',0,'The rules are missing, so memory comes first. Mixed problems will help after the page can be recalled.',['Recall a one-page sheet on three days','Longer sessions','A limit for each question']],
  ['An essay earned few marks. You knew all the rules afterward, but you had not seen that two of them were in the facts.',1,'You know the rules and miss their signals. Problems and a log of warning words train that.',['Read the outline again','Mixed problems and a log of warning words','More sleep before essays']],
  ['A set of 50 questions: 80% right in the first half. The second half is mostly guessed after the time ran out.',2,'The first half shows that the knowledge is there. The clock is the cause.',['More reading in every subject','A one-page sheet','Timed sets with a limit for each question']],
  ['Two three-hour sessions, finished in time: 72% in the morning, 51% at the end of the afternoon. The subjects were mixed evenly.',1,'Time was enough and the subjects were the same. A fall late in the day points to tiredness, so practice at full length and guard your sleep.',['Study the afternoon’s subjects','Practice at full length and guard your sleep','Answer faster']],
  ['One set of 10 torts questions: 4 right. The two sets before it had 8 and 7.',0,'One small set varies by chance. Together the three sets give 19 of 30. Look at the six errors, and change the plan only if they share a cause.',['Study the errors and keep the plan','Double the hours for torts','Start torts again from page one']]
 ],[],'Choose one change.')
})();
