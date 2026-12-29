'use strict';
;(function(){
 // The model names the most serious likely charge. It repeats the rules in the section on homicide.
 const minds=['Planned the killing','A sudden wish to kill','Meant serious injury only','Saw an extreme risk and did not care','Grossly careless','Ordinary mistake']
 const extras=['Nothing more','Strong and recent provocation','During a robbery']
 let mind=0,extra=0,end=0
 const homicide=()=>{
  if(extra===2)return ['Felony murder. The death happened during a robbery, so the intent to rob takes the place of malice.','In California this is first-degree murder, because Bo is the actual killer in a listed felony.']
  if(mind===0&&extra===1)return ['Murder. Bo planned the killing beforehand, so the provocation did not cause it.','In a state with degrees, and in California, premeditation makes it first-degree murder.']
  if(mind===0)return ['Murder, with intent to kill as the malice.','In a state with degrees, and in California, premeditation makes it first-degree murder.']
  if(mind<4&&extra===1)return ['Voluntary manslaughter, if the provocation would move a reasonable person and neither that person nor Bo would have cooled off.','California reaches the same result, even without intent to kill.']
  if(mind===1)return ['Murder, with intent to kill as the malice.','Without premeditation it is usually second-degree murder, in California as well.']
  if(mind===2)return ['Murder at common law. Intent to cause serious bodily injury is one form of malice.','In California the intent to injure is not enough by itself. Ask whether Bo knew that the act endangered life and ignored that. If so, it is second-degree murder.']
  if(mind===3)return ['Murder, by reckless indifference to an extreme risk to life.','California calls this implied malice, and it is second-degree murder.']
  if(mind===4)return ['Involuntary manslaughter, through criminal negligence.','California reaches the same result. A death caused with a vehicle has rules of its own.']
  return ['No criminal homicide. Ordinary carelessness may lead to a civil case, but it is not criminal negligence.','California generally asks for more than ordinary negligence too. Vehicular manslaughter is an exception.']
 }
 const alive=()=>{
  const rob=extra===2?' Bo also committed robbery or attempted it.':''
  if(mind<2)return ['No homicide, because the victim lived. Attempted '+(extra===1&&mind===1?'voluntary manslaughter':'murder')+' fits, because Bo intended to kill.'+rob,'California also requires intent to kill for this attempt.']
  if(mind===2)return ['No homicide and no attempted murder, because Bo did not intend a death. Look at aggravated battery.'+rob,'California also requires intent to kill for attempted murder.']
  if(mind===3)return ['No homicide and no attempted murder. Recklessness is not intent to kill. Look at battery or a crime of endangerment.'+rob,'California also requires intent to kill for attempted murder.']
  if(mind===4)return ['No homicide. Some states treat an injury by criminal negligence as battery.'+rob,'California battery needs a willful use of force.']
  return ['No crime against the victim is likely, because the victim lived and Bo was only ordinarily careless.'+rob,'The California answer is the same.']
 }
 const show=()=>{const [a,b]=end?alive():homicide();$('#provecrimeRead').textContent='General rule: '+a+' California: '+b}
 bank('#provecrimeMind',minds,i=>{mind=i;show()})
 bank('#provecrimeExtra',extras,i=>{extra=i;show()})
 bank('#provecrimeEnd',['Died','Lived'],i=>{end=i;show()})
 askSeries('provecrimeSteal',[
  ['Omar asks a dealer for a short test drive. He plans from the start to keep the car, and he does.',1,'The dealer handed over possession for a drive and did not mean to give up ownership. A lie got the possession, so it is larceny by trick.'],
  ['A bookkeeper may sign checks for the firm. In March she begins to pay her own rent from its account.',2,'She held the firm’s money lawfully before she converted it. That is embezzlement.'],
  ['Zoe sells a glass ring as a diamond. The buyer pays 900 dollars and Zoe leaves with the money.',3,'The buyer meant to give up the money for good and relied on a false statement of present fact. That is false pretenses.'],
  ['A cook lifts a coat from a hook in the dining room, carries it two steps to the door and is stopped.',0,'The coat was taken without consent and moved, with intent to keep it. Two steps are enough, so the larceny is complete.'],
  ['A cashier takes 50 dollars from the drawer during her shift.',0,'A low-level employee usually has only custody. Possession stays with the employer, so taking the cash is larceny.']
 ],['Larceny','Larceny by trick','Embezzlement','False pretenses'],'Choose one of the four crimes.')
})();
