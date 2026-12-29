'use strict';
;(function(){
 const facts=[
  ['Nothing changes','No fact points strongly to either parent. Ivy’s stable life with Rosa counts, and so does a close bond with Milo. A shared schedule is easy, because the homes are near.','The law here states no preference for joint custody unless the parents agree to it.'],
  ['Milo earns three times as much','Little weight for custody. Child support can balance the money, and a richer home is not a better parent.','The same.'],
  ['Milo hit Rosa last year','Heavy weight. Violence against a parent also harms a child, and many states presume against custody for the violent parent.','A finding of domestic violence in the past five years creates a presumption against custody for Milo. Milo must rebut it.'],
  ['Rosa hides Ivy’s phone calls from Milo','Real weight. A parent who blocks a safe bond with the other parent acts against the child’s interest.','The court considers which parent is more likely to allow frequent contact.'],
  ['Rosa marries a person of another race','No weight. The Constitution does not let a court give effect to the prejudice of other people.','The same, since the rule is constitutional.'],
  ['Ivy says that she wants to live with Milo','Some weight, which grows with age and good reasons. The court asks whether somebody pressed her.','The court must weigh the wish if Ivy can form an intelligent preference. From 14 she may normally address the court.'],
  ['Rosa wants to move 900 miles away for a job','It can change everything about the schedule. The court weighs the reason for the move, Ivy’s ties and her bond with Milo.','If Rosa already has custody by a final order, she need not prove that the move is necessary. Milo must first show harm to Ivy. Then the court can decide again.'],
  ['Rosa’s mother asks for custody','A different test. Against fit parents a grandparent does not start as an equal, and more than “better for Ivy” is needed.','She must show clearly that custody with a parent would be detrimental to Ivy and that custody with her is needed.']]
 bank('#familylawFact',facts.map(f=>f[0]),i=>{$('#familylawWeight').textContent='In general: '+facts[i][1]+' In California: '+facts[i][2]})

 const big=(x,y,s,c,a)=>svgTag(x,y,s,c,a).replace('font-size="16"','font-size="25"')
 let stay=0,months=3
 function draw(){
  const danger=$('#familylawDanger').checked,agree=$('#familylawConsent').checked
  let court,custody,support,money
  if(stay===0){
   custody='State A keeps the power over custody, however long the child has been in B. Only its own court can find that the ties have ended or give the case to B.'
   court='A'
  }else if(months>=6){
   custody='Nobody is left in A. State B is now the home state and may change the custody order.'
   court='B'
  }else{
   custody='Nobody is left in A. The child has no home state yet. B may decide if the child and a parent have a significant connection with B and important evidence is there.'
   court='B?'
  }
  if(danger)custody+=' Because of the danger, B can also make a temporary order today.'
  if(agree){support='B, by written consent of both parents';money='B'}
  else if(stay===0){support='A, because the other parent still lives there';money='A'}
  else{support='C, where the other parent lives. The parent who asks normally cannot use their own state';money='C'}
  const names=['A','B','C'],x=[110,310,510]
  let s=''
  for(let i=0;i<3;i++){
   const on=court[0]===names[i]
   s+=`<rect x="${x[i]-85}" y="42" width="170" height="126" rx="10" fill="${on?'var(--tint)':'none'}" stroke="var(--ink)" stroke-width="${on?5:2}"/>`+big(x[i],30,'State '+names[i],'var(--ink)','middle')
  }
  s+=big(x[1],88,'child','var(--ink)','middle')+big(x[1],122,'parent 1','var(--ink)','middle')+big(x[stay?2:0],122,'parent 2','var(--ink)','middle')
  s+=big(20,206,'Custody: '+court,'var(--ink)','start')+big(330,206,'Support: '+money,'var(--ink)','start')
  $('#familylawMap').innerHTML=s
  $('#familylawCourt').textContent='Custody: '+custody+' Support: '+support+'.'
 }
 bank('#familylawStay',['Still in State A','Moved to State C'],i=>{stay=i;draw()})
 sliders('#familylawMonths',[['Months of the child in State B',0,12,1,3]],v=>{months=+v[0];draw()})
 $('#familylawDanger').onchange=draw;$('#familylawConsent').onchange=draw
})();
