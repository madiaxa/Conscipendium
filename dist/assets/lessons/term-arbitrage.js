'use strict';
;(function(){
 termSliders([['Rounds of trades',0,12,1,0],['Cost of a round trip per ounce',0,1,.05,.4]],(n,fee)=>{
  let a=30,b=31,done=0
  while(done<n&&b-a-fee>1e-6&&b-a>1e-6){a+=.05;b-=.05;done++}
  const Y=p=>200-(p-29.8)*120
  let g=''
  ;[['cheap market',a,170,'neg'],['dear market',b,430,'red']].forEach(([t,p,x,c])=>{g+=svgSeg(x,40,x,210,'line',2)+svgDot(x,Y(p),10,c)+svgTag(x,Y(p)-16,round(p,2),c,'middle')+svgTag(x,240,t,'ink','middle')})
  g+=svgSeg(230,Y(a),370,Y(a),'neg',2,'6 5')+svgSeg(230,Y(b),370,Y(b),'red',2,'6 5')+svgTag(300,(Y(a)+Y(b))/2+6,'gap '+round(b-a,2),'ink','middle')
  termShow(250,'The price of silver in two markets as two marks on a scale, and the gap between them',g)
  const gain=b-a-fee
  return 'After '+done+' rounds the gap is '+round(b-a,2)+'. '+(gain>1e-6?'A trader still gains '+round(gain,2)+' an ounce after costs, so trading goes on.':'The gap no longer pays for the trip, so trading stops. The prices need not become exactly equal.')
 })
})()
