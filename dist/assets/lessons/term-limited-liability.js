'use strict';
;(function(){
 termChoice(['Limited liability','Without a limit'],(k,own,debt)=>{
  const paid=100,gap=Math.max(0,debt-own),left=Math.max(0,own-debt),o=paid-Math.min(paid,left)+(k?gap:0),c=k?0:gap,s=530/900
  let g='';[['the owners lose',o,'red'],['the lenders lose',c,'neg']].forEach(([t,v,q],i)=>{g+=svgTag(20,30+i*76,t+' '+v,q)+svgBox(20,42+i*76,Math.max(2,v*s),30,q)})
  termShow(158,'Losses of the owners and of the lenders',g)
  return 'The owners paid in 100. The company sells everything for '+own+' and owes '+debt+'. '+(gap?(k?'The missing '+gap+' must be paid from the owners’ private money.':'The missing '+gap+' is lost for the lenders. The owners lose their 100 and no more.'):'All debts are paid, and the owners share the '+left+' that is left.')
 },[['The company’s things are sold for',0,800,10,300],['The company owes',0,800,10,600]])
})()
