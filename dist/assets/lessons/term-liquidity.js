'use strict';
;(function(){
 termChoice(['Many buyers','Few buyers'],(k,n)=>{
  const q=k?20:200,offers=steps(0,9,9).map(i=>100-i*(k?4:.5));let left=n,sum=0,g=''
  offers.forEach((p,i)=>{const s=Math.min(q,left);left-=s;sum+=s*p;g+=svgBox(24+i*58,190-p*1.6,46,p*1.6,'soft','muted')+svgBox(24+i*58,190-p*1.6,46*s/q,p*1.6,'red')})
  g+=svgTag(24,218,'offers, from the best to the worst; red: used','muted')
  termShow(230,'Ten offers as bars, filled as far as they are used',g)
  const sold=n-left;return 'You sell '+sold+' of '+n+' pieces at an average of '+round(sum/sold,2)+(k?'':'')+'. The best offer was 100. '+(left?'For the other '+left+' there is no buyer at all.':sum/sold>99?'Haste costs almost nothing in this market.':'Haste costs '+round(100-sum/sold,1)+'% here.')
 },[['Pieces to sell',5,300,5,60]])
})()
