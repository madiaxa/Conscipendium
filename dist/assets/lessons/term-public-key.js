'use strict';
;(function(){
 const pw=(b,e,n)=>{let r=1;b%=n;while(e){if(e&1)r=r*b%n;b=b*b%n;e>>=1}return r}
 const K=[[33,3,7],[55,3,27],[143,7,103]]
 termChoice(['n = 33','n = 55','n = 143'],(k,m)=>{
  const [n,e,d]=K[k],c=pw(m,e,n),o=pw(c,d,n);let g='';[['message',m,'ink'],['locked',c,'red'],['unlocked',o,'neg']].forEach(([t,v,q],i)=>{g+=svgBox(20+i*220,40,140,64,'soft',q,6)+svgTag(90+i*220,80,v,q,'middle')+svgTag(90+i*220,28,t,'muted','middle')})
  g+=svgArrow(166,72,234,72,'red',4)+svgArrow(386,72,454,72,'neg',4)+svgTag(200,134,'public '+e,'red','middle')+svgTag(420,134,'private '+d,'neg','middle')
  termShow(146,'A message locked with the public key and unlocked with the private key',g)
  const w=pw(c,e,n);return m+' multiplied by itself '+e+' times leaves '+c+' modulo '+n+'. The private key brings back '+o+'. Using the public key a second time gives '+w+(w===m?', which happens to be the message. Some messages are unlucky with keys this small.':' and not the message.')
 },[['Message',2,32,1,7]])
})()
