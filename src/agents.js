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
 $('#agCases').textContent='Warning — '+warn.message+' Silence — '+quiet.message
})
})();
