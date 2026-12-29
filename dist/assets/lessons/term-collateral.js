'use strict';
;(function(){
 termSliders([['Loan (euros)',2000,20000,500,8000],['Already repaid (%)',0,100,5,0],['What the oven brings in a sale (euros)',0,20000,500,5000]],(L,r,v)=>{
  const owe=L*(1-r/100),got=Math.min(owe,v),k=560/20000
  let g=svgTag(30,34,'still owed: '+commas(owe),'ink')+svgBox(30,46,owe*k,40,'ink')+svgTag(30,122,'covered by the sale: '+commas(got),'neg')+svgBox(30,134,got*k,40,'neg')+svgBox(30+got*k,134,(owe-got)*k,40,'red')+svgTag(30,206,'loss: '+commas(owe-got),'red')
  termShow(218,'A bar for the unpaid debt and a second bar divided into the part covered and the loss',g)
  return 'The baker owes '+commas(owe)+' euros and the sale brings '+commas(v)+'. '+(owe-got>0?'The lender loses '+commas(owe-got)+', or '+Math.round(100*(owe-got)/owe)+'% of the debt, unless the baker can pay it.':v>owe?'The debt is covered, and the remaining '+commas(v-owe)+' usually belongs to the baker, less the cost of the sale.':'The debt is exactly covered.')
 })
})()
