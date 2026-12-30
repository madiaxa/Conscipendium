'use strict';
;(function(){
sliders('#mcSet', [['Instructions executed',0,5,1,3],['Reverse pushes (1 = yes)',0,1,1,0]], (count,reverse)=>{
 const code=reverse?[4,11,'SUB',2,'MUL']:[11,4,'SUB',2,'MUL']
 const stack=[]
 let trace=''
 const display=op=>typeof op==='number'?'PUSH '+op:op
 for(const op of code.slice(0,count)){
  if(typeof op==='number')stack.push(op)
  else{
   const r=stack.pop(),l=stack.pop()
   stack.push(op==='SUB'?l-r:l*r)
  }
  trace+='<li>'+display(op)+' → ['+stack.join(', ')+']</li>'
 }
 $('#mcRead').textContent='Stack ['+stack.join(', ')+']. '+(count===5?'Finished.':'Next instruction at position '+count+' is '+display(code[count])+'.')
 $('#mcTrace').innerHTML=trace?'<ol>'+trace+'</ol>':'No instructions executed.'
})
sliders('#costSet',[['Number of receipts',1,127,1,31],['Preparation comparisons',0,500,5,100],['Lookups',1,50,1,4]],(n,c,q)=>{
 const height=Math.floor(Math.log2(n))+1,scan=n*q,index=c+height*q
 $('#costRead').textContent='Per lookup, up to '+n+' comparisons scanning or '+height+' searching the sorted array. Total with preparation included, '+scan+' versus '+index+'. '+(scan===index?'Tie.':(scan<index?'Scanning':'Binary search')+' saves '+Math.abs(scan-index)+'.')
})

// The machine that adds one to a binary number. Its table stands in the section on the Turing machine.
const rules={
 R:{'0':['0',1,'R'],'1':['1',1,'R'],'–':['–',-1,'C']},
 C:{'0':['1',-1,'stop'],'1':['0',-1,'C'],'–':['1',-1,'stop']}
}
function run(number,limit){
 const tape=new Map([...number.toString(2)].map((digit,i)=>[i,digit]))
 let head=0,state='R',moves=0
 while(state!=='stop'&&moves<limit){
  const [write,step,next]=rules[state][tape.get(head)||'–']
  tape.set(head,write)
  head+=step
  state=next
  moves++
 }
 return {tape,head,state,moves}
}
function digits(tape){
 return [...tape.keys()].sort((a,b)=>a-b).map(i=>tape.get(i)).join('').replace(/–/g,'')
}
sliders('#tmSet',[['Number to increase',0,31,1,11],['Moves carried out',0,12,1,5]],(number,limit)=>{
 const {tape,head,state,moves}=run(number,limit)
 let drawing=''
 for(let i=-2;i<=5;i++){
  const x=36+70*(i+2),here=i===head,color=here?'var(--red)':'var(--ink)'
  drawing+='<g transform="translate('+x+' 0)" fill="'+color+'" text-anchor="middle"><rect x="-32" y="48" width="64" height="64" fill="none" stroke="'+color+'" stroke-width="'+(here?5:1.5)+'"/><text y="91" font-size="32">'+(tape.get(i)||'–')+'</text>'+(here?'<path d="M-13 14H13L0 40Z"/>':'')+'</g>'
 }
 $('#tmPlot').innerHTML=drawing
 const total=run(number,Infinity).moves
 $('#tmRead').textContent=state==='stop'?'Stopped after '+moves+' moves. The tape reads '+digits(tape)+', which is '+parseInt(digits(tape),2)+'.':'After '+moves+' of '+total+' moves the machine is in state '+state+' and reads '+((tape.get(head)||'–')==='–'?'a blank':tape.get(head))+'. The tape holds '+digits(tape)+'.'
})
})();
