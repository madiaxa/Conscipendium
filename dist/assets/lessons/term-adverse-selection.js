'use strict';
;(function(){
 termSliders([['Extra each driver will pay for safety (%)',0,100,5,20]],extra=>{
  const cost=steps(100,1000,9);let stay=cost,price=0,rounds=0,trail=[]
  while(rounds<20){
   price=stay.reduce((a,b)=>a+b,0)/stay.length;trail.push(Math.round(price))
   const next=stay.filter(c=>c*(1+extra/100)>=price-1e-9)
   rounds++
   if(next.length===stay.length)break
   stay=next
  }
  let g=svgSeg(40,220,600,220,'muted')
  cost.forEach((c,i)=>{const on=stay.includes(c);g+=svgBox(48+i*56,220-c*.17,38,c*.17,on?'red':'line')+svgTag(67+i*56,244,on?'in':'out',on?'red':'muted','middle')})
  g+=svgSeg(40,220-price*.17,600,220-price*.17,'neg',3,'8 5')+svgTag(44,212-price*.17,'price '+Math.round(price),'neg')
  termShow(256,'Expected damage of ten drivers as bars, the ones who stay insured, and the final price',g)
  return stay.length+' of 10 drivers stay, at a price of '+commas(price)+' euros. The price went '+trail.join(', then ')+'. '+(stay.length===10?'Safety is worth so much to them that nobody leaves.':stay.length<3?'Only the most costly drivers are left, although everyone wanted some insurance.':'The careful ones left first.')
 })
})()
