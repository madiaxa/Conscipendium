'use strict';
;(function(){
 let kind=0,who=0
 function reach(){
  const clause=$('#trustsClause').checked
  let u,c
  if(who===2){
   u=kind===2?'the creditor can reach the largest amount that the trustee could pay to the settlor':'the creditor can reach what the trustee could pay to the settlor'
   u+=clause?', and the clause does not help':''
   c='the same result, because people cannot shield their own property in this way'
  }else if(kind===2){
   u=who===1?'no payment can be forced unless the trustee has abused the discretion. Then a court can order an amount for the child':'no payment can be forced, with or without the clause'
   c=who===1?'a court may direct payments that the trustee decides to make toward the support order, if that is fair':'no payment can be forced. If the trustee decides to pay, a court may redirect part of the payment'
  }else if(!clause){
   u=kind===0?'the creditor can have the payments sent to it by court order':'a court may order payments to the creditor, but the standard still limits what the trustee pays'
   c='much the same result'
  }else if(who===1){
   u='the clause does not stop a child with a support order'
   c='the clause does not stop a support order, as far as a court finds payment fair'
  }else{
   u='the clause blocks the creditor until the money has been paid out'
   c='a court may give the creditor up to 25% of the payments, but nothing that the beneficiary needs for support'
  }
  $('#trustsReach').textContent='Uniform act: '+u+'. California: '+c+'.'
 }
 bank('#trustsKind',['Fixed payments','Payments for support','Trustee’s discretion'],i=>{kind=i;reach()})
 bank('#trustsCreditor',['A shop with a judgment','A child with a support order','A creditor of the settlor, who is also the beneficiary'],i=>{who=i;reach()})
 $('#trustsClause').onchange=reach
 // group: 0 loyalty, 1 care, 2 fine, 3 information
 const deals=[
  ['Buy the trust’s house for myself at the expert’s price','Loyalty. You stand on both sides, so a beneficiary can undo the purchase. The fair price is no defense.',0],
  ['Sell the house to my husband at the expert’s price','Loyalty. A deal with a spouse is presumed to involve a conflict of interest, so it can be undone unless you show that no conflict affected it.',0],
  ['Lend $600,000 to one builder','Care. Two thirds of the fund depends on one debtor. Without special circumstances you failed to diversify.',1],
  ['Buy only bonds that pay high income and lose value','Impartiality. Nadia gains and Paul’s capital shrinks. You must give weight to both.',1],
  ['Keep trust money in my own bank account','Separate property. Mixing is a breach even if no dollar is lost, and you must prove what belongs to the trust.',1],
  ['Hire an adviser and check the results each year','No breach. You may delegate investment if you choose with care, set the terms and keep watching.',2],
  ['Refuse to show Paul the accounts','Information. Paul will receive the capital, so he needs the facts to protect his interest.',3]]
 let pick=0
 function duty(){
  const [,text,group]=deals[pick],agree=$('#trustsConsent').checked,allow=$('#trustsAllowed').checked
  let more=''
  if(group===0)more=agree?' Informed consent from both beneficiaries takes away their right to undo it.':allow?' Clear words in the document can allow the deal. You must still act in good faith.':''
  if(group===1)more=agree?' Beneficiaries who agreed with full knowledge cannot hold you liable for it.':allow?' The document can loosen this duty, but it does not excuse bad faith or reckless indifference.':''
  if(group===2)more=agree||allow?' The extra permission is not needed.':''
  if(group===3)more=agree?' Consent makes little sense here, because Paul is asking for the facts.':allow?' Many states let the document limit reports, but some information usually remains owed.':''
  $('#trustsDuty').textContent=text+more
 }
 bank('#trustsChoice',deals.map(d=>d[0]),i=>{pick=i;duty()})
 $('#trustsConsent').onchange=duty;$('#trustsAllowed').onchange=duty
})();
