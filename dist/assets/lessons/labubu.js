'use strict';
;(function(){
 // Chance of at least one secret figure in n independent boxes with odds of 1 in N.
 const found=(odds,n)=>1-Math.pow(1-1/odds,n),even=odds=>Math.ceil(Math.log(.5)/Math.log(1-1/odds)-1e-9)
 sliders('#lbBoxVars',[['Odds of the secret figure, 1 in',12,200,1,72],['Boxes that you open',1,300,1,36]],(odds,n)=>{
  const pts=[],end=Math.max(100,Math.ceil(n/50)*50);for(let i=0;i<=80;i++)pts.push([end*i/80,100*found(odds,end*i/80)])
  plotChart('#lbBox',[['',pts,'neg']],[0,end,0,100],'Boxes opened','Chance of at least one (%)',[[n,100*found(odds,n),'','red'],[even(odds),100*found(odds,even(odds)),'','ink']])
  $('#lbBoxRead').textContent=n+(n===1?' box gives':' boxes give')+' a chance of '+round(100*found(odds,n),0)+'% and cost '+commas(99*n)+' yuan. An even chance takes '+even(odds)+' boxes, shown by the dark dot. The average buyer who never gives up opens '+odds+'.'
 })

 // Share of interested people who would pay more than P yuan: exp(-P/100).
 const resale=(want,made)=>100*Math.log(want/made)
 sliders('#lbPriceVars',[['Interested people (millions)',10,600,10,450],['Toys made each month (millions)',1,60,1,3]],(want,made)=>{
  const P=Math.max(0,resale(want,made)),pts=[];for(let q=1;q<=60;q+=.5)pts.push([q,Math.max(0,resale(want,q))])
  plotChart('#lbPrice',[['Resale',pts,'neg'],['Shop',[[0,99],[60,99]],'red']],[0,60,0,700],'Toys made each month (millions)','Price (yuan)',[[made,P,'','ink']])
  $('#lbPriceRead').textContent=made>=want?'Everybody who is interested can have one.':P>=99?'The last toy goes to someone who pays about '+commas(P)+' yuan. That is '+round(P/99,1)+' times the shop price, so reselling pays.':'The last buyer would pay only about '+commas(P)+' yuan, less than the shop price of 99. Toys stay on the shelf and resellers lose money.'
 })

 const halves=[['1st 2024',.63],['2nd 2024',2.41],['1st 2025',4.81],['2nd 2025',9.35],['1st 2026',4.45]]
 bank('#lbComparePick',['A year before','The previous half-year','Two years before'],i=>{
  const other=[2,3,0][i],X=k=>110+k*110,Y=v=>270-21*v
  let g=svgTag(12,20,'Income of The Monsters (billion yuan)','muted')
  for(const v of [0,4,8])g+=svgSeg(50,Y(v),605,Y(v),'line',1)+svgTag(42,Y(v)+5,v,'muted','end')
  halves.forEach(([name,v],k)=>{const used=k===4||k===other;g+='<rect x="'+(X(k)-34)+'" y="'+Y(v).toFixed(1)+'" width="68" height="'+(21*v).toFixed(1)+'" fill="var(--'+(k===4?'red':used?'neg':'paper')+')" stroke="var(--'+(k===4?'red':used?'neg':'muted')+')" stroke-width="2"/>'+svgTag(X(k),Y(v)-8,round(v,2),used?'ink':'muted','middle')+svgTag(X(k),298,name,used?'ink':'muted','middle')})
  $('#lbCompare').innerHTML=g+svgTag(605,324,'Half of the year','muted','end')
  const change=(halves[4][1]/halves[other][1]-1)*100
  $('#lbCompareRead').textContent='The first half of 2026 is compared with '+['the first half of 2025','the second half of 2025','the first half of 2024'][i]+'. Income '+(change<0?'fell by '+round(-change,1)+'%.':'is '+round(halves[4][1]/halves[other][1],1)+' times as high.')+' '+['Both periods cover the same months, so the season is the same.','This shows the turn, and part of it may be the usual difference between a year’s halves.','This leaves out both the rise and the fall in between.'][i]
 })
})();
