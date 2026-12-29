'use strict';
;(function(){
 const L=[['1, 1/2, 1/4, …',n=>.5**n],['1, 1/2, 1/3, …',n=>1/(n+1)],['1, 1/√2, 1/√3, …',n=>1/Math.sqrt(n+1)],['1, 1, 1, …',()=>1]]
 termChoice(L.map(l=>l[0]),(i,n)=>{
  let s=0;const P=[];for(let k=0;k<100;k++){s+=L[i][1](k)**2;P.push([k+1,Math.sqrt(s)])}
  const top=i<2?2:i===2?3:10
  termPlot('Length of the list when the first entries are counted',[['',P,'red']],[0,100,0,top],'Entries counted','Length',[[n,P[n-1][1],'','ink']])
  return 'With '+n+(n===1?' entry':' entries')+' the length is '+round(P[n-1][1],3)+'. '+['The sum of squares is 4/3, so the length settles at 1.155. The list belongs to the space.','The sum of squares approaches π²/6, so the length settles at 1.283. The list belongs.','The squares are 1, 1/2, 1/3 and so on. Their sum grows forever, though very slowly. The list does not belong.','The length grows like the root of the number of entries. The list does not belong.'][i]
 },[['Entries counted',1,100,1,10]])
})()
