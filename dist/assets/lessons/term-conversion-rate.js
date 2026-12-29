'use strict';
;(function(){
 termSliders([['Visitors',500,20000,500,5000],['Conversion rate (%)',.5,10,.5,3]],(n,r)=>{
  const b=n*r/100,W=q=>560*q/20000
  let g=svgTag(30,30,'visitors '+commas(n),'neg')+svgBox(30,42,W(n),40,'neg')+svgTag(30,122,'buyers '+commas(b)+', drawn ten times wider','red')+svgBox(30,134,W(b)*10,40,'red')
  termShow(186,'One bar for visitors and one for buyers',g)
  return commas(n)+' × '+round(r,1)+'% = '+commas(b)+' buyers. '+(b>150?commas(b-150)+' more than the 150 of the example.':b<150?commas(150-b)+' fewer than the 150 of the example.':'The same as in the example.')+' Doubling the visitors and doubling the rate have the same effect on sales.'
 })
})()
