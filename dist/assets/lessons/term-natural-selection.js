'use strict';
;(function(){
 termSliders([['Advantage of brown in survival (%)',-10,50,1,5],['Brown at first (%)',1,99,1,1]],(s,p)=>{
  s/=100;p/=100;const P=[[0,100*p]];let q=p,t=0;for(let i=1;i<=200;i++){q=q*(1+s)/(q*(1+s)+1-q);P.push([i,100*q]);if(!t&&q>=.5)t=i}
  termPlot('Share of brown beetles over the generations',[['',P,'red']],[0,200,0,100],'Generations','Brown (%)')
  return s===0?'Without a difference in success, selection does nothing. In a real population chance would still move the share up and down.':s<0?'Brown is now the disadvantage, and it disappears slowly.':p>=.5?'Brown is already the majority and goes on spreading.':t?'Brown becomes the majority after '+t+' generations. The rise is slow at first, then steep, then slow again.':'After 200 generations brown is still in the minority, at '+round(100*q,1)+'%.'
 })
})()
