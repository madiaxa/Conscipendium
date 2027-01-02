;(()=>{
// The list of tests is in the page itself. The setup, the questions, the result of one test and the record of all answers are drawn inside #exam.
// There are four modes: diagnostic, practice, examination and review. docs/DESIGN.md says what each one promises the reader.
const exam=$('#exam'),hub=$('#testHub'),lookup=id=>library.find(p=>p.id===id)
const groupOf=id=>testData.find(g=>g.parts.includes(id))
const tested=[...new Set(testData.flatMap(g=>g.parts))]
const rich=t=>esc(String(t)).split(/(`[^`]+`)/).map(s=>s[0]==='`'&&s.length>1?'<code>'+s.slice(1,-1)+'</code>':s.replace(/\*(?! )([^*]+?)\*/g,'<i>$1</i>')).join('')
const plain=s=>String(s).split(/(`[^`]+`)/).map(t=>t[0]==='`'?t.slice(1,-1):t.replace(/\*(?! )([^*]+?)\*/g,'$1')).join('')
function shuffle(list){
 const out=list.slice()
 for(let i=out.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]
 }
 return out
}
// Lists must not start in the right order, or there is nothing to do.
function scramble(list){
 let out=shuffle(list)
 for(let i=0;i<20&&out.every((v,k)=>v===list[k]);i++)out=shuffle(list)
 return out
}
function hash(text){let h=5381;for(const c of text)h=(h*33^c.codePointAt(0))>>>0;return h.toString(36)}

// Written answers. Small differences in typing should not count as mistakes.
const tidy=s=>String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘]/g,"'").replace(/[−–—‐-]/g,'-').replace(/×/g,'*').replace(/\s+/g,' ').trim().replace(/[.!?]$/,'').replace(/^(the|a|an) /,'')
const tight=s=>tidy(s).replace(/[\s-]/g,'')
function number(s){
 const t=String(s).replace(/[−–]/g,'-').replace(/,(?=\d{3}(\D|$))/g,'').replace(',','.').replace(/\s*([/^])\s*/g,'$1').trim()
 const m=t.match(/^[$€£]?\s*([+-]?\d*\.?\d+(?:e[+-]?\d+)?)(?:\/(\d+\.?\d*))?\s*([^\d]*)$/i)
 return m?Number(m[1])/(m[2]===undefined?1:Number(m[2])):NaN
}
function near(a,b){
 // True when one missing, extra, wrong or swapped letter separates two words.
 if(Math.abs(a.length-b.length)>1)return false
 let i=0;while(i<a.length&&a[i]===b[i])i++
 const x=a.slice(i),y=b.slice(i)
 return x.slice(1)===y.slice(1)||x===y.slice(1)||x.slice(1)===y||(x[0]===y[1]&&x[1]===y[0]&&x.slice(2)===y.slice(2))
}
// Formulas. An answer is right if it has the same values as the expected one, so 2x·cos(x²) and cos(x^2)*2*x are the same.
const powers='⁰¹²³⁴⁵⁶⁷⁸⁹⁻ⁿˣ',flat='0123456789-nx'
const calls={sin:Math.sin,cos:Math.cos,tan:Math.tan,sinh:Math.sinh,cosh:Math.cosh,tanh:Math.tanh,exp:Math.exp,ln:Math.log,log:Math.log10,sqrt:Math.sqrt,abs:Math.abs,sigmoid:v=>1/(1+Math.exp(-v)),relu:v=>Math.max(0,v)}
function formula(text){
 // Returns {names, at}: the letters in the formula and a function from their values to a number. Returns null if it cannot be read.
 const s=String(text).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻ⁿˣ]+/g,m=>'^('+[...m].map(c=>flat[powers.indexOf(c)]).join('')+')').replace(/[−–]/g,'-').replace(/[×·⋅]/g,'*').replace(/÷/g,'/').replace(/\*\*/g,'^').replace(/√/g,'sqrt').replace(/π/g,'pi').replace(/[[{]/g,'(').replace(/[\]}]/g,')')
 const parts=s.match(/\d*\.?\d+|sigmoid|relu|sinh|cosh|tanh|sin|cos|tan|exp|ln|log|sqrt|abs|pi|[a-zA-Zα-ωΑ-Ω]|[-+*/^()]|\S/g)||[]
 const names=new Set();let i=0
 const eat=c=>parts[i]===c&&++i,starts=()=>parts[i]!==undefined&&/^[\d.(a-zA-Zα-ωΑ-Ω]/.test(parts[i])
 const need=v=>{if(!v)throw 0;return v}
 function sum(){let a=product();for(;;){if(eat('+')){const l=a,q=product();a=v=>l(v)+q(v)}else if(eat('-')){const l=a,q=product();a=v=>l(v)-q(v)}else return a}}
 function product(){let a=signed();for(;;){if(eat('*')){const l=a,q=signed();a=v=>l(v)*q(v)}else if(eat('/')){const l=a,q=signed();a=v=>l(v)/q(v)}else if(starts()){const l=a,q=power();a=v=>l(v)*q(v)}else return a}}
 function signed(){if(eat('-')){const a=signed();return v=>-a(v)}eat('+');return power()}
 function power(){const a=atom();if(!eat('^'))return a;const b=signed();return v=>a(v)**b(v)}
 function atom(){
  const p=need(parts[i++])
  if(p==='('){const a=sum();need(eat(')'));return a}
  if(/^[\d.]/.test(p))return ()=>Number(p)
  if(Object.hasOwn(calls,p)){
   let raise=null;if(eat('^'))raise=eat('(')?(a=>(need(eat(')')),a))(sum()):signed()
   // Without parentheses the function takes the whole product after it, as in sin 2x.
   let a
   if(parts[i]==='(')a=atom()
   else{a=signed();while(starts()&&!Object.hasOwn(calls,parts[i])){const l=a,q=power();a=v=>l(v)*q(v)}}
   return raise?v=>calls[p](a(v))**raise(v):v=>calls[p](a(v))
  }
  if(p==='pi')return ()=>Math.PI
  if(p==='e')return ()=>Math.E
  if(!/^[a-zA-Zα-ωΑ-Ω]$/.test(p))throw 0
  names.add(p);return v=>v[p]
 }
 try{const at=sum();if(i<parts.length)return null;return {names:[...names],at}}catch{return null}
}
function sameFormula(text,want){
 const a=formula(text),b=formula(want);if(!a||!b||a.names.some(n=>!b.names.includes(n)))return false
 let seen=0
 for(const start of [.37,.81,1.23,1.9,2.6,-.44,-1.7]){
  const v={};b.names.forEach((n,k)=>v[n]=start+k*.613)
  const x=a.at(v),y=b.at(v)
  if(!Number.isFinite(y))continue
  if(!Number.isFinite(x)||Math.abs(x-y)>1e-7*Math.max(1,Math.abs(y)))return false
  seen++
 }
 return seen>1
}
function blankRight(b,text){
 if(!String(text||'').trim())return false
 if(b.formula)return sameFormula(text,b.formula)
 if(b.number!==undefined)return Math.abs(number(text)-b.number)<=b.within+1e-9
 const t=tidy(text)
 return b.accept.some(a=>{const v=tidy(a);return t===v||tight(t)===tight(v)||(v.length>6&&/^[a-z ]+$/.test(v)&&near(tight(t),tight(v)))})
}
function readBlanks(text){
 let code=false
 return text.split(/\[\[|\]\]/).map((s,i)=>{
  if(i%2===0){
   // A blank inside a piece of code splits it, so each half gets its own marks.
   const open=code;if(s.split('`').length%2===0)code=!code
   return ((open?'`':'')+s+(code?'`':'')).replace(/``/g,'')
  }
  if(s[0]==='#'){const [n,w]=s.slice(1).split('~');return {number:Number(n),within:Number(w||0),show:n.replace('-','−')}}
  if(s[0]==='=')return {formula:s.slice(1),show:s.slice(1)}
  const accept=s.split(';').map(v=>v.trim());return {accept,show:accept[0]}
 })
}

// Every kind of question knows how to start, draw itself, judge an answer and put one into words.
const mark=ok=>'<b class="mark">'+(ok?'✓':'✗')+'<span class="hush">'+(ok?' right':' wrong')+'</span></b>'
const cls=(...names)=>' class="'+names.filter(Boolean).join(' ')+'"'
function chips(q,a,locked,cell){
 // Matching and sorting share one mechanism. a.at gives the place of each card, or −1 while it waits.
 const card=i=>{
  const ok=q.home[i]===a.at[i]
  return '<button type="button" data-card="'+i+'" data-f="card'+i+'" aria-pressed="'+(a.held===i)+'"'+cls('chip',locked&&(ok?'good':'bad'))+(locked?' disabled':'')+'>'+rich(q.cards[i])+(locked?mark(ok):'')+'</button>'
 }
 const waiting=q.deal.filter(i=>a.at[i]<0)
 const places=q.places.map((name,p)=>{
  const inside=q.deal.filter(i=>a.at[i]===p).map(card).join('')
  return '<div class="place" data-place="'+p+'"><div class="placeName">'+rich(name)+'</div><div class="slot">'+inside+(locked||(cell&&inside)?'':'<button type="button" class="drop" data-drop="'+p+'" data-f="drop'+p+'"'+(a.held===null?' disabled':'')+' aria-label="Put the chosen card in '+esc(plain(name))+'">'+(a.held===null?'':'Place here')+'</button>')+'</div></div>'
 }).join('')
 return '<div class="tray"'+(locked&&!waiting.length?' hidden':'')+' data-place="-1">'+(waiting.map(card).join('')||'<span class="guide">Every card is placed. Choose one to move it.</span>')+'</div><div class="places'+(cell?' pairs':'')+'">'+places+'</div>'
}
const cardKind=(name,tip,cell)=>({name,tip,group:'written',
 start:q=>({at:q.cards.map(()=>-1),held:null}),
 ready:(q,a)=>a.at.every(p=>p>=0),
 right:(q,a)=>a.at.every((p,i)=>p===q.home[i]),
 best:q=>({at:q.home.slice(),held:null}),part:(q,a)=>[a.at.filter((p,i)=>p===q.home[i]).length,a.at.length],
 draw:(q,a,locked)=>chips(q,a,locked,cell),
 say:(q,a)=>q.places.map((p,k)=>'<b>'+rich(p)+'</b>: '+(q.cards.filter((c,i)=>a.at[i]===k).map(rich).join(', ')||'nothing')).join('<br>')
})
const figure=(name,tip,more)=>Object.assign({name,tip,group:'figure',
 start:q=>q.start(),ready:(q,a)=>q.ready?q.ready(a):true,right:(q,a)=>q.ok(a),best:q=>q.answer(),
 draw:(q,a,locked)=>q.draw(a,locked),say:(q,a)=>rich(q.say(a))},more)
// Typed answers. A blank is a word, a number or a formula, and gap() draws the field for it.
function gap(b,n,q,a,locked){
 const ok=locked&&blankRight(b,a[n]),wide=b.number!==undefined?6:Math.max(9,Math.min(26,Math.ceil(b.show.length/5)*5+3))
 return '<span class="gap'+(locked?ok?' good':' bad':'')+'"><input data-blank="'+n+'" data-f="blank'+n+'" aria-label="'+(q.blanks.length>1?'Blank '+(n+1)+' of '+q.blanks.length:'Your answer')+'" autocomplete="off" autocapitalize="off" spellcheck="false" type="text" size="'+wide+'" value="'+esc(a[n]||'').replaceAll('"','&quot;')+'"'+(locked?' disabled':'')+'>'+(locked?mark(ok):'')+'</span>'
}
const typing=(name,tip)=>({name,tip,group:'written',
 start:q=>q.blanks.map(()=>''),ready:(q,a)=>a.every(s=>s.trim()),right:(q,a)=>q.blanks.every((b,i)=>blankRight(b,a[i])),best:q=>q.blanks.map(b=>b.show),
 say:(q,a)=>a.map(esc).join(' · '),part:(q,a)=>[q.blanks.filter((b,i)=>blankRight(b,a[i])).length,q.blanks.length]})
const pointsNeeded=q=>Math.ceil(q.points.length*.75)
const kinds={
 choice:{name:'Multiple choice',tip:'Choose one answer.',group:'choice',
  start:()=>null,ready:(q,a)=>a!==null,right:(q,a)=>a===q.answer,best:q=>q.answer,say:(q,a)=>rich(a),
  draw:(q,a,locked)=>'<fieldset class="options" aria-labelledby="prompt">'+q.options.map((v,i)=>'<label'+cls(locked&&v===q.answer&&'good',locked&&a===v&&v!==q.answer&&'bad',!locked&&q.cut?.includes(v)&&'cut')+'><input type="radio" name="choice" data-option="'+i+'" data-f="option'+i+'"'+(a===v?' checked':'')+(locked||q.cut?.includes(v)?' disabled':'')+'><span>'+rich(v)+'</span>'+(locked&&(v===q.answer||a===v)?mark(v===q.answer):'')+'</label>').join('')+'</fieldset>'},
 pick:{name:'Choose all that apply',tip:'More than one answer can be right. Choose every one that fits.',group:'written',
  start:()=>[],ready:(q,a)=>a.length>0,right:(q,a)=>q.items.every((v,i)=>v.ok===a.includes(i)),best:q=>q.items.map((v,i)=>v.ok?i:-1).filter(i=>i>=0),
  say:(q,a)=>a.slice().sort((x,y)=>x-y).map(i=>rich(q.items[i].text)).join('<br>'),part:(q,a)=>[q.items.filter((v,i)=>v.ok===a.includes(i)).length,q.items.length],
  draw:(q,a,locked)=>'<fieldset class="options" aria-labelledby="prompt">'+q.items.map((v,i)=>{const on=a.includes(i);return '<label'+cls(locked&&v.ok&&'good',locked&&on&&!v.ok&&'bad')+'><input type="checkbox" data-tick="'+i+'" data-f="tick'+i+'"'+(on?' checked':'')+(locked?' disabled':'')+'><span>'+rich(v.text)+'</span>'+(locked&&(v.ok||on)?mark(v.ok===on):'')+'</label>'}).join('')+'</fieldset>'},
 fill:{...typing('Fill in the blank','Type your answer. Capital letters and small slips in spelling do not count against you.'),draw:()=>'',
  title:(q,a,locked)=>{let n=-1;return q.pieces.map(p=>{
   if(typeof p==='string')return rich(p)
   n++;return gap(p,n,q,a,locked)
  }).join('')}},
 number:{...typing('Work it out',''),
  draw:(q,a,locked)=>'<div class="typed">'+gap(q.blanks[0],0,q,a,locked)+(q.unit?'<span class="unit">'+rich(q.unit)+'</span>':'')+'</div>'},
 grid:{...typing('Complete the table','Work out each empty cell.'),
  draw:(q,a,locked)=>{let n=-1;const cell=c=>c.map(p=>typeof p==='string'?rich(p):gap(p,++n,q,a,locked)).join('');return '<div class="tapTable"><table><thead><tr>'+q.rows[0].map(c=>'<th scope="col">'+cell(c)+'</th>').join('')+'</tr></thead><tbody>'+q.rows.slice(1).map(r=>'<tr>'+r.map((c,i)=>i?'<td>'+cell(c)+'</td>':'<th scope="row">'+cell(c)+'</th>').join('')+'</tr>').join('')+'</tbody></table></div>'}},
 // No program can judge a paragraph. The reader compares it with a model answer and ticks the points it makes.
 write:{name:'Explain in your own words',tip:'Write a few sentences. You will compare them with a model answer and mark them yourself.',group:'written',
  start:()=>({text:'',points:[]}),ready:(q,a)=>a.text.trim().length>=20,right:(q,a)=>a.points.length>=pointsNeeded(q),best:q=>({text:q.why,points:q.points.map((_,i)=>i)}),
  say:(q,a)=>esc(a.text),part:(q,a)=>[a.points.length,q.points.length],
  draw:(q,a,locked)=>'<textarea data-essay data-f="essay" rows="6" aria-labelledby="prompt"'+(locked?' readonly':'')+'>'+esc(a.text)+'</textarea>'+(locked?'<div class="modelAnswer"><p><b>Model answer</b> '+rich(q.why)+'</p></div><fieldset class="options points"><legend>Which of these points does your answer make? '+pointsNeeded(q)+' of '+q.points.length+' count as a right answer.</legend>'+q.points.map((t,i)=>'<label><input type="checkbox" data-point="'+i+'" data-f="point'+i+'"'+(a.points.includes(i)?' checked':'')+'><span>'+rich(t)+'</span></label>').join('')+'</fieldset>':'')},
 order:{name:'Put in order',tip:'Drag the rows, or use the arrows.',group:'written',
  start:q=>q.deal.slice(),ready:()=>true,right:(q,a)=>a.every((v,i)=>q.items[v]===q.items[i]),best:q=>q.items.map((_,i)=>i),
  say:(q,a)=>a.map((v,i)=>(i+1)+'. '+rich(q.items[v])).join('<br>'),part:(q,a)=>[a.filter((v,i)=>q.items[v]===q.items[i]).length,a.length],
  draw:(q,a,locked)=>'<ol class="ranks">'+a.map((v,i)=>{const ok=q.items[v]===q.items[i];return '<li data-row="'+i+'"'+cls(locked&&(ok?'good':'bad'))+'><span class="grip" aria-hidden="true">'+(i+1)+'</span><span class="rankText">'+rich(q.items[v])+'</span>'+(locked?mark(ok):'<span class="nudge"><button type="button" data-move="'+i+',-1" data-f="up'+v+'" aria-label="Move '+esc(plain(q.items[v]))+' up"'+(i?'':' disabled')+'>↑</button><button type="button" data-move="'+i+',1" data-f="down'+v+'" aria-label="Move '+esc(plain(q.items[v]))+' down"'+(i<a.length-1?'':' disabled')+'>↓</button></span>')+'</li>'}).join('')+'</ol>'},
 match:cardKind('Match the pairs','Choose a card, then choose its place. You can also drag it.',true),
 sort:cardKind('Sort into groups','Choose a card, then choose its group. You can also drag it.',false),
 dial:figure('Set the controls','Move the sliders until the drawing shows your answer.'),
 spot:figure('Find it in the drawing','Choose one marked place.'),
 tap:figure('Find it in the text or table','Choose the part that answers the question.'),
 switches:figure('Set the switches','Turn each part on or off.'),
 path:figure('Trace the route','Choose the stops in order. Choose the last one again to take it back.'),
 board:figure('Play on the board','Choose a piece, then its destination. The other side answers by itself.'),
 marks:figure('Mark the squares','Choose every square that fits. Choose a square again to clear it.')
}
const typeNames={all:'Mixed',figure:'Interactive',written:'Written',choice:'Multiple choice'}

// A choice between plain numbers can also be asked without the choices, and then nobody can guess. The page does this by itself.
function typedForm(ask,all){
 const shape=/^([−-]?\d[\d,]*(?:\.(\d+))?)(?: ?(%|°)| ([a-zA-Zµ°Å€$][^\d]{0,24}))?$/,m=all[0].match(shape)
 if(!m||!all.every(t=>/\d/.test(t))||/\b(which|these|following|closest|nearest|about|roughly|approximately|best|digits?|written|write)\b/i.test(ask))return null
 const places=(m[2]||'').length,value=number(m[1]),unit=m[3]||m[4]||''
 // The same unit has to fit every choice, and no wrong choice may pass as the right number. Otherwise the choices are part of the question.
 if((unit&&!all.every(t=>t.endsWith(unit)))||all.slice(1).some(t=>Math.abs(number(t)-value)<=(places?.5*10**-places:0)+1e-9))return null
 return {value,within:places?.5*10**-places:0,unit,show:m[1],note:places?'Round to '+(places===1?'one decimal place':places+' decimal places')+' if your result has more.':'Type a number.'}
}
// Skills. src/content/tests/skills holds one file for each lesson. A question without an entry there belongs to a skill named after its section.
const reasons={recall:'Recall',explain:'Explanation',calculate:'Calculation',interpret:'Interpretation',apply:'Application',design:'Design',judge:'Judgment'}
const levels=['','Foundation','Standard','Demanding'],skills={}
function describe(q,p){
 const bank=skillBank[q.id],row=bank?.questions[q.key]
 if(row){
  const [at,level,reason,slip,hint]=row,[slug,name,anchor,weak,strong]=bank.skills[at]
  const named=slip.match(/^([1-9])=(.*)$/s)
  q.skill=q.id+'/'+slug;q.level=level;q.reason=reason;q.slip=named?named[2]:slip;q.slipAt=named&&q.all?q.all[+named[1]]:null;q.hint=hint||''
  skills[q.skill]??={id:q.skill,lesson:q.id,slug,name,anchor,weak,strong}
 }else{
  const part=p.parts.find(s=>s[0]===q.anchor)
  q.skill=q.id+'/'+q.anchor;q.level=0;q.reason=q.slip=q.hint='';q.slipAt=null
  skills[q.skill]??={id:q.skill,lesson:q.id,slug:q.anchor,name:(part?part[1]:p.name).replace(/^.* · /,''),anchor:q.anchor,weak:['',''],strong:['','']}
 }
 return q
}
const byKey={}
function questionFor(key){if(!Object.keys(byKey).length)for(const q of tested.flatMap(questionsFor))byKey[q.key]=q;return byKey[key]}
const skillsOf=ids=>[...new Set(ids.flatMap(questionsFor).map(q=>q.skill))].map(k=>skills[k])

// One list for each lesson, whatever file a question comes from.
const shelf={}
function questionsFor(id){
 if(shelf[id])return shelf[id]
 const p=lookup(id),list=[]
 const add=(anchor,kind,ask,why,rest)=>list.push(Object.assign({id,anchor,kind,ask,why,key:hash(id+ask)},rest))
 for(const [anchor,ask,...all] of questionBank[id]||[]){const why=all.pop();add(anchor,'choice',ask,why,{answer:all[0],all,typed:typedForm(ask,all)})}
 for(const [anchor,kind,ask,body,why] of exerciseBank[id]||[]){
  const rows=body.split(' // ')
  if(kind==='fill'){const pieces=readBlanks(ask);add(anchor,kind,ask,why,{pieces,blanks:pieces.filter(s=>typeof s!=='string')})}
  if(kind==='pick')add(anchor,kind,ask,why,{all:rows.map(s=>({ok:s[0]==='+',text:s.slice(1)}))})
  if(kind==='grid'){const cells=rows.map(r=>r.split(' ;; ').map(readBlanks));add(anchor,kind,ask,why,{rows:cells,blanks:cells.flat(2).filter(s=>typeof s!=='string')})}
  if(kind==='write')add(anchor,kind,ask,why,{points:rows})
  if(kind==='order')add(anchor,kind,ask,why,{items:rows})
  if(kind==='match'){const pairs=rows.map(s=>s.split(' :: '));add(anchor,kind,ask,why,{places:pairs.map(x=>x[0]),cards:pairs.map(x=>x[1]),home:pairs.map((_,i)=>i)})}
  if(kind==='sort'){
   const bins=rows.map(s=>s.split(' :: ')),cards=[],home=[]
   bins.forEach(([,list],i)=>list.split(' ;; ').forEach(c=>{cards.push(c);home.push(i)}))
   add(anchor,kind,ask,why,{places:bins.map(b=>b[0]),cards,home})
  }
 }
 for(const f of figureBank)if(f.id===id)add(f.anchor,f.kind,f.ask,f.why,f)
 return shelf[id]=p?list.map(q=>describe(q,p)):[]
}
// Shuffled parts are chosen again each time a question is used. Pass true to keep the choices of a question that could be asked without them.
function deal(q,choices=false){
 const x={...q}
 if(q.kind==='choice'){
  x.options=shuffle(q.all)
  if(q.typed&&!choices)Object.assign(x,{kind:'number',blanks:[{number:q.typed.value,within:q.typed.within,show:q.typed.show}],unit:q.typed.unit,note:q.typed.note})
 }
 if(q.kind==='pick')x.items=shuffle(q.all)
 if(q.kind==='order')x.deal=scramble(q.items.map((_,i)=>i))
 if(q.cards)x.deal=scramble(q.cards.map((_,i)=>i))
 return x
}

// The reader's record stays in this browser. "answers" holds the last outcome of each question. "testLog" adds a level from 0 to 6 and the day,
// from which Review works out when a question should return. "testHistory" lists finished tests, and "testRun" is the test that is still open.
const stored=(k,empty)=>{try{return JSON.parse(pref(k)||'null')??empty}catch{return empty}}
let memory=stored('answers',{}),log=stored('testLog',{}),past=stored('testHistory',[])
if(Object.keys(memory).length){
 let moved=false
 for(const [now,then] of [['music','compose'],['contribute','interactive'],['dynamicweb','interactive'],['internet','messaging']])for(const q of questionsFor(now)){
  const old=hash(then+q.ask)
  if(!Object.hasOwn(memory,old))continue
  if(!Object.hasOwn(memory,q.key))memory[q.key]=memory[old]
  delete memory[old]
  moved=true
 }
 if(moved)pref('answers',JSON.stringify(memory))
}
if(typeof mergedLessons!=='undefined'){
 let changed=false;
 for(const q of questionsFor('structures')){
  const origin=Object.entries(mergedLessons).find(([id,merge])=>q.anchor.startsWith(id+'-'));
  if(!origin)continue;
  const old=hash(origin[0]+q.ask);
  for(const record of [memory,log]){
   if(!Object.hasOwn(record,old))continue;
   if(!Object.hasOwn(record,q.key))record[q.key]=record[old];
   delete record[old];
   changed=true;
  }
 }
 if(changed){pref('answers',JSON.stringify(memory));pref('testLog',JSON.stringify(log))}
}
const gaps=[1,2,6,14,30,60,120]
const today=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5)
// before is the entry from before this test, so that marking an answer twice counts once. A level rises only on a later day,
// because a right answer straight after reading the solution shows little.
function remember(q,ok,before){
 const day=today()
 memory[q.key]=ok?1:0
 log[q.key]=!ok?[0,day]:!before?[1,day]:[before[1]<day?Math.min(6,before[0]+1):before[0],day]
 pref('answers',JSON.stringify(memory));pref('testLog',JSON.stringify(log))
}
// How urgently a question should return. Zero means not now. Mistakes come first, then answers whose interval has passed.
function due(q){
 const last=memory[q.key],l=log[q.key]
 if(last===undefined)return 0
 if(last===0)return 1e6
 if(!l)return 1
 const late=today()-l[1]-gaps[l[0]]
 return late<0?0:2+late/gaps[l[0]]
}
const missed=()=>tested.flatMap(questionsFor).filter(q=>memory[q.key]===0)
const dueIn=ids=>shuffle(ids.flatMap(questionsFor)).map(q=>[due(q),q]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).map(x=>x[1])
const groupFor=q=>q.typed?'written':kinds[q.kind].group
const fits=(q,type)=>type==='all'||groupFor(q)===type||kinds[q.kind].group===type
const available=(ids,type,skill)=>ids.flatMap(questionsFor).filter(q=>fits(q,type)&&(!skill||q.skill===skill))

// Practice. Share the places evenly among lessons. In each lesson alternate between kinds, beginning with a different kind in the next lesson, and take questions not yet answered correctly first.
function sample(ids,size,type='all',skill=''){
 const fresh=list=>shuffle(list).sort((a,b)=>(memory[a.key]===1)-(memory[b.key]===1))
 const order=shuffle(['figure','written','choice'])
 const queues=shuffle(ids).map((id,n)=>{
  const rows=available([id],type,skill),stacks=order.map((_,i)=>order[(i+n)%3]).map(g=>fresh(rows.filter(q=>groupFor(q)===g))),out=[]
  for(let i=0;out.length<rows.length;i++){const next=stacks[i%3].shift();if(next)out.push(next)}
  return out
 })
 // Easier questions first, so that each one prepares for the next.
 return gentle(rounds(queues,size)).map(q=>deal(q,type==='choice'))
}
const gentle=list=>shuffle(list).sort((a,b)=>(a.level||2)-(b.level||2))
function rounds(queues,size){
 const out=[]
 for(let i=0;out.length<size&&queues.some(s=>s.length);i++){const next=queues[i%queues.length].shift();if(next)out.push(next)}
 return out
}
// One skill from each lesson in turn, so that the first skills of the list already cover every lesson.
const spread=ids=>rounds(shuffle(ids).map(id=>shuffle(skillsOf([id]))),1e5)
// Examination. Every skill gets a question before any skill gets its second. Questions that need an answer of the reader's own come before multiple choice.
function paper(ids,size){
 const seen=q=>log[q.key]?.[1]===today()
 const queues=spread(ids).map(s=>{
  const rows=shuffle(available([s.lesson],'all',s.id)).sort((a,b)=>seen(a)-seen(b)),own=rows.filter(q=>groupFor(q)!=='choice'),other=rows.filter(q=>groupFor(q)==='choice')
  return rounds([own,other],1e5)
 })
 return gentle(rounds(queues,size)).map(q=>deal(q))
}
const fullSize=ids=>Math.min(available(ids,'all').length,Math.max(40,Math.min(75,2*skillsOf(ids).length)))
const seconds=q=>(q.kind==='write'?300:q.kind==='grid'?210:q.reason==='calculate'||q.kind==='number'?150:groupFor(q)==='choice'?75:110)*(q.level===3?1.4:1)
// The share of seconds() for a paper that has not been drawn yet.
const guessMinutes=(pool,n)=>Math.max(5,Math.round(pool.reduce((t,q)=>t+seconds(q),0)/Math.max(1,pool.length)*n/300)*5)
const minutesFor=list=>Math.max(5,Math.ceil(list.reduce((t,q)=>t+seconds(q),0)/300)*5)
// Diagnostic. Up to twelve skills with one or two questions each. The second question is harder after a right answer and easier after a wrong one.
// With a length chosen by the reader, about two thirds of the questions open a new skill and the rest look closer.
function plan(ids,limit=0){
 const all=ids.length>1?spread(ids):skillsOf(ids),n=Math.min(limit?Math.ceil(limit/1.5):12,all.length)
 return Array.from({length:n},(_,i)=>all[ids.length>1?i:Math.floor(i*all.length/n)].id)
}
function probe(skill,level,used){
 const away=q=>Math.abs((q.level||2)-level)+(groupFor(q)==='choice'?.4:0)
 return shuffle(available([skills[skill].lesson],'all',skill)).filter(q=>!used.includes(q.key)&&q.kind!=='write').sort((a,b)=>away(a)-away(b))[0]
}

let run=null,setup={mode:'practice',size:'8',type:'all',paper:'full',time:'timed',back:'10',probe:'auto',own:'30'}
Object.assign(setup,stored('testSetup',{}))
if(!['8','12','20','own'].includes(setup.size))setup.size='8'
function mount(html,focus=true){
 hub.hidden=true;exam.hidden=false;exam.innerHTML=html
 const h=$('#exam h2')
 if(h&&focus){h.tabIndex=-1;h.focus({preventScroll:true})}
 if(focus)exam.scrollIntoView({block:'start'})
}
const top=(title,right='')=>'<div class="testHead"><a href="tests.html">← All tests</a><span>'+esc(title)+'</span>'+right+'</div>'
const plural=(n,word)=>n+' '+word+(n===1?'':'s')

// Setup
const modes={
 diagnostic:['Diagnostic','Find out what you already understand.','One or two questions on each skill. They adjust to your answers, and “I don’t know yet” is a good answer. The result says where to begin.'],
 practice:['Practice','Build a skill with help.','Hints, a second try and an explanation after each question.'],
 examination:['Examination','Test yourself across all the skills.','A long paper with a time limit and no help. You see the results after you hand it in.'],
 review:['Review','Go back to mistakes and older material.','Questions you missed come first. Questions you answered correctly return after 2, 6, 14, 30, 60 and 120 days.']
}
// Readers can choose the length of every test. Fewer than eight questions say too little about a skill.
const least=8,lengths={diagnostic:'probe',practice:'size',examination:'paper',review:'back'},owns=()=>setup[lengths[setup.mode]]==='own'
const ownSize=()=>/^\d+$/.test(String(setup.own).trim())&&+setup.own>=least?+setup.own:0
const probed=ids=>available(ids,'all').filter(q=>q.kind!=='write').length
// Some questions follow an argument whose standing the reader should know before the test begins.
const notices={zeta:{parts:['criterion','inert','density','theta','gaussnorm','toolkit','route','strategy','root','chain','thma','thmb','thmc','dirichletstep','assembly','reach'],
 text:'<b>Before you start</b> This test can include questions about steps in the 2026 proof of the Riemann hypothesis. Computers have checked its formal version. As of 24 December 2026, we had found no record that it was refereed and published, and mathematicians were still working to understand it. A right answer shows that you know what the argument says, not that the argument is settled. <a href="riemann-zeta-function.html#status">Read about its standing</a>'}}
const noticed=q=>!!notices[q.id]?.parts.includes(q.anchor)
function noticeFor(s){
 const pool=s.mode==='review'?dueIn(s.ids):available(s.ids,s.mode==='practice'?s.type:'all',s.skill)
 return [...new Set(pool.filter(noticed).map(q=>q.id))].map(id=>'<p>'+notices[id].text+'</p>').join('')
}
const seg=(name,label,rows)=>'<fieldset class="setRow"><legend>'+label+'</legend><div class="pills">'+rows.map(([v,text])=>'<label><input type="radio" name="'+name+'" data-set="'+name+'" data-f="'+name+v+'" value="'+v+'"'+(setup[name]===v?' checked':'')+'><span>'+text+'</span></label>').join('')+'</div></fieldset>'
const ownPill=['own','Your own number'],ownField=()=>'<label class="ownBox" id="ownBox"'+(owns()?'':' hidden')+'>Number of questions, at least '+least+' <input type="number" inputmode="numeric" min="'+least+'" step="1" data-own data-f="own" value="'+esc(String(setup.own))+'"></label>'
let cover=null
const chosen=()=>[...new Set(cover.lines.filter(l=>l.on).flatMap(l=>l.ids))]
function spec(){
 const mode=setup.mode,ids=chosen(),own=owns(),pool=mode==='diagnostic'&&own?probed(ids):mode==='review'&&own?dueIn(ids).length:available(ids,mode==='practice'?setup.type:'all',mode==='practice'?cover.skill:'').length
 const size=own?Math.min(pool,ownSize()):mode==='practice'?Math.min(pool,+setup.size):mode==='review'?Math.min(dueIn(ids).length,setup.back==='all'?1e5:+setup.back):mode==='examination'?setup.paper==='short'?Math.min(20,pool):setup.paper==='all'?pool:fullSize(ids):pool
 return {mode,ids,size,type:setup.type,skill:mode==='practice'?cover.skill:'',time:setup.time,title:cover.title,pool,limit:mode==='diagnostic'&&own?size:0}
}
function coverCount(){
 const s=spec(),none=!cover.lines.some(l=>l.on),held=stored('testRun',null),button=$('#startTest')
 let note
 const own=owns(),few=own&&!ownSize()
 if(none)note='Choose at least one line above.'
 else if(few)note='Choose a whole number of '+least+' or more.'
 else if(s.limit)note=plural(s.size,'question')+' on '+plural(Math.min(Math.ceil(s.limit/1.5),skillsOf(s.ids).length),'skill')+'.'
 else if(s.mode==='diagnostic')note='Up to '+Math.min(24,2*Math.min(12,skillsOf(s.ids).length))+' questions on '+plural(Math.min(12,skillsOf(s.ids).length),'skill')+'.'
 else if(s.mode==='practice')note=s.pool?plural(s.pool,'question')+' to draw from. Questions you have not answered correctly yet come first.':'There are no questions of this kind here. Choose another kind or another skill.'
 else if(s.mode==='examination')note=plural(s.size,'question')+' from '+plural(Math.min(s.size,skillsOf(s.ids).length),'skill')+'. Allow about '+guessMinutes(available(s.ids,'all'),s.size)*(setup.time==='extra'?1.5:1)+' minutes.'+(setup.time==='open'?'':' The exact limit depends on the questions drawn.')
 else note=s.size?plural(dueIn(s.ids).length,'question')+' due today.':'Nothing is due today. Questions appear here after you answer them in another mode.'
 if(own&&!few&&!none&&s.size&&ownSize()>s.size)note+=(s.mode==='review'?' Only ':' There are only ')+s.size+(s.mode==='review'?' are due, so you get them all.':' to choose from, so you get them all.')
 if(held&&s.size)note+=' Starting replaces your unfinished test, “'+held.spec.title+'”.'
 $('#poolNote').textContent=note
 button.textContent={diagnostic:'Start the diagnostic',practice:s.size?'Start with '+plural(s.size,'question'):'Start',examination:'Start the examination',review:s.size?'Review '+plural(s.size,'question'):'Review'}[s.mode]
 button.disabled=none||!s.size
 const box=$('#ownBox');if(box)box.hidden=!own
 $('#testNotice').innerHTML=none?'':noticeFor(s)
 $('#testNotice').hidden=!$('#testNotice').innerHTML
}
const skillLabel=(s,all)=>{const n=all.filter(q=>q.skill===s.id),r=n.filter(q=>memory[q.key]===1).length;return s.name+' ('+r+' of '+n.length+' right)'}
function drawCover(focus=true){
 const c=cover,m=setup.mode
 mount('<div class="examSheet cover">'+top(c.kicker)+'<h2>'+esc(c.title)+'</h2>'+
 '<label class="topicPick">Topic <select data-topicpick data-f="topicpick"><option value="mixed"'+(c.g?'':' selected')+'>Any subject</option>'+testData.map((g,i)=>[g,i]).sort((a,b)=>a[0].name.localeCompare(b[0].name)).map(([g])=>'<option value="'+g.parts[0]+'"'+(c.g===g?' selected':'')+'>'+esc(g.name)+'</option>').join('')+'</select></label>'+
 '<fieldset class="setRow"><legend>What is this test for?</legend><div class="modeCards">'+Object.entries(modes).map(([k,[name,aim,how]])=>'<label><input type="radio" name="mode" data-set="mode" data-f="mode'+k+'" value="'+k+'"'+(m===k?' checked':'')+'><span><b>'+name+'</b>'+aim+'<small>'+how+'</small></span></label>').join('')+'</div></fieldset>'+
 (c.lines.length>1&&!(m==='practice'&&c.skill)?'<fieldset class="setRow"><legend>'+c.legend+'</legend><div class="coverLines">'+c.lines.map((l,i)=>{const all=l.ids.flatMap(questionsFor),done=all.filter(q=>memory[q.key]===1).length;return '<label><input type="checkbox" data-line="'+i+'"'+(l.on?' checked':'')+'><span>'+esc(l.name)+'<small>'+plural(all.length,'question')+(done?', '+done+' answered correctly':'')+'</small></span></label>'}).join('')+'</div></fieldset>':'')+
 (m==='diagnostic'?seg('probe','How many questions?',[['auto','Let the test decide'],ownPill])+ownField():'')+
 (m==='practice'?(c.g?'<label class="topicPick">Skill <select data-skillpick data-f="skillpick"><option value="">All skills</option>'+c.g.parts.map(id=>{const all=questionsFor(id);return '<optgroup label="'+esc(lookup(id).name).replaceAll('"','&quot;')+'">'+skillsOf([id]).map(s=>'<option value="'+s.id+'"'+(c.skill===s.id?' selected':'')+'>'+esc(skillLabel(s,all))+'</option>').join('')+'</optgroup>'}).join('')+'</select></label>':'')+
  seg('size','How many questions?',[['8','8'],['12','12'],['20','20'],ownPill])+ownField()+seg('type','Which kind?',Object.entries(typeNames)):'')+
 (m==='examination'?seg('paper','How long?',[['short','Short paper'],['full','Full paper'],['all','Every question'],ownPill])+ownField()+seg('time','Time limit',[['timed','Standard time'],['extra','Half as much again'],['open','No limit']]):'')+
 (m==='review'?seg('back','How many questions?',[['10','10'],['20','20'],['all','All that are due'],ownPill])+ownField():'')+
 '<div class="testNotice" id="testNotice" role="note" hidden></div><div class="testFoot"><span id="poolNote" role="status"></span><button type="button" class="primary" id="startTest" data-go="start">Start</button></div>'+
 (c.links||'')+'</div>',focus)
 coverCount()
}
function redrawCover(){const f=document.activeElement?.dataset?.f;drawCover(false);if(f)$('#exam [data-f="'+f+'"]')?.focus()}
function seriesCover(g,only,skill=''){
 const one=g.parts.length===1
 run=null
 cover={g,skill,kicker:one?'One lesson':g.parts.length+(g.parts.some(id=>lookup(id).kind==='case')?' lessons and case studies':' lessons'),title:g.name,legend:'Which pages?',
  lines:g.parts.map(id=>({name:lookup(id).name,ids:[id],on:!only||only===id})),
  links:'<p class="reread">Read first: '+g.parts.map(id=>'<a href="'+lookup(id).url+'">'+esc(lookup(id).name)+'</a>').join(' · ')+'</p>'}
 drawCover()
}
function mixedCover(){
 run=null
 cover={g:null,skill:'',kicker:'Any subject',title:'Mixed test',legend:'Which subjects?',lines:Object.keys(subjects).map(k=>({name:subjects[k],ids:tested.filter(id=>lookup(id).cats.includes(k)),on:true})).filter(l=>l.ids.length).sort((a,b)=>a.name.localeCompare(b.name))}
 drawCover()
}

// Questions
const lists=['answers','checked','touched','tries','hints','cut','unknown','prior','flags','marked','stale']
function grow(q){
 run.questions.push(q);run.answers.push(kinds[q.kind].start(q))
 for(const k of ['checked','touched','unknown','flags','marked','stale'])run[k].push(false)
 run.tries.push(0);run.hints.push(0);run.cut.push([]);run.prior.push(null)
}
function begin(questions,s){
 run={spec:s,mode:s.mode,questions:[],step:0,done:false,began:Date.now(),deadline:0,plan:null}
 for(const k of lists)run[k]=[]
 if(s.mode==='diagnostic'){run.limit=s.limit||0;run.plan=plan(s.ids,run.limit);run.at=0;questions=[deal(probe(run.plan[0],2,[]))]}
 questions.forEach(grow)
 if(!questions.length){run=null;drawHub();return}
 if(s.mode==='examination'&&s.time!=='open')run.deadline=Date.now()+minutesFor(questions)*6e4*(s.time==='extra'?1.5:1)
 tick();keep();drawStep()
}
function start(s){
 const make={diagnostic:()=>[],practice:()=>sample(s.ids,s.size,s.type,s.skill),examination:()=>paper(s.ids,s.size),review:()=>shuffle(dueIn(s.ids).slice(0,s.size)).map(q=>deal(q))}
 begin(make[s.mode](),s)
}
// An open test survives a refresh. Each question is kept as its key and the order in which its parts were dealt.
function keep(){
 if(!run||run.done){pref('testRun','');return}
 const {questions,...rest}=run
 pref('testRun',JSON.stringify({...rest,dealt:questions.map(q=>({k:q.key,t:q.kind==='number',o:q.options,i:q.kind==='pick'?q.items.map(v=>v.text):undefined,d:q.deal}))}))
}
function restore(){
 const s=stored('testRun',null);if(!s)return false
 const same=(a,b)=>Array.isArray(a)&&a.length===b.length&&b.every(v=>a.includes(v))
 try{
  const questions=s.dealt.map((d,n)=>{
   const q=questionFor(d.k),x=deal(q,!d.t)
   if((x.kind==='number')!==d.t||(d.o&&!same(d.o,q.all))||(d.i&&!same(d.i,q.all.map(v=>v.text)))||(d.d&&!same(d.d,x.deal)))throw 0
   if(d.o)x.options=d.o
   if(d.i)x.items=d.i.map(t=>q.all.find(v=>v.text===t))
   if(d.d)x.deal=d.d
   if(s.cut[n].length)x.cut=s.cut[n]
   return x
  })
  const {dealt,...rest}=s;run={...rest,questions};cover=null
  tick();if(run&&!run.done)drawStep()
  return true
 }catch{pref('testRun','');run=null;return false}
}
let clock=null
function tick(){
 clearInterval(clock);clock=null
 if(!run||run.done||!run.deadline)return
 const left=Math.ceil((run.deadline-Date.now())/6e4)
 if(run.deadline<=Date.now()){finish(true);return}
 const el=$('#clock');if(el){el.textContent=left+' min left';el.classList.toggle('late',left<=5)}
 clock=setInterval(tick,5000)
}
const now=()=>[run.questions[run.step],run.answers[run.step],kinds[run.questions[run.step].kind]]
const answered=i=>run.touched[i]&&!run.unknown[i]&&kinds[run.questions[i].kind].ready(run.questions[i],run.answers[i])
const isRight=i=>answered(i)&&kinds[run.questions[i].kind].right(run.questions[i],run.answers[i])
const helped=i=>run.tries[i]>0||run.hints[i]>0
function body(q,a,locked){
 const k=kinds[q.kind]
 return '<h2 id="prompt">'+(k.title?k.title(q,a,locked):rich(q.ask))+'</h2><div class="answerArea kind-'+q.kind+'" data-area>'+k.draw(q,a,locked)+'</div>'
}
const readLink=q=>{const place=lookup(q.id),part=place.parts.find(s=>s[0]===q.anchor);return '<a href="'+place.url+'#'+q.anchor+'" target="_blank" rel="noopener">Read '+esc(part?part[1]:place.name)+' ↗</a>'}
const partsRight=(q,a)=>{const p=kinds[q.kind].part?.(q,a);return p&&p[1]>1&&q.kind!=='write'?' '+p[0]+' of '+p[1]+' parts are right.':''}
// The likely misconception. If it belongs to one wrong choice, it is named as the reader's own only when they chose that one.
const slipText=(q,a)=>!q.slip?'':'<p class="slip"><b>'+(q.kind==='choice'&&q.slipAt===a?'The idea behind that choice':'A common mistake here')+'</b> '+rich(q.slip)+'</p>'
function feedback(q,a,i){
 const k=kinds[q.kind],ok=isRight(i),self=q.kind==='write',late=ok&&helped(i)
 const head=self?(ok?'✓ Enough points for a right answer':'Mark your answer above'):ok?'✓ Correct'+(late?', with help':''):'✗ Not quite.'+partsRight(q,a)
 return '<div class="verdict '+(ok||self?'good':'bad')+'"><p class="verdictHead">'+head+'</p>'+(ok||self?'':slipText(q,a)+(q.kind==='choice'||q.kind==='pick'?'':'<p class="solution"><span>Answer</span> '+k.say(q,k.best(q))+(q.unit?' '+rich(q.unit):'')+'</p>'))+(self?'':'<p>'+rich(q.why)+'</p>')+
 '<p>'+readLink(q)+(!ok&&k.group==='figure'?'<button type="button" class="secondary" data-reveal aria-pressed="false">Show the solution</button>':'')+'</p>'+(late?'<p class="tip">You used help, so this question will return in Review.</p>':'')+'</div>'
}
// Help in Practice, from a nudge to the passage in the lesson.
function hintsFor(q){
 const out=[]
 if(q.hint)out.push(rich(q.hint))
 if(q.kind==='number')out.push('It is one of these: '+q.options.map(rich).join(', ')+'.')
 if(q.kind==='choice')out.push('Two wrong answers are crossed out.')
 if(q.kind==='pick')out.push(q.items.filter(v=>v.ok).length+' of the '+q.items.length+' are right.')
 if(q.kind==='order')out.push('This comes first: '+rich(q.items[0])+'.')
 if(q.cards)out.push('“'+rich(q.cards[0])+'” belongs to “'+rich(q.places[q.home[0]])+'”.')
 if(q.kind==='write')out.push('A complete answer makes '+plural(q.points.length,'point')+'.')
 if((q.kind==='fill'||q.kind==='grid')&&q.blanks.length>1)out.push('The first blank is '+rich(q.blanks[0].show)+'.')
 out.push('The lesson explains this. '+readLink(q))
 return out
}
function helpBox(i){
 const q=run.questions[i],given=hintsFor(q).slice(0,run.hints[i])
 return (run.tries[i]&&!run.checked[i]?'<div class="verdict bad"><p class="verdictHead">✗ Not yet.'+run.partly+'</p>'+slipText(q,run.last)+'<p>Change your answer and check it again, or look at the solution.</p></div>':'')+
 (given.length?'<div class="hints"><b>'+(given.length===1?'Hint':'Hints')+'</b><ul>'+given.map(t=>'<li>'+t+'</li>').join('')+'</ul></div>':'')
}
function drawStep(focus=true){
 const [q,a,k]=now(),i=run.step,n=run.questions.length,locked=run.checked[i],m=run.mode,s=skills[q.skill]
 const where=run.limit?(i+1)+' of '+run.limit:run.plan?'Skill '+(run.at+1)+' of '+run.plan.length:(i+1)+' of '+n
 const track=run.plan?'':'<div class="stepTrack'+(n>24?' many':'')+'" role="group" aria-label="Questions">'+run.questions.map((x,j)=>{
  const seen=run.checked[j],ok=seen&&isRight(j),state=seen?ok?'good':'bad':answered(j)?'filled':''
  return '<button type="button" data-step="'+j+'" aria-label="Question '+(j+1)+(seen?ok?', correct':', not correct':answered(j)?', answered':'')+(run.flags[j]?', marked for later':'')+'"'+cls(state,run.flags[j]&&'flagged')+(j===i?' aria-current="step"':'')+'>'+(seen?ok?'✓':'✗':run.flags[j]?'⚑':'')+'</button>'}).join('')+'</div>'
 mount('<div class="examSheet">'+top(modes[m][0]+' · '+run.spec.title,'<span class="where">'+where+(run.deadline?' · <span id="clock"></span>':'')+'</span>')+track+
 '<div class="testKicker"><span>'+k.name+'</span> '+esc(lookup(q.id).name)+(m==='practice'?' · '+esc(s.name)+(q.level?' · '+levels[q.level]:''):'')+'</div>'+body(q,a,locked)+'<p class="tip"'+(locked?' hidden':'')+'>'+(q.note||k.tip)+(q.blanks?.some(b=>b.formula)?' Write a power as x^2 and a root as sqrt(x).':'')+'</p><div id="help">'+(m==='practice'?helpBox(i):'')+'</div><div id="feedback" role="status">'+(locked?feedback(q,a,i):'')+'</div>'+
 '<div class="testFoot">'+(run.plan?'':'<button class="secondary" type="button" data-go="back"'+(i?'':' disabled')+'>Back</button>')+
 (m==='practice'?'<button class="secondary" type="button" data-go="hint" id="hintQ">Hint</button><button class="secondary" type="button" data-go="give" id="giveQ">Show the solution</button>':'')+
 (m==='examination'?'<button class="secondary" type="button" data-go="flag" aria-pressed="'+run.flags[i]+'">⚑ Mark for later</button>':'')+
 '<span id="answered"></span>'+(m==='examination'?'<button type="button" class="secondary" data-go="check">Finish</button>':'<button type="button" class="secondary" data-go="skip" id="skip">'+(run.plan?'I don’t know yet':'Skip')+'</button>')+'<button type="button" class="primary" data-go="next" id="nextQ">Next</button></div></div>',focus)
 tick();buttons()
}
function buttons(){
 const i=run.step,m=run.mode,last=!run.plan&&i===run.questions.length-1,ready=answered(i),locked=run.checked[i],check=(m==='practice'||m==='review')&&!locked
 $('#nextQ').textContent=check?run.tries[i]?'Check again':'Check answer':last?m==='examination'?'Check and hand in':'See results':'Next question'
 $('#nextQ').disabled=!locked&&(m==='examination'?false:!ready||run.stale[i])
 if(m!=='examination')$('#skip').hidden=locked||(ready&&!run.stale[i])
 if(m==='practice'){
  $('#hintQ').hidden=locked||run.hints[i]>=hintsFor(run.questions[i]).length
  $('#giveQ').hidden=locked||!run.tries[i]
 }
}
function answer(a,redraw=true){
 const i=run.step;if(run.checked[i])return
 run.answers[i]=a;run.touched[i]=true;run.stale[i]=false
 if(redraw)refresh()
 buttons();keep()
}
function refresh(){
 const [q,a,k]=now(),f=document.activeElement?.dataset?.f
 $('#exam [data-area]').innerHTML=k.draw(q,a,run.checked[run.step])
 if(f){const same=$('#exam [data-f="'+f+'"]');(same&&!same.disabled?same:$('#exam [data-area] button:not(:disabled)'))?.focus()}
}
// Lock a question and record it. A blank or “I don't know yet” is not a mistake, so it leaves no record.
function settle(i){
 const q=run.questions[i]
 if(!run.checked[i])run.prior[i]=log[q.key]||null
 run.checked[i]=true
 const ok=isRight(i)
 if((answered(i)||run.tries[i])&&(q.kind!=='write'||run.marked[i]))remember(q,ok&&!helped(i),run.prior[i])
 return ok
}
function next(){
 const i=run.step,[q,a]=now(),m=run.mode
 if((m==='practice'||m==='review')&&!run.checked[i]){
  if(!answered(i)||run.stale[i])return
  if(m==='practice'&&!run.tries[i]&&!isRight(i)&&q.kind!=='write'){
   // The first wrong answer in Practice earns a second try.
   run.tries[i]=1;run.stale[i]=true;run.partly=partsRight(q,a);run.last=a
   if(q.kind==='choice'){q.cut=[...(q.cut||[]),a];run.cut[i]=q.cut;run.answers[i]=null}
   drawStep(false);keep();$('#help').scrollIntoView({block:'nearest'});$('#exam [data-area] input:not(:disabled),#exam [data-area] button:not(:disabled),#prompt input')?.focus({preventScroll:true});return
  }
  settle(i);keep();drawStep(false);(q.kind==='write'?$('#exam [data-point]'):$('#nextQ')).focus({preventScroll:true});$('#feedback').scrollIntoView({block:'nearest'});return
 }
 if(m==='examination'&&i===run.questions.length-1){drawCheck();return}
 forward()
}
function forward(){
 const i=run.step
 if(run.plan){
  // The diagnostic chooses its next question now.
  if(!answered(i))run.unknown[i]=true
  const ok=isRight(i),skill=run.plan[run.at],used=run.questions.map(q=>q.key),first=run.questions.filter(q=>q.skill===skill).length===1
  if(run.limit){const q=nextProbe(ok,used);if(!q){finish();return}grow(deal(q));run.step++;keep();drawStep();return}
  let q=first&&!run.unknown[i]?probe(skill,ok?3:1,used):null
  if(!q){run.at++;if(run.at<run.plan.length)q=probe(run.plan[run.at],2,used)}
  if(!q){run.at=run.plan.length-1;finish();return}
  grow(deal(q));run.step++;keep();drawStep();return
 }
 if(i<run.questions.length-1){run.step++;keep();drawStep()}else finish()
}
// A diagnostic of a chosen length keeps a place for every planned skill. Places left over go to the skills with the fewest questions.
function nextProbe(ok,used){
 const n=run.questions.length,here=run.questions[run.step].skill,asked=id=>run.questions.filter(q=>q.skill===id).length,open=run.plan.filter(id=>!asked(id))
 if(n>=run.limit)return null
 let q=asked(here)===1&&!run.unknown[run.step]&&n+open.length<run.limit?probe(here,ok?3:1,used):null
 for(const id of open)q=q||probe(id,2,used)
 for(const id of run.plan.slice().sort((a,b)=>asked(a)-asked(b)))q=q||probe(id,run.questions.some((x,j)=>x.skill===id&&!isRight(j))?1:3,used)
 return q||shuffle(available(run.spec.ids,'all')).find(x=>x.kind!=='write'&&!used.includes(x.key))
}
function skip(){if(run.plan)run.unknown[run.step]=true;forward()}
// The last look before an examination is handed in.
function drawCheck(){
 const open=run.questions.map((_,i)=>i).filter(i=>!answered(i)),later=run.questions.map((_,i)=>i).filter(i=>run.flags[i]&&answered(i))
 const row=(name,list)=>list.length?'<h3>'+name+'</h3><div class="panelRow startRow">'+list.map(i=>'<button type="button" class="secondary" data-step="'+i+'">Question '+(i+1)+'</button>').join('')+'</div>':''
 mount('<div class="examSheet">'+top('Examination · '+run.spec.title,run.deadline?'<span class="where"><span id="clock"></span></span>':'')+'<h2>'+(open.length?plural(open.length,'question')+' without an answer':'Every question has an answer')+'</h2><p>After you hand in the paper you see the results, and you cannot change an answer.</p>'+row('Without an answer',open)+row('Marked for later',later)+'<div class="testFoot"><button type="button" class="secondary" data-step="'+run.step+'">Back to the questions</button><button type="button" class="primary" data-go="submit">Hand in</button></div></div>')
 tick()
}

// Results. A skill gets a row with the share of right answers and one next step.
const stepLink=(target,text)=>'<a href="'+target+'">'+rich(text)+'</a>'
const ownLink=(s,[text,to])=>{const [id,anchor]=(to||s.lesson+'#'+s.anchor).split('#');return stepLink(lookup(id).url+(anchor?'#'+anchor:''),text)}
function nextStep({s,r,n,miss}){
 const total=available([s.lesson],'all',s.id).length,practise='tests.html#practice/'+s.id
 const title=lookup(s.lesson).parts.find(p=>p[0]===s.anchor)?.[1]||s.name
 if(r===n)return n<3&&total>n?'Right so far. '+stepLink(practise,'Answer a few more'):s.strong[0]?ownLink(s,s.strong):'Nothing now. It returns in Review.'
 const slips=[...new Set(miss.map(q=>q.slip).filter(Boolean))].slice(0,2),watch=slips.length?'<small>Watch for this: '+slips.map(rich).join(' ')+'</small>':''
 if(r/n>=.6){const q=miss[0],part=lookup(q.id).parts.find(p=>p[0]===q.anchor);return stepLink(lookup(q.id).url+'#'+q.anchor,'Review '+(part?part[1]:s.name))+watch}
 return (s.weak[0]?ownLink(s,s.weak):stepLink(lookup(s.lesson).url+'#'+s.anchor,'Read “'+title+'” again'))+', then '+stepLink(practise,'practice')+watch
}
function skillRows(list){
 // list holds pairs of a question and whether it was answered correctly.
 const by={}
 for(const [q,ok] of list){const x=by[q.skill]??={s:skills[q.skill],r:0,n:0,miss:[]};x.n++;if(ok)x.r++;else x.miss.push(q)}
 return Object.values(by).sort((a,b)=>a.r/a.n-b.r/b.n||b.n-a.n)
}
const skillTable=(rows,many)=>'<div class="tableScroll"><table class="skillTable"><thead><tr><th scope="col">Skill</th><th scope="col">Performance</th><th scope="col">Suggested next step</th></tr></thead><tbody>'+rows.map(x=>'<tr><th scope="row">'+esc(x.s.name)+(many?'<small>'+esc(lookup(x.s.lesson).name)+'</small>':'')+'</th><td><span class="share">'+x.r+'/'+x.n+'</span><span class="meter" aria-hidden="true"><i style="width:'+100*x.r/x.n+'%"></i></span></td><td>'+nextStep(x)+'</td></tr>').join('')+'</tbody></table></div>'
const waiting=()=>run.questions.map((_,i)=>i).filter(i=>run.questions[i].kind==='write'&&answered(i)&&!run.marked[i])
function finish(late=false){
 clearInterval(clock);clock=null
 run.questions.forEach((_,i)=>{if(!run.checked[i])settle(i)})
 run.done=true;run.late=late;keep()
 past.unshift([Date.now(),run.mode,run.spec.title,0,run.questions.length,Math.max(1,Math.round((Date.now()-run.began)/6e4))]);past=past.slice(0,40)
 drawResults()
}
function summary(){
 const n=run.questions.length,good=run.good=run.questions.map((_,i)=>isRight(i)&&!helped(i)),right=good.filter(Boolean).length,m=run.mode,todo=waiting().length
 past[0][3]=right;pref('testHistory',JSON.stringify(past))
 const rows=skillRows(run.questions.map((q,i)=>[q,good[i]]).filter((_,i)=>!waiting().includes(i))),weak=rows.filter(x=>x.r/x.n<.6),strong=rows.filter(x=>x.r===x.n)
 const names=list=>list.slice(0,3).map(x=>x.s.name).join(', ')
 const words=m==='diagnostic'?(weak.length?'A good place to begin is '+names(order(weak).slice(0,1))+'.':'You already know the ground this test covers. Try the examination.')+(strong.length?' You seem to know '+names(strong)+'.':'')
  :m==='practice'?(right===n?'Every answer was right without help.':'Answers with help are not counted here. They return in Review.')
  :m==='review'?(right===n?'All of it is still there. Each question now rests for longer.':'The ones you missed come back tomorrow, or as soon as you open Review again.')
  :(run.late?'The time ran out, and the paper was handed in as it stood. ':'')+(right===n?'Every answer is right.':weak.length?'The table begins with the skills that need the most work.':'Most of it is there. The table shows where the gaps are.')
 const wrong=n-right-todo
 $('#scoreBox').innerHTML='<h2>'+right+' of '+n+(m==='practice'?' right without help':' correct')+'</h2><p>'+words+(m==='examination'?' You used '+plural(past[0][5],'minute')+'.':'')+'</p>'+(todo?'<p class="slip"><b>'+plural(todo,'answer')+' to mark yourself</b> Compare your text with the model answer below and tick the points it makes.</p>':'')+
 '<div class="panelRow">'+(wrong?'<button type="button" class="primary" data-go="retry">Practice the '+(wrong===1?'missed one':wrong+' missed')+'</button>':'')+'<button type="button" class="'+(wrong?'secondary':'primary')+'" data-go="again">'+(m==='examination'?'Sit another paper':m==='review'?'Review more':'Start again')+'</button><a class="secondary" href="tests.html#results">All my results</a></div>'
 $('#skillBox').innerHTML=skillTable(rows,new Set(run.questions.map(q=>q.id)).size>1)
}
const order=rows=>{const all=skillsOf(run.spec.ids).map(s=>s.id);return rows.slice().sort((a,b)=>all.indexOf(a.s.id)-all.indexOf(b.s.id))}
const sign=i=>waiting().includes(i)?'<span class="todo">?<span class="hush"> To mark</span></span>':'<span class="'+(run.good[i]?'good':'bad')+'">'+(run.good[i]?'✓':'✗')+'<span class="hush">'+(run.good[i]?' Correct':' Not correct')+'</span></span>'
function drawResults(){
 mount('<div class="examSheet">'+top(modes[run.mode][0]+' · '+run.spec.title)+'<div class="score" id="scoreBox"><h2></h2></div><h3>By skill</h3><div id="skillBox"></div><h3>Your answers</h3><div id="rows"></div><p><a href="tests.html">Return to all tests</a></p></div>',false)
 summary()
 $('#rows').innerHTML=run.questions.map((q,i)=>'<details class="resultRow" data-result="'+i+'"'+(waiting().includes(i)||(!run.good[i]&&run.questions.length<25)?' open':'')+'><summary><span data-sign="'+i+'">'+sign(i)+'</span><span>'+(q.kind==='fill'?q.pieces.map(p=>typeof p==='string'?rich(p):'<span class="hole">____</span>').join(''):rich(q.ask))+'</span></summary><div class="resultBody">'+resultBody(q,i)+'</div></details>').join('')
 const h=$('#exam h2');h.tabIndex=-1;h.focus({preventScroll:true});exam.scrollIntoView({block:'start'})
}
function resultBody(q,i){
 const k=kinds[q.kind],a=run.answers[i],blank=!answered(i)
 return (k.title?'<p class="sentence">'+k.title(q,a,true)+'</p>':'')+(blank?'<p class="tip">'+(run.unknown[i]?'You said that you don’t know this yet.':run.tries[i]?'You looked at the solution after your first try.':'You left this one open.')+'</p>':'')+'<div class="answerArea kind-'+q.kind+'" data-area>'+k.draw(q,blank&&!k.title&&!q.blanks?k.best(q):a,true)+'</div>'+feedback(q,a,i)
}
// The record of every answer, for all topics the reader has tried.
function drawRecord(){
 run=cover=null
 const rows=testData.map(g=>{
  const all=[...new Set(g.parts)].flatMap(questionsFor),tried=all.filter(q=>memory[q.key]!==undefined)
  return {g,all,tried,right:tried.filter(q=>memory[q.key]===1).length,day:Math.max(0,...tried.map(q=>log[q.key]?.[1]||0))}
 }).filter(x=>x.tried.length).sort((a,b)=>b.day-a.day||b.tried.length-a.tried.length)
 const waits=dueIn(tested).length,date=t=>new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})
 mount('<div class="examSheet record">'+top('Your results')+'<h2>Results by skill</h2>'+(rows.length?'<p>The numbers count your latest answer to each question. They stay in this browser. '+(waits?plural(waits,'question')+' '+(waits===1?'is':'are')+' due for review.':'Nothing is due for review today.')+'</p>'+(waits?'<p><a class="primary" href="tests.html#review">Open Review</a></p>':'')+
 rows.map((x,i)=>{const total=skillsOf(x.g.parts).length,table=skillRows(x.tried.map(q=>[q,memory[q.key]===1]));return '<details class="resultRow"'+(i?'':' open')+'><summary><span>'+esc(x.g.name)+'</span><span class="recordSum">'+x.right+'/'+x.tried.length+'</span></summary><div class="resultBody">'+skillTable(table,x.g.parts.length>1)+'<p class="tip">'+(table.length<total?'You have tried '+table.length+' of '+total+' skills. ':'You have tried every skill. ')+'<a href="tests.html#examination/'+x.g.parts[0]+'">Set up an examination</a></p></div></details>'}).join('')+
 (past.length?'<h3>Finished tests</h3><div class="tableScroll"><table class="skillTable"><thead><tr><th scope="col">Date</th><th scope="col">Test</th><th scope="col">Right</th><th scope="col">Time</th></tr></thead><tbody>'+past.map(([t,m,title,r,n,min])=>'<tr><td>'+date(t)+'</td><td>'+esc(title)+'<small>'+(modes[m]?.[0]||'')+'</small></td><td>'+r+'/'+n+'</td><td>'+min+' min</td></tr>').join('')+'</tbody></table></div>':'')
 :'<p>There are no results yet. After your first test, this page lists each skill with your performance and a suggested next step.</p><p><a class="primary" href="tests.html#diagnostic">Start with a diagnostic</a></p>')+'<p><a href="tests.html">Return to all tests</a></p></div>')
}

// Controls. One listener for each event serves every kind of question.
const at=(e,sel)=>e.target.closest?.(sel)
function moveCard(i,p){
 const [q,a]=now(),to=a.at.slice()
 if(q.kind==='match'&&p>=0)to.forEach((v,k)=>{if(v===p)to[k]=-1})
 to[i]=p;answer({at:to,held:null})
}
function moveRow(i,j){
 const [,a]=now(),b=a.slice();if(j<0||j>=b.length)return
 b.splice(j,0,b.splice(i,1)[0]);answer(b)
}
let dragged=false
function press(go){
 if(go==='start')start(spec())
 if(go==='back'&&run.step){run.step--;keep();drawStep()}
 if(go==='next')next()
 if(go==='skip')skip()
 if(go==='check')drawCheck()
 if(go==='submit')finish()
 if(go==='flag'){run.flags[run.step]=!run.flags[run.step];keep();drawStep(false);$('#exam [data-go="flag"]').focus()}
 if(go==='hint'){
  const i=run.step,q=run.questions[i];run.hints[i]++
  // The hint that crosses out two wrong answers comes after the author's own hint, if there is one.
  if(q.kind==='choice'&&run.hints[i]===(q.hint?2:1)){
   const wrong=shuffle(q.options.filter(v=>v!==q.answer&&!(q.cut||[]).includes(v)));q.cut=[...(q.cut||[]),...wrong.slice(0,Math.max(0,wrong.length-1))]
   run.cut[i]=q.cut;if(q.cut.includes(run.answers[i])){run.answers[i]=null;run.touched[i]=false}
  }
  keep();drawStep(false);($('#hintQ').hidden?$('#nextQ'):$('#hintQ')).focus()
 }
 if(go==='give'){settle(run.step);keep();drawStep(false);$('#nextQ').focus({preventScroll:true})}
 if(go==='again')start({...run.spec,size:run.mode==='review'?Math.min(run.spec.size,dueIn(run.spec.ids).length):run.spec.size})
 if(go==='retry')begin(shuffle(run.questions.filter((q,i)=>!run.good[i]&&!waiting().includes(i))).map(q=>deal(questionFor(q.key))),{...run.spec,mode:'practice'})
}
exam.onclick=e=>{
 let el
 if(dragged){dragged=false;if(!at(e,'a'))return}
 if(el=at(e,'[data-go]')){press(el.dataset.go);return}
 if(el=at(e,'[data-reveal]')){
  const on=el.getAttribute('aria-pressed')!=='true',box=el.closest('.resultBody')||exam,i=run.done?+el.closest('[data-result]').dataset.result:run.step,q=run.questions[i],k=kinds[q.kind]
  el.setAttribute('aria-pressed',String(on));el.textContent=on?'Show my answer':'Show the solution'
  box.querySelector('[data-area]').innerHTML=k.draw(q,on?k.best(q):run.answers[i],true);return
 }
 if(!run||run.done)return
 if(el=at(e,'[data-step]')){run.step=+el.dataset.step;keep();drawStep();return}
 if(run.checked[run.step])return
 const [q,a]=now()
 if(el=at(e,'[data-card]')){
  const i=+el.dataset.card
  answer(a.held===null&&a.at[i]>=0?{at:a.at.map((p,k)=>k===i?-1:p),held:i}:{at:a.at,held:a.held===i?null:i})
 }else if(q.cards&&a.held!==null&&(el=at(e,'[data-place]')))moveCard(a.held,+el.dataset.place)
 else if(el=at(e,'[data-move]')){const [i,by]=el.dataset.move.split(',').map(Number);moveRow(i,i+by)}
 else if(el=at(e,'[data-hit]'))answer(q.hit(a,+el.dataset.hit))
}
exam.oninput=e=>{
 const el=e.target,d=el.dataset
 if(d.own!==undefined){setup.own=el.value;pref('testSetup',JSON.stringify(setup));coverCount()}
 if(d.blank!==undefined){const b=now()[1].slice();b[+d.blank]=el.value;answer(b,false)}
 if(d.essay!==undefined&&run&&!run.done)answer({text:el.value,points:[]},false)
 if(d.dial!==undefined){
  const [q,a]=now(),v=a.slice();v[+d.dial]=+el.value;answer(v,false)
  $('#exam [data-out="'+d.dial+'"]').textContent=q.show(+d.dial,v)
  $('#exam [data-picture]').innerHTML=q.picture(v)
 }
}
exam.onchange=e=>{
 const el=e.target,d=el.dataset
 if(d.set){setup[d.set]=el.value;pref('testSetup',JSON.stringify(setup));if(d.set==='mode')redrawCover();else coverCount()}
 if(d.topicpick!==undefined){if(el.value==='mixed')mixedCover();else seriesCover(groupOf(el.value));$('#exam [data-topicpick]').focus()}
 if(d.skillpick!==undefined){cover.skill=el.value;const own=el.value.split('/')[0];if(own)cover.lines.forEach(l=>l.on=l.ids[0]===own);else cover.lines.forEach(l=>l.on=true);redrawCover()}
 if(d.line!==undefined){cover.lines[+d.line].on=el.checked;coverCount()}
 if(d.option!==undefined)answer(now()[0].options[+d.option],false)
 if(d.tick!==undefined){const i=+d.tick,a=now()[1];answer(el.checked?[...a,i]:a.filter(x=>x!==i),false)}
 if(d.point!==undefined){
  // Points are ticked after the text is locked, during a test or among its results.
  const i=run.done?+el.closest('[data-result]').dataset.result:run.step,a=run.answers[i],p=+d.point
  run.answers[i]={text:a.text,points:el.checked?[...a.points,p]:a.points.filter(x=>x!==p)};run.marked[i]=true;settle(i)
  if(run.done){summary();$('#exam [data-sign="'+i+'"]').innerHTML=sign(i)}else{keep();$('#feedback').innerHTML=feedback(run.questions[i],run.answers[i],i)}
 }
}
exam.onkeydown=e=>{
 if(!run||run.done||e.altKey||e.ctrlKey||e.metaKey)return
 const arrow={ArrowRight:1,ArrowLeft:-1,ArrowUp:-8,ArrowDown:8}[e.key],cell=arrow&&e.target.closest('[data-square]')
 if(cell){
  e.preventDefault()
  const all=[...cell.parentElement.children],k=all.indexOf(cell),to=all[k+arrow]
  if(to&&(Math.abs(arrow)>1||Math.floor((k+arrow)/8)===Math.floor(k/8))){cell.tabIndex=-1;to.tabIndex=0;to.focus()}
  return
 }
 if(e.target.matches('textarea'))return
 const typing=e.target.matches('input[type=text]'),hit=e.target.closest('g[data-hit]')
 if(hit&&(e.key==='Enter'||e.key===' ')){e.preventDefault();if(!run.checked[run.step]){const [q,a]=now();answer(q.hit(a,+hit.dataset.hit))}return}
 if(e.key==='Enter'&&$('#nextQ')&&!e.target.closest('button,a,summary')){e.preventDefault();if(!$('#nextQ').disabled)next();return}
 if(!typing&&/^[1-9]$/.test(e.key)){const el=$('#exam [data-option="'+(e.key-1)+'"],#exam [data-tick="'+(e.key-1)+'"]');if(el&&!el.disabled){el.focus();el.click()}}
}
// Dragging is an extra. The arrows and the Place here buttons do the same work.
exam.onpointerdown=e=>{
 dragged=false
 if(!run||run.done||run.checked[run.step]||e.button||at(e,'.nudge'))return
 const el=at(e,'[data-card],[data-row]');if(!el||(el.dataset.row!==undefined&&e.pointerType==='touch'&&!at(e,'.grip')))return
 const x=e.clientX,y=e.clientY,row=el.dataset.row!==undefined
 let on=false
 const move=ev=>{
  if(!on&&Math.hypot(ev.clientX-x,ev.clientY-y)<7)return
  if(!on){on=true;el.classList.add('dragging')}
  el.style.transform='translate('+(row?0:ev.clientX-x)+'px,'+(ev.clientY-y)+'px)'
 }
 const end=ev=>{
  removeEventListener('pointermove',move);removeEventListener('pointerup',end);removeEventListener('pointercancel',end)
  if(!on)return
  el.classList.remove('dragging');el.style.transform='';el.style.pointerEvents='none'
  const under=document.elementFromPoint(ev.clientX,ev.clientY);el.style.pointerEvents=''
  if(ev.type!=='pointerup')return
  dragged=true;setTimeout(()=>dragged=false,0)
  if(row){
   const rows=$$('#exam [data-row]'),from=+el.dataset.row
   moveRow(from,rows.filter((r,j)=>{const b=r.getBoundingClientRect();return j!==from&&b.top+b.height/2<ev.clientY}).length)
  }else{const p=under?.closest('[data-place]');if(p)moveCard(+el.dataset.card,+p.dataset.place)}
 }
 addEventListener('pointermove',move);addEventListener('pointerup',end);addEventListener('pointercancel',end)
}

// The list of tests is part of the page. This adds the reader’s progress and the filters.
let subject='all'
function drawHub(){
 run=cover=null;clearInterval(clock);clock=null;exam.hidden=true;exam.innerHTML='';hub.hidden=false
 let shown=0
 const find=normalized($('#testFind').value||'')
 $$('.testCard').forEach(el=>{
  const g=testData[+el.dataset.test],all=g.parts.flatMap(questionsFor),done=all.filter(q=>memory[q.key]===1).length
  el.hidden=(subject!=='all'&&!el.dataset.topic.split(' ').includes(subject))||!el.dataset.find.includes(find)
  if(!el.hidden)shown++
  el.querySelector('.meter i').style.width=100*done/Math.max(1,all.length)+'%'
  el.querySelector('.meterText').textContent=done?done+' of '+all.length+' answered correctly':'Not started'
 })
 $('#testCount').textContent=plural(shown,'test')
 $('#noTests').hidden=shown>0
 const waits=dueIn(tested).length,held=stored('testRun',null),any=Object.keys(memory).length>0
 $('#reviewText').textContent=waits?plural(waits,'question')+(waits===1?' is':' are')+' due today.':any?'Nothing is due today.':'Questions you answer are kept here, on this device, and come back when it is time.'
 $('#resumeTest').hidden=!held
 if(held)$('#resumeText').textContent='Unfinished: '+(modes[held.mode]?.[0]||'Test')+' · '+held.spec.title+(held.deadline&&held.deadline<Date.now()?'. The time has run out.':'')
 $('#resultsLink').hidden=$('#clearTests').hidden=!any
}
$$('#testSubjects button').forEach((b,i,list)=>b.onclick=()=>{subject=b.dataset.topic;list.forEach(o=>o.setAttribute('aria-pressed',String(o===b)));drawHub()})
$('#testFind').oninput=drawHub
$('#resumeNow').onclick=()=>{if(!restore())drawHub()}
$('#dropRun').onclick=()=>{pref('testRun','');drawHub()}
$('#clearTests').onclick=()=>{
 openDialog('Clear your test record?','<p>This removes your answers, results and review dates from this browser. It cannot be undone.</p><button class="primary" id="clearNow">Clear the record</button> <button class="secondary" data-action="close">Keep it</button>')
 $('#clearNow').onclick=()=>{memory={};log={};past=[];pref('answers','{}');pref('testLog','{}');pref('testHistory','[]');pref('testRun','');modal.close();drawHub()}
}
// Addresses: #calculus sets up a test, #practice/calculus/limits one skill, #examination/calculus one mode, and #review and #results stand alone.
function route(){
 const fragment=location.hash.slice(1),[first,second,third]=fragment.split('/'),old={compose:'music',missed:'review'},head=old[first]||first,original=modes[head]?second:head,id=typeof mergedId==='function'?mergedId(original):original,g=groupOf(id)
 clearInterval(clock);clock=null
 if(modes[head])setup.mode=head
 if(head==='results')drawRecord()
 else if(g)seriesCover(g,g.parts[0]===id&&!third?null:id,third&&skillsOf([id]).some(s=>s.slug===third)?id+'/'+third:'')
 else if(head==='mixed'||modes[head])mixedCover()
 else drawHub()
}
addEventListener('hashchange',route);route()
})();
