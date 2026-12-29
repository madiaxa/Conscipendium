'use strict';
;(function(){
 const C=['8:05  a doctor’s office, 4 minutes','8:12  a clinic for hearts, 6 minutes','8:20  a daughter, 31 minutes','8:55  an employer, 2 minutes','9:01  a lawyer who writes wills, 12 minutes']
 const T=['One call to a doctor could mean anything.','The second call narrows it down.','A long talk with a relative follows at once.','Perhaps somebody calls in sick.','The story seems clear, and no word was overheard. It may also be wrong: the clinic might be a customer.']
 termSliders([['Calls uncovered',1,5,1,1]],n=>{let g='';C.forEach((c,i)=>{g+=svgBox(60,10+i*44,500,36,i<n?'soft':'line','muted',4)+(i<n?svgTag(78,34+i*44,c.replace('  ',' · ')):'')})
  termShow(234,'A list of calls, partly covered',g);return T[n-1]})
})()
