'use strict';
;(function(){
 termSliders([['Chance of heads (%)',0,100,1,90]],q=>{
  const h=p=>p<=0||p>=1?0:-p*Math.log2(p)-(1-p)*Math.log2(1-p),p=q/100
  termPlot('Entropy of a coin against its chance of heads',[['',steps(0,100,200).map(x=>[x,h(x/100)]),'red']],[0,100,0,1],'Chance of heads (%)','Entropy (bits)',[[q,h(p),'','ink']])
  return 'The entropy is '+round(h(p),3)+' bits. A thousand tosses could be written down in about '+commas(1000*h(p))+' bits. '+(h(p)===0?'The outcome is certain, so there is nothing to tell.':q===50?'A fair coin is the hardest to guess.':'The more lopsided the coin, the less there is to tell.')
 })
})()
