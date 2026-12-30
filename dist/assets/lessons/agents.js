'use strict';
;(function(){
function evaluateReport(rain,dry){
 const total=rain+dry,outdoor=100*dry-60*rain,hall=40*total
 const choice=Math.abs(outdoor-hall)<1e-8?'tie':outdoor>hall?'outdoors':'hall'
 return {best:Math.max(outdoor,hall),message:total?round(100*rain/total,2)+'% rain. Best choice, '+choice+'.':'impossible. No conditional probability.'}
}
sliders('#agSet',[['Rain chance (%)',0,100,1,30],['Warning if rainy (%)',0,100,1,80],['Warning if dry (%)',0,100,1,20]],(prior,trueRate,falseRate)=>{
 const p=prior/100,a=trueRate/100,b=falseRate/100
 const warn=evaluateReport(p*a,(1-p)*b),quiet=evaluateReport(p*(1-a),(1-p)*(1-b))
 const base=evaluateReport(p,1-p).best,score=warn.best+quiet.best
 $('#agRead').textContent='Without the report '+round(base,2)+'. With it '+round(score,2)+'. Maximum fee '+round(Math.max(0,score-base),2)+' points.'
 $('#agCases').textContent='After a warning, '+warn.message+' After silence, '+quiet.message
 const row=(name,rain,dry)=>'<tr><th scope="row">'+name+'</th><td>'+round(100*rain,2)+'</td><td>'+round(100*dry,2)+'</td><td>'+round(100*(rain+dry),2)+'</td></tr>'
 $('#agCounts').innerHTML='<table><caption>Expected days per hundred</caption><thead><tr><th scope="col">Report</th><th scope="col">Rain</th><th scope="col">Dry</th><th scope="col">Total</th></tr></thead><tbody>'+
  row('Warning',p*a,(1-p)*b)+row('Silence',p*(1-a),(1-p)*(1-b))+'</tbody></table>'
})

// Spence's example: output 1 and 2, cost of education y and y/2.
sliders('#eduSet',[['Education demanded for the higher wage',0,3,.05,1.5],['Workers in the less productive group (%)',10,90,10,50]],(demand,percent)=>{
 const average=2-percent/100
 const groups=[['Produces 1',demand],['Produces 2',demand/2]].map(([name,cost])=>{
  const studying=2-cost,studies=studying>1+1e-9
  return {name,studying,studies,earns:studies?studying:1}
 })
 $('#eduTable').innerHTML='<table><thead><tr><th scope="col">Group</th><th scope="col">If studying</th><th scope="col">If not</th><th scope="col">Choice</th><th scope="col">Without any signal</th></tr></thead><tbody>'+
  groups.map(group=>'<tr><th scope="row">'+group.name+'</th><td>'+round(group.studying,2)+'</td><td>1.00</td><td>'+(group.studies?'Studies':'Does not study')+'</td><td>'+round(average,2)+'</td></tr>').join('')+'</tbody></table>'
 const [low,high]=groups
 const verdict=low.studies?'Both groups study, so education tells the employer nothing and a wage of 2 for all cannot last.':
  high.studies?'Only the more productive group studies. The signal is believed, and rightly.':
  'Nobody studies, so the signal is never used.'
 const compare=high.studies&&!low.studies?(high.earns>average+1e-9?' The more productive group gains from the signal and the other loses.':high.earns<average-1e-9?' Both groups would be better off without it.':' The more productive group neither gains nor loses, and the other loses.'):''
 $('#eduRead').textContent=verdict+compare
})
})();
