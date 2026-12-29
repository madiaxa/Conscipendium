'use strict';
;(function(){
 termSliders([['Profit on each purchase ($)',1,20,.5,4],['Purchases a year',1,52,1,5],['Customers who leave each year (%)',5,100,5,25]],(p,n,c)=>{
  const y=100/c,v=p*n*y;let left=1,g=svgSeg(40,200,600,200,'muted')
  for(let i=0;i<10;i++){const h=left*160;g+=svgBox(46+i*56,200-h,44,h,'red')+svgTag(68+i*56,226,i+1,'muted','middle');left*=1-c/100}
  g+=svgTag(600,30,'share of customers left, by year','muted','end')
  termShow(238,'Shrinking bars for the customers who remain in each of ten years',g)
  return 'A customer stays about '+round(y,1)+' years and brings $'+round(p,2)+' × '+n+' × '+round(y,1)+' = $'+commas(v)+'. Money that arrives years from now is worth somewhat less, which this estimate leaves out.'
 })
})()
