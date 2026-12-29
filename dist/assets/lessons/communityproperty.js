'use strict';
;(function(){
 const big=(x,y,s,c,a)=>svgTag(x,y,s,c,a).replace('font-size="16"','font-size="24"')
 let money=1,when=1,name=0
 function read(){
  const el=$('#communitypropertyRead'),community=money===1
  if(money<3&&money>when){el.textContent='This cannot happen. The money was earned after the purchase. Move the purchase to a later time.';return}
  let s
  if(community){
   s='Community property. The money came from work during the marriage'+(when===2?', and it keeps that character after separation.':'.')
   if(name===1)s+=' The joint title agrees with that result.'
   if(name===0)s+=' One name on the title does not change it.'
   if(name===2)s+=' The other spouse’s name alone does not change it either. That would take a signed express declaration.'
   s+=' At divorce each spouse receives half. At death half belongs to the survivor.'
  }else{
   const why=['The money was earned before the marriage.','','The money was earned after the date of separation.','The money came from an inheritance.'][money]
   if(name===1&&when===1)s=why+' It is separate money, but the title is joint. At divorce the thing is presumed to be community property. The payer gets the traced contribution back without growth, and the rest is divided equally.'
   else if(name===1&&when===0)s=why+' The two are ordinary co-owners, because they were not married yet. Their shares follow the deed, and the community has no part in it.'
   else if(name===1)s=why+' It is separate money in a joint title. The parties are separated but still married, so expect a dispute about whether the presumption for joint titles applies. A written agreement would avoid it.'
   else if(name===2)s=why+' The payer can trace it. The other spouse’s name alone does not make it a gift. During marriage a gift of this size needs a signed express declaration.'+(when===0?' Before the wedding ordinary gift rules apply.':'')
   else s=why+' It is the buyer’s separate property. At divorce it is confirmed to the buyer, and at death the buyer’s will can give all of it away.'
  }
  el.textContent=s
 }
 bank('#communitypropertyMoney',['Pay from before the wedding','Pay from during the marriage','Pay from after separation','An inheritance'],i=>{money=i;read()})
 bank('#communitypropertyWhen',['Before the wedding','During the marriage','After separation'],i=>{when=i;read()})
 bank('#communitypropertyName',['The buyer alone','Both spouses jointly','The other spouse alone'],i=>{name=i;read()})
 document.querySelector('#communitypropertyMoney button:nth-child(2)').click()
 document.querySelector('#communitypropertyWhen button:nth-child(2)').click()
 const usd=n=>'$'+commas(Math.round(n))
 sliders('#communitypropertyShop',[['Value at the wedding ($)',0,500000,10000,100000],['Value at the end ($)',0,1000000,10000,300000],['Years of work',1,30,1,10],['Yearly value of the work ($)',0,150000,5000,60000],['Yearly payments to the household ($)',0,150000,5000,50000]],(a,b,y,pay,home)=>{
  const grow=Math.max(0,b-a),fair=a*.07*y
  const per=Math.max(0,grow-fair),van=Math.min(grow,Math.max(0,(pay-home)*y))
  const X=v=>b?v/b*596:0
  const bar=(yy,c)=>'<rect x="12" y="'+yy+'" width="'+X(b-c)+'" height="42" fill="var(--neg)"/><rect x="'+(12+X(b-c))+'" y="'+yy+'" width="'+X(c)+'" height="42" fill="var(--red)"/>'
  $('#communitypropertyBars').innerHTML=big(12,26,'Pereira')+bar(36,per)+big(12,112,'Van Camp')+bar(122,van)+big(12,198,'Separate','neg')+big(608,198,'Community','red','end')
  $('#communitypropertySplit').textContent='Pereira: separate '+usd(b-per)+', community '+usd(per)+'. Van Camp: separate '+usd(b-van)+', community '+usd(van)+'.'+(grow===0?' The business did not grow, so neither method finds a community share in it.':per===van?' Here the two methods agree.':' The choice of method moves '+usd(Math.abs(per-van)/2)+' from one spouse to the other.')
 })
})();
