'use strict';
;(function(){
function nextRow(row,rule,ring){
 const n=row.length
 return row.map((c,i)=>{
  const l=i?row[i-1]:ring?row[n-1]:0,r=i<n-1?row[i+1]:ring?row[0]:0
  return (rule>>(4*l+2*c+r))&1
 })
}
sliders('#caSet',[['Rule',0,255,1,90],['Ticks',0,32,1,8],['Seed position',-15,15,1,0],['Ring (1 = yes)',0,1,1,0]],(rule,t,seed,ring)=>{
 let row=Array.from({length:31},(_,i)=>+(i===seed+15)),path=''
 const h=Math.min(20,320/(t+1))
 for(let j=0;j<=t;j++){
  row.forEach((c,i)=>{if(c)path+='M'+(20*i+1)+' '+(j*h+1)+'h18v'+(h-1)+'h-18Z'})
  if(j<t)row=nextRow(row,rule,ring)
 }
 const end=h*(t+1)+4
 $('#caPlot').setAttribute('viewBox','0 0 620 '+(end+5))
 $('#caPlot').innerHTML='<rect width="620" height="'+(end-4)+'" fill="var(--soft)"/>'+(path?'<path fill="var(--ink)" d="'+path+'"/>':'')+'<path stroke="var(--red)" stroke-width="3" d="M0 '+end+'h620"/>'
 const positions=row.flatMap((x,i)=>x?[i-15]:[])
 $('#caRead').textContent=(ring?'Ring':'White exterior')+'. At tick '+t+', '+positions.length+' marked. Positions '+(positions.join(', ')||'none')+'.'
 $('#caRule').textContent=Array.from({length:8},(_,i)=>(7-i).toString(2).padStart(3,'0')+' → '+((rule>>(7-i))&1)).join('  ·  ')
})
})();
