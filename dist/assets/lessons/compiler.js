'use strict';
;(function(){
 function scanStates(){
  const s=$('#cxScanText').value,out=[];let state='START',count=0,bad=0
  for(const ch of s){
   const kind=/[a-z]/.test(ch)?'WORD':/[0-9]/.test(ch)?'NUMBER':/\s/.test(ch)?'START':/[=;()+*]/.test(ch)?'SYMBOL':'ERROR'
   if(kind==='ERROR'){out.push((ch+'   ERROR    unknown character'));bad=1;break}
   const begins=kind==='SYMBOL'||(kind!=='START'&&kind!==state);if(begins)count++
   out.push((ch===' '?'␣':ch)+'   '+kind.padEnd(8)+(begins?' token '+count+' begins':''));state=kind
  }
  $('#cxScanLog').textContent=out.join('\n')||'Nothing to scan.'
  $('#cxScanRead').textContent=bad?'The scanner stops. It never skips a character that it does not know.':count+(count===1?' token':' tokens')+', and then the special END token.'
 }
 $('#cxScanText').oninput=scanStates;scanStates()

 const programs=[['2 + 3 * 4','2 3 4 * +'],['(2 + 3) * 4','2 3 + 4 *'],['1 + (2 + (3 + 4))','1 2 3 4 + + +']];let which=0,at=0
 function drawStack(){
  const code=programs[which][1].split(' '),pile=[];let deepest=0
  for(let i=0;i<at;i++){const c=code[i];if(/\d/.test(c))pile.push(+c);else{const b=pile.pop(),a=pile.pop();pile.push(c==='+'?a+b:a*b)}deepest=Math.max(deepest,pile.length)}
  $('#cxStack').innerHTML=svgTag(30,34,'Code','muted')+code.map((c,i)=>'<rect x="'+(30+i*52)+'" y="48" width="44" height="40" fill="var(--soft)" stroke="var(--'+(i===at-1?'red':'line')+')" stroke-width="'+(i===at-1?3:1.5)+'"/>'+svgTag(52+i*52,74,c,i<at?'muted':'ink','middle')).join('')+svgTag(470,34,'Pile','muted')+svgSeg(460,240,590,240,'ink',3)+pile.map((v,i)=>'<rect x="470" y="'+(198-i*44)+'" width="110" height="38" fill="var(--soft)" stroke="var(--neg)" stroke-width="2"/>'+svgTag(525,223-i*44,String(v),'ink','middle')).join('')
  $('#cxStackRead').textContent=at===0?programs[which][0]+' in postfix form. The pile is empty.':at===code.length?'Finished. The answer is '+pile[0]+'.':'After '+code[at-1]+' the pile holds, from the bottom, '+pile.join(', ')+'.'
  $('#cxStackStep').disabled=at===code.length
 }
 bank('#cxStackPick',programs.map(p=>p[0]),i=>{which=i;at=0;drawStack()})
 $('#cxStackStep').onclick=()=>{at++;drawStack()};$('#cxStackBack').onclick=()=>{at=0;drawStack()}

 const lives=[['a',0,9],['b',1,4],['c',2,6],['d',3,5],['e',6,8],['f',7,9]]
 sliders('#cxRegVars',[['Registers',1,5,1,3]],n=>{
  const place={};let active=[]
  const free=()=>[...Array(n).keys()].find(r=>!active.some(v=>place[v[0]]===r))
  for(const v of lives){
   active=active.filter(w=>w[2]>v[1])
   if(active.length<n){place[v[0]]=free();active.push(v)}
   else{const last=active.reduce((p,q)=>q[2]>p[2]?q:p);if(last[2]>v[2]){place[v[0]]=place[last[0]];place[last[0]]=null;active=active.filter(w=>w!==last);active.push(v)}else place[v[0]]=null}
  }
  const X=t=>90+t*54
  $('#cxReg').innerHTML=[...Array(10).keys()].map(t=>svgSeg(X(t),20,X(t),250,'line',1)+svgTag(X(t),272,String(t),'muted','middle')).join('')+lives.map(([k,a,b],i)=>{const m=place[k]===null,y=26+i*38;return svgTag(40,y+20,k,'ink')+'<rect x="'+X(a)+'" y="'+y+'" width="'+(X(b)-X(a))+'" height="28" fill="var(--'+(m?'red':'neg')+')" opacity=".3" stroke="var(--'+(m?'red':'neg')+')"'+(m?' stroke-dasharray="6 5"':'')+'/>'+svgTag((X(a)+X(b))/2,y+20,m?'memory':'R'+place[k],'ink','middle')}).join('')
  const spilled=lives.filter(v=>place[v[0]]===null).map(v=>v[0])
  $('#cxRegRead').textContent=spilled.length?'Sent to memory: '+spilled.join(', ')+'. Each use of such a value costs an extra load.':'Every value has a register. '+(n>4?'One register is never used, because at most four values are live at once.':'Between times 3 and 4, four values are live at once, so three registers could not be enough.')
 })

 sliders('#cxFrameVars',[['Start with n',1,5,1,4],['Step',1,10,1,3]],(n,s)=>{
  const step=Math.min(s,2*n),open=step<=n?step:2*n-step,fact=k=>k<=1?1:k*fact(k-1);let g=svgSeg(180,270,440,270,'ink',3)
  for(let i=0;i<open;i++)g+='<rect x="190" y="'+(222-i*48)+'" width="240" height="42" fill="var(--soft)" stroke="var(--'+(i===open-1?'red':'line')+')" stroke-width="'+(i===open-1?3:1.5)+'"/>'+svgTag(310,248-i*48,'f('+(n-i)+')   n = '+(n-i),'ink','middle')
  $('#cxFrame').innerHTML=g+svgTag(20,248,'Oldest call','muted')
  $('#cxFrameRead').textContent=(step<=n?'Step '+step+'. f('+(n-step+1)+') is called and receives its own frame. '+open+(open===1?' call is':' calls are')+' unfinished.':'Step '+step+'. f('+(step-n)+') returns '+fact(step-n)+' and its frame is removed. '+(open?'The caller multiplies this by '+(step-n+1)+'.':'The pile is empty and the result is '+fact(n)+'.'))+(s>2*n?' This calculation ends at step '+2*n+'.':'')
 })

 sliders('#cxJitVars',[['Time to translate (ms)',1,60,1,20],['One interpreted pass (ns)',40,200,10,100],['One translated pass (ns)',5,40,5,10]],(C,a,b)=>{
  const even=a>b?C*1e6/(a-b):null,top=800,ymax=Math.max(a,b*1+C/ .8)*.8*1.08
  plotChart('#cxJit',[['Interpreted',[[0,0],[top,top*a/1000]],'red'],['Translated',[[0,C],[top,C+top*b/1000]],'neg']],[0,top,0,ymax],'Passes (thousands)','Total time (ms)',even&&even/1000<=top?[[even/1000,even*a/1e6,'','ink']]:[])
  $('#cxJitRead').textContent=even?'Translation pays after about '+commas(Math.round(even/1000)*1000)+' passes. After 800,000 passes the interpreter has used '+round(.8*a,0)+' ms and the translated code '+round(C+.8*b,0)+' ms, translation included.':'The translated code is no faster, so translation never pays.'
 })
 practice('#cxPractice',[
  ['How many tokens does let rate = 13 + x; contain, without END?','tokens',7,.01,'Count names, numbers and symbols.','let, rate, =, 13, +, x and ; make 7.'],
  ['Evaluate the postfix code 6 2 3 + *.','',30,.01,'The plus acts first.','2 + 3 = 5 and 6 × 5 = 30.'],
  ['In the byte language, what is 200 + 100?','',44,.01,'Subtract 256.','300 − 256 = 44.'],
  ['Encode ADDI R0, 7. Its action is 5 and k is 7. Give the word as a decimal number.','',20487,.5,'Multiply the action by 4,096.','5 × 4,096 + 0 + 0 + 7 = 20,487, which is 5007 in hexadecimal.'],
  ['Encode LD R1 from location 33. The action is 7 and d is 1.','',29729,.5,'Add d × 1,024.','7 × 4,096 + 1,024 + 33 = 29,729, or 7421 in hexadecimal.'],
  ['Translation costs 9 ms. A pass costs 100 ns interpreted and 10 ns translated. After how many passes does it pay?','passes',100000,1,'Convert 9 ms to nanoseconds.','9,000,000 / 90 = 100,000.'],
  ['A loop runs while R0 is not zero. It starts at 6 and adds 254 in each round, in byte arithmetic. How many rounds does it make?','rounds',3,.01,'Adding 254 is the same as subtracting 2.','6, 4, 2, 0. Three rounds bring the register to zero.'],
  ['An array of 8 numbers starts at address 200, and each number takes 4 cells. What is the address of element 5?','',220,.01,'Multiply the index by the size.','200 + 5 × 4 = 220.'],
  ['A linker places a file of 40 words first and a second file after it. A function begins at word 12 of the second file. What is its final address?','',52,.01,'The second file begins at word 40.','40 + 12 = 52.'],
  ['A run of 1,024 steps is right at the start and wrong at the end. How many looks find the first wrong step by halving?','looks',10,.01,'How often can you halve 1,024 before one step is left?','2 multiplied by itself ten times is 1,024.'],
  ['How many frames are on the pile at the deepest point of f(6)?','frames',6,.01,'One for each n from 6 to 1.','f(6), f(5), f(4), f(3), f(2) and f(1).']
 ])
})();
;(function(){
// BEGIN CORE
// The scanner always consumes a character or reports its position.
function scan(source) {
  if (source.length > 500) throw Error('Use at most 500 characters.')
  const tokens = []
  for (let i = 0; i < source.length;) {
    const match = /^\s+|^[a-z]+|^[0-9]+|^[=;()+*]/.exec(source.slice(i))
    if (!match) throw Error('Unknown character at ' + (i+1))
    const word = match[0]
    if (!/^\s/.test(word)) tokens.push({word, at:i+1})
    i += word.length
  }
  tokens.push({word:'END', at:source.length+1})
  return tokens
}
function parse(tokens) {
  let i = 0
  const peek = () => tokens[i].word
  const fail = what => { throw Error('Expected '+what+' at '+tokens[i].at+', found '+peek()) }
  function take(word) {
    if (peek() !== word) fail(word)
    return tokens[i++]
  }
  function name() {
    if (!/^[a-z]+$/.test(peek()) || ['let','return'].includes(peek())) fail('a name')
    return tokens[i++]
  }
  function atom() {
    if (peek() === '(') {
      take('(')
      const tree = sum()
      take(')')
      return tree
    }
    if (/^[0-9]/.test(peek())) {
      const t = tokens[i++]
      if (+t.word > 255) throw Error('Number exceeds 255 at '+t.at)
      return {op:'number', value:+t.word}
    }
    return {op:'read', token:name()}
  }
  function product() {
    let left = atom()
    while (peek() === '*') {
      take('*')
      left = {op:'*', left, right:atom()}
    }
    return left
  }
  function sum() {
    let left = product()
    while (peek() === '+') {
      take('+')
      left = {op:'+', left, right:product()}
    }
    return left
  }
  const lines = []
  while (peek() === 'let') {
    take('let')
    const target = name()
    take('=')
    lines.push({target, tree:sum()})
    take(';')
  }
  take('return')
  lines.push({tree:sum()})
  take(';')
  take('END')
  return lines
}
// Resolve each use to a byte address and optionally fold literal subtrees.
function lower(lines, optimize) {
  const names = new Map([['input',0]])
  let next = 33
  function visit(t) {
    if (t.op === 'read') {
      const {word,at} = t.token
      if (!names.has(word)) throw Error('Unknown name '+word+' at '+at)
      return {op:'load', addr:names.get(word)}
    }
    if (t.op === 'number') return t
    const left = visit(t.left), right = visit(t.right)
    if (optimize && left.op === 'number' && right.op === 'number') {
      const a = left.value, b = right.value
      return {op:'number', value:(t.op === '+' ? a+b : a*b) % 256}
    }
    return {op:t.op, left, right}
  }
  const ir = lines.map(({target,tree}) => {
    const expr = visit(tree)
    if (!target) return {addr:32, expr}
    if (names.has(target.word)) throw Error('Duplicate name at '+target.at)
    names.set(target.word,next)
    return {addr:next++, expr}
  })
  return {ir, next}
}
function emit({ir,next}, optimize) {
  const words = []
  function put(op,d=0,s=0,k=0) {
    if (k > 255) throw Error('Out of data memory')
    words.push((op<<12) | (d<<10) | (s<<8) | k)
  }
  // Leave the result in R0. Memory below slot must survive.
  function gen(t,slot) {
    if (t.op === 'load') return put(7,0,0,t.addr)
    if (t.op === 'number') return put(1,0,0,t.value)
    gen(t.left,slot)
    if (optimize && t.op === '+' && t.right.op === 'number')
      return put(5,0,0,t.right.value)
    if (optimize && t.op === '*' && t.right.value === 5) {
      put(2,1,0)
      put(3,0,0,2)
      return put(4,0,1)
    }
    put(6,0,0,slot)
    gen(t.right,slot+1)
    put(7,1,0,slot)
    put(t.op === '+' ? 4 : 8,0,1)
  }
  for (const {addr,expr} of ir) {
    gen(expr,next)
    put(6,0,0,addr)
  }
  put(15)
  return words
}
function compile(source,optimize=true) {
  const tokens = scan(source)
  const lines = parse(tokens)
  const plan = lower(lines,optimize)
  const words = emit(plan,optimize)
  return {tokens,lines,plan,words}
}
function machine(words,input) {
  const r = new Uint8Array(4), mem = new Uint8Array(256)
  mem[0] = input
  const cpu = {r,mem,pc:0,halt:false}
  cpu.step = function() {
    if (cpu.halt) return
    const w = words[cpu.pc++]
    const op = w>>>12, d = (w>>>10)&3, s = (w>>>8)&3, k = w&255
    switch (op) {
      case 1: r[d] = k; break
      case 2: r[d] = r[s]; break
      case 3: r[d] <<= k; break
      case 4: r[d] += r[s]; break
      case 5: r[d] += k; break
      case 6: mem[k] = r[s]; break
      case 7: r[d] = mem[k]; break
      case 8: r[d] *= r[s]; break
      case 15: cpu.halt = true; break
      default: throw Error('Unknown opcode')
    }
  }
  return cpu
}
// END CORE
$('#ccDownload').href='data:text/javascript;charset=utf-8,'+encodeURIComponent($('#ccCore').textContent+'\n'+$('#ccExample').textContent+'\n')
function describe(w){
 const op=w>>>12,d='R'+((w>>>10)&3),s='R'+((w>>>8)&3),k=w&255
 return ['','LDI '+d+', '+k,'MOV '+d+', '+s,'SHL '+d+', '+k,'ADD '+d+', '+s,'ADDI '+d+', '+k,'ST '+s+', ['+k+']','LD '+d+', ['+k+']','MUL '+d+', '+s][op]||'HALT'
}
function fmt(t){
 if(t.op==='read')return t.token.word
 if(t.op==='load')return '['+t.addr+']'
 if(t.op==='number')return String(t.value)
 return '('+fmt(t.left)+' '+t.op+' '+fmt(t.right)+')'
}
const source=$('#ccSource'),opt=$('#ccOpt'),read=$('#ccRead'),listing=$('#ccWords')
let input=13,program,cpu,last
function show(){
 const {pc,r,mem,halt}=cpu
 const start=Math.max(0,Math.min(pc-3,program.words.length-10))
 listing.textContent=program.words.slice(start,start+10).map((w,i)=>{
  const n=i+start
  return (pc===n?'→ ':'  ')+String(n).padStart(3)+'  '+w.toString(16).padStart(4,'0').toUpperCase()+'  '+describe(w)
 }).join('\n')
 read.textContent=(last||'Ready')+' · '+(halt?'Halted':'Next word '+pc)+' · '+Array.from(r,(v,i)=>'R'+i+' = '+v).join(' · ')+' · Output [32] = '+mem[32]
 $('#ccRun').disabled=$('#ccStep').disabled=halt
}
function restart(){
 if(!program)return
 last=''
 cpu=machine(program.words,input)
 show()
}
function build(){
 try{
  program=compile(source.value,opt.checked)
  $('#ccStages').textContent='Tokens\n'+program.tokens.map(t=>t.word).join(' ')+'\n\nGrouping\n'+program.lines.map(l=>(l.target?.word||'return')+' ← '+fmt(l.tree)).join('\n')+'\n\nAfter resolving names\n'+program.plan.ir.map(l=>'['+l.addr+'] ← '+fmt(l.expr)).join('\n')+'\n\n'+program.words.length+' words · address, code, instruction'
  restart()
 }catch(e){
  program=cpu=null
  $('#ccStages').textContent=listing.textContent=''
  read.textContent=e.message
  $('#ccStep').disabled=$('#ccRun').disabled=true
 }
}
function step(){
 const w=program.words[cpu.pc]
 cpu.step()
 last=describe(w)+(w>>>12===6?' wrote '+cpu.mem[w&255]:'')
}
$('#ccStep').onclick=()=>{step();show()}
$('#ccRun').onclick=()=>{while(!cpu.halt)step();show()}
$('#ccReset').onclick=restart
$('#ccBuild').onclick=build
source.oninput=opt.onchange=build
sliders('#ccInput',[['Input byte',0,255,1,13]],v=>{input=v;restart()})
source.value='let x = input;\nreturn x * 5 + 7;'
build()
practice('#ccQuiz',[['For input 80, what does the original program store at 32?','bytes (0 to 255)',151,0,'Keep only the remainder after division by 256.','407 − 256 = 151.']])
// The larger compiler, its assembler, its machine and its interpreter. The text of this function is the listing on the page.
function larger(){
// BEGIN LARGER
// Names for operations. The number is the first hexadecimal digit of a word.
const CODES = {LDI:1, MOV:2, SHL:3, ADD:4, ADDI:5, ST:6, LD:7, MUL:8,
  SUB:9, JMP:10, CALL:10, RET:10, JNZ:11, LT:12, LDX:13, STX:14, HALT:15}
const pack = (name, d=0, s=0, k=0) => {
  const kind = name === 'CALL' ? 1 : name === 'RET' ? 2 : d
  return CODES[name]<<12 | kind<<10 | s<<8 | k&255
}
// Pass 1 gives every label an address. Pass 2 replaces labels and packs words.
function assemble(text) {
  const lines = [], labels = new Map()
  text.split('\n').forEach((raw,i) => {
    let code = raw.split('#')[0].trim()
    const label = /^([a-z]\w*):/.exec(code)
    if (label) {
      if (labels.has(label[1])) throw Error('Line '+(i+1)+': '+label[1]+' appears twice')
      labels.set(label[1], lines.length)
      code = code.slice(label[0].length).trim()
    }
    if (code) lines.push({code, row:i+1})
  })
  if (lines.length > 256) throw Error('More than 256 words')
  const words = lines.map(({code,row}) => {
    const [name,...args] = code.replace(/[,[\]+]/g,' ').trim().split(/\s+/)
    const fail = what => { throw Error('Line '+row+': '+what) }
    const reg = a => /^R[0-3]$/.test(a) ? +a[1] : fail('expected R0 to R3, found '+(a || 'nothing'))
    const num = a => {
      const n = labels.has(a) ? labels.get(a) : /^\d+$/.test(a) ? +a : fail('unknown label or number '+(a || ''))
      return n < 256 ? n : fail(a+' does not fit in a byte')
    }
    const forms = {
      LDI:'dk', ADDI:'dk', SHL:'dk', LD:'dk', JNZ:'dk',
      MOV:'ds', ADD:'ds', SUB:'ds', MUL:'ds', LT:'ds',
      ST:'sk', JMP:'k', CALL:'k', RET:'', HALT:'', LDX:'dsk', STX:'sdk'}
    if (!(name in forms)) fail('unknown instruction '+name)
    if (args.length !== forms[name].length) fail(name+' needs '+forms[name].length+' operands')
    const f = {}
    ;[...forms[name]].forEach((slot,i) => { f[slot] = slot === 'k' ? num(args[i]) : reg(args[i]) })
    return pack(name, f.d, f.s, f.k)
  })
  return {words, labels, rows:lines.map(l => l.row)}
}
function machine(words, input) {
  const r = new Uint8Array(4), mem = new Uint8Array(256)
  mem[0] = input
  const cpu = {r, mem, pc:0, halt:false, steps:0}
  cpu.step = function() {
    if (cpu.halt) return
    if (cpu.pc >= words.length) throw Error('No instruction at word '+cpu.pc)
    const w = words[cpu.pc++]
    const op = w>>>12, d = w>>>10&3, s = w>>>8&3, k = w&255
    cpu.steps++
    switch (op) {
      case 1: r[d] = k; break
      case 2: r[d] = r[s]; break
      case 3: r[d] <<= k; break
      case 4: r[d] += r[s]; break
      case 5: r[d] += k; break
      case 6: mem[k] = r[s]; break
      case 7: r[d] = mem[k]; break
      case 8: r[d] *= r[s]; break
      case 9: r[d] -= r[s]; break
      case 10:
        if (d === 1) { r[3]--; mem[r[3]] = cpu.pc }
        if (d === 2) { cpu.pc = mem[r[3]]; r[3]++ }
        else cpu.pc = k
        break
      case 11: if (r[d]) cpu.pc = k; break
      case 12: r[d] = r[d] < r[s] ? 1 : 0; break
      case 13: r[d] = mem[r[s]+k & 255]; break
      case 14: mem[r[d]+k & 255] = r[s]; break
      case 15: cpu.halt = true; break
      default: throw Error('Word '+(cpu.pc-1)+' is not an instruction')
    }
  }
  return cpu
}
function scan(source) {
  if (source.length > 2000) throw Error('Use at most 2,000 characters.')
  const tokens = [], rule = /\s+|[a-z]+|[0-9]+|==|[-=;,()+*<{}[\]]/y
  while (rule.lastIndex < source.length) {
    const at = rule.lastIndex, match = rule.exec(source)
    if (!match) throw Error('Unknown character at '+(at+1))
    if (match[0].trim()) tokens.push({word:match[0], at:at+1})
  }
  tokens.push({word:'END', at:source.length+1})
  return tokens
}
const RESERVED = ['let','return','if','else','while','fn']
function parse(tokens) {
  let i = 0
  const peek = () => tokens[i].word
  const fail = what => { throw Error('Expected '+what+' at '+tokens[i].at+', found '+peek()) }
  const take = word => peek() === word ? tokens[i++] : fail(word)
  const isName = () => /^[a-z]+$/.test(peek()) && !RESERVED.includes(peek())
  const name = () => isName() ? tokens[i++] : fail('a name')
  function number() {
    if (!/^[0-9]/.test(peek())) fail('a number')
    const t = tokens[i++]
    if (+t.word > 255) throw Error('Number exceeds 255 at '+t.at)
    return +t.word
  }
  function list(item, close) {
    const all = []
    while (peek() !== close) {
      if (all.length) take(',')
      all.push(item())
    }
    take(close)
    return all
  }
  function atom() {
    if (peek() === '(') { take('('); const tree = expr(); take(')'); return tree }
    if (!isName()) return {op:'number', value:number()}
    const token = name()
    if (peek() === '(') { take('('); return {op:'call', token, args:list(expr, ')')} }
    if (peek() === '[') { take('['); const index = expr(); take(']'); return {op:'item', token, index} }
    return {op:'read', token}
  }
  // One loop serves every level: the next level binds more tightly.
  const level = (signs, next) => () => {
    let left = next()
    while (signs.includes(peek())) {
      const op = tokens[i++].word
      left = {op, left, right:next()}
    }
    return left
  }
  const product = level(['*'], atom)
  const sum = level(['+','-'], product)
  const expr = level(['<','=='], sum)
  function block() {
    const body = []
    take('{')
    while (peek() !== '}') body.push(statement())
    take('}')
    return body
  }
  function statement() {
    const word = peek()
    if (word === 'if') {
      take('if')
      const test = expr(), yes = block()
      let no = []
      if (peek() === 'else') { take('else'); no = block() }
      return {op:'if', test, yes, no}
    }
    if (word === 'while') { take('while'); return {op:'while', test:expr(), body:block()} }
    let made
    if (word === 'return') { take('return'); made = {op:'return', value:expr()} }
    else if (word === 'let') {
      take('let')
      const token = name()
      if (peek() === '[') {
        take('[')
        made = {op:'array', token, size:number()}
        take(']')
      } else { take('='); made = {op:'let', token, value:expr()} }
    } else {
      const token = name()
      let index = null
      if (peek() === '[') { take('['); index = expr(); take(']') }
      take('=')
      made = {op:'set', token, index, value:expr()}
    }
    take(';')
    return made
  }
  const functions = [], body = []
  while (peek() === 'fn') {
    take('fn')
    const token = name()
    take('(')
    functions.push({token, params:list(name, ')'), body:block()})
  }
  while (peek() !== 'END') body.push(statement())
  return {functions, body}
}
// The most values that a list of statements keeps at one moment.
function room(list) {
  let used = 0, most = 0
  for (const t of list) {
    if (t.op === 'let') used++
    if (t.op === 'array') used += t.size
    most = Math.max(most, used, ...[t.yes, t.no, t.body].map(inner => inner ? used+room(inner) : 0))
  }
  return most
}
function generate({functions, body}) {
  const words = [], repairs = [], starts = new Map()
  const put = (...fields) => words.push(pack(...fields)) - 1
  const patch = (at, k) => { words[at] = words[at] & 0xFF00 | k & 255 }
  function routine(params, body, main) {
    const size = room(body), scopes = [new Map()]
    let used = 0, depth = 0
    const push = () => { put('ADDI',3,0,255); put('STX',3,0,0); depth++ }
    const pop = () => { put('LDX',1,3,0); put('ADDI',3,0,1); depth-- }
    function find(token, array) {
      for (const scope of [...scopes].reverse()) {
        const v = scope.get(token.word)
        if (!v) continue
        if (v.array !== array) throw Error(token.word+' at '+token.at+(v.array ? ' needs an index' : ' is not an array'))
        return v
      }
      throw Error('Unknown name '+token.word+' at '+token.at)
    }
    function declare(token, count, array) {
      const scope = scopes.at(-1)
      if (scope.has(token.word) || token.word === 'input') throw Error('Duplicate name at '+token.at)
      const v = {array, slot:used}
      used += count
      scope.set(token.word, v)
      return v
    }
    // A slot counts from the bottom of the frame. Saved values lie below it.
    // Leave the value of a tree in R0.
    function gen(t) {
      if (t.op === 'number') return put('LDI',0,0,t.value)
      if (t.op === 'read') {
        if (t.token.word === 'input') return put('LD',0,0,0)
        return put('LDX',0,3,find(t.token,false).slot+depth)
      }
      if (t.op === 'item') {
        const v = find(t.token,true)
        gen(t.index)
        put('ADD',0,3)
        return put('LDX',0,0,v.slot+depth)
      }
      if (t.op === 'call') {
        for (const a of t.args) { gen(a); push() }
        repairs.push({at:put('CALL'), token:t.token, count:t.args.length})
        if (t.args.length) put('ADDI',3,0,t.args.length)
        depth -= t.args.length
        return
      }
      gen(t.left)
      push()
      gen(t.right)
      pop()                                 // left in R1, right in R0
      if (t.op === '+') return put('ADD',0,1)
      if (t.op === '*') return put('MUL',0,1)
      if (t.op === '<') { put('LT',1,0); return put('MOV',0,1) }
      put('SUB',1,0)
      put('MOV',0,1)
      if (t.op === '==') { put('LDI',1,0,1); put('LT',0,1) }
    }
    function inside(list) {
      const before = used
      scopes.push(new Map())
      list.forEach(state)
      scopes.pop()
      used = before
    }
    function state(t) {
      if (t.op === 'array') return declare(t.token, t.size, true)
      if (t.op === 'let') {
        gen(t.value)
        return put('STX',3,0,declare(t.token,1,false).slot)
      }
      if (t.op === 'set' && !t.index) {
        const v = find(t.token,false)
        gen(t.value)
        return put('STX',3,0,v.slot)
      }
      if (t.op === 'set') {
        const v = find(t.token,true)
        gen(t.index)
        push()
        gen(t.value)
        pop()
        put('ADD',1,3)
        return put('STX',1,0,v.slot)
      }
      if (t.op === 'return') {
        gen(t.value)
        if (main) { put('ST',0,0,32); return put('HALT') }
        put('ADDI',3,0,size)
        return put('RET')
      }
      if (t.op === 'if') {
        gen(t.test)
        const toYes = put('JNZ')
        inside(t.no)
        const toEnd = put('JMP')
        patch(toYes, words.length)
        inside(t.yes)
        return patch(toEnd, words.length)
      }
      const toTest = put('JMP')             // a loop tests at its end
      const top = words.length
      inside(t.body)
      patch(toTest, words.length)
      gen(t.test)
      put('JNZ',0,0,top)
    }
    put('ADDI',3,0,-size)
    // The caller left the parameters above the frame and the return address.
    params.forEach((token,i) => {
      if (scopes[0].has(token.word)) throw Error('Duplicate name at '+token.at)
      scopes[0].set(token.word, {array:false, slot:size+params.length-i})
    })
    scopes.push(new Map())
    body.forEach(state)
    state({op:'return', value:{op:'number', value:0}})
  }
  routine([], body, true)
  for (const f of functions) {
    if (starts.has(f.token.word)) throw Error('Duplicate function at '+f.token.at)
    starts.set(f.token.word, {at:words.length, count:f.params.length})
    routine(f.params, f.body, false)
  }
  for (const {at,token,count} of repairs) {
    const f = starts.get(token.word)
    if (!f) throw Error('Unknown function '+token.word+' at '+token.at)
    if (f.count !== count) throw Error(token.word+' at '+token.at+' needs '+f.count+' values')
    patch(at, f.at)
  }
  if (words.length > 256) throw Error('The program needs '+words.length+' words. The machine has room for 256.')
  return {words, starts}
}
const compile = source => generate(parse(scan(source)))
// A second way to run the same tree, without any instructions.
function interpret({functions, body}, input, budget=100000) {
  const table = new Map(functions.map(f => [f.token.word, f]))
  const RETURN = Symbol('return')
  function run(list, outer) {
    const scope = new Map([['outer!', outer]])
    const find = word => {
      let place = scope
      while (place && !place.has(word)) place = place.get('outer!')
      if (!place) throw Error('Unknown name '+word)
      return place
    }
    const cell = (t, index) => {
      const list = find(t.token.word).get(t.token.word)
      if (!(index < list.length)) throw Error('Index '+index+' is outside '+t.token.word)
      return list
    }
    const value = t => {
      if (--budget < 0) throw Error('Stopped after too many steps')
      switch (t.op) {
        case 'number': return t.value
        case 'read': return t.token.word === 'input' ? input : find(t.token.word).get(t.token.word)
        case 'item': { const i = value(t.index); return cell(t,i)[i] }
        case 'call': {
          const f = table.get(t.token.word)
          const given = new Map(f.params.map((p,i) => [p.word, value(t.args[i])]))
          return run(f.body, given)[RETURN] ?? 0
        }
      }
      const a = value(t.left), b = value(t.right)
      return {'+':a+b, '-':a-b, '*':a*b, '<':+(a<b), '==':+(a===b)}[t.op] & 255
    }
    for (const t of list) {
      let done = {}
      if (t.op === 'array') scope.set(t.token.word, new Uint8Array(t.size))
      if (t.op === 'let') scope.set(t.token.word, value(t.value))
      if (t.op === 'set' && !t.index) find(t.token.word).set(t.token.word, value(t.value))
      if (t.op === 'set' && t.index) { const i = value(t.index), v = value(t.value); cell(t,i)[i] = v }
      if (t.op === 'return') return {[RETURN]:value(t.value)}
      if (t.op === 'if') done = run(value(t.test) ? t.yes : t.no, scope)
      while (t.op === 'while' && !(RETURN in done) && value(t.test)) done = run(t.body, scope)
      if (RETURN in done) return done
    }
    return {}
  }
  return run(body, null)[RETURN] ?? 0
}
// END LARGER
return {pack,assemble,machine,scan,parse,room,generate,compile,interpret}
}
const big=larger()
const byName=w=>{
 const op=w>>>12,d='R'+(w>>>10&3),s='R'+(w>>>8&3),k=w&255
 return ['no instruction','LDI '+d+', '+k,'MOV '+d+', '+s,'SHL '+d+', '+k,'ADD '+d+', '+s,'ADDI '+d+', '+k,'ST '+s+', ['+k+']','LD '+d+', ['+k+']','MUL '+d+', '+s,'SUB '+d+', '+s,['JMP '+k,'CALL '+k,'RET','JMP '+k][w>>>10&3],'JNZ '+d+', '+k,'LT '+d+', '+s,'LDX '+d+', ['+s+' + '+k+']','STX '+s+', ['+d+' + '+k+']','HALT'][op]
}
const hex=w=>w.toString(16).padStart(4,'0').toUpperCase()
const windowOf=(words,pc,size)=>{
 const start=Math.max(0,Math.min(pc-4,words.length-size))
 return words.slice(start,start+size).map((w,i)=>(pc===start+i?'→ ':'  ')+String(start+i).padStart(3)+'  '+hex(w)+'  '+byName(w)).join('\n')
}
const cellBox=(x,y,w,h,text,edge='line',ink='ink',width=2)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="5" fill="var(--soft)" stroke="var(--'+edge+')" stroke-width="'+width+'"/>'+svgTag(x+w/2,y+h/2+6,text,ink,'middle')

// 1. Three ways to exchange two values.
;(function(){
 const ways=[
  ['Two copies',[['a = b',s=>{s.a=s.b}],['b = a',s=>{s.b=s.a}]]],
  ['A third name',[['t = a',s=>{s.t=s.a}],['a = b',s=>{s.a=s.b}],['b = t',s=>{s.b=s.t}]]],
  ['Only arithmetic',[['a = a + b',s=>{s.a+=s.b}],['b = a − b',s=>{s.b=s.a-s.b}],['a = a − b',s=>{s.a-=s.b}]]]]
 let way=0,at=0
 function draw(){
  const lines=ways[way][1],s={a:3,b:8,t:null},before={}
  lines.slice(0,at).forEach(l=>{Object.assign(before,s);l[1](s)})
  let g=svgTag(30,30,'Program','muted')+svgTag(350,30,'State','muted')
  lines.forEach((l,i)=>{g+=cellBox(30,46+i*56,230,44,l[0],i===at?'red':'line',i<at?'muted':'ink',i===at?3:1.5)})
  const names=way===1?['a','b','t']:['a','b']
  names.forEach((n,i)=>{const changed=at&&before[n]!==s[n];g+=svgTag(350,74+i*56,n,'ink')+cellBox(390,46+i*56,110,44,s[n]===null?'empty':s[n],changed?'red':'line',s[n]===null?'muted':'ink',changed?3:1.5)})
  $('#cySwap').innerHTML=g
  const end=at===lines.length
  $('#cySwapRead').textContent=(at?'After “'+lines[at-1][0]+'”, a is '+s.a+' and b is '+s.b+(way===1&&s.t!==null?' and t is '+s.t:'')+'. ':'Before the first statement a is 3 and b is 8. ')+(end?(s.a===8&&s.b===3?'The two values have changed places.':'The 3 is gone. No statement can bring it back.'):'Next comes “'+lines[at][0]+'”.')
  $('#cySwapStep').disabled=end
 }
 bank('#cySwapPick',ways.map(w=>w[0]),i=>{way=i;at=0;draw()})
 $('#cySwapStep').onclick=()=>{at++;draw()};$('#cySwapBack').onclick=()=>{at=0;draw()}
})()

// 2. Two bytes, read in four ways.
sliders('#cyByteVars',[['First byte',0,255,1,72],['Second byte',0,255,1,105]],(a,b)=>{
 const word=a*256+b,bits=word.toString(2).padStart(16,'0'),sign=v=>v>127?'−'+(256-v):String(v)
 const letter=v=>v>32&&v<127?'“'+String.fromCharCode(v)+'”':v===32?'a space':v<32||v===127?'a control code':'no ASCII character'
 $('#cyBytes').innerHTML=[...bits].map((c,i)=>cellBox(12+i*36+(i>7?20:0),40,32,44,c,i<8?'neg':'red','ink',1.5)).join('')+svgTag(154,26,'first byte, '+a,'neg','middle')+svgTag(462,26,'second byte, '+b,'red','middle')
 $('#cyByteRead').innerHTML='<b>One number:</b> '+commas(word)+'.<br><b>Two signed numbers:</b> '+sign(a)+' and '+sign(b)+'.<br><b>Two characters:</b> '+esc(letter(a))+' and '+esc(letter(b))+'.<br><b>An instruction of the teaching machine:</b> '+(word>>>12?byName(word):'none, because no action has the code 0')+'.'
})

// 3. A place to write machine programs.
;(function(){
 const tasks=[
  ['Sum of 1 to n','        LD   R0, [0]     # n\n        LDI  R1, 0       # the sum\n        JMP  test\nagain:  ADD  R1, R0\n        ADDI R0, 255     # subtract 1\ntest:   JNZ  R0, again\n        ST   R1, [32]\n        HALT',x=>x*(x+1)/2&255,'the sum of the whole numbers from 1 to the input, kept to one byte'],
  ['Smaller of n and 50','# Leave the smaller of the input and 50 in [32].\n# LT R1, R2 makes R1 equal to 1 if R1 < R2, or else 0.\n        LD   R0, [0]\n        LDI  R2, 50\n\n        ST   R0, [32]\n        HALT',x=>Math.min(x,50),'the smaller of the input and 50'],
  ['n × n without MUL','# Leave n × n in [32], but do not use MUL.\n# Add n to a sum, n times.\n        LD   R0, [0]\n\n        HALT',x=>x*x&255,'the input times itself, kept to one byte']]
 let task=0,made=null,cpu=null,input=5,last=''
 const read=$('#cyAsmRead'),text=$('#cyAsmText')
 const state=()=>'R0 = '+cpu.r[0]+', R1 = '+cpu.r[1]+', R2 = '+cpu.r[2]+', R3 = '+cpu.r[3]+'. Output [32] = '+cpu.mem[32]+'.'
 function show(){
  $('#cyAsmList').textContent=windowOf(made.words,cpu.pc,12)
  read.textContent=(last?last+'. ':'Ready. ')+state()+(cpu.halt?' Halted after '+cpu.steps+' instructions.':'')
  $('#cyAsmStep').disabled=$('#cyAsmRun').disabled=cpu.halt
 }
 function stop(e){made=null;$('#cyAsmList').textContent='';read.textContent=e.message;$('#cyAsmStep').disabled=$('#cyAsmRun').disabled=true}
 function restart(){if(!made)return;cpu=big.machine(made.words,input);last='';show()}
 function build(){
  try{
   made=big.assemble(text.value)
   $('#cyAsmLabels').textContent=made.labels.size?'Labels after pass 1: '+[...made.labels].map(([k,v])=>k+' = '+v).join(', ')+'.':'This program has no labels.'
   restart()
  }catch(e){$('#cyAsmLabels').textContent='';stop(e)}
 }
 function step(){last=byName(made.words[cpu.pc]??0);cpu.step()}
 const guard=fn=>{try{fn();show()}catch(e){stop(e)}}
 $('#cyAsmStep').onclick=()=>guard(step)
 $('#cyAsmRun').onclick=()=>guard(()=>{while(!cpu.halt&&cpu.steps<20000)step();if(!cpu.halt)throw Error('Still running after 20,000 instructions, so I stopped it. Does the loop ever reach its end?')})
 $('#cyAsmReset').onclick=build
 $('#cyAsmTest').onclick=()=>{
  try{
   made=big.assemble(text.value)
   if(task===2&&made.words.some(w=>w>>>12===8))throw Error('This program still uses MUL.')
   let most=0
   for(let x=0;x<256;x++){
    const m=big.machine(made.words,x);while(!m.halt&&m.steps<200000)m.step()
    if(!m.halt)throw Error('For input '+x+' the program does not stop.')
    if(m.mem[32]!==tasks[task][2](x))throw Error('For input '+x+' the output is '+m.mem[32]+'. It should be '+tasks[task][2](x)+'.')
    most=Math.max(most,m.steps)
   }
   read.textContent='Right for all 256 inputs. The program has '+made.words.length+' words, and its longest run takes '+commas(most)+' instructions.'
  }catch(e){read.textContent=e.message}
 }
 text.oninput=build
 sliders('#cyAsmInput',[['Input byte',0,255,1,5]],v=>{input=v;restart()})
 bank('#cyAsmPick',tasks.map(t=>t[0]),i=>{task=i;text.value=tasks[i][1];$('#cyAsmGoal').textContent='The output must be '+tasks[i][3]+'.';build()})
})()

// 4. The tree of an expression, with the order of evaluation.
;(function(){
 function draw(){
  const box=$('#cyTree'),read=$('#cyTreeRead')
  try{
   const tree=parse(scan('return '+$('#cyTreeText').value+';'))[0].tree
   let leaves=0,deep=0,order=0,g='',dots=''
   const place=(t,level)=>{deep=Math.max(deep,level);if(!t.left){t.x=leaves++;return}place(t.left,level+1);place(t.right,level+1);t.x=(t.left.x+t.right.x)/2}
   place(tree,0)
   if(leaves>8||deep>5)throw Error('The drawing has room for eight numbers and five levels. Shorten the expression.')
   const X=x=>leaves===1?310:50+x*520/(leaves-1),Y=l=>36+l*62
   const walk=(t,l)=>{
    if(t.left){g+=svgSeg(X(t.x),Y(l),X(t.left.x),Y(l+1),'muted',2)+svgSeg(X(t.x),Y(l),X(t.right.x),Y(l+1),'muted',2);walk(t.left,l+1);walk(t.right,l+1)}
    order++
    const s=t.left?t.op:t.op==='number'?t.value:t.token.word
    dots+='<rect x="'+(X(t.x)-24)+'" y="'+(Y(l)-20)+'" width="48" height="40" rx="8" fill="var(--'+(t.left?'tint':'soft')+')" stroke="var(--'+(t.left?'red':'ink')+')" stroke-width="2"/>'+svgTag(X(t.x),Y(l)+6,s==='input'?'in':s,'ink','middle')
    dots+=t.left?svgTag(X(t.x)+32,Y(l)-8,order,'neg'):svgTag(X(t.x),Y(l)+42,order,'neg','middle')
   }
   walk(tree,0)
   box.setAttribute('viewBox','0 0 620 '+(Y(deep)+54));box.innerHTML=g+dots
   const post=t=>t.left?post(t.left)+' '+post(t.right)+' '+t.op:t.op==='number'?t.value:t.token.word
   const value=t=>t.left?(t.op==='+'?value(t.left)+value(t.right):value(t.left)*value(t.right))%256:t.op==='number'?t.value:13
   read.textContent='The operation at the top is '+(tree.left?(tree.op==='+'?'an addition':'a multiplication'):'missing, because there is only one value')+'. In the numbered order the symbols read '+post(tree)+'. The value is '+value(tree)+(post(tree)!==String(post(tree)).replace(/[a-z]/,'')?' if every name stands for 13.':'.')
  }catch(e){box.innerHTML='';read.textContent=e.message}
 }
 $('#cyTreeText').oninput=draw;draw()
})()

// 5. Live values, worked out backward until nothing changes.
;(function(){
 const code=[['n = input',[],['n'],[1]],['s = 0',[],['s'],[2]],['if n is 0, go to 7',['n'],[],[3,6]],['s = s + n',['s','n'],['s'],[4]],['n = n − 1',['n'],['n'],[5]],['go to 3',[],[],[2]],['return s',['s'],[],[]]]
 let live,pass
 function draw(changed){
  $('#cyLiveTable').innerHTML='<tr><th>Line</th><th>Statement</th><th>Needed before it</th><th>Needed after it</th></tr>'+code.map((c,i)=>{
   const after=[...new Set(c[3].flatMap(j=>[...live[j]]))].sort()
   return '<tr><td>'+(i+1)+'</td><td>'+c[0]+'</td><td>'+(changed.includes(i)?'<b>'+([...live[i]].sort().join(', ')||'nothing')+'</b>':[...live[i]].sort().join(', ')||'nothing')+'</td><td>'+(after.join(', ')||'nothing')+'</td></tr>'}).join('')
 }
 function reset(){live=code.map(()=>new Set());pass=0;draw([]);$('#cyLiveRead').textContent='No pass yet. Every set is empty.';$('#cyLiveStep').disabled=false}
 $('#cyLiveStep').onclick=()=>{
  const changed=[];pass++
  for(let i=code.length-1;i>=0;i--){
   const [,uses,makes,next]=code[i],now=new Set([...next.flatMap(j=>[...live[j]]).filter(v=>!makes.includes(v)),...uses])
   if(now.size!==live[i].size){changed.push(i);live[i]=now}
  }
  draw(changed)
  $('#cyLiveRead').textContent=changed.length?'Pass '+pass+' changed line'+(changed.length>1?'s ':' ')+changed.reverse().map(i=>i+1).join(', ')+'. '+(pass===1?'Look at line 5. The list still claims that s is not needed there.':'The need for s has now traveled around the loop.'):'Pass '+pass+' changed nothing, so the sets are final. Before line 3 both n and s are needed, so they cannot share a register.'
  $('#cyLiveStep').disabled=!changed.length
 }
 $('#cyLiveBack').onclick=reset;reset()
})()

// 6. The larger compiler.
;(function(){
 const samples=[
  ['Sum','let n = input;\nlet s = 0;\nwhile n {\n  s = s + n;\n  n = n - 1;\n}\nreturn s;',5],
  ['Factorial','fn f(n) {\n  if n < 2 { return 1; }\n  return n * f(n - 1);\n}\nreturn f(input);',4],
  ['Largest in an array','let a[5];\na[0] = 12; a[1] = 40; a[2] = input;\na[3] = 7; a[4] = 31;\nlet best = a[0];\nlet i = 1;\nwhile i < 5 {\n  if best < a[i] { best = a[i]; }\n  i = i + 1;\n}\nreturn best;',99],
  ['Two functions','fn even(n) {\n  if n == 0 { return 1; }\n  return odd(n - 1);\n}\nfn odd(n) {\n  if n == 0 { return 0; }\n  return even(n - 1);\n}\nreturn even(input);',7]]
 const text=$('#cyBigText'),read=$('#cyBigRead');let made=null,cpu=null,input=5,last=''
 const stackLine=()=>{const top=cpu.r[3]||256,cells=[];for(let i=top;i<256&&cells.length<12;i++)cells.push('['+i+'] '+cpu.mem[i]);return cells.length?cells.join('   ')+(256-top>12?'   … '+(256-top)+' cells in all':''):'empty'}
 function show(){
  const here=[...made.starts].filter(([,f])=>f.at<=cpu.pc).sort((a,b)=>b[1].at-a[1].at)[0]
  $('#cyBigList').textContent=windowOf(made.words,cpu.pc,14)
  $('#cyBigStack').textContent='Stack, newest cell first\n'+stackLine()
  read.textContent=(last?last+'. ':'Compiled into '+made.words.length+' words. ')+(cpu.halt?'Halted after '+commas(cpu.steps)+' instructions. Output [32] = '+cpu.mem[32]+'.':'Next word '+cpu.pc+', in '+(here?'function '+here[0]:'the main program')+'. R0 = '+cpu.r[0]+', R1 = '+cpu.r[1]+', R3 = '+cpu.r[3]+'.')
  $('#cyBigStep').disabled=$('#cyBigRun').disabled=cpu.halt
 }
 function stop(e){cpu=null;$('#cyBigStep').disabled=$('#cyBigRun').disabled=true;read.textContent=e.message}
 function restart(){if(!made)return;cpu=big.machine(made.words,input);last='';show()}
 function build(){
  try{made=big.compile(text.value);restart()}catch(e){made=null;$('#cyBigList').textContent=$('#cyBigStack').textContent='';stop(e)}
 }
 function step(){
  last=byName(made.words[cpu.pc]??0);cpu.step()
  if(cpu.r[3]&&cpu.r[3]<40)throw Error('Stack overflow. The frames have grown down to cell '+cpu.r[3]+', so I stopped the machine before they reached the output in cell 32.')
 }
 const guard=fn=>{try{fn();show()}catch(e){stop(e)}}
 $('#cyBigStep').onclick=()=>guard(step)
 $('#cyBigRun').onclick=()=>guard(()=>{while(!cpu.halt&&cpu.steps<200000)step();if(!cpu.halt)throw Error('Still running after 200,000 instructions, so I stopped it.')})
 $('#cyBigReset').onclick=build
 $('#cyBigCompare').onclick=()=>{
  try{
   const tree=big.parse(big.scan(text.value)),words=big.generate(tree).words;let most=0
   for(let x=0;x<256;x++){
    let want,got
    try{want=big.interpret(tree,x)}catch(e){want=e instanceof RangeError?'too many calls':e.message}
    const m=big.machine(words,x);let fault=''
    while(!m.halt&&m.steps<200000){m.step();if(m.r[3]&&m.r[3]<40){fault='stack overflow';break}}
    got=fault||(m.halt?m.mem[32]:'no end')
    if(got!==want)throw Error('Input '+x+' separates them. Interpreter: '+want+(typeof want==='number'?'.':/[.]$/.test(want)?'':'.')+' Machine: '+got+'.')
    most=Math.max(most,m.steps)
   }
   read.textContent='The interpreter and the machine agree for all 256 inputs. The longest run takes '+commas(most)+' instructions.'
  }catch(e){read.textContent=e.message}
 }
 text.oninput=build
 sliders('#cyBigInput',[['Input byte',0,255,1,5]],v=>{input=v;restart()})
 bank('#cyBigPick',samples.map(s=>s[0]),i=>{
  text.value=samples[i][1];input=samples[i][2]
  const r=$('#cyBigInputParam0');r.value=input;$('#cyBigInputParam0Value').textContent=String(input)
  build()
 })
})()

// 7. A write past the end of an array. The machine below is the real one.
;(function(){
 const plan=big.compile('fn store(v, i) { let a[4]; a[i] = v; return 1; } fn secret() { return 99; } return store(7, input);')
 const secret=plan.starts.get('secret').at,back=8,call=plan.words.findIndex(w=>w>>>12===10&&(w>>>10&3)===1)+1
 let index=2,evil=0,checked=false
 function draw(){
  const v=evil?secret:7,words=plan.words.slice();words[1]=0x1000|v
  const m=big.machine(words,index),names=['a[0]','a[1]','a[2]','a[3]','return address','i','v']
  let view=null,end='',wrote=0
  while(!m.halt&&m.steps<3000&&!end){
   const w=words[m.pc];m.step()
   if(!view&&w>>>12===14&&m.pc>15&&m.r[3]===249&&(w>>>10&3)===1){view=[...m.mem.slice(249)];wrote=1}
   if(m.pc===secret)end='secret'
  }
  const bad=index>3
  if(checked&&bad)view=[0,0,0,0,call,index,v]
  $('#cyOver').innerHTML=svgTag(24,28,'Address','muted')+svgTag(250,28,'Cell','muted','middle')+svgTag(420,28,'Name','muted')+view.map((c,i)=>{
   const y=42+i*38,hit=i===index&&!(checked&&bad)
   return svgTag(40,y+23,249+i)+cellBox(190,y,120,32,i<4&&!hit?'unset':c,hit?'red':'line',i<4&&!hit?'muted':'ink',hit?3:1.5)+svgTag(420,y+23,names[i],i===4?'red':'ink')+(hit?svgArrow(116,y+16,184,y+16,'red',3):'')
  }).join('')
  $('#cyOverRead').textContent=checked&&bad?'The check compares '+index+' with the length 4 and stops the program before it writes. The message can name the line and the index.':
   index<4?'The write lands in a['+index+']. The function returns 1, and the main program puts 1 in the output.':
   index===4?'The write replaces the return address '+call+' by '+v+'. '+(end==='secret'?'RET then continues at word '+secret+', the first word of secret. No line of the program calls that function.':'RET then continues at word 7, which is the call itself. The program calls store again and again and never ends.'):
   'The write replaces the parameter '+names[index]+'. It was already used, so the output is '+m.mem[32]+' and nobody notices. The fault is still there.'
 }
 sliders('#cyOverVars',[['Index i',0,6,1,2]],i=>{index=i;draw()})
 bank('#cyOverValue',['Write 7','Write '+secret+', where secret begins'],i=>{evil=i;draw()})
 $('#cyOverCheck').onchange=e=>{checked=$('#cyOverCheck').checked;draw()}
})()

// 8. Mark and sweep.
;(function(){
 const at={A:[190,60],B:[330,60],C:[470,60],D:[190,170],E:[330,170],F:[470,170],G:[330,270],H:[470,270]}
 const arrows=[['root','A'],['A','B'],['B','C'],['A','D'],['D','E'],['E','F'],['F','E'],['G','H']]
 const cuts=[['Keep every pointer',null],['Remove A → B',1],['Remove D → E',4],['Remove the root',0]]
 let cut=0,marked,queue,swept
 const links=()=>arrows.filter((_,i)=>i!==cuts[cut][1])
 function draw(text){
  let g=cellBox(20,42,90,38,'variable','ink')
  for(const [a,b] of links()){
   const p=a==='root'?[110,61]:at[a],q=at[b],d=Math.hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/d,(q[1]-p[1])/d],o=['E','F'].includes(a)&&['E','F'].includes(b)?9:0,n=[-u[1]*o,u[0]*o]
   const s=a==='root'?0:28
   g+=svgArrow(p[0]+u[0]*s+n[0],p[1]+u[1]*s+n[1],q[0]-u[0]*30+n[0],q[1]-u[1]*30+n[1],'muted',2.5)
  }
  for(const k in at){
   const [x,y]=at[k],m=marked.has(k),gone=swept&&!m
   g+='<circle cx="'+x+'" cy="'+y+'" r="25" fill="var(--'+(m?'node':'soft')+')" stroke="var(--'+(m?'red':'muted')+')" stroke-width="'+(m?3.5:2)+'"'+(gone?' stroke-dasharray="4 6" opacity=".45"':'')+'/>'+(gone?svgTag(x,y+6,'free','muted','middle'):svgTag(x,y+7,k+(m?' ✓':''),'ink','middle'))
  }
  $('#cyHeap').innerHTML=g
  $('#cyHeapRead').textContent=text
  $('#cyHeapStep').disabled=swept
  $('#cyHeapStep').textContent=queue.length?'Mark the next object':swept?'Finished':'Sweep the rest'
 }
 function reset(){marked=new Set();swept=false;queue=links().filter(l=>l[0]==='root').map(l=>l[1]);draw(queue.length?'Nothing is marked. The variable leads to A.':'No variable leads anywhere. There is nothing to mark.')}
 $('#cyHeapStep').onclick=()=>{
  if(queue.length){
   const k=queue.shift();marked.add(k)
   const next=links().filter(l=>l[0]===k&&!marked.has(l[1])&&!queue.includes(l[1])).map(l=>l[1]);queue.push(...next)
   draw(k+' can be reached, so it is marked. '+(next.length?'It leads to '+next.join(' and ')+'.':'It leads to nothing new.')+(queue.length?'':' Every path has been followed.'))
  }else{
   swept=true
   const free=Object.keys(at).filter(k=>!marked.has(k))
   draw('The sweep frees '+(free.length===8?'all eight objects':free.join(', '))+'. '+(free.includes('E')&&free.includes('F')?'E and F still point at each other, but no path from the variable leads to them.':'G points at H, but nothing leads to G.'))
  }
 }
 $('#cyHeapBack').onclick=reset
 bank('#cyHeapPick',cuts.map(c=>c[0]),i=>{cut=i;reset()})
})()

// 9. Two programs with the same answers. Every number comes from a run of the machine.
;(function(){
 const twice=big.compile('fn fib(n) { if n < 2 { return n; } return fib(n - 1) + fib(n - 2); } return fib(input);').words
 const loop=big.compile('let a = 0; let b = 1; let n = input; while n { let c = a + b; a = b; b = c; n = n - 1; } return a;').words
 const run=(w,x)=>{const m=big.machine(w,x);while(!m.halt)m.step();return [m.steps,m.mem[32]]}
 const slow=[],fast=[];for(let x=0;x<14;x++){slow.push(run(twice,x));fast.push(run(loop,x))}
 sliders('#cyCostVars',[['Position n',1,13,1,5]],n=>{
  const top=Math.max(slow[n][0],fast[n][0],200)
  plotChart('#cyCost',[['Two calls',slow.slice(0,n+1).map((s,i)=>[i,s[0]]),'red'],['Loop',fast.slice(0,n+1).map((s,i)=>[i,s[0]]),'neg']],[0,n,0,top*1.08],'Position n','Instructions')
  const q=slow[n][0]/fast[n][0]
  $('#cyCostRead').textContent='Both programs answer '+slow[n][1]+'. The version with two calls carries out '+commas(slow[n][0])+' instructions and the loop '+commas(fast[n][0])+', a ratio of '+round(q,1)+'. The step from '+(n-1)+' to '+n+' multiplied the first number by '+round(slow[n][0]/slow[n-1][0],2)+' and added '+commas(fast[n][0]-fast[n-1][0])+' to the second.'
 })
})()

// 10. Searching a run for its first wrong state.
;(function(){
 let fault,low,high,count,wrong,list,look
 function game(){
  list=Array.from({length:64},()=>1+Math.floor(Math.random()*60));fault=5+Math.floor(Math.random()*56);wrong=[];look=32
  let t=0;list.forEach((v,i)=>{t+=i+1===fault?v+1+Math.floor(Math.random()*5):v;wrong.push(t)})
  low=0;high=64;count=0
  sliders('#cyBugVars',[['Reading to inspect',1,64,1,32]],v=>{look=v})
  draw('The total before the first reading is right, and the total after reading 64 is wrong. The fault lies somewhere between.')
 }
 function draw(text){
  const X=i=>20+i*9
  $('#cyBug').innerHTML='<rect x="'+X(low)+'" y="30" width="'+(X(high)-X(low))+'" height="44" fill="var(--node)" stroke="var(--red)" stroke-width="2"/>'+svgSeg(X(0),88,X(64),88,'ink',2)+[0,16,32,48,64].map(i=>svgSeg(X(i),82,X(i),94,'ink',2)+svgTag(X(i),118,i,'muted','middle')).join('')+svgTag(X((low+high)/2),22,high-low===1?'here':(high-low)+' places left','red','middle')
  $('#cyBugRead').textContent=text
  $('#cyBugLook').disabled=high-low===1
 }
 $('#cyBugLook').onclick=()=>{
  const true_=list.slice(0,look).reduce((a,b)=>a+b,0),ok=true_===wrong[look-1];count++
  if(ok)low=Math.max(low,look);else high=Math.min(high,look)
  draw('After reading '+look+' the program has '+commas(wrong[look-1])+', and a careful sum gives '+commas(true_)+'. '+(ok?'Still right, so the fault comes later.':'Already wrong, so the fault is here or earlier.')+(high-low===1?' Reading '+high+' is the first to go wrong. You needed '+count+(count===1?' look.':' looks.')+(count>6?' Six are always enough if each one halves the range.':''):' Looks so far: '+count+'.'))
 }
 $('#cyBugNew').onclick=game;game()
})()

// 11. Random programs against two implementations, with one line of the compiler spoiled on purpose.
;(function(){
 const spoil=[
  ['No fault','',''],
  ['Minus the wrong way round',"put('SUB',1,0)\n      put('MOV',0,1)","put('SUB',0,1)"],
  ['Saved values forgotten','find(t.token,false).slot+depth','find(t.token,false).slot'],
  ['A jump after else left out','return patch(toEnd, words.length)','return patch(toEnd, toEnd+1)']]
 let seed=20261226
 const R=n=>(seed=seed*48271%2147483647)%n
 const pick=a=>a[R(a.length)]
 function expr(d,names){
  if(!d||R(4)===0)return names.length&&R(2)?pick(names):R(5)?String(R(10)):'input'
  return '('+expr(d-1,names)+' '+pick(['+','-','*','<','=='])+' '+expr(d-1,names)+')'
 }
 function block(d,names,loops){
  let s='',mine=[...names]
  for(let i=0,n=1+R(3);i<n;i++){
   const k=R(d?6:3)
   if(k<2||!mine.length){const v='abcdefgh'[mine.length];if(!v)continue;s+='let '+v+' = '+expr(2,mine)+'; ';mine.push(v)}
   else if(k<4)s+=pick(mine)+' = '+expr(2,mine)+'; '
   else if(k<5)s+='if '+expr(1,mine)+' { '+block(d-1,mine,loops)+'} else { '+block(d-1,mine,loops)+'} '
   else{const v='xyz'[loops]||'w';s+='let '+v+' = '+(1+R(3))+'; while '+v+' { '+v+' = '+v+' - 1; '+block(d-1,mine,loops+1)+'} '}
  }
  return s
 }
 // True if the two ways of running a program give different answers for some input.
 function differs(tools,source){
  try{
   const tree=big.parse(big.scan(source)),words=tools.compile(source).words
   for(const x of [0,3,255]){
    const want=big.interpret(tree,x,3000),m=tools.machine(words,x)
    while(!m.halt&&m.steps<4000)m.step()
    if(!m.halt||m.mem[32]!==want)return [x,want,m.halt?m.mem[32]:'no end']
   }
  }catch{}
  return null
 }
 // Leave out pieces of the program as long as it still fails. Begin with large pieces, then try brackets and their contents.
 function shrink(tools,source){
  let words=big.scan(source).slice(0,-1).map(t=>t.word),tries=0,found=true
  const attempt=less=>{tries++;if(!differs(tools,less.join(' ')))return false;words=less;return found=true}
  const match=i=>{const open=words[i],close=open==='('?')':'}';let deep=0;for(let j=i;j<words.length;j++){if(words[j]===open)deep++;if(words[j]===close&&!--deep)return j}return i}
  while(found&&tries<12000){
   found=false
   for(const size of [48,32,24,16,12,10,8,7,6,5,4,3,2,1])for(let i=0;i+size<=words.length&&tries<12000;)if(!attempt([...words.slice(0,i),...words.slice(i+size)]))i++
   for(let i=0;i<words.length&&tries<12000;i++){
    if(words[i]!=='('&&words[i]!=='{')continue
    const j=match(i),before=words.slice(0,i),inside=words.slice(i+1,j),after=words.slice(j+1)
    if(attempt([...before,...inside,...after]))continue
    if(words[i]==='('){attempt([...before,'1',...after]);continue}
    // A choice or a loop may be replaced by what stands in its braces.
    let k=i;while(k>0&&!['if','while','else'].includes(words[k]))k--
    if(attempt([...words.slice(0,k),...inside,...after]))continue
    attempt([...words.slice(0,k),...after])
   }
  }
  return [words.join(' ').replace(/ ;/g,';').replace(/\( /g,'(').replace(/ \)/g,')'),tries]
 }
 let which=1
 $('#cyFuzzRun').onclick=()=>{
  const code=String(larger),[,a,b]=spoil[which]
  const tools=a?new Function('return ('+code.replace(a,()=>b)+')()')():big
  const read=$('#cyFuzzRead');let n=0,bad=null
  while(n<400&&!bad){n++;const s=block(2,[],0)+'return '+expr(2,['input'])+';',t=s.replace(/return [^;]*;$/,()=>{const names=[...new Set([...s.matchAll(/(?:^|; )let ([a-h]) /g)].map(m=>m[1]))].slice(0,1);return 'return '+(names[0]||expr(1,[]))+';'});if(differs(tools,t))bad=t}
  if(!bad){read.innerHTML='<b>400 random programs, 3 inputs each, no difference.</b> '+(which?'This run did not find the fault. Try again.':'That does not prove the compiler right. It says that this kind of program did not reveal a fault.');return}
  const [small,tries]=shrink(tools,bad),[x,want,got]=differs(tools,small)
  read.innerHTML='<b>Program '+n+' gives a different answer.</b> It has '+(big.scan(bad).length-1)+' tokens. After '+commas(tries)+' attempts to leave something out, '+(big.scan(small).length-1)+' are left:<br><code>'+esc(small)+'</code><br>With input '+x+' the interpreter gives '+want+(got==='no end'?', and the machine does not stop.':' and the machine '+got+'.')
 }
 bank('#cyFuzzPick',spoil.map(s=>s[0]),i=>{which=i;$('#cyFuzzRead').textContent=i?'One line of the compiler is now wrong. Will random programs find it?':'The compiler is as printed above.'},1)
})()
$('#cyBigSave').href='data:text/javascript;charset=utf-8,'+encodeURIComponent($('#cyCore').textContent+'\n'+$('#cyExample').textContent+'\n')
})();
