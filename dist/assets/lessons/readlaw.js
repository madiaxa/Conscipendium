'use strict';
;(function(){
 askSeries('rlBind',[
  ['A decision of the Supreme Court of Lakota Falls on what “vehicle” means in city ordinances.',0,'It is a question of state law, and this court can review yours.'],
  ['State v. Okafor, by the Court of Appeals of Lakota Falls.',0,'The court of appeals reviews your judgments. You may still decide that the facts differ.'],
  ['A decision of the supreme court of a neighboring state on an ordinance with the same words.',1,'It cannot review you. The same words and good reasons may still convince you.'],
  ['A decision by another trial judge down the hall in your own courthouse.',1,'Courts on the same level do not bind each other, though it is awkward to ignore them.'],
  ['A decision of the Supreme Court of the United States on what the federal Constitution requires in a trial.',0,'It has the final word on federal law in every court.'],
  ['A federal court of appeals explains what an ordinance of Lakota Falls means.',1,'The meaning of state law belongs to the courts of the state.']
 ],['Must follow it','May be persuaded'],'Choose the weight of the decision.')
 askSeries('rlFact',[
  ['The rider was sixteen years old.',0,'Nothing in the reasoning depended on age.'],
  ['The board had a small electric motor.',1,'The reasoning turned on power of its own. This fact can change the answer.'],
  ['The path was in another public park of the same city.',0,'The ordinance speaks of any public park.'],
  ['A dog pulled the board on a leash.',1,'The court said that a vehicle may be drawn by something else. The old case no longer settles the matter.'],
  ['The rider was fined under a new ordinance that names skateboards.',1,'The text has changed, so a decision about the old text does not control.']
 ],['Okafor still controls','The case may come out differently'],'Look for the reason, then choose.')
 let and=1,motor=1,speed=14
 const show=()=>{
  const fast=speed>15,v=and?motor&&fast:motor||fast
  $('#rlRule').textContent='Motor: '+(motor?'yes':'no')+'. Capable of more than 15 miles per hour: '+(fast?'yes':'no')+'. With “'+(and?'and':'or')+',” this device is '+(v?'a vehicle. Riding it in the park breaks the rule.':'not a vehicle. The rule does not reach it.')
 }
 bank('#rlWord',['Joined by “and”','Joined by “or”'],i=>{and=!i;show()})
 bank('#rlMotor',['Has a motor','Has no motor'],i=>{motor=!i;show()})
 sliders('#rlSpeed',[['Top speed (miles per hour)',5,30,1,14]],x=>{speed=x;show()})
})();
