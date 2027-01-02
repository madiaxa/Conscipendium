;(function(){
 const put=(key,text)=>{$('#rt'+key).textContent=text}
 const on=(key,act)=>{$('#rt'+key).onclick=act}

 // Goals of operators on two bytes, checked over all 65,536 pairs.
 const operators=[
  {sign:'a + b',goal:'a + b ≤ 255',holds:(a,b)=>a+b<=255,bad:(a,b)=>a+' + '+b+' = '+(a+b)},
  {sign:'a - b',goal:'b ≤ a',holds:(a,b)=>b<=a,bad:(a,b)=>a+' - '+b+' = '+(a-b)},
  {sign:'a * b',goal:'a × b ≤ 255',holds:(a,b)=>a*b<=255,bad:(a,b)=>a+' × '+b+' = '+a*b},
  {sign:'a / b',goal:'b ≠ 0',holds:(a,b)=>b!==0,bad:(a,b)=>a+' / '+b+' has no value'},
  {sign:'a << b',goal:'b < 8',holds:(a,b)=>b<8,bad:(a,b)=>'a shift by '+b+' leaves the 8 bits'}
 ]
 const facts=[
  ['nothing',()=>true],
  ['b ≤ a',(a,b)=>b<=a],
  ['a < 128 and b < 128',(a,b)=>a<128&&b<128],
  ['a < 16 and b < 16',(a,b)=>a<16&&b<16],
  ['0 < b',(a,b)=>b>0],
  ['b < 8',(a,b)=>b<8]
 ]
 let operator=0
 let fact=0
 const askGoal=()=>put('Goal','Goal: '+operators[operator].goal+'. Known: '+facts[fact][0]+'. Does the goal follow?')
 function checkGoal(){
  const {goal,holds,bad}=operators[operator]
  const known=facts[fact][1]
  let tried=0
  let failed=0
  let first=''
  for(let a=0;a<256;a++)for(let b=0;b<256;b++){
   if(!known(a,b))continue
   tried++
   if(holds(a,b))continue
   failed++
   if(!first)first=bad(a,b)
  }
  put('Goal',failed
   ?'It does not follow. Of '+commas(tried)+' pairs that fit the known fact, '+commas(failed)+' break the goal '+goal+'. The first one found: '+first+'.'
   :'It follows. All '+commas(tried)+' pairs that fit the known fact satisfy '+goal+'.')
 }
 function resetGoal(){
  operator=0
  fact=0
  bank('#rtOp',operators.map(o=>o.sign),i=>{operator=i;askGoal()})
  bank('#rtFact',facts.map(f=>f[0]),i=>{fact=i;askGoal()})
 }
 on('GoalCheck',checkGoal)
 on('GoalReset',resetGoal)
 resetGoal()

 // Five versions of book. Each gives the new total, or null when it refuses.
 const versions=[
  ['Honest','Accepts exactly when it fits',(booked,arriving,capacity)=>booked+arriving<=capacity?booked+arriving:null],
  ['Closed gate','Refuses everybody',()=>null],
  ['Open gate','Accepts everybody',(booked,arriving)=>booked+arriving],
  ['Silent cut','Books only what fits and says nothing',(booked,arriving,capacity)=>Math.min(booked+arriving,capacity)],
  ['One short','Refuses when the deck would be exactly full',(booked,arriving,capacity)=>booked+arriving<capacity?booked+arriving:null]
 ]
 const clauses=[
  ['If Some, after ≤ capacity',(booked,arriving,capacity,after)=>after===null||after<=capacity],
  ['If Some, after ≡ booked + arriving',(booked,arriving,capacity,after)=>after===null||after===booked+arriving],
  ['If None, capacity < booked + arriving',(booked,arriving,capacity,after)=>after!==null||capacity<booked+arriving]
 ]
 let active=clauses.map(()=>false)
 function counterexample(run){
  for(let capacity=0;capacity<=6;capacity++)for(let booked=0;booked<=capacity;booked++)for(let arriving=0;arriving<=8;arriving++){
   const after=run(booked,arriving,capacity)
   if(clauses.some(([,test],i)=>active[i]&&!test(booked,arriving,capacity,after)))
    return 'booked '+booked+', arriving '+arriving+', capacity '+capacity+' gives '+(after===null?'None':'Some('+after+')')
  }
  return ''
 }
 function judgeContract(){
  const broken=versions.map(v=>counterexample(v[2]))
  const passing=versions.filter((v,i)=>!broken[i]).map(v=>v[0])
  $('#rtVersions').innerHTML=versions.map(([name,what],i)=>'<tr><td>'+esc(name)+'</td><td>'+esc(what)+'</td><td>'+esc(broken[i]?'Refused: '+broken[i]:'Passes')+'</td></tr>').join('')
  const count=active.filter(Boolean).length
  put('Contract',(count===0?'No clause is on. ':count+(count===1?' clause is on. ':' clauses are on. '))+
   (passing.length===versions.length?'All five versions pass.'
    :passing.length===1?'Only the honest version passes. Each of the three clauses excludes something that the others let through.'
    :'Passing: '+passing.join(', ')+'.'))
 }
 function resetContract(){
  active=clauses.map(()=>false)
  $('#rtClauses').innerHTML=clauses.map(c=>'<button type="button" aria-pressed="false">'+esc(c[0])+'</button>').join('')
  $$('#rtClauses button').forEach((button,i)=>{
   button.onclick=()=>{
    active[i]=!active[i]
    button.setAttribute('aria-pressed',String(active[i]))
    judgeContract()
   }
  })
  judgeContract()
 }
 on('ContractReset',resetContract)
 resetContract()

 // A loop that counts loads above a limit, with six candidates for its invariant.
 const limit=40
 const loads=[12,41,7,55,40,63]
 const above=list=>list.filter(x=>x>limit).length
 const candidates=[
  ['count ≤ number of loads seen',(count,seen)=>count<=seen.length],
  ['count = 0',count=>count===0],
  ['count = all loads above the limit',(count,seen,left)=>count===above([...seen,...left])],
  ['count ≤ all loads above the limit',(count,seen,left)=>count<=above([...seen,...left])],
  ['count + those left above the limit = all above the limit',(count,seen,left)=>count+above(left)===above([...seen,...left])]
 ]
 const shortLists=[[]]
 for(let i=0;i<shortLists.length;i++){
  if(shortLists[i].length===4)continue
  for(let value=38;value<=42;value++)shortLists.push([...shortLists[i],value])
 }
 let candidate=0
 let turn=0
 const listText=list=>'['+list.join(', ')+']'
 function drawLoop(){
  const seen=loads.slice(0,turn)
  const left=loads.slice(turn)
  const count=above(seen)
  const holds=candidates[candidate][1](count,seen,left)
  $('#rtInvPlot').innerHTML=loads.map((load,i)=>{
   const x=20+i*98
   const done=i<turn
   return '<rect x="'+x+'" y="34" width="86" height="60" rx="6" fill="var(--'+(done?'tint':'paper')+')" stroke="var(--'+(load>limit?'red':'line')+')" stroke-width="'+(load>limit?4:2)+'"/>'+
    '<text x="'+(x+43)+'" y="73" font-size="24" text-anchor="middle" fill="var(--ink)">'+load+'</text>'+
    '<text x="'+(x+43)+'" y="122" font-size="20" text-anchor="middle" fill="var(--muted)">'+(done?'seen':'left')+'</text>'
  }).join('')
  $('#rtInvPlot').setAttribute('aria-label','Loads '+loads.join(', ')+'. The first '+turn+' have been seen. Loads above 40 have a thick frame.')
  const where=turn===0?'Before the first turn':turn===loads.length?'After the last turn':'After turn '+turn
  put('InvOut',where+': count = '+count+', '+left.length+(left.length===1?' load':' loads')+' left. The candidate is '+(holds?'true':'false')+' here.')
  $('#rtInvStep').disabled=turn===loads.length
 }
 function judgeCandidate(){
  const test=candidates[candidate][1]
  let start=''
  let step=''
  let end=''
  for(const list of shortLists){
   if(!start&&!test(0,[],list))start='loads '+listText(list)+', count 0'
   for(let count=0;count<=5;count++){
    if(!end&&test(count,list,[])&&count!==above(list))end='loads '+listText(list)+' all seen, count '+count
    for(let i=0;i<list.length;i++){
     if(step||!test(count,list.slice(0,i),list.slice(i)))continue
     const next=count+(list[i]>limit?1:0)
     if(!test(next,list.slice(0,i+1),list.slice(i+1)))step='loads '+listText(list)+' with '+i+' seen and count '+count+', next load '+list[i]
    }
   }
  }
  const say=(name,fault)=>name+': '+(fault?'no, see '+fault:'no counterexample')+'. '
  put('InvOut',say('True at the start',start)+say('Kept by each turn',step)+say('Enough at the end',end)+
   (start||step||end?'This candidate cannot be used alone.':'This one survives all three questions.'))
 }
 function resetLoop(){
  turn=0
  bank('#rtInv',candidates.map(c=>c[0]),i=>{candidate=i;drawLoop()})
 }
 on('InvStep',()=>{turn=Math.min(loads.length,turn+1);drawLoop()})
 on('InvAll',judgeCandidate)
 on('InvReset',resetLoop)
 resetLoop()

 // Two threads, each taking two locks and then giving both back.
 const orders=[
  ['Thread 1: A then B. Thread 2: B then A',['AB','BA']],
  ['Both: A then B',['AB','AB']],
  ['Both: B then A',['BA','BA']]
 ]
 let order=0
 let position=[0,0]
 const program=who=>{
  const [first,second]=orders[order][1][who]
  return ['+'+first,'+'+second,'-'+second,'-'+first]
 }
 const held=(at,who)=>program(who).slice(0,at[who]).reduce((locks,act)=>act[0]==='+'?[...locks,act[1]]:locks.filter(lock=>lock!==act[1]),[])
 function canMove(at,who){
  const act=program(who)[at[who]]
  return Boolean(act)&&(act[0]==='-'||!held(at,1-who).includes(act[1]))
 }
 const moved=(at,who)=>at.map((step,i)=>i===who?step+1:step)
 const finished=at=>at[0]===4&&at[1]===4
 const stuck=at=>!finished(at)&&!canMove(at,0)&&!canMove(at,1)
 function stepText(at,who){
  const act=program(who)[at[who]]
  if(!act)return 'Finished'
  if(act[0]==='-')return 'Give back '+act[1]
  return (canMove(at,who)?'Take ':'Waits for ')+act[1]
 }
 function drawThreads(message){
  $('#rtThreads').innerHTML=[0,1].map(who=>'<tr><th scope="row">'+(who+1)+'</th><td>'+(held(position,who).join(', ')||'Nothing')+'</td><td>'+stepText(position,who)+'</td></tr>').join('')
  $('#rtMoveA').disabled=!canMove(position,0)
  $('#rtMoveB').disabled=!canMove(position,1)
  put('LockOut',message||(stuck(position)?'Deadlock. Each thread waits for the lock that the other one holds.':finished(position)?'Both threads have finished.':'Choose who moves next.'))
 }
 function moveThread(who){
  if(!canMove(position,who))return
  position=moved(position,who)
  drawThreads()
 }
 function searchSchedules(){
  const queue=[{at:[0,0],path:''}]
  const visited=new Set(['0,0'])
  let blocked=null
  for(let i=0;i<queue.length;i++){
   const {at,path}=queue[i]
   if(!blocked&&stuck(at))blocked=path
   for(const who of [0,1]){
    if(!canMove(at,who))continue
    const next=moved(at,who)
    if(visited.has(next.join()))continue
    visited.add(next.join())
    queue.push({at:next,path:path+(path?', ':'')+(who+1)})
   }
  }
  put('LockOut',queue.length+' states can be reached. '+(blocked===null
   ?'None of them is blocked.'+(order===2?' Both threads climb from level 1 to level 2, which Rattle’s rule forbids, although this small program is safe.':' Both threads go down from level 2 to level 1, as the rule asks.')
   :'Blocked after the moves of threads '+blocked+'.'))
 }
 function resetThreads(){
  position=[0,0]
  drawThreads('Nobody has moved yet.')
 }
 on('MoveA',()=>moveThread(0))
 on('MoveB',()=>moveThread(1))
 on('Search',searchSchedules)
 on('LockReset',()=>bank('#rtOrder',orders.map(o=>o[0]),i=>{order=i;resetThreads()}))
 $('#rtLockReset').click()

 // One function at six stages, simplified.
 const stages=[
  ['Source',['#[total]','pub fn middle(low: usize, high: usize) -> usize','    requires { low ≤ high }','    ensures { (low ≤ result) × (result ≤ high) }','{','    low + (high - low) / 2','}'],
   'The text that you write. The contract and the code stand together.'],
  ['Tree',['fn middle','  Add','    low','    Div','      Sub','        high','        low','      2'],
   'Brackets are gone, because the shape of the tree says what belongs together. Nobody has looked up any name or type yet.'],
  ['Typed body',['Add<usize>(','    local low: usize,','    Div<usize>(Sub<usize>(local high, local low), 2_usize)',')'],
   'Each name now points to its variable, and each operation has a type. The bare 2 has become a usize.'],
  ['MIR',['gap  = high - low        // goal: low ≤ high','half = gap / 2           // goal: 2 is not 0','sum  = low + half        // goal: low + half < 2^64','return sum               // goal: low ≤ sum ≤ high'],
   'One small step per line. Each step that could go wrong carries its goal, and the return carries the contract.'],
  ['MIR after the optimizer',['gap  = high - low','half = gap >> 1','sum  = low + half','return sum'],
   'Dividing an unsigned number by 2 is a shift by one bit. The pass that makes the change also has to show that the meaning stays the same.'],
  ['Machine instructions',['mov rax, rsi     ; high','sub rax, rdi     ; high - low','shr rax, 1       ; half','add rax, rdi     ; low + half','ret'],
   'Registers have replaced the names. No instruction tests for overflow, since the goals have shown that none can happen.']
 ]
 function resetStages(){
  put('StageText','Choose a stage.')
  put('StageNote','Six stages, from source to machine instructions.')
  bank('#rtStage',stages.map(s=>s[0]),i=>{
   put('StageText',stages[i][1].join('\n'))
   put('StageNote',(i+1)+' of 6. '+stages[i][2])
  },-1)
 }
 on('StageReset',resetStages)
 resetStages()
})();
