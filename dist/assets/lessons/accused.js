'use strict';
;(function(){
 // Likely results under federal law, for a driver who owns the car and the phone.
 let stop=0,place=0,fact=0
 const show=()=>{
  let s
  if(stop===1)s='Excluded. A hunch is not reasonable suspicion, so the stop was unlawful. What follows is its fruit, unless the prosecution can show a break in the chain. Consent given moments later rarely breaks it.'
  else if(stop===2)s='Excluded. The main purpose of the checkpoint was ordinary crime control, so stopping this car without suspicion was unlawful. What follows is its fruit.'
  else if(place===0)s='Admitted. The officer was lawfully beside the car and saw drugs in open view. That gives probable cause, and the automobile exception allows the officer to reach in.'
  else if(fact===1)s=place===1?'Admitted, if the consent was voluntary and a reasonable listener would think that it covered a closed bag in the trunk.':'Admitted, if the consent was voluntary and covered the data in the phone. Consent to search “the car” would not clearly do that.'
  else if(place===2)s=fact===0?'Excluded. A traffic violation gives no reason to search a phone, and the officer had no warrant.':fact===2?'Excluded. Probable cause supports asking for a warrant, but the data in a phone generally needs one.':'Excluded. A lawful arrest does not open the data in a phone without a warrant.'
  else if(fact===2)s='Admitted. Probable cause to believe that drugs are somewhere in the car opens every part that could hold them, including a closed bag in the trunk.'
  else if(fact===3)s='Excluded on these facts. The driver cannot reach the trunk, and it holds no evidence of driving with a suspended license. A routine inventory after a lawful impound would be a different reason.'
  else s='Excluded. A traffic violation justifies a short stop. It does not justify opening a trunk.'
  $('#accusedRead').textContent=s
 }
 bank('#accusedStop',['Real taillight violation','A hunch','A checkpoint to find drugs'],i=>{stop=i;show()})
 bank('#accusedPlace',['In open view on the seat','Closed bag in the trunk','Data in the driver’s phone'],i=>{place=i;show()})
 bank('#accusedFact',['Nothing more','Driver says “Yes, go ahead”','Reliable signs of drugs in the car','Driver arrested for a suspended license and locked away'],i=>{fact=i;show()})
 askSeries('accusedWords',[
  ['At a roadside stop for speeding, an officer asks, “Have you been drinking?” The driver says, “Four beers.” No warnings were given.',0,'An ordinary traffic stop is not custody, so Miranda warnings were not required yet.'],
  ['A handcuffed suspect at the station is asked, without warnings, “Did you hit him?” He calmly says, “Yes.” At trial he testifies, “I never touched him.”',1,'The statement is excluded from the main case. Because it was voluntary, it may contradict his own testimony.'],
  ['An officer holds a suspect’s head under water until she confesses.',2,'The confession was forced. Due process bars it for every purpose, including contradiction.'],
  ['A person under arrest, before any question is asked, shouts, “I am sorry I shot her!”',0,'The person was in custody but nobody interrogated him. A volunteered statement is not barred.'],
  ['After a chase through a busy market, officers handcuff a man with an empty holster and ask, “Where is the gun?” He says, “In the fruit box.”',0,'The question was reasonably prompted by a danger to the public, so the answer can be used without warnings.'],
  ['After warnings, a suspect says, “I want a lawyer.” Ten minutes later the officer returns and asks again. She answers. She never testifies at trial.',2,'A clear request for a lawyer stops all questioning until a lawyer is present or she starts the conversation again. She never testifies, so there is nothing to contradict.']
 ],['In the main case','Only to contradict testimony','Not at all'],'Choose how the words may be used.')
})();
