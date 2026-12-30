'use strict';
;(function(){
// BEGIN CORE
// The lesson plan that the reader edits. Everything the generator writes comes from this object.
const example={
 title:'The Distance to the Horizon',id:'horizon',subject:'atmosphere',topic:'Geometry of the Earth',
 summary:'Work out how far you can see across open water, and why a ladder helps less than you would hope.',
 search:'horizon curvature earth radius sea lighthouse visibility distance pythagoras',
 outcome:'work out how far away the horizon is from the height of your eyes',
 assumes:'You need to know what a square root is and that a right angle is a square corner.',
 invented:'Ines, Tomas and the harbor of Low Point are invented.',
 lead:'Ines stands on a beach and watches a ship sail away. Its hull disappears first and its mast last. How far from the beach is the place where the sea seems to end?',
 sections:[
  {title:'The edge of the sea',id:'edge',text:'The surface of the sea is curved, because the Earth is nearly a ball. From where Ines stands, the water curves down and away in every direction. Beyond a certain distance it lies below her line of sight, so she cannot see it.\nImagine a straight stick that starts at her eyes and is lowered until it just touches the water far away. The place where it touches is the **horizon**. Anything on the surface beyond that place is hidden behind the water.\nThis explains the ship. Its hull is low, so the water hides the hull first. The top of the mast is high, so it stays in view for longer.',ask:'Tomas climbs a dune behind Ines. Is his horizon nearer than hers, farther away or in the same place?',answer:'It is farther away. His imagined stick starts higher, so it passes over the water that stopped her view and touches the sea at a more distant place.'},
  {title:'From height to distance',id:'triangle',text:'Draw a line from the center of the Earth to the horizon. Its length is the radius of the Earth, about 6,371 km. We write it R. The line of sight only touches the sea at the horizon, so it meets this radius at a right angle.\nDraw a second line from the center of the Earth up to the eyes. It is longer than the radius by the height of the eyes, so its length is R + h.\nThe two lines and the line of sight, with length d, form a right triangle. In a right triangle the squares of the two short sides add up to the square of the longest side. That gives an equation.\n= d² + R² = (R + h)²\nMultiply out the right side and take R² away from both sides.\n= d² = 2Rh + h²\nThe last term is tiny. For eyes 2 m above the sea, 2Rh is about 25 million square meters and h² is 4 square meters. We leave h² out and take the square root.\nIt is convenient to measure h in meters and d in kilometers. With the radius of the Earth filled in, the rule becomes short.\n= d = 3.57 × √h',ask:'Ines has her eyes 1.6 m above the water. How far away is her horizon?',answer:'The square root of 1.6 is about 1.26. Multiply it by 3.57 to get about 4.5 km.'},
  {title:'The gain from climbing higher',id:'climb',text:'The height stands under a square root, and that has a consequence that surprises many people. Suppose Tomas climbs from 2 m to 4 m. The height has doubled, but the square root of 2 is only about 1.41. His view grows by 41%.\nTo see twice as far he needs four times the height, because the square root of 4 is 2. To see three times as far he needs nine times the height.',ask:'',answer:''},
  {title:'Limits of the rule',id:'limits',text:'The rule assumes a smooth sea and light that travels in straight lines. Real air is usually denser near the water, and it bends light slightly around the curve of the Earth. A common correction replaces 3.57 by about 3.86, which adds 8% to the distance. Over very cold or very warm water the bending can be much stronger.\nOn land, hills and trees usually hide the view long before the curve of the Earth does.',ask:'',answer:''}
 ],
 after:'climb',
 predict:{ask:'Tomas moves his eyes from 2 m to 8 m above the sea, which is four times the height. What happens to the distance to his horizon?',right:'It doubles',wrong1:'It becomes four times as large',wrong2:'It grows by 6 km',why:'The height is multiplied by 4, and the square root of 4 is 2. The distance grows from about 5 km to about 10 km. Choosing four times is tempting, because most everyday rules grow in step.'},
 kind:'formula',
 lab:{title:'Climb and look',guide:'Set the height to 2 m, then to 8 m, and compare your prediction with the reading. Watch how the curve flattens as you climb.',name:'Distance to the horizon',unit:'km',digits:1,formula:'3.57 * sqrt(h)',explain:'The red curve gives the distance for every height. The dot marks your own height.'},
 inputs:[{symbol:'h',name:'Height of the eyes (m)',min:1,max:100,step:1,start:20},{symbol:'',name:'',min:'',max:'',step:'',start:''}],
 cases:'',
 transfer:'The lamp of the Low Point lighthouse is 36 m above the sea. A sailor stands with their eyes 4 m above the sea. At what distance can the sailor first see the lamp itself?',
 transferAnswer:'The first step is to see that there are two distances and not one. The line of sight touches the water somewhere between the two. From the lamp to that place is 3.57 × √36, about 21.4 km. From that place to the sailor is 3.57 × √4, about 7.1 km. Together they make about 28.6 km. Adding the heights first and using 40 m gives 22.6 km, which is wrong, because the rule measures from one height to the surface of the sea.',
 next:'',
 sources:'The rule follows from the Pythagorean theorem and a mean Earth radius of 6,371 km. The author worked it out for this lesson.\nThe correction for bent light assumes that light curves with about seven times the radius of the Earth, a common value in surveying.',
 test:'',follows:'optics',branch:'',why:'',
 questions:`edge|What is the horizon?|The place where the line of sight just touches the sea|The place where the sea is deepest|The farthest point that light can reach|The place where the air becomes too thick to see through|Beyond that place the curved surface lies below the line of sight.
edge|Which part of a departing ship disappears first?|The hull|The top of the mast|The flag|All parts at the same moment|The hull is closest to the water, so the curve of the sea hides it first.
edge|Why can a person on a beach not see a small boat 30 km away, even with binoculars?|The curved water lies between the two|Light becomes too weak after a few kilometers|The boat is smaller than its shadow|Seawater absorbs the light from the boat|The boat is far beyond the horizon, so the surface of the sea hides it.
triangle|A triangle joins the center of the Earth, the eyes of an observer and the horizon. Where is its right angle?|At the horizon|At the center of the Earth|At the eyes|Nowhere, because all its angles are sharp|The line of sight only touches the sea there, so it is at a right angle to the radius.
triangle|The distance to the horizon in kilometers is about 3.57 × √h. What does h stand for?|The height of the eyes above the sea in meters|The height of the waves in meters|The radius of the Earth in kilometers|The height of the clouds in kilometers|The rule turns the height of the eyes into the distance.
triangle|For an Earth of radius R, the exact distance to the horizon is √(2Rh + h²). Why may h² be left out when the eyes are 2 m above the sea?|It is tiny beside 2Rh|It is equal to zero|It cancels the radius|It is already counted in 2Rh|At 2 m, h² is 4 and 2Rh is about 25 million.
triangle|The eyes of an observer are 25 m above the sea. How far away is the horizon?|About 18 km|About 89 km|About 5 km|About 36 km|The square root of 25 is 5, and 5 times 3.57 is about 17.9.
climb|How high must your eyes be to see the horizon twice as far away?|Four times as high|Twice as high|Eight times as high|About 1.4 times as high|The square root of 4 is 2.
climb|A platform by the sea is raised from 10 m to 90 m. What happens to the distance to its horizon?|It is multiplied by 3|It is multiplied by 9|It grows by 80 km|It is multiplied by 81|The height is multiplied by 9, and the square root of 9 is 3.
climb|What happens to the distance to the horizon when the height of the eyes doubles?|It grows by about 41%|It doubles|It stays the same|It becomes four times as large|The square root of 2 is about 1.41.
limits|What does ordinary air do to the distance to the horizon?|It adds about 8%|It halves the distance|It has no effect at all|It doubles the distance|Air bends light slightly around the curve, so the horizon moves away.
limits|The distance to the horizon at sea follows from the height of the eyes. Why is this rule a poor guide in a forest?|Trees hide the view before the curve does|The Earth is flat under a forest|The air in a forest does not carry light|A forest makes the radius of the Earth smaller|The rule assumes a smooth surface with nothing on it.
triangle|fill|With the eyes 9 m above the sea, the horizon is about [[#10.7~0.2]] km away.||The square root of 9 is 3, and 3 times 3.57 is 10.71.
climb|fill|To see three times as far, you need [[#9]] times the height.||The square root of 9 is 3.
edge|order|Put these in the order in which they disappear as a ship sails away.|The hull // The deck house // The top of the mast|The curve of the sea hides the lowest parts first.`
}
const blankSection=()=>({title:'',id:'',text:'',ask:'',answer:''})
const blank=()=>({title:'',id:'',subject:'',topic:'',summary:'',search:'',outcome:'',assumes:'',invented:'',lead:'',sections:[blankSection()],after:'',predict:{ask:'',right:'',wrong1:'',wrong2:'',why:''},kind:'formula',lab:{title:'',guide:'',name:'',unit:'',digits:1,formula:'',explain:''},inputs:[{symbol:'',name:'',min:0,max:10,step:1,start:5},{symbol:'',name:'',min:'',max:'',step:'',start:''}],cases:'',transfer:'',transferAnswer:'',next:'',sources:'',test:'',follows:'',branch:'',why:'',questions:''})
const copyOf=o=>JSON.parse(JSON.stringify(o))
// Read a plan from a file or from the browser. Only known fields of the right kind are taken over.
function readPlan(raw){
 const out=blank(),take=(into,from)=>{for(const k of Object.keys(into)){const v=from?.[k];if(typeof into[k]==='object')continue;if(typeof v==='string'||typeof v==='number')into[k]=typeof into[k]==='string'?String(v):v}}
 if(!raw||typeof raw!=='object')return out
 take(out,raw);take(out.predict,raw.predict);take(out.lab,raw.lab)
 out.inputs.forEach((o,i)=>take(o,raw.inputs?.[i]))
 if(Array.isArray(raw.sections)&&raw.sections.length)out.sections=raw.sections.slice(0,40).map(s=>{const o=blankSection();take(o,s);return o})
 if(out.kind!=='cases')out.kind='formula'
 return out
}
const slugify=t=>String(t).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f’']/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^[-0-9]+|-+$/g,'')
const sectionId=s=>s.id.trim()||slugify(s.title).split('-').slice(0,3).join('-')

// Typed text. Quotation marks become curly, and only four marks have a meaning: **bold**, *italic*, `code` and [text](address).
const escapeText=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
const curl=t=>t.replace(/(^|[\s(\[“‘*–])"/g,'$1“').replace(/"/g,'”').replace(/(^|[\s(\[“*–])'/g,'$1‘').replace(/'/g,'’')
const outsideCode=(t,fn)=>String(t).split(/(`[^`]+`)/).map(s=>/^`[^`]+`$/.test(s)?s:fn(s)).join('')
const tidy=t=>outsideCode(t,curl).trim()
const goodLink=u=>/^https:\/\/[^\s"<>]+$/.test(u)||/^([a-z0-9-]+\.html)?(#[\w-]+)?$/.test(u)&&u!==''
function rich(t){
 return outsideCode(escapeText(tidy(t)),s=>s
  .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,(all,name,url)=>goodLink(url)?'<a href="'+url+'">'+name+'</a>':all)
  .replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\*(?! )([^*]+)\*/g,'<em>$1</em>')).replace(/`([^`]+)`/g,'<code>$1</code>')
}

// A small formula language. It never runs typed text as a program.
const functions={sqrt:Math.sqrt,abs:Math.abs,exp:Math.exp,ln:Math.log,log10:Math.log10,sin:x=>Math.sin(x*Math.PI/180),cos:x=>Math.cos(x*Math.PI/180),tan:x=>Math.tan(x*Math.PI/180)}
const inScript={sqrt:'Math.sqrt(',abs:'Math.abs(',exp:'Math.exp(',ln:'Math.log(',log10:'Math.log10(',sin:'Math.sin(Math.PI/180*',cos:'Math.cos(Math.PI/180*',tan:'Math.tan(Math.PI/180*'}
function parse(text,names){
 const source=String(text).replace(/[×·]/g,'*').replace(/÷/g,'/').replace(/[−–]/g,'-').replace(/√/g,'sqrt').replace(/²/g,'^2').replace(/³/g,'^3').replace(/π/g,'pi').replace(/\*\*/g,'^')
 const tokens=source.match(/\d+\.?\d*(?:e[+-]?\d+)?|\.\d+|[A-Za-z][A-Za-z0-9]*|[-+*\/^()]|\S/g)||[]
 let at=0
 const fail=m=>{throw new Error(m)}
 const need=t=>{if(tokens[at]!==t)fail(tokens[at]===undefined?'The formula ends too early. A “'+t+'” is missing.':'Expected “'+t+'” but found “'+tokens[at]+'”.');at++}
 function sum(){let a=product();while(tokens[at]==='+'||tokens[at]==='-'){const op=tokens[at++];a=[op,a,product()]}return a}
 function product(){let a=sign();while(tokens[at]==='*'||tokens[at]==='/'){const op=tokens[at++];a=[op,a,sign()]}return a}
 function sign(){if(tokens[at]==='-'){at++;return ['neg',sign()]}if(tokens[at]==='+'){at++;return sign()}return power()}
 function power(){const a=atom();if(tokens[at]==='^'){at++;return ['^',a,sign()]}return a}
 function atom(){
  const t=tokens[at++]
  if(t===undefined)fail(tokens.length?'The formula ends too early.':'Write a formula.')
  if(/^[\d.]/.test(t)&&Number.isFinite(Number(t)))return ['num',Number(t)]
  if(t==='('){const a=sum();need(')');return a}
  if(/^[A-Za-z]/.test(t)){
   if(names.includes(t))return ['name',t]
   if(t==='pi')return ['pi']
   if(Object.hasOwn(functions,t)){
    if(tokens[at]==='(')at++
    else fail('Put brackets after '+t+', as in '+t+'('+(names[0]||'2')+').')
    const a=sum();need(')');return ['call',t,a]
   }
   fail('The formula uses “'+t+'”, which is not one of your symbols'+(names.length?' ('+names.join(', ')+')':'')+'.')
  }
  fail('The formula cannot use “'+t+'” here.')
 }
 const tree=sum()
 if(at<tokens.length)fail(/^[A-Za-z0-9(]/.test(tokens[at])?'Write * between things that are multiplied, just before “'+tokens[at]+'”.':'The formula cannot use “'+tokens[at]+'” here.')
 return tree
}
function evaluate([op,a,b],values){
 const v=t=>evaluate(t,values)
 switch(op){
  case 'num':return a
  case 'pi':return Math.PI
  case 'name':return values[a]
  case 'neg':return -v(a)
  case 'call':return functions[a](v(b))
  case '+':return v(a)+v(b)
  case '-':return v(a)-v(b)
  case '*':return v(a)*v(b)
  case '/':return v(a)/v(b)
  case '^':return Math.pow(v(a),v(b))
 }
}
function toScript([op,a,b],level=0){
 const wrap=(own,s)=>own<level?'('+s+')':s
 switch(op){
  case 'num':return String(a)
  case 'pi':return 'Math.PI'
  case 'name':return a
  case 'neg':return wrap(1,'-'+toScript(a,3))
  case 'call':return a==='sqrt'||!inScript[a].endsWith('*')?inScript[a]+toScript(b)+')':inScript[a]+toScript(b,3)+')'
  case '+':return wrap(1,toScript(a,1)+'+'+toScript(b,1))
  case '-':return wrap(1,toScript(a,1)+'-'+toScript(b,2))
  case '*':return wrap(2,toScript(a,2)+'*'+toScript(b,3))
  case '/':return wrap(2,toScript(a,2)+'/'+toScript(b,3))
  case '^':return 'Math.pow('+toScript(a)+','+toScript(b)+')'
 }
}
const usedInputs=p=>p.inputs.filter((o,i)=>i===0||o.symbol.trim()||o.name.trim())
const settings=o=>['min','max','step','start'].map(k=>o[k]===''?NaN:Number(o[k]))
// Work out the whole table of results once, so that faults show up here and not in front of a reader.
function survey(p){
 const rows=usedInputs(p),names=rows.map(o=>o.symbol.trim()),tree=parse(p.lab.formula,names)
 const lists=rows.map(o=>{const [lo,hi,step]=settings(o),n=Math.round((hi-lo)/step),out=[];for(let i=0;i<=n;i+=Math.max(1,Math.ceil(n/(rows.length>1?60:400))))out.push(+(lo+i*step).toFixed(9));out.push(hi);return out})
 const f=(...v)=>evaluate(tree,Object.fromEntries(names.map((n,i)=>[n,v[i]])))
 let low=Infinity,high=-Infinity,bad=null
 for(const a of lists[0])for(const b of lists[1]||[0]){const r=f(a,b);if(!Number.isFinite(r)){bad??=lists[1]?[a,b]:[a]}else{low=Math.min(low,r);high=Math.max(high,r)}}
 return {tree,names,f,low,high,bad}
}
// Four equal steps that end on round numbers.
function scale(low,high){
 if(low>=0&&low<high/2)low=0
 if(high<=0&&high>low/2)high=0
 const span=high-low||Math.abs(high)||1
 let power=Math.pow(10,Math.floor(Math.log10(span/4)))
 for(;;power*=10)for(const m of [1,2,2.5,5]){
  const step=m*power,from=Math.floor(low/step+1e-9)*step
  if(from+4*step>=high-1e-9*span)return [from,from+4*step].map(v=>+v.toPrecision(10))
 }
}

const reservedIds=['progress','toc','overview','reopen','mark','bottom-save','modal','toast','signal','transfer','sources','opt-theme']
const reservedPages=['index','lessons','tests','paths','offline','build','shared','new-lesson','check','about','contributing','saved','series','tutorials','cases','glossary','mixed','missed','diagnostic','practice','examination','review','results','answers','search','catalog']
const rowsOf=t=>String(t).split('\n').map(s=>s.trim()).filter(Boolean)
const kinds=['fill','pick','order','match','sort']
// One line of the question list. The rules are the ones that src/build.py applies.
function readQuestion(line,ids){
 const f=line.split('|').map(s=>s.trim()),bad=m=>({fault:m})
 if(!ids.includes(f[0]))return bad('begins with “'+f[0]+'”, which is not the address of a section')
 if(f.length===5&&kinds.includes(f[1])){
  const [,kind,ask,body,why]=f,items=body.split(' // ')
  if(!ask||!why)return bad('needs a question and an explanation')
  if(kind==='fill'){
   const gaps=[...ask.matchAll(/\[\[(.+?)\]\]/g)].map(m=>m[1])
   if(body||!gaps.length)return bad('needs a blank such as [[#9]] in the question and an empty fourth part')
   if(gaps.some(g=>g[0]==='#'&&!/^#-?[\d.]+(~[\d.]+)?$/.test(g)))return bad('has a number blank that is not a number')
  }
  if(kind==='pick'&&!(items.every(s=>/^[+-]./.test(s))&&new Set(items.map(s=>s[0])).size===2))return bad('needs right answers that begin with + and wrong ones that begin with -')
  if(kind==='order'&&(items.length<3||new Set(items).size!==items.length))return bad('needs at least three different things to put in order')
  if(kind==='match'||kind==='sort'){
   const pairs=items.map(s=>s.split(' :: ')),cards=pairs.flatMap(s=>(s[1]||'').split(' ;; '))
   if(pairs.length<2||pairs.some(s=>s.length!==2||!s[0]||!s[1])||new Set(cards).size!==cards.length||(kind==='match'&&cards.length!==pairs.length))return bad('needs places and cards such as Sea :: Boat // Road :: Car')
  }
  return {section:f[0],kind,ask,line:f}
 }
 if(f.length!==7)return bad('has '+f.length+' parts. A choice question has seven, with one right answer and three wrong ones')
 if(f.some(s=>!s))return bad('has an empty part')
 if(new Set(f.slice(2,6)).size<4)return bad('has the same answer twice')
 return {section:f[0],kind:'choice',ask:f[1],line:f}
}
const caseRows=p=>rowsOf(p.cases).map(l=>l.split('|').map(s=>s.trim()))

// Problems that stop the build come first. Remarks are about teaching and wording, and the author decides.
function review(p,library=[]){
 const out=[],stop=(part,t)=>out.push({part,level:'stop',text:t}),note=(part,t)=>out.push({part,level:'note',text:t})
 const plain=(part,name,t)=>{
  if(!t.trim())stop(part,name+' is empty.')
  else if(/[<>&|\n]/.test(t))stop(part,name+' cannot contain <, >, & or a vertical bar.')
 }
 const slug=p.id.trim(),page=slugify(p.title)+'.html'
 plain(1,'The title',p.title);plain(1,'The topic label',p.topic);plain(5,'The summary',p.summary);plain(5,'The list of search words',p.search)
 if(!/^[a-z][a-z0-9-]*$/.test(slug))stop(1,'The short name needs lower-case letters, digits or hyphens and begins with a letter.')
 else if(reservedPages.includes(slug)||(typeof subjects==='object'&&Object.hasOwn(subjects,slug))||library.some(o=>o.id===slug||o.key===slug||o.url===slug+'.html'))stop(1,'The short name “'+slug+'” is taken.')
 if(p.title.trim()&&(page==='.html'||reservedPages.includes(page.slice(0,-5))))stop(1,'This title does not give a usable page address.')
 else if(library.some(o=>o.name===tidy(p.title)||o.url===page))stop(1,'A page with this title or address exists already.')
 if(!p.subject)stop(1,'Choose a subject.')
 if(!p.outcome.trim())note(1,'Finish the sentence that says what the reader will be able to do.')
 if(/^(understand|know|learn|appreciate)\b/i.test(p.outcome.trim()))note(1,'Nobody can see a reader “'+p.outcome.trim().split(' ')[0]+'.” Choose a verb that you could watch, such as predict, work out, sort or explain.')
 if(!p.lead.trim())stop(3,'The opening is empty.')
 else if(!p.lead.includes('?'))note(3,'The opening asks no question.')
 if(!p.assumes.trim())note(3,'Say what the reader needs to know already.')
 if(!p.follows)stop(5,'Choose the page that a reader should finish before yours.')
 else if(library.length&&!library.some(o=>o.id===p.follows))stop(5,'The page that yours follows does not exist.')
 if(Boolean(p.branch.trim())!==Boolean(p.why.trim()))stop(5,'A new branch needs a name and a reason to choose it.')
 for(const [name,t] of [['The branch name',p.branch],['The reason for the branch',p.why]])if(/[<>&|\n]/.test(t))stop(5,name+' cannot contain <, >, & or a vertical bar.')
 const ids=p.sections.map(sectionId),seen=new Set(reservedIds)
 p.sections.forEach((s,i)=>{
  const name='Section '+(i+1)
  if(!s.title.trim())stop(3,name+' has no heading.')
  else if(/[<>&|]/.test(s.title))stop(3,name+' has a <, >, & or vertical bar in its heading.')
  if(/\?\s*$/.test(s.title))note(3,name+' has a question as its heading. The style guide prefers a short title that names the contents.')
  if(!/^[a-z][a-z0-9-]*$/.test(ids[i]))stop(3,name+' needs an address of lower-case letters.')
  else if(seen.has(ids[i])||ids[i]===slug||ids[i].startsWith(slug+'-'))stop(3,'The address “'+ids[i]+'” is used already or belongs to the page. Give '+name.toLowerCase()+' another one.')
  seen.add(ids[i])
  if(!s.text.trim())stop(3,name+' has no text.')
  for(const l of rowsOf(s.text))if(/^\? /.test(l)&&l.split('|').length<2)stop(3,name+' has a question line without a vertical bar and an answer.')
  if(/^# /m.test(s.text))stop(3,name+' contains a line that begins with #. Add a section with the button.')
  if(s.ask.includes('|'))stop(3,name+' has a vertical bar in its question.')
  if(Boolean(s.ask.trim())!==Boolean(s.answer.trim()))stop(3,name+' has a question without an answer, or an answer without a question.')
 })
 if(!p.sections.some(s=>s.ask.trim()))note(3,'No section asks the reader anything. Add a question where a reader could go wrong.')
 const w=p.predict,predictParts=[w.ask,w.right,w.wrong1,w.wrong2,w.why].filter(t=>t.trim()).length
 if(!predictParts)note(4,'There is no prediction before the experiment.')
 else if(predictParts<5)stop(4,'The prediction needs a question, three answers and an explanation.')
 else if(new Set([w.right,w.wrong1,w.wrong2].map(t=>t.trim())).size<3)stop(4,'Two answers of the prediction are the same.')
 if(!p.lab.title.trim())stop(4,'The experiment needs a title.')
 if(p.kind==='formula'){
  const rows=usedInputs(p);let ready=true
  rows.forEach((o,i)=>{
   const name='Slider '+(i+1),[lo,hi,step,start]=settings(o),bad=t=>{ready=false;stop(4,name+' '+t)}
   if(!/^[A-Za-z][A-Za-z0-9]{0,7}$/.test(o.symbol.trim())||Object.hasOwn(functions,o.symbol.trim())||['pi','Math','if','in','do','for','let','new','try','var','case','else','enum','eval','null','this','true','void','with','break','catch','class','const','false','super','throw','while','yield','await','delete','export','import','public','return','static','switch','typeof','default','extends','finally','package','private'].includes(o.symbol.trim()))bad('needs a symbol of letters and digits, such as h.')
   if(!o.name.trim())bad('needs a name with its unit.')
   if([lo,hi,step,start].some(v=>!Number.isFinite(v)))bad('needs four numbers.')
   else if(lo>=hi)bad('has a smallest value that is not below the largest.')
   else if(step<=0||(hi-lo)/step<2||(hi-lo)/step>5000)bad('needs a step that divides the range into between 2 and 5,000 parts.')
   else if(Math.abs((hi-lo)/step-Math.round((hi-lo)/step))>1e-6)bad('cannot reach its largest value in whole steps.')
   else if(start<lo||start>hi||Math.abs((start-lo)/step-Math.round((start-lo)/step))>1e-6)bad('starts at a value that it cannot show.')
  })
  if(rows.length===2&&rows[0].symbol.trim()===rows[1].symbol.trim()){ready=false;stop(4,'The two sliders share a symbol.')}
  if(!p.lab.name.trim())stop(4,'Name the result that the formula gives.')
  if(![0,1,2,3].includes(Number(p.lab.digits)))stop(4,'Show the result with 0 to 3 decimal places.')
  if(ready)try{
   const s=survey(p)
   if(s.bad)stop(4,'The formula gives no number at '+s.names.map((n,i)=>n+' = '+s.bad[i]).join(' and ')+'. Change the range of the slider.')
   else if(s.low===s.high)note(4,'The result is the same for every setting, so there is nothing to discover.')
   for(const n of s.names)if(!JSON.stringify(s.tree).includes('["name","'+n+'"]'))stop(4,'The formula does not use '+n+'.')
  }catch(e){stop(4,e.message)}
 }else{
  const rows=caseRows(p)
  if(rows.length<3)stop(4,'Give at least three cases, one on each line.')
  rows.forEach((r,i)=>{if(r.length<4||r.length>6||r.some(t=>!t)||new Set(r.slice(1,-1)).size!==r.length-2)stop(4,'Case '+(i+1)+' needs the case, the right answer, one to three different wrong answers and the reason, with vertical bars between them.')})
 }
 if(!p.transfer.trim()||!p.transferAnswer.trim())stop(2,'The final problem needs a question and a worked answer.')
 if(p.transfer.includes('|'))stop(2,'The final problem cannot contain a vertical bar.')
 if(!p.sources.trim())stop(3,'Name your sources, or say that you worked the result out yourself.')
 for(const t of citeFaults(p))stop(3,t)
 const works=sourceLines(article(p)).length
 if(works<20)note(3,'You cite '+works+(works===1?' source':' sources')+'. Publication requires at least 20 numbered sources, including 14 strong works.')
 const asked=new Set(),rows=rowsOf(p.questions).map((l,i)=>[i+1,readQuestion(l,ids)])
 for(const [n,q] of rows){
  if(q.fault)stop(5,'Question '+n+' '+q.fault+'.')
  else if(asked.has(q.ask))stop(5,'Question '+n+' is there twice.')
  asked.add(q.ask)
 }
 const good=rows.filter(r=>!r[1].fault).length
 if(!p.test)stop(5,'Choose the test that your questions join.')
 else if(p.test==='new'){if(good<60)stop(5,'A test of its own needs at least 60 questions. You have '+good+'. Write more, or join a test that exists.')}
 else if(good<7)stop(5,'Write at least 7 questions, so that the shortest test can choose among them. You have '+good+'.')
 else if(good<20)note(5,'You have '+good+' questions. Publication requires at least 20 questions and four per skill.')
 ids.forEach((k,i)=>{if(good&&!rows.some(r=>r[1].section===k))note(5,'No question asks about section '+(i+1)+'.')})
 // Links can only lead to pages that exist.
 const everything=[p.lead,p.outcome,p.assumes,p.invented,p.next,p.sources,p.transfer,p.transferAnswer,...p.sections.flatMap(s=>[s.text,s.ask,s.answer])]
 const words=everything.join('\n'),all=[words,p.title,p.summary,p.lab.title,p.lab.guide,p.lab.explain,w.ask,w.why].join('\n')
 for(const m of words.matchAll(/\[[^\]]+\]\(([^)\s]+)\)/g)){
  const [file,anchor]=m[1].split('#')
  if(!goodLink(m[1]))stop(3,'The link to “'+m[1]+'” needs an address that begins with https:// or the name of a page on this site.')
  else if(!/^https:/.test(m[1])&&library.length){
   const o=file&&file!==page?library.find(x=>x.url===file):null
   if(file&&file!==page&&!o&&!['index.html','lessons.html','tests.html','paths.html'].includes(file))stop(3,'There is no page called '+file+'.')
   else if(anchor&&o&&!o.parts.some(x=>x[0]===anchor))stop(3,o.name+' has no section called '+anchor+'.')
   else if(anchor&&(!file||file===page)&&!ids.includes(anchor)&&!['transfer','sources'].includes(anchor))stop(3,'Your lesson has no section called '+anchor+'.')
  }
 }
 if(/__[A-Z]/.test(all))stop(3,'Two underscores before a capital letter have a special meaning for the builder. Write it another way.')
 if(/with practice/i.test(all))stop(3,'The site’s checks refuse the phrase “with practice.” Say what the reader does.')
 // Wording. The style guide gives the reason for each.
 const prose=all.replace(/`[^`]+`/g,'').replace(/\]\([^)]*\)/g,']')
 const found=(re)=>[...new Set([...prose.matchAll(re)].map(m=>m[0].toLowerCase()))]
 const blame=found(/\b(obviously|of course|clearly|it is easy to see|needless to say|as everyone knows)\b/gi)
 if(blame.length)note(6,'A reader who is stuck reads '+blame.map(t=>'“'+t+'”').join(' and ')+' as blame. Leave it out.')
 const praise=found(/\b(fascinating|amazing|incredible|incredibly|truly|very important|interesting to note)\b/gi)
 if(praise.length)note(6,'Praise such as '+praise.map(t=>'“'+t+'”').join(' and ')+' tells the reader nothing. Let the example show it.')
 const short=found(/\b\w+(?:n['’]t|['’](?:re|ll|ve))\b/gi)
 if(short.length)note(6,'The site writes full forms. Change '+short.slice(0,4).map(t=>'“'+t+'”').join(', ')+'.')
 if(/—/.test(prose))note(6,'The site does not use em dashes. Use a full stop, a comma or a joining word.')
 if(/;/.test(prose))note(6,'Two sentences are easier to read than one with a semicolon.')
 if(/\]/.test(prose)&&/\[(here|click here|this link|link)\]/i.test(prose))note(6,'Link text should say where the link goes.')
 const long=prose.split(/(?<=[.?!])\s+|\n/).filter(t=>t.split(/\s+/).length>32)
 if(long.length)note(6,(long.length===1?'One sentence has':long.length+' sentences have')+' more than 32 words. The first begins “'+long[0].split(/\s+/).slice(0,6).join(' ')+'.”')
 return out.sort((a,b)=>(a.level==='note')-(b.level==='note')||a.part-b.part)
}

// The article in the grammar that DESIGN.md describes. One block stands on one line.
function lineOf(t){
 if(/^= /.test(t))return '= '+rich(t.slice(2))
 if(/^## /.test(t))return '## '+rich(t.slice(3))
 if(/^\? /.test(t)){const [q,...a]=t.slice(2).split('|');return '? '+rich(q)+'|'+rich(a.join('|'))}
 const s=rich(t)
 return /^(<code|[+!>?=#] )/.test(s)||/^<(?!strong|em|a href)/.test(s)?'<p>'+s+'</p>':s
}
function linesOf(text){
 const out=[];let list=[]
 const flush=()=>{if(list.length)out.push('<ul>'+list.map(t=>'<li>'+rich(t)+'</li>').join('')+'</ul>');list=[]}
 for(const t of rowsOf(text))if(/^- /.test(t))list.push(t.slice(2));else{flush();out.push(lineOf(t))}
 flush();return out
}
const sentence=t=>{t=t.trim();return !t||/[.?!]$/.test(t)?t:t+'.'}
function predictionPlace(p){return [...p.predict.ask].reduce((n,c)=>n+c.codePointAt(0),0)%3}
function article(p){
 const id=p.id.trim(),out=['<p class="lead">'+rich(p.lead.replace(/\s*\n\s*/g,' '))+'</p>']
 const box=[p.outcome.trim()?'At the end you will be able to '+sentence(p.outcome):'',sentence(p.assumes),sentence(p.invented)].filter(Boolean).map(t=>rich(t.replace(/\s*\n\s*/g,' '))).join(' ')
 if(box)out.push('<p class="note">'+box+'</p>')
 const experiment=[]
 if(p.predict.ask.trim())experiment.push('<div class="lab pad"><h3>Make a prediction</h3><p>'+rich(p.predict.ask)+'</p><div class="bank" id="'+id+'-guess"></div><div class="valueBox" id="'+id+'-guess-read" role="status"></div></div>')
 if(p.kind==='formula'){
  const label=(p.lab.name+' against '+usedInputs(p)[0].name).replace(/["<>&]/g,'')
  experiment.push('<div class="lab pad"><h3>'+rich(p.lab.title)+'</h3><div id="'+id+'-controls"></div><svg class="plot" id="'+id+'-plot" viewBox="0 0 620 340" role="img" aria-label="'+tidy(label)+'"></svg><div class="valueBox" id="'+id+'-read" role="status"></div>'+(p.lab.guide.trim()?'<p class="guide">'+rich(p.lab.guide)+'</p>':'')+'</div>')
  if(p.lab.explain.trim())experiment.push(...linesOf(p.lab.explain))
 }else experiment.push('<div class="lab pad"><h3>'+rich(p.lab.title)+'</h3>'+(p.lab.guide.trim()?'<p class="guide">'+rich(p.lab.guide)+'</p>':'')+'<p id="'+id+'Ask"></p><div class="bank" id="'+id+'Pick"></div><div class="valueBox" id="'+id+'Read" role="status"></div><button type="button" class="secondary" id="'+id+'Next">Next case</button></div>')
 const ids=p.sections.map(sectionId),spot=ids.includes(p.after)?p.after:ids.at(-1)
 p.sections.forEach((s,i)=>{
  out.push('# '+ids[i]+'|'+rich(s.title),...linesOf(s.text))
  if(s.ask.trim())out.push('? '+rich(s.ask.replace(/\n/g,' '))+'|'+rich(s.answer.replace(/\n/g,' ')))
  if(ids[i]===spot)out.push(...experiment)
 })
 out.push('# transfer|Use it in a new case','<p>'+rich(p.transfer.replace(/\n/g,' '))+'</p>','? How would you begin, and what do you get?|'+rich(p.transferAnswer.replace(/\n/g,' ')))
 if(p.next.trim())out.push(...linesOf(p.next))
 out.push('# sources|Sources and assumptions',...linesOf(p.sources))
 return out.join('\n')+'\n'
}
const literal=t=>"'"+String(t).replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/\n/g,' ').replace(/</g,'\\u003c')+"'"
const list=a=>'['+a.join(',')+']'
function guessParts(p){
 const w=p.predict,answers=[w.wrong1,w.wrong2].map(tidy),place=predictionPlace(p)
 answers.splice(place,0,tidy(w.right));return [answers,place]
}
const plainText=t=>tidy(t).replace(/\*\*?([^*]+)\*\*?/g,'$1').replace(/`/g,'').replace(/\[([^\]]+)\]\([^)]*\)/g,'$1')
function script(p){
 const id=p.id.trim();let out=''
 if(p.predict.ask.trim()){
  const [answers,place]=guessParts(p)
  out+=' // The prediction. Nothing is chosen at first.\n bank('+literal('#'+id+'-guess')+','+list(answers.map(literal))+',i=>{\n  $('+literal('#'+id+'-guess-read')+").textContent=(i==="+place+"?'Yes. ':'Not quite. ')+"+literal(plainText(p.predict.why))+'\n },-1)\n $('+literal('#'+id+'-guess-read')+").textContent='Choose before you try the experiment.'\n"
 }
 if(p.kind==='formula'){
  const s=survey(p),rows=usedInputs(p),[lo,hi]=scale(s.low,s.high),[a,b]=settings(rows[0]),unit=p.lab.unit.trim(),tail=unit?(/^[%°]/.test(unit)?'':' ')+unit:'',digits=Number(p.lab.digits)
  const others=s.names.slice(1)
  out+=' // The rule of the experiment. Change it here and the picture follows.\n const result=('+s.names.join(',')+')=>'+toScript(s.tree)+'\n sliders('+literal('#'+id+'-controls')+','+list(rows.map(o=>list([literal(escapeText(tidy(o.name))),...settings(o)])))+',(...now)=>{\n  const value=result(...now),said=round(value,'+digits+')+'+literal(tail)+'\n'
  out+='  const curve=Array.from({length:201},(_,i)=>{const x='+a+'+'+(+(b-a).toPrecision(12))+'*i/200;return [x,result(x'+(others.length?',now[1]':'')+')]})\n'
  out+='  plotChart('+literal('#'+id+'-plot')+",[['',curve,'red']],"+list([a,b,lo,hi])+','+literal(tidy(rows[0].name))+','+literal(tidy(p.lab.name)+(unit?' ('+unit+')':''))+",[[now[0],value,said,'ink']])\n"
  out+='  $('+literal('#'+id+'-read')+').textContent='+literal(tidy(p.lab.name)+': ')+'+said\n })\n'
 }else{
  const rows=caseRows(p).map((r,n)=>{
   const right=r[1],answers=r.slice(2,-1),place=(n*2+r[0].length)%(answers.length+1)
   answers.splice(place,0,right)
   return '  '+list([literal(plainText(r[0])),place,literal(plainText(r.at(-1))),list(answers.map(t=>literal(plainText(t))))])
  })
  out+=' // Each row holds the case, the place of the right answer, the reason and the answers.\n askSeries('+literal(id)+',[\n'+rows.join(',\n')+"\n ],[],'Choose an answer.')\n"
 }
 return ';(function(){\n'+out+'})();\n'
}
// The card shows the curve of the experiment, or a few cases with one chosen.
function drawing(p){
 if(p.kind!=='formula')return [0,1,2].map(i=>'<rect x="'+(60+i*100)+'" y="'+(i===1?52:72)+'" width="80" height="100" rx="8" fill="var(--'+(i===1?'tint':'paper')+')" stroke="var(--'+(i===1?'red':'muted')+')" stroke-width="'+(i===1?3:1.6)+'"/>').join('')+'<path d="M182 104l13 14 25-30" stroke="var(--red)" stroke-width="5"/><path d="M78 122h44M278 122h44" stroke="var(--muted)" stroke-width="3"/>\n'
 const s=survey(p),rows=usedInputs(p),[a,b,,start]=settings(rows[0]),other=rows[1]?settings(rows[1])[3]:0
 const pts=Array.from({length:49},(_,i)=>{const x=a+(b-a)*i/48;return [x,s.f(x,other)]}),ys=pts.map(q=>q[1]),low=Math.min(...ys),high=Math.max(...ys)
 const X=x=>(60+290*(x-a)/(b-a)).toFixed(1),Y=y=>(high===low?110:178-136*(y-low)/(high-low)).toFixed(1)
 return '<path d="M60 36V188H362" stroke="var(--ink)" stroke-width="2"/><path d="M60 142H350M60 96H350M60 50H350" stroke="var(--line)"/><path d="M'+pts.map(q=>X(q[0])+' '+Y(q[1])).join('L')+'" stroke="var(--red)" stroke-width="3.4"/><path d="M'+X(start)+' 188V'+Y(s.f(start,other))+'" stroke="var(--neg)" stroke-width="2" stroke-dasharray="6 5"/><circle cx="'+X(start)+'" cy="'+Y(s.f(start,other))+'" r="7" fill="var(--red)"/>\n'
}
function entry(p){
 return {id:p.id.trim(),key:p.id.trim(),name:tidy(p.title),url:slugify(p.title)+'.html',topic:tidy(p.topic),cats:[p.subject],aliases:tidy(p.search),related:[p.follows||'contribute'],description:tidy(p.summary)}
}
function questionLines(p){
 const ids=p.sections.map(sectionId),rows=rowsOf(p.questions).map(l=>readQuestion(l,ids)).filter(q=>!q.fault),write=q=>p.id.trim()+'#'+q.line.map(tidy).join('|')
 return {choice:rows.filter(q=>q.kind==='choice').map(write),written:rows.filter(q=>q.kind!=='choice').map(write)}
}
// The importer assigns Preprint when it reads this file.
function pack(p){
 const q=questionLines(p)
 return {format:'conscipendium-lesson',version:1,entry:entry(p),files:{txt:article(p),js:script(p),svg:drawing(p)},questions:q.choice,exercises:q.written,place:{test:p.test,after:p.follows,branch:tidy(p.branch),why:tidy(p.why)},plan:p}
}
// The same counting rule as the builder, for an estimate of the reading time.
function wordCount(p){return (article(p).replace(/^(#+ [^|\n]*|~ [a-z0-9-]+)\|/gm,'').replace(citeMark,'').replace(/<[^>]*>/g,' ').match(/[\p{L}\p{N}]+(?:[’'‐-][\p{L}\p{N}]+)*/gu)||[]).length+(tidy(p.title).match(/[\p{L}\p{N}]+/gu)||[]).length}
// Numbered citations, as src/edition.py makes them. A mark names a source line, and the first use sets the number.
const citeMark=/\[\^([a-z][a-z0-9-]*)(?:, ([^\[\]<>]+))?\]/g
const sourceLines=t=>[...t.matchAll(/^~ ([a-z][a-z0-9-]*)\|(.+)$/gm)].map(m=>[m[1],m[2]])
function citeFaults(p){
 const text=article(p).replace(/<code>.*?<\/code>/g,''),rows=sourceLines(text),names=rows.map(r=>r[0]),used=new Set([...text.matchAll(citeMark)].map(m=>m[1]))
 return [...[...used].filter(k=>!names.includes(k)).map(k=>'The text cites “'+k+'”, and no source line begins with ~ '+k+'|.'),
  ...names.filter(k=>!used.has(k)).map(k=>'Nothing in the text cites the source “'+k+'”. Put [^'+k+'] after the sentence that it supports, or take away the mark ~ to recommend it as further reading.'),
  ...(new Set(names).size<names.length?['Two source lines have the same short name.']:[])]
}
function numbered(page){
 const order=[],notes=Object.fromEntries(sourceLines(page.replace(/^<p>(~ .*)<\/p>$/gm,'$1')))
 const text=page.replace(/<code>.*?<\/code>|\[\^([a-z][a-z0-9-]*)(?:, ([^\[\]<>]+))?\]/g,(all,k,place)=>{
  if(!k||!Object.hasOwn(notes,k))return all
  if(!order.includes(k))order.push(k)
  return '<sup class="cited"><a href="#mlSource-'+k+'">['+(order.indexOf(k)+1)+(place?', '+place:'')+']</a></sup>'
 })
 let done=false
 return text.replace(/(?:^<p>~ .*<\/p>\n?)+/gm,all=>{if(done||!order.length)return all;done=true;return '<ol class="references">'+order.map(k=>'<li id="mlSource-'+k+'">'+notes[k]+'</li>').join('')+'</ol>'})
}
// Turn the article into HTML in the same way as src/build.py.
function asPage(p){
 return article(p).split('\n').filter(Boolean).map(t=>{
  if(t.startsWith('# '))return '<h2>'+t.slice(2).split('|')[1]+'</h2>'
  if(t.startsWith('## '))return '<h3>'+t.slice(3)+'</h3>'
  if(t.startsWith('= '))return '<div class="eq">'+t.slice(2)+'</div>'
  if(t.startsWith('? ')){const i=t.indexOf('|');return '<details><summary>'+t.slice(2,i)+'</summary><p>'+t.slice(i+1)+'</p></details>'}
  return t.startsWith('<')&&!/^<(strong|em|a href)/.test(t)?t:'<p>'+t+'</p>'
 }).join('\n')
}
// END CORE
// The tests of the site as [name, number of questions, lesson ids]. The builder fills them in.
const tests=[["Calculus",118,["calculus","fields","surface"]],["Linguistics",259,["language","semantics","inference","etymology","rosetta","etruscan"]],["Meteorology and climate",263,["weather","flows","forecast","climate","tornado2021","tornado2025"]],["Proof and computability",262,["proofs","logic","fermat","sunflower","sets","discrete","discretemath"]],["Harmony and tuning",248,["music","xen","temperament","rhythm","hammond"]],["Drawing and motion",152,["perspective","curves","animation","rendering","photocraft"]],["Mechanics and robotics",196,["mechanical","joining","robotics","iterate","factory"]],["Learn to Fly",255,["flight","aircraft","rocketry","moon","reuse","mustang","apollo13"]],["Collective decisions",114,["decisions","vote","checks","campaign1960"]],["Electrical Engineering",214,["power","cpu","compiler","setun"]],["Data Science",287,["datasci","tda","neural","relationships","gpt1","neuralese","classify","optnet"]],["Chemistry and water treatment",148,["matter","water"]],["Cognitive Science I",95,["mind","attention"]],["Financial markets",104,["market","flashcrash"]],["Interactive websites and lessons",140,["contribute","dynamicweb"]],["Geology I",119,["plates","kamchatka"]],["Optics I",101,["optics","light"]],["Philosophy of Science I",123,["knowing","cleverhans"]],["Political sociology",153,["populism","propaganda","culture"]],["Geometry and topology",136,["geometry"]],["Number theory",312,["gaussian","numtheory","zeta"]],["Linear algebra",254,["vectors","tensor","tensorcost","forms"]],["Time and frequency",105,["timekeeping"]],["Technical drawing",104,["blueprint"]],["Political economy",93,["economy"]],["Acoustics I",103,["sound"]],["Evolution and ecology",170,["evolution","ecology","farming","pepperedmoth"]],["Cryptography I",153,["cipher","random"]],["Storage and networks",176,["storage","communication","internet","database"]],["Structural Assessment I",100,["damage"]],["Immunology I",92,["immune"]],["Project Design I",99,["designdoc","gamedesign","organize"]],["Engines I",106,["engine"]],["Operating Systems I",106,["os"]],["Marketing I",106,["marketing","labubu"]],["Storytelling",129,["story","worlds","comedy"]],["Visual Communication I",80,["flags"]],["Toki Pona",96,["tokipona"]],["Nuclear Physics I",138,["nuclear","stars"]],["Programming Languages I",176,["rust","advrust","rustc"]],["Color Theory",83,["color"]],["Fractals",111,["fractal"]],["Creative Rights",95,["rights","napster"]],["Detection and Stealth I",89,["stealth"]],["Cell Biology I",95,["cell"]],["Immunology II",92,["immune2"]],["Computational complexity",95,["pnp"]],["Tessellation",174,["tiling"]],["Algebra, Functions and Mathematical Modeling",75,["algebra"]],["Abstract algebra",220,["fieldalgebras","groups","rings","galois","structures"]],["Chess and strategy",198,["chess","advancedchess","gametheory","deepblue"]],["Probability",118,["probability","shannon"]],["Thermodynamics",77,["heat"]],["Ethics",83,["ethics"]],["Ratios and measurement",113,["ratios","measurement","arithmetic"]],["Trigonometry and ellipses",136,["trig","ellipse","shapes"]],["Automorphic forms",113,["unitary","thetalift","siegelweil","poincare","finitegl"]],["Arithmetic of L-functions",135,["slopes","heckel","galoisrep","selmer","shimura","langlands"]],["Algebraic number theory",116,["numberfields","harmonic","modularforms","ellipticcurves"]],["Representations, varieties and categories",119,["reptheory","commutative","varieties","categories"]],["Topology, manifolds and Lie groups",263,["topology","algtopology","manifolds","liegroups","riemannian","riemannsurfaces","topspaces","topologyfields"]],["Real and complex analysis",112,["realanalysis","complexanalysis","measuretheory","functional"]],["Differential equations and computation",112,["odes","pdes","numerical","stochastic"]],["Classical and statistical physics",150,["motion","lagrangian","electromagnetism","relativity","statmech"]],["Quantum field theory",175,["pathintegral","dirac","quantumfields","feynman","renormalization","gaugetheory"]],["Quantum mechanics",163,["amplitudes","wavemech","spin","approximation","identical"]],["Advanced quantum mechanics",186,["quantumrigor","qsymmetry","scattering","entanglement","openquantum","geometricphase","manybody"]],["Chaos and Bifurcation",72,["dynamics","bifurcations","logisticmap","chaos"]],["Bar exam: reading and writing",60,["readlaw","baressay"]],["Bar exam: civil procedure and evidence",103,["startlawsuit","winlawsuit","admitevidence","hearsay"]],["Bar exam: business, work and remedies",75,["runbusiness","remedies","employlaw"]],["Graph theory",286,["graphs","coloring","graphproblems","graphenum","randomgraphs","extremal","coloringalg","graphsurfaces","geometricgraph","graphdrawing","algebraicgraph"]],["Bar exam: property, estates and family",142,["ownland","sellland","communityproperty","makewill","trusts","familylaw"]],["Bar exam: contracts and torts",83,["formcontract","enforcecontract","negligence","othertorts"]],["Bar exam: criminal law and procedure",65,["provecrime","accused"]],["Algebraic Curves",64,["algebraiccurves"]],["Bar exam: practice and professional duty",158,["lawyerethics","performancetest","barplan","barchoice","mockbar","legalresearch","counselclient"]],["Bar exam: constitutional law",61,["powers","civilrights"]],["Machines, Automata and Computability",83,["machines","automata","computability","cellular"]],["Rational Agents and Algorithmic Game Theory",72,["agents","algorithmicgames"]]]
const slot='makelesson-draft',nameOf=p=>slugify(p.title)||'your-lesson'
const firstPlan=()=>{const p=copyOf(example);p.test=tests.find(t=>t[2].includes(p.follows))?.[0]||tests[0][0];return p}
let plan=firstPlan(),earlier=null,later=0,shownPart=0
try{const kept=JSON.parse(pref(slot)||'null');if(kept)plan=readPlan(kept)}catch{}

const attribute=t=>escapeText(t).replace(/"/g,'&quot;')
const reach=path=>{const keys=path.split('.'),last=keys.pop();return [keys.reduce((o,k)=>o[k],plan),last]}
const numeric=/^(inputs\.\d\.(min|max|step|start)|lab\.digits)$/
function bind(el){
 const path=el.dataset.ml,[box,key]=reach(path)
 el.value=box[key]
 el.oninput=()=>{const [o,k]=reach(path);o[k]=numeric.test(path)&&el.value!==''?Number(el.value):el.value;changed(path)}
}
const option=(value,label,chosen)=>'<option value="'+attribute(value)+'"'+(value===chosen?' selected':'')+'>'+escapeText(label)+'</option>'
function drawSections(){
 $('#mlSections').innerHTML=plan.sections.map((s,i)=>{
  const at='sections.'+i+'.',n='Section '+(i+1)
  return '<fieldset class="mlSection"><legend>'+n+'</legend><div class="inputs"><label>Heading, a short title <input data-ml="'+at+'title" maxlength="90"></label><label>Address, one word <input data-ml="'+at+'id" maxlength="30" autocapitalize="off" placeholder="made from the heading"></label></div><label class="mlWide">Text <textarea data-ml="'+at+'text" rows="7"></textarea></label><div class="inputs"><label>Question for the reader <textarea data-ml="'+at+'ask" rows="2"></textarea></label><label>Answer, with the reason <textarea data-ml="'+at+'answer" rows="2"></textarea></label></div><div class="panelRow">'+(i?'<button type="button" class="secondary" data-ml-up="'+i+'">Move section '+(i+1)+' up</button>':'')+(plan.sections.length>1?'<button type="button" class="secondary" data-ml-drop="'+i+'">Remove section '+(i+1)+'</button>':'')+'</div></fieldset>'
 }).join('')
 $$('#mlSections [data-ml]').forEach(bind)
 $$('[data-ml-up]').forEach(b=>b.onclick=()=>{const i=+b.dataset.mlUp;plan.sections.splice(i-1,0,...plan.sections.splice(i,1));drawSections();changed()})
 $$('[data-ml-drop]').forEach(b=>b.onclick=()=>{replace(()=>plan.sections.splice(+b.dataset.mlDrop,1),'Section removed.')})
}
function drawPlaces(){
 const ids=plan.sections.map(sectionId),names=plan.sections.map((s,i)=>(i+1)+'. '+(s.title||'Section without a heading'))
 if(!ids.includes(plan.after))plan.after=ids.at(-1)
 $('#mlAfter').innerHTML=ids.map((k,i)=>option(k,names[i],plan.after)).join('')
 const chosen=$('#mlQSection').value
 $('#mlQSection').innerHTML=ids.map((k,i)=>option(k,names[i],chosen)).join('')
}
function drawForm(){
 $('#mlSubject').innerHTML=option('','Choose a subject',plan.subject)+Object.entries(subjects).sort((a,b)=>a[1].localeCompare(b[1])).map(([k,v])=>option(k,v,plan.subject)).join('')
 $('#mlFollows').innerHTML=option('','Choose a page',plan.follows)+library.filter(p=>p.kind==='lesson'||p.kind==='tutorial').sort((a,b)=>a.name.localeCompare(b.name)).map(p=>option(p.id,p.name,plan.follows)).join('')
 $('#mlTest').innerHTML=option('','Choose a test',plan.test)+tests.slice().sort((a,b)=>a[0].localeCompare(b[0])).map(t=>option(t[0],t[0]+' ('+t[1]+' questions)',plan.test)).join('')+option('new','A test of its own, from 60 questions',plan.test)
 drawSections();drawPlaces()
 $$('[data-ml]').forEach(bind)
 bank('#mlKind',['A formula with sliders','Cases to judge'],i=>{const kind=i?'cases':'formula';if(plan.kind!==kind){plan.kind=kind;changed()}$('#mlFormula').hidden=i===1;$('#mlCases').hidden=i===0},plan.kind==='cases'?1:0)
}
// Every replacement can be undone once, so an unlucky press costs nothing.
function replace(act,message){
 earlier=copyOf(plan);act();drawForm();changed()
 $('#mlUndo').hidden=false;$('#mlSaid').textContent=message+' You can undo this.'
}
function changed(path=''){
 pref(slot,JSON.stringify(plan))
 if(/^sections\.\d+\.(title|id)$/.test(path)||!path)drawPlaces()
 clearTimeout(later);later=setTimeout(show,path?200:0)
}
const parts=['','What the lesson does','The last problem','The explanation','The experiment','Questions and place','Wording']
function show(){
 const found=review(plan,library),stops=found.filter(f=>f.level==='stop'),notes=found.filter(f=>f.level==='note')
 for(let i=1;i<6;i++){
  const own=found.filter(f=>f.part===i),el=$('#mlState'+i)
  el.innerHTML=own.length?'<ul>'+own.slice(0,6).map(f=>'<li><b>'+(f.level==='stop'?'To fix. ':'To consider. ')+'</b>'+escapeText(f.text)+'</li>').join('')+(own.length>6?'<li>'+(own.length-6)+' more</li>':'')+'</ul>':'✓ This part is complete.'
 }
 $('#mlReview').innerHTML=(stops.length?'<b>'+stops.length+(stops.length===1?' thing':' things')+' to fix before importing this draft.</b>':'<b>✓ Your draft is ready to save.</b> Imported drafts start as Preprints. Publication requires 3,000 teaching words and the full quality checks.')+(found.length?'<ul>'+found.map(f=>'<li>'+(f.level==='stop'?'<b>To fix.</b> ':'To consider. ')+'<a href="#'+(f.part===6?'mlPart3':'mlPart'+f.part)+'">'+parts[f.part]+'</a>. '+escapeText(f.text)+'</li>').join('')+'</ul>':'')
 const valid=/^[a-z][a-z0-9-]*$/.test(plan.id.trim()),labFine=!stops.some(f=>f.part===4)
 fill('slug',valid?plan.id.trim():'your-lesson');fill('page',nameOf(plan))
 drawTable(labFine);preview(labFine)
 const n=rowsOf(plan.questions).length,t=tests.find(t=>t[0]===plan.test)
 $('#mlCount').textContent=n+(n===1?' question':' questions')+' so far.'+(t?' The test '+t[0]+' would have '+(t[1]+n)+'.':plan.test==='new'?' '+Math.max(0,60-n)+' more are needed for a test of its own.':'')
 output(stops.length===0)
}
function drawTable(fine){
 if(plan.kind==='cases'||!fine){$('#mlTable').innerHTML=plan.kind==='cases'?'Cases have no numbers to check. Read each reason aloud and ask whether it would convince somebody who chose a wrong answer.':'Three results appear here when the experiment is complete.';return}
 const s=survey(plan),rows=usedInputs(plan),all=rows.map(settings),digits=Number(plan.lab.digits)
 $('#mlTable').innerHTML='<div class="tableView" tabindex="0" role="region" aria-label="Three results to check by hand"><table><thead><tr>'+rows.map(o=>'<th>'+escapeText(o.name)+'</th>').join('')+'<th>'+escapeText(plan.lab.name)+'</th></tr></thead><tbody>'+[0,3,1].map(k=>{const v=all.map(a=>a[k]);return '<tr>'+v.map(x=>'<td>'+x+'</td>').join('')+'<td>'+round(s.f(...v),digits)+' '+escapeText(plan.lab.unit)+'</td></tr>'}).join('')+'</tbody></table></div>'
}
// The preview uses the article that goes into the file. Its experiment is run by the page itself, so typed text never runs as a program.
function preview(fine){
 const p={...plan,id:'mlDemo'}
 const text=numbered(asPage(p)),words=wordCount(plan)
 $('#mlPage').innerHTML='<p class="mlName">'+rich(plan.title||'Lesson without a title')+'</p><p class="mlFacts">'+commas(words)+' words, about '+Math.max(5,5*Math.ceil(words/650))+' minutes</p>'+text
 if(p.predict.ask.trim()){
  const [answers,right]=guessParts(p)
  $('#mlDemo-guess-read').textContent='Choose before you try the experiment.'
  bank('#mlDemo-guess',answers,i=>{$('#mlDemo-guess-read').textContent=(i===right?'Yes. ':'Not quite. ')+plainText(p.predict.why)},-1)
 }
 if(!fine){const el=$(p.kind==='cases'?'#mlDemoRead':'#mlDemo-read');if(el)el.textContent='The experiment appears when part 4 is complete.';return}
 if(p.kind==='cases'){
  askSeries('mlDemo',caseRows(p).map((r,n)=>{const answers=r.slice(2,-1),place=(n*2+r[0].length)%(answers.length+1);answers.splice(place,0,r[1]);return [plainText(r[0]),place,plainText(r.at(-1)),answers.map(plainText)]}),[],'Choose an answer.')
  return
 }
 const s=survey(p),rows=usedInputs(p),[lo,hi]=scale(s.low,s.high),[a,b]=settings(rows[0]),unit=p.lab.unit.trim(),tail=unit?(/^[%°]/.test(unit)?'':' ')+unit:''
 sliders('#mlDemo-controls',rows.map(o=>[escapeText(tidy(o.name)),...settings(o)]),(...now)=>{
  const value=s.f(...now),said=round(value,Number(p.lab.digits))+tail
  plotChart('#mlDemo-plot',[['',Array.from({length:201},(_,i)=>{const x=a+(b-a)*i/200;return [x,s.f(x,now[1])]}),'red']],[a,b,lo,hi],tidy(rows[0].name),tidy(p.lab.name)+(unit?' ('+unit+')':''),[[now[0],value,said,'ink']])
  $('#mlDemo-read').textContent=tidy(p.lab.name)+': '+said
 })
}
function output(ready){
 const names=['Article','Script','Drawing','Catalog entry','Questions']
 const texts=ready?[()=>article(plan),()=>script(plan),()=>drawing(plan),()=>JSON.stringify(entry(plan),null,2),()=>{const q=questionLines(plan);return [...q.choice,...q.written].join('\n')}]:null
 bank('#mlFiles',names,i=>{shownPart=i;$('#mlOut code').textContent=texts?texts[i]().trimEnd():'This appears when nothing is left to fix.'},shownPart)
}
function save(){
 const stops=review(plan,library).filter(f=>f.level==='stop').length,id=/^[a-z][a-z0-9-]*$/.test(plan.id.trim())?plan.id.trim():'my'
 const name=id+(stops?'.draft.json':'.lesson.json'),body=stops?{format:'conscipendium-draft',version:1,plan}:pack(plan)
 const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([JSON.stringify(body,null,1)+'\n'],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 $('#mlSaid').textContent=stops?'Saved '+name+'. This is a draft. You can open it here again, but the site cannot take it yet.':'Saved '+name+'. It holds the whole lesson.'
}
async function open(file){
 let data=null
 try{if(file.size<5e6)data=JSON.parse(await file.text())}catch{}
 if(!data||typeof data!=='object'||!data.plan){$('#mlSaid').textContent='That is not a file from this generator. Your lesson has not changed.';return}
 replace(()=>{plan=readPlan(data.plan)},'Opened '+file.name+'.')
}
$('#mlAdd').onclick=()=>{plan.sections.push(blankSection());drawSections();changed()}
$('#mlSave').onclick=save
$('#mlOpen').onchange=()=>{const f=$('#mlOpen').files?.[0];if(f)open(f);$('#mlOpen').value=''}
$('#mlEmpty').onclick=()=>replace(()=>{plan=blank()},'The form is empty.')
$('#mlExample').onclick=()=>replace(()=>{plan=firstPlan()},'The example is back.')
$('#mlUndo').onclick=()=>{if(!earlier)return;plan=earlier;earlier=null;$('#mlUndo').hidden=true;drawForm();changed();$('#mlSaid').textContent='Undone.'}
$('#mlQAdd').onclick=()=>{
 const ids=['mlQAsk','mlQRight','mlQWrong1','mlQWrong2','mlQWrong3','mlQWhy'],values=ids.map(k=>$('#'+k).value.replace(/\s+/g,' ').trim())
 if(values.some(v=>v.includes('|'))){$('#mlQSaid').textContent='A question cannot contain a vertical bar.';return}
 const line=[$('#mlQSection').value,...values].join('|'),q=readQuestion(line,plan.sections.map(sectionId))
 if(q.fault){$('#mlQSaid').textContent='This question '+q.fault+'.';return}
 plan.questions=(plan.questions.trim()?plan.questions.trimEnd()+'\n':'')+line
 $('#mlQuestions').value=plan.questions
 for(const k of ids)$('#'+k).value=''
 $('#mlQSaid').textContent='Added. The list below has it at the end.';$('#mlQAsk').focus();changed('questions')
}
askSeries('mlVerb',[
 ['A lesson about bread. Which outcome could you watch a reader do?',1,'You can hand over a photograph of a flat loaf and listen. Nobody can watch an understanding.',['Understand yeast','Say why a loaf stayed flat, from a photograph of it','Know the history of baking']],
 ['A lesson about tides. Which outcome gives you a last problem at once?',0,'Give the reader a harbor and a date, and compare the answer with a tide table. The other two could end anywhere.',['Predict the next high tide from the last one','Explore the wonders of the sea','Get to know the Moon']],
 ['A lesson about contracts. Which outcome is small enough for one page?',2,'One kind of sentence in one kind of document fits a page. A whole field of law does not.',['Practice law','Read any contract without help','Find the sentence in a lease that says who pays for repairs']]
],[],'Choose one.')
drawForm();show()
})();
