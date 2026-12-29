'use strict';
;(function(){
 termSliders([['A and V',-40,10,1,0],['T and o',-40,10,1,0],['H and I',-40,10,1,0]],(a,b,c)=>{
  const L=[['A',66,24],['V',66,a],null,['T',60,190],['o',52,b],null,['H',70,370],['I',30,c]]
  const f=(x,t,k)=>'<text x="'+x+'" y="110" style="font-size:96px;font-family:Georgia,serif" fill="var(--'+k+')">'+t+'</text>'
  const g=f(40,'A','ink')+f(118+a,'V','red')+f(250,'T','ink')+f(322+b,'o','red')+f(436,'H','ink')+f(526+c,'I','red')
  termShow(150,'Three pairs of large letters with adjustable distance',g)
  const good=a<=-10&&a>=-26&&b<=-6&&b>=-26&&Math.abs(c)<=4
  return 'Shifts: '+[a,b,c].map(v=>String(v).replace('-','−')).join(', ')+'. '+(good?'The slanted and overhanging pairs are closer, and the upright pair is almost untouched. This is how a font does it.':a<-30||b<-30?'The letters begin to collide.':Math.abs(c)>4?'The upright pair needs no correction. Use it as the measure for the others.':'Compare the white areas between the letters, not the distances.')
 })
})()
