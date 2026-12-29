'use strict';
;(function(){
 // Each gate is tested in order. The first closed gate ends the claim.
 let who=0,ask=0,act=0,law=0
 const show=()=>{
  const done=[],end=s=>{$('#powersRead').textContent=[...done,s].join(' ')}
  if(who===1)return end('Gate 1, standing: closed. The citizen has only a general objection, with no concrete injury.')
  if(who===2&&ask===0)return end('Gate 1, standing: closed. The maker has left the market for good, so an order about the future would not help.')
  done.push('Gate 1, standing: open. The maker lost money because of the state.')
  if(ask===1)return end('Gate 2, immunity: closed. A private person generally cannot make the state pay money in federal court without its consent.')
  done.push('Gate 2, immunity: open. The suit is against an official and asks for an order against a continuing violation.')
  if(law===1)return end('Gate 3, Congress: Congress has clearly allowed states to do this, so the dormant Commerce Clause gives no claim. The state wins here.')
  if(law===2&&act!==2)return end('Gate 3, Congress: a valid federal rule says that cheese may be sold in every state on equal terms, with no extra state conditions. The state law conflicts with it and is preempted. The maker wins.')
  done.push(law===2?'Gate 3, Congress: the federal rule covers conditions on sale, and the state is only choosing what it buys. No conflict appears.':'Gate 3, Congress: silent, so go on.')
  if(act===0)return end('Gate 4, trade: the law discriminates in its words, and a neutral inspection rule could protect health as well. The maker wins.')
  if(act===1)return end('Gate 4, trade: the rule treats everyone alike, so ask whether its burden is clearly excessive in relation to its benefit. The state probably wins.')
  end('Gate 4, trade: the state is a buyer here and not a regulator. As a market participant it may prefer local cheese. The state wins.')
 }
 bank('#powersWho',['A maker from outside who sells there','A citizen who dislikes the policy','A maker who left the business for good'],i=>{who=i;show()})
 bank('#powersAsk',['An official, to stop it from now on','The state itself, for past losses'],i=>{ask=i;show()})
 bank('#powersAct',['Bans cheese from other states','Limits salt in all cheese','Buys only local cheese for its schools'],i=>{act=i;show()})
 bank('#powersLaw',['Nothing','Clearly allows such state action','Requires equal terms of sale everywhere'],i=>{law=i;show()})
})();
