'use strict';
;(function(){
 const places=[243,81,27,9,3,1],mark=t=>t>0?'+':t<0?'−':'0'
 const signed=n=>n<0?'−'+(-n):String(n)
 function trits(n){
  const out=[]
  for(let i=0;i<6;i++){const r=((n%3)+4)%3-1;out.unshift(r);n=(n-r)/3}
  return out
 }
 const slider=range($('#setunNumber'),'setunValue','Number',-364,364,1,5,show,signed)
 function show(n){
  const t=trits(n)
  let g=svgSeg(30,130,590,130,'ink',2)
  t.forEach((d,i)=>{
   const x=40+i*92,h=22+[78,64,50,38,28,20][i]*.9
   if(d)g+='<rect x="'+x+'" y="'+(d>0?130-h:130)+'" width="70" height="'+h.toFixed(1)+'" fill="var(--'+(d>0?'red':'neg')+')"/>'
   g+=svgTag(x+35,d<0?120:152,mark(d),'ink','middle')+svgTag(x+35,250,places[i],'muted','middle')
  })
  $('#setunDigits').innerHTML=g
  const parts=t.map((d,i)=>d?(d>0?'+ ':'− ')+places[i]:'').filter(Boolean).join(' ').replace(/^\+ /,'').replace(/^− /,'−')
  $('#setunRead').textContent='Digits '+t.map(mark).join(' ')+'. '+(n?'The sum is '+parts+' = '+signed(n)+'.':'Every digit is zero, so the number is 0.')+' Cut the last digit and the result is '+signed(n-t[5])+', the multiple of 3 closest to '+signed(n)+'.'
 }
 show(5)
 $('#setunFlip').onclick=()=>{slider.value=-slider.value;slider.oninput()}

 let rule=0,power=6
 function count(){
  const bits=Math.ceil(power*Math.log2(10)),threes=Math.ceil(power*Math.log(10)/Math.log(3))
  const cost=rule?[1,2]:[2,3],a=bits*cost[0],b=threes*cost[1]
  $('#setunParts').innerHTML='<table><thead><tr><th>Base</th><th>Digits needed</th><th>Parts for each digit</th><th>Parts in all</th></tr></thead><tbody><tr><td>Two</td><td>'+bits+'</td><td>'+cost[0]+'</td><td>'+a+'</td></tr><tr><td>Three</td><td>'+threes+'</td><td>'+cost[1]+'</td><td>'+b+'</td></tr></tbody></table>'
  $('#setunPartsRead').textContent='To tell '+commas(10**power)+' numbers apart, '+(a===b?'both bases need '+a+' parts.':'base '+(a<b?'two needs '+a+' parts and base three '+b:'three needs '+b+' parts and base two '+a)+'. The difference is '+round(100*Math.abs(a-b)/Math.max(a,b),0)+'% of the larger count.')
 }
 bank('#setunRule',['One part for each state','Rings of the Setun'],i=>{rule=i;count()})
 sliders('#setunRange',[['Zeros after the 1 in the size of the range',1,12,1,6]],v=>{power=v;count()})

 const code={0:['2',m=>m.push(2)],1:['CALL 10',10],2:['3',m=>m.push(3)],3:['CALL 20',20],4:['+',m=>m.push(m.pop()+m.pop())],5:['STOP'],10:['CALL 20',20],11:['CALL 20',20],12:['RETURN',-1],20:['COPY',m=>m.push(m[m.length-1])],21:['×',m=>m.push(m.pop()*m.pop())],22:['RETURN',-1]}
 let at,data,back,most
 function piles(){
  $('#setunCode').textContent=Object.keys(code).map(k=>(+k===at?'▶ ':'  ')+k.padStart(2)+'  '+code[k][0]+(k==='0'?'   main program':k==='10'?'   fourth power':k==='20'?'   square':'')).join('\n')
  $('#setunPiles').textContent='Operands, top first\n'+(data.slice().reverse().map(v=>'  '+v).join('\n')||'  empty')+'\n\nReturn addresses, top first\n'+(back.slice().reverse().map(v=>'  '+v).join('\n')||'  empty')
 }
 function reset(){at=0;data=[];back=[];most=0;piles();$('#setunStep').disabled=false;$('#setunStackRead').textContent='The program starts at address 0. Both stacks are empty.'}
 $('#setunAgain').onclick=reset
 $('#setunStep').onclick=()=>{
  const [name,act]=code[at];let say
  if(typeof act==='function'){act(data);say=name==='COPY'?'Copy the top number.':name==='+'||name==='×'?'Take two numbers and put back '+data[data.length-1]+'.':'Put '+name+' on the pile.';at++}
  else if(act>0){back.push(at+1);most=Math.max(most,back.length);say='Remember address '+(at+1)+' and jump to '+act+'.';at=act}
  else {at=back.pop();say='Take address '+at+' from the second pile and continue there.'}
  if(at===5){say+=' The program stops with '+data[0]+' = 16 + 9. At most '+most+' return addresses waited at once.';$('#setunStep').disabled=true}
  piles();$('#setunStackRead').textContent=say
 }
 reset()
})();
