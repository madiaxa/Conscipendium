'use strict';
;(function(){
 const put=(k,t)=>$('#ra'+k).textContent=t
 const on=(k,fn)=>$('#ra'+k).onclick=fn
 function button(host,title,act){
  const b=document.createElement('button');b.type='button';b.textContent=title;b.onclick=act;$(host).append(b)
 }
 const programs=[
  ['let a = Log("A");\nlet b = Log("B");','BA'],
  ['let p = (Log("A"), Log("B"));','AB'],
  ['let a = Log("A");\n{ let b = Log("B"); }\nlet c = Log("C");','BCA'],
  ['let a = Log("A");\nlet b = Log("B");\ndrop(a);\nlet c = Log("C");','ACB']]
 let current=0
 function drop(){
  let seq=''
  const [example,order]=programs[current]
  put('DropAsk','Each Log prints its letter on drop. The scope ends after the last line.')
  put('DropCode',example);put('DropPick','');put('DropRead','Choose the first letter.')
  for(const key of [...order].sort())button('#raDropPick',key,()=>{
   if(seq===order)return
   if(order[seq.length]!==key){put('DropRead','So far · '+(seq||'none')+'. Check the nearest scope and any explicit drop.');return}
   seq+=key;put('DropRead',seq.split('').join(' → ')+(seq===order?' · Complete.':' · Which is next?'))
  })
 }
 on('DropReset',drop);on('DropNext',()=>{current=(current+1)%programs.length;drop()});drop()
 let receiver=0,others=1,owned=0
 function elide(){
  const args=Array.from({length:others},(_,i)=>'x'+i+': &\''+String.fromCharCode(97+i)+' str')
  if(receiver)args.unshift("&'s self")
  const life=receiver?"'s":others===1?"'a":null
  const names=args.map(s=>s.match(/'[a-z]/)[0])
  put('ElideCode','fn read'+(names.length?'<'+names.join(', ')+'>':'')+'('+args.join(', ')+') -> '+(owned?'String':'&'+(life||"'?")+' str'))
  put('ElideRead',owned?'Owned return. No output lifetime needed.':life?'Output uses '+life+(receiver?' from the receiver.':' from the sole borrowed input.'):'E0106. No unique lifetime follows from the inputs. Specify a valid source explicitly.')
 }
 bank('#raElideSelf',['Free function','&self method'],i=>{receiver=i;elide()})
 bank('#raElideIn',['None','One &str','Two &str'],i=>{others=i;elide()},1)
 bank('#raElideOut',['&str','String'],i=>{owned=i;elide()})
 const variants=[["&'long str","&'short str",true,'Shared access permits shortening.'],["Cell<&'long str>","Cell<&'short str>",false,'Writing through Cell requires invariance.'],["fn(&'long str)","fn(&'short str)",false,'An input position reverses the direction.'],["fn(&'short str)","fn(&'long str)",true,'A function accepting the shorter borrow can also accept the longer one.']]
 bank('#raVaryPick',['Shared','Cell','Function input','Reverse input'],i=>{
  const [a,b,ok,why]=variants[i]
  put('VaryCode',a+' → '+b);put('VaryRead','Choose an answer.')
  bank('#raVaryAsk',['Allowed','Rejected'],j=>put('VaryRead',((j===0)===ok?'Correct. ':'Try again. ')+why),-1)
 })
 let fields=[1,4,1],mode=0
 const label=(x,y,t)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="var(--ink)" font-size="15">'+t+'</text>'
 function layout(){
  const order=fields.map((size,i)=>({size,id:String.fromCharCode(65+i)}))
  if(mode===1)order.sort((a,b)=>b.size-a.size)
  const bytes=[],pad=n=>{while(bytes.length%n)bytes.push('·')}
  for(const f of order){if(mode!==2)pad(f.size);for(let j=0;j<f.size;j++)bytes.push(f.id)}
  const align=mode===2?1:Math.max(1,...fields);pad(align)
  $('#raLayArt').innerHTML=bytes.map((v,i)=>{
   const x=5+i%16*25,y=10+Math.floor(i/16)*34
   return '<rect x="'+x+'" y="'+y+'" width="23" height="30" stroke="var(--line)" fill="var(--'+(v==='·'?'soft':'tint')+')"/>'+label(x+12,y+21,v)
  }).join('')+label(204,195,'A, B, … = fields in input order · dot = padding')
  put('LayRead','Input sizes ['+fields.join(', ')+'] · '+bytes.length+' bytes, alignment '+align+'. '+(mode===1?'Illustrative order only. Rust may choose another.':mode===2?'Packed fields can be unaligned.':'C layout assuming natural alignment.'))
  $$('#raLayAdd button').forEach(b=>b.disabled=fields.length>=8)
 }
 ;[1,2,4,8].forEach(n=>button('#raLayAdd','Add u'+n*8,()=>{fields.push(n);layout()}))
 on('LayUndo',()=>{fields.pop();layout()});on('LayClear',()=>{fields=[];layout()})
 bank('#raLayMode',['C order','Largest first','Packed'],i=>{mode=i;layout()})
 let type=0,stage=0
 function dispatch(){
  const t=type?'Wheel':'Bell'
  const nodes=['&dyn Price',t+' data',t+' vtable',t+'::price(data)']
  $('#raVtArt').innerHTML='<path d="M204 60L102 126M204 60L306 126M102 170L204 234M306 170L204 234" stroke="var(--neg)" fill="none"/>'+nodes.map((name,i)=>{
   const x=[204,102,306,204][i],y=[40,146,146,254][i]
   return '<rect x="'+(x-90)+'" y="'+(y-20)+'" width="180" height="40" rx="8" fill="var(--soft)" stroke="var(--'+(i===stage?'red':'line')+')" stroke-width="3"/>'+label(x,y+5,name)
  }).join('')
  put('VtRead',['Start with a data pointer and a table pointer.','Keep the data address for the receiver.','Read the price method address from the table.','Call '+t+'::price with the data address.'][stage])
  $('#raVtStep').disabled=stage===3
 }
 bank('#raVtPick',['Bell','Wheel'],i=>{type=i;stage=0;dispatch()})
 on('VtReset',()=>{stage=0;dispatch()});on('VtStep',()=>{stage++;dispatch()})
 let expanded=0
 function unfold(){
  const nums=$('#raMacroIn').value.split(',').map(s=>s.trim())
  if(nums.length>8||nums.some(n=>!/^(-?[1-9]\d{0,5}|0)$/.test(n))){
   put('MacroCode','');put('MacroRead','Enter one to eight integers of up to six digits.');$('#raMacroStep').disabled=true;return
  }
  expanded=Math.min(expanded,nums.length)
  let code=expanded===nums.length?nums.at(-1):'largest!('+nums.slice(expanded).join(', ')+')'
  for(let i=Math.min(expanded,nums.length-1)-1;i>=0;i--)code='{ let a = '+nums[i]+'; let b = '+code+'; if a > b { a } else { b } }'
  put('MacroCode',code);$('#raMacroStep').disabled=expanded===nums.length
  put('MacroRead',expanded===nums.length?'Fully expanded. Evaluation gives '+Math.max(...nums)+'.':expanded+' expansions. The inner call remains.')
 }
 $('#raMacroIn').oninput=()=>{expanded=0;unfold()};on('MacroReset',$('#raMacroIn').oninput);on('MacroStep',()=>{expanded++;unfold()});unfold()
 let store=0,load=0
 function order(){
  put('OrderCode','// Two atomics initially zero or false\n// Writer\ndata.store(42, Relaxed);\nflag.store(true, '+['Relaxed','Release','SeqCst'][store]+');\n// Reader\nif flag.load('+['Relaxed','Acquire','SeqCst'][load]+') { data.load(Relaxed); }')
  put('OrderRead',store&&load?'Seeing true guarantees 42. The flag synchronizes the threads.':'Even after true, 0 or 42 is allowed. Both halves of publication are needed.')
 }
 bank('#raOrderStore',['Relaxed','Release','SeqCst'],i=>{store=i;order()})
 bank('#raOrderLoad',['Relaxed','Acquire','SeqCst'],i=>{load=i;order()})
 sliders('#raPollVars',[['Tandem breaks',0,5,1,2],['Racer breaks',0,5,1,1]],(a,b)=>{
  let left=[a,b,0],queue=[0,1,2],log=[]
  const names=['Tandem','Racer','Sweep']
  function draw(){
   put('PollTrace',log.join('\n'));put('PollArt','Ready queue · '+queue.map(i=>names[i]).join(' → '))
   put('PollRead',queue.length?'Next · '+names[queue[0]]:'All three ready results collected.')
   $('#raPollStep').disabled=!queue.length
  }
  on('PollStep',()=>{const i=queue.shift(),wait=left[i]>0;if(wait){left[i]--;queue.push(i)}log.push(names[i]+(wait?' · Pending, wake and requeue':' · Ready'));draw()})
  on('PollReset',()=>{left=[a,b,0];queue=[0,1,2];log=[];draw()});draw()
 })
 bank('#raTriple',['7','1,431,655,765','1,431,655,766','u32::MAX'],i=>{
  const x=[7,1431655765,1431655766,4294967295][i],v=x*3
  put('Machine','x = '+x+'\nMulWithOverflow → ('+(v>>>0)+', '+(v>4294967295)+')')
  put('Product','Checked · '+(v>4294967295?'panic':v)+' / Wrapping · '+(v>>>0)+' / Exact · '+v)
 })
})();
