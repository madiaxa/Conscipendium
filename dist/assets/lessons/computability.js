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

// The champions for two to five states. Each entry reads: symbol to write, direction, next state.
const tables={
 2:'1RB1LB 1LA1RH',
 3:'1RB1RH 1LB0RC 1LC1LA',
 4:'1RB1LB 1LA0LC 1RH1LD 1RD0RA',
 5:'1RB1LC 1RC1RB 1RD0LE 1LA1LD 1RH0LA'
}
const halt=7,half=20000,rows=107
function parse(text){
 // Three numbers for each instruction: the symbol, the move and the number of the next state.
 return Int8Array.from(text.split(' ').flatMap(state=>[state.slice(0,3),state.slice(3)]).flatMap(([write,direction,next])=>[
  Number(write),direction==='R'?1:-1,next==='H'?halt:next.charCodeAt(0)-65
 ]))
}
function runToEnd(text){
 const rules=parse(text),tape=new Uint8Array(2*half),pictures=[]
 let position=half,state=0,steps=0
 while(state!==halt){
  if(steps<=rows)pictures.push([position-half,tape.slice(half-20,half+21)])
  const rule=3*(2*state+tape[position])
  tape[position]=rules[rule]
  position+=rules[rule+1]
  state=rules[rule+2]
  steps++
 }
 if(steps<=rows)pictures.push([position-half,tape.slice(half-20,half+21)])
 return {steps,marks:tape.reduce((sum,cell)=>sum+cell,0),pictures}
}
bank('#champSet',['2 states','3 states','4 states','5 states'],choice=>{
 const {steps,marks,pictures}=runToEnd(tables[choice+2])
 const width=15,height=Math.min(18,320/pictures.length)
 let cells='',heads=''
 pictures.forEach(([head,tape],row)=>{
  tape.forEach((cell,i)=>{if(cell)cells+='M'+(i*width+2)+' '+row*height+'h'+(width-1)+'v'+height+'h-'+(width-1)+'Z'})
  heads+='M'+((head+20)*width+5)+' '+(row*height+height*.2)+'h'+(width-7)+'v'+height*.6+'h-'+(width-7)+'Z'
 })
 $('#champPlot').innerHTML='<rect width="620" height="330" fill="var(--soft)"/><path fill="var(--muted)" d="'+cells+'"/><path fill="var(--red)" d="'+heads+'"/>'
 $('#champRead').textContent='The champion with '+(choice+2)+' states stops after '+steps.toLocaleString('en-US')+' steps and leaves '+marks.toLocaleString('en-US')+' marks.'
})
})();
