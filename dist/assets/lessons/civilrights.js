'use strict';
;(function(){
 // Order matters: state action first, then whose speech it is, then the place, then the rule.
 let who=0,place=0,rule=0
 const show=()=>{
  let s
  if(place===2)s='No First Amendment test. The owner of a private mall is not the government, whatever the rule says. In California the state constitution may still protect reasonable speech there.'
  else if(who===2)s='No forum test. The sign is the city’s own speech, so the city may choose its message. Other limits, such as the ban on establishing a religion, remain.'
  else if(who===1)s='The worker’s job includes writing the sign, so the First Amendment does not protect the worker from discipline over it. A sign that the same person made as a citizen would be treated differently.'
  else if(rule===0)s='Viewpoint discrimination. The rule allows praise and forbids criticism. It is almost certainly invalid, on the sidewalk and in the staff room alike.'
  else if(place===0)s=rule===1?'Strict scrutiny. The rule turns on the subject of the sign in a traditional public forum. The city needs a compelling interest and a narrow rule. It will probably lose.':'Review of time, place and manner. The rule ignores the message. It is valid if it is narrowly tailored to a significant interest, such as sleep, and leaves ample other ways to speak. The city will probably win.'
  else s=rule===1?'A nonpublic forum. The rule may keep out a whole subject if that is reasonable for the purpose of the room and takes no side. The city will probably win.':'A nonpublic forum. The rule only needs to be reasonable for the purpose of the room and neutral on viewpoint. The city will probably win.'
  $('#civilrightsRead').textContent=s
 }
 bank('#civilrightsWho',['A resident','A city worker, as part of the job','The city itself'],i=>{who=i;show()})
 bank('#civilrightsPlace',['The sidewalk by city hall','A staff-only room in city hall','A private mall'],i=>{place=i;show()})
 bank('#civilrightsRule',['Criticism of the mayor','All political signs','Amplified sound after 10 p.m.'],i=>{rule=i;show()})
})();
