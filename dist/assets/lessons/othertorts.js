'use strict';
;(function(){
 askSeries('otProd',[
  ['One can of soup from a batch of a million contains a sliver of glass.',0,'This can differs from what the maker intended. Care in the factory is no defense.'],
  ['Every ladder of a certain model tips sideways when a person of normal weight reaches out. A wider foot would cost $1.',1,'All the ladders share the danger, and a cheap, safer design existed.'],
  ['A sleeping pill is safe alone and dangerous with grapefruit juice. The leaflet does not mention it.',2,'The danger is not obvious, and a warning would let users avoid it.'],
  ['A cook cuts a finger with a sharp kitchen knife.',3,'A knife has to be sharp, and everyone knows that it cuts.'],
  ['The brakes of one new car fail because a bolt was left out.',0,'This car departed from its own design.'],
  ['A children’s toy is made of parts small enough to choke a toddler, and all the boxes are the same.',1,'The whole line is dangerous. A warning on the box may be missing as well, but a safer design deals with the danger itself.']
 ],['Manufacturing','Design','Warning','No defect'],'Choose the kind of defect.')
 let who=0,knew=1
 const show=()=>{
  $('#otDefRead').textContent=knew===3?'No recovery. The story is true, and truth is a complete defense whoever the person is.':knew===2?'No recovery. The reporter took reasonable care. The Constitution forbids liability without fault here, and most states ask for at least negligence in every case.':knew===0?'Recovery. Knowing falsehood is actual malice, the hardest standard to meet. The person may recover for actual injury, and presumed and punitive damages are possible.':['No recovery. A public official or public figure must prove actual malice, and carelessness is not enough.','Recovery for actual injury only. A private person needs to show negligence, but presumed and punitive damages require actual malice.','Recovery. Negligence is enough in most states. The Constitution leaves states more freedom to allow presumed damages when the subject is private.'][who]
 }
 bank('#otWho',['A mayor','A private person, public concern','A private person, private matter'],i=>{who=i;show()})
 bank('#otKnew',['Knew that it was false','Careless','Careful but wrong','The story was true'],i=>{knew=i;show()},1)
 askSeries('otPick',[
  ['A man locks his roommate in the cellar “as a joke” for an hour. The roommate bangs on the door.',0,'She is confined within fixed limits, knows it and has no way out. A joke is no defense.',['False imprisonment','Assault','Conversion']],
  ['A driver swings his car at a cyclist to scare her and stops a hand’s breadth away. She screams.',1,'She reasonably expected immediate contact, and none occurred.',['Battery','Assault','Nuisance']],
  ['A gym prints a member’s photograph on its posters without asking.',2,'Her picture was used to sell something.',['Defamation','Intrusion','Appropriation']],
  ['A factory’s night shift shakes the beds of a whole street.',0,'The use of land is disturbed, and nothing solid enters.',['Private nuisance','Trespass to land','Trespass to chattels']],
  ['A seller who knows that a car was under water says, “It has never seen a flood.” The buyer pays $9,000.',2,'He knew that the statement of fact was false, and the buyer relied on it and lost money.',['Negligent misrepresentation','Defamation','Fraud']]
 ],[],'Choose the best claim.')
})();
