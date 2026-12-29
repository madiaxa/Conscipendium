'use strict';
;(function(){
sliders('#bbSet',[['Moves',0,6,1,2],['Return to A instead of halt (1 = yes)',0,1,1,0]],(steps,again)=>{
 const tape=new Set(),table={A:[[1,'B'],[-1,'B']],B:[[-1,'A'],[1,again?'A':'H']]}
 let x=0,state='A',svg=''
 for(let i=0;i<steps&&state!=='H';i++){
  const [dx,to]=table[state][+tape.has(x)]
  tape.add(x)
  x+=dx
  state=to
 }
 for(let i=-4;i<=4;i++){
  const px=280+59*i,color=i===x?'var(--red)':'var(--ink)'
  svg+='<g transform="translate('+px+' 0)" fill="'+color+'" text-anchor="middle"><rect x="-28" y="47" width="56" height="56" fill="none" stroke="'+color+'" stroke-width="'+(i===x?4:1)+'"/><text y="85" font-size="30">'+Number(tape.has(i))+'</text><text y="134" font-size="20">'+i+'</text>'+(i===x?'<path d="M-12 18H12L0 40Z"/>':'')+'</g>'
 }
 $('#bbPlot').innerHTML=svg
 $('#bbRead').textContent='State '+state+(state==='H'?' (halted)':'')+'. Head at '+x+'. Marks '+tape.size+'. Occupied positions '+([...tape].sort((a,b)=>a-b).join(', ')||'none')+'.'
})
})();
