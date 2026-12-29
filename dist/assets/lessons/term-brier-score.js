'use strict';
;(function(){
 termSliders([['Chance you announce (%)',0,100,1,90],['Days on which it really rains (%)',0,100,5,70]],(f,p)=>{
  const S=q=>p/100*(1-q)**2+(1-p/100)*q*q,s=S(f/100)
  termPlot('Average Brier score for every announcement, with a mark at yours',[['score',steps(0,100,100).map(q=>[q,S(q/100)]),'red']],[0,100,0,1],'Announced chance (%)','Average score',[[f,s,'you','ink']])
  return 'Your average score is '+round(s,3)+'. The best possible one here is '+round(S(p/100),3)+', for announcing '+p+'%. '+(Math.abs(f-p)<3?'You are at the lowest point of the curve.':f>p?'You promise too much rain.':'You promise too little rain.')
 })
})()
