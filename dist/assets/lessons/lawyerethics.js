'use strict';
;(function(){
 const others=15000,check=12000,money=n=>commas(n)+' dollars'
 let clears=false,paid=8000
 const show=()=>{
  const cash=others+(clears?check:0)-paid,owed=others+(clears?check-paid:0),short=Math.max(0,owed-cash)
  const W=v=>300*Math.max(0,v)/27000,row=(y,v,name,color)=>'<text x="14" y="'+y+'" font-size="20" fill="var(--ink)">'+name+'</text><rect x="14" y="'+(y+10)+'" width="'+W(v)+'" height="28" fill="var(--'+color+')" stroke="var(--ink)" stroke-width="2"/><text x="'+(W(v)+24)+'" y="'+(y+31)+'" font-size="20" fill="var(--ink)">'+commas(v)+'</text>'
  $('#lawyerethicsPlot').innerHTML=row(30,cash,'In the account',short?'red':'tint')+row(116,owed,'Owed to clients','soft')
  $('#lawyerethicsTrust').textContent=(clears?'The check clears. ':'The check bounces. ')+(short?'The account holds '+money(cash)+', but '+money(owed)+' belong to clients A and B. Their money paid the '+money(short)+' to client C.':clears?paid?'The account still covers everybody. The '+money(paid)+' paid early nevertheless came from clients A and B until the bank collected the check.':'The account covers everybody, and nobody’s money was at risk.':'Nothing was paid out, so clients A and B lose nothing.')
 }
 bank('#lawyerethicsCheck',['The check bounces','The check clears'],i=>{clears=!!i;show()})
 sliders('#lawyerethicsPaid',[['Paid to client C before it clears (dollars)',0,12000,500,8000]],n=>{paid=n;show()})
 askSeries('lawyerethics',[
  ['The other side offers 20,000 dollars in writing. Jonah thinks the client will be angry and that the offer is far too low.',1,'The client decides about a settlement, so the offer must reach the client promptly. California says so in a separate rule for written offers. The answers agree.',['Reject it and mention it later','Pass it on at once with advice','Wait for a better offer']],
  ['A client whose company Jonah set up is using his documents to cheat investors out of their savings. The client will not stop.',2,'Under the national rules he may reveal what is needed to prevent the loss, because his own services were used. California has no exception for financial harm. There he stops helping, withdraws and keeps the secret.',['Keep working and say nothing','He must tell the police in every state','The answer depends on the state']],
  ['Two buyers want Jonah to represent both in one purchase. They agree about everything, and both say yes on the telephone.',1,'The national rules need informed consent confirmed in writing, and a letter from Jonah could confirm the spoken yes. California needs the clients’ own agreement in writing after a written disclosure.',['The telephone call is enough','A writing is needed before he goes on','It is forbidden whatever they sign']],
  ['An expert witness asks for 10% of whatever the client wins.',0,'A witness’s pay may never depend on the result, because it would reward a favorable story. A reasonable fixed fee is allowed. The answers agree.',['Refuse and offer a fixed fee','Agree if the judge is told','Agree if the client signs']],
  ['The opposing lawyer sends an email by mistake. Its first line says, “Privileged: our weak points.”',1,'California requires him to stop reading as soon as the privilege is clear, and to notify the sender. The national rule asks for prompt notice and leaves the rest to other law. Notice is needed in both.',['Read it all, since it was their error','Stop reading and notify the sender','Delete it and tell nobody']],
  ['A colleague at another firm admits to Jonah, over lunch, that he took 12,000 dollars from a client’s trust account.',0,'Theft from a client raises a substantial question about honesty. The national rule and California’s rule of 2023 both require a report. Nothing here came from Jonah’s own client, so confidentiality does not prevent it.',['Report it','Urge him to repay and keep quiet','Report it only if the client complains']]
 ],[],'Choose what Jonah should do.')
})();
