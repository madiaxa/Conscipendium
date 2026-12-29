'use strict';
;(function(){
 const T=['before anything','after the subtraction','after the addition','after the commit']
 termChoice(['With a transaction','Without one'],(k,m)=>{
  const s=m-1,done=k?[s>=1,s>=2]:[s>=3,s>=3],A=done[0]?50:100,B=done[1]?70:20;let g=''
  ;['begin','−50 on A','+50 on B','commit'].forEach((t,i)=>{const on=i<=s;g+=svgBox(10+i*152,20,144,46,on?'tint':'soft',on?'red':'muted',6)+svgTag(82+i*152,49,k&&(i===0||i===3)?'(none)':t,on?'red':'muted','middle')})
  g+=svgTag(20,110,'after the restart','muted')
  ;[['A',A],['B',B]].forEach(([n,v],i)=>{g+=svgTag(20,150+i*50,n,'ink')+svgBox(50,130+i*50,v*4,30,i?'neg':'ink')+svgTag(60+v*4,151+i*50,'$'+v,'ink')})
  termShow(214,'Four steps of a transfer and the balances of two accounts after a failure',g)
  return 'The power fails '+T[s]+'. The accounts hold $'+A+' and $'+B+', together $'+(A+B)+'. '+(A+B===120?(A===50?'The transfer is complete.':'The transfer never happened, and nothing is lost.'):'Fifty dollars have vanished, because the first change was kept and the second was never made.')
 },[['Moment of the failure (step 1 to 4)',1,4,1,2]])
})()
