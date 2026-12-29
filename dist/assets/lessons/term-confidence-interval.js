'use strict';
;(function(){
 let seed=7,n=400
 const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648}
 const draw=()=>{
  let g=svgSeg(310,8,310,300,'red',2,'6 5')+svgTag(318,318,'true value 60%','red'),miss=0
  for(let i=0;i<40;i++){let y=0;for(let k=0;k<n;k++)y+=rnd()<.6;const p=y/n,e=1.96*Math.sqrt(p*(1-p)/n),bad=Math.abs(p-.6)>e,X=q=>310+(q-.6)*1100;miss+=bad;g+=svgSeg(Math.max(5,X(p-e)),14+i*7,Math.min(615,X(p+e)),14+i*7,bad?'red':'neg',bad?5:2.5)}
  termShow(328,'Forty confidence intervals as horizontal lines, with a vertical line at the true value',g)
  termSay(miss+' of 40 intervals miss the true value and are drawn thick. On average 2 of 40 do, for any size of sample. Each interval reaches about '+round(196*Math.sqrt(.24/n),1)+' points to each side.')
 }
 sliders('#termControls',[['People in each poll',50,1600,50,400]],v=>{n=v;draw()})
 termButtons([['Draw 40 new polls',draw]])
})()
