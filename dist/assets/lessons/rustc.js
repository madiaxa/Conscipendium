'use strict';
;(function(){
 const put=(k,t)=>{$('#rc'+k).textContent=t}
 const on=(k,fn)=>{$('#rc'+k).onclick=fn}

 // A small lexer. It joins signs as the second lexer of rustc does and keeps the longest match.
 const words='as async await break const continue crate dyn else enum extern false fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait true type unsafe use where while'.split(' ')
 const signs=['<<=','>>=','...','..=','=>','->','::','..','&&','||','==','!=','<=','>=','<<','>>','+=','-=','*=','/=','%=','^=','&=','|=']
 const shapes=[
  ['space',/^\s+/],
  ['comment',/^\/\/.*/],
  ['comment',/^\/\*[^]*?\*\//],
  ['text',/^(?:b|c)?"(?:\\[^]|[^"\\])*"/],
  ['open text',/^(?:b|c)?"[^]*/],
  ['character',/^b?'(?:\\[^'\\]*(?:\\|')?|[^'\\])'/],
  ['lifetime',/^'[\p{L}_][\p{L}\p{N}_]*/u],
  ['number',/^\d[\d_]*(?:\.\d[\d_]*|\.(?![.\p{L}_]))?(?:[eE][+-]?\d+)?[\p{L}\p{N}_]*/u],
  ['name',/^[\p{L}_][\p{L}\p{N}_]*/u]]
 function lex(text){
  const list=[]
  let at=0
  while(at<text.length){
   const rest=text.slice(at)
   let kind='',piece=''
   for(const [name,shape] of shapes){const hit=rest.match(shape);if(hit){kind=name;piece=hit[0];break}}
   if(!kind){
    piece=signs.find(s=>rest.startsWith(s))||String.fromCodePoint(rest.codePointAt(0))
    kind=/^[-+*\/%^!&|=<>@.,;:#$?~()[\]{}]/.test(piece)?'sign':'unknown'
   }
   if(kind==='name'&&words.includes(piece))kind='keyword'
   if(kind!=='space')list.push([kind,piece,at])
   at+=piece.length
  }
  return list
 }
 function showTokens(){
  const all=lex($('#rcLexIn').value),kept=all.filter(t=>t[0]!=='comment')
  $('#rcLexOut').innerHTML=all.map(([kind,piece])=>'<span class="rcChip'+(kind==='comment'?' rcGone':'')+'"><code>'+esc(piece)+'</code><small>'+kind+'</small></span>').join('')
  const odd=all.find(t=>t[0]==='open text'||t[0]==='unknown')
  put('LexRead',kept.length+(kept.length===1?' token':' tokens')+(all.length>kept.length?'. The comment is dropped.':'.')+(odd?(odd[0]==='unknown'?' The sign '+odd[1]+' has no meaning in Rust, and the lexer reports it.':' The quotation mark is never closed. The rest of the file would be read as text, so the lexer reports it.'):''))
 }
 const lines=['if r>>2 >= limit { total += r; }','let day=0..31; // January','let v: Vec<Vec<u32>>;',"fn f<'a>(c: &'a char) -> bool { *c == 'a' }"]
 $('#rcLexIn').oninput=showTokens
 bank('#rcLexPick',['A comparison','A range','Nested types','Apostrophes'],i=>{$('#rcLexIn').value=lines[i];showTokens()})

 // Type inference, one equation at a time.
 const puzzles=[
  ['let mut total = 0;\nfor &r in readings {\n    if r > limit { total += r; }\n}\ntotal   // the signature promises u32',[
   ['let mut total = 0','total: ?1, some integer type'],
   ['for &r in readings','r: u32'],
   ['r > limit','u32 with u32, allowed, gives bool'],
   ['total += r','both sides need one type, so ?1 = u32'],
   ['total is returned','u32 = u32, holds']],'total is a u32. The addition settled it, and the return type agrees.'],
  ['let mut total = 0;\nfor &r in readings {\n    if r > limit { total += r; }\n}\ntotal   // the signature promises u64',[
   ['let mut total = 0','total: ?1, some integer type'],
   ['for &r in readings','r: u32'],
   ['r > limit','u32 with u32, allowed, gives bool'],
   ['total += r','both sides need one type, so ?1 = u32'],
   ['total is returned','u64 = u32, impossible']],'Error E0308, mismatched types. The message points at the last line, because that is where two known types met and differed. The compiler suggests total.into().'],
  ['let n = 5;\nprintln!("{}", n);',[
   ['let n = 5','n: ?1, some integer type'],
   ['println!("{}", n)','?1 must be printable. Every integer type is.'],
   ['end of the body','?1 is still open, so the fallback applies']],'n is an i32. Nothing in the body asked for another integer type.'],
  ['let v = Vec::new();',[
   ['Vec::new()','a Vec<?1>, with any item type'],
   ['let v = …','v: Vec<?1>'],
   ['end of the body','?1 is still open and has no fallback']],'Error E0282, type annotations needed. Write let v: Vec<u32> = Vec::new(); or push an item, and the unknown is settled.']]
 let puzzle=0,known=0
 function infer(){
  const [code,rows,end]=puzzles[puzzle]
  put('InfCode',code)
  $('#rcInfRows').innerHTML=rows.slice(0,known).map(r=>'<tr><td><code>'+esc(r[0])+'</code></td><td>'+esc(r[1])+'</td></tr>').join('')||'<tr><td colspan="2">Nothing yet.</td></tr>'
  put('InfRead',known===rows.length?end:'Step '+known+' of '+rows.length+'. ?1 is '+(rows.slice(0,known).some(r=>r[1].includes('?1 = u32'))?'u32.':'unknown.'))
  $('#rcInfStep').disabled=known===rows.length
 }
 bank('#rcInfPick',['wet_total','Returning u64','A lone number','An empty list'],i=>{puzzle=i;known=0;infer()})
 on('InfStep',()=>{known++;infer()});on('InfBack',()=>{known=0;infer()})

 // The control-flow graph of wet_total. bb4 is unreachable and is left out of the drawing.
 const top32=4294967295
 const blocks={bb0:[236,34,'start'],bb1:[236,96,'iterator'],bb2:[236,158,'next reading'],bb3:[236,220,'Some, None?'],bb5:[236,282,'r > limit?'],bb7:[236,344,'add, check'],bb8:[68,344,'store'],bb6:[412,220,'return'],panic:[412,344,'overflow']}
 const roads=['M236 54V74','M236 116V136','M236 178V198','M236 240V260','M236 302V322','M318 220H350','M318 344H350','M154 344H132','M68 324V152H152','M154 282H112V166H152']
 const runs=[[[4,0,12],3],[[],3],[[top32,1],0]]
 let run=0,walk
 function begin(){walk={at:'bb0',next:0,total:0,sum:0,seen:{bb0:1},over:false,item:null}}
 function step(){
  const [data,limit]=runs[run],w=walk
  let to
  if(w.at==='bb0')to='bb1'
  else if(w.at==='bb1'||w.at==='bb8')to='bb2'
  else if(w.at==='bb2'){w.item=w.next<data.length?data[w.next++]:null;to='bb3'}
  else if(w.at==='bb3')to=w.item===null?'bb6':'bb5'
  else if(w.at==='bb5')to=w.item>limit?'bb7':'bb2'
  else if(w.at==='bb7'){
   if(w.total+w.item>top32)to='panic'
   else{w.total+=w.item;to='bb8'}
  }
  if(to){w.at=to;w.seen[to]=(w.seen[to]||0)+1}
  if(w.at==='bb6'||w.at==='panic')w.over=true
 }
 function graphView(){
  const [data,limit]=runs[run],w=walk
  $('#rcMirArt').innerHTML='<defs><marker id="rcTip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L8 4L0 8Z" fill="var(--muted)"/></marker></defs>'+roads.map(d=>'<path d="'+d+'" fill="none" stroke="var(--muted)" stroke-width="1.6" marker-end="url(#rcTip)"/>').join('')
   +Object.entries(blocks).map(([id,[x,y,text]])=>{
    const here=id===w.at
    const wide=x===236?164:124
    return '<rect x="'+(x-wide/2)+'" y="'+(y-20)+'" width="'+wide+'" height="40" rx="7" fill="var(--'+(here?'tint':'soft')+')" stroke="var(--'+(here?'red':'line')+')" stroke-width="'+(here?3:1.5)+'"/><text x="'+x+'" y="'+(y+6)+'" text-anchor="middle" font-size="16" fill="var(--ink)">'+(id==='panic'?'':id+' ')+text+'</text>'
   }).join('')
  const count=k=>w.seen[k]||0
  const now={bb0:'total is 0.',bb1:'The iterator stands before the first reading.',bb2:'The function next is called.',bb3:w.item===null?'The answer is None.':'The answer is Some with the reading '+commas(w.item||0)+'.',bb5:'The reading '+commas(w.item||0)+' is compared with the limit '+limit+'.',bb7:'The sum is worked out together with a flag for overflow.',bb8:'The flag is false, so total becomes '+commas(w.total)+'.',bb6:'The result is '+commas(w.total)+'.',panic:'The sum does not fit in a u32. The assertion fails and the function panics.'}[w.at]
  put('MirRead',(w.at==='panic'?'Panic':w.at)+'. '+now+' Visits so far: bb5 '+count('bb5')+', bb7 '+count('bb7')+'.'+(w.over?' The walk is over.':''))
  $('#rcMirStep').disabled=w.over
 }
 bank('#rcMirPick',['4, 0, 12 with limit 3','No readings','4,294,967,295 and 1 with limit 0'],i=>{run=i;begin();graphView()})
 on('MirStep',()=>{step();graphView()});on('MirBack',()=>{begin();graphView()})

 // Each program was compiled with rustc 1.100.1. The third entry lists the lines on which the loan is in force.
 const loans=[
  ['let first = &v[0];\nprintln!("{first}");\nv.push(9);',1,[0,1],'The last use of first is on line 2. On line 3 no point needs the loan any more.'],
  ['let first = &v[0];\nif show {\n    println!("{first}");\n} else {\n    v.push(9);\n}',1,[0,1,2],'The use and the push lie on different paths. From the else branch no use of first can be reached, so the loan is not in force there.'],
  ['let mut first = &v[0];\nprintln!("{first}");\nv.push(9);\nfirst = &v[0];\nprintln!("{first}");',1,[0,1,3,4],'Two loans with a gap between them. After line 2 the old reference is never read again, because line 4 gives first a new one.'],
  ['let first = &v[0];\nfor _ in 0..2 {\n    println!("{first}");\n    v.push(9);\n}',0,[0,1,2,3],'Error E0502. After the push the loop may go around again and print first. The use stands above the push in the text, and it still lies ahead on the map.'],
  ['let first = v[0];\nv.push(9);\nprintln!("{first}");',1,[],'There is no reference. A u32 is copied out of the list, so no loan exists.'],
  ['// Guard holds a reference and has its own drop\nlet first = Guard(&v[0]);\nv.push(9);',0,[1,2],'Error E0502. At the end of the function the cleanup code of Guard runs, and it may read the reference. That hidden use keeps the loan in force.']]
 bank('#rcBorPick',['Use, then push','Two branches','A new reference','In a loop','Without &','With cleanup'],i=>{
  const [code,ok,held,why]=loans[i],rows=code.split('\n')
  const draw=marks=>put('BorCode',rows.map((l,k)=>(marks&&held.includes(k)?'● ':'  ')+(k+1)+'  '+l).join('\n'))
  draw(false);put('BorRead','Accepted or refused?')
  bank('#rcBorAsk',['Accepted','Refused'],j=>{draw(true);put('BorRead',((j===0)===!!ok?'Yes. ':'Not quite. ')+(ok?'Accepted. ':'Refused. ')+why)},-1)
 })

 // Measured with rustc 1.100.1 and its attribute rustc_clean. Columns: signature, types, optimized MIR.
 const small='pub fn total(readings: &[u32]) -> u32 { … t }\npub fn mean(readings: &[u32]) -> u32 { (total(readings) / 7) as u32 }\npub fn days(readings: &[u32]) -> usize { readings.len() }'
 const edits=[
  [small.replace('pub fn total','// the wet days only\npub fn total'),['000','000','000'],'Nothing. The text of the file changed, so it was read again. The answers about each function came out the same.'],
  [small.replace('… t }','… t + 1 }'),['011','000','000'],'Only total. Its signature is the same, so the answers about mean are still good, although mean calls total.'],
  [small.replace('-> u32 { … t }','-> u64 { … t }'),['111','011','000'],'total and its caller. mean asked for the signature of total, and that answer is new. days never asked, so it is left alone.']]
 bank('#rcIncPick',['Add a comment','Change the body of total','Change the return type of total'],i=>{
  const [code,marks,why]=edits[i]
  put('IncCode',code)
  $('#rcIncRows').innerHTML=['total','mean','days'].map((name,k)=>'<tr><th scope="row"><code>'+name+'</code></th>'+[...marks[k]].map(m=>'<td'+(m==='1'?' class="rcRed"':'')+'>'+(m==='1'?'● new':'same')+'</td>').join('')+'</tr>').join('')
  put('IncRead',why)
 },1)

 // Real output of rustc 1.100.1 for wet_total, displayed with objdump.
 const levels=[["0", "  0  sub     $0x28,%rsp\n  4  mov     %edx,0x8(%rsp)\n  8  movl    $0x0,0xc(%rsp)\n 10  call    *0x0(%rip)\n 16  mov     %rax,0x10(%rsp)\n 1b  mov     %rdx,0x18(%rsp)\n 20  lea     0x10(%rsp),%rdi\n 25  call    *0x0(%rip)\n 2b  mov     %rax,0x20(%rsp)\n 30  mov     0x20(%rsp),%rdx\n 35  mov     $0x1,%eax\n 3a  xor     %ecx,%ecx\n 3c  cmp     $0x0,%rdx\n 40  cmove   %rcx,%rax\n 44  test    $0x1,%rax\n 4a  je      61\n 4c  mov     0x8(%rsp),%ecx\n 50  mov     0x20(%rsp),%rax\n 55  mov     (%rax),%eax\n 57  mov     %eax,0x4(%rsp)\n 5b  cmp     %ecx,%eax\n 5d  ja      6a\n 5f  jmp     20\n 61  mov     0xc(%rsp),%eax\n 65  add     $0x28,%rsp\n 69  ret\n 6a  mov     0x4(%rsp),%edx\n 6e  mov     0xc(%rsp),%ecx\n 72  mov     %ecx,%eax\n 74  add     %edx,%eax\n 76  mov     %eax,(%rsp)\n 79  cmp     %ecx,%eax\n 7b  jb      86\n 7d  mov     (%rsp),%eax\n 80  mov     %eax,0xc(%rsp)\n 84  jmp     20\n 86  lea     0x0(%rip),%rdi\n 8d  call    *0x0(%rip)"], ["s", "  0  test    %rsi,%rsi\n  3  je      28\n  5  shl     $0x2,%rsi\n  9  xor     %ecx,%ecx\n  b  xor     %r8d,%r8d\n  e  xor     %eax,%eax\n 10  mov     (%rdi,%r8,1),%r9d\n 14  cmp     %edx,%r9d\n 17  cmovbe  %ecx,%r9d\n 1b  add     %r9d,%eax\n 1e  add     $0x4,%r8\n 22  cmp     %r8,%rsi\n 25  jne     10\n 27  ret\n 28  xor     %eax,%eax\n 2a  ret"], ["z", "  0  shl     $0x2,%rsi\n  4  xor     %ecx,%ecx\n  6  xor     %r8d,%r8d\n  9  xor     %eax,%eax\n  b  cmp     %r8,%rsi\n  e  je      24\n 10  mov     (%rdi,%r8,1),%r9d\n 14  cmp     %edx,%r9d\n 17  cmovbe  %ecx,%r9d\n 1b  add     %r9d,%eax\n 1e  add     $0x4,%r8\n 22  jmp     b\n 24  ret"], ["3", "  0  test    %rsi,%rsi\n  3  je      d4\n  9  lea     0x0(,%rsi,4),%r9\n 11  add     $0xfffffffffffffffc,%r9\n 15  xor     %ecx,%ecx\n 17  mov     $0x0,%eax\n 1c  mov     %rdi,%r8\n 1f  cmp     $0x1c,%r9\n 23  jb      bb\n 29  shr     $0x2,%r9\n 2d  inc     %r9\n 30  mov     %r9,%r10\n 33  and     $0xfffffffffffffff8,%r10\n 37  lea     (%rdi,%r10,4),%r8\n 3b  movd    %edx,%xmm0\n 3f  pshufd  $0x0,%xmm0,%xmm1\n 44  pxor    %xmm0,%xmm0\n 48  xor     %eax,%eax\n 4a  movdqa  0x0(%rip),%xmm2\n 52  pxor    %xmm2,%xmm1\n 56  pxor    %xmm3,%xmm3\n 5a  nopw    0x0(%rax,%rax,1)\n 60  movdqu  (%rdi,%rax,4),%xmm4\n 65  movdqu  0x10(%rdi,%rax,4),%xmm5\n 6b  movdqa  %xmm4,%xmm6\n 6f  pxor    %xmm2,%xmm6\n 73  pcmpgtd %xmm1,%xmm6\n 77  movdqa  %xmm5,%xmm7\n 7b  pxor    %xmm2,%xmm7\n 7f  pcmpgtd %xmm1,%xmm7\n 83  pand    %xmm4,%xmm6\n 87  paddd   %xmm6,%xmm3\n 8b  pand    %xmm5,%xmm7\n 8f  paddd   %xmm7,%xmm0\n 93  add     $0x8,%rax\n 97  cmp     %rax,%r10\n 9a  jne     60\n 9c  paddd   %xmm3,%xmm0\n a0  pshufd  $0xee,%xmm0,%xmm1\n a5  paddd   %xmm0,%xmm1\n a9  pshufd  $0x55,%xmm1,%xmm0\n ae  paddd   %xmm1,%xmm0\n b2  movd    %xmm0,%eax\n b6  cmp     %r10,%r9\n b9  je      d3\n bb  lea     (%rdi,%rsi,4),%rsi\n bf  nop\n c0  mov     (%r8),%edi\n c3  add     $0x4,%r8\n c7  cmp     %edx,%edi\n c9  cmovbe  %ecx,%edi\n cc  add     %edi,%eax\n ce  cmp     %rsi,%r8\n d1  jne     c0\n d3  ret\n d4  xor     %eax,%eax\n d6  ret"]]
 const about={0:['Level 0',147,'Every variable has a place in memory, marked by (%rsp). The two calls go to into_iter and next, which have code of their own that is not counted here.','207'],s:['Level s, small',43,'No calls are left, and the if has become cmovbe, a move that happens only under a condition.','39'],z:['Level z, smallest',37,'Shorter ways to write the same steps save six bytes. The loop does the same work as at level s.','39'],3:['Level 3, fast',215,'The registers called xmm hold four readings each. The loop from 60 to 9a handles eight readings per round, and the loop from c0 to d1 handles the rest.','8.8']}
 bank('#rcOptPick',levels.map(l=>about[l[0]][0]),i=>{
  const [key,code]=levels[i],[name,size,why,time]=about[key]
  put('OptCode',code)
  $('#rcOptArt').innerHTML=levels.map((l,k)=>{
   const [n,s]=about[l[0]],y=12+k*38
   return '<text x="0" y="'+(y+19)+'" font-size="15" fill="var(--ink)">'+n+'</text><rect x="150" y="'+y+'" width="'+(s*1.7)+'" height="26" rx="3" fill="var(--'+(k===i?'red':'neg')+')" opacity="'+(k===i?1:.45)+'"/><text x="'+(158+s*1.7)+'" y="'+(y+19)+'" font-size="15" fill="var(--ink)">'+s+' bytes</text>'
  }).join('')
  put('OptRead',name+' gives '+size+' bytes. '+why+' On the test machine a list of 100,000 readings took about '+time+' microseconds.')
 },1)

 // The encoding of an x86-64 instruction on two 32-bit registers.
 const names=['eax','ecx','edx','ebx','esp','ebp','esi','edi','r8d','r9d','r10d','r11d','r12d','r13d','r14d','r15d']
 const ops=[['add',1],['sub',41],['cmp',57],['mov',137]]
 const hex=n=>n.toString(16).padStart(2,'0'),bits=(n,k)=>n.toString(2).padStart(k,'0')
 function encode(code,from,to){
  const rex=64|(from>>3)<<2|to>>3
  return [...(rex>64?[rex]:[]),code,192|(from&7)<<3|to&7]
 }
 let op=0,from=2,to=9
 function assemble(){
  const [name,code]=ops[op],bytes=encode(code,from,to),modrm=bytes[bytes.length-1]
  const cell=(value,text)=>'<span class="rcChip"><code>'+value+'</code><small>'+text+'</small></span>'
  $('#rcEncBits').innerHTML=(bytes.length>2?cell(hex(bytes[0])+' = 0100 0'+(from>>3)+'0'+(to>>3),'REX prefix'):'')+cell(hex(code),'opcode, '+name)+cell(hex(modrm)+' = 11 '+bits(from&7,3)+' '+bits(to&7,3),'ModRM')
  put('EncRead',name+' %'+names[from]+',%'+names[to]+' is '+bytes.map(hex).join(' ')+'. '+(bytes.length>2?'A register from 8 up is involved, so the prefix supplies the missing fourth bit.':'Both numbers are below 8, so three bits are enough and there is no prefix.'))
 }
 bank('#rcEncOp',ops.map(o=>o[0]),i=>{op=i;assemble()},2);op=2
 sliders('#rcEncVars',[['Source register (number)',0,15,1,2],['Destination register (number)',0,15,1,9]],(a,b)=>{from=a;to=b;assemble()})

 // The gap in hello::main. S + A - P with A = -4.
 function gap(s,p){
  const value=s-4-p,raw=value>>>0
  return [value,[0,8,16,24].map(k=>hex(raw>>>k&255)).join(' ')]
 }
 sliders('#rcRelVars',[['Address of the text, S',1024,201024,4,19904],['Address of the gap, P',1024,201024,4,84948]],(s,p)=>{
  const [value,bytes]=gap(s,p)
  put('RelRead',commas(s)+' − 4 − '+commas(p)+' = '+(value<0?'−':'')+commas(Math.abs(value))+'. Stored as '+bytes+'. The text lies '+(value<0?'before':'after')+' the instruction.')
 })

 const faults=[
  ['Who objects?',4,'The names and types are right. Only the order of events is wrong, a use after a move, and that needs the map of paths. (E0382)','fn f(name: String) -> usize {\n    drop(name);\n    name.len()\n}'],
  ['Who objects?',0,'Matching brackets needs only the tokens. The compiler never reaches the question of what day means.','fn f(day: u32) -> u32 {\n    let next = (day + 1;\n    next\n}'],
  ['Who objects?',6,'The program is correct Rust. It promises that read_gauge exists somewhere, and only the linker looks for it.','unsafe extern "C" { fn read_gauge() -> u32; }\nfn main() {\n    println!("{}", unsafe { read_gauge() });\n}'],
  ['Who objects?',2,'Both names are known. To see the mistake you must know that one side is a u32 and the other a text. (E0308)','fn f(limit: u32) -> bool {\n    limit > "four"\n}'],
  ['Who objects?',5,'The types are right, since 3 is a proper index. The compiler has to work out the constant to find that the list ends at 2. (E0080)','const DAYS: [u32; 3] = [4, 0, 12];\npub const LAST: u32 = DAYS[3];'],
  ['Who objects?',1,'The sentence is well formed, and no definition of totl exists. No type is needed to see that. (E0425)','fn total() -> u32 { 4 }\nfn f() -> u32 { totl() }'],
  ['Who objects?',3,'Each arm has the right type. That Snow is missing is noticed when the compiler checks whether the patterns are complete. (E0004)','enum Sky { Clear, Rain, Snow }\nfn drops(sky: Sky) -> bool {\n    match sky {\n        Sky::Clear => false,\n        Sky::Rain => true,\n    }\n}']]
 askSeries('rcStage',faults.map(f=>f.slice(0,3)),['Parser','Names','Type check','Pattern check','Borrow check','Interpreter','Linker'],'Choose the first stage that can know.',i=>put('StageCode',faults[i][3]))
})();
