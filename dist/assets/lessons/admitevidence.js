'use strict';
;(function(){
 // The model behind "Change the purpose". Each purpose holds [label, comes in, federal reason, comes in under California law, California reason].
 const items=[
  ['Invoice for a new stair, fitted the day after the fall',[
   ['The old stair was kept carelessly',0,'Rule 407 bars a later repair as proof of negligence.',0,'Section 1151 bars it as proof of negligence.'],
   ['The landlord controls the hallway, which it denies',1,'Control is disputed, and Rule 407 leaves that purpose open.',1,'Section 1151 bars only proof of negligence or culpable conduct.'],
   ['The manager was wrong to swear that no safer stair could be fitted',1,'The repair contradicts the witness on whether a safer stair was possible.',1,'Section 1151 does not reach this purpose.']]],
  ['“We will pay $9,000 to settle. We knew about that stair.”',[
   ['The landlord is liable',0,'Rule 408 covers the offer and the statement made with it.',0,'Section 1152 covers the offer and statements made in negotiating it.'],
   ['The manager now tells a different story',0,'Rule 408 also bars use as a prior inconsistent statement.',2,'Section 1152 speaks only of proof of liability, so the point can be argued.'],
   ['Femi did not wait too long, as the landlord claims',1,'Rule 408 lets the talks answer a charge of undue delay.',1,'This does not go to liability for the loss.']]],
  ['Two earlier tenants fell there, and the manager saw both falls',[
   ['The manager is a careless kind of person',0,'Rule 404 bars character as proof of conduct.',0,'Section 1101 bars character as proof of conduct.'],
   ['The landlord knew of the danger',1,'Knowledge is a purpose that does not run through character.',1,'Section 1101(b) lets other events prove knowledge.'],
   ['The stair was dangerous',1,'Similar accidents can show a danger if the conditions were much the same.',1,'Similar accidents can show a danger if the conditions were much the same.']]],
  ['The manager’s felony conviction for theft, three years old',[
   ['The manager neglected the stair',0,'Rule 404 bars character as proof of conduct.',0,'Section 1101 bars character as proof of conduct.'],
   ['The manager may not be telling the truth',1,'Rule 609 admits a felony against a witness, subject to Rule 403.',1,'Section 788 admits a felony, subject to section 352.']]],
  ['The landlord’s liability insurance policy',[
   ['The landlord was careless, because insurance would pay',0,'Rule 411 bars insurance as proof of negligence.',0,'Section 1155 bars insurance as proof of negligence.'],
   ['The landlord controls the hallway, which it denies',1,'Rule 411 leaves ownership and control open.',1,'Section 1155 bars only proof of negligence or other wrongdoing.'],
   ['A witness who works for the insurer may be biased',1,'Rule 411 leaves bias open.',1,'Section 1155 does not reach bias.']]]
 ]
 const names=['Repair invoice','Settlement offer','Earlier falls','Old conviction','Insurance policy']
 let item=0,why=0,court=0
 function draw(){
  const [what,uses]=items[item],u=uses[why],ok=u[court?3:1],reason=u[court?4:2]
  $('#aeRead').innerHTML='<strong>'+(ok===1?'May come in':ok===2?'Open to argument':'Stays out')+'.</strong> '+esc(reason)+'<br>'+esc(what)+(/”$/.test(what)?'':'.')+' Purpose: '+esc(u[0].replace(/^(The|Two|A|Not) /,m=>m.toLowerCase()))+'. Court: '+(court?'California':'federal')+'.'
 }
 function purposes(){bank('#aeWhy',items[item][1].map(u=>u[0]),i=>{why=i;draw()})}
 bank('#aeItem',names,i=>{item=i;why=0;purposes()})
 bank('#aeCourt',['Federal','California'],i=>{court=i;draw()})
})();
