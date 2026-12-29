'use strict';
;(function(){
 askSeries('fcLaw',[
  ['Ines orders 200 cups printed with the name of her café.',0,'Goods made to order are still goods.'],
  ['Ines hires a painter, who brings $90 of paint to a $2,400 job.',1,'The main purpose is the work. The paint comes with it.'],
  ['A café owner without any interest in farming sells her old van to a student.',0,'The van is movable, so Article 2 applies although neither side is a merchant.'],
  ['A farmer sells Ines the field behind her café.',1,'Land is not movable. Its sale follows the common law and the special rules for land.'],
  ['A firm sells Ines a $6,000 dishwasher and connects it for $150.',0,'The dishwasher is the main purpose, and the connection comes with it.'],
  ['A designer agrees to plan the café’s kitchen and lists which ovens to buy elsewhere.',1,'She sells advice and drawings. She does not sell the ovens.']
 ],['Article 2','Common law'],'Choose the governing law.')
 sliders('#fcMail',[['Revocation is posted on day',1,10,1,2],['Its days in the mail',0,5,1,2],['Acceptance is posted on day',1,10,1,3],['Its days in the mail',0,5,1,2],['The offer lapses at the end of day',3,12,1,9]],(rs,rd,as,ad,end)=>{
  const X=d=>40+d*36,rr=rs+rd,aa=as+ad
  const arrow=(y,a,b,c,name)=>'<text x="40" y="'+(y-14)+'" font-size="16" fill="var(--ink)">'+name+'</text><path d="M'+X(a)+' '+y+'H'+X(b)+'" stroke="var(--'+c+')" stroke-width="5"/><circle cx="'+X(a)+'" cy="'+y+'" r="7" fill="var(--paper)" stroke="var(--'+c+')" stroke-width="3"/><circle cx="'+X(b)+'" cy="'+y+'" r="7" fill="var(--'+c+')"/>'
  let g=''
  for(let d=1;d<=15;d++)g+='<text x="'+X(d)+'" y="160" text-anchor="middle" font-size="16" fill="var(--muted)">'+d+'</text>'
  g+='<path d="M'+(X(end)+18)+' 10V142" stroke="var(--muted)" stroke-width="2" stroke-dasharray="5 5"/>'
  g+=arrow(45,rs,rr,'neg','Revocation')+arrow(110,as,aa,'red','Acceptance')
  $('#fcLine').innerHTML=g
  $('#fcMailRead').textContent=as>end?'No contract. The offer lapsed at the end of day '+end+', before the acceptance was sent.':rr<as?'No contract. The revocation arrived on day '+rr+', before the acceptance was sent on day '+as+'.':rr===as?'Both happen on day '+as+'. The hour decides. If the acceptance was posted first, there is a contract.':'Contract formed on day '+as+', when the acceptance was posted. The revocation arrived on day '+rr+', too late.'+(aa>end?' The acceptance arrives after the offer would have lapsed, and that does not matter unless the offer required receipt.':'')
 })
 let both=true,term=0,cond=0
 const show=()=>{
  let t
  if(cond===2)t='The writings make no contract, because the seller insisted on its own terms and the buyer never agreed. If the mixers are shipped and accepted, the conduct makes one. Its terms are those that both forms share, and Article 2 supplies the rest. The seller’s added term is out.'
  else if(!both)t='There is a contract on the buyer’s terms. One side is not a merchant, so the added term is only a proposal, and silence does not accept it.'
  else if(cond===1)t='There is a contract on the buyer’s terms. The offer limited acceptance to its own terms, so the added term is out even if it is minor.'
  else t=['There is a contract, and the added term is part of it unless the buyer objects within a reasonable time. A small, usual term surprises nobody.','There is a contract without the added term. Losing every warranty would change the deal materially.','There is a contract. The seller’s date contradicts the buyer’s. Many courts drop both dates and use a reasonable time under Article 2. Others keep the date in the offer.'][term]
  $('#fcForms').textContent=t
 }
 bank('#fcWho',['Both are merchants','The buyer is a private person'],i=>{both=!i;show()})
 bank('#fcTerm',['A usual charge for late payment','No warranties of any kind','A different delivery date'],i=>{term=i;show()})
 bank('#fcCond',['Neither form sets a condition','The order says “only on these terms”','The reply says “only if you agree to our terms”'],i=>{cond=i;show()})
})();
