'use strict';
;(function(){
 // The model behind "Find the open courts". The plaintiff is a citizen of California.
 const places=['Sacramento, California','Reno, Nevada'],homes=['Nevada','Oregon','California'],laws=['State negligence law','A federal statute']
 const set={place:0,home:0,law:0,amount:82000}
 const states=['California','Nevada','Oregon']
 function judge(state){
  const home=homes[set.home],spot=set.place?'Nevada':'California'
  const person=state===home?'the company is at home here':state===spot?'the claim arises here':''
  const federal=set.law===1||(home!=='California'&&set.amount>75000)
  return {person,state:!!person,federal:!!person&&federal}
 }
 function draw(){
  if(!$('#slTable'))return
  const all=states.map(s=>[s,judge(s)]),home=homes[set.home]
  $('#slTable').innerHTML=all.map(([s,j])=>'<tr><td>'+s+'</td><td>'+(j.state?'Open: '+j.person:'Closed: no power over the company')+'</td><td>'+(j.federal?'Open':j.person?'Closed: no power over the subject':'Closed: no power over the company')+'</td></tr>').join('')
  const open=all.filter(([,j])=>j.state).map(([s])=>s)
  const why=set.law===1?'The claim itself rests on federal law, so the amount and the homes of the parties do not matter for the federal courts.':home==='California'?'Amara and the company are both citizens of California, so there is no diversity at any amount.':set.amount>75000?'The parties are from different states and $'+commas(set.amount)+' is more than $75,000, so diversity opens the federal courts.':'The amount, $'+commas(set.amount)+', is not more than $75,000, so diversity fails.'
  const removal=set.law===1?' If Amara files in any open state court, the company may remove the case.':home!=='California'&&set.amount>75000?' The company may remove the case from a state court, except in '+home+', where it is at home.':' The company cannot remove the case from a state court.'
  $('#slRead').textContent='State courts open: '+open.join(' and ')+'. '+why+removal
 }
 bank('#slPlace',places,i=>{set.place=i;draw()})
 bank('#slHome',homes,i=>{set.home=i;draw()})
 bank('#slLaw',laws,i=>{set.law=i;draw()})
 sliders('#slAmount',[['Amount claimed ($)',5000,150000,1000,82000]],n=>{set.amount=n;draw()})
})();
