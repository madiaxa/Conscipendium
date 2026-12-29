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
})();
