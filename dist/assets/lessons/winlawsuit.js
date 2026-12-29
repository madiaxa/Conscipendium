'use strict';
;(function(){
 // "Move along the life of a case" follows Rules 12, 50, 56, 59 and 60 and Appellate Rule 4 for a losing defendant.
 const stages=['The complaint was served 10 days ago','Discovery is under way','Discovery closed 45 days ago','The plaintiff has finished presenting evidence','The jury is deliberating','Judgment was entered 10 days ago','Judgment was entered 29 days ago','Judgment was entered 8 months ago','Judgment was entered 14 months ago']
 let stage=1,first=0
 const rows=[
  ['Motion to dismiss for lack of personal jurisdiction',s=>s===1?[1,'Open, in the first motion or the answer']:[0,'Closed, unless it was raised at the start']],
  ['Motion for summary judgment',s=>s<3?[1,'Open until 30 days after discovery closes']:[0,s===3?'Closed 15 days ago':'Closed']],
  ['First motion for judgment as a matter of law',s=>s<4?[0,'Not yet: the other side must be fully heard at trial']:s===4?[1,'Open until the case goes to the jury']:[0,'Closed: the case has gone to the jury']],
  ['Renewed motion for judgment as a matter of law',s=>s<6?[0,'Not yet: there is no judgment']:s>6?[0,'Closed after 28 days']:first===0?[1,'Open for 18 more days, on the same grounds']:[0,'Never opened: no motion was made before the case went to the jury']],
  ['Motion for a new trial',s=>s<6?[0,'Not yet: there is no judgment']:s===6?[1,'Open for 18 more days']:[0,'Closed after 28 days']],
  ['Notice of appeal',s=>s<6?[0,'Not yet: there is no final judgment']:s===6?[1,'Open for 20 more days, or longer if a timely motion is filed']:s===7?[1,'Open for 1 more day']:[0,'Closed after 30 days']],
  ['Relief for new evidence or fraud, Rule 60(b)',s=>s<6?[0,'Not yet: there is no judgment']:s<9?[1,'Open within a reasonable time, up to one year']:[0,'Closed after one year']],
  ['Objection to subject-matter jurisdiction',s=>s<6?[1,'Open: it cannot be waived']:s<8?[1,'Open on appeal']:[0,'Closed in most cases: the judgment is final']]
 ]
 function draw(){
  const now=rows.map(([name,f])=>[name,...f(stage)]),open=now.filter(r=>r[1])
  $('#wlTable').innerHTML=now.map(([name,ok,why])=>'<tr><td>'+name+'</td><td>'+(ok?'<strong>'+why+'</strong>':why)+'</td></tr>').join('')
  $('#wlRead').textContent=stages[stage-1]+'. Steps open to the defendant: '+(open.length?open.map(([n])=>n.replace(/^[A-Z]/,c=>c.toLowerCase())).join(' / '):'none')+'.'
 }
 sliders('#wlStage',[['Stage of the case',1,9,1,1]],n=>{stage=n;if($('#wlTable'))draw()})
 bank('#wlFirst',['Yes','No'],i=>{first=i;draw()})
})();
