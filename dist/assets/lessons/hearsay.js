'use strict';
;(function(){
 // The model behind "Sort one sentence". It follows Rules 801 and 803, the right to confront witnesses and sections 1220 to 1240 of the Evidence Code.
 const set={who:0,when:0,why:0,crime:0}
 function judge(){
  const {who,when,why,crime}=set
  if(why)return ['Not hearsay','It shows only what the listener heard and did next. That use does not depend on whether the sentence is true.',crime?'No bar, because it is not offered for its truth.':'','Same result: the definition also turns on truth.']
  if(who===1)return ['Set apart as “not hearsay”','It is an opposing party’s own statement, so the moment does not matter.',crime?'No bar: the accused cannot demand to cross-examine the accused.':'','Admissible too, as an exception for a party’s statement.']
  if(who===2)return ['Set apart as “not hearsay”','The witness is in court, is open to cross-examination and now says the opposite. Since December 2026 no oath is needed.',crime?'No bar, because the declarant testifies.':'','Admissible too, as an exception for an inconsistent statement, if the witness can explain it.']
  if(when===0)return ['Hearsay with an exception','It describes a startling event under its stress, seconds later. It is an excited utterance and a present sense impression.',crime?'Very likely no bar: a shout to people nearby is not made to build a case.':'','Admissible as a spontaneous statement.']
  return ['Hearsay without an exception','The speaker was calm and had a day to think. Being impossible to find does not by itself open an exception.',crime?'Barred as well: an answer to police about a past event is testimonial, and nobody cross-examined the speaker.':'','Same result: the statement was not spontaneous.']
 }
 function draw(){
  const [verdict,why,confront,cal]=judge()
  $('#hsRead').innerHTML='<strong>'+verdict+'.</strong> '+why+(confront?'<br><strong>Right to confront witnesses:</strong> '+confront:'')+'<br><strong>In California:</strong> '+cal
 }
 const choose=key=>i=>{set[key]=i;draw()}
 bank('#hsWho',['A bystander who cannot be found','The driver','A witness who now testifies that the light was green'],choose('who'))
 bank('#hsWhen',['Shouted to people nearby, seconds after the crash','Said calmly to the police the next day'],choose('when'))
 bank('#hsWhy',['The truck ran the light','Why the listener took down the truck’s number'],choose('why'))
 bank('#hsCase',['Civil','Criminal'],choose('crime'))
})();
