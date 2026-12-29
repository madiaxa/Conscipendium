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
})();
