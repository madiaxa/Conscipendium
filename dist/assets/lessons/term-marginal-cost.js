'use strict';
;(function(){
 termSliders([['Loaves baked (hundreds)',.5,10,.1,3],['Price of a loaf',1,6,.1,3]],(q,p)=>{
  const C=x=>4+1.6*x-.25*x*x+.03*x**3,mc=x=>1.6-.5*x+.09*x*x,ac=x=>C(x)/x,X=steps(.8,10,120)
  termPlot('Marginal cost, average cost and price',[['marginal',X.map(x=>[x,mc(x)]),'red'],['average',X.map(x=>[x,ac(x)]),'neg'],['price',[[0,p],[10,p]],'ink']],[0,10,0,7],'Loaves (hundreds)','Money for each loaf',[[q,mc(q),'','red']])
  const best=(.5+Math.sqrt(.25-.36*(1.6-p)))/.18,pr=(p*q-C(q))*100
  return 'One more loaf costs '+round(mc(q),2)+', the average is '+round(ac(q),2)+', and the profit is '+commas(pr).replace('-','−')+'. '+(p>1.6-.25/.36&&Math.abs(q-Math.min(10,best))<.16?'This is the best amount for the price.':mc(q)<p?'The next loaf brings in more than it costs, so bake more.':'The last loaves cost more than they brought in, so bake fewer.')
 })
})()
