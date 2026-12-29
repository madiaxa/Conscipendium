'use strict';
;(function(){
 termSliders([['Bakers',0,8,1,2],['Wage (in loaves)',10,45,1,25],['Ovens',1,3,1,1]],(n,w,o)=>{
  const f=k=>{const full=[0,40,70,80,85,87,88,88,88];const a=k/o,i=Math.min(8,Math.floor(a)),r=a-i;return o*(full[i]+(i<8?(full[i+1]-full[i])*r:0))}
  let g=svgSeg(40,200,600,200,'muted'),best=0
  for(let k=1;k<=8;k++){const m=f(k)-f(k-1);if(f(k)-w*k>f(best)-w*best+1e-9)best=k;g+=svgBox(50+(k-1)*68,200-m*3.6,50,m*3.6,k<=n?'red':'line')+svgTag(75+(k-1)*68,226,k,'muted','middle')+svgTag(75+(k-1)*68,192-m*3.6,round(m,0),k<=n?'red':'muted','middle')}
  g+=svgSeg(40,200-w*3.6,600,200-w*3.6,'neg',3,'8 5')+svgTag(600,200-w*3.6-8,'wage','neg','end')
  termShow(238,'Loaves added by each further baker, with the wage as a dashed line',g)
  return n+' bakers make '+Math.round(f(n))+' loaves and cost '+w*n+', which leaves '+String(Math.round(f(n)-w*n)).replace('-','−')+'. The best number here is '+best+'. Each bar that rises above the wage line is worth hiring.'
 })
})()
