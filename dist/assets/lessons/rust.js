'use strict';
;(function(){
 const lineList=(lines,at)=>lines.map((s,i)=>(i===at?'▶ ':'  ')+s).join('\n')
 const count=(n,one,many=one+'s')=>n+' '+(n===1?one:many)

 // Whole numbers of a fixed size
 const kindsOf=[['u8',8,false],['i8',8,true],['u16',16,false],['i32',32,true],['u32',32,false]]
 function addIn([name,bits,signed],a,b){
  const lo=signed?-(2**(bits-1)):0,hi=signed?2**(bits-1)-1:2**bits-1,size=2**bits,fits=n=>n>=lo&&n<=hi
  if(!fits(a)||!fits(b))return {lo,hi,bad:fits(a)?b:a}
  const sum=a+b,wrap=((sum-lo)%size+size)%size+lo
  return {lo,hi,sum,ok:fits(sum),wrap,sat:Math.min(hi,Math.max(lo,sum))}
 }
 let kind=kindsOf[0]
 function drawType(){
  const read=$('#rsTypeRead'),raw=[$('#rsTypeA').value,$('#rsTypeB').value].map(v=>String(v).trim()),[a,b]=raw.map(Number)
  if(raw.includes('')||!Number.isInteger(a)||!Number.isInteger(b)||Math.abs(a)>1e12||Math.abs(b)>1e12){read.textContent='Enter two whole numbers.';return}
  const r=addIn(kind,a,b),n=v=>commas(v)
  if(r.bad!==undefined){read.textContent='Not built. '+n(r.bad)+' does not fit in '+kind[0]+', which holds '+n(r.lo)+' to '+n(r.hi)+'. The compiler notices this because the number stands in the program.';return}
  read.innerHTML='<b>'+kind[0]+' holds '+n(r.lo)+' to '+n(r.hi)+'.</b> The true sum is '+n(r.sum)+(r.ok?', which fits. Every way of adding gives the same answer.':', which does not fit.')+
   (r.ok?'':'<br>During development, with cargo run: the program stops with “attempt to add with overflow.”<br>In a release build: '+n(r.wrap)+'<br><code>wrapping_add</code> always wraps around: '+n(r.wrap)+'<br><code>checked_add</code> tells you: None<br><code>saturating_add</code> stops at the edge: '+n(r.sat))
 }
 $('#rsTypeA').oninput=$('#rsTypeB').oninput=drawType
 bank('#rsTypePick',kindsOf.map(k=>k[0]),i=>{kind=kindsOf[i];drawType()})

 practice('#rsFlowPractice',[
  ['let mut n = 1; for i in 1..5 { n *= i; } What is n afterward?','a whole number',24,0,'The range 1..5 stops before 5. Multiply 1, 2, 3 and 4.','1 × 1 × 2 × 3 × 4 = 24.'],
  ['let a = 17 / 5; let b = 17 % 5; What is a * 10 + b? The sign % gives the remainder of a division.','a whole number',32,0,'Dividing whole numbers drops the part after the decimal point, so 17 / 5 is 3.','17 / 5 is 3 and the remainder is 2, so the answer is 30 + 2.'],
  ['let x = if 7 > 3 { 4 } else { 9 }; let x = x + x; What is x at the end?','a whole number',8,0,'The first x takes the value of the branch that runs. The second let adds that value to itself.','The condition is true, so x is 4 and the new x is 8.']
 ])

 // Programs shown line by line. A step names the line, the boxes on the stack, the boxes on the heap and an explanation.
 // A box on the stack is [name, content, target, state]. A target is a heap box, or a stack box written as s:name.
 const text9='address · length 9'
 const programs={
  rsMove:[
   ['Move',['fn main() {','    let key = String::from("brass key");','    let friend = key;','    println!("{friend}");','}'],[
    [1,[['key',text9,'h']],[['h','brass key']],'The characters lie on the heap. The box on the stack knows where. The owner is key.'],
    [2,[['key','moved away',null,'gone'],['friend',text9,'h']],[['h','brass key']],'The numbers in the box were copied and the characters stayed where they are. From now on key may not be used. The owner is friend.'],
    [3,[['key','moved away',null,'gone'],['friend',text9,'h']],[['h','brass key']],'Printing only looks at the value. It prints: brass key'],
    [4,[],[['h','given back','gone']],'The block ends. The owner friend goes, so the text is dropped. Nothing is done for key, because it owns nothing.']]],
   ['Clone',['fn main() {','    let key = String::from("brass key");','    let spare = key.clone();','    println!("{key}, {spare}");','}'],[
    [1,[['key',text9,'h']],[['h','brass key']],'One text with one owner.'],
    [2,[['key',text9,'h'],['spare',text9,'k']],[['h','brass key'],['k','brass key']],'clone asked for new space and copied the characters. There are two texts, and each has its owner.'],
    [3,[['key',text9,'h'],['spare',text9,'k']],[['h','brass key'],['k','brass key']],'Both names can be used. It prints: brass key, brass key'],
    [4,[],[['h','given back','gone'],['k','given back','gone']],'Both owners go, and each drops its own text. Rust begins with the name that was made last.']]],
   ['Copy a number',['fn main() {','    let a = 5;','    let b = a;','    println!("{a}, {b}");','}'],[
    [1,[['a','5']],[],'The number fits into the box itself. Nothing is on the heap.'],
    [2,[['a','5'],['b','5']],[],'Numbers are Copy types. The box was copied and a stays usable.'],
    [3,[['a','5'],['b','5']],[],'It prints: 5, 5'],
    [4,[],[],'The boxes come off the stack. There is nothing else to clean up.']]],
   ['Into a function',['fn give(k: String) {','    println!("{k}");','}','','fn main() {','    let key = String::from("brass key");','    give(key);','    println!("Back home");','}'],[
    [5,[['key',text9,'h']],[['h','brass key']],'main begins and makes a text. Its owner is key.'],
    [6,[['key','moved away',null,'gone'],['k in give',text9,'h']],[['h','brass key']],'The call moves the text into the parameter k. main has given it away.'],
    [1,[['key','moved away',null,'gone'],['k in give',text9,'h']],[['h','brass key']],'It prints: brass key'],
    [2,[['key','moved away',null,'gone']],[['h','given back','gone']],'give ends. Its parameter k was the owner, so the text is dropped here, before main goes on.'],
    [7,[['key','moved away',null,'gone']],[],'main goes on without the key. It prints: Back home'],
    [8,[],[],'main ends. The text is already gone, so nothing is left to clean up.']]]],
  rsLook:[
   ['Look',['fn letters(name: &str) -> usize {','    name.len()','}','','fn main() {','    let bike = String::from("Red tandem");','    let n = letters(&bike);','    println!("{bike}: {n}");','}'],[
    [5,[['bike','address · length 10','h']],[['h','Red tandem']],'One text with one owner, bike.'],
    [6,[['bike','address · length 10','h'],['name in letters','address · length 10','h','ref']],[['h','Red tandem']],'The call lends the text. The parameter name points at the same characters and does not own them.'],
    [1,[['bike','address · length 10','h'],['name in letters','address · length 10','h','ref']],[['h','Red tandem']],'letters asks for the length and gives back 10.'],
    [2,[['bike','address · length 10','h'],['n','10']],[['h','Red tandem']],'letters ends and its reference disappears. A borrower drops nothing, so the text is still there.'],
    [7,[['bike','address · length 10','h'],['n','10']],[['h','Red tandem']],'The owner can go on using the text. It prints: Red tandem: 10'],
    [8,[],[['h','given back','gone']],'main ends. The owner bike goes, and the text is dropped.']]],
   ['Change',['fn main() {','    let mut minutes = 45;','    let m = &mut minutes;','    *m += 15;','    println!("{minutes}");','}'],[
    [1,[['minutes','45']],[],'A number that may change.'],
    [2,[['minutes','45'],['m','address of minutes','s:minutes','ref']],[],'m is the only way to reach the number for as long as m is in use.'],
    [3,[['minutes','60'],['m','address of minutes','s:minutes','ref']],[],'The star follows the address. The number that m points at grows by 15.'],
    [4,[['minutes','60'],['m','no longer in use',null,'gone']],[],'m was used for the last time on the line before, so minutes is free again. It prints: 60'],
    [5,[],[],'The boxes come off the stack.']]]],
  rsRc:[
   ['Rc',['use std::rc::Rc;','','fn main() {','    let page = Rc::new(String::from("Brakes"));','    let job_a = Rc::clone(&page);','    let job_b = Rc::clone(&page);','    drop(page);','    println!("{} owners", Rc::strong_count(&job_a));','    drop(job_a);','    println!("{job_b}");','}'],[
    [3,[['page','address','h']],[['h','Brakes · 1 owner']],'The text and its counter lie on the heap. There is one owner.'],
    [4,[['page','address','h'],['job_a','address','h']],[['h','Brakes · 2 owners']],'The clone copied the address and raised the counter. The text was not copied.'],
    [5,[['page','address','h'],['job_a','address','h'],['job_b','address','h']],[['h','Brakes · 3 owners']],'Three owners of one text.'],
    [6,[['page','dropped',null,'gone'],['job_a','address','h'],['job_b','address','h']],[['h','Brakes · 2 owners']],'The function drop ends the ownership of page early. The counter falls to 2 and the text stays.'],
    [7,[['page','dropped',null,'gone'],['job_a','address','h'],['job_b','address','h']],[['h','Brakes · 2 owners']],'It prints: 2 owners'],
    [8,[['page','dropped',null,'gone'],['job_a','dropped',null,'gone'],['job_b','address','h']],[['h','Brakes · 1 owner']],'One owner is left.'],
    [9,[['page','dropped',null,'gone'],['job_a','dropped',null,'gone'],['job_b','address','h']],[['h','Brakes · 1 owner']],'It prints: Brakes'],
    [10,[],[['h','given back','gone']],'The last owner goes, the counter reaches zero and the text is dropped.']]],
   ['Box',['fn main() {','    let a = Box::new(45);','    let b = a;','    println!("{}", *b + 1);','}'],[
    [1,[['a','address','h']],[['h','45']],'The number lies on the heap and a owns it.'],
    [2,[['a','moved away',null,'gone'],['b','address','h']],[['h','45']],'A Box has one owner. Only the address was copied, and a may no longer be used.'],
    [3,[['a','moved away',null,'gone'],['b','address','h']],[['h','45']],'The star follows the address to the number. It prints: 46'],
    [4,[],[['h','given back','gone']],'The owner b goes and the space is given back.']]]]
 }
 function stepper(id){
  let program=programs[id][0],at=0
  const show=()=>{
   const [,lines,steps]=program,step=at?steps[at-1]:null,stack=step?step[1]:[],heap=step?step[2]:[]
   $('#'+id+'Code').textContent=lineList(lines,step?step[0]:-1)
   const Y=i=>42+i*66,box=(x,y,w,title,body,state)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="52" rx="6" fill="'+(state==='gone'?'none':'var(--soft)')+'" stroke="var(--'+(state==='gone'?'muted':state==='ref'?'neg':'ink')+')" stroke-width="2"'+(state==='gone'?' stroke-dasharray="6 5"':'')+'/>'+svgTag(x+12,y+21,title,state==='gone'?'muted':'ink')+(body?svgTag(x+12,y+42,body,'muted'):'')
   let g=svgTag(24,26,'Stack','muted')+svgTag(270,26,'Heap','muted')
   stack.forEach(([name,body,to,state],i)=>{
    g+=box(24,Y(i),186,name,body,state)
    if(!to)return
    const color=state==='ref'?'neg':'red'
    if(to.startsWith('s:')){const k=stack.findIndex(s=>s[0]===to.slice(2));g+='<path d="M24 '+(Y(i)+26)+'H6V'+(Y(k)+26)+'H12" fill="none" stroke="var(--'+color+')" stroke-width="3"/><path d="M24 '+(Y(k)+26)+'l-12 -7v14Z" fill="var(--'+color+')"/>'}
    else{const k=heap.findIndex(h=>h[0]===to);g+=svgArrow(210,Y(i)+26,268,Y(k)+26+(i-k)*6,color,3)}
   })
   heap.forEach(([,body,state],i)=>{const [title,more='']=body.split(' · ');g+=box(270,Y(i),130,title,more,state)})
   if(!stack.length)g+=svgTag(24,68,step?'empty':'empty so far','muted')
   if(!heap.length)g+=svgTag(270,68,'empty','muted')
   $('#'+id+'Art').innerHTML=g
   $('#'+id+'Read').textContent=step?'Step '+at+' of '+steps.length+'. '+step[3]:'The program is ready. Nothing has run yet.'
   $('#'+id+'Step').disabled=at===steps.length;$('#'+id+'Back').disabled=$('#'+id+'Reset').disabled=at===0
  }
  $('#'+id+'Step').onclick=()=>{at=Math.min(at+1,program[2].length);show()}
  $('#'+id+'Back').onclick=()=>{at=Math.max(0,at-1);show()}
  $('#'+id+'Reset').onclick=()=>{at=0;show()}
  bank('#'+id+'Pick',programs[id].map(p=>p[0]),i=>{program=programs[id][i];at=0;show()})
 }
 Object.keys(programs).forEach(stepper)

 // The borrow checker for seven lines. A loan lasts from the line that makes it to the last line that uses it.
 const lendLines=['let a = &list;','println!("{a:?}");','let b = &mut list;','b.push(4);','list.push(5);','println!("{list:?}");','let c = list;']
 function judge(order){
  const at=i=>order.indexOf(i),faults=[]
  if(at(1)>=0&&(at(0)<0||at(0)>at(1)))faults.push([at(1),'E0425','a'])
  if(at(3)>=0&&(at(2)<0||at(2)>at(3)))faults.push([at(3),'E0425','b'])
  if(faults.length)return {faults:faults.sort((x,y)=>x[0]-y[0])}
  const lent=(made,used,p)=>at(made)>=0&&at(used)>=0&&at(made)<p&&p<at(used),gone=at(6)
  order.forEach((line,p)=>{
   if(line===1||line===3)return
   const a=lent(0,1,p),b=lent(2,3,p)
   // The compiler names only the first use of a list that has moved.
   if(gone>=0&&p>gone&&!faults.some(f=>f[1]==='E0382'))faults.push([p,'E0382','list'])
   if(line===6){if(a||b)faults.push([p,'E0505',a?'a':'b']);return}
   const writes=line===2||line===4
   if(b)faults.push([p,writes?'E0499':'E0502','b'])
   else if(a&&writes)faults.push([p,'E0502','a'])
  })
  if(faults.length)return {faults}
  const list=[1,2,3],out=[]
  order.forEach(line=>{if(line===3)list.push(4);if(line===4)list.push(5);if(line===1||line===5)out.push('['+list.join(', ')+']')})
  return {faults,out}
 }
 const lendWhy={
  E0425:(l,x)=>'cannot find value '+x+'. Line '+l+' uses '+x+' before it exists.',
  E0382:l=>'use of moved value. The list has moved to c, so line '+l+' may not use list any more.',
  E0499:(l,x,u)=>'second mutable borrow. Line '+l+' wants to change the list while b, which may also change it, is used again on line '+u+'.',
  E0502:(l,x,u)=>x==='a'?'shared and mutable borrow at once. Line '+l+' wants to change the list, but a is still looking at it and is used again on line '+u+'.':'shared and mutable borrow at once. Line '+l+' wants to look at the list, but b may still change it and is used again on line '+u+'.',
  E0505:(l,x,u)=>'move out while borrowed. Line '+l+' moves the list away, but '+x+' still points at it and is used again on line '+u+'.'
 }
 const askedFor=[0,4,1]
 let mine=[...askedFor]
 function drawLend(){
  const r=judge(mine),bad=new Set(r.faults.map(f=>f[0]))
  $('#rsLendCode').textContent=['1  let mut list = vec![1, 2, 3];',...mine.map((l,p)=>(p+2)+'  '+lendLines[l]+(bad.has(p)?'   ← '+r.faults.filter(f=>f[0]===p).map(f=>f[1]).join(', '):''))].join('\n')
  $$('#rsLendAdd button').forEach((b,i)=>{b.disabled=mine.includes(i);b.setAttribute('aria-pressed',String(mine.includes(i)))})
  $('#rsLendUndo').disabled=$('#rsLendClear').disabled=!mine.length
  $('#rsLendRead').innerHTML=!mine.length?'Add a line.':r.faults.length?'<b>Refused.</b> '+r.faults.map(([p,code,x])=>code+', '+lendWhy[code](p+2,x,mine.indexOf(x==='a'?1:3)+2)).join('<br>'):'<b>Accepted.</b> '+(r.out.length?'It prints '+r.out.join(' and then ')+'.':'It prints nothing.')+(mine.length===lendLines.length?' You have used all seven lines.':'')
 }
 bank('#rsLendAdd',lendLines,i=>{if(!mine.includes(i)){mine.push(i);drawLend()}},-1)
 $('#rsLendUndo').onclick=()=>{mine.pop();drawLend()}
 $('#rsLendClear').onclick=()=>{mine=[];drawLend()}
 $('#rsLendTry').onclick=()=>{mine=[...askedFor];drawLend()}
 drawLend()

 // Which arms cover an Option<u8>?
 const arms=[['Some(0)','"order today"',v=>v===0],['Some(1..=9)','"running low"',v=>v!==null&&v>=1&&v<=9],['Some(n) if n > 99','"far too many"',v=>v!==null&&v>99],['Some(_)','"enough"',v=>v!==null],['None','"go and count"',v=>v===null],['_','"something else"',()=>true]]
 const tubeValues=[0,7,50,200,null],tubeName=v=>v===null?'None':'Some('+v+')'
 function cover(on){
  const missing=[]
  if(!on[5]){
   if(!on[4])missing.push('None')
   if(!on[3]){
    if(!on[0]&&!on[1])missing.push('Some(_)')
    else{if(!on[0])missing.push('Some(0)');missing.push(on[1]?'Some(10..=255)':'Some(1..=255)')}
   }
  }
  return {missing,useless:on[5]&&on[4]&&on[3]}
 }
 let tubes=7
 function drawMatch(){
  const on=arms.map((_,i)=>$('#rsMatchArm'+i).checked),r=cover(on),hit=on.findIndex((yes,i)=>yes&&arms[i][2](tubes))
  $('#rsMatchCode').textContent=['  let note = match tubes {',...arms.map((a,i)=>on[i]?(!r.missing.length&&i===hit?'▶':' ')+'     '+a[0]+' => '+a[1]+',':null).filter(Boolean),'  };'].join('\n')
  $('#rsMatchRead').innerHTML=r.missing.length?'<b>Refused, E0004.</b> Not covered: '+r.missing.map(m=>'<code>'+m+'</code>').join(', ')+'. It does not matter that your value may be covered. The compiler asks about every value the type can have.':'<b>Accepted.</b> For <code>'+tubeName(tubes)+'</code> the note is '+arms[hit][1].replaceAll('"','')+'.'+(r.useless?' The compiler warns that the arm <code>_</code> can never be reached.':'')
 }
 arms.forEach((_,i)=>$('#rsMatchArm'+i).onchange=drawMatch)
 bank('#rsMatchPick',tubeValues.map(tubeName),i=>{tubes=tubeValues[i];drawMatch()},1)

 // Room in a list
 function grow(n,start){
  let cap=start,moves=0,copied=0
  for(let len=0;len<n;len++)if(len===cap){if(cap){moves++;copied+=len}cap=cap?cap*2:4}
  return {cap,moves,copied}
 }
 let room=0,pushes=5
 function drawGrow(){
  const r=grow(pushes,room),wide=32,w=Math.min(36,580/Math.min(wide,Math.max(r.cap,1)))
  let g=''
  for(let i=0;i<r.cap;i++)g+='<rect x="'+(20+(i%wide)*w+1).toFixed(1)+'" y="'+(30+Math.floor(i/wide)*46)+'" width="'+(w-3).toFixed(1)+'" height="34" rx="3" fill="'+(i<pushes?'var(--red)':'none')+'" stroke="var(--'+(i<pushes?'red':'muted')+')" stroke-width="1.5"/>'
  $('#rsGrowArt').innerHTML=g||svgTag(20,54,'No room has been asked for yet','muted')
  $('#rsGrowRead').textContent='Length '+pushes+', capacity '+r.cap+'. '+(r.moves?'The list has moved '+count(r.moves,'time')+' and copied '+count(r.copied,'item')+' on the way.':pushes?'The list has not moved.':'An empty list costs nothing.')
 }
 sliders('#rsGrowVars',[['Number of pushes',0,40,1,5]],n=>{pushes=n;drawGrow()})
 bank('#rsGrowPick',['Vec::new()','Vec::with_capacity(10)','Vec::with_capacity(40)'],i=>{room=[0,10,40][i];drawGrow()})

 // Parsing a u32 as the standard library does
 function parseU32(s){
  if(s==='')return ['Empty','cannot parse integer from empty string']
  const digits=s[0]==='+'&&s.length>1?s.slice(1):s
  if(!/^[0-9]+$/.test(digits))return ['InvalidDigit','invalid digit found in string']
  const n=BigInt(digits)
  return n>4294967295n?['PosOverflow','number too large to fit in target type']:Number(n)
 }
 function total(text){
  const lines=text.split('\n').map(l=>l.replace(/\r$/,''))
  if(lines.at(-1)==='')lines.pop()
  let sum=0
  const trace=[]
  for(let i=0;i<lines.length;i++){
   const v=parseU32(lines[i].trim())
   if(Array.isArray(v)){trace.push('Line '+(i+1)+': Err('+v[0]+')  ? leaves the function');return {trace,err:v,skipped:lines.length-i-1}}
   if(sum+v>4294967295){trace.push('Line '+(i+1)+': Ok('+v+')  the sum no longer fits in u32');return {trace,panic:true}}
   sum+=v;trace.push('Line '+(i+1)+': Ok('+v+')  sum is '+sum)
  }
  return {trace,sum}
 }
 const callers=[['match total(text)',r=>r.err?'The caller looks at both cases and prints: Please check the list, '+r.err[1]:'The caller prints: '+r.sum+' minutes'],
  ['total(text).unwrap_or(0)',r=>r.err?'The caller goes on with 0. Nobody learns that a line was wrong, so use this only when 0 is a truthful answer.':'The caller goes on with '+r.sum+'.'],
  ['total(text).unwrap()',r=>r.err?'The program panics and stops: called `Result::unwrap()` on an `Err` value: ParseIntError { kind: '+r.err[0]+' }':'The caller goes on with '+r.sum+'. With a faulty line the program would have stopped.']]
 let caller=callers[0]
 function drawErr(){
  const r=total(String($('#rsErrText').value))
  $('#rsErrTrace').textContent=r.trace.join('\n')||'The text has no lines, so the loop never runs.'
  $('#rsErrRead').textContent=r.panic?'The program panics during development: attempt to add with overflow. The ? does not help here, because an addition does not return a Result. checked_add would.':(r.err?'total returns Err'+(r.skipped?' and never looks at the '+count(r.skipped,'line')+' after it':'')+'. ':'total returns Ok('+r.sum+'). ')+caller[1](r)
 }
 $('#rsErrText').oninput=drawErr
 bank('#rsErrPick',callers.map(c=>c[0]),i=>{caller=callers[i];drawErr()})

 askSeries('rsKind',[
  ['A function should sort any list whose items can be compared. Each call has a list of one type.',1,'One type for each call is the case for a generic function with a trait bound. The compiler writes a version for each type.'],
  ['A drawing program keeps one list with circles, squares and texts. Users can add new shapes with extensions that you have never seen.',2,'The types mix in one list and you do not know them all, so the list holds Box<dyn Shape>.'],
  ['A traffic light is red, amber or green, and nothing else will ever be added.',0,'You know every case in advance. With an enum, each match is checked for completeness.'],
  ['A function prints one item and accepts whatever has the trait Display.',1,'Write item: &impl Display. This is a short form of a generic function.'],
  ['A message from a sensor is a temperature, a battery level or an error text, and each carries different data.',0,'A fixed set of cases with different data is what an enum with fields is for.']
 ],['An enum','A generic function','A list of Box<dyn …>'],'Choose one.')

 // Items pulled through a chain, one at a time
 const jobs=[25,90,40,15,60,120,30,75]
 function chain(order,limit,n,end){
  const trace=[],out=[]
  let looked=0,taken=0
  if(end)for(const m of jobs){
   if(taken===n)break
   looked++
   if(order===1)taken++
   const ok=m>=limit
   if(ok&&order===0)taken++
   if(ok)out.push(m)
   trace.push(String(m).padStart(3)+(ok?'  passes':'  is dropped'))
  }
  return {looked,out,trace}
 }
 let shape=0,least=40,most=2
 function drawIter(){
  const steps=shape===1?['.take('+most+')','.filter(|m| **m >= '+least+')']:['.filter(|m| **m >= '+least+')','.take('+most+')'],r=chain(shape===1?1:0,least,most,shape!==2)
  $('#rsIterCode').textContent=['let jobs = [25, 90, 40, 15, 60, 120, 30, 75];','let picked'+(shape===2?'':': Vec<_>')+' = jobs.iter()',...steps.map(s=>'    '+s),shape===2?'    ;':'    .collect();'].join('\n').replace('\n    ;',';')
  $('#rsIterTrace').textContent=r.trace.join('\n')||(shape===2?'No step has asked for an item.':'take(0) asks for nothing.')
  $('#rsIterRead').textContent=shape===2?'Looked at 0 of 8 jobs. picked is a description of work and not a list.':'Looked at '+r.looked+' of 8 jobs. The result is ['+r.out.join(', ')+'].'+(r.looked<8&&r.looked?' The rest were never touched.':'')
 }
 sliders('#rsIterVars',[['Shortest job to keep (min)',0,130,5,40],['Items to take',0,8,1,2]],(a,b)=>{least=a;most=b;drawIter()})
 bank('#rsIterPick',['Filter, then take','Take, then filter','Leave out collect()'],i=>{shape=i;drawIter()})

 // Two threads that each add 1 twice
 const phases=[['read','add and write'],['lock','read','add and write','unlock']]
 let locked=0,counter,holder,threads
 const fresh=()=>{counter=0;holder=null;threads=[0,1].map(()=>({round:0,at:0,seen:null}))}
 function drawRace(say){
  const names=['A','B'],done=threads.map(t=>t.round===2),wait=i=>locked&&!done[i]&&threads[i].at===0&&holder!==null&&holder!==i
  $('#rsRaceArt').innerHTML='<table><thead><tr><th>Thread</th><th>Additions done</th><th>Number it has read</th><th>Next step</th></tr></thead><tbody>'+threads.map((t,i)=>'<tr><td>'+names[i]+'</td><td>'+t.round+' of 2</td><td>'+(t.seen===null?'none':t.seen)+'</td><td>'+(done[i]?'finished':wait(i)?'waits for the lock':phases[locked][t.at])+'</td></tr>').join('')+'</tbody></table>'
  $('#rsRaceA').disabled=done[0]||!!wait(0);$('#rsRaceB').disabled=done[1]||!!wait(1)
  $('#rsRaceRead').innerHTML='<b>Counter: '+counter+'.</b> '+(done[0]&&done[1]?(counter===4?'Four additions, and the counter says 4.'+(locked?' With the lock, no order can spoil it.':' You were lucky with the order. Try another one.'):'Four additions, but the counter says '+counter+'. '+count(4-counter,'addition was','additions were')+' lost.'):say)
 }
 function stepRace(i){
  const t=threads[i],name='AB'[i]
  if(t.round===2||(locked&&t.at===0&&holder!==null))return
  const what=phases[locked][t.at]
  let say=''
  if(what==='lock'){holder=i;say='Thread '+name+' holds the lock.'}
  if(what==='read'){t.seen=counter;say='Thread '+name+' has read '+counter+'.'}
  if(what==='add and write'){counter=t.seen+1;say='Thread '+name+' has written '+counter+'.';t.seen=null}
  if(what==='unlock'){holder=null;say='Thread '+name+' has opened the lock.'}
  if(++t.at===phases[locked].length){t.at=0;t.round++}
  drawRace(say)
 }
 const startRace=()=>{fresh();drawRace(locked?'Each thread must take the lock before it may read.':'Rust would not build this version. Here you can see why.')}
 $('#rsRaceA').onclick=()=>stepRace(0);$('#rsRaceB').onclick=()=>stepRace(1);$('#rsRaceReset').onclick=startRace
 bank('#rsRaceMode',['Without a lock','With a Mutex'],i=>{locked=i;startRace()})

 // BEGIN DRILLS. Every program and every answer was tried with the Rust compiler.
 const will=[
  ['let bikes = vec!["tandem", "racer"];\nfor bike in bikes {\n    println!("{bike}");\n}\nprintln!("{}", bikes.len());','E0382','The loop without & takes the list apart, so bikes has moved. Write for bike in &bikes.'],
  ['let mut n = 5;\nlet r = &mut n;\n*r += 1;\nprintln!("{n}");','','r is used for the last time before n is printed, so the loan has ended. It prints 6.'],
  ['let x = 5;\nlet y = 2.5;\nprintln!("{}", x * y);','E0277','A whole number and a number with a decimal point do not mix. Write f64::from(x) * y.'],
  ['let name = String::from("Ines");\nlet greet = || println!("Hello, {name}");\ngreet();\nprintln!("{name}");','','The closure only borrows name, because printing needs no more. It prints both lines.'],
  ['let r;\n{\n    let bay = 3;\n    r = &bay;\n}\nprintln!("{r}");','E0597','bay ends at the inner brace, and r would point at nothing.'],
  ['let first = vec![4, 8].first();\nlet n: i32 = first.unwrap() + 1;\nprintln!("{n}");','E0716','The list has no owner, so it is dropped at the end of the first line. Give it a name first, and borrow from that.'],
  ['let state: Option<u32> = Some(3);\nlet n = state + 1;\nprintln!("{n}");','E0369','An Option is not a number, because it might be None. Use match, if let or unwrap_or.'],
  ['let a = String::from("racer");\nlet b = &a;\nlet c = &a;\nprintln!("{a} {b} {c}");','','Any number of readers may look at once, and the owner may look too.'],
  ['let words = ["bell", "tube"];\nlet n = words.iter().map(|w| w.len()).sum();\nprintln!("{n}");','E0283','sum can produce several types. Say which one you want, as in let n: usize.'],
  ['use std::thread;\nlet list = vec![1, 2];\nlet t = thread::spawn(|| println!("{list:?}"));\nt.join().unwrap();','E0373','The thread might outlive the function that owns the list. Write move || to give the list to the thread.']
 ]
 // A line to complete: task, program, accepted answers, reason
 const fills=[
  ['Allow the number to change.','let ____ tubes = 7;\ntubes -= 1;\nprintln!("{tubes}");',['mut'],'Without mut, a name keeps its value.'],
  ['Lend the text to the function and keep it.','fn letters(name: &str) -> usize { name.len() }\nlet bike = String::from("racer");\nprintln!("{} {bike}", letters(____));',['&bike','bike.as_str()','&bike[..]','&*bike'],'The & lends the text. The function looks at it and bike remains the owner.'],
  ['Hand a parsing error to the caller.','fn double(s: &str) -> Result<i32, std::num::ParseIntError> {\n    let n: i32 = s.parse()____;\n    Ok(n * 2)\n}\nprintln!("{:?}", double("21"));',['?'],'The question mark takes the value out of Ok and returns early on Err.'],
  ['Cover the case that is missing.','let tubes: Option<u8> = None;\nmatch tubes {\n    Some(n) => println!("{n}"),\n    ____ => println!("not counted"),\n}',['None','_','Option::None'],'An Option is Some or None. Here _ covers the same single case.'],
  ['Loop over the numbers 1, 2 and 3.','let mut sum = 0;\nfor i in ____ {\n    sum += i;\n}\nprintln!("{sum}");',['1..=3','1..4','[1,2,3]','(1..=3)','(1..4)','vec![1,2,3]'],'1..=3 includes the 3, and 1..4 stops before the 4.'],
  ['Keep the jobs that take more than 40 minutes.','let jobs = vec![25, 90, 40, 60];\nlet long: Vec<i32> = jobs.into_iter().____(|m| *m > 40).collect();\nprintln!("{long:?}");',['filter'],'filter keeps the items that pass a test. map would give a list of true and false.'],
  ['Print the struct with {:?}.','#[derive(____)]\nstruct Part { cents: u32 }\nlet bell = Part { cents: 900 };\nprintln!("{bell:?}");',['Debug'],'The form {:?} needs the trait Debug, which the compiler can write for you.'],
  ['Give the list to the thread.','let list = vec![1, 2];\nlet t = std::thread::spawn(____ || list.len());\nprintln!("{}", t.join().unwrap());',['move'],'With move the closure owns what it uses, so it may outlive this function.']
 ]
 // END DRILLS
 const showCode=(id,code)=>{$(id).textContent=code}
 askSeries('rsWill',will.map(([,code,why])=>['Does this build?',code?1:0,(code?'The compiler refuses with '+code+'. ':'It builds. ')+why]),['It builds','The compiler refuses'],'Follow each value from line to line, then decide.',at=>showCode('#rsWillCode',will[at][0]))
 const tidy=s=>String(s).replace(/\s+/g,'')
 let gap=0
 function drawFill(){
  const [ask,code]=fills[gap]
  $('#rsFillAsk').textContent=(gap+1)+' of '+fills.length+'. '+ask
  showCode('#rsFillCode',code);$('#rsFillIn').value='';$('#rsFillRead').textContent='Write what belongs in the gap.'
 }
 const testFill=()=>{
  const [,,good,why]=fills[gap],v=tidy($('#rsFillIn').value)
  $('#rsFillRead').textContent=!v?'Write something in the field first.':good.some(g=>tidy(g)===v)?'Yes. '+why:good.some(g=>tidy(g).toLowerCase()===v.toLowerCase())?'Nearly. Rust distinguishes capital and small letters.':'That is not one of the answers this page knows. Read the task again, or try your version in the Playground.'
 }
 $('#rsFillTest').onclick=testFill
 $('#rsFillIn').onkeydown=e=>{if(e.key==='Enter')testFill()}
 $('#rsFillShow').onclick=()=>{const [,code,good,why]=fills[gap];showCode('#rsFillCode',code.replace('____',good[0]));$('#rsFillRead').textContent='One answer is '+good[0]+'. '+why}
 $('#rsFillNext').onclick=()=>{gap=(gap+1)%fills.length;drawFill()}
 drawFill()

 // The download is the listing on the page, so the two cannot differ.
 $('#rsSave').onclick=()=>{
  const link=$('#rsSave'),url=URL.createObjectURL(new Blob([$('#rsMain').textContent+'\n'],{type:'text/plain'}))
  link.href=url
  setTimeout(()=>{link.href='#whole';URL.revokeObjectURL(url)},4000)
 }
})();
