'use strict';
;(function(){
 const names=['Hydrogen','Helium','Lithium','Beryllium','Boron','Carbon','Nitrogen','Oxygen','Fluorine','Neon']
 termSliders([['Electrons',1,10,1,3]],n=>{
  // Orbitals: the lowest one, then the round one of the second shell, then three of equal energy.
  const at=[[150,190],[150,96],[330,70],[420,70],[510,70]],up=[0,0,0,0,0],down=[0,0,0,0,0],order=[[0,1],[0,0],[1,1],[1,0],[2,1],[3,1],[4,1],[2,0],[3,0],[4,0]]
  order.slice(0,n).forEach(([i,u])=>{(u?up:down)[i]=1})
  let g=svgTag(70,220,'1s','muted','middle')+svgTag(70,126,'2s','muted','middle')+svgTag(420,144,'2p','muted','middle')+svgTag(420,220,'higher means more energy','muted','middle')
  at.forEach(([x,y],i)=>{g+=svgBox(x-36,y-6,72,50,'soft','muted',4)+(up[i]?svgArrow(x-14,y+38,x-14,y,'red',4):'')+(down[i]?svgArrow(x+14,y,x+14,y+38,'neg',4):'')})
  termShow(250,'Five boxes for orbitals, each with room for one arrow up and one arrow down',g)
  const outer=n<3?n:n-2,full=n===2||n===10
  return names[n-1]+' has '+n+(n===1?' electron.':' electrons.')+(n<3?' ':' Two fill the lowest orbital, and '+(outer===1?'one sits':outer+' sit')+' in the second shell. ')+(full?'The shell is full, and the atom hardly reacts.':'The outer shell still has room for '+((n<3?2:8)-outer)+'.')
 })
})()
