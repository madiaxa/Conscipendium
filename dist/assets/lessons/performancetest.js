'use strict';
;(function(){
 const homes=['The late list','Unpaid rent','Bad faith','Not needed']
 const rows=[
  ['Section 40(b): a list of damage within 30 days',0,'It sets the time limit for the list.'],
  ['The bank record that shows $900 paid in May',1,'It proves that half of the rent for May is missing.'],
  ['The prize for rye bread',3,'No rule uses it.'],
  ['The painter’s email of June 5',2,'It shows what the landlord knew before he charged for paint.'],
  ['The courier receipt signed on June 1',0,'It fixes the date of leaving and answers the landlord’s version.'],
  ['The noise complaint',3,'The task memo tells you to leave it out.'],
  ['Lim v. Hart on knowledge',2,'It defines bad faith.'],
  ['Section 40(a): the landlord may subtract unpaid rent',1,'It is the rule that hurts the client.'],
  ['The oven that never worked well',3,'The landlord does not charge for it, so no question turns on it.'],
  ['The $1,600 that the landlord never explained',2,'It belongs with bad faith, although the file does not show what he knew.']
 ]
 let at=0,right=0,began=0
 const read=s=>{$('#performancetestRead').textContent=s}
 const ask=()=>{
  $('#performancetestAsk').textContent=(at+1)+' of '+rows.length+'. '+rows[at][0]
  bank('#performancetestPick',homes,choose,-1)
 }
 const choose=i=>{
  if(!began)began=Date.now()
  const [,home,why]=rows[at],good=i===home
  if(good)right++
  const said=(good?'Yes. ':'Not quite. It belongs under “'+homes[home]+'.” ')+why
  if(++at<rows.length){ask();read(said);return}
  $('#performancetestAsk').textContent='All ten pieces have a home.';$('#performancetestPick').innerHTML=''
  const seconds=Math.max(1,Math.round((Date.now()-began)/1000))
  read(said+' You placed '+right+' of '+rows.length+' at the first attempt, in '+seconds+(seconds===1?' second.':' seconds.')+' Three pieces were never needed.')
 }
 const start=()=>{at=right=began=0;ask();read('Choose a home for the first piece.')}
 $('#performancetestAgain').onclick=start;start()

 let total=90,share=50,points=3
 const plan=()=>{
  const check=total===90?5:3,reading=Math.round(total*share/100),writing=total-reading-check
  $('#performancetestPlanRead').textContent='Reading and outline: '+reading+' minutes. Writing: '+writing+' minutes, or about '+round(writing/points,1)+' for each point. Last check: '+check+' minutes.'+(writing/points<7?' That leaves little time for each point. Join some points or read less.':'')
 }
 sliders('#performancetestPlan',[['Share for reading and outline (%)',30,70,5,50],['Points in the outline',1,6,1,3]],(a,b)=>{share=a;points=b;plan()})
 bank('#performancetestTime',['90 minutes','60 minutes'],i=>{total=i?60:90;plan()})
})();
