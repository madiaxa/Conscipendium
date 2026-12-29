'use strict';
;(function(){
 askSeries('ecPar',[
  ['Walt said before the signing that he would also deliver a grinder without charge.',1,'The writing is final and complete, so nobody may add an earlier promise to it.'],
  ['On 20 May both agreed by email to move the delivery to 8 June.',0,'The rule bars earlier and simultaneous agreements. This one came later and is a modification.'],
  ['Walt told Ines before the signing that the machine was new. He knew that it had been rebuilt.',0,'A lie that led to the signature may be proved, because it attacks the contract itself.'],
  ['In a phone call before the signing, Walt accepted $3,800.',1,'It contradicts a final term.'],
  ['In the trade, “machine” in such a contract always includes the water filter.',0,'A trade usage may explain even a final writing for goods.'],
  ['They agreed before signing that nothing would bind them unless the health office approved the café.',0,'This shows that the contract had not yet begun. Most courts admit it unless it contradicts the writing directly.']
 ],['Admit','Exclude'],'Choose whether the evidence may be used.')
 sliders('#ecCover',[['Contract price of one mixer ($)',500,1500,50,900],['Price of a substitute ($)',500,1500,50,1000],['Cost of finding substitutes ($)',0,2000,100,300],['Freight that the buyer saved ($)',0,2000,100,500]],(p,c,i,sv)=>{
  const d=40*(c-p)+i-sv,m=s=>'$'+Math.abs(s).toLocaleString('en-US'),bar=(y,v,col,name)=>'<rect x="150" y="'+y+'" width="'+(v*.26)+'" height="30" fill="var(--'+col+')"/><text x="140" y="'+(y+21)+'" text-anchor="end" font-size="16" fill="var(--ink)">'+name+'</text><text x="'+(158+v*.26)+'" y="'+(y+21)+'" font-size="16" fill="var(--ink)">$'+v+'</text>'
  $('#ecCoverBar').innerHTML=bar(18,p,'neg','Contract')+bar(66,c,'red','Substitute')
  $('#ecCoverRead').textContent='40 × ($'+c+' − $'+p+') + $'+i+' − $'+sv+' = '+(d<0?'−':'')+m(d)+'. '+(d>0?'The buyer recovers '+m(d)+'.':'The breach cost the buyer nothing, so she recovers no compensation. She does not owe the seller the gain.')
 })
 sliders('#ecHouse',[['Share of the work done properly (%)',40,100,5,95],['Cost to repair or finish ($ thousand)',0,120,5,60],['Loss in value of the house ($ thousand)',0,120,5,5]],(share,cost,loss)=>{
  const big=cost>5*loss,m=big?loss:cost,ok=share>=90,pay=Math.max(0,200-m)
  const row=(y,v,col,name)=>'<text x="172" y="'+(y+20)+'" text-anchor="end" font-size="16" fill="var(--ink)">'+name+'</text><rect x="182" y="'+y+'" width="'+(v*1.8)+'" height="28" fill="var(--'+col+')"/><text x="'+(190+v*1.8)+'" y="'+(y+20)+'" font-size="16" fill="var(--ink)">'+v+'</text>'
  $('#ecHouseBar').innerHTML=row(10,cost,'neg','Cost to repair')+row(56,loss,'muted','Loss in value')+(ok?row(102,pay,'red','Paid to builder'):'<text x="172" y="122" text-anchor="end" font-size="16" fill="var(--ink)">Paid to builder</text><text x="182" y="122" font-size="16" fill="var(--ink)">not under the contract</text>')
  $('#ecHouseRead').textContent=(cost===0&&loss===0?'There is no measurable loss. ':big?'The repair costs more than five times the loss in value, so the measure is the loss in value, $'+loss+',000. ':'The repair is not grossly out of proportion, so the measure is its cost, $'+cost+',000. ')+(ok?'The performance is substantial. The builder receives $200,000 − $'+m+',000 = $'+pay+',000.':'The breach is material. The owner need not pay the contract price, and she can claim damages. Many courts let the builder recover the value of the work that she keeps, less her loss.')
 })
})();
