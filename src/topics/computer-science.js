'use strict'
// Computer science. The interpreter that runs Rust in the page is in rust.js, which the builder places before this file.
window.simulations['computer-science']={
'rust-editor'(k){
 const samples=[
  ['Hello','fn main() {\n    let name = "world";\n    println!("Hello, {name}!");\n\n    for n in 1..=5 {\n        println!("{n} squared is {}", n * n);\n    }\n}\n'],
  ['Ownership: repair it','// This program has a mistake. Run it, read the message and repair it.\nfn main() {\n    let letter = String::from("Dear reader");\n    let post_box = letter;\n    println!("In the box: {post_box}");\n    println!("In my hand: {letter}");\n}\n'],
  ['Guess the pattern','fn collatz(mut n: u64) -> Vec<u64> {\n    let mut path = vec![n];\n    while n != 1 {\n        n = if n % 2 == 0 { n / 2 } else { 3 * n + 1 };\n        path.push(n);\n    }\n    path\n}\n\nfn main() {\n    for start in [6, 7, 27] {\n        let path = collatz(start);\n        let top = path.iter().max().unwrap();\n        println!("{start}: {} steps, highest {top}", path.len() - 1);\n    }\n}\n'],
  ['Count words','use std::collections::BTreeMap;\n\nfn main() {\n    let text = "the cat saw the dog and the dog saw the moon";\n    let mut counts: BTreeMap<&str, i32> = BTreeMap::new();\n    for word in text.split_whitespace() {\n        *counts.entry(word).or_insert(0) += 1;\n    }\n    for (word, n) in &counts {\n        println!("{word:<5} {}", "#".repeat(*n as usize));\n    }\n}\n'],
  ['Shapes and match','#[derive(Debug)]\nenum Shape {\n    Circle { radius: f64 },\n    Rectangle { width: f64, height: f64 },\n}\n\nimpl Shape {\n    fn area(&self) -> f64 {\n        match self {\n            Shape::Circle { radius } => std::f64::consts::PI * radius * radius,\n            Shape::Rectangle { width, height } => width * height,\n        }\n    }\n}\n\nfn main() {\n    let shapes = vec![\n        Shape::Circle { radius: 1.5 },\n        Shape::Rectangle { width: 2.0, height: 3.5 },\n    ];\n    for shape in &shapes {\n        println!("{shape:?} has area {:.2}", shape.area());\n    }\n}\n'],
  ['Errors with Result','fn half(text: &str) -> Result<i32, String> {\n    let n: i32 = text.parse().map_err(|_| format!("{text:?} is not a number"))?;\n    if n % 2 != 0 {\n        return Err(format!("{n} is odd"));\n    }\n    Ok(n / 2)\n}\n\nfn main() {\n    for text in ["42", "7", "seven"] {\n        match half(text) {\n            Ok(n) => println!("half of {text} is {n}"),\n            Err(why) => println!("no answer: {why}"),\n        }\n    }\n}\n'],
  ['Game of Life','const W: usize = 24;\nconst H: usize = 10;\n\nfn step(old: &Vec<Vec<bool>>) -> Vec<Vec<bool>> {\n    let mut new = vec![vec![false; W]; H];\n    for y in 0..H {\n        for x in 0..W {\n            let mut near = 0;\n            for dy in [H - 1, 0, 1] {\n                for dx in [W - 1, 0, 1] {\n                    if (dx != 0 || dy != 0) && old[(y + dy) % H][(x + dx) % W] {\n                        near += 1;\n                    }\n                }\n            }\n            new[y][x] = near == 3 || (near == 2 && old[y][x]);\n        }\n    }\n    new\n}\n\nfn main() {\n    let mut world = vec![vec![false; W]; H];\n    for (y, x) in [(0, 1), (1, 2), (2, 0), (2, 1), (2, 2)] {\n        world[y][x] = true; // a glider\n    }\n    for time in 0..4 {\n        println!("time {}", time * 4);\n        for row in &world {\n            let line: String = row.iter().map(|&c| if c { \'O\' } else { \'.\' }).collect();\n            println!("{line}");\n        }\n        for _ in 0..4 {\n            world = step(&world);\n        }\n    }\n}\n']]
 const {view,panel}=k.split(),{esc}=k
 const box=k.add(view,'div','codeEdit'),gutter=k.add(box,'pre','gutter'),paint=k.add(box,'pre'),text=k.add(box,'textarea')
 gutter.setAttribute('aria-hidden','true');paint.setAttribute('aria-hidden','true')
 text.setAttribute('aria-label','Rust program. Press Escape and then Tab to leave the editor.');text.spellcheck=false;text.autocapitalize='off';text.setAttribute('autocorrect','off');text.wrap='off'
 let bad=0,free=false
 const words=/^(?:as|break|const|continue|else|enum|false|fn|for|if|impl|in|let|loop|match|mod|move|mut|pub|ref|return|self|Self|static|struct|trait|true|type|use|where|while|dyn)$/
 const color=s=>s.replace(/(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"?|'(?:\\.|[^'\\])')|\b(\d[\w.]*)|\b([A-Za-z_]\w*)|([&<>])/g,(m,c,q,n,w)=>c?'<span class="cm">'+esc(m)+'</span>':q?'<span class="st">'+esc(m)+'</span>':n?'<span class="nu">'+m+'</span>':w?(words.test(w)?'<span class="kw">'+w+'</span>':w):esc(m))
 const slide=()=>{paint.scrollTop=text.scrollTop;paint.scrollLeft=text.scrollLeft;gutter.scrollTop=text.scrollTop}
 const draw=()=>{paint.innerHTML=color(text.value)+'\n\n\n';gutter.innerHTML=text.value.split('\n').map((_,i)=>i+1===bad?'<b>'+(i+1)+'</b>':i+1).join('\n')+'\n\n\n';slide()}
 text.oninput=()=>{bad=0;k.keep('code',text.value);draw()};text.onscroll=slide
 const insert=s=>{if(!document.execCommand('insertText',false,s)){text.setRangeText(s,text.selectionStart,text.selectionEnd,'end');text.oninput()}}
 text.onkeydown=e=>{
  if(e.key==='Escape'){free=true;return}
  if(e.key==='Tab'&&!free){e.preventDefault();if(!e.shiftKey)insert('    ');return}
  free=false
  if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)){e.preventDefault();here();return}
  if(e.key==='Enter'){e.preventDefault();const before=text.value.slice(0,text.selectionStart),line=before.split('\n').at(-1),pad=/^ */.exec(line)[0]+(/[{([]\s*$/.test(line)?'    ':'');insert('\n'+pad)}
  if(e.key==='}'){const a=text.selectionStart,line=text.value.slice(0,a).split('\n').at(-1);if(line&&!line.trim()&&line.length>=4&&a===text.selectionEnd){e.preventDefault();text.setSelectionRange(a-4,a);insert('}')}}
 }
 const pick=k.select(panel,'Example',samples.map(s=>s[0]),i=>{const old=text.value;text.value=samples[i][1];text.oninput();out.textContent='';say.textContent='Press Run here to see what this program prints.'
  if(old.trim()&&!samples.some(s=>s[1]===old)){undo.hidden=false;undo.onclick=()=>{text.value=old;text.oninput();undo.hidden=true}}else undo.hidden=true})
 const row=k.row(panel);k.button(row,'Run here',()=>here(),true);const full=k.button(row,'Run with the full compiler',()=>send());const undo=k.button(row,'Bring back my program',()=>{});undo.hidden=true
 k.note(panel,'<b>Run here</b> understands a large part of beginner Rust and keeps your code in this page. The full compiler sends your code to play.rust-lang.org and needs a connection. Ctrl or Command with Enter also runs the program here.')
 const say=k.status(panel,'Press Run here to see what this program prints.')
 const out=k.add(view,'pre','codeOut');out.tabIndex=0;out.setAttribute('aria-label','Output of the program')
 function here(){
  say.textContent='Running …';bad=0
  k.after(20,()=>{
   const t=performance.now(),r=rustRun(text.value),ms=performance.now()-t,x=r.error
   out.textContent=r.out;bad=x?.line||0;draw()
   if(!x){say.innerHTML='<b>Finished</b> in '+(ms<10?k.round(ms,1):Math.round(ms))+' ms.'+(r.out?'':' The program printed nothing.');return}
   const where=x.line?' on line '+x.line:''
   say.innerHTML='<b class="simBad">'+({compile:'Error',panic:'The program panicked',unsupported:'Not available here'}[x.kind])+where+'.</b> '+esc(x.text).replaceAll('\n','<br>').replace(/`([^`]+)`/g,'<code>$1</code>')+(x.help?'<br>'+esc(x.help).replace(/`([^`]+)`/g,'<code>$1</code>'):'')+(x.kind==='unsupported'?'<br>Try the full compiler.':'')
  })
 }
 async function send(){
  full.disabled=true;say.textContent='The Rust Playground is compiling your program …';bad=0;draw()
  const stop=new AbortController(),clock=setTimeout(()=>stop.abort(),40000);k.ends(()=>{clearTimeout(clock);stop.abort()})
  try{
   const r=await fetch('https://play.rust-lang.org/execute',{method:'POST',signal:stop.signal,credentials:'omit',referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json'},body:JSON.stringify({channel:'stable',mode:'debug',edition:'2024',crateType:'bin',tests:false,backtrace:false,code:text.value})})
   if(!r.ok)throw Error(r.status===429?'busy':'status '+r.status)
   const d=await r.json(),err=(d.stderr||'').replace(/^\s*(Compiling|Finished|Running) .*\n?/gm,'').trim()
   out.textContent=(d.stdout||'')+(err?(d.stdout?'\n':'')+err:'')
   bad=+(/-->\s*src\/main\.rs:(\d+)/.exec(err)||/src\/main\.rs:(\d+)/.exec(err)||[])[1]||0;if(d.success)bad=0;draw()
   say.innerHTML=d.success?'<b>Finished.</b> The real Rust compiler built and ran this program.':'<b class="simBad">The real compiler or the program stopped.</b> Its message is under the editor.'
  }catch(e){if(place())say.textContent=e.message==='busy'?'The Rust Playground is busy. Wait a moment and try again.':'The Rust Playground did not answer. Check your connection, or use Run here.'}
  full.disabled=false
 }
 const place=()=>say.isConnected
 const mine=k.keep('code');text.value=mine&&mine.trim()?mine:samples[0][1];const own=samples.findIndex(s=>s[1]===text.value);if(own>=0)pick.value=own;draw()
},

'pocket-processor'(k){
 const programs=[
  ['Add 1 to 10','; A holds the sum, B counts down\n      set A 0\n      set B 10\nloop: add A B\n      sub B 1\n      jnz B loop\n      out A\n      halt'],
  ['Multiply 6 by 7','; the processor cannot multiply, so it adds\n      set A 6\n      set B 7\n      set C 0\nagain: add C A\n      sub B 1\n      jnz B again\n      out C\n      halt'],
  ['Fibonacci numbers','      set A 0\n      set B 1\n      set D 10\nnext: out A\n      mov C A\n      add C B\n      mov A B\n      mov B C\n      sub D 1\n      jnz D next\n      halt'],
  ['Largest of three','; memory cells 0, 1 and 2 hold the numbers\n      set A 14\n      store A 0\n      set A 52\n      store A 1\n      set A 33\n      store A 2\n      load A 0\n      load B 1\n      jlt A B useb\n      jmp two\nuseb: mov A B\ntwo:  load B 2\n      jlt A B usec\n      jmp done\nusec: mov A B\ndone: out A\n      halt']]
 const shape={set:'rn',mov:'rr',add:'rx',sub:'rx',load:'rx',store:'rx',jmp:'l',jnz:'rl',jlt:'rrl',out:'r',halt:''}
 const {view,panel}=k.split()
 k.select(view,'Program',programs.map(p=>p[0]),i=>{code.value=programs[i][1];reset()})
 const code=k.area(view,'Edit the program',programs[0][1],()=>reset(),13);code.style.fontFamily='monospace';code.wrap='off'
 k.note(view,'<b>set</b> A 5 · <b>mov</b> A B · <b>add</b> A B or a number · <b>sub</b> A 1 · <b>load</b> A 3 reads cell 3 · <b>store</b> A 3 writes it · <b>jmp</b> name · <b>jnz</b> A name jumps when A is not zero · <b>jlt</b> A B name jumps when A is less than B · <b>out</b> A · <b>halt</b>. A semicolon begins a remark.')
 const row=k.row(panel)
 let ops,labels,r,mem,at,out,steps,fault,ended
 const run=k.player(row,()=>{for(let i=0;i<speed();i++)if(!step())return false;show()},'Run')
 k.button(row,'Step',()=>{run.stop();step();show()});k.button(row,'Reset',()=>reset())
 const quick=k.choice(panel,'Speed',['Slow','Fast'],null);let wait=0;const speed=()=>quick.value?4:(wait=(wait+1)%14)===0?1:0
 const box=k.status(panel),state=k.add(panel,'div')
 function read(){
  ops=[];labels={};fault=''
  code.value.split('\n').forEach((line,n)=>{
   let s=line.split(';')[0].trim();const m=/^([a-z]\w*):\s*/i.exec(s);if(m){labels[m[1]]=ops.length;s=s.slice(m[0].length)}
   if(s)ops.push({n:n+1,w:s.split(/[\s,]+/),s})
  })
  for(const {n,w:[op,...a]} of ops){
   const kinds=shape[op];if(kinds===undefined){fault='Line '+n+': there is no instruction “'+op+'”.';return}
   if(a.length!==kinds.length){fault='Line '+n+': “'+op+'” takes '+kinds.length+(kinds.length===1?' part.':' parts.');return}
   a.forEach((v,i)=>{const t=kinds[i],reg=/^[ABCD]$/.test(v),num=/^-?\d+$/.test(v);if(!fault&&(t==='r'&&!reg||t==='n'&&!num||t==='x'&&!reg&&!num||t==='l'&&!(v in labels)))fault='Line '+n+': “'+v+'” should be '+({r:'a register, A to D',n:'a whole number',x:'a register or a number',l:'a name that marks a line'}[t])+'.'})
   if(fault)return
  }
 }
 function step(){
  if(fault||ended)return false
  if(at>=ops.length){ended='The program ran past its last line. End it with halt.';return false}
  if(++steps>100000){ended='Stopped after 100,000 steps. This loop may never end.';return false}
  const [op,a,b,c]=ops[at].w,val=x=>/^[ABCD]$/.test(x)?r[x]:+x;at++
  const cell=()=>{const i=val(b);if(i<0||i>15){ended='There is no memory cell '+i+'. The cells run from 0 to 15.';return -1}return i}
  if(op==='set'||op==='mov')r[a]=val(b);else if(op==='add')r[a]+=val(b);else if(op==='sub')r[a]-=val(b)
  else if(op==='load'){const i=cell();if(i>=0)r[a]=mem[i]}else if(op==='store'){const i=cell();if(i>=0)mem[i]=r[a]}
  else if(op==='jmp')at=labels[a];else if(op==='jnz'){if(r[a])at=labels[b]}else if(op==='jlt'){if(r[a]<r[b])at=labels[c]}
  else if(op==='out')out.push(r[a]);else if(op==='halt'){ended='Halted after '+steps+' steps.';at--}
  return !ended
 }
 function show(){
  const next=ops[at]
  box.innerHTML=fault?'<b class="simBad">'+k.esc(fault)+'</b>':(ended?'<b>'+ended+'</b>':'Step '+steps+'. Next: '+(next?'line '+next.n+', <code>'+k.esc(next.s)+'</code>':'nothing'))+'<br>Output: <b>'+(out.join(', ')||'none yet').replaceAll('-','−')+'</b>'
  state.innerHTML='<table><thead><tr>'+['A','B','C','D'].map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody><tr>'+['A','B','C','D'].map(x=>'<td>'+String(r[x]).replace('-','−')+'</td>').join('')+'</tr></tbody></table><table aria-label="Memory cells 0 to 15"><tbody>'+[0,1].map(y=>'<tr>'+Array.from({length:8},(_,x)=>'<td><small>'+(y*8+x)+'</small><br>'+mem[y*8+x]+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
 }
 function reset(){run.stop();r={A:0,B:0,C:0,D:0};mem=Array(16).fill(0);at=steps=0;out=[];ended='';read();show()}
 reset()
},

'maze-search'(k){
 const W=31,H=19,{view,panel}=k.split()
 let wall,start,goal,order=[],path=[],seen=0
 const S=20,id=(x,y)=>y*W+x
 const c=k.canvas(view,W*S,H*S,'A grid with walls, a start on the left and a goal on the right.',pen=>{
  const rank=new Map(order.slice(0,seen).map((v,i)=>[v,i]))
  for(let i=0;i<W*H;i++){const x=i%W*S,y=(i/W|0)*S;pen.fillStyle=wall[i]?k.color('ink'):rank.has(i)?k.color('neg'):k.color('paper');pen.globalAlpha=rank.has(i)&&!wall[i]?.25+.5*rank.get(i)/order.length:1;pen.fillRect(x+.5,y+.5,S-1,S-1)}
  pen.globalAlpha=1;const mid=i=>[i%W*S+S/2,(i/W|0)*S+S/2]
  if(seen>=order.length&&path.length)k.line(pen,path.map(mid),k.color('red'),6)
  k.dot(pen,...mid(start),8,k.color('red'),k.color('paper'));pen.fillStyle=k.color('red');const [gx,gy]=mid(goal);pen.fillRect(gx-8,gy-8,16,16);pen.strokeStyle=k.color('paper');pen.lineWidth=2;pen.strokeRect(gx-8,gy-8,16,16)
  if(cur>=0&&document.activeElement===c.el){const [x,y]=mid(cur);pen.strokeStyle=k.color('red');pen.lineWidth=3;pen.strokeRect(x-9,y-9,18,18)}
 })
 let mode=null,cur=-1
 const cell=e=>{const [x,y]=c.at(e);return id(Math.max(0,Math.min(W-1,x/S|0)),Math.max(0,Math.min(H-1,y/S|0)))}
 const clean=()=>{play.stop();order=[];path=[];seen=0}
 c.el.style.touchAction='none';c.el.tabIndex=0
 c.el.onpointerdown=e=>{const i=cell(e);clean();mode=i===start?'start':i===goal?'goal':wall[i]?'open':'wall';c.el.setPointerCapture(e.pointerId);paint(i)}
 c.el.onpointermove=e=>{if(mode)paint(cell(e))};c.el.onpointerup=()=>mode=null
 c.el.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-W,ArrowDown:W}[e.key];if(cur<0)cur=start;if(d){e.preventDefault();const n=cur+d;if(n>=0&&n<W*H&&(Math.abs(d)>1||(n/W|0)===(cur/W|0)))cur=n;c.draw()}if(e.key===' '){e.preventDefault();clean();mode=wall[cur]?'open':'wall';paint(cur);mode=null}}
 function paint(i){if(mode==='start'){if(!wall[i]&&i!==goal)start=i}else if(mode==='goal'){if(!wall[i]&&i!==start)goal=i}else if(i!==start&&i!==goal)wall[i]=mode==='wall';box.textContent='Press Search to try this map.';c.draw()}
 const how=k.choice(panel,'Search',['Breadth first','Depth first','Greedy','A*'],()=>{clean();c.draw()},3)
 const row=k.row(panel),play=k.player(row,()=>{seen=Math.min(order.length,seen+3);c.draw();if(seen>=order.length){report();return false}},'Search')
 play.button.onclick=()=>{if(play.on){play.stop();return}if(!order.length||seen>=order.length)search();if(k.still()){seen=order.length;c.draw();report()}else play.start()}
 k.button(row,'New maze',()=>{carve();fresh()});k.button(row,'Clear walls',()=>{wall.fill(false);fresh()})
 k.button(k.row(panel),'Compare all four',()=>{const old=how.value;const rows=[0,1,2,3].map(i=>{how.value=i;search();return [['Breadth first','Depth first','Greedy','A*'][i],order.length,path.length?path.length-1:'none']});how.value=old;clean();c.draw();box.innerHTML='<table><thead><tr><th>Search</th><th>Visited</th><th>Path</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+r.join('</td><td>')+'</td></tr>').join('')+'</tbody></table>'})
 const box=k.status(panel);k.note(panel,'Drag to draw or erase walls. Drag the dot or the square to move the start or the goal. With a keyboard, use the arrow keys and Space.')
 const near=i=>[i%W?i-1:-1,i%W<W-1?i+1:-1,i-W,i+W].filter(j=>j>=0&&j<W*H&&!wall[j]),far=i=>Math.abs(i%W-goal%W)+Math.abs((i/W|0)-(goal/W|0))
 function search(){
  const m=how.value,from=new Map([[start,-1]]),dist=new Map([[start,0]]),done=new Set();let open=[start];order=[];path=[];seen=0
  while(open.length){
   let at=0;if(m===1)at=open.length-1;if(m>1){let best=1e9;open.forEach((v,i)=>{const s=far(v)*1.0001+(m===3?dist.get(v):0);if(s<best){best=s;at=i}})}
   const i=open.splice(at,1)[0];if(done.has(i))continue;done.add(i);order.push(i);if(i===goal)break
   for(const j of near(i)){const d=dist.get(i)+1;if(done.has(j)||(m!==1&&dist.has(j)&&dist.get(j)<=d))continue;dist.set(j,d);from.set(j,i);open.push(j)}
  }
  if(done.has(goal))for(let i=goal;i>=0;i=from.get(i))path.unshift(i)
 }
 const report=()=>box.innerHTML=path.length?'It visited <b>'+order.length+'</b> squares and found a path of <b>'+(path.length-1)+'</b> steps.':'It visited '+order.length+' squares. <b>No path leads to the goal.</b>'
 function carve(){
  wall=Array(W*H).fill(true);const stack=[id(1,1)];wall[id(1,1)]=false
  while(stack.length){const i=stack.at(-1),x=i%W,y=i/W|0,go=[[2,0],[-2,0],[0,2],[0,-2]].filter(([a,b])=>x+a>0&&x+a<W&&y+b>0&&y+b<H&&wall[id(x+a,y+b)]);if(!go.length){stack.pop();continue}const [a,b]=go[Math.random()*go.length|0];wall[id(x+a/2,y+b/2)]=wall[id(x+a,y+b)]=false;stack.push(id(x+a,y+b))}
  // Open a few extra gaps, so that more than one path exists.
  for(let n=0;n<70;n++){const x=1+(Math.random()*(W-2)|0),y=1+(Math.random()*(H-2)|0);wall[id(x,y)]=false}
 }
 function fresh(){clean();start=id(1,1);goal=id(W-2,H-2);wall[start]=wall[goal]=false;box.textContent='Choose a search and press Search.';c.draw()}
 carve();fresh()
}
}
