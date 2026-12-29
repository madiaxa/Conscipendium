'use strict';
;(function(){
 termSliders([['Bytes in the message',1000,20000,500,15000],['Payload of a packet (bytes)',200,1460,20,1460],['Every how many-th packet is lost? (0 = none)',0,10,1,5]],(b,p,l)=>{
  const n=Math.ceil(b/p),m=Math.min(n,100),w=Math.min(46,580/Math.min(20,m));let g='',x=0;for(let i=0;i<m;i++){const bad=l&&(i+1)%l===0;g+=svgBox(20+(i%20)*w,16+Math.floor(i/20)*34,w-4,24,bad?'paper':'neg',bad?'red':'neg')}
  let sent=n;if(l){let left=n,c=0;sent=0;while(left){c++;sent++;if(c%l)left--;if(l===1)break}}
  termShow(24+Math.ceil(m/20)*34,'The packets of the message, with lost ones empty',g)
  if(l===1)return 'Every packet is lost. Nothing ever arrives, however often it is sent again.'
  return commas(b)+' bytes make '+n+(n===1?' packet':' packets')+'. '+(l?'Lost ones are sent again until all have arrived, '+sent+' in total.':'All arrive at the first try.')+' The labels of 40 bytes add '+round(4000/(40+p),1)+'% to the traffic.'
 })
})()
