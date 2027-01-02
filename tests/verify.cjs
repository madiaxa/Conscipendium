// Optional Node checks with a simulated DOM. Run after build.py from the package root.
const fs=require('fs'), assert=require('node:assert/strict')
let base="const objects=new Map(), noop=()=>{}, window={addEventListener:noop},innerHeight=900,innerWidth=1240,scrollY=0,addEventListener=noop,matchMedia=()=>({matches:false}),cancelAnimationFrame=noop,location={protocol:'file:'}\nfunction element(sel){\n if(!objects.has(sel))objects.set(sel,{validity:{valid:true},append:noop,replaceChildren:noop,scrollIntoView:noop,selectedIndex:0,addEventListener:noop,getContext:()=>new Proxy({},{get:()=>noop}),innerText:'Text',getBoundingClientRect:()=>({top:0}),clientWidth:870,clientHeight:350,querySelector:element,querySelectorAll:()=>[],insertAdjacentHTML:noop,setAttribute:noop,removeAttribute:noop,style:{setProperty:noop},dataset:{name:'Overview'},classList:{add:noop,toggle:noop,contains:()=>false,remove:noop},textContent:'',innerHTML:'',focus:noop,showModal:noop,close:noop,value:''})\n return objects.get(sel)\n}\nconst document={body:element('body'),querySelector:element,querySelectorAll:q=>q==='main section'?[element('intro')]:[],documentElement:{scrollHeight:27000},addEventListener:noop}\nconst id=process.argv[2];\nelement('#fund').value='220';for(const [i,v] of Object.entries({fore:'#777777',back:'#ffffff',mixStart:'#000000',mixEnd:'#ffffff'}))element('#'+i).value=v;\n"
base+=`
const buttons=new Map(), selectors=new Map()
function initInputs(markup){
 for(const m of markup.matchAll(/<input(?:[^">]|"[^"]*")*>/g)){
  const elid=m[0].match(/id="(.*?)"/)?.[1]
  if(elid){element('#'+elid).markup=m[0];element('#'+elid).value=m[0].match(/value="(.*?)"/)?.[1]||'';element('#'+elid).checked=m[0].includes('checked')}
 }
}
document.querySelectorAll=q=>[]
element('.shelf').appendChild=el=>{entries.splice(entries.indexOf(el),1);entries.push(el)}
const original=element
document.querySelector=s=>{
 const el=original(s)
 if(!el.watch){
 el.watch=true
 let str=el.innerHTML
 Object.defineProperty(el,'innerHTML',{get:()=>str,set:v=>{str=v; initInputs(v);buttons.set(s+' button',Array.from(v.matchAll(/<button/g),(_,i)=>element(s+i)))}})
 el.insertAdjacentHTML=(p,html)=>initInputs(html)
 }
 return el
}
let entries=Array.from(fs.readFileSync('dist/lessons.html','utf8').matchAll(/class="entry" data-minutes="(\\d+)" data-order="(\\d+)" data-words="(\\d+)" data-topic="([^"]*)" data-review="([^"]*)"/g),r=>({dataset:{minutes:r[1],order:r[2],words:r[3],topic:r[4],review:r[5]}})),saved=''
let termCards=Array.from(fs.readFileSync('dist/lessons.html','utf8').matchAll(/class="termCard" data-topic="([^"]*)" data-find="([^"]*)"/g),r=>({dataset:{topic:r[1],find:r[2]}}))
const reviewDirectoryHtml=fs.readFileSync('dist/lessons.html','utf8')
const formatCards=kind=>Array.from(reviewDirectoryHtml.matchAll(
 new RegExp('class="entry '+kind+'Card" data-review="([^"]+)"','g')
),match=>({dataset:{review:match[1]}}))
const simulatedDirectoryCards={
 '.entry':entries,
 '.termCard':termCards,
 '#tutorialList .entry':formatCards('tutorial'),
 '#caseList .entry':formatCards('case')
}
document.querySelectorAll=q=>simulatedDirectoryCards[q]||buttons.get(q)||[]
const modes=fs.readFileSync('dist/capitalism.html','utf8').match(/id="pathMode">(.+?)<\\/div>/)[1]
document.querySelector('#pathMode').innerHTML=modes
document.createElement=()=>({click:noop,validity:{valid:true}})
URL.createObjectURL=b=>{saved=b;return 'blob:test'}
`
// Controls used in the reading room and in the five v0.1.0 pages.
function initReadingRoom(html) {
 const Option = function(label,value){this.label=label;this.value=value}
 document.getElementById=id=>element('#'+id)
 document.createTextNode=textContent=>({textContent})
 document.createElement=tag=>({tag,children:[],append(item){this.children.push(item)}})
 for(const m of html.matchAll(/<select id="([^"]+)"><option value="([^"]*)"/g))element('#'+m[1]).value=m[2]
 const listen=el=>{el.addEventListener=(event,fn)=>el['on'+event]=fn;return el}
 for(const m of html.matchAll(/id="([^"]+)"/g))listen(element('#'+m[1]))
 element('#abSubject').add=opt=>{const select=element('#abSubject');(select.options??=[]).push(opt)}
 const cards=element('#abResults')
 cards.replaceChildren=()=>cards.children=[]
 cards.append=item=>cards.children.push(item)
 const roles=html.match(/id="akkRoles">([^]*?)<\/div>/)
 if(roles)buttons.set('#akkRoles button',Array.from(roles[1].matchAll(/<button/g),()=>listen({})))
 const batch=html.match(/id="bnBatch">([^]*?)<\/div>/)
 if(batch){
  const transfers=Array.from(batch[1].matchAll(/<input [^>]*value="(\d+)"/g),m=>
    listen({value:m[1],defaultValue:m[1],previousElementSibling:{}}))
  element('#bnBatch').querySelectorAll=q=>q==='input'?transfers:[]
 }
 return Option
}
function run(name,test){
 const metadata=JSON.parse(fs.readFileSync('src/meta/catalog.json','utf8')).mergedLessons||{};
 const chapter=Object.entries(metadata).find(([,row])=>row.url===name+'.html');
 const pageName=chapter?'algebraic-structures':name;
 const chapterScript=source=>{
  if(!chapter)return source;
  const marker='// Merged chapter: '+chapter[0]+'\n';
  const start=source.indexOf(marker);
  assert(start>=0,marker);
  return source.slice(start+marker.length).split('// Merged chapter: ')[0];
 };
 const html=fs.readFileSync('dist/'+pageName+'.html','utf8'),js="document.body.dataset.page='"+html.split('data-page="')[1].split('"')[0]+"';location.hash='';\n"+fs.readFileSync('dist/assets/search.js','utf8')+'\n'+Array.from(html.matchAll(/<script defer src="(.*?)"/g),m=>chapter&&m[1]==='assets/lessons/sets.js'?'':chapter&&m[1]==='assets/lessons/structures.js'?chapterScript(fs.readFileSync('dist/'+m[1],'utf8')):fs.readFileSync('dist/'+m[1],'utf8')).join('\n')
 const end=['xenharmonic-architecture','processing-unit','neural-networks'].includes(name)?js.length:js.lastIndexOf('})();')
 // The simulated page cannot draw a chessboard. For Advanced Chess, replay every example line instead and stop at an illegal move.
 const ready=code=>code.includes("studyChess.mount('")?`
function replayLines(id,choices){
 for(const [label,fen,route] of choices){
  let pos=studyChess.read(fen)
  for(const m of route?route.split(' '):[]){assert(studyChess.legal(pos).includes(m),id+' '+label+' '+m);pos=studyChess.play(pos,m)}
 }
}
`+code.replaceAll("studyChess.mount('","replayLines('"):code
// The addresses that a search of the whole site returns, in order. A page may have a function of the same name inside its own script.
 const finder="\nfunction results(q){const f=siteSearch(q);return [...f.places.map(x=>x.url),...f.titles.map(t=>t.p.url),...f.sections.map(t=>t.p.url+'#'+t.id)].join(' ')}"
 const prep=base+finder+'\ninitInputs('+JSON.stringify(html.split('<body ')[1].split('<script>')[0])+');\n'
 const simulate=['about','the-banking-network','the-akkadian-language','tornado-may2025','electrical','latex'].includes(name)
 const room=simulate?'const Option=('+initReadingRoom.toString()+')(html);\n':''
 eval(prep+room+(['index','lessons'].includes(name)?js+'\n'+test:ready(js.slice(0,end))+'\n'+test+'\n'+js.slice(end)))
 console.log(name+' passed')
}
run('lessons',`
 for(const [id,query] of [['plates','Wadati'],['knowing','underdetermination'],['optics','Michelson'],['compiler','backpatching'],['iterate','tolerance'],['checks','cohabitation'],['market','short squeeze'],['contribute','backward design'],['internet','outbox']]){
  const p=library.find(x=>x.id===id)
  assert(results(query).includes(p.url),query)
 }

const lessons=library.filter(p=>p.kind==='lesson')
assert.equal(lessons.length,entries.length)
assert(lessons.some(x=>x.id==='datasci'))
for(const slug of ['all',...Object.keys(subjects)])for(const r of [0,15,20,30,45,60])for(const s of ['default','asc','desc']){
 location.hash='#'+slug;$('#maxRead').value=r;$('#wordOrder').value=s;drawCategory()
 const expected=lessons.filter(p=>(slug==='all'||p.cats.includes(slug))&&(!r||p.minutes<=r)).sort((a,b)=>(s==='default'?0:s==='asc'?1:-1)*(a.words-b.words)).map(p=>p.id)
 assert.deepEqual(entries.filter(e=>!e.hidden).map(e=>lessons[e.dataset.order].id),expected)
 assert.equal($('#noLessons').hidden,expected.length>0)
}
for (const status of ['attested','verified','preprint']) {
 location.hash='#all'
 $('#maxRead').value='0'
 $('#wordOrder').value='default'
 $('#reviewFilter').value=status
 $('#reviewFilter').onchange()
 assert.deepEqual(entries.filter(e=>!e.hidden).map(e=>lessons[e.dataset.order].id),
                  lessons.filter(p=>p.reviewStatus===status).map(p=>p.id))
 assert.equal($('#clearTime').hidden,false)
}
$('#clearTime').onclick()
assert.equal($('#reviewFilter').value,'')
assert.equal(entries.filter(e=>!e.hidden).length,lessons.length)
for(const v of ['glossary','tutorials','cases']){
 location.hash='#'+v;drawCategory()
 assert.equal($('#reviewControls').hidden,v==='glossary')
 assert.equal($('#lessonList').hidden,true)
 assert.equal($('#tutorialList').hidden,v!=='tutorials')
 assert.equal($('#caseList').hidden,v!=='cases')
 assert.equal($('#termList').hidden,v!=='glossary')
 if (v==='glossary') continue
 const kind=v==='tutorials'?'tutorial':'case'
 const cards=simulatedDirectoryCards['#'+kind+'List .entry']
 for (const status of ['attested','verified','preprint','']) {
  $('#reviewFilter').value=status
  $('#reviewFilter').onchange()
  const expected=library.filter(p=>p.kind===kind&&(!status||p.reviewStatus===status))
  assert.equal(cards.filter(el=>!el.hidden).length,expected.length)
  assert.equal($('#reviewCount').textContent.includes('No matches'),expected.length===0)
 }
}
$('#clearTime').onclick();
const findTerms=(text,topic='all')=>{
 $('#termFind').value=text;$('#termSubject').value=topic;$('#termFind').oninput()
 return termCards.filter(e=>!e.hidden)
}
assert(termCards.length>100)
assert.equal(findTerms('').length,termCards.length)
assert.equal(findTerms('EIGEN').length,1)
assert.equal(findTerms("simpson's").length,1)
assert.equal(findTerms('zzz').length,0)
assert.equal($('#noTerms').hidden,false)
assert.deepEqual(findTerms('','music'),termCards.filter(e=>e.dataset.topic.split(' ').includes('music')))
assert(findTerms('','music').length>3)
assert.equal($('#noTerms').hidden,true)
assert.equal($('#termCount').textContent,findTerms('','music').length+' of '+termCards.length+' entries')
findTerms('')
`)

run('gaussian-integers',`
assert.equal(parse("2*3"),null)
assert.equal(parse("2 3"),null)
assert.deepEqual(parse("−2 + 3*i"),[-2,3])
assert.deepEqual(euclid([13,0],[5,1]).g,[2,3])
assert($('#gzDivRead').innerHTML.includes('18'))
assert($('#gzGcdRead').innerHTML.includes('2 + 3i'))
const plain=n=>{for(let i=2;i*i<=n;i++)if(n%i===0)return false;return n>=2}
for(let i=0;i<30000;i++)assert.equal(isPrime(i),plain(i))
ensureSieve(65536)
for(let i=0;i<30000;i++)assert.equal(isPrime(i),plain(i))
for(let x=-50;x<=50;x++)for(let y=-50;y<=50;y++){
 const z=[x,y];if(!norm(z))continue
 const f=gaussFactor(z);let t=f.unit;assert.equal(norm(t),1)
 for(const g of f.factors){assert([1,2,3].includes(kind(g.p)));for(let i=0;i<g.e;i++)t=mul(t,g.p)}
 assert(same(t,z))
 const w=[y+2,7-x],e=euclid(z,w)
 assert(same(add(mul(e.s,z),mul(e.t,w)),e.g))
 assert(divExact(z,e.g)&&divExact(w,e.g))
 assert(e.steps.every(row=>norm(row.r)*2<=norm(row.b)))
}
for(const n of [1,2,3,25,65,325,999999,1000000000000]){
 $('#gzSqIn').value=String(n);squaresRun()
 assert($('#gzSqRead').innerHTML.includes('✓')||$('#gzSqRead').innerHTML.includes('Not a sum'))
}
`)
run('topological-data-analysis',`
const a=rips(clouds[0]).bars
assert.equal(a.length,5);assert.equal(a.filter(o=>o.d===1).length,3);assert.equal(a.filter(o=>o.d===Infinity).length,1)
assert.equal(a[4].b,1);assert(Math.abs(a[4].d-Math.SQRT2)<1e-10)
assert(!rips(clouds[1]).bars.some(o=>o.k))
assert.equal(mapper(1,1.45).nodes.length,4);assert.equal(mapper(1,1.45).links.length,4)
assert.equal(compare(1,2).B,0);assert.equal(compare(2,3).B,.5)
for(current=0;current<4;current++)for(offset=-.3;offset<=.301;offset+=.1)for(scale=0;scale<=2.5;scale+=.25){
 show();assert(!/NaN|undefined/.test($('#tdScene').innerHTML))
}
`)

run('axioms-of-geometries',`
assert($('#gmLine').textContent.includes('011'))
assert($('#gmHits').textContent.includes('triangles 2'))
for(const [r,n] of [[5,1],[4,0],[10,1],[12,1]]){
 $('#gmSSAParam1').value=r;$('#gmSSAParam1').oninput()
 assert($('#gmHits').textContent.includes('triangles '+n))
}
assert($('#gmInterval').textContent.includes('Spacelike'))
`)
run('robotics',`
const update=(id,j,x)=>{const f=$('#hr'+id+'Param'+j);f.value=x;f.oninput()}
const readout=(id,v)=>assert($('#hr'+id).textContent.includes(v),id+' · '+$('#hr'+id).textContent)
const pick=(id,i)=>$$('#hr'+id+' button')[i].onclick()
readout('Count','29 driven')
readout('Point','forward 40.0')
readout('Angles','90.0°')
pick('Branch',1);readout('Angles','−90.0°')
update('Arm',0,43);update('Arm',1,0);readout('Angles','Singular')
update('Arm',0,44);readout('Angles','Outside')
readout('Speed','0.230 m/s')
readout('Torques','3.733')
update('Gear',0,100);readout('Motor','over 160')
update('Heat',1,0);readout('Degrees','0.40 W')
readout('Pull','6.28 mm')
update('Grip',1,.2);readout('Hold','No feasible')
for(let i=0;i<4;i++)update('Pads',i,0)
readout('Center','undefined')
readout('Range','600.0 mm')
readout('Fused','23.00 cm')
update('Servo',0,1);readout('Damping','Critical')
update('Age',1,60);readout('Stale','Exceeds')
pick('Stance',1);readout('Base','outside')
readout('Clear','20.00 mm')
update('Wheels',2,0);update('Wheels',0,-30);readout('Drive','85.9°')
pick('Decide',2);readout('Verdict','Decision fits')
update('Mission',1,.5);pick('Decide',1);readout('Verdict','Decision fits')
update('Mission',2,30);pick('Decide',0);readout('Verdict','Decision fits')
update('Mission',3,.5);pick('Decide',2);readout('Verdict','Decision fits')
`)
run('introduction-to-data-science',`
$('#dsPermMany').onclick();assert($('#dsPermInfo').innerHTML.includes('1,000'))
$('#dsPermReset').onclick();$('#dsFitSnap').onclick();$('#dsCiDraw').onclick();$('#dsCltDraw').onclick()
assert.equal(median([3,5,6,8]),5.5);assert.equal(sd([1,2,3]),1)
assert(!Array.from(objects.values()).some(x=>/NaN|undefined/.test(x.innerHTML)))
`)
run('tests',`
assert(testData.length>=9)
const everything=tested.flatMap(questionsFor)
assert.equal(new Set(everything.map(q=>q.key)).size,everything.length)
// Every published practice link resolves to questions in its selected skill.
const practiceTargets=new Set(everything.map(q=>q.skill))
for(const p of library.filter(p=>p.kind==='lesson')){
 const html=fs.readFileSync('dist/'+p.url,'utf8')
 for(const [,target] of html.matchAll(/href="tests[.]html#practice[/]([^"]+)"/g))assert(practiceTargets.has(target),p.id+' missing practice '+target)
 if(tested.includes(p.id))assert(html.includes('tests.html#practice/'+p.id+'/'),p.id)
}

for(const q0 of everything){
 const q=deal(q0),k=kinds[q.kind],first=k.start(q),best=k.best(q)
 assert(lookup(q.id).parts.some(x=>x[0]===q.anchor),q.ask)
 assert(!(k.ready(q,first)&&k.right(q,first)),'Right before anything is done: '+q.ask)
 assert(k.ready(q,best)&&k.right(q,best),'The answer is not accepted: '+q.ask)
 if(k.group==='figure')assert(!/NaN|undefined|Infinity/.test(k.draw(q,first,false)+k.draw(q,best,true)),q.ask)
}
assert(blankRight({accept:['shadowing']},' Shadowing. ')&&blankRight({accept:['shadowing']},'shadwoing')&&!blankRight({accept:['shadowing']},'moving'))
assert(blankRight({number:0.5,within:0},'1/2')&&blankRight({number:1800,within:0},'1,800 Pa')&&blankRight({number:-3,within:0},'−3')&&!blankRight({number:5,within:.1},''))
// Formulas count as right if they have the same values.
for(const [typed,want] of [['cos(x^2)*2x','2x cos(x²)'],['(x+1)^2','x^2+2x+1'],['sin 2x','2 sin x cos x'],['x/2','0.5x'],['e^(-x)','1/e^x'],['1-tanh²(z)','1-tanh(z)^2'],['sqrt(x)','x^(1/2)'],['σ(1-σ)','σ-σ^2']])assert(sameFormula(typed,want),typed)
for(const [typed,want] of [['2x sin(x^2)','2x cos(x²)'],['x+y','x'],['x^','x'],['','x'],['2x)','2x'],['alert(1)','x']])assert(!sameFormula(typed,want),typed)
// A choice between plain numbers is asked without the choices.
const bare=everything.filter(q=>q.typed);assert(bare.length>300)
for(const q0 of bare){
 const q=deal(q0),k=kinds[q.kind];assert.equal(q.kind,'number');assert(k.right(q,k.best(q)),q.ask)
 for(const wrong of q.all.slice(1))assert(!k.right(q,[wrong]),q.ask+' accepts '+wrong)
}
for(const q of everything){assert(skills[q.skill],q.ask);assert(!q.slipAt||q.all.includes(q.slipAt))}
for(const g of testData){
 const pool=new Set(),all=g.parts.flatMap(questionsFor)
 for(let t=0;t<10;t++){
  const rows=sample(g.parts,6);assert.equal(new Set(rows.map(x=>x.key)).size,6)
  for(const k of g.parts)assert(Math.abs(rows.filter(x=>x.id===k).length-6/g.parts.length)<1)
  rows.forEach(x=>pool.add(x.key))
 }
 assert(pool.size>6)
 assert.equal(sample(g.parts,1e4).length,all.length)
 // An examination has no question twice and covers as many skills as it can.
 const n=fullSize(g.parts),rows=paper(g.parts,n),wide=skillsOf(g.parts).length
 assert.equal(new Set(rows.map(x=>x.key)).size,n);assert.equal(new Set(rows.map(x=>x.skill)).size,Math.min(n,wide),g.name)
 const exact=x=>({mode:'examination',ids:g.parts,size:6,time:'open',title:g.name,...x})
 for(const expected of [0,3,6]){
  start(exact())
  run.questions.forEach((q,i)=>{if(i<expected){run.answers[i]=kinds[q.kind].best(q);run.touched[i]=true;run.marked[i]=true}})
  const blanks=run.questions.slice(expected).filter(q=>memory[q.key]===undefined)
  press('submit')
  assert(run.done);assert($('#scoreBox').innerHTML.includes(expected+' of 6 correct'))
  assert.equal($('#rows').innerHTML.split('class="resultRow"').length,7)
  assert(blanks.every(q=>memory[q.key]===undefined),'A blank is not a mistake')
  assert($('#skillBox').innerHTML.includes('Suggested next step'))
 }
 // The diagnostic ends after one or two questions for each skill, whatever the reader does.
 for(const way of ['right','unknown']){
  start(exact({mode:'diagnostic'}))
  for(let i=0;i<30&&!run.done;i++){
   if(way==='right'){const [q,,k]=now();run.answers[run.step]=k.best(q);run.touched[run.step]=true;next()}else skip()
  }
  assert(run.done);assert(run.questions.length<=24);assert.equal(new Set(run.questions.map(q=>q.key)).size,run.questions.length)
  if(way==='unknown')assert.equal(run.questions.length,Math.min(12,wide))
 }
 // A diagnostic of a chosen length has exactly that many questions, if the pages hold as many.
 for(const limit of [8,30])for(const way of ['right','unknown']){
  const want=Math.min(limit,probed(g.parts));start(exact({mode:'diagnostic',limit:want}))
  for(let i=0;i<want+5&&!run.done;i++){
   if(way==='right'){const [q,,k]=now();run.answers[run.step]=k.best(q);run.touched[run.step]=true;next()}else skip()
  }
  assert(run.done);assert.equal(run.questions.length,want,g.name);assert.equal(new Set(run.questions.map(q=>q.key)).size,want)
 }
}
// Every mode takes a number of the reader's own, from eight up. The page says so when it is too small or too large.
{
 const g=groupOf('zeta')
 for(const mode of Object.keys(modes)){
  setup.mode=mode;setup[lengths[mode]]='own';seriesCover(g,'zeta')
  for(const [text,size] of [['8',8],['23',23],['7',0],['-9',0],['8.5',0],['',0]]){setup.own=text;const s=spec();assert.equal(s.size,mode==='review'?Math.min(size,dueIn(s.ids).length):size,mode+' '+text);coverCount();if(!size){assert($('#startTest').disabled);assert($('#poolNote').textContent.includes('8 or more'))}}
  setup.own='100000';assert.equal(spec().size,mode==='review'?dueIn(['zeta']).length:mode==='diagnostic'?probed(['zeta']):questionsFor('zeta').length)
 }
 // The notice about the proof of the Riemann hypothesis stands before the tests that can ask about its steps, and only there.
 Object.assign(setup,{mode:'examination',paper:'full'});seriesCover(g,'zeta');assert($('#testNotice').innerHTML.includes('Riemann hypothesis'));assert(!$('#testNotice').hidden)
 seriesCover(groupOf('sets'),'sets');assert($('#testNotice').hidden)
 for(const [id,n] of Object.entries(notices))for(const part of n.parts)assert(lookup(id).parts.some(p=>p[0]===part),part)
 Object.assign(setup,{mode:'practice',size:'8',back:'10',probe:'auto',own:'30'});run=cover=null
}
// Practice gives a second try, and an answer with help returns in Review.
{
 const q=everything.find(q=>q.kind==='choice'&&!q.typed&&memory[q.key]===undefined)
 begin([deal(q)],{mode:'practice',ids:[q.id],size:1,title:'One'})
 run.answers[0]=q.all[1];run.touched[0]=true;next()
 assert(!run.checked[0]&&run.tries[0]===1&&run.answers[0]===null&&run.questions[0].cut.includes(q.all[1]))
 run.answers[0]=q.answer;run.stale[0]=false;next();assert(run.checked[0]);assert.equal(memory[q.key],0);assert(due(q))
 // The open test comes back after a refresh.
 const before=run.questions[0].options;run.done=false;keep()
 const saved=pref('testRun');run=null;assert(restore());assert.deepEqual(run.questions[0].options,before);assert(saved)
 press('submit')
}
// Every answer and every start can be written down and read again.
for(const q0 of everything){const q=deal(q0),k=kinds[q.kind];for(const a of [k.start(q),k.best(q)])assert.deepEqual(JSON.parse(JSON.stringify(a)),a,q.ask)}
// A mistake corrected on the same day returns the next day, and later right answers rest for longer.
{
 const q=everything[0],day=today()
 log[q.key]=[0,day];remember(q,true,[0,day]);assert.deepEqual(log[q.key],[0,day]);assert.equal(due(q),0)
 log[q.key]=[0,day-1];assert(due(q));remember(q,true,[0,day-1]);assert.deepEqual(log[q.key],[1,day])
 log[q.key]=[3,day-13];assert.equal(due(q),0);log[q.key]=[3,day-14];assert(due(q));remember(q,false,[3,day-14]);assert.deepEqual(log[q.key],[0,day])
}
drawRecord();assert(exam.innerHTML.includes('Results by skill'))
assert(missed().length>0);assert(missed().every(q=>memory[q.key]===0))
`)

run('the-architecture-of-matter',`
assert($('#atomRead').innerHTML.includes('2 unpaired'))
for(let z=1;z<=20;z++)for(let e=0;e<=20;e++){
 atom(z,z,e)
 assert.equal(($('#atomPlot').innerHTML.match(/[↑↓]/g)||[]).length,e)
}
for(let i=0;i<mols.length;i++){
 $$('#molPick button')[i].onclick()
 for(yaw=-180;yaw<=180;yaw+=45)for(tilt=-90;tilt<=90;tilt+=30){
  molecule()
  assert(!/NaN|undefined|Infinity/.test($('#molView').innerHTML))
 }
}
for(const [i,solution] of [[4,3,2],[2,1,2],[1,3,2],[1,5,3,4],[3,2,1,6],[2,3,2,3]].entries()){
 $$('#balPick button')[i].onclick()
 $('#coef0').value='';$('#coef0').oninput()
 assert($('#balRead').textContent.includes('whole numbers'))
 $('#balSolve').onclick()
 assert.deepEqual(solution.map((_,j)=>+$('#coef'+j).value),solution)
 assert($('#balRead').textContent.includes('lowest terms'))
 solution.forEach((v,j)=>$('#coef'+j).value=v*2)
 $('#coef0').oninput()
 assert($('#balRead').textContent.includes('simplify'))
}
for(const [input,expected] of [
 ['Ca(OH)2 + HCl -> CaCl2 + H2O',[1,2,1,2]],
 ['C6H12O6 + O2 = CO2 + H2O',[1,6,6,6]],
 ['Al₂(SO₄)₃ + Ca(OH)₂ → Al(OH)₃ + CaSO₄',[1,3,2,3]],
 ['C20H42 + O2 -> CO2 + H2O',[2,61,40,42]]
]){
 const [,sp,left,rows]=customReaction(input)
 assert.deepEqual(smallest(Object.values(rows),left,sp.length),expected)
}
for(const input of ['H2->H2O','H2+O2->H2O+H2O2','bad','(H2->O2','Xx -> H2','Fe+O2->Fe+FeO+Fe2O3','2H2 -> H2']){
 assert.throws(()=>loadReaction(customReaction(input)))
}
for(mode=0;mode<2;mode++)for(const K of [.25,1,8])for(const b of [0,1])for(const add of [0,1])for(const t of [0,4.9,5,10]){
 values=[K,b,3,add,t];equilibrium()
 assert(!/NaN|Infinity/.test($('#eqPlot').innerHTML))
}
values=[4,0,1,0,3];equilibrium()
assert($('#eqRead').innerHTML.includes('B 0.760 M'))
`)
run('the-machinery-of-the-mind',`
assert($('#fireRead').innerHTML.includes('6 spikes'))
assert($('#fireRead').innerHTML.includes('27.73 ms'))
for(const current of [0,.15,.16,.45])for(const width of [5,200]){
 firing(current,20,-55,2,width)
 assert(!/NaN|Infinity/.test($('#firePlot').innerHTML))
 if(current<=.15||width===5)assert($('#fireRead').innerHTML.includes('0 spikes'))
}
$$('#illusionPick button')[1].onclick();$('#isolate').checked=true;$('#isolate').onchange()
assert($('#illusionRead').textContent.includes('Difference 0'))
$('#rtStart').onclick();respond(0)
assert.equal(results[0].early,1)
phase='go';expected=1;respond(0)
assert.equal(results[0].errors,1)
phase='go';expected=0;onset=performance.now()-250;respond(0)
assert.equal(results[0].times.length,1)
sequence='021346';answer.disabled=false;answer.value='abc';score();assert.equal(records.size,0)
answer.value='021364';score();assert($('#memRead').textContent.includes('4 of 6'))
score();assert.equal(records.values().next().value.n,1)
resetMemory();assert.equal(records.size,0)
step(0);assert.equal(q[1],.5);assert(Math.abs(q[0]-.5)>.09)
restart();$('#agentMany').onclick();const savedQ=q.slice()
restart();$('#agentMany').onclick();assert.deepEqual(q,savedQ)
$('#rlSwap').onclick();assert.deepEqual(p,[.2,.8]);assert.deepEqual(q,savedQ)
for(let i=0;i<20;i++)$('#agentMany').onclick()
assert.equal(count,2100);assert.equal(history.length,201)
assert(!/NaN|Infinity/.test($('#rlPlot').innerHTML))
`)

run('capitalism',`
const adjust=(name,n)=>{$(name).value=n;$(name).oninput()}
const choose=(id,n)=>$$(id+' button')[n].onclick()
assert($('#ovenTerms').innerHTML.includes('$8,400'))
choose('#ovenOffers',1);assert($('#ovenTerms').innerHTML.includes('80'))
choose('#ovenOffers',2);assert($('#ovenTerms').innerHTML.includes('one vote out of five'))
assert($('#marketRead').innerHTML.includes('5.00 → 5.00'))
adjust('#sliceTax',2)
for(const phrase of ['5.00 → 4.00','Buyer pays 8.00','Seller keeps 6.00','Town tax revenue 8.00','Lost gains from trade 1.00'])assert($('#marketRead').innerHTML.includes(phrase),phrase)
adjust('#slopeBread',3)
assert($('#marketRead').innerHTML.includes('up 1.50'))
$('#marketReset').onclick()
assert.equal(+$('#sliceTax').value,0)
adjust('#smokeVarsParam0',2);adjust('#smokeVarsParam1',2)
assert($('#smokeRead').innerHTML.includes('Net gains 16.000'))
assert($('#lorenzRead').textContent.includes('Gini 0.400'))
adjust('#lorenzVarsParam0',20);adjust('#lorenzVarsParam1',50)
assert($('#lorenzRead').textContent.includes('Mean 6.00'))
assert($('#pathRead').innerHTML.includes('122.14'))
assert($('#pathRead').innerHTML.includes('81.87'))
choose('#pathMode',1)
assert($('#pathRead').innerHTML.includes('0.69 years'))
$('#pathReset').onclick()
assert($('#pathRead').innerHTML.includes('81.87'))
assert(results('collateral').includes('capitalism.html'))
`)

run('axioms-and-proofs',`
const adjust=(name,n)=>{$(name).value=n;$(name).oninput()}
for(const [b,p,answer] of [[84,40,'4 left over'],[84,42,'2 extra places'],[80,40,'accepted'],[0,0,'accepted'],[79,39,'rejected']]){
 adjust('#apBeltParam0',b);adjust('#apBeltParam1',p)
 assert($('#apBeltResult').textContent.includes(answer))
}
for(let n=0;n<=16;n++){
 adjust('#bagSizeParam0',n)
 assert.equal(($('#bagView').innerHTML.match(/r="10"/g)||[]).length,2*n)
 assert.equal($('#bagRead').textContent.includes('breaks the reverse claim'),n%4===2)
}
for(let j=0;j<3;j++){
 $$('#schemaBank button')[j].onclick()
 for(let k=0;k<2;k++){
  let failures=0
  for(let i=0;i<8;i++){
   const row=[4,2,1].map(b=>!!(i&b))
   row.forEach((val,n)=>$('#truth'+'ABC'[n]).checked=val)
   $('#truthInputs').onchange()
   failures+=+!formula(...row)
   assert($('#schemaResult').textContent.includes(formula(...row)?' is true.':' is false.'))
  }
  assert.equal(failures>0,!!k)
  $('#schemaBreak').onclick()
 }
}
assert.throws(()=>parse('P ->'))
assert.throws(()=>infer('Q',parse('P -> Q')))
for(let i=0;i<5;i++){
 $('#proofHint').onclick()
 assert($('#proofStatus').textContent.includes('Step '+(i+1)))
 $('#proofAdd').onclick()
}
assert.equal(lines[4][0],parse('P -> P'))
assert($('#proofStatus').textContent.includes('Proved'))
for(const i of [0,1,2,3])$$('#lpMoves button')[i].onclick()
assert($('#lpState').textContent.includes('Complete'))
$$('#lpChoice button')[2].onclick()
assert($('#lpGoal').textContent.includes('associativity'))
$('#proofUndo').onclick();assert.equal(lines.length,4)
$('#proofReset').onclick();assert.equal(lines.length,0)
for(const i of [1,3,0,2])$$('#oneRules button')[i].onclick()
assert.equal($('#oneTerm').textContent,'2')
$('#oneRestart').onclick()
assert.equal($('#oneTerm').textContent,'1 + 1')
for(let i=0;i<9;i++){
 $$('#arithBank button')[i].onclick()
 for(const j of [0,9]){adjust('#arithVarsParam0',j);adjust('#arithVarsParam1',j);assert(!/undefined|NaN/.test($('#arithResult').textContent))}
}
assert(results('contrapositive').includes('axioms-and-proofs.html'))
`)

run('contributing',`
assert($('#authorPreview').textContent.includes('.html'))
assert($('#shadowRead').textContent.includes('2 m'))
$('#getStarter').onclick()
assert(saved instanceof Blob)
`)


run('linguistics-i',`
sequence=[0,2,3];assert.equal(trace(),3)
sequence.push(4);assert.equal(trace(),4)
$('#morphBack').onclick();assert.equal(trace(),3)
`)
run('linguistics-ii',`
tree(true);assert($('#parseMeaning').textContent.startsWith('VP'))
tree(false);assert($('#parseMeaning').textContent.startsWith('NP'))
assert($('#syntaxTree').innerHTML.includes('notes'))
`)
run('linguistics-iii',`
req=0;alpha=0;grams();assert($('#bigramResult').textContent.includes('0.375'))
req=2;grams();assert($('#bigramResult').textContent.includes('infinite'))
alpha=1;grams();assert(!$('#bigramResult').textContent.includes('infinite'))
`)
run('analyzing-fractals',`
assert.equal(rewrite('F',{F:'F+F--F+F'},3).replace(/[^F]/g,'').length,64)
assert(Math.abs(growthSlope(cluster,2000)-1.71)<.15)
assert(!percolate(.4,5).groups.some(g=>g.through)&&percolate(.75,5).groups.some(g=>g.through))
// Neighbors part on the unit circle and stay together elsewhere.
assert(Math.max(...gaps(1,40,0,0))>1&&Math.max(...gaps(.9,40,0,0))<.1&&Math.max(...gaps(1.1,40,0,0))<.1)
assert.equal(cycleLength(-1,0),2);assert.equal(cycleLength(-.1226,.7449),3);assert.equal(cycleLength(.26,0),0);assert.equal(cycleLength(0,1),2.5)
for(const [,poly,roots] of equations)for(const [x,y] of roots){const [u,v]=newtonStep(x,y,poly,1);assert(Math.hypot(u-x,v-y)<1e-9)}
assert.equal(newtonEnd(0,0,equations[3][1],equations[3][2],1,200)[0],-1);assert.equal(newtonEnd(2,0,equations[1][1],equations[1][2],1,60)[0],0)
assert.equal(logisticCycle(3.2).length,2);assert.equal(logisticCycle(3.5).length,4);assert.equal(logisticCycle(3.83).length,3);assert.equal(logisticCycle(3.9),null)
assert.deepEqual(boxCounts(raster(2),0).map(r=>r[1]),[32768,4096,512,64,8])
for(let k=0;k<4;k++){assert.equal(fiveOfNine(k).length,625);assert(Math.abs(lacunarity(fiveOfNine(k),81,1)-6561/625)<1e-9)}
assert(lacunarity(fiveOfNine(1),81,3)<lacunarity(fiveOfNine(2),81,3))
assert(Math.abs(generalDimension(0,.75)-Math.log(2)/Math.log(3))<1e-9&&Math.abs(generalDimension(1,.75)-.5119)<1e-3)
for(const a of [.5,1,1.5])assert(Math.abs(fluctuationSlope(remember(a,2))-a)<.2)
assert.equal(linesRead(0,2,2).size,4);assert.equal(linesRead(1,0,0).size,2);assert.equal(linesRead(1,1,1).size,6)

assert.equal(countCells(2,3,false),576);assert.equal(countCells(2,3,true),64)
assert.equal(countCells(2,2,true),64)
assert(escapeTime(0,0,.26,0,10)<0);assert(escapeTime(0,0,.26,0,50)>10);assert(escapeTime(0,0,.25,0,140)<0)

kept=new Set([0,2,6,8]);level=2;paint()
assert($('#patternData').textContent.includes('16 squares'))
`)
run('p-vs-np',`
assert.equal(everySet(prices,150).length,1);assert.deepEqual(everySet(prices,150)[0],[18,32,41,59]);assert.equal(everySet(prices,149).length>0,true)
$('#pnSumAll').onclick();assert($('#pnSumRead').textContent.includes('Exactly one'))
assert.equal(goodPlans().length,12);assert.equal(busy.length,13)
for(const edges of [calm,[...calm,[4,6]]]){twoEdges=edges;resetTwo();for(let i=0;i<20;i++)stepTwo();assert.equal(!!twoClash,edges.length===11);if(!twoClash)assert(edges.every(([a,b])=>twoSlot[a]!==twoSlot[b]))}
assert.deepEqual(tapeWords.map(w=>finish(newTape(w)).state),['accept','accept','accept','reject'])
for(let n=1;n<9;n++)for(let m=0;m<2**n;m++){const w=Array.from({length:n},(_,i)=>m>>i&1?'A':'B').join('');assert.equal(finish(newTape(w)).state==='accept',w===[...w].reverse().join(''))}
const stepsOf=tapeWords.slice(0,3).map(w=>finish(newTape(w)).steps);assert(stepsOf[2]/stepsOf[1]>3.2&&stepsOf[2]/stepsOf[1]<4)
let clique=0,apart=0
for(let m=0;m<256;m++){const g=people.map((_,i)=>i).filter(i=>m>>i&1),p=g.flatMap((a,i)=>g.slice(i+1).map(b=>joined(a,b)));if(p.every(Boolean))clique=Math.max(clique,g.length);if(!p.some(Boolean))apart=Math.max(apart,g.length)}
assert.equal(clique,4);assert(apart>=3)
assert.deepEqual(lists.map(l=>solutions(l[1]).length>0),[true,true,false]);assert.equal(solutions(lists[1][1]).length,1)
// The corners picked for a satisfying setting never join, and only satisfying settings give three.
for(const v of settings(3)){const picks=gadget.map(c=>c.find(l=>holds(l,v)));if(!picks.includes(undefined))assert(picks.every(a=>picks.every(b=>a!==-b)))}
assert.equal(tableSize(20,2).vars/tableSize(10,2).vars,16)
let reach=[0];for(const p of prices)reach=addItem(reach,p);assert(reach.includes(150)&&reach.length<=151)
for(let s=1;s<30;s++){const p=newStops(s),a=tourLength(p,nearest(p)),b=tourLength(p,improve(p,nearest(p))),t=shortest(p),d=tourLength(p,t);assert.equal(new Set(t).size,10);assert(d<=b+1e-9&&b<=a+1e-9)}
{const p=newStops(3).slice(0,7),all=(t,rest)=>rest.length?Math.min(...rest.map(v=>all([...t,v],rest.filter(u=>u!==v)))):tourLength(p,t);assert(Math.abs(all([0],[1,2,3,4,5,6])-tourLength(p,shortest(p)))<1e-9)}
assert(refuted(3)>1.04&&refuted(3)<1.06&&refuted(6)<.98);assert.equal(lastLead(1,6,2),24)
`)
run('tiling-the-planes',`
// Count frame heights directly. Include unreduced inputs and periods beyond the diagram.
for(let p=1;p<=8;p++)for(let q=1;q<=6;q++)for(let t=1;t<=8;t++){
 ;[p,q,t].forEach((x,i)=>{const el=$('#tlStackParam'+i);el.value=x;el.oninput()})
 let h=1;while((h*q)%(p*t))h++
 assert($('#tlStackRead').textContent.includes('first common period is '+h+' ('+h*q/p+' insert'))
 assert.equal(($('#tlStackDraw').innerHTML.match(/stroke-dasharray/g)||[]).length,Math.floor(8/h))
}
// In the rod S³ × E a fractional turn gives a symmetry after enough layers, an irrational one never does.
for(const [i,k,same] of [[0,4,false],[0,5,true],[1,8,true],[2,144,true],[2,143,false],[3,144,false],[4,150,false]]){
 $$('#tlRodPick button')[i].onclick();$('#tlRodSetParam0').value=k;$('#tlRodSetParam0').oninput();assert.equal($('#tlRodRead').textContent.includes('agrees again'),same)
}
assert($('#utSum').textContent.includes('Euclidean'))
for(const [t,v] of [[0,'Point'],[.75,'Triangle'],[1.5,'1.2990'],[2.5,'Triangle'],[3,'Point']]){
 $('#utSliceParam0').value=t;$('#utSliceParam0').oninput();assert($('#utArea').textContent.includes(v))
}
assert.equal(tilings.length,11)
for(let i=0;i<11;i++){
 const {corners}=buildTiling(i,40,620,380),near=corners.filter(p=>Math.hypot(...p)<3),name=tilings[i][0].match(/[0-9]+([.][0-9]+)+/)[0].split('.').map(n=>Math.round(angleOf(+n))).sort((a,b)=>a-b).join();assert(near.length>5)
 // The angles between neighboring sides at every vertex near the middle are those of the vertex type.
 for(const p of near){const way=corners.filter(q=>Math.abs(Math.hypot(q[0]-p[0],q[1]-p[1])-1)<.01).map(q=>Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI).sort((a,b)=>a-b),gap=way.map((w,k)=>Math.round(((way[(k+1)%way.length]-w)+360)%360)).sort((a,b)=>a-b).join();assert.equal(gap,name)}
}
assert.deepEqual([[3,3],[3,4],[3,5],[4,3],[5,3]].map(([p,q])=>growRegular(p,q).tiles.length),[4,8,20,6,12])
assert(growRegular(7,3).K<0&&growRegular(6,3).K===0)
assert.equal(groups.length,17);assert.equal(new Set(groups.map(g=>g[1])).size,17)
// Each list of motions is closed under composition, apart from whole translations.
for(const g of groups){
 const list=g[3].split(';').map(motion),name=(p,q)=>p.map(n=>Math.round(n*12)).join()+'/'+q.map(n=>Math.round(n*12)).join(),mod=n=>((n%1)+1.0001)%1
 const id=([f,h])=>[f[0],f[1],Math.round(mod(f[2])*12)%12,h[0],h[1],Math.round(mod(h[2])*12)%12].join(),all=new Set(list.map(id))
 assert.equal(all.size,list.length)
 for(const [f,h] of list)for(const [a,b] of list){const mix=k=>[k[0]*a[0]+k[1]*b[0],k[0]*a[1]+k[1]*b[1],k[0]*a[2]+k[1]*b[2]+k[2]];assert(all.has(id([mix(f),mix(h)])),g[0])}
}
{const next=chance(4),sites=Array.from({length:40},()=>[620*next(),380*next()]),clip=[[0,0],[620,380]],area=P=>Math.abs(P.reduce((s,[a],i)=>{const b=P[(i+1)%P.length][0];return s+a[0]*b[1]-a[1]*b[0]},0)/2)
 assert(Math.abs(sites.reduce((s,_,i)=>s+area(cell(sites,i)),0)-2400*2200)<1)}
`)
run('logical-frameworks',`
assert($('#lfCount').textContent.includes('9 eligible maps, 7 with a common recipient, 2 countermodels'))
$$('#lfSize button')[2].onclick()
assert($('#lfCount').textContent.includes('343 eligible maps, 169 with a common recipient, 174 countermodels'))
$$('#lfRule button')[2].onclick()
assert($('#lfCount').textContent.includes('27 countermodels'))
assert($('#lfResult').textContent.includes('7 transitions. H reached'))
$$('#lfZero button')[1].onclick()
assert($('#lfResult').textContent.includes('Repeated configuration'))
$('#lfStartParam0').value=0;$('#lfStartParam0').oninput()
assert($('#lfResult').textContent.includes('1 transition.'))
assert($('#orderOut').textContent)
const previousTerm=$('#lambdaState').textContent
$('#lambdaStep').onclick();assert.notEqual($('#lambdaState').textContent,previousTerm)
`)
run('copyright',`
for(const [k,y] of [[2,2026],[3,2031]]){
 $('#termType').selectedIndex=k;renderTerm()
 $('#termInput0').value=1930;term()
 assert($('#termAnswer').innerHTML.includes('January 1, '+y))
}
`)
run('processing-unit',`
for(let x=0;x<256;x++){
 const chip=setupMachine(x)
 for(let k=0;k<7;k++)execute(chip)
 assert(chip.halt);assert.equal(chip.data,(5*x+7)%256)
}
`)
run('neural-networks',`
const testTheta=initModel(5),initialLoss=batch(testTheta)
for(let j=0;j<testTheta.length;j++){
 const v=testTheta.slice(); v[j]+=1e-5; const hi=batch(v).loss
 v[j]-=2e-5; const lo=batch(v).loss
 assert(Math.abs(initialLoss.g[j]-(hi-lo)/2e-5)<1e-7)
}
`)

run('xenharmonic-architecture',`
assert.equal(nearest(3/2,31),18)
assert.deepEqual(monzo(81,80),[-4,4,-1])
assert.deepEqual(scale.degrees,[0,5,10,13,18,23,28])
assert(scale.mos)
assert(Math.abs(errC(5/4,12)-13.686)<.001)
assert($('#scala').textContent.trim().endsWith('2/1'))
for(let i=1;i<=120;i++)assert(Number.isFinite(rms(i)))
$('#den').value=0;inspect();assert($('#jiListen').disabled)
$('#num').value=5;$('#den').value=4;$('#divCount').value=31;inspect();assert(!$('#edoListen').disabled)
for(const n of [5,12,19,31,72]){
 divs=n;gen=n-1;amount=16;mosUpdate()
 assert.equal(scale.gaps.reduce((a,b)=>a+b,0),n)
}
`)
run('composing-in-12edo',`
assert.deepEqual(arr.map(x=>x.name),['C','F','G7','C'])
for(const preset of presets)for(let key=0;key<12;key++){
 const seq=preset[1].split(' '),a=realize(seq,key,true)
 assert.equal(a.length,seq.length)
 for(const c of a){
  assert(c.notes.length===4 && c.notes.every(Number.isFinite))
  const [root,l,q]=harmonic[c.symbol]
  for(const i of types[q][2])assert(c.notes.some(x=>x%12===(key+root+i)%12))
 }
}
$('#quality').value=1;$('#quality').onchange()
assert.deepEqual(lensNotes,[48,51,55])
$('#inversion').value=1;lens();assert.deepEqual(lensNotes,[51,55,60])
$('#preset').value=1;changePreset();assert.equal(arr.at(-1).name,'Am')
assert.equal(ratios()[2],275)
assert(results('arpeggio').includes('composing-in-12edo.html'))

for(const b of $$('#mrClefs button')){
 b.onclick();$('#mrMiddle').onclick();assert($('#mrPitch').textContent.endsWith('C4'))
}
$('#mrCount').value=-4;$('#mrCount').oninput();$('#mrKeysCheck').onclick()
assert.equal($('#mrKeys').textContent,'A♭ major and F minor')
$('#mrDescribe').onclick();assert($('#mrReadStack').textContent.includes('B♭ clarinet F♯4'))
$$('#mrConvention button')[1].onclick();$$('#mrBass button')[1].onclick();$('#mrDescribe').onclick()
assert($('#mrReadStack').textContent.includes('Horn in F C4 · Cello E3. Sounding chord · C/E'))
$('#mrSolve').onclick();assert($('#mrSolution').textContent.includes('B♭3'))
$('#mrDirection').selectedIndex=1;$('#mrSolve').onclick();assert($('#mrSolution').textContent.includes('D4'))
$('#mrClear').onclick();$('#mrLengthsParam2').value=3;$('#mrLengthsParam2').oninput()
assert($('#mrTotal').textContent.includes('Complete bar'))
for(const i of [0,1,2,1,3,4,0,5])$$('#mrRoutes button')[i].onclick()
assert($('#mrPath').textContent.includes('Complete.'))
assert($('#mrWindow').textContent.includes('1.00 seconds short'))
assert($('#mrReady').textContent.includes('2.00 seconds short'))
$$('#mrSeats button')[1].onclick();assert($('#mrReady').textContent.includes('independently'))
assert.deepEqual(score(0,4,1).map(v=>v[2]),[64,65,62,60])
for(let style=2;style>=0;style--)for(let i=0;i<demos.length;i++){
 $$('#songPattern button')[style].onclick();assert.equal(pattern,style)
 loadSong(i);assert.equal(held().length,len*8)
 const track=score(),m=midi()
 if(style===2)assert.equal(score(0,len,2).length,len*8)
 if(style===1)assert.equal(score(0,1,2).length,chords[song[0].c].length*4)
 assert.equal(String.fromCharCode(...m.slice(0,4)),'MThd')
 assert.equal((m[20]<<8)+m[21],m.length-22)
 let ptr=22,t=0,active=new Set(),starts=0
 while(ptr<m.length){
  let dt=0,v
  do{v=m[ptr++];dt=dt*128+(v&127)}while(v&128)
  t+=dt
  const status=m[ptr++],a=m[ptr++]
  if(status===255){const size=m[ptr++];ptr+=size;continue}
  if(status>=192)continue
  const key=(status&15)*128+a
  if(status>=144){assert(!active.has(key));active.add(key);starts++}else assert(active.delete(key))
  ptr++
 }
 assert.equal(starts,track.length);assert.equal(active.size,0);assert.equal(t,960*len)
 for(const [t,d,n,c] of track)assert(d>0&&t+d<=len*8&&n>0&&n<128&&[0,1].includes(c))
}
assert.equal(score(0,len,1).length,0)
loadSong(0);$('#slot0').value=65;$('#slot0').onchange()
assert($('#songRead').textContent.includes('Outside'))
$('#songUndo').onclick();assert.equal(song[0].v[0],64)
$('#songCopy').onclick();assert.equal(at,1)
$('#slot0').value=-1;$('#slot0').onchange();assert.equal(score(0,4,1)[0][1],16)
assert.deepEqual(score(1,2,1)[0],[0,8,64,0])
$('#songRest').onclick();assert.equal(score(1,2,1).length,0)
$('#songLength').value=8;$('#songLength').onchange();assert.equal(len,8)
$('#songMidi').onclick();assert.equal(saved.type,'audio/midi')
$('#songText').onclick();assert(saved.type.includes('text/plain'))
for(const b of $$('#hearHome button'))b.onclick()
assert($('#eRead').textContent.includes('inside'))
assert(results('brazing').includes('joining-in-mechanical-engineering.html'))
`)
run('joining-in-mechanical-engineering',`
assert.deepEqual(pinCalc(1200,6,24,2,10,1).map(n=>+n.toFixed(2)),[42.44,100,34.29,44.44])
assert.deepEqual(clamp(8,.2,5),[9,4])
assert.deepEqual(clamp(8,.2,10),[10,0])
assert.deepEqual(clamp(8,.2,13),[13,0])
assert.equal(weld(8,60,2,12)[3],4*weld(4,60,2,12)[3])
assert($('#heatRead').textContent.includes('300 J/mm'))
for(const id of ['jointJobs','loadKind','pinPlanes','inspectCase']){
 for(const b of $$('#'+id+' button')){
 b.onclick()
 if(id==='jointJobs')$$('#jointChange button')[1].onclick()
 if(id==='inspectCase')for(const m of $$('#inspectMethod button'))m.onclick()
 }
}
for(const [id,a,b] of [['pinInputs',[0,3,14,1,6],[3000,10,26,6,22]],['clampInputs',[0,0,20,100],[12,24,100,400]],['heatInputs',[500,25,50,5],[4000,100,300,60]],['filletInputs',[2,20,1,0],[10,150,2,25]]]){
 for(const row of [a,b])row.forEach((v,i)=>{const e=$('#'+id+'Param'+i);e.value=v;e.oninput()})
}
for(const k of ['pinRead','clampRead','heatRead','filletRead','inspectRead','pinDiagram','clampGraph'])assert(!/NaN|Infinity|undefined/.test($('#'+k).innerHTML+$('#'+k).textContent))
`)


run('programming-a-computer',`
assert.equal(source.value.includes('input'),true)
$('#ccStep').onclick()
assert.equal(cpu.r[0],13)
$('#ccRun').onclick()
assert.equal(cpu.mem[32],72)
assert(cpu.halt)
$('#ccReset').onclick()
assert.equal(cpu.pc,0)
for(const [src,fn] of [
 ['let x = input; return x * 5 + 7;', x=>x*5+7],
 ['let y=input+1; return y*(input+2);', x=>(x+1)*(x+2)],
 ['return 2+3*4;', x=>14],
 ['return (2+3)*4;', x=>20],
 ['let letter = input; return letter * (letter + (input * 2));',x=>x*3*x],
 ['return 255+2;',x=>1],
 ['return input + (2 * input);',x=>3*x]
]){
 for(const mode of [true,false]){
  const {words}=compile(src,mode)
  for(let x=0;x<256;x++){
   const m=machine(words,x)
   for(let j=0;j<words.length;j++)m.step()
   assert(m.halt)
   assert.equal(m.mem[32],fn(x)%256)
  }
 }
}
for (const bad of ['', 'return ;','return 12','let x = x; return x;','return 256;','return (1;', 'return hi;', 'let input=1; return 0;', 'return 1; return 2;', 'return 2 / 0;','return 9;'.repeat(100)])assert.throws(()=>compile(bad))
source.value='';source.oninput();assert($('#ccRun').disabled)
source.value='return 9;';source.oninput();$('#ccRun').onclick();assert.equal(cpu.mem[32],9)
$('#ccQuizTest0').onclick();assert($('#ccQuizMsg0').textContent.includes('finite'))
for(const [src,fn,top] of [
 ['let n = input; let s = 0; while n { s = s + n; n = n - 1; } return s;',x=>x*(x+1)/2,255],
 ['fn f(n) { if n < 2 { return 1; } return n * f(n - 1); } return f(input);',x=>{let r=1;for(let i=2;i<=x;i++)r=r*i%256;return r},11],
 ['fn d(a, b) { return a - b; } return d(9, 3) - d(input, 1);',x=>7-x+256,255],
 ['let a[4]; let i = 0; while i < 4 { a[i] = i * input; i = i + 1; } if a[3] == 0 { return 7; } else { return a[3]; }',x=>x*3%256||7,255]
]){
 const tree=big.parse(big.scan(src)),words=big.generate(tree).words
 for(let x=0;x<=top;x++){const m=big.machine(words,x);while(!m.halt&&m.steps<100000)m.step();assert.equal(m.mem[32],fn(x)%256);assert.equal(big.interpret(tree,x),fn(x)%256)}
}
for(const bad of ['return y;','fn f(a) { return a; } return f(1, 2);','return g(1);','let a[3]; return a;','if 1 { let q = 1; } return q;','return 1'])assert.throws(()=>big.compile(bad))
$('#cyAsmTest').onclick();assert($('#cyAsmRead').textContent.includes('all 256'))
$('#cyBigRun').onclick();assert($('#cyBigRead').textContent.includes('= 15.'))
$('#cyBigCompare').onclick();assert($('#cyBigRead').textContent.includes('agree'))
for(let i=0;i<3;i++)$('#cyLiveStep').onclick()
assert($('#cyLiveRead').textContent.includes('final'))
$('#cyFuzzRun').onclick();assert($('#cyFuzzRead').innerHTML.includes('different answer'))
`)
run('iterative-design',`
assert.deepEqual(predictOrder(2,3),[5,-1])
$('#itOrderParam1').value='3';$('#itOrderParam1').oninput();assert($('#itPrediction').textContent.includes('Both match'))

assert.equal(volume(3),1008);assert.equal(volume(4),1056);assert.equal(volume(5),1000)
assert.equal(current.v,1039.5)
assert(!test(3,.5,11).ok)
assert.deepEqual(Array.from({length:29},(_,i)=>1+i/4).filter(x=>test(x,.5,12).ok),[3.5])
for(let x=1;x<=8;x+=.25)for(let e=0;e<=1;e+=.25){
 let p=test(x,e,11)
 for(let i=-20;i<=20;i++)assert(volume(x+i*e/20)>=p.v-1e-7)
}
$('#itKeep').onclick();assert.equal(log.length,1)
$('#itClear').onclick();assert.equal(log.length,0)
`)
run('the-stock-market',`
assert($('#mkFill').textContent.includes('1402.30'))
type=1;fill();assert($('#mkFill').textContent.includes('40 of 70'))
side=1;fill();assert($('#mkFill').textContent.includes('0 of 70'))
type=0;size=220;fill();assert($('#mkFill').textContent.includes('180 of 220'))
assert.deepEqual(Array.from({length:8},(_,i)=>payoff(i,5)),[-15,15,-2,13,-2,-13,-13,2])
for(let s=0;s<=40;s++) {
 assert.equal(payoff(2,s),-payoff(7,s)||0)
 assert.equal(payoff(3,s),-payoff(6,s)||0)
 assert(payoff(4,s)>=-2);assert(payoff(5,s)<=2)
}
assert($('#mkValue').textContent.includes('100.00'))
`)
run('checks-and-balances',`
assert($('#cbRead').textContent.includes('veto stands'))
rule=0;votes();assert($('#cbRead').textContent.includes('becomes law'))
b=15;votes();assert($('#cbRead').textContent.includes('stops'))
for(renew=0;renew<3;renew++)for(court=0;court<3;court++)for(obey=0;obey<2;obey++){
 emergency()
 assert.equal($('#cbOutcome').textContent.includes('go ahead'),!obey&&(!renew||!court))
}
`)
// Lesson Paths. Progress must come from the records that readers already have.
{
 const {pathData,answerKeys,library}=new Function(['catalog','paths','answers'].map(f=>fs.readFileSync('dist/assets/'+f+'.js','utf8').split(f==='paths'?'\n;(()=>{':'\u0000')[0]).join('\n')+';return {pathData,answerKeys,library}')()
 const {questionBank,exerciseBank}=new Function(fs.readFileSync('dist/assets/questions.js','utf8')+';return {questionBank,exerciseBank}')()
 const hash=text=>{let h=5381;for(const c of text)h=(h*33^c.codePointAt(0))>>>0;return h.toString(36)}
 for(const [id,rows] of Object.entries(questionBank))for(const r of rows)assert(answerKeys[id].split(' ').includes(hash(id+r[1])),r[1])
 for(const [id,rows] of Object.entries(exerciseBank))for(const r of rows)assert(answerKeys[id].split(' ').includes(hash(id+r[2])),r[2])
 const onMap=pathData.maps.flatMap(m=>m.pages)
 assert.equal(new Set(onMap).size,onMap.length)
 for(const p of library)if(['lesson','tutorial'].includes(p.kind))assert(onMap.includes(p.id),p.id)
 for(const [id,stop] of Object.entries(pathData.stops))for(const [to] of stop.next)assert(pathData.stops[to]&&to!==id,id)
 // A route begins with pages that need nothing, and no page comes before one that it needs.
 const stops=pathData.stops
 for(const [id,stop] of Object.entries(stops))for(const b of stop.before)assert(stops[b]&&b!==id,id+' needs '+b)
 const source=fs.readFileSync('src/content/pages/paths.js','utf8'),plan=new Function('pathData','const stopOf=id=>pathData.stops[id];'+source.slice(source.indexOf(' const order='),source.indexOf(' let shownMap'))+';return routeTo')(pathData)
 for(const id of onMap){
  const short=plan(id,true),full=plan(id)
  assert.equal(short.at(-1),id)
  short.forEach((k,i)=>{
   assert(full.includes(k))
   for(const b of [...stops[k].required,...stops[k].focused])assert(short.indexOf(b)>=0&&short.indexOf(b)<i,id+' needs '+b)
  })
  const way=full;assert.equal(way.at(-1),id);assert.equal(new Set(way).size,way.length)
  way.forEach((k,i)=>stops[k].before.forEach(b=>assert(way.indexOf(b)>=0&&way.indexOf(b)<i,id+': '+k+' comes before '+b)))
 }
 const far=plan('functional');assert.equal(far[0],'arithmetic');for(const k of ['algebra','calculus','vectors','sets','realanalysis'])assert(far.includes(k),k)
 assert(plan('moon').includes('calculus'))
 assert(plan('rustnet',true).includes('rust')&&plan('rustnet',true).length<plan('rustnet').length)
 assert(stops.neural.links.sim.includes('train-a-network')&&stops.neural.links.case.includes('gpt1'))
 assert(stops.neural.links.tutorial.includes('rustnet')&&stops.rustnet.links.lesson.includes('neural'))
 // Focused paths. Each keeps its pages in order, and no page comes before one that it requires.
 assert(pathData.trails.length>100)
 assert.equal(new Set(pathData.trails.map(t=>t.id)).size,pathData.trails.length)
 for(const id of ['neural-networks','dynamical-systems'])assert(pathData.trails.some(t=>t.id===id),id)
 const listed=fs.readFileSync('dist/paths.html','utf8')
 for(const t of pathData.trails){
  assert(listed.includes('id="path/'+t.id+'"')&&t.pages.length>2,t.id)
  assert.deepEqual(t.way.filter(k=>t.pages.includes(k)),t.pages,t.id)
  t.way.forEach((k,i)=>stops[k].required.forEach(b=>assert(t.way.indexOf(b)>=0&&t.way.indexOf(b)<i,t.id+': '+k+' comes before '+b)))
  for(const k of t.cases)assert(library.some(p=>p.id===k&&p.kind==='case'),k)
 }
 for(const m of pathData.maps)assert(pathData.trails.some(t=>t.home===m.id),m.name+' has no focused path')
 console.log('lesson paths passed')
}

// Exercise the stop dialogs, the map shelves and both planner controls with the built scripts.
{
 const scripts=['catalog','shared','answers','paths'].map(f=>fs.readFileSync('dist/assets/'+f+'.js','utf8')).join('\n')
 const at=scripts.lastIndexOf('\n}\n})()')
 assert(at>0)
 const setup=`
 document.getElementById=id=>element('#'+id)
 document.body.dataset.page='paths'
 location.hash=''
 `
 eval(base+setup+scripts.slice(0,at)+`
 for(const id of order){
  details(id)
  assert(!modal.innerHTML.includes('href="undefined"'),id)
  for(const [kind,ids] of Object.entries(stopOf(id).links))for(const key of ids)assert(resource(kind,key),id+' '+kind+' '+key)
 }
 for(const map of pathData.maps){
  const host=$('[data-map-links="'+map.id+'"]')
  host.hidden=true
  const buttons=formats.map(kind=>({dataset:{links:kind},getAttribute:()=>null,setAttribute:noop}))
  host.querySelectorAll=()=>buttons
  mapLinks(map.id)
  for(const b of buttons)if(host.innerHTML.includes('data-links="'+b.dataset.links+'"')){
   b.onclick()
   assert(host.querySelector('.mapShelf').innerHTML.includes('data-stop='),map.name)
  }
 }
 setGoal('rustnet')
 const long=$('#route').innerHTML
 $('#routeMode').value='focused'
 $('#routeMode').onchange()
 assert($('#route').innerHTML.length<long.length&&$('#route').innerHTML.includes(known('rust').url))
 assert(matches('backpropagation').some(r=>r.id==='neural'&&r.anchor==='backprop'))
 assert(matches('mixture of experts').some(r=>r.id==='neural'&&r.anchor==='experts'))
 assert(matches('gradient').some(r=>r.kind==='Concept'))
 assert.equal(matches('xzzqqwooo').length,0)
 assert(!journey.read())
 $('#beginRoute').onclick({})
 const firstRoute=journey.read()
 assert.equal(firstRoute.goal,'rustnet')
 assert.equal(journey.pending(firstRoute),'rust')
 pref(known('rust').key+'-place','slices')
 assert(journey.resume(firstRoute,'rust').endsWith('#slices'))
 setGoal('neural','backprop')
 assert.equal(journey.read().goal,'rustnet','preview must preserve the active route')
 setDone(known('rust'),true)
 assert.equal(journey.pending(firstRoute),'rustnet')
 setDone(known('rust'),false)
 assert.equal(journey.pending(firstRoute),'rust')
 location.hash='#plan/neural/backprop'
 assert(restoreGoal())
 assert($('#targetSkill').innerHTML.includes('neural-networks.html#backprop'))
 $('#startPick').value='neural';$('#startPick').onchange()
 assert($('#beginRoute').href.endsWith('#backprop'))
 assert($('#route').innerHTML.includes('neural-networks.html#backprop'))
 assert($('#routeSays').innerHTML.includes('1 section'))
 assert(stopOf('neural').sectionMinutes.backprop>0&&stopOf('neural').sectionMinutes.backprop<stopOf('neural').mins)
 // One focused path, from its page to the active route and back.
 for(const t of pathData.trails){
  shownTrail=t.id;drawTrail()
  assert(!$('#pathView').innerHTML.includes('undefined')&&t.pages.every(k=>$('#pathView').innerHTML.includes(known(k).url)),t.id)
 }
 shownTrail='dynamical-systems';drawTrail()
 $('#trailStart').onclick({})
 assert.equal(journey.read().name,'Dynamical Systems')
 assert.equal(journey.pending(journey.read()),'odes')
 journey.render()
 assert($('#activeRoute').innerHTML.includes('paths.html#path/dynamical-systems'))
 setDone(known('odes'),true);drawTrail()
 assert($('#trailStart').href.startsWith(known('dynamics').url))
 drawForYou();assert($('#forYouList').innerHTML.includes('#path/dynamical-systems'))
 setDone(known('odes'),false)
 $('#trailSave').onclick();assert(savedPaths().includes('dynamical-systems'))
 $('#trailSave').onclick();assert(!savedPaths().length)
 shownTrail=''
 assert(fits(trailOf('dynamical-systems'),['dynamic','systems'],'')&&!fits(trailOf('neural-networks'),['volcano'],''))
 // A path of the reader’s own comes in an order that works.
 changeMine(['neural','chaos','algebra','odes','neural'])
 assert.deepEqual(minePages(),['neural','chaos','algebra','odes'])
 const mineOrder=arrange(minePages())
 assert(mineOrder.indexOf('algebra')<mineOrder.indexOf('neural')&&mineOrder.indexOf('odes')<mineOrder.indexOf('chaos'))
 assert.equal(arrange(order.slice(0,40)).length,40)
 $('#mineStart').onclick({});assert.equal(journey.read().from,'mine')
 changeMine([]);assert($('#mineBody').innerHTML.includes('Nothing here yet'))
 setGoal('neural','backprop')
 $('#startPick').value='neural';$('#startPick').onchange()
 assert(matches('networks that listen and speak').some(r=>r.anchor==='speech-numbers'))
 for(const p of library.filter(p=>p.kind==='term'))assert(order.some(k=>stopOf(k).concepts.some(([id])=>id===p.id)),p.id)
 $('#beginRoute').onclick({})
 assert.deepEqual(journey.read().ids,['neural'])
 assert.equal(journey.pending({...journey.read(),achieved:true}),undefined)
 assert(!journey.done('neural'))
 journey.render()
 $('#leaveRoute').onclick()
 assert(!journey.read())
 assert.equal(pref(known('rust').key+'-place'),'slices')
 for(const broken of ['{','null','{"ids":["neural","neural"],"goal":"neural"}','{"ids":["gone"],"goal":"gone"}']){
  pref('learning-route-v1',broken);assert(!journey.read())
 }

 `+scripts.slice(at))
 console.log('map connections passed')
}

if(fs.existsSync('Conscipendium.html')){
 const book=fs.readFileSync('Conscipendium.html','utf8').split('<script>')[1].split('</script>')[0]
 const setup=`
 const Option=function(label,value){this.label=label;this.value=value}
 element("#abSubject").add=noop
 document.createElement=()=>({click:noop,append:noop,validity:{valid:true}})
 const $=document.querySelector
 document.head={querySelectorAll:()=>[],appendChild:noop}
 document.getElementById=id=>element('#'+id)
 window.location=location;window.scrollTo=noop;location.hash=''
 `
 eval(base+setup+book+`
 function go(path){
  location.hash='#'+path
  routePage()
 }
 assert.equal(entries.length,library.filter(p=>p.kind==='lesson').length)
 assert.equal(activeSheet,'index.html')
 go('index.html/series');assert.equal(activeSheet,'paths.html')
 go('about.html/journey');assert($('#abRings').innerHTML.includes('ellipse'))
 go('iterative-design.html/experiment');assert($('#itPrediction').textContent.includes('Predicted'))
 go('index.html/');assert($('#resumeRecent').textContent.includes('Iterative Design'))
 for(let repeat=0;repeat<2;repeat++){
  go('plate-tectonics.html/waves')
  assert($('#quakeRead').textContent.includes('Trial distance'))
  go('optics.html/phase')
  assert($('#fringeRead').textContent.includes('4.000'))
  go('how-we-know-what-we-know.html/update')
  assert($('#beliefRead').textContent.includes('30.769'))
  $('#beliefAgain').onclick()
  assert($('#beliefRead').textContent.includes('64.000'))
  go('lessons.html/all')
  go('programming-a-computer.html/execute')
  $('#ccRun').onclick();assert($('#ccRead').textContent.includes('= 72'))
  go('iterative-design.html/variation')
  assert($('#itRead').textContent.includes('1039.5'))
  go('checks-and-balances.html/votes')
  assert($('#cbRead').textContent.includes('veto stands'))
  go('the-stock-market.html/book')
  assert($('#mkFill').textContent.includes('1402.30'))
  go('the-interactive-lesson.html/feedback')
  assert($('#ixTolRead').textContent.includes('Tolerance'))
  go('lessons.html/all')
 }
 for(const [path,id] of [['perspective-in-art.html/floor','pvFloorRead'],['parametric-curves.html/cycloid','pcRollRead'],['introduction-to-animation.html/book','anBookRead'],['the-physics-of-sound.html/string','snModeRead'],['how-evolution-works.html/drift','evDriftRead'],['cryptography.html/rsa','crRsaRead'],['artificial-light.html/filament','ltFilRead'],['let-there-be-light.html/filament','ltFilRead'],['communication.html/tune','cmTuneRead'],['nuclear-fission-and-fusion.html/binding','nkBindRead'],['databases-and-the-cloud.html/index','dbIndexRead'],['damage-assessment.html/shake','dmShakeRead'],['the-attention-model.html/machine','atHeadRead'],['data-storage.html/nvme','stFtlRead'],['the-immune-system.html/army','imRaceRead'],['how-the-internet-works.html/route','nwMapRead'],['pseudo-random-number-generation.html/jumping','rnWheelRead'],['the-design-document.html/views','ddViewRead']]){
  go(path);assert($('#'+id).textContent.length>20,path);go('lessons.html/all')
 }
 go('chord-progressions.html/function')
 assert($('#sequence').innerHTML.includes('G7'))
 go('composing-in-12edo.html/workbench')
 document.querySelectorAll('#songExamples button')[2].onclick()
 assert($('#songRead').textContent.includes('Bar 1'))
 assert($('#songList').innerHTML.includes('<td>8</td>'))
 go('xenharmonic-architecture.html/mos')
 assert($('#mosOut').innerHTML.includes('MOS'))
 go('joining-in-mechanical-engineering.html/pins')
 assert($('#pinRead').innerHTML.includes('42.44'))
 go('composing-in-12edo.html/time')
 assert(!$('#songList').innerHTML.includes('<td>8</td>'))
 go('capitalism.html/shares')
 assert($('#ovenTerms').innerHTML.includes('$8,400'))
 go('axioms-and-proofs.html/builder')
 assert($('#bagRead').textContent.includes('Both arrangements'))
 go('contributing.html/first-use')
 assert($('#authorPreview').textContent.includes('.html'))
 go('the-architecture-of-matter.html/identity')
 assert($('#atomRead').innerHTML.includes('Oxygen'))
 go('the-machinery-of-the-mind.html/models')
 assert($('#fireRead').innerHTML.includes('6 spikes'))
 $('#rtStart').onclick();$('#memStart').onclick()
 go('tests.html/matter')
 assert($('#exam').innerHTML.includes('Chemistry I'))
 go('lessons.html/biology')
 assert.equal(entries.filter(e=>!e.hidden).length,library.filter(p=>p.kind==='lesson'&&p.cats.includes('biology')).length)
 go('tests.html/mind')
 assert($('#exam').innerHTML.includes('Cognitive Science I'))
 go('the-machinery-of-the-mind.html/reward')
 assert($('#rlRead').innerHTML.includes('0 visits'))
 `)
 console.log('Portable navigation passed')
}
// Verify the Earth science, social science, optics and epistemology activities.
const activityTools=`
function adjust(key,x){const r=$('#'+key);r.value=String(x);r.oninput()}
function press(key,i){$$('#'+key+' button')[i].onclick()}
function reports(key,text){const el=$('#'+key);assert((el.textContent+' '+el.innerHTML).includes(text),key+' expected '+text+' but got '+el.textContent)}
function endpoints(){
 let totalRanges=0
 for(const [id,el] of objects){
  if(!el.oninput||id==='#sizeControl')continue
  const match=el.markup?.match(/type="range" min="([^"]+)" max="([^"]+)"/)
  if(!match)continue
  totalRanges++
  const initial=el.value
  for(const v of [match[1],match[2],initial]){
   adjust(id.slice(1),v)
   for(const [k,box] of objects)assert(!/NaN|Infinity/.test(box.textContent+' '+box.innerHTML),k)
  }
 }
 assert(totalRanges>0)
}
`
run('plate-tectonics',activityTools+`
reports('ridgeRead','200 km of separation')
reports('momentRead','6.45')
reports('lockRead','2.400 m')
adjust('lockVarsParam1',0);reports('lockRead','No deficit')
adjust('slabVarsParam0',50);reports('slabRead','All three match');reports('slabRead','200.0 km')
adjust('quakeVarsParam0',40);adjust('quakeVarsParam1',30);reports('quakeRead','All three')
adjust('quakeVarsParam1',-30);reports('quakeRead','C 54.4')
endpoints()
`)
run('optics',activityTools+`
reports('glassRead','19.47');reports('lensRead','75.00');reports('fringeRead','4.000')
reports('photoRead','20.89');reports('resolveRead','6.71')
press('glassWay',1);adjust('glassVarsParam0',45);reports('glassRead','Total internal')
adjust('lensVarsParam1',50);reports('lensRead','Parallel')
adjust('lensVarsParam1',30);reports('lensRead','Virtual');reports('lensRead','2.50')
press('polMode',1);reports('polRead','12.50%')
adjust('photoVarsParam0',50000);reports('photoRead','Clipping')
for(const i of [0,2,3])adjust('photoVarsParam'+i,0)
reports('photoRead','undefined');endpoints()
`)
run('how-we-know-what-we-know',activityTools+`
reports('kxDifference','Difference of 0 percentage points')
adjust('kxMissingParam0',100);adjust('kxMissingParam1',0);reports('kxDifference','Difference of 60 percentage points')
adjust('kxMissingParam0',0);adjust('kxMissingParam1',100);reports('kxDifference','Difference of -40 percentage points')
reports('beliefRead','30.769%')
$('#beliefAgain').onclick();reports('beliefRead','64.000%')
adjust('beliefVarsParam1',0);adjust('beliefVarsParam2',0);reports('beliefRead','undefined')
press('beliefEvent',1);reports('beliefRead','10.000%')
reports('causeRead','common cause');press('causePresets',1);reports('causeRead','mediates')
press('causeEdges',1);reports('causeRead','Rejected');press('causePresets',2);reports('causeRead','collider')
press('causePresets',3);reports('causeRead','none');press('causeEdges',0);reports('causeRead','direct lamp effect')
assert(!cyclic(new Set([0,2,4])));assert(cyclic(new Set([0,5,2])))
const before=$('#trialRead').textContent
$('#trialBatch').onclick();assert.equal(nums.length,101)
$('#trialReset').onclick();assert.equal(before,$('#trialRead').textContent)
for(const mode of [0,1]){
 press('trialDesign',mode);trials(3000,true)
 assert(Math.abs(sum/nums.length-24*mode)<1)
}
for(let i=0;i<4;i++){
 press('rivalOptions',cases[item][2]);reports('rivalRead','separates')
 $('#rivalNext').onclick()
}
assert.equal(item,0);endpoints()
`)
run('atmospheric-physics',activityTools+`
reports('columnRead','5.48');reports('lapseRead','1.90')
adjust('humidVarsParam0',10);reports('humidRead','100.0%')
$('#waterExamTest0').onclick();reports('waterExamMsg0','finite')
adjust('waterExamAns0',35.17);$('#waterExamAns0').onkeydown({key:'Enter'});reports('waterExamMsg0','Correct')

reports('wxSeaRead','1006.1 hPa');reports('wxGlassRead','14.3 °C');adjust('wxGlassVarsParam1',0);reports('wxGlassRead','Its ground is at −18.6 °C')
adjust('wxSunVarsParam0',90);reports('wxSunRead','541 W/m²');adjust('wxSunVarsParam1',355);reports('wxSunRead','does not rise')
reports('wxLayerRead','−56.5 °C');reports('wxParcelRead','38.1 °C');adjust('wxWetVarsParam0',1);adjust('wxWetVarsParam1',30);reports('wxWetRead','snow machine')
assert.equal(wetBulb(20,20).toFixed(2),'20.00');assert(Math.abs(sat(20)-23.4)<.1);assert(Math.abs(dropSpeed(2)-6.55)<.05);assert(Math.abs(1000*cloudRate(17,900)-4.35)<.1)
for(let i=0;i<4;i++){press('wxSoundPick',i);endpoints()}
press('wxSoundPick',0);reports('wxSoundRead','The lid is strong');adjust('wxSoundVarsParam0',33);reports('wxSoundRead','Almost nothing holds it back')
adjust('wxRidgeVarsParam2',0);reports('wxRidgeRead','as warm as it was before');adjust('wxRidgeVarsParam2',100);reports('wxRidgeRead','6.6 degrees warmer')
adjust('wxKindVarsParam0',4);adjust('wxKindVarsParam1',-2);adjust('wxKindVarsParam2',500);reports('wxKindRead','Freezing rain');adjust('wxBowVarsParam0',86);reports('wxBowRead','42.4°')
press('wxCloudPick',0);reports('wxCloudRead','Yes.');$('#wxCloudNext').onclick();press('wxCloudPick',0);reports('wxCloudRead','Not quite.')
;['863','.893','226.8','53.4','308.6','47.1','1375','.68','.151','4.08'].forEach((v,i)=>{adjust('wxDrillAns'+i,+v);$('#wxDrillAns'+i).onkeydown({key:'Enter'});reports('wxDrillMsg'+i,'Correct')})
for(const q of ['rainbow','sounding','foehn'])assert(results(q).includes('atmospheric-physics.html'),q)
endpoints()
`)
run('atmospheric-dynamics',activityTools+`
reports('windRead','east');adjust('windVarsParam0',-45);reports('windRead','west')
adjust('windVarsParam0',0);reports('windRead','equator');reports('spinRead','Cyclonic')

// The solver of the simulator. A lid drags the air over a closed box, and the speeds must come close to those of Ghia, Ghia and Shin (1982).
{const n=32,m=n+2,f=makeFluid(m,m,1/n);f.viscosity=.01
 for(let j=0;j<m;j++)for(let i=0;i<m;i++)if(!i||!j||i>n||j>n){f.kind[i+j*m]=WALL;if(j>n)f.wallU[i+j*m]=1}
 for(let i=0;i<1000;i++)step(f,.8/n)
 for(const [y,want] of [[.9766,.84123],[.7344,.00332],[.5,-.20581],[.2813,-.15662],[.0547,-.03717]]){const q=y*n+.5,j=Math.floor(q),c=n/2+1+j*m,u=(1+j-q)*f.u[c]+(q-j)*f.u[c+m];assert(Math.abs(u-want)<.012,y+' '+u)}
 for(let j=1;j<=n;j++)for(let i=1;i<=n;i++){const c=i+j*m;assert(Math.abs(f.u[c+1]-f.u[c]+f.v[c+m]-f.v[c])<.005)}}
for(const q of ['fluid dynamics simulator','navier-stokes','karman'])assert(results(q).includes('atmospheric-dynamics.html'),q)
endpoints()
`)
run('weather-prediction',activityTools+`
reports('verifyRead','Hits 3');adjust('alertLevel',70);reports('verifyRead','Hits 2')
press('forecastChoice',2);reports('verifyRead','0.240');reports('verifyRead','undefined')
adjust('carryVarsParam0',1);reports('carryRead','Peak 1.000');adjust('carryVarsParam0',1.25);reports('carryRead','Outside')

reports('fcFrontRead','15:20');adjust('fcFrontVarsParam1',100);reports('fcFrontRead','has not come closer');reports('fcBlendRead','17.4 °C');reports('fcBlendRead','thermometer 0.80')
reports('fcEchoRead','12 mm of rain');adjust('fcDopplerVarsParam2',160);reports('fcDopplerRead','0.0 m/s along the beam');reports('fcGridRead','10 days')
adjust('fcChaosVarsParam0',2);reports('fcChaosRead','at time 11.');adjust('fcChaosVarsParam0',6);reports('fcChaosRead','at time 21.')
press('fcSpreadPick',0);adjust('fcSpreadVarsParam1',4);reports('fcSpreadRead','0 of 40');press('fcSpreadPick',2);adjust('fcSpreadVarsParam1',1);reports('fcSpreadRead','There are two groups')
adjust('fcLearnVarsParam0',20);reports('fcLearnRead','No day in the 120 days');reports('fcMissRead','the blurred forecast wins');adjust('fcMissVarsParam0',10);reports('fcMissRead','the sharp forecast wins')
adjust('fcCostVarsParam3',20);reports('fcCostRead','Do nothing.');reports('fcCostRead','chance of 30%');reports('fcRiverRead','within its banks');adjust('fcRiverVarsParam2',60);reports('fcRiverRead','above its banks')
for(let i=0;i<4;i++){press('fcTrustPick',i);endpoints()}
;[2,120,100,13.6,62.5,8,16,.11,40,15].forEach((v,i)=>{adjust('fcDrillAns'+i,v);$('#fcDrillAns'+i).onkeydown({key:'Enter'});reports('fcDrillMsg'+i,'Correct')})
for(const q of ['radar','ensembles','butterfly effect'])assert(results(q).includes('weather-prediction.html'),q)
endpoints()
`)
run('creating-the-vote',activityTools+`
reports('rankReport','B wins');press('rankPresets',1);reports('rankReport','Strict majority cycle')
adjust('rankN0','');reports('rankReport','Enter six')
assert.deepEqual(seats([5,3,1],4,2)[0],[2,1,1]);assert.deepEqual(seats([5,3,1],5,2)[0],[3,2,0])
press('rankPresets',0);adjust('districtParamsParam0',15);reports('districtResult','wins 2')
endpoints()
`)
run('populism',activityTools+`
reports('voiceRead','68.2%');press('waveAnswers',0);reports('waveReason','Supported')
$('#waveNext').onclick();press('waveAnswers',1);reports('waveReason','Supported');endpoints()
`)
run('checks-and-balances',activityTools+`
reports('cbTrace','bars any effective renewal');press('cbRenew',2);press('cbObey',1)
reports('cbOutcome','lost');press('cbObey',0);reports('cbOutcome','day 6');endpoints()
`)
run('perspective-in-art',activityTools+`
reports('pvWinRead','= 200.0 mm');adjust('pvWinVarsParam1',10);reports('pvWinRead','= 100.0 mm')
reports('pvFenceRead','They agree');press('pvFenceRule',1);reports('pvFenceRead','They disagree')
press('pvBoxSet',1);reports('pvBoxRead','1-point');press('pvBoxSet',2);reports('pvBoxRead','below center')
press('pvBoxSet',3);reports('pvBoxRead','above center');press('pvFloorMode',1);reports('pvFloorRead','Equal rows')
for(let i=0;i<4;i++){press('pvBoxSet',i);endpoints()}
`)
run('parametric-curves',activityTools+`
adjust('pcRollVarsParam0',360);reports('pcRollRead','standing still')
adjust('pcRollVarsParam1',1.5);reports('pcRollRead','backward')
adjust('pcGearVarsParam0',96);adjust('pcGearVarsParam1',36);reports('pcGearRead','3 trips');reports('pcGearRead','8 points')
$('#pcHalf').onclick();reports('pcGearRead','straight line');adjust('pcGearVarsParam2',50);reports('pcGearRead','ellipse')
reports('pcSwingRead','3 : 2');adjust('pcSwingVarsParam0',6);adjust('pcSwingVarsParam1',4);reports('pcSwingRead','reduces to 3 : 2')
const at=(p,t)=>[0,1].map(k=>(1-t)**3*p[0][k]+3*(1-t)**2*t*p[1][k]+3*(1-t)*t*t*p[2][k]+t**3*p[3][k])
assert.deepEqual(at([[0,0],[0,4],[4,4],[4,0]],.5),[2,3])
for(let i=0;i<paths.length;i++){press('pcPick',i);endpoints()}
for(let i=0;i<4;i++){press('pcBezPick',i);endpoints()}
`)
run('introduction-to-animation',activityTools+`
reports('anHoldRead','12 drawings per second')
for(let i=0;i<5;i++)press('anHold',i)
for(let i=0;i<eases.length;i++){press('anEase',i);endpoints()}
adjust('anTailVarsParam1',0);reports('anTailRead','like a board')
adjust('anTailVarsParam1',5);adjust('anTailVarsParam2',10);reports('anTailRead','whole cycle')
press('anWalkPick',3);assert(!$('#anWalkRead').textContent.includes('holds its place'))
press('anWalkPick',0);reports('anWalkRead','holds its place')
$('#anNext').onclick();reports('anBookRead','Page 2 of 12');$('#anPrev').onclick();reports('anBookRead','Page 1 of 12')
$('#anClearAll').onclick();reports('anBookRead','0 pages');$('#anExample').onclick();assert(!$('#anBookRead').textContent.includes(' 0 pages'))
for(const id of ['anHoldStep','anBallStep','anTailStep','anWalkStep','anWalkPose'])$('#'+id).onclick()
endpoints()
`)
run('the-physics-of-sound',activityTools+`
reports('snLevelRead','Level 85.0 dBA');reports('snLevelRead','8.0 hours')
adjust('snLevelVarsParam1',10);reports('snLevelRead','Level 95.0 dBA')
adjust('snLevelVarsParam1',1);adjust('snLevelVarsParam2',2);reports('snLevelRead','6.0 dB')
adjust('snWaveVarsParam0',343);reports('snWaveRead','= 1.00 m')
press('snModeType',0);reports('snModeRead','110')
reports('snBeatRead','3.0 beats');adjust('snBeatVarsParam1',0);reports('snBeatRead','no beats')
adjust('snDopVarsParam0',343);reports('snDopRead','arrive all together')
adjust('snAliasVarsParam0',4);reports('snAliasRead','Exactly two samples')
for(let i=0;i<names.length;i++){press('snModeType',i);endpoints()}
for(let i=0;i<recipes.length;i++)press('snMixSet',i)
for(let i=0;i<8;i++)if(objects.has('#snMixVarsParam'+i))adjust('snMixVarsParam'+i,0)
reports('snMixRead','Silence')
`)
run('how-evolution-works',activityTools+`
for(const [i,n] of [30,50,20].entries())adjust('evCountVarsParam'+i,n)
reports('evCountRead','D has frequency 0.55')
adjust('evCountVarsParam0',0);adjust('evCountVarsParam1',0);adjust('evCountVarsParam2',0);reports('evCountRead','at least one animal')
for(const [i,v] of [.1,.8,1,.4].entries())adjust('evSelVarsParam'+i,v)
reports('evSelRead','settles at 0.75')
for(const i of [1,2,3])adjust('evSelVarsParam'+i,0);reports('evSelRead','dies out')
adjust('evDriftVarsParam0',50);reports('evDriftRead','36.6%');$('#evDriftAgain').onclick()
for(let a=0;a<6;a++)for(let b=0;b<6;b++){press('evTreeA',a);press('evTreeB',b);reports('evTreeRead',a===b?'two different':'most recent common ancestor');$('#evTreeTurn').onclick()}
assert.equal(pairs.filter((_,i)=>{press('evPairs',i);return $('#evBuildRead').textContent.includes('No pair differs less')}).length,1)
for(let i=0;i<samples.length;i++)press('evCountSet',i)
for(let i=0;i<cases.length;i++){press('evSelSet',i);endpoints()}
`)
run('cryptography',activityTools+`
const node=require('node:crypto')
for(const text of ['','abc','café 🙂','x'.repeat(55),'x'.repeat(56),'y'.repeat(64),'z'.repeat(1000)])assert.equal(hex(sha256(text)).join(''),node.createHash('sha256').update(text,'utf8').digest('hex'))
assert.equal(move('Zebra, 9!',3),'Cheud, 9!');for(let k=0;k<26;k++)assert.equal(move(move('Attack at Dawn',k),-k),'Attack at Dawn')
$('#crShiftBreak').onclick();reports('crShiftRead','She is right')
$('#crShiftText').value='';$('#crShiftText').oninput();$('#crShiftBreak').onclick();reports('crShiftRead','no letters')
$('#crPadText').value='MEET AT NINE';$('#crPadFake').value='STAY AT HOME';$('#crPadFake').oninput();reports('crPadRead','Both keys')
const rows=$('#crPadOut').textContent.split('\\n').map(r=>r.slice(15).replaceAll(' ',''));assert.equal(join(rows[2],[...rows[4]].map(c=>A.indexOf(c)),-1),'STAYATHOME')
$('#crPadFake').value='NO';$('#crPadFake').oninput();reports('crPadRead','Make them equal')
adjust('crDhVarsParam0',6);adjust('crDhVarsParam1',15);reports('crDhRead','Both hold 2.')
for(const [p,g] of groups)for(let a=1;a<p-1;a+=Math.ceil(p/40))for(const b of [1,17,p-2])assert.equal(powmod(powmod(g,b,p),a,p),powmod(powmod(g,a,p),b,p))
adjust('crRsaVarsParam0',2);adjust('crRsaVarsParam1',2);reports('crRsaRead','Choose two different')
for(let i=1;i<=14;i++)for(let j=1;j<=14;j++)if(i!==j){adjust('crRsaVarsParam0',i);adjust('crRsaVarsParam1',j);adjust('crRsaVarsParam2',14);reports('crRsaRead','14.')}
adjust('crRsaVarsParam0',1);adjust('crRsaVarsParam1',4);adjust('crRsaVarsParam2',4);reports('crRsaTable','leaves 31')
for(let i=0;i<4;i++)press('crBlockMode',i)
for(let i=0;i<5;i++){press('crKeySet',i);endpoints()}
for(let i=0;i<3;i++){press('crDhPrime',i);endpoints()}
`)
run('artificial-light',activityTools+`
reports('ltHeatRead','1,525 nm');adjust('ltHeatVarsParam0',2800);reports('ltHeatRead','6.0%');adjust('ltHeatVarsParam0',800);reports('ltHeatRead','less than 0.01%')
reports('ltFilRead','2,739 K');adjust('ltFilVarsParam1',30);adjust('ltFilVarsParam2',70);adjust('ltFilVarsParam0',150);reports('ltFilRead','melts')
reports('ltGapRead','653 nm');adjust('ltGapVarsParam0',2.75);reports('ltGapRead','blue');adjust('ltGapVarsParam0',1.2);reports('ltGapRead','infrared')
for(const i of [0,1,2])adjust('ltPixVarsParam'+i,0);reports('ltPixRead','darkest')
reports('ltYieldRead','2,488');adjust('ltYieldVarsParam0',0);reports('ltYieldRead','99%')
for(let i=0;i<parts.length;i++)press('ltBulbPart',i)
for(let i=0;i<panels.length;i++)press('ltSkyType',i)
endpoints()
`)
run('damage-assessment',activityTools+`
reports('dmShakeRead','The worst is the 10-floor');adjust('dmShakeVarsParam0',2.5);reports('dmShakeRead','25-floor')
reports('dmPushRead','keeps 1.50%');adjust('dmPushVarsParam0',.4);reports('dmPushRead','stayed elastic')
marks.forEach((m,k)=>{causes.forEach((_,i)=>{press('dmCrackPick',i);reports('dmCrackRead',i===m[2]?'Yes.':'Look again')});$('#dmCrackNext').onclick()})
reports('dmRoofRead','pulls out');press('dmRoofTie',1);reports('dmRoofRead','It holds');press('dmRoofOpen',1);reports('dmRoofRead','pulls out');press('dmRoofTie',2);reports('dmRoofRead','It holds')
$('#dmHouse').value='9';$('#dmHouse').onchange();reports('dmHouseRead','200 mph, EF4');press('dmHouseQuality',2);reports('dmHouseRead','EF5');press('dmHouseQuality',0);reports('dmHouseRead','EF3')
calls.forEach(c=>{press('dmTagPick',c[1]);reports('dmTagRead','A sound choice');$('#dmTagNext').onclick()})
reports('dmPipeRead','200 MPa');adjust('dmEchoVarsParam0',110);reports('dmEchoRead','is 12 mm');$('#dmEchoShow').onclick();endpoints()
`)
run('the-attention-model',activityTools+`
const rows=[300,310,320,330].map(time=>({time,right:true,correct:true})).concat([360,370,380].map(time=>({time,right:false,correct:true})),[{time:5000,right:true,correct:true}])
assert(summary(rows).includes('about 55 ms'));assert(summary(rows).includes('1 trial was'));assert(summary([]).includes('Too few'))
reports('atBiasRead','= 31.8');adjust('atBiasVarsParam2',8);reports('atBiasRead','only its favorite')
reports('atHeadRead','“were.”');adjust('atHeadVarsParam1',4);reports('atHeadRead','“was.”');adjust('atHeadVarsParam3',0);reports('atHeadRead','undecided')
assert(Math.abs(softmax([2,1,0])[0]-.665)<.001)
adjust('atNeedleVarsParam1',4);reports('atNeedleRead','9.2 points')
for(let i=0;i<2;i++){press('atFindKind',i);for(let k=0;k<3;k++){$('#atFindNext').onclick();assert.equal(($('#atField').innerHTML.match(/<button/g)||[]).length+($('#atField').innerHTML.match(/<span>/g)||[]).length,48)}}
$('#atFindClear').onclick();$('#atCueStart').onclick();$('#atCueLeft').onclick();halt();endpoints()
`)
run('data-storage',activityTools+`
reports('stHoleRead','character A');reports('stMagRead','4 reversals');reports('stDiskRead','4.2 ms of waiting');reports('stSpotRead','867 nm')
press('stSpotSet',2);reports('stSpotRead','13.2 times')
reports('stCellRead','8 levels');adjust('stCellVarsParam1',50);adjust('stCellVarsParam2',10);reports('stCellRead','Data is lost');adjust('stCellVarsParam0',1);reports('stCellRead','Practically every')
for(let k=0;k<200;k++){
 $('#stFtlMany').onclick()
 assert.equal(blocks.flatMap(good).length,30);assert.equal(new Set(blocks.flatMap(good).map(p=>p.name)).size,30);assert(blocks.every(b=>b.pages.length<=8));assert(blocks.some(b=>!b.pages.length))
}
assert(written>asked);$('#stFtlReset').onclick();reports('stFtlRead','You asked for 0')
reports('stVoxRead','67.5°')
for(let k=0;k<16;k++){
 $('#stGridReset').onclick();$$('#stGrid button')[k].onclick();reports('stGridRead','damaged 1 bit');$('#stGridFix').onclick();reports('stGridRead','whole again')
}
for(const k of [0,1,4,5])$$('#stGrid button')[k].onclick();reports('stGridRead','invisible');$('#stGridFix').onclick();reports('stGridRead','cancel')
endpoints()
`)
run('immunology-i',activityTools+`
reports('imMatchRead','14.5%');adjust('imMatchVarsParam0',8);reports('imMatchRead','0.4%');$('#imMatchNew').onclick();$('#imMatchCells').onclick()
const total=Array.from({length:256},(_,n)=>[...n.toString(2).padStart(8,'0')].map(Number)).filter(v=>fit(v,[0,0,0,0,0,0,0,0])>=6).length;assert.equal(total,37)
reports('imRaceRead','would probably feel ill');press('imRaceSet',1);reports('imRaceRead','might never notice')
cases.forEach(c=>{press('imWhoPick',c[1]);reports('imWhoRead','Yes.');$('#imWhoNext').onclick()})
reports('imHerdRead','outbreak grows');adjust('imHerdVarsParam1',98);reports('imHerdRead','dies out')
assert(Math.abs(outbreak(2,0).share-.7968)<.001)
for(const i of [0,1]){press('imRaceSet',i);endpoints()}
reports('imCountPlot','6,800');people.forEach(p=>{press('imCountPick',p[2]);reports('imCountRead','Yes.');$('#imCountNext').onclick()})
for(const id of ['imSense','imWin','imClass'])for(let i=0;i<5;i++)$('#'+id+'Next').onclick()
reports('imEatRead','The bacteria increase');reports('imEatRead','near 398');adjust('imEatVarsParam0',450);reports('imEatRead','The bacteria decrease');adjust('imEatVarsParam2',6);reports('imEatRead','The bacteria decrease')
reports('imCascRead','The loop wins');press('imCascSet',1);reports('imCascRead','The guards win')
reports('imNkRead','moves on');press('imNkSet',1);reports('imNkRead','releases perforin');press('imNkSet',2);reports('imNkRead','Killer T cells');press('imNkSet',3);reports('imNkRead','releases perforin')
reports('imGripRead','covers 9.1%');reports('imGripRead','covers 66.7%');reports('imPassRead','84 days')
for(const i of [0,1]){press('imCascSet',i);endpoints()}
`)
run('immunology-ii',activityTools+`
const all=examine(2,10);assert(Math.abs(all.neglected+all.removed+all.passed-1000)<1e-6);reports('isThymusRead','pass');adjust('isThymusVarsParam0',9);adjust('isThymusVarsParam1',4);reports('isThymusRead','nobody passes')
for(const g of [.4,.8,1.6])for(const f of [1,3,14]){const sum=x=>course(x,g,f).reduce((a,b)=>a+b),mid=Math.min(...Array.from({length:49},(_,i)=>sum(.2+i/10)));assert(mid<sum(.2)&&mid<sum(5))}
reports('isDoseRead','stronger than it needs to be');adjust('isDoseVarsParam0',1.4);reports('isDoseRead','bottom of the valley');adjust('isDoseVarsParam0',.4);reports('isDoseRead','too weak')
reports('isMixRead','extra antibody');adjust('isMixVarsParam0',0);reports('isMixRead','one large network');adjust('isMixVarsParam0',1.5);reports('isMixRead','extra antigen')
for(const [box,kinds] of [['isType',[0,1,2,3,1,3,0,2]],['isClaim',[1,0,3,2,0,1]]])for(const k of kinds){press(box+'Pick',k);reports(box+'Read','Yes.');$('#'+box+'Next').onclick()}
reports('isHivRead','1.5 years below 200');adjust('isHivVarsParam0',.5);reports('isHivRead','no time below 200');adjust('isHivVarsParam0',15);reports('isHivRead','Without treatment')
reports('isWaveRead','still there after 100 days');adjust('isWaveVarsParam0',10);reports('isWaveRead','The infection ends')
for(let n=1;n<=8;n++){adjust('isKinVarsParam0',n);for(let k=0;k<20;k++)$('#isKinNew').onclick();reports('isKinRead',round(100*(1-.75**n),0)+'%')}
press('isTumorSet',0);reports('isTumorRead','the tumor grows. With the brake at 10% it shrinks');press('isTumorSet',1);reports('isTumorRead','Recognition is too weak');press('isTumorSet',2);reports('isTumorRead','No T cell sees it');for(const i of [0,1,2]){press('isTumorSet',i);endpoints()}
reports('isTrialRead','The efficacy is 95%, with a range from 90% to 98%');adjust('isTrialVarsParam0',162);reports('isTrialRead','includes zero')
reports('isTiterRead','one step');adjust('isTiterVarsParam1',4);reports('isTiterRead','factor of 4')
$('#isPhageMutate').onclick();$('#isPhageReset').onclick();$('#isPhageHit').onclick();reports('isPhageRead','kills most');$('#isPhageHit').onclick();reports('isPhageRead','bacteria survive');$('#isPhageMutate').onclick();reports('isPhageRead','No stored piece matches');$('#isPhageHit').onclick();reports('isPhage','Stored pieces: 2')
endpoints()
`)
run('making-a-dynamic-website',activityTools+`
admit();admit();assert.equal(visitors,2)
reports('ixMapRead','x = 50 + 300 × 45 / 60 = 275')
for(let i=0;i<tries.length;i++)on[i]=i===4
drawBugs();reports('ixBugRead','4 of 4')
`)
run('contributing',activityTools+`
assert($('#ilCalc').textContent.includes('12 seats'))
assert.equal(($('#ilSeats').innerHTML.match(/<circle/g)||[]).length,12)
op=1;render(3,4);assert($('#ilCalc').textContent.includes('7 seats'))
reports('ixPilRead','84%');reports('ixTolRead','Two correct decimals pass')
`)
run('how-the-internet-works',activityTools+`
reports('imParsed','2 complete messages')
for(const [i,copies] of [[0,'1 visible message '],[1,'1 visible message '],[2,'2 visible messages']]){
 press('imMode',i);for(let k=0;k<5;k++)$('#imStep').onclick()
 reports('imState','Mira · delivered');reports('imState','Jo · '+copies);assert.equal($('#imStep').disabled,true)
}
adjust('imGapParam0',110);reports('imGapRead','Fetch 109 through 109')
reports('imFanRead','79 destinations');reports('imDelayRead','110 ms')
`)
run('how-the-internet-works',activityTools+`
adjust('nwPackVarsParam1',0);$('#nwSend').onclick();reports('nwPackRead','“Meet me at the harbor at nine”');reports('nwPackRead','5 packets needed 5');adjust('nwPackVarsParam1',80);$('#nwSend').onclick()
$('#nwText').value='';$('#nwSend').onclick();reports('nwPackRead','Type a message')
assert.deepEqual(letters.map(x=>lookup(x)[2]),['East','North','West','South','West'])
reports('nwMapRead','25 ms')
for(let mask=0;mask<1024;mask++){
 cut.clear();for(let i=0;i<10;i++)if(mask>>i&1)cut.add(i)
 let best=Infinity;const go=(n,seen,d)=>{if(n==='Server'){best=Math.min(best,d);return}links.forEach(([a,b,w],i)=>{if(cut.has(i)||(a!==n&&b!==n))return;const m=a===n?b:a;if(!seen.includes(m))go(m,[...seen,m],d+w)})}
 go('Home',['Home'],0);const r=shortest('Home','Server');assert.equal(r?r.cost:Infinity,best)
}
cut.clear();for(const i of [8,9])$$('#nwLinks button')[i].onclick();reports('nwMapRead','No path is left')
reports('nwDelayRead','round trip takes 90.0 ms');reports('nwWinRead','20.5 of 100')
for(let i=0;i<5;i++)$('#nwDnsStep').onclick();reports('nwDnsRead','Step 5 of 5');$('#nwDnsAgain').onclick();reports('nwDnsRead','One question');$('#nwDnsReset').onclick();reports('nwDnsRead','Press Next')
for(let i=0;i<layers.length;i++)press('nwLayer',i)
for(const r of faults){press('nwFixPick',r[1]);reports('nwFixRead','Good reasoning');$('#nwFixNext').onclick()}
reports('nwTwistRead','bits are misread')
{const left=(t,d)=>{const [a,b]=pickup(t,d);return Math.abs(a-b)}
assert(left(0,16)<left(0,8)/3);assert(left(6,8)<left(0,8)/5);for(let d=5;d<=30;d++){assert(left(0,d)>left(12,d));assert(left(12,d)<300)}}
adjust('nwTwistVarsParam0',6);reports('nwTwistRead','easy to read')
cables.forEach(([a,b,broken,right],i)=>{
 // A pair of pins works if both wires arrive at one pair of pins and share a color.
 const sets=[[0,1],[2,5],[3,4],[6,7]],whole=sets.map(([p,q])=>{const n=[a[p],a[q]],to=n.map(x=>b.indexOf(x)),hue=x=>x.replace('White and ','').toLowerCase();return {on:p!==broken&&q!==broken,twisted:hue(n[0])===hue(n[1]),lands:sets.some(s=>to.includes(s[0])&&to.includes(s[1]))}})
 const said=whole.some(w=>w.on&&!w.twisted)?3:whole.every(w=>w.on&&w.lands)?0:whole[0].on&&whole[1].on?1:2
 assert.equal(said,right);press('nwWire',i);press('nwWirePick',right);reports('nwWireRead','Correct.');press('nwWirePick',(right+1)%4);reports('nwWireRead','Not this one.')
})
reports('nwReachRead','Cat 6A is the lowest');adjust('nwReachVarsParam0',55);reports('nwReachRead','Cat 6 is the lowest');press('nwReachSpeed',5);reports('nwReachRead','No copper category');adjust('nwReachVarsParam0',30);reports('nwReachRead','Cat 8 is the lowest');press('nwReachSpeed',0);reports('nwReachRead','Cat 5e is the lowest')
endpoints()
`)
run('pseudo-random-number-generation',activityTools+`
reports('rnCoinRead','avoiding runs');$('#rnCoin').value='HHHHHHHHHHHHHHHHHHHHHHHH';$('#rnCoin').oninput();reports('rnCoinRead','longest run is 24');$('#rnCoin').value='x';$('#rnCoin').oninput();reports('rnCoinRead','at least 20');$('#rnCoinReal').onclick();reports('rnCoinRead','50 flips')
reports('rnSquareRead','33|3159|84');reports('rnSquareRead','stuck at zero');for(const [x,t] of [['6239','111 different'],['0','stuck at zero'],['','whole number'],['12345','whole number']]){$('#rnSquare').value=x;$('#rnSquare').oninput();reports('rnSquareRead',t)}
assert.equal(Math.max(...Array.from({length:10000},(_,i)=>life(i).list.length)),111)
for(let a=1;a<16;a++)for(let c=1;c<16;c++)assert.equal(orbit(a,c,1,16).loop===16,c%2===1&&a%4===1)
reports('rnWheelRead','period is 16');adjust('rnWheelVarsParam0',4);reports('rnWheelRead','never seen again');adjust('rnWheelVarsParam0',1);reports('rnWheelRead','easy to guess')
let odd=0,far=0;for(let k=0;k<300;k++){const r=examine(rolls(0,k));if(r.chi<1.15||r.chi>11.07)odd++;if(r.same<82||r.same>118)far++}
assert(odd>12&&odd<50);assert(far<36);assert.equal(examine(rolls(2,1)).chi,0);assert.equal(examine(rolls(3,1)).same,0)
let loaded=0;for(let k=0;k<100;k++)if(examine(rolls(1,k)).chi>11.07)loaded++;assert(loaded>50)
press('rnDice',2);reports('rnDiceRead','suspiciously small');press('rnDice',3);reports('rnDiceRead','too few');$('#rnDiceRoll').onclick()
const sheets=new Set();for(let i=0;i+2<clouds[0].length;i++){const z=9*clouds[0][i]-6*clouds[0][i+1]+clouds[0][i+2];assert(Math.abs(z-Math.round(z))<1e-6);sheets.add(Math.round(z))}assert.equal(sheets.size,15)
adjust('rnCubeVarsParam0',56);reports('rnCubeRead','along the sheets');press('rnCubeSet',1);reports('rnCubeRead','No angle')
let x=1,n=0;do{x=shake(x);n++}while(x!==1);assert.equal(n,255);assert.equal(shake(0),0)
$('#rnBitsStep').onclick();assert.equal(bits,shake(1));reports('rnBitsRead','After 1 step the');$('#rnBitsLoop').onclick();reports('rnBitsRead','after 255 steps')
reports('rnMapRead','Faces 1, 2 are favored by 100%');press('rnMapHow',1);reports('rnMapRead','1.33 draws')
for(let k=3;k<=12;k++)for(const q of [false,true]){const f=shares(k,q),t=[0,0,0,0,0,0];for(let i=0;i<f.keep;i++)t[i%6]++;assert.deepEqual(t,f.faces)}
let worst=0;for(let k=1;k<=200;k++)worst=Math.max(worst,Math.abs(estimate(k,1000)-Math.PI));assert(worst>.05&&worst<.25)
const orderTally={};for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let k=0;k<3;k++){const v=['A','B','C'];[i,j,k].forEach((r,p)=>{[v[p],v[r]]=[v[r],v[p]]});orderTally[v.join('')]=(orderTally[v.join('')]||0)+1}
assert.deepEqual(orderTally,{ABC:4,ACB:5,BAC:5,BCA:5,CAB:4,CBA:4})
for(let k=0;k<200;k++){$('#rnCrackNew').onclick();if(k%2)$('#rnCrackDraw').onclick();$('#rnCrackSolve').onclick();assert.equal(found.a,secret.a);assert.equal(found.c,secret.c);$('#rnCrackDraw').onclick();reports('rnCrackRead','exactly right')}
const near=(a,b,e)=>assert(Math.abs(a-b)<e,a+' '+b)
press('rpSqueeze',0);press('rpSqueeze',1);reports('rpSqueezeRead','a pattern to use');press('rpSqueeze',2);reports('rpSqueezeRead','a pattern to use');press('rpSqueeze',3);reports('rpSqueezeRead','made it longer')
for(let k=0;k<16;k++)assert.equal(rowPeriod(k),2**(k+1));adjust('rpPlanesVarsParam0',16);reports('rpPlanesRead','full period')
near(drawBox(0,1).r,-1,1e-9);near(Array.from({length:60},(_,i)=>drawBox(270,i+1).r).reduce((s,v)=>s+v,0)/60,-.226,.03)
near(monthDays.reduce((s,d,i)=>s+d*drawn1970[i],0)/366,183.5,.05);adjust('rpBoxVarsParam0',0);reports('rpBoxRead','is −1');adjust('rpBoxVarsParam0',2000)
const loops={};for(let k=1;k<32;k++){const t=[0,1,2,3,4].map(i=>!!(k>>i&1));loops[t.map((v,i)=>v?i+1:'').join('')]=regRun(t).loop}
assert.equal(loops['35'],31);assert.equal(loops['45'],21);assert.equal(Object.values(loops).filter(v=>v===31).length,6)
const tap=i=>$$('#rpTapsPick button')[i].onclick()
reports('rpTapsRead','period is 31');tap(2);tap(4);reports('rpTapsRead','fills with zeros');tap(4);tap(3);reports('rpTapsRead','period is 21')
assert.equal(scramble(1),0x514e28b7);for(let b=1;b<=32;b++){adjust('rpMixVarsParam1',b);near(Number($('#rpMixRead').textContent.match(/changes ([0-9.]+) of/)[1]),16,1.5)}
let walked=1n;for(let i=1;i<=1000;i++){walked=(skipA*walked+skipC)%skipM;assert.equal(skip(i).to,walked)}
adjust('rpJumpVarsParam0',9);reports('rpJumpRead','doubled the rule 29 times')
reports('rpTailRead','110.9 minutes');adjust('rpTailVarsParam0',53);reports('rpTailRead','367.4')
for(let i=0;i<10000;i++){const w=[0,1,2,3].map(j=>1+Math.floor(i/10**j)%10),t=aliasTable(w),got=[0,0,0,0];t.cols.forEach((c,j)=>{got[j]+=c.own;got[c.other]+=t.sum-c.own});assert.deepEqual(got,w.map(v=>v*4))}
reports('rpAliasRead','Column 2: B below 0.333, otherwise A.')
const vanMean=(d,f)=>Array.from({length:40},(_,i)=>vanError(drive(d,i+1,f))).reduce((s,v)=>s+v,0)/40
assert(vanMean(1000,0)>1.5*vanMean(1000,1));assert(vanMean(20000,1)<3);assert(vanError(drive(400000,3,0))<3);press('rpVanRule',1);press('rpVanRule',0)
for(const t of [10,50,80])for(let s=1;s<=50;s++)near(rare(t,5000,s).weighted/Math.exp(-t/5),1,.25)
assert(Array.from({length:50},(_,i)=>rare(50,5000,i+1).hits).filter(h=>h===0).length>25);assert($('#rpRareRead').innerHTML.includes('45.4'))
const block=chacha(Array.from({length:8},(_,i)=>(0x03020100+i*0x04040404)>>>0),1,[0x09000000,0x4a000000,0],20)
assert.deepEqual([block[0],block[1],block[15]],[0xe4e7f110,0x15593bd1,0x4e3c50a2])
adjust('rpRoundsVarsParam0',0);reports('rpRoundsRead','1 of 512');adjust('rpRoundsVarsParam0',20);reports('rpRoundsRead','two unrelated')
assert.equal(sha256('abc'),'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');assert.equal(sha256(''),'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855')
assert.equal(sha256('abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq'),'248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1')
$('#rpTossOpen').onclick();reports('rpTossRead','call first');press('rpTossBen',1);$('#rpTossOpen').onclick();reports('rpTossRead','Ana wins');press('rpTossAna',1);$('#rpTossOpen').onclick();reports('rpTossRead','Ben called correctly');$('#rpTossCheat').onclick();reports('rpTossRead','exposed')
endpoints()
`)
run('the-design-document',activityTools+`
reports('ddWorthRead','avoided: 15.0. Cost: 8. The document saves about 7.0');adjust('ddWorthVarsParam2',4);reports('ddWorthRead','more than it saves');adjust('ddWorthVarsParam3',0);reports('ddWorthRead','would not pay off')
parts.forEach((p,i)=>{press('ddPart',i);reports('ddPartText',p[1])});views.forEach((v,i)=>press('ddView',i))
for(const [id,rows] of [['ddSort',sentences],['ddWhy',reasons],['ddRev',drafts]])for(const r of rows){const n=$$('#'+id+'Pick button').length;for(let i=0;i<n;i++){press(id+'Pick',i);reports(id+'Read',i===r[1]?'Yes.':'Not quite.')}$('#'+id+'Next').onclick()}
for(const [k,bad] of [[0,true],[1,false]]){
 press('ddRaceRule',k);let clash=0
 for(const order of ['0011','0101','0110','1001','1010','1100']){resetRace();for(const c of order)advance(+c);if(race.booked.length>1)clash++;assert(race.at.every(x=>x===2))}
 assert.equal(clash>0,bad);assert.equal(clash,bad?4:0)
}
reports('ddSizeRead','9,600 loans a year');reports('ddSizeRead','19 MB');reports('ddSizeRead','0.19 requests');adjust('ddSizeVarsParam0',50000);adjust('ddSizeVarsParam1',10);reports('ddSizeRead','exceeds');endpoints()
`)

run('lessons',`
assert.equal(library.filter(p=>p.kind==='tutorial').length,fs.readFileSync('dist/lessons.html','utf8').split('class="entry tutorialCard"').length-1)
for(const [url,query] of [['install-gentoo-linux.html','make.conf'],['create-a-conlang.html','Velasi'],['create-a-dataset-for-a-neural-network.html','leakage'],['create-a-personal-website.html','registrar'],['build-self-discipline.html','willpower'],['toki-pona-101.html','kijetesantakalu'],['learn-toki-pona.html','retrieval'],['build-work-ethic.html','apprentice'],['publish-your-music.html','ISRC'],['play-the-flute-i.html','embouchure'],['prompt-ai-models.html','hallucination'],['design-your-logo.html','kerning'],['open-a-business-in-the-united-states.html','zoning'],['create-a-video-game-in-bevy.html','cargo'],['make-a-gui-with-iced-and-rust.html','checklist'],['creating-a-video-game.html','graybox'],['make-a-speaker.html','surround'],['create-a-dynamo.html','rectifier'],['build-a-radio-antenna.html','dipole']])assert(results(query).includes(url),query)
location.hash='#tutorials';drawCategory();assert.equal($('#tutorialList').hidden,false);assert.equal($('#lessonList').hidden,true)
location.hash='#linguistics';drawCategory();assert.equal($('#tutorialList').hidden,true);assert($('#subjectGuides').innerHTML.includes('Create a Conlang'))
location.hash='#all';drawCategory();assert.equal($('#subjectGuides').hidden,true)
`)
run('create-a-dataset-for-a-neural-network',`
const set=practiceSet(),more=practiceSet(true)
assert.equal(set.length,483);assert.equal(more.length,960)
assert(set.every(r=>/^x\\d{256}$/.test(r.pixels)));assert.deepEqual(set,practiceSet())
assert.equal(new Set([...set,...more].map(r=>r.person)).size,30)
assert.equal(rasterize([]),'x'+'0'.repeat(256));assert(rasterize([[[8.5,8.5]]]).includes('9'))
`)
run('create-a-conlang',`
const base={order:'SOV',subject:'child',object:'fish',verb:'eat',time:'past',many:'ri',mark:'n',past:'ra',future:'lu',no:'ve'}
assert.deepEqual(sentence(base),{say:'Niro sunan nokara.',gloss:'child fish-object eat-past',english:'The child ate the fish.'})
const star=sentence({...base,subject:'person',subjectMany:true,object:'star',objectMany:true,verb:'carry',time:'future',not:true})
assert.equal(star.say,'Rasori itulerin ve hanelu.');assert.equal(star.english,'The people will not carry the stars.')
assert.equal(join('itul','n'),'itulen');assert.equal(join('keli',''),'keli')
const set={consonants:letters('p t k m n s v h l r'),vowels:letters('a e i o u'),finals:letters('n l s'),pattern:'(C)V(N)',banned:['nn'],min:2,max:3}
for(const w of makeWords(set,300))assert(/^([ptkmnsvhlr]?[aeiou][nls]?){2,3}$/.test(w)&&!w.includes('nn'),w)
assert.throws(()=>slots('(CV'));assert.throws(()=>slots('CC'));assert.equal(makeWords({...set,banned:['a','e','i','o','u']},5).length,0)
`)
run('create-a-personal-website',`
assert.equal(contrast('#000000','#ffffff'),21);assert(contrast('#9a3412','#ffffff')>4.5)
assert.equal(hostName(' https://www.Mara.example/page?x '),'mara.example')
for(const h of ['example.com','a-b.co.uk'])assert(goodHost(h),h)
for(const h of ['example','-a.com','a b.com','a..com',''])assert(!goodHost(h),h)
assert(goodUser('mara-bell'));assert(!goodUser('mara--bell'));assert(!goodUser('-m'))
`)
run('build-self-discipline',`
const blank='-'.repeat(28),mark=text=>text+blank.slice(text.length)
assert.equal(cleanDays('bad'),blank);assert.equal(cleanDays(mark('fsm')),mark('fsm'))
assert.deepEqual(['-','f','s','m'].map(nextKind),['f','s','m','-'])
assert.deepEqual(summary(mark('fsmmf')),{marked:5,kept:3,full:2,twice:true})
assert(advice(blank).startsWith('No days'));assert(advice(mark('ffmm')).includes('change one thing'));assert(advice(mark('fm')).includes('next cue'));assert(advice(mark('mmf')).includes('came back'))
const got={};fill=(k,v)=>{got[k]=v};$('#sdTiny').value='  put on my shoes. ';$('#sdTiny').oninput();assert.equal(got.tiny,'put on my shoes')
`)
run('publish-your-music',`
const wave=(f,amp,sec,rate,ch=2)=>Array.from({length:ch},()=>Float32Array.from({length:sec*rate},(_,i)=>amp*Math.sin(2*Math.PI*f*i/rate)))
for(const rate of [44100,48000,96000]){const l=loudness(wave(997,10**(-23/20),5,rate),rate);assert(Math.abs(l+23)<.1,rate+' '+l)}
assert.equal(loudness([new Float32Array(44100)],44100),-Infinity)
const w=parseWav(makeWav(8));assert.equal(w.rate,44100);assert.equal(w.channels,2);assert.equal(Math.round(w.seconds),8)
const found=review(w).fix.join(' ');for(const t of ['true peak','maximum in','silence','30 seconds'])assert(found.includes(t),t)
assert.throws(()=>parseWav(new ArrayBuffer(60)));assert.throws(()=>parseWav(new ArrayBuffer(3)))
const between=peaks([Float32Array.from({length:4000},(_,i)=>.9*Math.sin(Math.PI/2*i+Math.PI/4))]);assert(between.top<.65&&Math.abs(between.high-.9)<.02,String(between.high))
const c=costs(1,3,20,true).map(r=>+r.total.toFixed(2));assert.deepEqual(c,[221.97,68.97,35.37,9])
assert.equal(costs(10,1,2000,false)[1].total,22.99);assert(advise(costs(1,3,20,true),1).includes('RouteNote'));assert(advise(costs(10,1,2000,false),10).includes('TuneCore'))
const t0=Date.UTC(2026,11,22);assert.equal(nextFriday(t0),'2027-02-05')
assert.equal(new Date(timeline('2027-03-05',t0).rows[4][0]).toISOString().slice(0,10),'2027-02-26')
assert(timeline('2026-12-25',t0).text.includes('too late'));assert(timeline('2026-12-01',t0).text.includes('passed'));assert.equal(timeline('',t0).rows.length,0)
assert.equal(titleNotes({title:'Slow Ferry',artist:'Juniper Vale',version:'',writers:'Ana Reyes'}).length,0)
assert(titleNotes({title:'SLOW FERRY feat. Lin',artist:'A',version:'',writers:'Ana'}).length>=2)
`)
run('open-a-business-in-the-united-states',`
const page=fs.readFileSync('dist/open-a-business-in-the-united-states.html','utf8')
assert.equal(states.length,51);assert.equal(new Set(states.map(s=>s[0])).size,51)
for(const s of states)assert(page.includes('<tr><th><a href="'+s[6]+'">'+s[1]+'</a></th><td>'+money(s[2])+'</td><td>'+repeats(s)+'</td><td>'+s[7]+'</td></tr>'),s[1])
assert.equal(yearly(find('CA')),810);assert.equal(repeats(find('FL')),'$138.75 a year');assert.equal(dollars(-1234.5,2),'−$1,234.50');assert.equal(dollars(-.2),'$0')
const v={fee:99,permits:75,gear:1450,stock:180,help:0,launch:250,spare:15,rent:0,cover:45,tools:40,ads:60,other:55,wages:0,extra:4,repeat:0,price:32,direct:4.5,card:3,draw:600,sales:60,ramp:6}
const r=forecast(v);assert.equal(r.planned,2054);assert.equal(r.enough,8);assert.equal(r.living,31);assert.equal(r.when,3);assert(Math.abs(r.need-3169.7)<.1,String(r.need));assert(Math.abs(r.profit-10673.8)<.1,String(r.profit))
assert(verdict(v,r)[0].includes('$3,200'));assert(verdict({...v,price:3},forecast({...v,price:3}))[0].includes('loses money'))
assert(verdict({...v,sales:5},forecast({...v,sales:5})).join(' ').includes('never covers'));assert(verdict({...v,sales:20},forecast({...v,sales:20})).join(' ').includes('not all of your own pay'))
assert.equal(forecast({...v,price:0,direct:0}).enough,Infinity);assert(Math.abs(forecast({...v,wages:2000,extra:0}).staff-2153)<1e-6)
assert(Math.abs(selfTax(10000)-1412.955)<.001);assert.equal(selfTax(433),0);assert.equal(selfTax(-5),0);assert(Math.abs(selfTax(300000)-(192300*.124+277050*.029))<.01)
const iso=t=>new Date(t).toISOString().slice(0,10)
assert.equal(iso(electionDay(readDate('2027-01-07'))),'2027-03-21');assert.equal(iso(electionDay(readDate('2027-01-01'))),'2027-03-15');assert.equal(iso(electionDay(readDate('2026-12-31'))),'2027-03-15')
assert.equal(iso(workday(readDate('2027-01-31'))),'2027-02-01');assert.equal(iso(workday(readDate('2028-01-15'))),'2028-01-18');assert.equal(iso(workday(readDate('2028-04-15'))),'2028-04-18');assert.equal(iso(workday(readDate('2027-04-15'))),'2027-04-15')
assert(Number.isNaN(readDate('2027-02-30')));assert.equal(deadlines('','sole',false,false,find('OH')).length,0)
const dates=(...a)=>deadlines(...a).map(([t,w])=>iso(t)+' '+w)
let list=dates('2027-02-01','llc1',true,true,find('OH'));assert(list.some(x=>x.startsWith('2027-08-02 Form 941')));assert(list.some(x=>x.startsWith('2028-01-18 Estimated')));assert(list.some(x=>x.startsWith('2028-01-31 Form 1099')));assert(list.some(x=>x.startsWith('2028-04-18 Your own return')))
assert(!dates('2027-02-01','sole',false,false,find('OH')).some(x=>/2553|941|1099|anniversary/.test(x)));assert(dates('2027-02-01','llc2',false,false,find('CA')).some(x=>x.startsWith('2028-03-15 Partnership')));assert(dates('2027-02-01','corp',false,false,find('TX')).some(x=>x.includes('1120')))
for(const s of states)for(const f of ['sole','llc1','llc2','corp']){chosen.state=s[0];chosen.form=f;apply(true);assert(!/NaN|undefined|Infinity/.test($('#bzRead').innerHTML+$('#bzRows').innerHTML+$('#bzDates').innerHTML+$('#bzStateRead').innerHTML+$('#bzChart').innerHTML),s[1])}
for(const n of ['0','','-4','1e9'])for(const k in fields){start({});$('#'+fields[k][0]).value=n;draw();assert(!/NaN|undefined|Infinity/.test($('#bzRead').innerHTML+$('#bzRows').innerHTML+$('#bzChart').innerHTML),k+' '+n)}
chosen.state='CA';chosen.form='llc1';apply(true);assert.equal($('#bzRepeat').value,410);assert($('#bzFeeNote').textContent.includes('$400 tax'))
start({state:'XX',form:'__proto__',sales:'9999'});assert.equal(chosen.state,'OH');assert.equal(chosen.form,'llc1');assert.equal(plan.sales,60);assert.equal($('#bzFee').value,99)
`)
run('make-long-term-investments',`
assert.equal(shares.length,98);assert.equal(bonds.length,98);assert.equal(prices.length,99)
assert.equal(record(0,20).lost,26);assert.equal(record(1,20).lost,0);assert.equal(record(1,20).count,79);assert.equal(record(1,1).lost,31);assert.equal(record(1,5).lost,22);assert.equal(record(1,5).count,94);assert.equal(record(.4,20).lost,1);assert.equal(record(.6,20).lost,1);assert.equal(record(.8,20).lost,0)
const grew=y=>1+shares[y-first]/100,low=1e5*grew(2008)
assert.equal(usd(low),'$63,450');assert.equal(Math.round(low*grew(2009)*grew(2010)*grew(2011)*grew(2012)/100),1086);assert.equal(Math.round(low*1.0015*grew(2010)*grew(2011)*grew(2012)/100),863)
assert.equal(Math.round(build(545,36,5,.1).sum/1000),626);assert.equal(Math.round(build(545,26,5,.1).sum/1000),337);assert.equal(Math.round(build(545,36,3,.1).sum/1000),411);assert.equal(build(100,2,0,0).sum,2400)
let m=rebalance(35200,6300,80,2000);assert.equal(m.buyBond,2000);assert.equal(m.buyStock,0);assert.equal(Math.round(m.move),-400);assert.equal(round(m.after,1),'80.9')
m=rebalance(1000,1000,60,500);assert.equal(m.buyStock,500);assert.equal(m.move,0);assert.equal(rebalance(100,0,0,0).move,-100)
assert.equal(pair(22,22)[0],pair(22,22)[1]);assert(pair(12,22)[1]>pair(12,22)[0])
assert(nextDollar(0,true,22)[0].includes('one month'));assert(nextDollar(2,true,22)[0].includes('match'));assert(nextDollar(2,false,22)[0].includes('22%'));assert(nextDollar(2,false,4)[0].includes('three months'));assert(nextDollar(3,false,6)[0].includes('Split'));assert(nextDollar(3,false,0)[0].includes('long term'))
assert($('#ivPastRead').innerHTML.includes('None of the 79'));assert($('#ivGoalRead').innerHTML.includes('$626,469'))
const steady=()=>assert(!/NaN|undefined|Infinity/.test(['#ivNextRead','#ivGoalRead','#ivGoalPlot','#ivPastRead','#ivPastPlot','#ivTaxRead','#ivMixRead'].map(q=>$(q).innerHTML).join('')))
for(const n of ['0','','-4','1e12','x'])for(const id of ['ivStock','ivBond','ivTarget','ivFresh','ivCushion','ivDebt']){$('#'+id).value=n;drawMix();drawNext();steady()}
for(const [id,v] of [['ivGoalParam0','25'],['ivGoalParam1','1'],['ivGoalParam2','0'],['ivGoalParam3','2'],['ivPastParam0','0'],['ivPastParam1','30'],['ivPastParam1','1'],['ivPastParam0','100'],['ivTaxParam0','40'],['ivTaxParam1','0']]){$('#'+id).value=v;$('#'+id).oninput();steady()}
`)
run('play-the-flute-i',`
assert.equal(table.length,37)
const page=fs.readFileSync('dist/play-the-flute-i.html','utf8'),rows=[...page.matchAll(/<tr><th>([A-G][^<]*[4-7])<\\/th><td>([^<]*)<\\/td><td>([^<]*)<\\/td><\\/tr>/g)].filter(m=>/[–]|1 2 3/.test(m[2])||m[2].includes('–'))
const cell=(keys,hand)=>{const f=[1,2,3].map(i=>keys.includes(hand+i)?i:'–').join(' '),end={G:'G♯',E:'E♭',Cs:'C♯',C:'C',X1:'trill 1',X2:'trill 2'};return (hand==='L'&&keys.includes('T')?'T ':'')+f+keys.filter(k=>hand==='L'?k==='G':['E','Cs','C','X1','X2'].includes(k)).map(k=>' '+end[k]).join('')}
const seen=rows.map(m=>[m[1],m[2],m[3]]),want=table.map((k,i)=>[label(60+i),cell(k,'L'),cell(k,'R')])
for(const r of want)assert(seen.some(s=>s.join()===r.join()),r.join())
// From E5 to C sharp 6 the first-octave fingerings return.
for(let n=76;n<=85;n++)assert(same(table[n-60],table[n-72]),label(n))
const N=s=>{const m=/([A-G]♯?)(\\d)/.exec(s);return names.indexOf(m[1])+12*(+m[2]+1)}
for(const [to,from,lift,add] of [['D6','G5','L1',''],['D♯6','D♯4','','G'],['E6','E5','L3',''],['F6','F5','L2',''],['F♯6','F♯5','L2',''],['G6','G5','T',''],['G♯6','G♯5','T L1',''],['A6','A5','L1','R1'],['A♯6','A♯5','L1 E','X1'],['B6','B5','E','L3 X2'],['C7','G♯5','T E','R1']]){
 const keys=[...table[N(from)-60].filter(k=>!lift.split(' ').includes(k)),...add.split(' ').filter(Boolean)];assert(same(keys,table[N(to)-60]),to)
}
for(const rate of [44100,48000])for(let n=59;n<=96;n++)for(const off of [-30,0,30]){
 const f=pitchOf(n+off/100),x=Float32Array.from({length:4096},(_,i)=>.2*(Math.sin(2*Math.PI*f*i/rate)+.6*Math.sin(4*Math.PI*f*i/rate+1)+.3*Math.sin(6*Math.PI*f*i/rate+2)))
 const h=hear(x,rate);if(n===59)continue
 const r=nameOf(h);assert(r.n===n&&Math.abs(r.cents-off)<=4,label(n)+' '+off+' '+JSON.stringify(r))
}
assert.equal(hear(new Float32Array(4096),48000),null)
assert(judge(70,['t','L1','E']).right);assert(judge(70,['T','L1','R1','E']).right);assert(!judge(71,['L1','E']).right);assert(judge(71,['L1','E']).text.includes('left thumb'))
assert.equal(clean('x'),'0'.repeat(37));keepMarks('1'.repeat(37));assert($('#flGridRead').textContent.includes('All 37'))
`)
run('make-a-speaker',`
// The flux through a ring must change along the axis exactly as fast as field leaves through its side.
const thru=(b,z)=>{let s=0;for(let i=0;i<400;i++){const r=b*(i+.5)/400;s+=2*Math.PI*r*magnet(.01,.02,1.31,r,z).up*b/400}return s}
for(const [b,z] of [[.012,.001],[.015,.004],[.02,-.003]])assert(Math.abs((thru(b,z-5e-5)-thru(b,z+5e-5))/1e-4-2*Math.PI*b*magnet(.01,.02,1.31,b,z).out)<.0003)
const axis=z=>1.31/2*((z+.02)/Math.hypot(.01,z+.02)-z/Math.hypot(.01,z));assert(Math.abs(magnet(.01,.02,1.31,1e-7,.003,64).up/axis(.003)-1)<1e-4)
const c=plan(1,148,23);assert.equal(c.layers,4);assert(c.ohms>6&&c.ohms<7);assert(c.length+spare<15);assert(push(c,0)>=.98*Math.max(...[-4,-2,1,2,4].map(h=>push(c,h))));assert(push(c,-15)<0);assert(Math.min(push(c,2),push(c,-2))>.85*push(c,0))
assert(push(plan(1,148,21),0)>push(c,0));assert(Math.abs(1.5/c.ohms*push(c,0)-.6)<.05);assert(edge(100,.4)>edge(100,.2)+5)
for(const f of steps){const x=Float32Array.from({length:8192},(_,i)=>.1*Math.sin(2*Math.PI*f*i/48000+1)+.05*Math.sin(2*Math.PI*f*1.4*i/48000));assert(Math.abs(tone(x,f,48000)-.1)<.008,String(f))}
for(const h of [-20,-10,0,15]){$('#spkHeightVarsParam0').value=h;$('#spkHeightVarsParam0').oninput();assert(!/NaN|undefined/.test($('#spkHeight').innerHTML+$('#spkHeightRead').textContent))}
kept[0]=steps.map(()=>-50);kept[1]=steps.map(f=>f<=350?-44:-50);assert(compare().includes('6 dB stronger up to 350 Hz and about the same'));drawRuns();assert(!/NaN/.test($('#spkRuns').innerHTML))
`)
// Three case studies: the Setun, the Flash Crash of 2010 and GPT-1.
run('setun-computer',activityTools+`
adjust('setunValue',25);reports('setunRead','Digits 0 0 + 0 − +');$('#setunFlip').onclick();reports('setunRead','= −25')
for(let n=-364;n<=364;n+=7){const t=trits(n);assert.equal(t.reduce((s,d)=>3*s+d,0),n);assert(Math.abs(t[5])<=1);assert.equal((n-t[5])%3===0,true)}
press('setunRule',0);adjust('setunRangeParam0',6);reports('setunPartsRead','base three needs 39 parts and base two 40');press('setunRule',1);reports('setunPartsRead','base two needs 20 parts and base three 26')
for(let i=0;i<30&&!$('#setunStep').disabled;i++)$('#setunStep').onclick()
reports('setunStackRead','stops with 25');reports('setunStackRead','At most 2');$('#setunAgain').onclick();reports('setunStackRead','Both stacks are empty')
`)
run('flash-crash-2010',activityTools+`
for(const [a,b] of [[2,0],[20,15],[9,10],[9,6]]){const s=run(a,b);assert(Math.abs(s.reduce((x,y)=>x+y,0)-75000)<1e-6)}
adjust('flashVarsParam1',12);reports('flashRead','= 1.17. The echoes grow');adjust('flashVarsParam0',4);reports('flashRead','the rate settles');press('flashRule',1);reports('flashRead','300 minutes')
reports('flashFill','$39.82');adjust('flashBookParam1',10);reports('flashFill','$7.84');reports('flashFill','placeholder');press('flashOrder',1);reports('flashFill','2,600 shares remain');press('flashOrder',2);reports('flashFill','2,400 shares remain')
for(const v of [500,6000])for(const d of [5,100]){adjust('flashBookParam0',v);adjust('flashBookParam1',d);assert(!/NaN/.test($('#flashFill').textContent))}
`)
run('gpt-1',activityTools+`
words.forEach((w,i)=>{press('gptWord',i);$('#gptAll').onclick();assert.equal(joins[w].at(-1)[2].replaceAll(' · ',''),w+'▪')});reports('gptPieces','3 tokens')
reports('gptCount','116,534,784 parameters, the size of GPT-1');adjust('gptSizeParam0',24);reports('gptCount','201,589,248')
reports('gptFirst','All four');on[1]=true;judge();reports('gptFirst','GPT-1');on[3]=true;judge();reports('gptFirst','None of the four');on.fill(false);judge();reports('gptFirst','at least one')
`)
run('kamchatka-earthquake-2025',`
assert.equal(round(mw(moment(520,140,7.8,40)),2),round(8.84,2));assert.equal(round(mw(10**(1.5*8.8+9.1)),2),round(8.8,2))
const reach=(d,m)=>{top=d;mu=m;floor();return Number($('#kamFloorRead').textContent.match(/about ([0-9.]+) m high/)[1])}
assert(reach(1,20)>2*reach(25,60));for(const d of [1,30])for(const m of [15,75])assert(reach(d,m)>0)
for(const right of [0,2,2,1]){for(let i=0;i<3;i++){$$('#kamDeskPick button')[i].onclick();assert.equal($('#kamDeskRead').textContent.startsWith('Yes.'),i===right)}$('#kamDeskNext').onclick()}
`)
run('tornado-outbreak-december-2021',`
const free=(T,d,l)=>{const r=lift(T,d,l);return r.free??99}
assert(lift(25.6,19,17.5).free>2.3);assert(lift(23,20,15.5).free<1.9);assert.equal(lift(8,2,5).energy,0);assert(free(25.6,21,17.5)<free(27.6,19,17.5))
for(const [T,d,l] of [[0,24,0],[32,-5,22],[32,24,0]]){lidDraw(T,d,l);assert(!/NaN|Infinity|null/.test($('#torLid').innerHTML+$('#torLidRead').textContent))}
hodo(20.5,160,235,22);assert($('#torHodoRead').textContent.includes('210 m²/s²'));hodo(31,160,235,22);assert($('#torHodoRead').textContent.includes('383 m²/s²'));hodo(31,200,200,22);assert($('#torHodoRead').textContent.includes(' 0 m²/s²'))
assert.equal(Math.round(at(fuel,20.98)),1200);assert.equal(at(spin,24),null);assert.equal(at(fuel,14),null);for(let t=14;t<=25.5;t+=.05)ride(t)
extra=0;rate(230);assert($('#torRateRead').textContent.includes('at least 170 miles per hour, EF4'));extra=1;rate(230);assert($('#torRateRead').textContent.includes('at least 210 miles per hour, EF5'));rate(80);assert($('#torRateRead').textContent.startsWith('Everything stands'))
`)
run('build-a-radio-antenna',`
// Two square turns far apart act like two small magnets, and one turn agrees with the standard formula for a square loop.
assert(Math.abs(pair(.4,4)/(mu*.16**2/(2*Math.PI*64))-1)<.03);assert(Math.abs(4*(sides(.4,thin)-sides(.4,.4))/(2*mu*.4/Math.PI*(Math.log(.4/thin)-.774))-1)<.002)
assert(Math.abs(both(98)-1.454)<.001);assert(both(88)>both(108));assert(Math.abs(reach(150,2)-56.3)<.2)
let far=0;for(let x=0;x<=90;x+=5)for(let t=0;t<=90;t+=5)for(let k=0;k<3;k++){const p=caught(x,t,k);assert(p>=0&&p<=1+1e-9);far=Math.max(far,p)}
assert(far>.999);assert.equal(caught(0,0,0),0);assert(caught(90,0,1)<1e-9&&caught(0,90,1)>.999&&caught(90,0,0)>.999)
const own=span(0,40,17);assert(own.low<560&&own.high>1600);assert(own.wire>27&&own.wire<29);assert(span(0,40,20).low<own.low&&span(0,40,20).high<own.high);assert(own.high/own.low>span(1,40,17).high/span(1,40,17).low)
const best=Array.from({length:37},(_,i)=>i*5).filter(a=>loopHears(a,105)>8*loopHears(a,35));assert(best.length&&!best.includes(105))
for(const [id,vals] of [['antCutVarsParam0',[76,98,170]],['antTurnA',[0,45,90]],['antTiltA',[0,45,90]],['antHighVarsParam0',[30,500]],['antHighVarsParam1',[1,20]],['antSide',[25,60]],['antTurns',[8,36]],['antNullVarsParam0',[0,105,125,180]]])for(const v of vals){$('#'+id).value=v;$('#'+id).oninput();for(const s of ['Cut','Turn','High','Loop','Null'])assert(!/NaN|undefined|Infinity/.test($('#ant'+s).innerHTML+$('#ant'+s+'Read').innerHTML),id+' '+v)}
$('#antNullVarsParam0').value=125;$('#antNullVarsParam0').oninput();assert($('#antNullRead').innerHTML.includes('Borla stands alone'))
`)
run('create-a-dynamo',`
const plain4=peakVolts(250,3,300);assert(plain4>5&&plain4<5.4);assert(Math.abs(peakVolts(250,3,600)-2*plain4)<1e-9);assert(peakVolts(250,6,300)<plain4)
assert(4*(coil(250).length+spare)<100);assert(Math.abs(4*coil(250).ohms-17)<.5);assert(coil(250).outside<34)
// Magnets behind the coils give no voltage. A quarter of a cycle later the flux is zero.
const s=shape(250,3);assert(Math.abs(s.slope[0])<1e-9&&Math.abs(s.row[6])<1e-3*s.row[0]&&Math.abs(s.row[12]+s.row[0])<1e-3*s.row[0]);assert(s.slope[6]>.98*s.peak)
for(const p of [5,10,20,45])for(let i=0;i<curve(p).length;i++)assert(curve(p)[i]*i*fine<16/27)
for(const wind of [2,4,8])for(let l=0;l<5;l++){
 const w=settle(wind,l,20),g=give(w,l,l===4);assert(w>0&&g.used<.2*inWind(wind));if(l)assert(w<=settle(wind,0,20))
 if(w>5)assert(torque(wind,w,20)*w>=g.taken-1e-6)
}
assert(settle(8,0,20)*tip*3.6>90&&settle(8,0,20)*tip*3.6<110);assert(give(settle(8,0,20),0).peak<30);assert(settle(4,3,20)<settle(4,1,20))
const put=(f,n,v)=>{$('#dyoFps').value=f;$('#dyoFrames').value=n;$('#dyoVolts').value=v;check();return $('#dyoCheckRead').textContent}
assert(put(240,48,4).includes('300 turns')&&put(240,48,4).includes('good machine'));assert(put(240,48,2.4).includes('turned over'));assert(put(240,0,2).includes('above zero'));assert(put('',48,2).includes('above zero'));assert(put(240,48,0).includes('break'))
for(let a=0;a<=90;a+=15){angle=a;drawTurn();assert(!/NaN|undefined/.test($('#dyoTurn').innerHTML))}
`)
run('prompt-ai-models',`
const text=compose(start);assert(text.startsWith('TASK\\nWrite an email'));assert(text.includes('</notes>\\nUse only these facts'));assert.equal(remarks(start).length,0)
assert.equal(library.find(p=>p.id==='prompt').kind,'tutorial')
const shown=fs.readFileSync('dist/prompt-ai-models.html','utf8').match(/data-fill="prompt">([^]*?)<\\/var>/)[1].replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&');assert.equal(shown,text)
assert.equal(compose({task:'List three rivers.',missing:'mark'}),'TASK\\nList three rivers.');assert.equal(compose({missing:'ask'}),'')
assert(remarks({task:'Can you make it short?',missing:'mark'}).join(' ').includes('“short”'))
for(let i=0;i<cases.length;i++){ask(i);cases[i][1].forEach((_,k)=>{$('#prPick'+k).onclick();assert.equal($('#prGapRead').textContent.startsWith('Yes.'),k===cases[i][2])})}
`)
run('design-your-logo',`
assert.equal(pieces(sample).length,5);assert(valid(sample));assert(!valid({...sample,offset:40}));assert(!valid({...sample,width:48,cuts:6})||pieces({...sample,width:48,cuts:6}).length===7)
assert(verdict(sample).startsWith('The crescent is 120 units'));assert(verdict({...sample,width:16}).includes('holds at 32'));assert(verdict({...sample,width:32}).includes('even in the smallest'))
assert.equal(contrast('#000000','#ffffff'),21);assert(contrast('#8a3b12','#fff6e9')>4.5);assert(contrast('#fff6e9','#1d2433')>4.5)
for(const inner of [260,320,380])for(let offset=40;offset<=120;offset+=2)for(const width of [4,14,48])for(let cuts=0;cuts<=6;cuts++){const o={inner,offset,width,cuts};if(valid(o))assert(!/NaN|undefined/.test(file(o,'#000')),JSON.stringify(o))}
`)
// Toki Pona and work ethic
run('toki-pona-101',activityTools+`
const lesson=fs.readFileSync('dist/toki-pona-101.html','utf8'),plainText=s=>s.replace(/<[^>]*>/g,'').replace(/&[a-z]+;/g,' ')
assert.equal(Object.keys(gloss).length,129);assert.deepEqual(Object.keys(gloss),Object.keys(full));assert.deepEqual(Object.keys(gloss).sort(),Object.keys(shapes).sort())
for(const [w,m] of Object.entries(full)){assert(!beats(w).error,w);assert(lesson.includes('<td lang="tok">'+w+'</td><td>'+m+'</td>'),w);assert(lesson.includes('<td lang="tok">'+w+'</td><td>'+gloss[w].replace(/[()]/g,'')+'</td>'),w)}
for(const w of ['wuli','jita','tito','awo','anna','anma','kaos','plani','soweliz','pam',''])assert(beats(w).error,w)
assert.equal(beats('soweli').say,'SO-we-li');assert.equal(beats('ante').say,'AN-te');assert.equal(beats('ana').say,'A-na')
for(let n=0;n<=400;n++)assert.equal(numberWords(n).split(' ').reduce((t,w)=>t+worth[w],0),n)
assert.equal(numberWords(78),'mute mute mute luka luka luka tu wan')
let seen=0
for(const m of lesson.matchAll(/<(em|td|span|p)( lang="tok"[^>]*)>(.*?)<\\/\\1>/g)){
 const s=plainText(m[3]);if(/^(li|e|pi|la|o)$/.test(s)||/ la$/.test(s)||['ona mute','mi tawa e supa'].includes(s))continue
 const r=read(s);seen++
 if(m[2].includes('tkBad'))assert(r.notes.length,s);else assert.deepEqual(r.notes,[],s)
}
assert(seen>400)
const kinds=s=>read(s).sentences.map(p=>p.map(x=>x[0]))
assert.deepEqual(kinds('mi moku e kili.'),[['subject','verb','object']])
assert.deepEqual(kinds('sina wile ala wile moku?'),[['subject','preverb','verb']])
assert.deepEqual(kinds('mi pana e lipu tawa sina'),[['subject','verb','object','preposition']])
assert.deepEqual(kinds('jan Mina o, kama tawa tomo mi!'),[['addressed','command','predicate','preposition']])
assert.deepEqual(kinds('tenpo pini la mi lukin e waso'),[['context','subject','verb','object']])
assert.deepEqual(kinds('mi sona e ni: sina pona.'),[['subject','verb','object'],['subject','predicate']])
for(const s of ['','li','e','pi','la','o','mi la','la la','mi e','o o','pi pi pi','mi li li','??','anu en','mi wile ala','Zzz li pona','<b>'])assert(!/undefined|NaN/.test(JSON.stringify(read(s))),s)
const says=(s,t)=>{$('#tkLine').value=s;$('#tkLine').oninput();assert($('#tkNotes').innerHTML.includes(t),s+' '+$('#tkNotes').innerHTML)}
says('mi li pona','leave li out');says('ona pona','needs li');says('tomo pi mi','Only one word follows pi');says('mi moku e kili en pan','write e again');says('mi wile kafe','not in this lesson');says('mi moku e kili','No problem')
says('<img src=x>','not in this lesson');assert(!$('#tkParts').innerHTML.includes('<img'))
for(let i=0;i<samples.length;i++){press('tkTry',i);assert.equal($('#tkLine').value,samples[i])}
for(const r of riddles){assert.deepEqual(read(r[0]).notes,[]);for(let i=0;i<3;i++){press('tkChoices',i);reports('tkRiddleRead',i===r[2]?'Yes.':'Not that one.')}$('#tkNext').onclick()}
for(const i of [0,1,2,3])for(const j of [0,1,2,3])for(const k of [0,1,2,3]){$('#tkHead').value=i;$('#tkOne').value=j;$('#tkTwo').value=k;$('#tkTwo').onchange();assert(!/undefined/.test($('#tkGroup').innerHTML))}
for(const [v,t] of [['7','luka tu.'],['0','ala'],['',"Enter a whole"],['401','Enter a whole'],['2.5','Enter a whole']]){$('#tkNumber').value=v;$('#tkNumber').oninput();reports('tkNumberRead',t)}
$('#tkText').value='jan Mina li pona';$('#tkText').oninput();assert.equal($('#tkSigns').innerHTML.match(/<svg/g).length,7)
$('#tkText').value='jan Robin';$('#tkText').oninput();reports('tkSignsRead','No character for Robin')
for(const [q,w] of [['water','telo'],['TELO','telo'],['friend','pona'],['raccoon','kijetesantakalu']]){$('#tkFind').value=q;$('#tkFind').oninput();assert($('#tkFound').innerHTML.includes('>'+w+'<'),q)}
$('#tkFind').value='zzz';$('#tkFind').oninput();reports('tkFindRead','No word fits')
`)
run('learn-toki-pona',`
assert.equal(deck.length,129)
const taught=fs.readFileSync('dist/toki-pona-101.html','utf8')
let last=-1
for(const [w] of deck){const at=taught.indexOf('<td lang="tok">'+w+'</td>',last+1);assert(at>last,w);last=at}
assert.deepEqual([41,42,77,78,106,107].map(i=>deck[i][0]),['jaki','mama','unpa','lon','monsuta','taso'])
let s=fresh(),most=0
for(let d=0;d<60;d++){
 addWords(s,5,d);const q=waiting(s,d);most=Math.max(most,q.length)
 if(d===7)assert(q.length>=15&&q.length<=25,String(q.length))
 for(const i of q){assert(s.cards[i][1]<=d);answer(s,i,true,d)}
 assert.equal(waiting(s,d).length,0)
 if(d===25)assert.equal(Object.keys(s.cards).length,129)
}
assert(most>=25&&most<=32,String(most))
s=addWords(fresh(),2,5);answer(s,0,false,5);assert.deepEqual(waiting(s,5),[1,0]);assert.deepEqual(s.cards[0],[0,5,1]);answer(s,0,true,5);assert.deepEqual(s.cards[0],[1,6,0])
for(const t of ['','{','null','[]','{"cards":null}'])assert.deepEqual(clean(t),fresh())
assert.deepEqual(clean('{"cards":{"3":[2,9,0],"900":[1,1,0],"4":[9,1,0],"5":"x"}}'),{cards:{3:[2,9,0]}})
assert(report(fresh(),1).includes('first five'))
for(const n of ['Mina','Kanata','Inli','Lopin','Towano','An'])assert(fits(n),n)
for(const n of ['Robin','Anna','Tina','Wolo','Maia','Tom'])assert(!fits(n),n)
$('#ltMore').onclick();assert($('#ltCard').innerHTML.includes('mi'));$('#ltShow').onclick();assert($('#ltCard').innerHTML.includes('I, we'));$('#ltYes').onclick();assert($('#ltRead').textContent.startsWith('4 cards'));$('#ltShow').onclick();$('#ltNo').onclick();assert($('#ltRead').textContent.startsWith('4 cards'))
$('#ltReset').onclick();assert($('#ltRead').textContent.startsWith('4'));$('#ltReset').onclick();assert($('#ltRead').textContent.startsWith('No words'))
$('#ltName').value='robin <b>';$('#ltName').oninput();assert($('#ltFit').textContent.includes('does not follow'))
`)
run('build-work-ethic',`
assert.deepEqual(pairs('60 150\\n x \\n30, 40\\n5\\n0 9\\n10.5 21'),[[60,150],[30,40],[10.5,21]])
const own=pairs('60 150\\n30 40\\n45 60\\n20 30\\n90 120\\n15 15'),c=correction(own)
assert(Math.abs(c.middle-4/3)<1e-9);assert.equal(c.most,2.5);assert.equal(correction([]),null)
assert(advice(own,60).includes('plan 80'));assert(advice(own,60).includes('promise 150'));assert(advice([[60,30]],60).includes('plan 60'));assert(advice([],60).includes('at least one line'))
const list=k=>k.split('').map(x=>({what:'a',whom:'',by:'',state:({o:'open',k:'kept',m:'moved',l:'late',d:'dropped'})[x]}))
assert(verdict([]).startsWith('No promises'));assert(verdict(list('oo')).includes('2 promises are open'));assert(verdict(list('kkkl')).includes('surprises first'));assert(verdict(list('kmmmk')).includes('estimates longer'));assert(verdict(list('kkkkkl')).includes('in common'));assert(verdict(list('kkd')).includes('Nobody was left'))
assert.deepEqual(clean('[{"what":"a","whom":"b","by":"c","state":"kept"},{"what":"a"},null]'),[{what:'a',whom:'b',by:'c',state:'kept'}]);assert.deepEqual(clean('{'),[])
$('#weAdd').onclick();assert($('#weRead').textContent.includes('first'))
$('#weWhat').value='<b>send';$('#weWhom').value='Lin';$('#weBy').value='noon';$('#weAdd').onclick();assert($('#weRows').innerHTML.includes('&lt;b&gt;send'));assert($('#weRows').innerHTML.includes('for Lin, by noon'))
$('#weState0').value='kept';$('#weState0').onchange();assert($('#weRead').textContent.includes('kept 1'));$('#weClear').onclick();assert($('#weRead').textContent.startsWith('No promises'))
const got={};fill=(k,v)=>{got[k]=v};$('#wfPlan').value=' i can come at six. ';$('#wfPlan').oninput();assert.equal(got.plan,'I can come at six')
`)
// End of Toki Pona and work ethic
// Creating a Video Game and Create a Video Game in Bevy
run('creating-a-video-game',activityTools+`
assert(fightsFor(50,20).every((n,i,a)=>!i||n>a[i-1]));assert(fightsFor(30,30).every(n=>Math.abs(n-5)<1e-9))
adjust('gdMoveVarsParam0',10);reports('gdMoveRead','dominant strategy')
assert.equal(hours(10,20,320),660);reports('gdScopeRead','660 hours')
const at=s=>s.split('/').join('').padEnd(96,'#')
assert.equal(judge(at('SG..........')).steps,1);assert.equal(judge(at('S.K.D.G.....')).steps,6);assert(judge(at('S.D.K.G.....')).text.includes('soft lock'));assert.equal(judge(at('S.#.G.......')).steps,-1);assert(judge(board).steps>0)
press('gdOrder',0);assert.equal(greet({promised:true,ember:true,lit:false},false),'ember');assert.equal(greet({promised:true,ember:true,lit:false},true),'promised')
state='Explore';step(2);assert.equal(state,'Battle');step(0);assert.equal(state,'Battle');step(4);assert.equal(state,'Explore')
assert.deepEqual(walked(60,3),[360,360]);assert.deepEqual(walked(120,1),[240,120])
assert.deepEqual(query([1,0,0,1,0,0],[0,0,0,0,0,0]),['Honey']);assert.deepEqual(query([0,0,0,0,1,0],[0,0,1,0,0,0]),['Oda','Lantern'])
reports('gdGridRead','Place 220');reports('gdGridRead','the start')
assert(overlap([0,0,10,10],[9,9,5,5]).every(Boolean));assert(!overlap([0,0,10,10],[10,0,5,5]).every(Boolean))
let seed=7;const steady=()=>(seed=(seed*16807)%2147483647)/2147483647
const rush=many({hp:20,attack:5,honey:1,plan:0},4000,steady).rate,strong=many({hp:25,attack:8,honey:1,plan:0},4000,steady).rate,wise=many({hp:25,attack:8,honey:1,plan:1},4000,steady).rate
assert(rush<5,rush);assert(strong>10&&strong<80,strong);assert(wise>90,wise)
for(const [i,v] of [90,3,207,3,5,16,1770].entries()){$('#gdPracticeAns'+i).value=String(v);$('#gdPracticeTest'+i).onclick();reports('gdPracticeMsg'+i,'Correct')}
endpoints()
`)
run('create-a-video-game-in-bevy',`
const read=n=>()=>n;const q=newGame(read(.5))
assert.equal(damage(1,9,-1),1);assert.equal(guarded(15),5);assert.equal(guarded(4),2)
const go=s=>{for(const k of s)q.press({l:'left',r:'right',u:'up',d:'down',o:'ok',b:'bag'}[k])}
go('dd');assert.deepEqual(q.bag,[['h',1]]);go('uulluuuuuro');assert.equal(q.screen,'talk');go('oo');assert(q.promised);assert.equal(q.bag[0][1],2)
go('o');assert.equal(q.screen,'explore');go('dddddrrrrrrrrrruuullo');assert.equal(q.screen,'battle')
for(let i=0;i<40&&q.screen==='battle';i++)go('o')
assert.equal(q.screen,'explore');assert.equal(q.hero.xp,4);assert(q.hero.hp>0)
const image=png(sheetPixels(TILES),128,32);assert.deepEqual([...image.slice(0,4)],[137,80,78,71]);assert.equal(TILES.length,16);assert(TILES.every(t=>t.length===256))
assert.equal(crc(new TextEncoder().encode('123456789')),0xcbf43926)
const files=project();assert.equal(files.length,10);const pack=zip(files);assert.deepEqual([...pack.slice(0,4)],[80,75,3,4])
$('#bvZip').onclick();assert($('#bvZipRead').textContent.includes('kilobytes'));$('#bvSave').onclick()
$('#bvRestart').onclick();assert($('#bvSay').textContent.includes('HP 20/20'))
`)
run('make-a-gui-with-iced-and-rust',`
let q=start();for(const m of [['Typed','  '],['Add'],['Typed',' Call Ana '],['Add']])q=update(q,m)
assert.deepEqual(q.items.map(i=>i.id),[0,1,2,3]);assert.equal(q.items[3].label,'Call Ana');assert.equal(q.draft,'')
q=update(q,['Remove',1]);q=update(q,['Toggle',3,true]);q=update(q,['Show','Open']);assert.deepEqual(seen(q).map(i=>i.id),[2]);assert.equal(q.items.length,3)
q=update(q,['ClearDone']);assert.deepEqual(q.items.map(i=>i.id),[2]);assert.equal(written(['Toggle',2,true]),'Toggle(2, true)');assert.equal(written(['Typed','a"b']),'Typed("a\\\\"b")')
send(['Typed','x']);send(['Add']);assert.equal($('#icMessage').textContent,'Add');assert($('#icState').textContent.includes('"x"'));assert.equal($('#icLeft').textContent,'3 left')
assert(layout(true,12,20).every(p=>p.box===352&&p.button===384));assert.notEqual(layout(false,12,20)[0].button,layout(false,12,20)[1].button)
assert.equal(compare('  a\\r\\n\\nb','a\\nb\\n'),null);assert.deepEqual(compare('a\\nc','a\\nb'),{line:2,mine:'c',ours:'b'});assert.equal(compare('a','a\\nb').ours,'b')
assert.equal(STAGES.length,9)
// Every stage can be put together from the blocks on the page. The program itself was compiled with Cargo.
const page=require('fs').readFileSync('dist/make-a-gui-with-iced-and-rust.html','utf8'),plain=s=>s.replace(/<[^>]*>/g,'').replace(/&#10;/g,'\\n').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#x27;|&#39;/g,"'").replace(/&amp;/g,'&')
for(const m of page.matchAll(/id="(ic[A-Z]\\w*)"[^>]*>(?:(?!id=")[^])*?<code[^>]*>([^]*?)<\\/code>/g))$('#'+m[1]+' code').textContent=plain(m[2])
for(let i=0;i<9;i++){const t=stage(i);assert.equal(t.split('fn main()').length,2,String(i));assert.equal(t.split('fn view(').length,2);assert.equal(t.split('{').length,t.split('}').length);if(i>1)assert.equal(t.split('fn update(').length,2)}
assert(cargo(8).includes('serde_json')&&!cargo(6).includes('serde'));$('#icZip').onclick();assert($('#icCompareRead').textContent.includes('checklist.zip'))
$('#icPaste').value=stage(8);$('#icCompare').onclick();assert($('#icCompareRead').textContent.includes('No difference'))
`)
run('install-gentoo-linux',`
for(const d of ['sda','vda','nvme0n1','mmcblk0'])assert(goodDisk(d),d)
for(const d of ['','sda1','nvme0n1p2','/dev/sda','sda;reboot','loop0'])assert(!goodDisk(d),d)
assert.equal(diskName(' /dev/sdb '),'sdb');assert.equal(partBase('nvme0n1'),'nvme0n1p');assert.equal(partBase('sda'),'sda')
assert.deepEqual([[8,16],[64,16],[1,4],[32,12]].map(([r,t])=>jobCount(r,t)),[4,16,1,12])
assert.deepEqual([2,4,6,8,16,64,128].map(swapSize),[4,4,6,8,8,8,8])
assert(goodUser('larry'));assert(!goodUser('Larry'));assert(!goodUser('root'));assert(goodHost('tux-2'));assert(!goodHost('my pc'));assert(goodZone('America/Argentina/Salta'));assert(!goodZone('Etc/GMT-8'));assert(!goodZone('UTC'))
const got={},shown=k=>String(got[k]);fill=(k,v)=>{got[k]=v};read()
assert.equal(shown('disk'),'YOUR-DISK');assert.equal(shown('stage'),'desktop-openrc')
$('#glDisk').value='nvme1n1';$('#glInit').value='systemd';$('#glFirm').value='bios';$('#glCpu').value='intel';$('#glDisk').oninput()
assert.equal(shown('part'),'nvme1n1p');assert.equal(shown('profile'),'plasma/systemd');assert.equal(shown('bootdir'),'/boot');assert(shown('firmware').includes('intel-microcode'))
$('#glUse').value='text';$('#glUse').onchange();assert.equal(shown('stage'),'systemd')
$('#glUser').value='Bad Name';$('#glUser').oninput();assert.equal(shown('user'),'larry');assert($('#glRead').textContent.includes('username'))
$('#glDisk').value='sda1';$('#glDisk').oninput();assert.equal(shown('disk'),'YOUR-DISK')
`)
// The Engine and The Operating System
run('the-engine',activityTools+`
for(const q of ['turbofan','diesel'])assert(results(q).includes('the-engine.html'),q)
assert(Math.abs(ideal(11,1.3)-.513)<.001)
assert.equal(burn(12,1).eta>burn(12,4).eta,true)
assert(jet(.8,11,40,1700,9).sfc<jet(.8,11,40,1700,0).sfc)
for(let i=0;i<4;i++){press('egTorquePick',i);endpoints()}
for(let i=0;i<layouts.length;i++)press('egBalPick',i)
reports('egBalRead','V8')
$('#egJob8').onclick();reports('egBuildRead','Not yet')
for(const j of [0,1,2,3,4,5,6,7,8])$('#egJob'+j).onclick()
reports('egBuildRead','It runs');$('#egBuildReset').onclick()
for(let k=0;k<5;k++){for(const b of $$('#egFaultPick button'))b.onclick();$('#egFaultNext').onclick()}
$('#egCyclePlay').onclick();halt();endpoints()
`)
run('the-operating-system',activityTools+`
for(const q of ['kernel','UEFI'])assert(results(q).includes('the-operating-system.html'),q)
assert(share(0,10,1).silent>190&&share(1,1,2).silent===0&&share(1,10,2).silent>50&&share(2,50,5).silent===0)
for(let i=0;i<3;i++){press('osSchedRule',i);endpoints()}
for(let i=0;i<call.length;i++)$('#osCallNext').onclick()
for(let k=0;k<wishes.length;k++){for(const b of $$('#osRingPick button'))b.onclick();$('#osRingNext').onclick()}
$('#osLockA').onclick();$('#osLockB').onclick();$('#osLockA').onclick();$('#osLockB').onclick();reports('osLockRead','Deadlock')
press('osLockRule',1);for(let i=0;i<5;i++){$('#osLockA').onclick();$('#osLockB').onclick()}
for(let i=0;i<4;i++)$('#osLockB').onclick()
reports('osLockRead','Report is finished');reports('osLockRead','Backup is finished')
$('#osPageText').value='10000';$('#osPageText').oninput();reports('osPageRead','belongs to the kernel')
$('#osPageText').value='0x400FFFF0';$('#osPageText').oninput();reports('osPageRead','The entry is valid')
$('#osPageText').value='zz';$('#osPageText').oninput();reports('osPageRead','hexadecimal digits')
for(let i=0;i<2;i++){press('osCrashRule',i);endpoints();press('osBootPick',i);for(let k=0;k<7;k++)$('#osBootNext').onclick()}
$('#osHelloText').value='Hi';$('#osHelloText').oninput();const made=sector();assert.equal(made.b.length,512);assert.equal(made.b[25],72);assert.equal(made.b[511],0xAA)
const box=tar([['a.txt','Hello']]);assert.equal(box.length,2048);assert.equal(box[512],72)
`)
// End of these two
run('learn-to-fly-i',activityTools+`
for(const q of ['aileron','phugoid','airfoil'])assert(results(q).includes('learn-to-fly-i.html'),q)
endpoints()
`)
run('learn-to-fly-ii',activityTools+`
assert(results('homebuilt').includes('learn-to-fly-ii.html'))
for(let i=0;i<5;i++)$('#abBuild'+i).onclick()
for(let k=0;k<5;k++){for(const b of $$('#abCallPick button')){b.onclick();assert($('#abCallRead').textContent.length>40)}$('#abCallNext').onclick()}
endpoints()
$('#abAppReset').onclick();let n=0;while(!sim.over&&n++<9000)stepSim(sim,.02)
assert(sim.over&&/runway|Down|hard/i.test(verdict(sim)))
`)
run('learn-to-fly-iii',activityTools+`
assert(results('Tsiolkovsky').includes('learn-to-fly-iii.html'))
assert.equal(Math.round(circ(200)),7788)
for(const e of [4,16,100])assert(Math.abs(areaRatio(exitMach(e))-e)<1e-6)
const up=ascend(1.65,26,0,14);assert(up.why==='cut'&&up.pe>150&&up.left>5000)
assert.equal(ascend(2.4,26,0,14).why,'ground')
assert(payFor(9.4,3.2,.07,1)===0&&payFor(9.4,3.2,.07,2)>.029)
assert(steer(1.5,1.5,2).max<2&&steer(1,0,2).lost&&steer(1.5,1.5,14).lost)
const flat=enter(7800,1.5,370,0),lift=enter(7800,1.5,370,.3);assert(flat.peak>8&&lift.peak<3)
assert(Math.max(...burn(1,.7,20).map(p=>p[1]))>Math.max(...burn(1,.35,20).map(p=>p[1])))
for(let k=0;k<6;k++){for(const b of $$('#rkCountPick button'))b.onclick();$('#rkCountNext').onclick()}
for(const id of ['rkFuelPick','rkGrainPick','rkTankPick'])for(const b of $$('#'+id+' button'))b.onclick()
endpoints()
`)
run('learn-to-fly-v',activityTools+`
for(const q of ['boostback','contrails','Sabatier'])assert(results(q).includes('learn-to-fly-v.html'),q)
const ship=back(trips[0],0,760,0),home=back(trips[1],2400,300,0)
assert(Math.abs(ship.x-610)<1&&ship.fuel>9000&&Math.abs(home.x)<1&&home.fuel>7000)
assert(back(trips[0],0,0,0).heat>2.5*ship.heat)
for(const [n,p] of [[1,1],[3,1],[3,.8]]){const h=start(p,{n});assert(drop(x=>x<=h?p:0,{n}).v<1);assert(drop(x=>x<=h-50?p:0,{n}).v>30)}
const hand={x:-110,h:2400,u:10,v:-190,fuel:8000,tilt:0,want:0,power:0,over:false};let lit=false
while(!hand.over){const n=needed(hand);if(n>=75)lit=true;hand.power=lit?n<36?0:Math.max(40,Math.min(100,n)):0;const lean=lit?Math.max(-8,Math.min(8,-(hand.x*.045+hand.u*.62)*3)):0;hand.want=hand.h<60?Math.max(-4,Math.min(4,lean)):lean;stepFly(hand,.02)}
assert(judge(hand).startsWith('Landed'),judge(hand))
assert(ram(3,2200)>700&&ram(7,2200)===0&&scram(10)>400)
assert(haul(30,6,300,30).load>haul(3,6,300,30).load&&haul(30,6,300,30).load>haul(80,6,300,30).load)
assert(Math.abs(turning(208,3000,.9).pull-9)<.1&&nose(.25,0,0,.02).at(-1)[1]>25&&Math.abs(nose(.25,3,2,.02).at(-1)[1])<.1&&nose(.1,3,2,.1).length<400)
for(const id of ['ruBackPick','ruLightPick','ruCarbonPick','ruSpinPick'])for(const b of $$('#'+id+' button'))b.onclick()
for(let k=0;k<6;k++){for(const b of $$('#ruGoPick button')){b.onclick();assert($('#ruGoRead').textContent.length>40)}$('#ruGoNext').onclick()}
endpoints()
`)
run('learn-to-fly-iv',activityTools+`
for(const q of ['Apollo','free return'])assert(results(q).includes('learn-to-fly-iv.html'),q)
for(const e of [0,.3,.95])for(const M of [0,1,3,6]){const {E}=kepler(M,e);assert(Math.abs(E-e*Math.sin(E)-M)<1e-8)}
const loop=coast(10958,-131.91);assert(loop.near>300&&loop.near<600&&loop.dive>5&&loop.dive<8)
assert.equal(coast(10957,-131.91).end,'moon')
assert(altitude(3000,1000).gap>2500&&altitude(3000,3500).gap<150)
assert(track(300,30,3).sx<300)
const plan=descend(900,45000);assert(plan.sat===0&&plan.h>100&&plan.dv>1900&&plan.dv<2100)
assert(descend(400,45000).sat>0)
for(const id of ['mnScalePick','mnTransPick','mnLinkPick','mnWorldsPick'])for(const b of $$('#'+id+' button'))b.onclick()
for(let k=0;k<8;k++){for(const b of $$('#mnConsolePick button'))b.onclick();$('#mnConsoleNext').onclick()}
endpoints()
// A simple pilot shows that the landing can be done within the limits.
resetSim();let n=0
while(!sim.over&&n++<9000){const s=sim,uw=Math.min(18,Math.sqrt(Math.max(0,.9*(570-s.x))));s.want=Math.round(Math.max(-20,Math.min(20,(s.u-uw)*6)));const vw=s.x<480?(s.h>35?-3:0):s.h>15?-3:-1.2;s.power=Math.round(100*s.m*Math.max(.3,1.622+.7*(vw-s.v))/Math.cos(s.tilt*rad)/45000);stepSim(s,.02)}
assert(verdict(sim).includes('The ship stands')&&sim.fuel>200)
`)
run('neural-networks',activityTools+`
// The stored file, checked field by field.
reports('mfRead','32 bytes, positions 240 to 271');reports('mfRead','Whole file 308 bytes');reports('mfRead','−2.5834, −3.3150, 1.4317, 2.6263');reports('mfDump','e8 00 00 00')
press('mfTensor',0);reports('mfRead','give 232');press('mfTensor',1);reports('mfRead','positions 8 to 239')
for(const [k,n] of [[2,32],[3,16],[4,16],[5,4]]){press('mfTensor',k);reports('mfRead',n+' bytes')}
reports('mfRead','positions 304 to 307');steps(3);$('#mfOwn').onclick();reports('mfRead','after 3 steps with seed 1')
$('#mfSave').onclick();assert.equal(saved.size,308)
// Rounding. The text quotes these results.
reports('qzRead','4 of 4 correct');adjust('qzB',2);reports('qzRead','4 of 4 correct');reports('qzRead','loss 0.0535 instead of 0.0053');reports('qzTable','0.191')
press('qzGroup',1);reports('qzTable','wrong');for(let b=3;b<=8;b++){adjust('qzB',b);reports('qzRead','4 of 4 correct')}
// Memory and speed.
reports('ldRead','Fits');reports('ldRead','128 KiB');reports('ldRead','6.2 tokens per second');press('ldBits',2);reports('ldRead','22.1 tokens per second')
adjust('ldSetParam0',128);reports('ldRead','cache need 21.3 GB');press('ldModel',2);reports('ldRead','Does not fit');reports('ldRead','320 KiB');press('ldModel',0);reports('ldRead','32 KiB')
reports('spRead','400 samples');adjust('spMs',100);reports('spRead','10 Hz apart')
// Rows of symbols.
reports('ctRead','“too”');reports('ctRead','0.1613');reports('ctRead','7 rows');reports('ctTable','0.398');reports('ctTable','0.192')
for(let i=0;i<5;i++)for(let k=0;k<3;k++)$('#ctF'+i).onclick()
reports('ctRead','0.1613');$('#ctF1').onclick();$('#ctF1').onclick();reports('ctRead','“to”')
// Word errors.
const wer=(a,b)=>{$('#weRef').value=a;$('#weHyp').value=b;$('#weHyp').oninput();return $('#weRead').innerHTML.match(/<b>(.*?)</)?.[1]}
reports('weRead','20.0%');assert.equal(wer('turn left at the old mill','Turn left at old bill.'),'33.3%');assert.equal(wer('stop','please stop it now'),'300.0%')
assert.equal(wer('a b c','a b c'),'0.0%');assert.equal(wer('a b c',''),'100.0%');assert.equal(wer('It’s 5 o’clock','it’s 5 o’clock'),'0.0%');wer('  ','x');reports('weRead','at least one word');assert.equal(wer('<b>x</b>','y'),'100.0%');assert(!$('#weTable').innerHTML.includes('<b>x'))
$('#weNorm').checked=false;assert.equal(wer('Stop','stop'),'100.0%')
reports('tsRead','aɪ r iː d ɪ t');press('tsTense',1);reports('tsRead','aɪ r ɛ d ɪ t');press('tsTune',1);adjust('tsR',1.8)
for(const [i,v] of [[0,'1.69'],[1,'5.89'],[2,'29.6']]){$('#vgTasksAns'+i).value=v;$('#vgTasksTest'+i).onclick();reports('vgTasksMsg'+i,'Correct')}
endpoints()
`)
// Story, marketing, work and flag lessons
run('the-marketing-scheme',activityTools+`
assert.equal(library.length>0,true)
adjust('mkMapVarsParam0',100);adjust('mkMapVarsParam1',0);reports('mkMapRead','wins 0 of 120');adjust('mkMapVarsParam0',62);adjust('mkMapVarsParam1',68);reports('mkMapRead','wins 38 of 120')
const run20=bass(.02,.4,10000,20),total=run20[19][2];assert(total<10000&&total>9000,String(total));assert(run20.every((r,i)=>!i||r[2]>=run20[i-1][2]))
const sold=worlds(.95,3),plain=worlds(0,3),average=a=>a.reduce((x,y)=>x+y[1],0)/a.length;assert(average(sold)>average(plain)+20)
for(const key of ['mkRoad','mkCopy','mkFair'])press(key+'Pick',0)
endpoints()
for(const q of ['advertising','word of mouth','CPM'])assert(results(q).includes('the-marketing-scheme.html'),q)
`)
run('storytelling-i',activityTools+`
for(let i=0;i<5;i++)$('#stStopNext').onclick();reports('stStopNote','Five sentences');press('stStopPick',1);reports('stStopNote','Sentence 1 of 5')
reports('stGapRead','beats 3 and 4');adjust('stGapVarsParam0',9);reports('stGapRead','At least one question')
// Every order that respects the causes can be completed, and a scene without its cause is refused.
press('stCardPick',1);reports('stCardRead','does not work yet');for(const i of [5,3,4,0,2,1])press('stCardPick',i);reports('stCardRead','Every scene has its cause')
const a=measure('She ran. “Stop!” he said. It was very late, and 3.5 miles remained. Why?');assert.deepEqual([a.total,a.lengths.length,a.extra.join()],[14,5,'very'],JSON.stringify(a))
assert.equal(measure('').lengths.length,0);assert.equal(measure(samples[0]).run,8);assert.equal(measure('The key was taken. The door was old.').passive,1)
assert.equal(wordsOf(pieces.map(p=>p[0]).join(' ')).length,35)
pieces.forEach((p,i)=>{if(!p[1])press('stCut',i)});reports('stCutRead','Every empty part is gone');press('stCut',1);reports('stCutRead','the reader needs')
press('stLinkPick',0);reports('stLinkRead','Yes.');press('stLinkPick',2);reports('stLinkRead','Not quite.')
press('stBenchPick',1);press('stBenchPick',2);reports('stBenchRead','Write or paste')
endpoints()
for(const q of ['creative writing','dialogue','suspense'])assert(results(q).includes('storytelling-i.html'),q)
`)
run('storytelling-ii',activityTools+`
for(let i=0;i<3;i++)$('#wbRipNext').onclick();reports('wbRipNote','Three steps out');press('wbRipWorld',2);reports('wbRipNote','fields')
adjust('wbPriceVarsParam0',.1);adjust('wbPriceVarsParam1',120);reports('wbPriceRead','Everything is spoken');adjust('wbPriceVarsParam0',40);reports('wbPriceRead','Nobody buys')
for(const from of [0,1]){const r=rainOn(9000,from),w=r.rain.slice(4,10).reduce((x,y)=>x+y),e=r.rain.slice(17,22).reduce((x,y)=>x+y);assert(from?e>w:w>e);assert(r.rain.reduce((x,y)=>x+y)<=900.01)}
// Every place drains to the sea, always downward, and no two seas are linked by one river.
height.forEach((h,k)=>{if(isSea(k))return;const p=runDown(k);assert(isSea(p[p.length-1]),String(k));for(let i=1;i<p.length;i++)assert(level[p[i]]<level[p[i-1]])})
assert(height.some((h,k)=>isLake(k)));assert.equal(load.reduce((a,n,k)=>a+(isSea(k)?n:0),0),height.filter(h=>h>0).length)
$('#wbFlowAll').onclick();reports('wbFlowRead','None of them divides')
assert.deepEqual(news(270,54,4).slice(0,2),[5,9]);const f=feed(3000,1.5,500);assert.equal(f.country,6000);assert.equal(feed(5000,1,500),null)
adjust('wbTimeVarsParam0',352);adjust('wbTimeVarsParam1',364);adjust('wbTimeVarsParam2',353);reports('wbTimeRead','All five hold');adjust('wbTimeVarsParam2',362);reports('wbTimeRead','All five hold');adjust('wbTimeVarsParam2',363);reports('wbTimeRead','1 of 5')
for(const i of [1,2,4,7])press('wbNeedPick',i);reports('wbNeedRead','These four are enough');press('wbNeedPick',0);reports('wbNeedRead','does not change')
for(const [i,v] of [[0,5],[1,18],[2,6000],[3,12.33]]){$('#wbPracticeAns'+i).value=String(v);$('#wbPracticeTest'+i).onclick();reports('wbPracticeMsg'+i,'Correct')}
endpoints()
for(const q of ['worldbuilding','plot hole','magic system'])assert(results(q).includes('storytelling-ii.html'),q)
`)
run('organization-and-execution',activityTools+`
press('ogTreePick',3);press('ogTreePick',2);press('ogTreePick',4);press('ogTreePick',5);reports('ogTreeRead','One hundred percent')
assert.equal(schedule(2,4,3).total,8);assert.equal(schedule(3,4,3).total,8);assert.equal(schedule(2,5,3).total,9);assert.equal(schedule(2,1,9).total,12);assert(schedule(2,1,9).slack[4]===0)
// Compare the slack with its definition, a delay that does not move the end.
for(const v of [[2,4,3],[5,2,4],[1,8,9]]){const s=schedule(...v),longer=schedule(v[0]+s.slack[1],v[1],v[2]);assert.equal(longer.total,s.total);assert.equal(schedule(v[0]+s.slack[1]+1,v[1],v[2]).total,s.total+1)}
const none=attempts(10,.1,0),wide=attempts(10,.6,1);assert.equal(none.length,2000);assert(wide[1000]>none[1000]+1);assert(wide.every((t,i)=>t>0&&(!i||t>=wide[i-1])))
const orders=[0,1,2].map(runPile);assert(orders[1].mean<=orders[0].mean&&orders[1].mean<=orders[2].mean);assert(orders[2].worst<=orders[0].worst&&orders[2].worst<=orders[1].worst)
const f=finish(3,10,0);assert.deepEqual(f.one,[10,20,30]);assert.deepEqual(f.turns,[28,29,30])
assert.equal(dayName(157),'6 June');assert.equal(dayName(31),'31 January');assert.equal(dayName(143),'23 May')
adjust('ogCopyVarsParam0',2);reports('ogCopyRead','1 in 80');adjust('ogCopyVarsParam1',1);reports('ogCopyRead','two places')
assert.equal(burst(0,4),1);assert(Math.abs(burst(4,4)-Math.exp(-1))<1e-12)
for(let i=0;i<4;i++)press('ogNamePick',i);reports('ogNameList','2025-12-04 lease draft.pdf')
for(const [i,v] of [[0,3],[1,32.8],[2,8.33],[3,8]]){$('#ogPracticeAns'+i).value=String(v);$('#ogPracticeTest'+i).onclick();reports('ogPracticeMsg'+i,'Correct')}
endpoints()
for(const q of ['time management','digital hoarding','Gantt'])assert(results(q).includes('organization-and-execution.html'),q)
`)
run('semiotics-and-vexillology',activityTools+`
assert.equal(round(apart('white','black'),1),round((1.05)/(light(dye.black)+.05),1));assert(apart('red','blue')<2&&apart('red','green')<2&&apart('white','yellow')<2&&apart('white','red')>4)
for(let i=0;i<5;i++)for(let k=0;k<4;k++){press('flGramFrame',i);press('flGramPict',k)}
for(let i=0;i<4;i++)press('flSeePair',i)
for(let i=0;i<6;i++)press('flTestPick',i)
for(let i=0;i<8;i++)press('flPartPick',i)
for(let i=0;i<16;i++)press('flPatPick',i)
for(let i=0;i<7;i++)press('flRatioPick',i)
// Every combination of pattern, charge, place and edge must give a drawing, a description and a judgment.
for(const pattern of Object.keys(words))for(const mark of Object.keys(figures))for(const place of Object.keys(places))for(const edge of ['none','white']){
 const f={pattern,colors:['blue','white','red'],charge:mark,tint:'yellow',place,edge},art=cloth(f)+blazon(f)+judge(f).flat().join(' ')
 assert(!/NaN|undefined|Infinity/.test(art),pattern+mark+place)
}
const has=(f,text)=>judge({edge:'none',charge:'none',...f}).some(r=>r[1].includes(text))
assert(has({pattern:'vtri',colors:['blue','yellow','red']},'Chad'));assert(has({pattern:'plain',colors:['white','red','red'],charge:'disc',tint:'red',place:'center'},'Japan'))
assert(has({pattern:'nordic',colors:['blue','red','red']},'run together'));assert(!has({pattern:'nordic',colors:['blue','red','red'],edge:'white'},'run together'))
assert.equal(blazon({pattern:'saltire',colors:['blue','white','red'],edge:'none',charge:'none'}),'Azure, a saltire argent.')
for(let i=0;i<40;i++)$('#flMakeDraw').onclick()
for(const [i,v] of [[0,45],[1,6],[2,8],[3,3.8]]){$('#flPracticeAns'+i).value=String(v);$('#flPracticeTest'+i).onclick();reports('flPracticeMsg'+i,'Correct')}
endpoints()
for(const q of ['fimbriation','logo','pictogram'])assert(results(q).includes('semiotics-and-vexillology.html'),q)
`)
run('propaganda-and-its-many-forms',activityTools+`
for(let i=0;i<6;i++){press('pgMarkPick',i);reports('pgMarkRead','Result.')}
for(const [key,right] of [['pgSrc',1],['pgDev',6],['pgLeaf',0]]){press(key+'Pick',right);reports(key+'Read','Yes.');$('#'+key+'Next').onclick()}
reports('pgNumRead','17.7');adjust('pgNumVarsParam0',2016);adjust('pgNumVarsParam1',2019);reports('pgNumRead','from 9 to 27, up 200%');adjust('pgNumVarsParam2',8);reports('pgNumRead','19 times as tall')
adjust('pgNumVarsParam0',2022);reports('pgNumRead','At least three years')
reports('pgCropRead','24 of the 24 people and 100%');adjust('pgCropVarsParam0',30);reports('pgCropRead','9%')
for(let i=0;i<6;i++)for(let k=0;k<6;k++){press('pgCasePick',i);press('pgCaseAsk',k);assert($('#pgCaseRead').innerHTML.length>60,i+' '+k)}
reports('pgRateRead','= 10%');adjust('pgRateVarsParam2',10);reports('pgRateRead','= 50%');adjust('pgRateVarsParam2',5);reports('pgRateRead','= 100%');adjust('pgRateVarsParam1',50);reports('pgRateRead','impossible');adjust('pgRateVarsParam1',30);reports('pgRateRead','backfired')
;[3,20,3].forEach((v,i)=>{$('#pgDrillAns'+i).value=String(v);$('#pgDrillTest'+i).onclick();reports('pgDrillMsg'+i,'Correct')})
endpoints()
for(const q of ['bandwagon','disinformation','lateral reading'])assert(results(q).includes('propaganda-and-its-many-forms.html'),q)
`)
// End of story, marketing, work and flag lessons
// Communication, nuclear energy and databases
run('communication',activityTools+`
reports('cmTowerRead','16.5 minutes');adjust('cmTowerVarsParam2',72);reports('cmTowerRead','first signal needs 2.1 minutes')
reports('cmWireRead','44.4 mA');reports('cmTuneRead','839 kHz');reports('cmCapRead','30.9 kbit/s');reports('cmAntRead','75.0 cm')
endpoints()
for(const q of ['telegraph','Marconi','Shannon'])assert(results(q).includes('communication.html'),q)
assert(results('Let There Be Light').includes('artificial-light.html'))
`)
run('nuclear-fission-and-fusion',activityTools+`
reports('nkBindRead','releases 17.6 MeV');press('nkBindPick',2);reports('nkBindRead','releases')
reports('nkSlowRead','about 18 collisions');reports('nkDecayRead','36.5 MW');reports('nkBreedRead','2.4 days');reports('nkGainRead','consume more')
endpoints()
for(const q of ['tokamak','thorium','microreactor'])assert(results(q).includes('nuclear-fission-and-fusion.html'),q)
`)
run('databases-and-the-cloud',activityTools+`
const ask=(q,db=start())=>run(q,db).rows,no=(q,text)=>assert.throws(()=>run(q,start()),e=>e.message.includes(text),q)
assert.deepEqual(ask("SELECT name FROM members WHERE town='Dale' ORDER BY name DESC"),[['Lin Wei'],['Ana Ruiz']])
assert.deepEqual(ask('SELECT plant, packets FROM seeds WHERE packets < 5 ORDER BY packets'),[['Kale',0],['Squash',3]])
assert.deepEqual(ask('SELECT name, COUNT(*) AS n FROM loans JOIN members ON members.id = loans.member_id GROUP BY name ORDER BY n DESC'),[['Ana Ruiz',3],['Lin Wei',2],['Kofi Mensah',1]])
assert.deepEqual(ask('SELECT COUNT(*), SUM(packets), AVG(packets), MAX(plant) FROM seeds'),[[5,27,5.4,'Tomato']])
assert.equal(ask("SELECT * FROM members WHERE email = '' OR '1'='1'").length,4);assert.equal(ask("SELECT name FROM members WHERE NOT town = 'Dale' AND id > 2").length,1)
assert.equal(ask("SELECT name FROM members WHERE name LIKE '%a%' LIMIT 2").length,2)
no('DELETE FROM members WHERE id = 1','does not exist');no("INSERT INTO loans (member_id, seed_id, day) VALUES (99, 1, 'x')",'does not exist')
no('UPDATE seeds SET packets = packets - 6','below zero');no("INSERT INTO members (name,email,town) VALUES ('A','ana@post.example','B')",'same email')
no('SELECT id FROM loans JOIN seeds ON seeds.id = loans.seed_id','Two tables');no('DROP TABLE members','Begin with');no("SELECT 'a FROM members",'never closed');no('SELECT name FROM toString','no table')
const db=start();run('UPDATE seeds SET packets = packets - 1 WHERE id = 5 AND packets > 0',db);assert.equal(db.seeds.rows[4][2],2)
for(let i=0;i<6;i++)press('dbSqlPick',i);reports('dbSqlRead','Refused')
reports('dbIndexRead','3 pages of the index');adjust('dbIndexVarsParam0',10);reports('dbIndexRead','2.8 hours')
for(let i=0;i<4;i++){press('dbTxHow',0);press('dbTxWhen',i);assert.equal($('#dbTxRead').textContent.includes('vanished'),i===1);press('dbTxHow',1);assert(!$('#dbTxRead').textContent.includes('vanished'))}
reports('dbQuorumRead','at least 1');adjust('dbQuorumVarsParam2',1);reports('dbQuorumRead','not more than')
$('#dbInjectTry').onclick();reports('dbInjectRead','whole member list');press('dbInjectHow',1);reports('dbInjectRead','No member')
press('dbGuessWord',2);reports('dbGuessRead','2 days');press('dbGuessHash',1);reports('dbGuessRead','Out of reach');press('dbGuessWord',3);reports('dbGuessRead','2.8 hours')
adjust('dbScaleVarsParam1',9);reports('dbScaleRead','turned away');adjust('dbScaleVarsParam1',10);reports('dbScaleRead','240 server-hours');reports('dbScaleRead','Every request is answered');press('dbScaleHow',1);reports('dbScaleRead','103 server-hours')
reports('dbUpRead','174.3 hours');adjust('dbUpVarsParam1',2);adjust('dbUpVarsParam2',2);reports('dbUpRead','1.8 hours');reports('dbBillRead','$94.40')
for(const [i,v] of [[0,3],[1,3],[2,98.01],[3,99.75],[4,3],[5,200]]){$('#dbPracticeAns'+i).value=String(v);$('#dbPracticeTest'+i).onclick();reports('dbPracticeMsg'+i,'Correct')}
endpoints()
for(const q of ['NoSQL','Kubernetes','SQL injection'])assert(results(q).includes('databases-and-the-cloud.html'),q)
const listing=fs.readFileSync('dist/databases-and-the-cloud.html','utf8').split('id="dbProgram"')[1].split('>').slice(1).join('>').split('</pre>')[0].replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&')
assert.equal(listing,fs.readFileSync('src/content/lessons/database/accounts.py','utf8').trimEnd());assert.equal(listing.split('\\n').length,176)
`)
// Introduction to Rust
run('introduction-to-rust',activityTools+`
reports('rsTypeRead','saturating_add');reports('rsTypeRead','at the edge: 255');reports('rsTypeRead','always wraps around: 4')
$('#rsTypeA').value='300';$('#rsTypeA').oninput();reports('rsTypeRead','300 does not fit');$('#rsTypeA').value='';$('#rsTypeA').oninput();reports('rsTypeRead','two whole numbers')
for(const [i,v] of [24,32,8].entries()){$('#rsFlowPracticeAns'+i).value=String(v);$('#rsFlowPracticeTest'+i).onclick();reports('rsFlowPracticeMsg'+i,'Correct')}
for(const id of Object.keys(programs))programs[id].forEach((p,i)=>{press(id+'Pick',i);for(let k=0;k<p[2].length+2;k++){$('#'+id+'Step').onclick();assert(!/NaN|undefined/.test($('#'+id+'Art').innerHTML))}reports(id+'Read','Step '+p[2].length+' of '+p[2].length)})
reports('rsLendRead','E0502');$('#rsLendClear').onclick();reports('rsLendRead','Add a line');for(const i of [0,1,2,3,4,5,6])press('rsLendAdd',i);reports('rsLendRead','all seven lines')
assert.deepEqual(judge([2,4,3]).faults,[[1,'E0499','b']]);assert.deepEqual(judge([0,6,1]).faults,[[1,'E0505','a']]);assert.deepEqual(judge([6,5]).faults,[[1,'E0382','list']])
reports('rsMatchRead','Some(10..=255)');$('#rsMatchArm3').checked=true;$('#rsMatchArm3').onchange();reports('rsMatchRead','running low');press('rsMatchPick',3);reports('rsMatchRead','enough')
assert.deepEqual(grow(40,0),{cap:64,moves:4,copied:60});assert.deepEqual(grow(40,40),{cap:40,moves:0,copied:0})
$('#rsErrText').value='90\\nninety\\n45';$('#rsErrText').oninput();reports('rsErrRead','never looks at the 1 line after it');$('#rsErrText').value='90\\n45';$('#rsErrText').oninput();reports('rsErrRead','Ok(135)');$('#rsErrText').value='5000000000';$('#rsErrText').oninput();reports('rsErrRead','too large')
reports('rsIterRead','Looked at 3 of 8');press('rsIterPick',1);reports('rsIterRead','Looked at 2 of 8');press('rsIterPick',2);reports('rsIterRead','0 of 8')
press('rsRaceMode',0);for(let i=0;i<2;i++){stepRace(0);stepRace(1);stepRace(0);stepRace(1)}reports('rsRaceRead','2 additions were lost')
press('rsRaceMode',1);for(let i=0;i<40;i++)stepRace(i%3?1:0);reports('rsRaceRead','says 4')
for(let i=0;i<5;i++){press('rsKindPick',i%3);$('#rsKindNext').onclick()}
for(const [,,good] of fills){$('#rsFillIn').value=' '+good[0]+' ';$('#rsFillTest').onclick();reports('rsFillRead','Yes.');$('#rsFillIn').value='zzz';$('#rsFillTest').onclick();reports('rsFillRead','not one of');$('#rsFillNext').onclick()}
endpoints()
for(const q of ['rust','borrow checker','cargo','RefCell'])assert(results(q).includes('introduction-to-rust.html'),q)
`)

run('stealth-technology',activityTools+`
reports('slRangeRead','356 km');adjust('slRangeVarsParam0',-3);reports('slRangeRead','36 km');reports('slRangeRead','gap of 229 km')
reports('slRayRead','100% of the rays');adjust('slRayVarsParam0',20);reports('slRayRead','No ray');press('slRayPick',2);reports('slRayRead','47% of the rays')
press('slRayPick',3);adjust('slRayVarsParam0',0);reports('slRayRead','leans away')
adjust('slLobeVarsParam0',30);reports('slLobeRead','8.6 m²');press('slLobeEdge',1);reports('slLobeRead','0.00035 m²');press('slLobePick',3);reports('slLobeRead','1.5 m²')
reports('slSkinRead','best at 10.0 GHz');reports('slHeatRead','273 °C');press('slHeatPick',1);reports('slHeatRead','309 °C')
press('slRacePick',1);reports('slRaceRead','71 km away');press('slRacePick',3);reports('slRaceRead','113 s too late')
reports('slShipRead','inside corner');adjust('slShipVarsParam0',3);reports('slShipRead','No ray');adjust('slShipVarsParam0',10);reports('slShipRead','squarely')
reports('slSoundRead','17.8 km');adjust('slSoundVarsParam0',110);reports('slSoundRead','1.8 km')
reports('slLampRead','from 19.0 km');adjust('slLampVarsParam0',100);reports('slLampRead','2.7 km')
for(const [i,v] of [120,30,25,57,2].entries()){$('#slPracticeAns'+i).value=String(v);$('#slPracticeTest'+i).onclick();reports('slPracticeMsg'+i,'Correct')}
endpoints()
for(const q of ['Blackbird','submarine','radar cross section','Zumwalt'])assert(results(q).includes('stealth-technology.html'),q)
`)

run('the-banking-network',`
assert.equal(payments.length,3);assert.match(el('bnNet').textContent,/Gross 220, net funding 30/)
payments.forEach(p=>{p.value=60;p.oninput()});assert.match(el('bnNet').textContent,/net funding 0/)
el('bnReset').onclick();assert.match(el('bnNet').textContent,/Harbor pays 30/)
for(const [i,available] of [520,448,528,600].entries()){
 stage.selectedIndex=i;stage.oninput();assert(el('bnCard').textContent.endsWith('available '+available+'.'))
}
assert.match(el('bnFX').textContent,/395.00 F/)
quote[2].value=0;quote[2].oninput();assert.match(el('bnFX').textContent,/400.00 F/)
`)
run('electrical',`
assert.match(el('eeDividerRead').textContent,/1.667 V/)
el('eeDamp').value=200;el('eeDamp').oninput();assert.match(el('eeRlcRead').textContent,/Critically damped/)
assert.match(el('eeSmithRead').textContent,/Reflected power 20%/)
el('eeLen').value=.125;el('eeLen').oninput()
assert(el('eeSmithRead').textContent.includes('50 − j50 Ω'))
el('eeSeries').value=50;el('eeSeries').oninput()
assert(el('eeSmithRead').textContent.includes('Reflected power 0%; VSWR 1;'))
el('eeSmithReset').onclick();assert.equal(+el('eeSeries').value,0)
for(const r of [0,25,100])for(const length of [0,.125,.25,.5]){
 el('eeR').value=r;el('eeX').value=0;el('eeLen').value=length;smith()
 assert(!/undefined|NaN|Infinity/.test(el('eeSmith').innerHTML))
}
`)
run('the-akkadian-language',`
assert.equal($('#akkForm').textContent.split(' ')[0],'šarrum')
role.selectedIndex=2;role.onchange();assert.match($('#akkForm').textContent,/ana šarrim/)
noun.value='bīt';noun.onchange();assert.match($('#akkForm').textContent,/ana bītim/)
document.querySelectorAll('#akkRoles button')[2].onclick();assert.match($('#akkWho').textContent,/Yes/)
`)
run('tornado-may2025',`
clock.value=23;clock.oninput();assert.match($('#mayUTC').textContent,/04:50 UTC on May 19/)
space.value=2;space.oninput();assert.match($('#mayShear').textContent,/40 knots per km/)
`)
run('latex',`
assert.equal(el('ltxGroupCode').textContent,'x^{10}')
el('ltxBraces').checked=false;el('ltxBraces').onchange();assert.equal(el('ltxGroupCode').textContent,'x^10')
el('ltxMode').value='numbered';el('ltxMode').onchange();assert.match(el('ltxCode').textContent,/begin{equation}/)
`)

run('about',`
assert.equal(petals(6,9),12);assert.equal(petals(9,9),18);assert.equal(petals(1,9),2);assert.equal(petals(12,23),0)
drawRings(6,9,true);assert.equal($('#abRings').innerHTML.split('<ellipse').length-1,6);assert.equal($('#abRings').innerHTML.split('<circle').length-1,12)
for(let i=0;i<4;i++){guess(i);assert($('#abSay').innerHTML.includes('18'))}
assert(describe(24,23).includes('No petals'));assert.equal(describe(3,5),'3 rings, 6 petals.')
assert.equal(lessons.length,library.filter(p=>p.kind==='lesson').length)
assert.equal(subject.options.length,Object.keys(subjects).length)
assert.equal(results.children.length,3);assert.equal(results.children[0].href,lessons[0].url)
more.onclick();assert.equal(results.children[0].href,lessons[3].url)
for(const group of ['',...Object.keys(subjects)])for(const minutes of [0,30,60,120]){
 subject.value=group;limit.value=minutes;limit.onchange()
 const selected=lessons.filter(p=>(!group||p.cats.includes(group))&&(!minutes||p.minutes<=minutes))
 assert.equal(more.disabled,selected.length<=3)
 const found=[]
 for(let i=0;i<=selected.length;i+=3){
  found.push(...results.children.map(a=>a.href))
  if(more.disabled||more.dataset.last==='yes')break
  more.onclick()
 }
 assert.deepEqual(found,selected.map(p=>p.url))
 if(!more.disabled){more.onclick();assert.equal(results.children[0].href,selected[0].url)}
}
`)

run('index',`
assert.equal(destinations.length,library.filter(p=>['lesson','tutorial','case'].includes(p.kind)).length)
const seen=new Set(),oldRand=Math.random
location.assign=url=>seen.add(url)
try {
 for(let i=0;i<destinations.length;i++){Math.random=()=>(i+.5)/destinations.length;actions.random()}
}finally{Math.random=oldRand}
assert.deepEqual(seen,new Set(destinations.map(p=>p.url)))
actions.settings()
// Every choice has a control, and a control shows what is saved.
for(const [key,[,values]] of Object.entries(settingChoices)){
 assert(Object.hasOwn(values,appearance[key]),key)
 for(const value of Object.keys(values))assert(modal.innerHTML.includes('name="opt-'+key+'" value="'+value+'"'),key+' '+value)
}
for(const key of Object.keys(settingSwitches))assert(modal.innerHTML.includes('id="opt-'+key+'"'),key)
for(const [key,value] of [['theme','dark'],['font','Verdana'],['palette','sea'],['width','Narrow']]){
 setSetting(key,value);assert.equal(pref(key),value);assert.equal(settingValue(key),value)
}
$('#opt-zoom').value='135';$('#opt-zoom').oninput()
assert.equal(body.dataset.palette,'sea');assert.equal(zoomLevel(),135)
$('#zoomMore').onclick();assert.equal(zoomLevel(),140);$('#zoomLess').onclick();assert.equal(zoomLevel(),135)
pref('font','Papyrus');assert.equal(settingValue('font'),'Original')
// The button in the header returns to Midnight for a reader who chose it.
setSetting('theme','midnight');body.classList.contains=()=>true;toggleTheme();assert.equal(pref('theme'),'light')
body.classList.contains=()=>false;toggleTheme();assert.equal(pref('theme'),'midnight')
$('#opt-contrast').checked=true;$('#opt-contrast').onchange()
assert.equal(body.dataset.theme,'midnight');assert.equal(body.dataset.palette,'sea');assert(!$('#contrastNote').hidden)
$('#opt-motion').checked=true;$('#opt-motion').onchange();assert(reduceMotion())
// The device setting holds until the reader asks for motion here, and Restore defaults brings it back.
$('#opt-motion').checked=false;$('#opt-motion').onchange();assert(!reduceMotion())
stillOS.matches=true;assert(reduceMotion());allowMotion(true);assert(!reduceMotion());assert.equal(pref('reduce-motion'),'full');allowMotion(false);assert(reduceMotion())
$('#resetAppearance').onclick();assert(reduceMotion());stillOS.matches=false
assert.equal(body.dataset.palette,'classic');assert.equal(zoomLevel(),100);assert(!reduceMotion())
// A second press brings the reader's own settings back, and a third restores the defaults again.
$('#resetAppearance').onclick();assert.equal(body.dataset.palette,'sea');assert.equal(zoomLevel(),135)
$('#resetAppearance').onclick();assert.equal(body.dataset.palette,'classic')
`)

// Releases. The filter counts what it shows, and every standing in the text has a button.
run('releases',`
const standingsUsed=new Set(fs.readFileSync('src/content/pages/releases.txt','utf8').match(/data-standing="[a-z]+"/g).map(t=>t.split('"')[1]))
assert.deepEqual([...standingsUsed].sort(),standings.map(s=>s[1]).filter(Boolean).sort())
for(let i=0;i<standings.length;i++)show(i)
assert(results('releases').includes('releases.html'))
// Each paper and each version is a search result of its own.
assert(results('Nagata unequal multiplicities').includes('releases.html#paper-algebraiccurves-nagata'))
assert(results('Version 0.0.5').includes('releases.html#v0-0-5'))
`)

// The story on the About page, the dots and the shared parts of navigation
// The lesson generator. Its script is run here as a program, which the page itself never does.
run('make-a-conscipendium-lesson',activityTools+`
assert.equal(library.find(p=>p.id==='makelesson').kind,'tutorial')
for(const [f,v,w] of [['-h^2',{h:3},-9],['2^-1',{},.5],['2^3^2',{},512],['8/2/2',{},2],['8-(3-2)',{},7],['2--3',{},5],['-2-3',{},-5],['10/(2*5)',{},1],['sin(30+60)/2',{},.5],['tan(45)^2',{},1],['3.57×√(h)',{h:4},7.14],['h² + 1',{h:2},5]]){
 const tree=parse(f,Object.keys(v)),made=eval('(('+Object.keys(v)+')=>'+toScript(tree)+')('+Object.values(v)+')')
 assert(Math.abs(evaluate(tree,v)-w)<1e-9,f);assert(Math.abs(made-w)<1e-9,f+' as a script')
}
for(const f of ['2h','','h+','foo(h)','sqrt h','(h','h)','1..2','alert(1)','h;h','constructor(h)'])assert.throws(()=>parse(f,['h']),Error,f)
const sample=firstPlan()
assert.deepEqual(review(sample,library).filter(f=>f.level==='stop'),[])
assert(review(sample,library).some(f=>f.text.includes('20 questions')))
assert(review(sample,library).some(f=>f.text.includes('20 numbered sources')))
assert(review(blank(),library).filter(f=>f.level==='stop').length>12)
const flaw=(change,text)=>{const p=copyOf(sample);change(p);assert(review(p,library).some(f=>f.text.includes(text)),text)}
flaw(p=>{p.id='optics'},'is taken');flaw(p=>{p.title='Optics'},'exists already');flaw(p=>{p.inputs[0].min=-1},'gives no number at h = -1');flaw(p=>{p.inputs[0].start=1.5},'cannot show')
flaw(p=>{p.sections[1].id='edge'},'used already');flaw(p=>{p.test='new'},'at least 60 questions');flaw(p=>{p.questions+='\\nedge|a|b|b|c|d|e'},'same answer twice');flaw(p=>{p.questions+='\\nedge|a|b|c|d|e'},'A choice question has seven');flaw(p=>{p.lead+=' [x](nowhere.html)'},'no page called nowhere.html')
flaw(p=>{p.sections[0].text+=' It is obviously simple; it doesn’t matter — really.'},'as blame');flaw(p=>{p.outcome='understand the sea'},'Nobody can see');flaw(p=>{p.sections[0].text+=' [x](javascript:alert)'},'needs an address')
flaw(p=>{p.sections[0].text+=' A fact.[^nobody]'},'no source line');flaw(p=>{p.sources+='\\n~ young|Young, *Horizons*, 1950.'},'Nothing in the text cites');flaw(p=>{p.sources+='\\n~ young|Young, 1950.';p.sections[0].text+=' A fact.[^young]'},'You cite 1 source')
{const p=copyOf(sample);p.sources='~ one|First\\n~ two|Second\\nA note.';p.sections[0].text='A.[^two] B.[^one, p. 3] C.[^two]';const s=numbered(asPage(p));assert.deepEqual(citeFaults(p),[]);assert(s.includes('[2, p. 3]</a>')&&s.includes('<ol class="references"><li id="mlSource-two">Second</li><li id="mlSource-one">First</li></ol>')&&!s.includes('[^')&&!s.includes('~ '),s)}
assert.equal(rich('**a** <b> "c" & \`x<y "z"\` [d](optics.html) [e](javascript:x)'),'<strong>a</strong> &lt;b&gt; “c” &amp; <code>x&lt;y "z"</code> <a href="optics.html">d</a> [e](javascript:x)')
// Run the generated script against the helpers of the site.
eval(script(sample));reports('horizon-read','16.0 km');adjust('horizon-controlsParam0',100);reports('horizon-read','35.7 km')
for(let i=0;i<3;i++){press('horizon-guess',i);reports('horizon-guess-read',i===guessParts(sample)[1]?'Yes.':'Not quite.')}
const two=copyOf(sample);two.inputs[1]={symbol:'w',name:'Width (m)',min:-2,max:2,step:.5,start:0};two.lab.formula='h*w-2';assert.deepEqual(review(two,library).filter(f=>f.level==='stop'),[]);eval(script(two));reports('horizon-read','−2.0 km')
two.kind='cases';two.cases='A|yes|no|because "it" is\\nB|no|yes|maybe|r\\nC|1|2|3|4|r';assert.deepEqual(review(two,library).filter(f=>f.level==='stop'),[]);eval(script(two));press('horizonPick',0);reports('horizonRead','because “it” is')
// A saved file gives the same lesson again, and unknown content is dropped.
assert.deepEqual(readPlan(JSON.parse(JSON.stringify(pack(sample).plan))),sample);assert.deepEqual(readPlan({title:4,sections:'x',inputs:null,extra:1,id:{}}),{...blank(),title:'4'})
assert.equal(scale(3.57,35.7).join(),'0,40')
reports('mlReview','ready to save');reports('mlDemo-read','16.0 km')
$('#mlEmpty').onclick();assert.equal(plan.title,'');show();$('#mlSave').onclick();reports('mlSaid','draft');$('#mlUndo').onclick();assert.equal(plan.title,sample.title);show()
$('#mlSave').onclick();reports('mlSaid','horizon.lesson.json')
for(let i=0;i<3;i++){for(let k=0;k<3;k++)press('mlVerbPick',k);$('#mlVerbNext').onclick()}
`)
run('about',`
for(let p=0;p<=7;p+=.05)for(const w of [300,640,1400]){const s=scene(p,'t',w,560);assert(!/NaN|undefined|Infinity/.test(s),'Bad number in the story at '+p)}
assert.equal(scene(3.2,'t'),scene(3.2,'t'))
assert.equal(scene(7,'t').split('<circle').length-1>=lessons.length,true)
for(const calm of [true,false]){
 for(let t=0;t<=1;t+=.02)for(const draw of [...arts,endScene,p=>ringScene(p*2,calm)])
  assert(!/NaN|undefined|Infinity/.test(draw(t,calm)))
 assert.equal(ringScene(2,calm).split('<circle').length-1,12)
}
`)
run('index',`
const book=library.find(p=>p.kind==='lesson');assert(!isSaved(book));toggleSave(book);assert(isSaved(book));assert.equal($('#savedCount').textContent,1)
$('#toastAct').onclick;toggleSave(book);assert(!isSaved(book));$('#toastAct').onclick();assert(isSaved(book));toggleSave(book)
openBrowse('all');const everything=$('#browseResults').innerHTML
assert.deepEqual(new Set(directory().map(t=>t.p.kind).filter(k=>k!=='page')),new Set(['lesson','tutorial','case','term','sim','test','project','release']))
for(const p of [...destinations,...extras])assert(everything.includes('href="'+esc(p.url)+'"'),p.name)
// The panel opens with ways in. Words turn it into results, and an empty field brings the start back.
openBrowse();const opening=$('#browseResults').innerHTML
for(const q of places)assert(opening.includes('href="'+q.url+'"'),q.name)
$('#browseFind').value='flute';$('#browseFind').oninput();assert($('#browseResults').innerHTML.includes('play-the-flute'))
$('#browseFind').value='qzxqzx';$('#browseFind').oninput();assert($('#browseResults').innerHTML.includes('Nothing fits'))
$('#resetBrowse').onclick();assert.equal($('#browseResults').innerHTML,opening)
search();$('#browseFind').value='wedge product';$('#browseFind').oninput();assert($('#browseResults').innerHTML.includes('#wedge'))
// The questions on the first view each lead to a page that is about them.
for(const [question,id] of [['Why does a wing lift?','flight'],['How does an engine work?','engine'],['What is entropy?','shannon'],['Build a neural network','neural'],['Why do continents move?','plates']]){
 assert(sampleQuestions.includes(question))
 assert(siteSearch(question).titles.slice(0,3).some(t=>t.p.id===id),question)
}
assert.equal(sampleQuestions.length,5)
// Small words, endings and slips of the keyboard do not hide a page.
assert.deepEqual(searchWords('How does an engine work?'),['engine']);assert.deepEqual(searchWords('to be'),['to','be'])
assert.equal(stem('theories'),stem('theory'));assert.equal(stem('training'),stem('trained'))
assert.equal(typingDistance('antena','antenna',1),1);assert.equal(typingDistance('teh','the',1),1);assert.equal(typingDistance('cat','horse',2),Infinity)
for(const [typed,url] of [['antena','build-a-radio-antenna.html'],['quantm mechanics','quantum-mechanics'],['derivatives','derivative'],['neural netwroks','neural-networks.html']])
 assert(siteSearch(typed).titles.slice(0,4).some(t=>t.p.url.includes(url)),typed)
assert.deepEqual(siteSearch('antena').fixed,[['antena','antenna']]);assert.equal(siteSearch('antenna').fixed.length,0)
// A title comes first when its whole name is typed.
for(const p of library.filter(p=>p.kind==='lesson'))assert(siteSearch(p.name).titles.slice(0,3).some(t=>t.p===p),p.name)
// A search can lead to a setting, and words no page shares say so.
assert.equal(siteSearch('dark mode').deeds[0].action,'theme');assert.equal(siteSearch('text size').deeds[0].action,'settings')
assert(siteSearch('cooking pasta').partial);assert.equal(siteSearch('').titles.length,0)
// The footer and the panel list the same parts under the same names.
const foot=fs.readFileSync('dist/index.html','utf8').split('<nav class="siteLinks"')[1].split('</nav>')[0]
for(const title of ['Learn','Practice','Look up']){
 const column=foot.split('<h2>'+title+'</h2>')[1].split('</ul>')[0]
 const listed=Array.from(column.matchAll(/href="([^"]+)"[^>]*>([^<]+)</g),m=>[m[2],m[1]])
 assert.deepEqual(listed,places.filter(q=>q.part===title).map(q=>[q.name,q.url]),title)
}
// A title holds its mark without breaking the characters around it, and a subject finds itself.
assert.equal(markWords('Heat & Entropy',['entropy']),'Heat &amp; <mark>Entropy</mark>')
for(const [slug,name] of Object.entries(subjects))assert(siteSearch(name).places.some(q=>q.url==='lessons.html#'+slug),name)
$('#browseFind').value=''
// A renamed page is still found first by its old name. Only things with that very name may come before it.
assert(library.some(p=>p.was))
for(const p of library)for(const old of p.was||[])assert(siteSearch(old).titles.slice(0,4).some(t=>t.p===p),old)
for(const kind of ['sim','test','project','release']){
 const p=extras.find(q=>q.kind===kind)
 openBrowse(p.cats[0],kind,p.name)
 assert($('#browseResults').innerHTML.includes(esc(p.url)))
 assert(results(p.name).includes(p.url))
 $('#frontQuery').value=p.name;$('#frontQuery').oninput()
 assert($('#frontResults').innerHTML.includes(p.url))
}
// The index files a title without its article and puts the letters in order.
assert.equal(fileName({name:'The Kite'}),'kite');assert.equal(fileName({name:'A Theory'}),'theory');assert.equal(fileName({name:'Another Case'}),'another case')
const headings=everything.split('<h5>').slice(1).map(part=>part.split('<')[0]);assert(headings.length>15);assert.deepEqual(headings,[...headings].sort());assert.equal(new Set(headings).size,headings.length)
`)
run('p-51-mustang',`
 $('#muAltVarsParam0').value=8000;$('#muAltVarsParam0').oninput()
 assert.match($('#muAltRead').textContent,/33% faster/)
 for(const [gallons,answer] of [[0,/out of reach. The way home/],[25,/567 miles. Berlin is within reach/],[85,/stick force may reverse/]]){
  $('#muEscVarsParam0').value=gallons;$('#muEscVarsParam0').oninput();assert.match($('#muEscRead').textContent,answer)
 }
`)
run('apollo-13',`
 for(const [amps,answer] of [[12,/Both supplies last/],[26,/Neither supply lasts/]]){
  $('#apUseVarsParam0').value=amps;$('#apUseVarsParam0').oninput();assert.match($('#apUseRead').textContent,answer)
 }
 $('#apTankVarsParam0').value=85;$('#apTankVarsParam0').oninput()
 assert.match($('#apTankRead').textContent,/1,008 psia/)
`)
// A case study of Neuralese: the listener is a probability, the translation is the nearest belief, and the results follow the published table.
run('neuralese-and-claude',activityTools+`
assert(Math.abs(belief([.7,-.4]).reduce((a,b)=>a+b,0)-1)<1e-12);for(const f of phrases)assert(Math.abs(f[1].reduce((a,b)=>a+b,0)-1)<1e-9);assert(Math.abs(apart(phrases[2][1],phrases[2][1]))<1e-12)
reports('nzRead','Choose the phrase');press('nzGuess',2);reports('nzRead','Yes. ');adjust('nzMessageParam0',0);adjust('nzMessageParam1',0);reports('nzRead','I do not know');adjust('nzMessageParam0',-1.5);reports('nzRead','The list has no phrase')
reports('nzTrade','67% fewer');reports('nzTrade','8.8 percentage points lower');press('nzTask',2);reports('nzTrade','71% fewer');reports('nzTrade','19.5 percentage points higher')
styles.forEach((s,i)=>press('nzStyle',i));reports('nzCount','seen all six');press('nzStyle',4);reports('nzCount','25 characters and 22 tokens')
`)
// The zoom on the welcome page: every picture is sound, one of them always fills the window, and the caption count agrees.
run('index',`
assert.equal(zoomScenes.length,zoomInks.length);assert.equal(zoomScenes.length,zoomPowers.length)
assert.equal(fs.readFileSync('dist/index.html','utf8').split('class="zmStep"').length-1,zoomScenes.length)
zoomScenes.forEach((_,i)=>assert(!/NaN|undefined|Infinity/.test(zoomStill(i,'t'+i)),'Bad number in picture '+i))
// The dial links into the actual story, from the Moon through the molecule.
const scaleSteps=Array.from(fs.readFileSync('dist/index.html','utf8').matchAll(/class="zmStep" id="(scale-[0-9]+)"/g),
 m=>({id:m[1],querySelector:q=>({textContent:q})}))
const dial=$('#atlasRange')
assert.equal(dial.max??String(scaleSteps.length-1),String(scaleSteps.length-1))
assert.equal(scaleSteps.length,zoomScenes.length-1)
assert.equal(heroViews.length,scaleSteps.length);assert.equal(heroGlows.length,scaleSteps.length)
assert.equal(fs.readFileSync('dist/index.html','utf8').split('class="atAsk').length-1,scaleSteps.length)
bindPreview(scaleSteps)
scaleSteps.forEach((_,i)=>assert($('#atlasLens').innerHTML.includes(zoomScene(i,'atlas'+i))))
for(let i=0;i<scaleSteps.length;i++){
 dial.value=String(i)
 dial.oninput()
 assert.equal($('#atlasLink').href,'#scale-'+i)
 assert.equal($('#atlasPrev').disabled,i===0)
 assert.equal($('#atlasNext').disabled,i===scaleSteps.length-1)
}
$('#atlasPrev').onclick()
assert.equal(dial.value,'5')
$('#atlasNext').onclick()
assert.equal(dial.value,'6')
$('#atlasLens').onclick()
assert.equal(dial.value,'0')
// The lens frames each stop as planned, and the journey back passes fewer than three pictures in a second at its fastest.
heroViews.forEach((v,i)=>heroView(i).forEach((x,k)=>assert(Math.abs(x-v[k])<1e-9)))
assert(1.5*6/(heroTime(6)/1000)<3)
for(let turn=0;turn<7;turn+=.1){const p=heroOrbit(turn);assert(Math.abs(p.x)<310&&Math.abs(p.y)<200)}
let before=-1
for(let p=0;p<zoomScenes.length;p+=.01){const at=zoomCamera(Math.min(p,zoomScenes.length-1)),sizes=zoomScenes.map((_,i)=>zoomSize(at,i));assert(at>=before);before=at;assert(sizes.some(s=>s>=1),'A gap in the zoom at '+p);assert(sizes.filter(Boolean).length<=3)}
`)
// The cannon and the suggestions on the welcome page. Speeds are checked against the formulas for a circular orbit and for escape.
run('index',`
for(const [v,kind] of [[3,'lands'],[5,'lands'],[7.3,'lands'],[7.4,'orbits'],[7.54,'orbits'],[10.6,'orbits'],[10.7,'escapes'],[12,'escapes']])assert.equal(shotPath(v).kind,kind,v+' km/s')
const round7=shotPath(Math.sqrt(earthPull/towerTop));assert(Math.abs(round7.minutes-97.4)<.2);assert(round7.points.every(([x,y])=>Math.abs(Math.hypot(x,y)-towerTop)<5))
assert(shotText(shotPath(5)).includes('It lands'))
for(wish=0;wish<4;wish++)for(span=0;span<4;span++){const three=suggest();assert.equal(three.length,3,'Too few pages for '+wishes[wish][0]+', '+spans[span][0]);assert.equal(new Set(three).size,3);assert(three.every(p=>blurbs[p.id]))}
`)
// Probability, thermodynamics, ethics, the sundial and the plant survey
run('probability',activityTools+`
press('prGiven',1);press('prWant',0);reports('prGridRead','1 of 11');press('prGiven',2);reports('prGridRead','1 of 6');press('prGiven',3);press('prWant',1);reports('prGridRead','rules the event out')
reports('prBayesRead','15.4%');adjust('prBayesParam2',1);reports('prBayesRead','47.6%');for(const v of [0,20])adjust('prBayesParam2',v)
reports('prBinRead','Exactly 10: 0.176');reports('prBinRead','At most 10: 0.588')
for(const n of [1,60])for(const p of [0,1,.3]){adjust('prBinParam0',n);adjust('prBinParam1',p);assert(!/NaN|Infinity/.test($('#prBinRead').innerHTML+$('#prBinPlot').innerHTML))}
assert(Math.abs(chances(60,.3).reduce((a,b)=>a+b)-1)<1e-12)
$('#prTossMany').onclick();reports('prTossRead','5,000 tosses');$('#prTossClear').onclick();reports('prTossRead','No toss')
`)
run('heat-work-and-entropy',activityTools+`
reports('heMixRead','Final temperature 0.0 °C');reports('heMixRead','6 g of ice');press('heMixKind',1);reports('heMixRead','18.8 °C');press('heMixKind',0);adjust('heMixParam1',0);assert(!/NaN/.test($('#heMixPlot').innerHTML))
const warm=mix(true,300,60,100);assert(Math.abs(300*c*(60-warm.t)-(100*melt+100*c*warm.t))<1e-9)
adjust('heFlowParam0',20);reports('heFlowRead','No heat flows');adjust('heFlowParam0',0);reports('heFlowRead','never happens by itself')
reports('heRunRead','At most 64%');press('heRunKind',1);reports('heRunRead','8.8');adjust('heRunParam0',10);adjust('heRunParam1',60);reports('heRunRead','Raise the upper')
reports('heCountRead','1 arrangement of 16');adjust('heCountParam0',100);reports('heCountRead','1.3 × 10^30')
`)
run('introduction-to-ethics',activityTools+`
for(let i=0;i<6;i++){for(let k=0;k<3;k++)press('etSortPick',k);$('#etSortNext').onclick()}
reports('etVeilRead','Society B is preferred');adjust('etVeilParam0',1);reports('etVeilRead','Society C is preferred');adjust('etVeilParam0',5);reports('etVeilRead','Society C is preferred')
for(let i=0;i<4;i++)press('etWallet',i)
`)
run('make-a-sundial',activityTools+`
// The shadow of a style parallel to the axis of the Earth, worked out in three dimensions, must fall on the hour line.
for(const lat of [12,40,64])for(const dec of [-20,0,20])for(const h of [-5,-2,1,3,5.5]){
 const p=lat*rad,d=dec*rad,H=15*h*rad,sun=[-Math.cos(d)*Math.sin(H),Math.cos(p)*Math.sin(d)-Math.sin(p)*Math.cos(d)*Math.cos(H),Math.sin(p)*Math.sin(d)+Math.cos(p)*Math.cos(d)*Math.cos(H)]
 if(sun[2]<.05)continue
 const tip=[0,Math.cos(p),Math.sin(p)],k=tip[2]/sun[2],x=tip[0]-k*sun[0],y=tip[1]-k*sun[1]
 assert(Math.abs(Math.sin(Math.atan2(x,y)-lineAngle(lat,h)*rad))<1e-9,lat+' '+dec+' '+h)
}
// The equation of time against the formula of NOAA.
for(let day=1;day<=365;day++){const g=2*Math.PI/365*(day-1),n=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g));assert(Math.abs(n-equation(day))<1.1,day+' '+n+' '+equation(day))}
assert.equal(clock(720+correction(-74,-5,305)),'11:40');assert.equal(clock(720+correction(-74,-5,42)),'12:11');reports('sdClockRead','1 November')
for(const half of [0,1])for(const v of [10,40,65]){press('sdHalf',half);adjust('sdLatParam0',v);assert(!/NaN|Infinity/.test($('#sdPlot').innerHTML+sheet()))}
`)
run('survey-wild-plants',activityTools+`
const first='grass: 1 2 3 4 5 6 7 8 9 10\\nwhite clover: 1 2 4 5 7 9\\ndaisy: 2 3 6 7 8\\ndandelion: 1 5 9\\nplantain: 3 8\\nmoss: 4 6\\nspeedwell: 7'
const second='grass: 1 2 3 4 5 6 7 8 9 10\\nyarrow: 1 3 4 6 7 10\\nwhite clover: 2 5 8\\nplantain: 1 2 6 9\\nknapweed: 3 4 7 8\\nvetch: 2 6 7\\nsorrel: 1 5 9 10\\noxeye daisy: 4 8\\nbedstraw: 3 9\\nbuttercup: 5 10\\ndandelion: 6\\nselfheal: 2\\nunknown A: 8'
const a=records(first,10),b=records(second,10)
assert.equal(mean(perSquare(a.kinds,10)),2.9);assert.equal(mean(perSquare(b.kinds,10)),4.3);assert(Math.abs(chao(b.kinds,10)-14.35)<1e-9)
assert.equal(expected(b.kinds,10,10),13);assert(Math.abs(expected(b.kinds,10,1)-4.3)<1e-9)
assert(shuffled(perSquare(a.kinds,10),perSquare(b.kinds,10),4000)<.01)
assert.deepEqual(records('x\\n: 3\\ndaisy: 11\\nmoss: 1\\nMoss: 2',10).bad.length,4)
$('#suA').value=first;$('#suB').value=second+'\\n<b>bad';$('#suB').oninput();reports('suRead','13 kinds, 4.3');assert(!$('#suRead').innerHTML.includes('<b>bad'));reports('suRead','Not read')
$('#suA').value='';$('#suA').oninput();reports('suRead','at least one kind')
for(const v of [8,120])adjust('suSiteParam0',v);assert.equal(new Set(points.map(String)).size,10)
`)
run('the-rust-compiler',activityTools+`
$('#rcLexIn').value='if r>>2 >= limit { total += r; }';$('#rcLexIn').oninput();reports('rcLexRead','12 tokens')
assert(lex('Vec<Vec<u32>>').some(t=>t[1]==='>>'));assert.deepEqual(lex('0..31').map(t=>t[1]),['0','..','31']);assert.deepEqual(lex("&'a x 'a'").map(t=>t[0]),['sign','lifetime','name','character'])
press('rcLexPick',1);reports('rcLexRead','The comment is dropped');$('#rcLexIn').value='let a = "open';$('#rcLexIn').oninput();reports('rcLexRead','never closed')
for(const [i,end] of ['total is a u32','E0308','an i32','E0282'].entries()){press('rcInfPick',i);while(!$('#rcInfStep').disabled)$('#rcInfStep').onclick();reports('rcInfRead',end)}
for(const [i,end] of [[0,'The result is 16. Visits so far: bb5 3, bb7 2'],[1,'The result is 0.'],[2,'function panics']]){press('rcMirPick',i);while(!$('#rcMirStep').disabled)$('#rcMirStep').onclick();reports('rcMirRead',end)}
for(const [i,ok] of [1,1,1,0,1,0].entries()){press('rcBorPick',i);press('rcBorAsk',ok?0:1);reports('rcBorRead','Yes.')}
press('rcIncPick',0);assert(!$('#rcIncRows').innerHTML.includes('new'));press('rcIncPick',2);assert.equal($('#rcIncRows').innerHTML.split('new').length-1,5)
for(const [i,size] of [147,43,37,215].entries()){press('rcOptPick',i);reports('rcOptRead',size+' bytes')}
assert.deepEqual(encode(1,9,0).map(hex),['44','01','c8']);assert.deepEqual(encode(57,2,9).map(hex),['41','39','d1']);assert.deepEqual(encode(1,1,0).map(hex),['01','c8'])
assert.deepEqual(gap(19904,84948),[-65048,'e8 01 ff ff'])
for(let i=0;i<faults.length;i++){press('rcStagePick',faults[i][1]);reports('rcStageRead',faults[i][2].slice(0,20));$('#rcStageNext').onclick()}
endpoints()
for(const q of ['rustc','MIR','LLVM','linker','monomorphization'])assert(results(q).includes('the-rust-compiler.html'),q)
`)
// The expanded linguistics lessons, 24 December 2026. The earlier checks for these pages stand near the beginning.
run('linguistics-i',activityTools+`
reports('lgVowelRead','father');adjust('lgVowelVarsParam0',270);adjust('lgVowelVarsParam1',2290);reports('lgVowelRead','beet')
reports('lgConsRead','[p]');press('lgConsVoice',1);press('lgConsManner',2);reports('lgConsRead','[m]')
reports('lgRuleRead','rʌɪɾɚ');reports('lgRuleRead','differ');press('lgRuleOrder',1);reports('lgRuleRead','sound alike')
for(const [i,w] of ['taka','ta','taka','tak','ta','tak'].entries()){press('lgOtOrder',i);reports('lgOtRead','“'+w+'.”')}
for(const c of 'aab')$('#lgNfa'+c.toUpperCase()).onclick();reports('lgNfaRead','Accepted');$('#lgNfaA').onclick();reports('lgNfaRead','0 and 1. Not')
for(const [v,e,w] of [[0,0,'fixes'],[1,0,'watches'],[2,0,'tries'],[2,1,'trying'],[2,2,'tried'],[3,0,'plays'],[3,2,'played'],[4,0,'bakes'],[4,1,'baking'],[4,2,'baked'],[5,1,'panicking'],[5,0,'panics']]){press('lgSpStem',v);press('lgSpEnd',e);reports('lgSpRead','Result: '+w+'.')}
reports('lgSegRead','they out he vent');press('lgSegHow',1);reports('lgSegRead','the youth event');press('lgSegHow',2);reports('lgSegRead','the youth event');adjust('lgSegVarsParam0',4);reports('lgSegRead','the you the vent')
const st=$('#lgStackIn');reports('lgStackRead','Accepted');st.value='([)]';st.oninput();reports('lgStackRead','does not match');st.value='((';st.oninput();reports('lgStackRead','still holds')
endpoints()
for(const q of ['wug','cognates','formant'])assert(results(q).includes('linguistics-i.html'),q)
`)
run('linguistics-ii',activityTools+`
$('#sxCatStep').onclick();$('#sxCatStep').onclick();reports('sxCatRead','Choose(Ada, Atlas)');press('sxCatPick',3);$('#sxCatStep').onclick();reports('sxCatRead','not a sentence')
reports('sxTallRead','counts as tall');press('sxTallPick',2);reports('sxTallRead','does not count')
press('sxUpPick',0);reports('sxUpRead','4 remain');press('sxUpPick',1);reports('sxUpRead','2 remain');press('sxUpPick',4);press('sxUpPick',5);reports('sxUpRead','The test fails');press('sxUpPick',3);reports('sxUpRead','contradicts')
$('#sxUpAgain').onclick();press('sxUpPick',2);reports('sxUpRead','6 remain')
reports('sxRsaRead','gives it 75.0%');adjust('sxRsaVarsParam0',.2);reports('sxRsaRead','gives it 42.9%');press('sxRsaWords',1);reports('sxRsaRead','no difference')
for(const k of ['sxUnit','sxFrame','sxBind']){press(k+'Pick',0);reports(k+'Read','.')}
endpoints()
for(const q of ['reflexive','island','categorial'])assert(results(q).includes('linguistics-ii.html'),q)
`)
run('linguistics-iii',activityTools+`
reports('ifNbRead','90.9%');reports('ifKlRead','1.208')
adjust('ifKlVarsParam1',.5);reports('ifKlRead','excess is 0.000')
$('#ifEmTen').onclick();$('#ifEmTen').onclick();assert(/“house” with (9[0-9]|100)%/.test($('#ifEmRead').textContent),$('#ifEmRead').textContent)
reports('ifSylRead','one uncut stream');adjust('ifSylVarsParam0',.6);reports('ifSylRead','which are the four words')
press('ifVecHow',1);reports('ifVecRead','“cold”');press('ifVecPick',0);reports('ifVecRead','“atlas”')
adjust('ifTempVarsParam1',.3);reports('ifTempRead','Only one word');reports('ifNoiseRead','2.800%')
reports('ifBootRead','includes zero');adjust('ifBootVarsParam2',10);reports('ifBootRead','does not include zero')
endpoints()
for(const q of ['kappa','bootstrap','Huffman'])assert(results(q).includes('linguistics-iii.html'),q)
`)
// Foundational comparisons and the paper stack.
run('ratios-rates-and-percentages',activityTools+`
adjust('raSeatsParam0',90);reports('raSeatRead','same occupancy')
press('raPack',1);reports('raPackRead','42.86%')
adjust('raPrintParam0',50);reports('raPrintRead','equal')
adjust('raPointsParam0',25);reports('raPointsRead','20%')
adjust('raBackParam0',100);reports('raBackRead','always zero')
endpoints()
`)
run('measurement-and-uncertainty',activityTools+`
adjust('meToolParam0',2);reports('meToolRead','49.00')
adjust('meToolParam1',2);reports('meToolRead','49.98')
press('meEdges',1);reports('meLimitRead','49.5 mm')
press('meSeries',1);reports('meSeriesRead','0.6 mm high')
adjust('meCountParam0',144);reports('meCountRead','0.206')
adjust('meFitParam1',0.3);reports('meFitRead','Accept')
adjust('meFitParam0',50);reports('meFitRead','Check again')
adjust('meFitParam0',50.1);reports('meFitRead','Reject')
endpoints()
`)
run('measure-paper-thickness',activityTools+`
press('psChoice',2);reports('psSight','24 mm')
reports('psRead','0.0875 to 0.1125')
$('#psFault').onclick();reports('psRead','gap of 2 mm')
$('#psExample').onclick();adjust('psHigh',33);reports('psRead','28.5 mm')
adjust('psLow','');reports('psRead','Enter three')
adjust('psLow',33);reports('psRead','did not rise')
`)
run('teaching-machines-to-classify',activityTools+`
reports('clLineRead','38 of 219');adjust('clLineParam0',44);reports('clLineRead','11 of 219');adjust('clLineParam0',42);adjust('clLineParam1',1.5);reports('clLineRead','3 of 219')
adjust('clCurveParam0',44.1);adjust('clCurveParam1',1.05);reports('clCurveRead','log loss 0.115')
$('#clStep').onclick();reports('clLearnRead','9 of 219');$('#clSteps').onclick();reports('clLearnRead','101 steps');press('clPull',2);reports('clLearnRead','0 steps');$('#clSteps').onclick();reports('clLearnRead','27 of 219');$('#clRestart').onclick()
reports('clBellsRead','44.5 mm');adjust('clBellsParam2',5);reports('clBellsRead','46.4 mm');$('#clDraw').onclick();reports('clDrawRead','mm')
press('clRaceKind',0);reports('clRaceRead','naive Bayes 22.2%');press('clRaceKind',1);reports('clRaceRead','29.3% and 20.1%')
reports('clSplitRead','0.277');adjust('clSplitParam0',44.1);reports('clSplitRead','0.079');press('clSplitBy',1);reports('clSplitRead','Before any question it is 0.428');press('clSplitBy',0)
reports('clMapRead','not seen: 6 of 219');press('clMapHow',1);reports('clMapRead','not seen: 11 of 219');press('clMapHow',2);reports('clMapRead','not seen: 13 of 219');press('clMapHow',3);reports('clMapRead','learned from: 0 of 219');reports('clMapRead','not seen: 12 of 219');adjust('clMapVarsParam0',15);reports('clMapRead','not seen: 8 of 219');adjust('clMapVarsParam0',75);reports('clMapRead','not seen: 22 of 219');press('clMapHow',0)
reports('clChainRead','noun, noun');adjust('clChainParam0',.7);reports('clChainRead','noun, verb')
adjust('clTurnParam0',22);reports('clTurnRead','0.79');adjust('clTurnParam0',101);reports('clTurnRead','4.03')
endpoints()
for(const q of ['discriminative model','hinge loss','label bias'])assert(results(q).includes('teaching-machines-to-classify.html'),q)
`)
// Etymology, 24 December 2026.
run('etymology',activityTools+`
reports('etChainRead','frater');press('etChainPick',3);reports('etChainRead','begging orders')
reports('etLoanBars','47.9%');press('etLoanPick',2);reports('etLoanBars','62.6%')
for(const [id,right] of [['etCh',[0,1,0,1,1,2]],['etTea',[0,1,0,1,0]],['etProc',[2,1,4,3,5,6,0]],['etCase',[2,0,1,2,1,2,2]]])for(const i of right){press(id+'Pick',i);reports(id+'Read','Yes. ');$('#'+id+'Next').onclick()}
for(const [i,older] of [0,0,1,1].entries()){press('etCutWord',i);press('etCutPlace',older);reports('etCutRead','is the older one');press('etCutPlace',1-older);reports('etCutRead','is the newer one')}
press('etSenseWord',0);adjust('etSenseVarsParam0',1300);reports('etSenseRead','foolish');adjust('etSenseVarsParam0',1290);reports('etSenseRead','not yet recorded');adjust('etSenseVarsParam0',2000);reports('etSenseRead','All the senses')
press('etRecPick',3);reports('etRecRead','best proposal')
adjust('etMissVarsParam0',1);adjust('etMissVarsParam1',3);reports('etMissRead','5.0%')
for(const [i,v] of [41,4.98,12.5,15.65].entries()){$('#etDrillAns'+i).value=v;$('#etDrillTest'+i).onclick();reports('etDrillMsg'+i,'Correct')}
endpoints()
for(const q of ['etymon','calque','folk etymology','antedating'])assert(results(q).includes('etymology.html'),q)
`)
run('regular-temperaments',activityTools+`
reports('tmSegRead','203.9 cents and the highest 111.7');press('tmSegKind',1);reports('tmSegRead','111.7 cents and the highest 203.9')
reports('tmDiaRead','7 different');press('tmDiaPick',1);reports('tmDiaRead','13 different');press('tmDiaPick',2);reports('tmDiaRead','19 different');press('tmDiaPick',3);reports('tmDiaRead','29 different')
reports('tmPumpRead','107.5 cents below');press('tmPumpHow',1);reports('tmPumpRead','wolf')
reports('tmNejiRead','13.7 cents');adjust('tmNejiD',37);reports('tmNejiRead','19.4 cents');adjust('tmNejiD',24);reports('tmNejiRead','29.3 cents')
reports('tmPairRead','81/80');reports('tmPairRead','complexity 2.132, error 2.740');reports('tmPairRead','octave 1201.40, 3/1 1898.45')
adjust('tmPairB',53);reports('tmPairRead','32805/32768');adjust('tmPairB',24);reports('tmPairRead','same way');adjust('tmPairB',19)
for(const [i,c,e] of [[0,'5.400','2.763'],[1,'1.350','1.382'],[2,'2.205','3.384'],[3,'17.357','2.477']]){press('tmSeptNorm',i);reports('tmSeptTable',c);reports('tmSeptTable',e)}
reports('tmSeptTable','1.926')
adjust('tmProdVarsParam0',4);reports('tmProdRead','12 steps score 3.182')
reports('tmZRead','size is 5.19 at 12.02');reports('tmZRead','11.823 and 12.249');adjust('tmZVarsParam0',31);reports('tmZRead','size is 7.00 at 30.98');adjust('tmZVarsParam0',53);reports('tmZRead','Here Z = −8.24')
adjust('tmAreaVarsParam0',10);adjust('tmAreaVarsParam1',14);reports('tmAreaRead','share the factor 2')
endpoints()
for(const q of ['wedgie','tonality diamond','Gram point'])assert(results(q).includes('regular-temperaments.html'),q)
`)
// Number theory and the zeta function, 24 December 2026.
run('number-theory',activityTools+`
reports('ntPowRead','return to 1 after 4 steps');adjust('ntPowParam1',2);reports('ntPowRead','after 12 steps');adjust('ntPowParam0',12);reports('ntPowRead','never return to 1')
reports('ntCfRead','31/128');press('ntCfPick',1);reports('ntCfRead','355/113');reports('ntCfRead','292')
assert.deepEqual(convergents([0,4,7,1,3]),[[0,1],[1,4],[7,29],[8,33],[31,128]])
reports('ntErrRead','Golden ratio');press('ntErrPick',2);reports('ntErrRead','355/113');press('ntSpinPick',3);reports('ntSpinRead','emptiest 0')
reports('ntSplitRead','13 of the 25');press('ntSplitPick',4);reports('ntSplitRows','11, 23, 29, 37, 43, 53');reports('ntSplitRows','Ramified</th><td>7<')
reports('ntPlaceRead','The product is 1.');reports('ntPlaceRows','1/16');adjust('ntPlaceParam0',35);reports('ntPlaceRead','The product is 1.')
endpoints()
for(const q of ['Liouville','reciprocity','convergents'])assert(results(q).includes('number-theory.html'),q)
`)
run('riemann-zeta-function',activityTools+`
assert(Math.abs(zeta(2,0)[0]-Math.PI**2/6)<1e-9);assert(Math.abs(zeta(.5,0)[0]+1.4603545)<1e-6)
for(const h of heights)assert(hardy(h-.02)*hardy(h+.02)<0,h)
adjust('ztWalkParam0',1);reports('ztWalkRead','no value');adjust('ztWalkParam0',.5);reports('ztWalkRead','-1.460'.replace('-','−'))
reports('ztLineRead','The nearest zero has t ≈ 21.022');reports('ztWaveRead','0 pairs');adjust('ztWaveParam0',30);reports('ztWaveRead','30 pairs')
assert.deepEqual([A[5],A[9],A[13]],[-12n,3024n,-4390848n]);for(let a=5;a<=81;a+=4)for(let p=3;p<=a;p+=4)if(isPrime(p))assert(A[a]%BigInt(p)**BigInt(Math.floor(a*p/(p*p-1)))===0n)
reports('ztLemRead','−4,390,848');reports('ztCurveRead','30 points')
press('ztCurvePrime',0);reports('ztCurveRead','3 points');for(let i=0;i<8;i++){press('ztCurvePrime',i);assert(!/undefined|NaN/.test($('#ztCurveRead').innerHTML))}
adjust('ztCurveParam0',0);adjust('ztCurveParam1',0);reports('ztCurveRead','sharp point')
adjust('ztRootParam0',.5);reports('ztRootRead','it gives the Riemann hypothesis');press('ztRootCost',1);adjust('ztRootParam0',.33);reports('ztRootRead','0.67')
endpoints()
for(const q of ['Stepanov','lemniscate','Landau'])assert(results(q).includes('riemann-zeta-function.html'),q)
`)
// Tensors and Multilinear Algebra, Tensor Rank and Arithmetic Tensor Geometry, 24 December 2026.
run('tensors-and-multilinear-algebra',activityTools+`
reports('tnCutRead','(3, 1) MPa');adjust('tnCutParam0',32);reports('tnCutRead','almost exactly straight');adjust('tnCutParam0',122);reports('tnCutRead','1.38')
for(const [i,w] of ['Bilinear','Bilinear','Not bilinear','Not bilinear','Not bilinear','Bilinear'].entries()){press('tnSlotPick',i);reports('tnSlotRead','<b>'+w)}
reports('tnBasisRead','<b>8</b>');reports('tnBasisRead','<b>13</b>');reports('tnBasisRows','(0.5, 2)');adjust('tnBasisParam0',.5);adjust('tnBasisParam1',-1);reports('tnBasisRead','<b>8</b>');reports('tnBasisRead','<b>13</b>')
reports('tnSimpleRead','Two products');adjust('tnSimpleParam3',6);reports('tnSimpleRead','(1, 3) ⊗ (1, 2)');adjust('tnSimpleParam0',0);adjust('tnSimpleParam1',0);reports('tnSimpleRead','(0, 1) ⊗ (3, 6)')
for(const [i,w] of ['type (1, 1)','a number','type (1, 1)','a number','Not allowed','type (2, 2)'].entries()){press('tnIndexPick',i);reports('tnIndexRead',w)}
for(const [s,w] of [['A^i_j B^j_i','a number'],['A^i_j B^j_k C^k_j','Not allowed'],['','at least one'],['<b>','is not a letter'],['c','27 components']]){$('#tnIndexIn').value=s==='c'?'e_ijk':s;$('#tnIndexIn').oninput();reports('tnIndexRead',w)}
reports('tnCountRead','<b>6</b>');adjust('tnCountParam0',4);adjust('tnCountParam1',4);reports('tnCountRead','<b>35</b>');reports('tnCountRead','<b>1</b>')
reports('tnWedgeRead','<b>5 e₁ ∧ e₂</b>');adjust('tnWedgeParam2',3);adjust('tnWedgeParam3',1);reports('tnWedgeRead','dependent')
reports('tnPatchRead','0.5236');reports('tnPatchRead','0.589')
endpoints()
assert(results('wedge product').includes('#tensor-wedge'));assert(results('universal property').includes('#tensor-tensorproduct'))
for(const q of ['contravariant','Penrose','spinor'])assert(results(q).includes('algebraic-structures.html'),q)
`)
run('tensor-rank-and-arithmetic-tensor-geometry',activityTools+`
reports('tcSevenRead','rows (19, 22) and (43, 50)');for(let i=0;i<20;i++){$('#tcSevenNew').onclick();reports('tcSevenRead','They agree')}
reports('tcGrowRead','282,475,249');reports('tcBorderRead','0.4');adjust('tcBorderParam0',20);reports('tcBorderRead','10^−6')
reports('tcHullRead','<b>1.486</b>');reports('tcHullRead','nothing extra');adjust('tcHullParam1',0);adjust('tcHullParam3',0);reports('tcHullRead','<b>1</b>');adjust('tcHullParam3',1);reports('tcHullRead','D adds')
reports('tcRankRead','at least rank 59');adjust('tcRankParam2',0);reports('tcRankRead','full rank');adjust('tcRankParam3',60);reports('tcRankRead','rank 40')
reports('tcPlacesRead','all sizes: 1<');adjust('tcPlacesParam0',197);adjust('tcPlacesParam1',192);reports('tcPlacesRead','all sizes: 1<');reports('tcPlacesRows','64')
for(const i of [0,1,2,0]){press('tcJudgePick',i);reports('tcJudgeRead','Yes.');$('#tcJudgeNext').onclick()}
endpoints()
assert(results('sunflower').includes('#claimed'))
for(const q of ['Strassen','border rank','rigidity'])assert(results(q).includes('tensor-rank-and-arithmetic-tensor-geometry.html'),q)
`)
run('teaching-machines-to-classify',activityTools+`
reports('clThreeRead','chinstrap, with 72.9%');adjust('clThreeParam0',40);adjust('clThreeParam1',18);reports('clThreeRead','called Adélie');adjust('clThreeParam0',50);adjust('clThreeParam1',15);reports('clThreeRead','called gentoo')
assert.equal(JSON.stringify(confusion()),'[[149,2,0],[5,58,5],[0,2,121]]')
assert.equal(three.filter(p=>largest(scores3(p))!==p[2]).length,12)
{const X=three.map(p=>std3(p).slice(0,2)),f=[0,1,2].map(k=>logistic(X,three.map(p=>p[2]===k?1:0),.1)),S=X.map(x=>f.map(g=>g(x)));assert.equal(S.filter(s=>s.every(v=>v<=0)).length,27);assert.equal(S.filter(s=>s.filter(v=>v>0).length>1).length,12);assert.equal(S.filter((s,i)=>largest(s)!==three[i][2]).length,15)}
press('clBendHow',0);reports('clBendRead','43 of 90');press('clBendHow',1);reports('clBendRead','9 of 90');press('clBendHow',2);reports('clBendRead','0 of 90')
reports('clPickRead','value: Ride');reports('clPickRead','with 16.3%');press('clPickTwin',1);reports('clPickRead','with 28.0%');press('clPickTwin',0);adjust('clPickParam0',50);reports('clPickRead','value: Walk');for(const i of [0,1,2])adjust('clPickParam'+i,0);reports('clPickRead','at least one')
reports('clActRead','Ask a person');adjust('clActParam0',2);reports('clActRead','Ask a person');adjust('clActParam0',1.5);reports('clActRead','Paper bin');adjust('clActParam0',8);adjust('clActParam2',8);reports('clActRead','Battery bin')
for(const q of ['conditional logit','confusion matrix','masking'])assert(results(q).includes('teaching-machines-to-classify.html'),q)
`)
// Chess boards in the tests, and the sliders of Advanced Chess, 24 December 2026.
run('tests',`
const chessQuestions=tested.flatMap(questionsFor).filter(q=>q.kind==='board'||q.kind==='marks')
assert(chessQuestions.length>=41)
const choose=(q,a,...names)=>names.reduce((s,n)=>q.hit(s,'abcdefgh'.indexOf(n[0])+8*(n[1]-1)),a)
for(const q of chessQuestions){
 const best=q.answer()
 if(q.kind==='marks'){
  let a=q.start();for(const i of best.on)a=q.hit(a,i)
  assert(q.ok(a));assert(!q.ok(q.hit(a,best.on[0])));continue
 }
 // Play the first line by choosing squares, as a reader does. The other side has to answer by itself.
 let a=q.start()
 for(let i=0;i<best.moves.length;i+=2){
  const m=best.moves[i];assert(!q.ready(a))
  if(m[4])a=q.hit(a,66+'qrbn'.indexOf(m[4]))
  a=choose(q,a,m.slice(0,2),m.slice(2,4))
 }
 assert.deepEqual(a.moves,best.moves,q.ask);assert(q.ready(a)&&q.ok(a),q.ask)
 assert.equal(q.hit(a,64).moves.length,best.moves.length-1)
 // Every other first move gets an answer or ends the question, and undo takes both back.
 const start=q.start(),pieces=Array.from({length:64},(_,i)=>i)
 for(const i of pieces){
  const held=q.hit(start,i);if(held.held<0)continue
  for(const j of pieces){const next=q.hit(held,j);if(next.moves.length){assert(!/NaN|undefined/.test(q.draw(next,false)));assert(q.ready(next)||next.moves.length===2);assert.equal(q.hit(next,64).moves.length,0)}}
 }
}
const fork=chessQuestions.find(q=>q.ask.includes('attacks the king and the queen at once'))
let queen=choose(fork,fork.start(),'c7','c8');assert.equal(queen.moves[0],'c7c8q');assert(!fork.ok(queen))
`)
run('advanced-chess',activityTools+`
reports('acEloRead','Expected score in one game: 0.24');reports('acEloRead','ten games: 2.4');reports('acEloRead','+12')
adjust('acEloParam2',0);reports('acEloRead','−48')
reports('acEvalRead','From 0.0 to −2.0');reports('acEvalRead','from 50% to 32%');adjust('acEvalParam0',8);reports('acEvalRead','a loss of 5 points')
endpoints()
`)
// The Riemann Zeta Function, second edition with the full outline and the Gaussian zeta function, 24 December 2026.
run('riemann-zeta-function',activityTools+`
reports('ztGapRead','integrable')
adjust('ztGapParam1',.60);reports('ztGapRead','ln x')
adjust('ztGapParam1',.61);reports('ztGapRead','inconclusive')
adjust('ztGapParam0',.62);reports('ztGapRead','integrable')
reports('ztExtractRead','Every class at norm 25')
adjust('ztExtractParam0',13);reports('ztExtractRead','6 prime classes and 24 prime elements')
adjust('ztExtractParam0',49);reports('ztExtractRead','Norm 49 contributes 4 prime elements')
adjust('ztExtractParam0',3);reports('ztExtractRead','no points')
adjust('ztExtractParam0',2);reports('ztExtractRead','1 prime class and 4 prime elements')
assert.deepEqual([[1,1],[-1,-1],[0,-3],[3,0]].map(gaussianLabel),['1 + i','−1 − i','−3i','3'])
const full=extractGaussian(600)
assert.equal(full.primes.reduce((x,y)=>x+4*y,0),432)
for(let n=1;n<=600;n++){
 const expected=full.points[n].filter(([a,b])=>a&&b?isPrime(n):isPrime(Math.sqrt(n))&&Math.sqrt(n)%4===3)
 assert.equal(full.primes[n]*4,expected.length,n)
 if(expected.length)assert.deepEqual(full.points[n],expected)
 if(n>=2&&n<=100){
  assert.deepEqual(extractGaussian(n).primes,full.primes.slice(0,n+1))
  adjust('ztExtractParam0',n)
  assert(!/NaN|undefined/.test($('#ztExtractRows').innerHTML))
 }
}
for(const q of ['Gaussian prime extraction','theta integral'])assert(results(q).includes('riemann-zeta-function.html'),q)
reports('ztGaussRead','There are 60 Gaussian primes with norm up to 50');reports('ztGaussRead','2 of them are zeros: −3, −7.')
adjust('ztGaussParam0',600);reports('ztGaussRead','There are 432 Gaussian primes');reports('ztGaussRead','5 of them are zeros: −3, −7, −11, −19, −23.')
adjust('ztGaussParam0',2);reports('ztGaussRead','None of them is a zero');press('ztGaussView',1);reports('ztGaussRead','strictly between 0 and 1');press('ztGaussView',0);reports('ztGaussRead','primes ≡ 3 (mod 4)')
endpoints()
for(const q of ['Chowla','seesaw','Gaussian zeta'])assert(results(q).includes('riemann-zeta-function.html'),q)
`)
run('number-theory',activityTools+`
endpoints()
for(const q of ['Deuring','class number','Siegel–Weil'])assert(results(q).includes('number-theory.html'),q)
`)
// Five lessons added on 25 December 2026.
run('agriculture-and-crop-rotation',activityTools+`
reports('fmFieldRead','the last one 1.1 t/ha');press('fmFieldPlan',2);reports('fmFieldRead','averages 1.8 t');press('fmFieldPlan',0)
adjust('fmWormParam0',50);reports('fmWormRead','24')
endpoints()
for(const q of ['take-all','rootworm','fallow'])assert(results(q).includes('agriculture-and-crop-rotation.html'),q)
`)
run('machine-industry-and-the-factory',activityTools+`
reports('fcFitRead','63.0% of products');reports('fcLineRead','40 brackets an hour');press('fcLineHelp',3);reports('fcLineRead','80 brackets an hour')
endpoints()
for(const q of ['lights-out','bottleneck'])assert(results(q).includes('machine-industry-and-the-factory.html'),q)
`)
run('rhythm-and-beat',activityTools+`
adjust('rbPolyParam0',6);adjust('rbPolyParam1',4);reports('rbPolyRead','meets twice');adjust('rbPolyParam0',5);adjust('rbPolyParam1',3);reports('rbPolyRead','15 small steps')
assert.deepEqual([[3,8],[5,8]].map(p=>euclid(...p).map(Number).join('')),['10010010','10110110'])
endpoints()
for(const q of ['polyrhythm','clave'])assert(results(q).includes('rhythm-and-beat.html'),q)
`)
run('how-culture-spreads',activityTools+`
adjust('cuCurveParam0',3);adjust('cuCurveParam1',0);reports('cuCurveRead','busiest month is month 1,')
reports('cuCrowdRead','100 of 100');press('cuCrowdPick',1);reports('cuCrowdRead','1 of 100');adjust('cuCrowdParam0',2);reports('cuCrowdRead','100 of 100')
press('cuNetNeed',1);reports('cuNetRead','reaches 40 of 40');press('cuNetKind',1);$('#cuNetNew').onclick();assert(+$('#cuNetRead').innerHTML.match(/reaches ([0-9]+)/)[1]<10)
for(let k=1;k<=20;k++)assert(ties(true,k).every(s=>s.size===4),k)
reports('cuChainRead','5.9 of 10');adjust('cuChainParam2',2);reports('cuChainRead','9.5 of 10')
endpoints()
for(const q of ['complex contagion','Granovetter'])assert(results(q).includes('how-culture-spreads.html'),q)
`)
run('the-essence-of-comedy',activityTools+`
press('cmTurnPick',1);reports('cmTurnRead','8 words follow');reports('cmThreeRead','item number 3')
adjust('cmMapParam0',8);reports('cmMapRead','Too close');adjust('cmMapParam1',6);reports('cmMapRead','could be funny')
reports('cmSoonRead','Too soon until about day 10');reports('cmKnowRead','About 51 of 100');reports('cmBackRead','after about 7 minutes')
endpoints()
for(const q of ['benign violation','callback'])assert(results(q).includes('the-essence-of-comedy.html'),q)
`)
// Six case studies of December 25, 2026.
run('campaign-trail-1960',activityTools+`
endpoints()
assert.equal(states.length,50);assert.equal(states.reduce((n,s)=>n+s[1],0),522)
assert.equal(count(0).kennedy,303);assert.equal(count(0).nixon,219);assert.equal(count(0).lead,118574)
assert(count(.1).lead<0&&count(.1).kennedy>=need);assert(count(.3).kennedy<need&&count(.3).nixon<need);assert.deepEqual(count(-.3).moved,['California'])
const cost=(...names)=>names.reduce((n,x)=>n+voters(states.find(s=>s[0]===x)),0)
assert.equal(cost('Hawaii','Illinois','New Mexico','Nevada'),6883);assert.equal(cost('Hawaii','Illinois','Missouri','New Mexico','Nevada'),11874);assert.equal(cost('Illinois','Texas'),27559)
for(const i of [0,1,3,4])$('#c60Close'+i).checked=true;tip();reports('c60CloseRead','6,883 voters in 4 states');reports('c60CloseRead','the House of Representatives chooses')
$('#c60Close2').checked=true;tip();reports('c60CloseRead','Nixon 269. Nixon has a majority')
press('c60AlaPick',1);reports('c60AlaRead','Nixon leads the country by 58,181 votes')
press('c60BuyPick',0);reports('c60BuyRead','41 broadcasts, 36 of them');reports('c60BuyRead','bought 18, 12 of them')
press('c60BuyPick',1);reports('c60BuyRead','300 minutes and the Republicans 225');reports('c60BuyRead','30% of the Democratic time and 67%')
press('c60BuyPick',2);reports('c60BuyRead','$12,520 for each broadcast and the Republicans about $27,286')
assert.deepEqual([[18,0],[41,0],[18,.8],[41,.8],[41,1]].map(([n,r])=>Math.round(100*reached(n,.05,r))),[60,88,20,38,5])
adjust('c60ReachVarsParam0',41);reports('c60ReachRead','88% of homes');adjust('c60ReachVarsParam2',100);reports('c60ReachRead','5% of homes');reports('c60ReachRead','41.0 on average')
`)
run('limewire-and-napster',activityTools+`
endpoints()
assert.equal(reach(4,7),4372);assert.equal(reach(2,5),10);adjust('npFloodVarsParam0',8);reports('npFloodRead','all 50,000 peers')
const every=[0,1,2,3,4]
assert.equal(finders([],true).length,30);assert.equal(finders([],true,false).length,0);assert.equal(finders([],false).length,30)
assert(finders(every,false).length<=8);assert.equal(finders(every,true).length,25)
let sum=0;for(let a=0;a<30;a++)for(let b=a+1;b<30;b++)sum+=finders([a,b],false).length/28
assert(sum/435>.85)
press('npNetKind',0);press('npNetHit',3);reports('npNetRead','0 of 30 remaining peers');press('npNetKind',1);reports('npNetRead','30 of 30');press('npNetHit',1);$('#npNetAgain').onclick();reports('npNetRead','of 25 remaining peers')
`)
run('the-sunflower-lemma',activityTools+`
endpoints()
assert.equal(pairs.length,21);assert.equal(sunflowerIn(best),null);assert(sunflowerIn([[1,2],[1,3],[1,4]]));assert(sunflowerIn([[1,2],[3,4],[5,6]]));assert.equal(sunflowerIn([[1,2],[2,3],[1,3]]),null)
// No family of seven pairs on seven points escapes.
let largest=0;(function grow(from,list){largest=Math.max(largest,list.length);for(let i=from;i<21;i++){const next=[...list,pairs[i]];if(!sunflowerIn(next))grow(i+1,next)}})(0,[])
assert.equal(largest,6)
const triples=[...'123 134 145 156 126 235 346 245 356 246'.split(' ')].map(t=>[...t].map(Number)),twice=[...triples,...triples.map(t=>t.map(n=>n+6))]
assert.equal(twice.length,20);assert.equal(sunflowerIn(twice),null)
assert.equal(passed(20),25);assert(Math.abs(10**factorial(3)-48)<1e-6)
$('#sfShow').onclick();reports('sfRead','6 pairs, and no sunflower');$$('#sfPairs button')[2].onclick();reports('sfRead','A sunflower: ');$('#sfClear').onclick();reports('sfRead','0 pairs')
`)
run('tornado-outbreak-november-2025',activityTools+`
endpoints()
reports('trbPathRead','rated F1 for now');for(const i of [1,2,6,7])$('#trbTown'+i).checked=true;survey();reports('trbPathRead','rated F2 for now');$('#trbTown3').checked=true;survey();reports('trbPathRead','This is the final rating')
assert.deepEqual(old.slice(0,5).map(Math.round),[64,118,181,254,333]);reports('trbScaleRead','F3 on the original scale and EF4');scales(60);reports('trbScaleRead','below F0');scales(500);reports('trbScaleRead','F5 on the original')
adjust('trbTimeVarsParam0',80);adjust('trbTimeVarsParam1',20);adjust('trbTimeVarsParam2',5);adjust('trbTimeVarsParam3',6);reports('trbTimeRead','after 15.0 minutes');reports('trbTimeRead','4.0 minutes to spare');reports('trbTimeRead','at most 83 seconds')
`)
run('rise-and-fall-of-the-labubu',activityTools+`
endpoints()
assert.equal(even(72),50);assert(Math.abs(found(72,72)-.6347)<.001);assert.equal(Math.round(resale(450,3)),501);assert(Math.abs(resale(450,3)-resale(450,30)-230.26)<.01)
press('lbComparePick',0);reports('lbCompareRead','fell by 7.5%');press('lbComparePick',1);reports('lbCompareRead','fell by 52.4%');press('lbComparePick',2);reports('lbCompareRead','7.1 times as high')
adjust('lbPriceVarsParam0',10);adjust('lbPriceVarsParam1',60);reports('lbPriceRead','Everybody who is interested')
`)
run('photoshop-and-photocraft',activityTools+`
endpoints()
assert.deepEqual(mix(255,0,.5,0),[128,188]);for(let m=0;m<4;m++)for(const [b,s] of [[0,0],[255,255],[0,255],[90,200]]){for(const v of mix(b,s,.7,m))assert(v>=0&&v<=255);assert.deepEqual(mix(b,s,0,m),[b,b])}
assert.deepEqual(mix(90,255,1,1),[90,90]);assert.deepEqual(mix(90,0,1,2),[90,90])
press('phHowPick',4);reports('phHowRead','133 of 256');adjust('phChainVarsParam0',85);adjust('phChainVarsParam1',10);reports('phChainRead','20 of 100 jobs');reports('phChainRead','99.0%')
`)
// The FL Studio tutorial of December 25, 2026.
run('make-a-song-in-fl-studio',activityTools+`
endpoints()
assert.equal(called(60),'C5');assert.deepEqual(bars.map(b=>b.chord.map(called).join(' ')),['C5 E5 G5','B4 D5 G5','C5 E5 A5','C5 F5 A5']);assert.deepEqual(bars.map(b=>called(b.bass)),['C3','G3','A3','F3'])
assert.deepEqual(bars.map(b=>b.tune.map(called).join(' ')),['E6 G6 E6','D6 E6 D6','C6 D6 E6','C6 A5 C6'])
for(const b of bars){assert.equal(b.bass%12,b.root);assert.deepEqual([...new Set(b.chord.map(n=>(n-b.root+12)%12))].sort((x,y)=>x-y),[0,b.quality===' minor'?3:4,7]);for(const n of [b.tune[0],b.tune[2]])assert(b.chord.some(c=>c%12===n%12))}
reports('fsBeatRead','Kick on 1, 9, 11. Clap on 5, 13. Hat on 1, 3, 5');press('fsBeatSet',3);reports('fsBeatRead','Every step is off');press('fsBeatSet',0)
adjust('fsKeyVarsParam0',2);reports('fsKeyRead','D major, A major, B minor, G major');reports('fsKeyRead','chord D5 F♯5 A5');adjust('fsKeyVarsParam0',0);press('fsKeyPick',1);reports('fsKeyRead','A minor, F major, C major, G major')
reports('fsPlanRead','36 bars, 1 min 30 s, 45 clips');reports('fsMixRead','the total is +6.0 dB')
for(const q of ['piano roll','fruityloops'])assert(results(q).includes('make-a-song-in-fl-studio.html'),q)
`)
// Game Theory and The Life of Stars, December 25, 2026.
run('game-theory',activityTools+`
reports('gtBillRead','Lobster is better for you by $6.67');adjust('gtBillParam1',0);reports('gtBillRead','by $6.67');adjust('gtBillParam0',2);reports('gtBillRead','equally good');adjust('gtBillParam0',1);reports('gtBillRead','Pasta is better')
reports('gtCellRead','does not last');press('gtRow',1);press('gtCol',1);reports('gtCellRead','is an equilibrium')
for(const [g,n] of [[0,1],[1,2],[2,2],[3,2],[4,0]]){press('gtGame',g);let hits=0;for(const i of [0,1])for(const j of [0,1]){press('gtRow',i);press('gtCol',j);if($('#gtCellRead').innerHTML.includes('is an equilibrium'))hits++}assert.equal(hits,n,'game '+g)}
adjust('gtKickParam0',44);reports('gtKickRead','78.8%');adjust('gtKickParam0',100);reports('gtKickRead','64.0%')
press('gtTakePick',2);press('gtTakePick',0);press('gtTakePick',2);reports('gtTakeRead','left, and it is your turn')
$('#gtTakeAgain').onclick();press('gtTakePick',2);for(const [left,k] of [[11,2],[7,2],[3,2]]){reports('gtTakeRead',left+' counters are left');press('gtTakePick',k)}reports('gtTakeRead','You took the last counter and won');press('gtTakePick',0);reports('gtTakeRead','Start again')
$('#gtTakeAgain').onclick();for(let i=0;i<4;i++)press('gtTakePick',0);reports('gtTakeRead','The opponent took the last')
reports('gtFutureRead','Cooperation is worth more by 6.0');adjust('gtFutureParam0',50);reports('gtFutureRead','worth the same');adjust('gtFutureParam0',20);reports('gtFutureRead','Betrayal is worth more')
reports('gtBidRead','You win and pay $50');adjust('gtBidParam0',80);adjust('gtBidParam1',70);reports('gtBidRead','costs you $10');adjust('gtBidParam0',40);reports('gtBidRead','cannot do better')
adjust('gtOfferParam0',37);reports('gtOfferRead','$57.8')
endpoints()
for(const q of ['Nash equilibrium','tit for tat','Vickrey'])assert(results(q).includes('game-theory.html'),q)
`)
run('the-life-of-stars',activityTools+`
reports('stShiftRead','0.769 arcseconds');reports('stShiftRead','6.4 km');adjust('stShiftParam0',100);reports('stShiftRead','0.010 arcseconds')
adjust('stHeatParam0',3600);reports('stHeatRead','805 nanometers, in the infrared');adjust('stHeatParam0',12100);reports('stHeatRead','ultraviolet')
reports('stLinesRead','All 4 lines of hydrogen');press('stLinesPick',2);reports('stLinesRead','0 of its 4');press('stLinesPick',1);reports('stLinesRead','All 2 lines of sodium')
press('stMapPick',2);reports('stMapRead','764 times the radius');reports('stMapRead','3.6 times the distance');press('stMapPick',4);reports('stMapRead','0.0081 times');press('stMapPick',3);reports('stMapRead','78.8 times')
reports('stFuelRead','4,900 years');press('stFuel',1);reports('stFuelRead','31.0 million years');press('stFuel',2);reports('stFuelRead','billion years')
reports('stMassRead','10.0 billion years');adjust('stMassM',1.3);reports('stMassRead','5.6 million years');adjust('stMassM',-1);reports('stMassRead','3.2 trillion years')
reports('stClusterRead','all 120');adjust('stClusterAge',.25);reports('stClusterRead','above 2.0 solar masses')
endpoints()
for(const q of ['parallax','white dwarf','Betelgeuse'])assert(results(q).includes('the-life-of-stars.html'),q)
`)

// Seven tutorials added on 25 December 2026.
run('solve-a-rubiks-cube',activityTools+`
const tried=globalThis.CUBE.run(solved(),"R U R' U'");assert(!isSolved(tried));assert(isSolved(run(solved(),Array(6).fill("R U R' U'").join(' '))))
for(const mixed of ["R U2 F' L D B2 R' U L2 F D' B R2 U' F L' B' D2 R F2","L2 B' U R D' F2 R' B U' L F' D R2 U B2 L' D' F U2 R'","F B' U D' R L' F2 B R2 D L U' B' F' D2 L2 R U B D"]){let s=run(solved(),mixed),n=0,stage=-1;while(!isSolved(s)&&n++<80){const a=advise(s);assert(a.stage>=stage);stage=a.stage;s=run(s,a.moves)}assert(isSolved(s),mixed)}
`)
run('compare-prices-at-the-store',activityTools+`
endpoints()
reports('unitRead','$0.94 for 100 g');reports('unitRead','13% more');$('#unitCost1').value='4.80';$('#unitCost1').oninput();reports('unitRead','cost the same');$('#unitKind1').value='mL';$('#unitKind1').onchange();reports('unitRead','cannot be compared')
$('#unitKind1').value='g';$('#unitSize1').value='0';$('#unitSize1').oninput();reports('unitRead','above zero')
reports('unitOfferRead','$1.33');adjust('unitOffersParam0',1);reports('unitOfferRead','a third off the price');reports('unitWasteRead','33% spoils')
`)
run('bake-a-loaf-of-bread',activityTools+`
endpoints()
reports('breadScaleRead','840 g');reports('breadWarmRead','1 hour 20 minutes');reports('breadWarmRead','32 °C');assert(Math.abs(minutes(25)/minutes(35)-2.37)<1e-9)
`)
run('draw-a-map-of-your-neighborhood',activityTools+`
endpoints()
reports('mapScaleRead','1:2,500');reports('mapPaceRead','1.48 m');reports('mapLoopRead','18.8 m after a walk of 598 m');adjust('mapLoopVarsParam0',0);reports('mapLoopRead','18.8 m')
const closed=share(example.slice(0,4),1.48,-10).at(-1);assert(Math.hypot(...closed)<1e-9);assert(Math.abs(track([[0,10],[90,10],[180,10],[270,10]],1,0).gap)<1e-9)
$('#mapB0').value='';loop();reports('mapLoopRead','Leg 1 needs')
`)
run('take-apart-an-argument',activityTools+`
assert.equal(standing([true,false,true,true,false]).joint,false);assert.equal(standing([true,false,true,true,false]).single,true);assert.equal(standing([true,true,true,false,true]).joint,true)
letter.forEach((l,i)=>$('#argRole'+i).value=String(l[1]));$('#argCheck').onclick();reports('argSortRead','6 of 6')
`)
run('remember-what-you-learn',activityTools+`
endpoints()
for(const [d,g] of known)assert(Math.abs(gapFor(d)-g)<1e-9);reports('recallPlanRead','about 11 days');press('recallWhen',2);reports('recallRead','56% against 42%')
$('#recallExample').onclick();assert.equal(cards.length,3);$('#recallShow').onclick();$('#recallKnew').onclick();assert.equal(cards.at(-1).box,1);$('#recallShow').onclick();$('#recallMissed').onclick();assert.equal(cards.at(-1).box,0)
`)
run('make-a-flip-book',activityTools+`
endpoints()
assert.deepEqual(Array.from({length:9},(_,i)=>round(60*real(i,8),1)),['60.0','59.1','56.3','51.6','45.0','36.6','26.3','14.1','0.0']);assert.equal(real(3,8),real(13,8))
reports('flipSpaceRead','7.5 mm and the last is 7.5 mm');press('flipSpace',1);reports('flipSpaceRead','from 1.2 m')
`)
// Shannon Entropy and Information Theory, December 25, 2026.
run('shannon-entropy-and-information-theory',activityTools+`
reports('shQuestRead','brings 0.34 bits');adjust('shQuestParam0',8);reports('shQuestRead','brings 1.00 bits')
reports('shBlockRead','uses 1.000 digits');adjust('shBlockParam0',2);reports('shBlockRead','uses 0.645 digits');adjust('shBlockParam0',6);reports('shBlockRead','uses 0.470 digits');adjust('shBlockParam1',50);reports('shBlockRead','Nothing is wasted')
reports('shTypicalRead','63 digits');adjust('shTypicalParam0',1000);reports('shTypicalRead','532 digits');reports('shTypicalRead','469 bits')
reports('shGuessRead','Nothing counted');const guess=k=>press('shGuessKeys','ABCDEFGHIJKLMNOPQRSTUVWXYZ '.indexOf(k));guess('Z');reports('shGuessRead','Not Z');guess('I');reports('shGuessRead','0 of 1 character');for(const k of 'DGE WAS CLOSED AFTER')guess(k);reports('shGuessRead','20 of 21');reports('shGuessRead','is 0.28 bits');$('#shGuessTell').onclick();reports('shGuessRead','It was a space');$('#shGuessNext').onclick()
reports('shJointRead','right on 80% of days and tells you 0.105 bits');adjust('shJointParam1',0);adjust('shJointParam2',0);reports('shJointRead','right on 90% of days and tells you 0.000 bits');adjust('shJointParam2',100);reports('shJointRead','always wrong')
reports('shHamRead','whole again');press('shHamBits',5);reports('shHamRead','3 of 7 digits are wrong');press('shHamBits',5);press('shHamBits',1);reports('shHamRead','arrived as it was sent');for(let i=0;i<7;i++){press('shHamBits',i);reports('shHamRead','whole again');press('shHamBits',i)}
reports('shCodesRead','0.531 bits');reports('shCodesRead','2.8% wrong');reports('shCodesRead','above the capacity');adjust('shCodesParam0',1);reports('shCodesRead','below the capacity')
endpoints()
for(const q of ['Shannon entropy','mutual information','Hamming code'])assert(results(q).includes('shannon-entropy-and-information-theory.html'),q)
`)
run('neural-networks',activityTools+`
reports('nnConvRead','448 parameters and 110592 multiplications');reports('nnConvRead','7 × 7')
adjust('nnConvParam1',1);reports('nnConvRead','5 × 5')
reports('nnRouteRead','3.500');reports('nnRouteRead','2.8125, -2.8125, 0');adjust('nnRouteParam3',1);reports('nnRouteRead','0, 0, 0')
reports('nnLoadRead','[7, 2, 2, 1]');reports('nnLoadRead','Above capacity 3');adjust('nnLoadParam0',3);reports('nnLoadRead','Above capacity 0')
`)
run('making-a-conscipendium-style-neural-network-in-rust',activityTools+`
reports('rsCaseRead','64.67% → 64.67%');reports('rsCaseRead','12.14% → 93.24%')
adjust('rsCaseParam3',1);reports('rsCaseRead','16.46% → 85.45%')
reports('rsGainRead','0.2880');adjust('rsGainParam2',0);reports('rsGainRead','0.1800')
endpoints()
`)

// Optimizing Neural Networks, December 25, 2026.
run('optimizing-neural-networks',activityTools+`
reports('onTraceRead','4.500');adjust('onTraceParam0',20);adjust('onTraceParam1',1);adjust('onTraceParam2',.2);reports('onTraceRead','12.000')
reports('onStateRead','192 MiB');reports('onStateRead','Hybrid 16.5 MiB');adjust('onStateParam0',1);reports('onStateRead','Full cache 6 MiB');reports('onStateRead','Hybrid 6 MiB')
reports('onBudgetRead','the same as DeepSeek-V3');reports('onBudgetRead','2.7 million');adjust('onBudgetParam0',74);adjust('onBudgetParam1',29.6);reports('onBudgetRead','4.00 times')
reports('onStepRead','strength of 0.05');adjust('onStepParam0',5);reports('onStepRead','strength of 0.76');adjust('onStepParam1',.01);reports('onStepRead','strength of 0.68')
reports('onExpertRead','takes 10 turns');adjust('onExpertParam0',5);reports('onExpertRead','takes 4 turns');adjust('onExpertParam0',6);reports('onExpertRead','takes 3 turns')
reports('onLookRead','15.6 times fewer');adjust('onLookParam0',64);reports('onLookRead','2.05 billion');adjust('onLookParam0',2);reports('onLookRead','Nothing is saved')
reports('onGateRead','receives 10.0');adjust('onGateParam0',-5);reports('onGateRead','receives 5.5');press('onGateKind',1);reports('onGateRead','receives 0.1');press('onGateKind',2);reports('onGateRead','receives 0.0')
adjust('onDepthParam2',60);reports('onDepthRead','to 3,654');adjust('onDepthParam1',.1);reports('onDepthRead','stays at 12')
for(let i=0;i<60;i++)$('#onMarkMany').onclick();assert(+$('#onMarkRead').innerHTML.match(/right (\\d+)%/)[1]>=80,'marks teach checking')
press('onMarkStart',1);for(let i=0;i<60;i++)$('#onMarkMany').onclick();const stuck=+$('#onMarkRead').innerHTML.match(/right (\\d+)%/)[1];assert(stuck>=30&&stuck<=40,'an absent way stays absent')
adjust('onVoteParam1',3);reports('onVoteRead','vote is right 64.8%');adjust('onVoteParam0',40);adjust('onVoteParam1',33);reports('onVoteRead','vote lost')
reports('onErrorRead','about 25.2 points');reports('onErrorRead','needs about 391 questions');adjust('onErrorParam0',5000);reports('onErrorRead','larger than that')
endpoints()
for(const q of ['mixture of experts','Muon','reward hacking'])assert(results(q).includes('optimizing-neural-networks.html'),q)
`)

// Five case studies added on 25 December 2026.
run('the-peppered-moth',activityTools+`
endpoints()
adjust('pmCostParam0',17);reports('pmRead','This cost fits');adjust('pmCostParam0',5);reports('pmRead','too weak');adjust('pmCostParam0',10);reports('pmRead','gives 70')
press('pmWhich',1);adjust('pmCostParam0',29);reports('pmRead','This cost fits');adjust('pmCostParam0',40);reports('pmRead','too strong')
reports('pmLuckRead','27.5%');reports('pmLuckRead','13.1%');reports('pmLuckRead','is 14.4 points');press('pmSet',1);reports('pmLuckRead','is 7.9 points')
for(const q of ['natural selection','Kettlewell','melanism'])assert(results(q).includes('the-peppered-moth.html'),q)
`)
run('the-rosetta-stone',activityTools+`
reports('rsRead','No sound is known yet');press('rsKnown',1);reports('rsRead','Known sounds fill 4 of 9 places');reports('rsRead','? L E O P ? ? ? ?');press('rsKnown',2);reports('rsRead','Every sound sign is known')
press('rsName',2);reports('rsRead','Known sounds fill 5 of 9 places')
for(const q of ['hieroglyphs','Champollion'])assert(results(q).includes('the-rosetta-stone.html'),q)
`)
run('the-hammond-organ',activityTools+`
endpoints()
$('#hmOwn').onclick();reports('hmRead','85 and 104 teeth give 261.54 Hz');reports('hmRead','0.58 cents too low');$('#hmBest').onclick();reports('hmRead','85 and 104')
press('hmNote',2);$('#hmBest').onclick();reports('hmRead','61 and 47 teeth');press('hmNote',3);$('#hmOwn').onclick();reports('hmRead','This is exact')
reports('hmMixRead','13.0 cents sharp');press('hmMix',1);reports('hmMixRead','cents flat')
for(const q of ['tonewheel','drawbar'])assert(results(q).includes('the-hammond-organ.html'),q)
`)
run('deep-blue-and-kasparov',activityTools+`
endpoints()
const need=[];for(const i of [0,1,2]){press('dbOrder',i);let n=0;while(!$('#dbNext').disabled&&n<10){$('#dbNext').onclick();n++}need.push(n);reports('dbTreeRead','is worth 5')}assert.equal(Math.min(...need),5);assert.equal(Math.max(...need),9)
adjust('dbSpeedParam0',8.1);press('dbHow',1);reports('dbDepthRead','13.6 plies');press('dbHow',0);reports('dbDepthRead','7.0 plies')
for(const q of ['Kasparov','minimax'])assert(results(q).includes('deep-blue-and-kasparov.html'),q)
`)
run('clever-hans',activityTools+`
reports('chRead','cannot tell them apart');press('chKnow',1);reports('chRead','8% of 49');press('chSee',1);reports('chRead','no row for both');press('chKnow',0);reports('chRead','6% of 35')
for(let k=0;k<3;k++){$('#chNew').onclick();let n=0;do{$('#chTap').onclick();n++}while(!$('#chManRead').textContent.includes('head goes up')&&n<20);assert(n>=3&&n<=12);$('#chStop').onclick();reports('chManRead','Right. The answer was '+n)}
for(const q of ['Pfungst','double-blind'])assert(results(q).includes('clever-hans.html'),q)
`)

run('basics-of-trigonometry',activityTools+`
reports('tgRead','Hypotenuse 5 m')
adjust('tgSidesParam0',6);adjust('tgSidesParam1',8)
reports('tgRead','Sine 0.6, cosine 0.8, tangent 0.75')
adjust('tgTurnParam0',150);reports('tgCoords','-0.866')
for(const d of [-270,-90,90,270,450]){adjust('tgTurnParam0',d);reports('tgCoords','undefined')}
adjust('tgTurnParam0',360);reports('tgCoords','Cosine (x) 1, sine (y) 0')
reports('tgHeight','8 m high')
adjust('tgClockParam0',24);reports('tgHeight','at 6 s')
endpoints()
`)
run('creating-the-ellipse',activityTools+`
reports('elRead','5 + 5 = 10 cm')
adjust('elPinsParam1',0);reports('elRead','9 + 1 = 10 cm')
adjust('elPinsParam0',0);reports('elRead','Circle.');reports('elRead','Full height 10 cm')
adjust('elTurnParam0',90);reports('elPoint','(0, 3)')
reports('elLength','Numerical rim 255.27')
adjust('elSizeParam1',100);reports('elLength','314.1593')
for(const ratio of [2,25,60,100]){
 adjust('elSizeParam1',ratio)
 let last=0
 for(let k=0;k<8;k++){
  adjust('elSizeParam2',k)
  const [len,rim]=$('#elLength').textContent.match(/total ([0-9.]+) cm. Numerical rim ([0-9.]+)/).slice(1).map(Number)
  assert(last<len&&len<=rim);last=len
 }
}
endpoints()
`)
// begin automorphic forms
run('definite-unitary-groups-and-algebraic-modular-forms',activityTools+`
adjust('unWalkParam0',5);endpoints()
for(const q of ['definite unitary group','algebraic modular form'])assert(results(q).includes('definite-unitary-groups-and-algebraic-modular-forms.html'),q)
`)
run('theta-correspondence-and-the-seesaw',activityTools+`
endpoints()
for(const q of ['Weil representation','seesaw identity'])assert(results(q).includes('theta-correspondence-and-the-seesaw.html'),q)
`)
run('siegel-weil-formula-and-the-length-of-a-lift',activityTools+`
reports('swAvgRead','0, 2, 2');reports('swAvgRead','2/3 × 2 = 1.333');reports('swLeechRead','720 vectors of squared length 2 force 179,280');adjust('swLeechParam0',0);reports('swLeechRead','196,560')
adjust('swSizeParam0',200);reports('swSizeRead','0.42')
adjust('swDensParam1',24);reports('swDensRead','besides 23 is <b>1.326</b>');adjust('swDensParam0',5);reports('swDensRead','One density is 0')
endpoints()
assert(results('Siegel-Weil').includes('siegel-weil-formula-and-the-length-of-a-lift.html'))
`)
run('poincare-series-and-bessel-periods',activityTools+`
adjust('pcHoroParam1',24);reports('pcHoroRead','−24.00');adjust('pcTauParam0',20);reports('pcTauRead','p₁(1) is 2.84')
adjust('pcKloosParam1',199);reports('pcKloosRead','all 45 dots')
endpoints()
for(const q of ['Kloosterman sum','Bessel period'])assert(results(q).includes('poincare-series-and-bessel-periods.html'),q)
`)
run('characters-of-finite-matrix-groups',activityTools+`
reports('fgFillRead','the group has 48 elements');reports('fgLabelRead','has dimension 16 and is cuspidal');reports('fgRowRead','add up to <b>0</b>')
endpoints()
assert(results('cuspidal representation').includes('characters-of-finite-matrix-groups.html'))
`)
run('slopes-of-lattices-and-arakelov-geometry',activityTools+`
reports('slDegRead','= 0.693');adjust('slDegParam0',35);reports('slDegRead','= 0.693');reports('slPolyRead','semistable')
endpoints()
assert(results('Arakelov').includes('slopes-of-lattices-and-arakelov-geometry.html'))
`)
run('hecke-characters-and-their-l-values',activityTools+`
reports('hkHurRead','567 / 130');reports('hkHurRead','2 × 5 × 13');adjust('hkHurParam0',9);reports('hkHurRead','61 has remainder 1');adjust('hkClassParam0',200);reports('hkClassRead','0.368')
endpoints()
assert(results('Hurwitz number').includes('hecke-characters-and-their-l-values.html'))
`)
run('galois-representations',activityTools+`
reports('grCubicRead','There is no solution');adjust('grCubicParam0',17);reports('grCubicRead','trace <b>2</b>. The coefficient of q<sup>59</sup> is <b>2</b>');adjust('grCubicParam0',9);reports('grCubicRead','23 divides the discriminant')
adjust('grCurveParam0',6);reports('grCurveRead','eigenvalues modulo 5 are 1 and 2')
endpoints()
assert(results('Galois representation').includes('galois-representations.html'))
`)
run('selmer-groups-and-euler-systems',activityTools+`
reports('slCubicRead','18 solutions');reports('slSelRead','has 8 elements');adjust('slSelParam0',12);reports('slSelRead','The bound is not exact');reports('slEulerRead','0.500 − 0.363i')
endpoints()
for(const q of ['Selmer group','Euler system'])assert(results(q).includes('selmer-groups-and-euler-systems.html'),q)
`)
run('shimura-varieties-and-p-adic-hodge-theory',activityTools+`
adjust('shReduceParam0',0);adjust('shReduceParam1',.5);reports('shReduceRead','2.000i');reports('shNewtonRead','The slopes are 3 and 8');adjust('shNewtonParam0',5);reports('shNewtonRead','Δ is ordinary here');adjust('shNewtonParam0',7);reports('shNewtonRead','The slopes are 1 and 10')
endpoints()
assert(results('Shimura variety').includes('shimura-varieties-and-p-adic-hodge-theory.html'))
`)
run('langlands-program',activityTools+`
reports('llMatchRead','has 10 points, so a = <b>−2</b>. The product gives <b>−2</b>');adjust('llSymParam1',5);reports('llSymRead','6 eigenvalues')
endpoints()
for(const q of ['Langlands','functoriality'])assert(results(q).includes('langlands-program.html'),q)
`)
// end automorphic forms
// begin geometry-topology
run('topology',activityTools+`
adjust('tpPolyVarsParam0',1);reports('tpPolyRead','turns 0 times');adjust('tpPolyVarsParam0',1.5);reports('tpPolyRead','turns 2 times');adjust('tpPolyVarsParam0',2);reports('tpPolyRead','turns 3 times')
press('tpCoverKind',1);adjust('tpLiftVarsParam0',6);adjust('tpLiftVarsParam1',4);reports('tpLiftRead','3 times')
for(const v of [0,50,100])for(const w of [0,50,100])for(const f of [0,3,6]){adjust('tpFoldVarsParam0',v);adjust('tpFoldVarsParam1',w);adjust('tpFoldVarsParam2',f);assert(!/NaN|undefined|No point/.test($('#tpFoldRead').textContent))}
endpoints()
for(const q of ['fundamental group','compactness','Brouwer'])assert(results(q).includes('topology.html'),q)
`)
run('homology-and-cohomology',activityTools+`
press('ahSurface',2);press('ahCoeff',0);reports('ahCoeffRead','ℤ/2');press('ahCoeff',2);reports('ahCoeffRead','Klein bottle')
adjust('ahStairVarsParam0',-6);adjust('ahStairVarsParam0',-5);adjust('ahStairVarsParam1',1);reports('ahStairRead','around the square is 0')
for(const [p,q,r,s] of [[2,1,1,2],[3,-1,2,2],[-2,3,1,1]]){[p,q,r,s].forEach((v,i)=>adjust('ahCrossVarsParam'+i,v));reports('ahCrossRead',String(p*s-q*r).replace('-','−'))}
endpoints()
for(const q of ['homology','cup product'])assert(results(q).includes('homology-and-cohomology.html'),q)
`)
run('smooth-manifolds',activityTools+`
for(const a of [0,.5,1]){adjust('mfRimVarsParam0',a);reports('mfRimRead','rim is 5.253, and the area is 5.253')}
adjust('mfParkVarsParam0',.1);reports('mfParkRead','0.0100')
adjust('mfIndexVarsParam0',2);adjust('mfIndexVarsParam1',0);reports('mfIndexRead','turns 2 times')
endpoints()
for(const q of ['smooth manifold','Stokes theorem'])assert(results(q).includes('smooth-manifolds.html'),q)
`)
run('lie-groups',activityTools+`
adjust('lgOrderVarsParam0',90);reports('lgOrderRead','120.00°')
adjust('lgSplitVarsParam0',4);adjust('lgSplitVarsParam1',4);reports('lgSplitRead','V₈ ⊕ V₆ ⊕ V₄ ⊕ V₂ ⊕ V₀')
adjust('lgBeltVarsParam0',360);reports('lgBeltRead','180°')
press('lgSignKind',1);adjust('lgSignVarsParam0',3);reports('lgSignRead','10.07')
endpoints()
for(const q of ['Lie group','Haar measure'])assert(results(q).includes('algebraic-structures.html'),q)
`)
run('riemannian-geometry',activityTools+`
reports('rmClimbRead','2.887');adjust('rmClimbVarsParam0',2);reports('rmClimbRead','3.386')
adjust('rmCarryVarsParam0',0);reports('rmCarryRead','back in its first position')
adjust('rmRingVarsParam0',70);reports('rmRingRead','never reaches');adjust('rmRingVarsParam0',71);assert(!$('#rmRingRead').textContent.includes('never reaches'))
for(const h of [.4,1.7,2.5]){adjust('rmEggVarsParam0',h);reports('rmEggRead','curvature is 12.566')}
adjust('rmToneVarsParam0',100);reports('rmToneRead','317 tones')
endpoints()
for(const q of ['Riemannian','parallel transport'])assert(results(q).includes('riemannian-geometry.html'),q)
`)
run('riemann-surfaces',activityTools+`
reports('rsRootRead','become its opposite');adjust('rsRootVarsParam0',1.5);reports('rsRootRead','back at its first value');adjust('rsRootVarsParam0',.5);adjust('rsRootVarsParam1',720);reports('rsRootRead','back at its first value')
adjust('rsHurVarsParam2',5);reports('rsHurRead','odd');adjust('rsHurVarsParam2',8);reports('rsHurRead','genus 3')
for(const [n,g] of [[1,0],[4,1],[5,2],[10,4]]){adjust('rsHypVarsParam0',n);reports('rsHypRead','genus is '+g)}
adjust('rsRochVarsParam1',5);reports('rsRochRead','ℓ(D) = 3')
for(const [n,g] of [[11,1],[23,2],[25,0],[37,2],[49,1],[100,7]]){adjust('rsModVarsParam0',n);reports('rsModRead','has genus '+g)}
endpoints()
for(const q of ['Riemann surface','modular curve'])assert(results(q).includes('riemann-surfaces.html'),q)
`)
// begin algebra and number theory
run('representations-of-finite-groups',activityTools+`
reports('rtSplitRead','(5, 2, 2) = (3, 3, 3) + (2, −1, −1)');adjust('rtSplitParam0',2);reports('rtSplitRead','second part is 0')
reports('rtCubeRead','1 + 2 + 3 = 6');press('rtCube',3);reports('rtCubeRead','1 + 3 = 4')
endpoints()
for(const q of ['Schur lemma','character table'])assert(results(q).includes('algebraic-structures.html'),q)
`)
run('algebraic-number-theory',activityTools+`
reports('nfPrimeRead','norm 7 and 7');reports('nfCountRead','h = 2');reports('nfAdeleRead','799/360')
endpoints()
for(const q of ['class number','adele'])assert(results(q).includes('algebraic-structures.html'),q)
`)
run('fourier-analysis-on-groups',activityTools+`
reports('haClockRead','3 × 4 = 12');reports('haThetaRead','3.1622776602 and the right side 3.1622776602');reports('haWalkRead','0.500')
endpoints()
for(const q of ['Poisson summation','Pontryagin duality'])assert(results(q).includes('algebraic-structures.html'),q)
`)
run('modular-forms',activityTools+`
reports('mfReduceRead','4 steps');adjust('mfReduceParam0',0);adjust('mfReduceParam1',.5);reports('mfReduceRead','1 step: S')
reports('mfPairRead','Every coefficient agrees');press('mfPair',1);reports('mfPairRead','Every coefficient agrees');press('mfPair',2);reports('mfPairRead','They differ');assert($('#mfPairRows').innerHTML.includes('4,830 × c'))
reports('mfHeckeRead','−6,048');adjust('mfHeckeParam1',2);reports('mfHeckeRead','2¹¹ × τ(1) = <b>576')
adjust('mfCurveP',24);reports('mfCurveRead','agree for all 25 primes')
endpoints()
for(const q of ['Hecke operator','Eisenstein series'])assert(results(q).includes('modular-forms.html'),q)
`)
run('commutative-algebra',activityTools+`
reports('caStairRead','Nothing is chosen');$('#caStairAdd').onclick();reports('caStairRead','was added');$('#caStairAdd').onclick();reports('caStairRead','is a multiple');reports('caElimRead','4 real common points');adjust('caElimParam1',3);reports('caElimRead','no real common point');adjust('caElimParam1',2.5);reports('caElimRead','curves touch')
reports('caHypRead','No point at all');adjust('caHypParam1',.1);reports('caHypRead','Two complex points');adjust('caHypParam1',-.1);reports('caHypRead','Two real points')
endpoints()
for(const q of ['Nullstellensatz','Gröbner basis'])assert(results(q).includes('algebraic-structures.html'),q)
`)
run('algebraic-geometry',activityTools+`
reports('vaCirclesRead','Two real points');adjust('vaCirclesParam0',4);reports('vaCirclesRead','Two complex points');adjust('vaCirclesParam0',2.25);reports('vaCirclesRead','counted twice')
reports('vaSlopeRead','3² + 4² = 5²');adjust('vaSlopeParam0',2);adjust('vaSlopeParam1',3);reports('vaSlopeRead','5² + 12² = 13²')
reports('vaPolesRead','ℓ(6P) = 5');adjust('vaPolesParam0',1);adjust('vaPolesParam1',1);reports('vaPolesRead','ℓ(1P) = 1')
reports('vaCountRead','N = 8 points');press('vaCurve',0);reports('vaCountRead','= 0</b>')
endpoints()
for(const q of ['Riemann-Roch','Weil bound'])assert(results(q).includes('algebraic-geometry.html'),q)
`)
run('elliptic-curves',activityTools+`
reports('ecHuntRead','(1/2, 1/2)');$('#ecHuntAdd').onclick();adjust('ecHuntA',6);adjust('ecHuntB',5);reports('ecHuntRead','(24, −70)');reports('ecHuntRead','larger than 1');$('#ecHuntNew').onclick();adjust('ecHuntB',5);reports('ecHuntRead','(1/2, −1/2)');adjust('ecHuntA',4);reports('ecHuntRead','at infinity');
reports('ecMultRead','<b>6</b>');adjust('ecMultParam0',7);reports('ecMultRead','−5/9');adjust('ecMultParam0',20);reports('ecMultRead','9 digits')
reports('ecBsdRead','157.7')
endpoints()
for(const q of ['Mordell-Weil','Selmer group'])assert(results(q).includes('elliptic-curves.html'),q)
`)
run('categories-and-homological-algebra',activityTools+`
reports('cgDivRead','failed, for example for 12');adjust('cgDivParam2',12);reports('cgDivRead','coproduct, with all arrows reversed, is 72')
reports('cgExtRead','= 2 elements');adjust('cgExtParam0',5);reports('cgExtRead','= 1 element')
reports('cgCarryRead','10 of the 25');adjust('cgCarryParam2',-1);adjust('cgCarryParam3',-1);reports('cgCarryRead','6 of the 25')
endpoints()
for(const q of ['Yoneda lemma','group cohomology'])assert(results(q).includes('algebraic-structures.html'),q)
`)
// begin sets
run('make-an-operating-system-in-rust',activityTools+`
reports('reedMapRead','0x1fffff uses directory entry 0')
adjust('reedMapParam0',0);reports('reedMapRead','No translation is present')
adjust('reedTurnsParam0',3);reports('reedTurnRead','1, 0, 2')
adjust('reedTurnsParam0',9);reports('reedTurnRead','0, 0, 0')
press('reedTrace',3);reports('reedTraceRead','console')
endpoints()
`)
run('sets-functions-and-relations',activityTools+`
let exactTrips=0
for(let mask=0;mask<16;mask++){
 press('stPick',mask)
 const exact=$('#stBack').textContent.includes('Exact recovery.')
 assert.equal(exact,!!(mask&1)===!!(mask&2))
 if(exact)exactTrips++
}
assert.equal(exactTrips,8)
reports('stRoomsRead','Neither injective');press('stRoom1',2);reports('stRoomsRead','Bijective');press('stMany',0);reports('stRoomsRead','Injective and not surjective');press('stMany',2);press('stRoom3',0);reports('stRoomsRead','Surjective and not injective')
reports('stWellRead','Not a function');adjust('stWellParam1',4);reports('stWellRead','Well-defined')
adjust('stWalkParam0',8);reports('stWalkRead','Number 8 in the list is 3/2')
reports('stDiagRead','is not on the list');$('#stDiagAdd').onclick();reports('stDiagRead','added 1 sequence,');$('#stDiagReset').onclick()
endpoints()
for(const q of ['equivalence relation','uncountable'])assert(results(q).includes('sets-functions-and-relations.html'),q)
`)
// end sets
// begin groups
run('group-theory',activityTools+`
reports('grSqRead','The order matters');press('grSqTwo',2);reports('grSqRead','These two moves commute');press('grSqOne',4);press('grSqTwo',4);reports('grSqRead','leave it')
reports('grShufRead','after 8 shuffles');press('grShufKind',1);reports('grShufRead','after 52 shuffles');press('grShufKind',0);adjust('grShufSizeParam0',32);reports('grShufRead','after 6 shuffles');adjust('grShufSizeParam0',25);reports('grShufRead','after 21 shuffles')
for(const [i,ok] of [[0,1],[1,0],[2,1],[3,1],[4,0]]){press('grCoset',i);reports('grCosetRead',ok?'so the cosets multiply':'cannot be multiplied')}
reports('grNeckRead','6 different necklaces');press('grNeckKind',0);adjust('grNeckParam0',3);reports('grNeckRead','4 different necklaces');press('grNeckKind',1);adjust('grNeckParam0',7);reports('grNeckRead','18 different necklaces')
endpoints()
for(const q of ['Sylow','quotient group'])assert(results(q).includes('algebraic-structures.html'),q)
`)
// end groups
// begin rings
run('rings-and-modules',activityTools+`
reports('rgIdealRead','(6, 10) = (2)');reports('rgIdealRead','6 × 2 + 10 × (−1)');adjust('rgIdealParam0',9);adjust('rgIdealParam1',14);reports('rgIdealRead','(9, 14) = (1)')
reports('rgQuadRead','A field with 9 elements');press('rgPrime',2);reports('rgQuadRead','two copies');press('rgPrime',0);reports('rgQuadRead','nilpotent')
reports('rgShapeRead','is not principal');press('rgShape',2);reports('rgShapeRead','is principal');press('rgShape',4);reports('rgShapeRead','One number in 3')
reports('rgSmithRead','ℤ/2ℤ × ℤ/10ℤ');adjust('rgSmithParam0',2);adjust('rgSmithParam1',0);adjust('rgSmithParam2',0);adjust('rgSmithParam3',3);reports('rgSmithRead','ℤ/6ℤ.');adjust('rgSmithParam0',0);reports('rgSmithRead','infinite')
endpoints()
for(const q of ['Noetherian','principal ideal domain'])assert(results(q).includes('algebraic-structures.html'),q)
`)
// end rings
// begin galois
run('galois-theory',activityTools+`
reports('gaCubicRead','A₃ with 3 elements');adjust('gaCubicParam1',3);reports('gaCubicRead','S₃ with 6 elements');adjust('gaCubicParam1',2);reports('gaCubicRead','Two roots coincide');adjust('gaCubicParam0',0);adjust('gaCubicParam1',8);reports('gaCubicRead','group has 2 elements');adjust('gaCubicParam0',-7);adjust('gaCubicParam1',6);reports('gaCubicRead','group has one element')
reports('gaTowerRead','of degree 8');press('gaTower',3);reports('gaTowerRead','itself a Galois extension');press('gaTower',4);reports('gaTowerRead','not a splitting field')
reports('gaFrobRead','2 irreducible polynomials of degree 3');press('gaFrob',5);reports('gaFrobRead','335 irreducible polynomials of degree 12')
for(const [n,ok] of [[7,0],[9,0],[15,1],[17,1],[30,1]]){adjust('gaPolyParam0',n);reports('gaPolyRead',ok?'can be':'cannot be')}
endpoints()
for(const q of ['splitting field','Frobenius'])assert(results(q).includes('algebraic-structures.html'),q)
`)
// end galois
// begin forms
run('linear-algebra-ii',activityTools+`
reports('lfPowerRead','first grows to');adjust('lfPowerParam1',1);reports('lfPowerRead','shrinks from the first step');adjust('lfPowerParam0',1);reports('lfPowerRead','length stays 1');adjust('lfPowerParam1',2);reports('lfPowerRead','without bound')
adjust('lfShakeParam0',8);reports('lfShakeRead','move by 0.1.');reports('lfShakeRead','10,000,000 times');adjust('lfShakeParam0',1);reports('lfShakeRead','block of size 1')
reports('lfSigRead','Signature (2, 0)');adjust('lfSigParam1',1);reports('lfSigRead','Signature (1, 0)');adjust('lfSigParam1',2);reports('lfSigRead','Signature (1, 1)');adjust('lfSigParam1',0);adjust('lfSigParam0',-1);adjust('lfSigParam2',-1);reports('lfSigRead','Signature (0, 2)')
reports('lfOrbitRead','ordinary length is 1.');press('lfOrbit',1);reports('lfOrbitRead','not compact')
for(const m of [2,7,8,14,23,28]){adjust('lfGenusSetParam0',m);reports('lfGenusRead','No difference modulo '+m)}
press('lfGenus',1);reports('lfGenusRead','differ at length 1');reports('lfGenusRead','2 in the first lattice and 0 in the second')
endpoints()
for(const q of ['Jordan normal form','Hermitian form'])assert(results(q).includes('linear-algebra-ii.html'),q)
`)
// end forms
// begin discrete
run('counting-and-graphs',activityTools+`
reports('dcGridRead','35 shortest routes');adjust('dcGridParam0',6);adjust('dcGridParam1',3);reports('dcGridRead','84 shortest routes');adjust('dcGridParam0',5);adjust('dcGridParam1',4);reports('dcGridRead','126 shortest routes')
reports('dcMixRead','2 of 6');adjust('dcMixParam0',10);reports('dcMixRead','1,334,961 of 3,628,800');reports('dcMixRead','0.3678795')
reports('dcRecRead','settles at 1.618');adjust('dcRecParam1',-1);reports('dcRecRead','no real root');adjust('dcRecParam0',2);reports('dcRecRead','double root 1');adjust('dcRecParam0',0);adjust('dcRecParam1',1);reports('dcRecRead','equal absolute value')
reports('dcBridgeRead','No walk is possible');press('dcBridge',1);reports('dcBridgeRead','no round trip');press('dcBridge',2);reports('dcBridgeRead','round trip is possible');press('dcBridge',3);reports('dcBridgeRead','begin and end at N and S')
reports('dcTreeRead','4 leaves: 1, 3, 4, 6');for(let i=0;i<4;i++)adjust('dcTreeParam'+i,3);reports('dcTreeRead','A star with 3');for(let i=0;i<4;i++)adjust('dcTreeParam'+i,i+2);reports('dcTreeRead','A path from 1 to 6')
reports('dcCrownRead','uses 4 colors');press('dcOrder',1);reports('dcCrownRead','uses 2 colors')
endpoints()
for(const q of ['Königsberg','generating function'])assert(results(q).includes('counting-and-graphs.html'),q)
`)
// end discrete
// begin arithmetic
run('whole-numbers-fractions-and-negatives',activityTools+`
reports('arPlaceRead','written 50 in bundles of 10');adjust('arPlaceParam1',6);reports('arPlaceRead','written 122 in bundles of 6');adjust('arPlaceParam1',2);reports('arPlaceRead','written 110010')
reports('arRectRead','23 × 14 = 322');reports('arRectRead','20 × 10 = 200')
reports('arLineRead','4 + (−3) = 1');press('arLineKind',1);reports('arLineRead','4 − (−3) = 7');adjust('arLineParam0',-5);adjust('arLineParam1',6);reports('arLineRead','−5 − 6 = −11')
reports('arFracRead','3/4 is larger than 5/7');reports('arFracRead','41/28');adjust('arFracParam2',9);adjust('arFracParam3',12);reports('arFracRead','are the same number')
reports('arPartRead','= 8/15');adjust('arPartParam2',3);adjust('arPartParam3',4);reports('arPartRead','= 6/12 = 1/2')
reports('arDecRead','ends after 3 digits');adjust('arDecParam0',7);reports('arDecRead','repeats 6 digits');adjust('arDecParam0',12);reports('arDecRead','stand 2 digits that do not repeat')
endpoints()
for(const q of ['negative numbers','long division'])assert(results(q).includes('whole-numbers-fractions-and-negatives.html'),q)
`)
// end arithmetic
// begin shapes
run('shapes-area-and-volume',activityTools+`
reports('shAngleRead','= 180°');adjust('shAngleParam0',0);reports('shAngleRead','90° +')
reports('shFenceRead','Area 20 m²');adjust('shFenceParam0',6);reports('shFenceRead','Area 36 m²')
reports('shPushRead','Area 6 × 4 / 2 = 12');adjust('shPushParam0',11);reports('shPushRead','Area 6 × 4 / 2 = 12');reports('shPushRead','outside the triangle')
reports('shPythRead','c² = 36 − 4 × 4 = 20');press('shPythKind',1);reports('shPythRead','16 + 4 = 20');adjust('shPythParam1',3);reports('shPythRead','So c = 5')
adjust('shScaleParam0',3);reports('shScaleRead','surface × 9, volume × 27');reports('shScaleRead','54 small squares')
reports('shPizzaRead','3.061 × r');adjust('shPizzaParam0',48);reports('shPizzaRead','3.139 × r')
reports('shBallRead','area 0.91 × πr²');adjust('shBallParam0',1);reports('shBallRead','area 0 × πr²')
endpoints()
for(const q of ['Pythagorean theorem','volume of a sphere'])assert(results(q).includes('shapes-area-and-volume.html'),q)
`)
// end shapes
// end algebra and number theory
// end geometry-topology
// begin open-sets
run('topological-spaces',activityTools+`
press('tsSeqKind',3);press('tsSeqList',0);reports('tsSeqRead','converges to every number')
press('tsSeqKind',5);press('tsSeqList',1);reports('tsSeqRead','does not converge')
reports('tsFinRead','6 open sets');$$('#tsFinArrows button')[2].onclick();reports('tsFinRead','4 open sets');reports('tsFinRead','a → c')
press('tsShiftKind',0);adjust('tsShiftVarsParam0',40);reports('tsShiftRead','Length 1.283')
press('tsShiftKind',1);adjust('tsShiftVarsParam0',40);reports('tsShiftRead','Length 0.157')
endpoints()
for(const q of ['topological space','Zariski topology','finer'])assert(results(q).includes('topological-spaces.html'),q)
`)
run('branches-of-topology',activityTools+`
for(let g=0;g<5;g++)for(let c=0;c<5;c++){adjust('tbSurfVarsParam0',g);adjust('tbSurfVarsParam1',c);reports('tbSurfRead','= '+String(2-2*g-c).replace('-','−')+'.');reports('tbSurfRead',c?'Betti numbers 1, '+(2*g+c-1)+', 0':'Betti numbers 1, '+2*g+', 1')}
adjust('tbCombVarsParam0',2);adjust('tbCombVarsParam1',1);adjust('tbCombVarsParam2',1);adjust('tbCombVarsParam3',4);reports('tbCombRead','They agree');adjust('tbCombVarsParam3',5);reports('tbCombRead','too small by 1')
for(const [p,q,t] of [[1,3,'Series'],[6,11,'Cross'],[5,8,'Parallel'],[2,12,'Parallel'],[2,6,'Cross'],[4,11,'share a place'],[9,4,'same contact'],[7,7,'No second']]){adjust('tbFoldVarsParam0',p);adjust('tbFoldVarsParam1',q);reports('tbFoldRead',t)}
adjust('tbPlanVarsParam0',175);reports('tbPlanRead','175° counterclockwise');adjust('tbPlanVarsParam0',185);reports('tbPlanRead','175° clockwise');adjust('tbPlanVarsParam0',180);reports('tbPlanRead','Both ways')
endpoints()
for(const q of ['Klein bottle','hairy ball','characteristic classes'])assert(results(q).includes('branches-of-topology.html'),q)
`)
// end open-sets
// begin processing unit, December 26
run('processing-unit',activityTools+`
for(let n=0;n<=25;n++){const m={pc:0,r:[0,0,0,0],data:null,halt:false,program:loopProgram(n)};let steps=0;while(!m.halt&&steps<2000){execute(m);steps++}assert(m.halt);let sum=0,left=n;do{sum+=left;left=left-1&255}while(left);assert.equal(m.data,sum%256)}
for(let t=0;t<256;t++){
 const table=[0,1,2,3,4,5,6,7].map(i=>t>>i&1),terms=cpuModels.minimize(table)
 table.forEach((v,i)=>assert.equal(terms.some(q=>(i&q.mask)===q.val),!!v))
}
for(const k of ['NOT','NAND','NOR'])for(const A of [0,1])for(const B of [0,1]){const g=cpuModels.gate(k,{A,B});assert(g.up!==g.down);assert.equal(g.out,k==='NOT'?1-A:k==='NAND'?1-(A&B):1-(A|B))}
const timing=(name,f)=>cpuModels.pipeline(cpuModels.programs[name].map(([t,d,s,load,taken])=>({t,d,s,load,taken})),f).cycles
assert.deepEqual(['Independent','A chain of sums','Load, then use','A taken branch'].map(n=>[timing(n,false),timing(n,true)]),[[8,8],[14,8],[12,9],[14,10]])
assert.equal(cpuModels.predict(1,cpuModels.patterns['Every other time']).right,0)
assert.equal(cpuModels.misses(64,false),1/16);assert.equal(cpuModels.misses(256,true),1);assert(cpuModels.misses(300,true)<.07)
for(const s of ['II','EI','MI','SS','IM','IE'])for(const c of [0,1])for(const w of [0,1]){const r=cpuModels.share([...s],c,w).state.join('');assert(['EI','IE','MI','IM','SS'].includes(r),s+r)}
assert(Math.abs(cpuModels.speedup(.2,2)-1/.6)<1e-12)
assert.equal(cpuModels.float(13.25).exponent,130);assert.equal(cpuModels.float(16777217).value,16777216)
reports('cuCurveRead','181 µA');reports('cuYieldRead','587 of 648');reports('cuGateRead','the output is 1');press('cuGateKind',2);$('#cuGateA').onclick();reports('cuGateRead','the output is 0')
reports('cuTableRead','(B AND C) OR (A AND C) OR (A AND B)')
reports('cuWaveRead','never sees it');adjust('cuWaveVarsParam0',2.7);reports('cuWaveRead','covers a rising edge');press('cuWaveKind',0);adjust('cuWaveVarsParam0',3.3);reports('cuWaveRead','shows at the output')
$('#cuFloatIn').value='0.1';$('#cuFloatIn').oninput();reports('cuFloatRead','does not fit');$('#cuFloatIn').value='x';$('#cuFloatIn').oninput();reports('cuFloatRead','Enter a number')
$('#cuLoopRun').onclick();reports('cuLoopRead','after 20 instructions. Cell 32 holds 15');adjust('cuLoopVarsParam0',0);$('#cuLoopRun').onclick();reports('cuLoopRead','256 times')
$('#cuPipeForward').onclick();reports('cuPipeRead','take 8 cycles');press('cuPipeKind',2);reports('cuPipeRead','1 cycle of these is lost')
reports('cuDepthRead','reached with 29 stages');reports('cuOrderRead','take 19 cycles. The other way takes 15');$('#cuOrderKind').onclick();reports('cuOrderRead','take 15 cycles')
reports('cuCacheRead','8.0 times as long');adjust('cuCacheVarsParam0',300);reports('cuCacheRead','about the same time')
$('#cuR0').onclick();$('#cuW0').onclick();reports('cuShareRead','Messages so far: 1');$('#cuR1').onclick();$('#cuW1').onclick();reports('cuShareRead','Messages so far: 3')
adjust('cuAmdahlVarsParam1',64);reports('cuAmdahlRead','15.4 times')
adjust('cuPowerVarsParam0',60);adjust('cuPowerVarsParam1',80);adjust('cuPowerVarsParam2',2);reports('cuPowerRead','1.20 times the work');reports('cuPowerRead','0.77 times the power')
reports('cuLanesRead','18% of the time');adjust('cuLanesVarsParam0',1);reports('cuLanesRead','100% of the time')
endpoints()
for(const q of ['branch prediction','false sharing'])assert(results(q).includes('processing-unit.html'),q)
`)
// begin motion
run('motion-force-and-energy',activityTools+`
reports('moWellRead','<b>1.31 m</b>');adjust('moWellParam0',1);reports('moWellRead','never arrives');adjust('moWellParam0',1.5);reports('moWellRead','both valleys')
adjust('moWellParam0',.05);reports('moWellRead','2.24 s')
reports('moResRead','<b>5.00 times');reports('moResRead','90°');adjust('moResParam1',10);reports('moResRead','<b>10.00 times')
reports('moModeRead','10.5 s');press('moModeKind',2);reports('moModeRead','<b>1.83 s</b>')
reports('moOrbitRead','<b>2.57 units</b>');adjust('moOrbitParam0',1);reports('moOrbitRead','circle');adjust('moOrbitParam0',1.42);reports('moOrbitRead','never comes back')
endpoints()
for(const q of ['normal modes','quality factor'])assert(results(q).includes('motion-force-and-energy.html'),q)
`)
// end motion
// begin lagrangian
run('analytical-mechanics',activityTools+`
reports('laPathRead','more than the real flight');adjust('laPathParam0',4.9);reports('laPathRead','32.01 J s</b>');reports('laPathRead','free fall');adjust('laPathParam1',1);reports('laPathRead','4.93 J s more')
reports('laHoopRead','bottom');adjust('laHoopParam0',9.9);reports('laHoopRead','<b>60.0°</b>')
reports('laPhaseRead','<b>0.385</b>');adjust('laPhaseParam0',0);reports('laPhaseRead','<b>2.20</b>');adjust('laPhaseParam0',30);reports('laPhaseRead','<b>0.385</b>')
endpoints()
for(const q of ['Noether','Poisson bracket'])assert(results(q).includes('analytical-mechanics.html'),q)
`)
// end lagrangian
// begin electromagnetism
run('electromagnetism',activityTools+`
reports('emFluxRead','<b>1.00 × Q/ε₀</b>');adjust('emFluxParam0',.8);reports('emFluxRead','<b>1.00 × Q/ε₀</b>');reports('emFluxRead','25.00');adjust('emFluxParam0',1.2);reports('emFluxRead','<b>0.00 × Q/ε₀</b>');adjust('emFluxParam0',1);reports('emFluxRead','in the skin')
reports('emCrossRead','radius <b>0.50</b>');adjust('emCrossParam1',.5);reports('emCrossRead','straight ahead')
reports('emPolRead','<b>100.0%</b>');adjust('emPolParam1',90);reports('emPolRead','circle');reports('emPolRead','<b>50.0%</b>');adjust('emPolParam1',180);reports('emPolRead','<b>0.0%</b>')
reports('emFallRead','<b>1.56 × 10');adjust('emFallParam0',2);reports('emFallRead','8.00 times')
endpoints()
for(const q of ['displacement current','gauge invariance'])assert(results(q).includes('electromagnetism.html'),q)
`)
// end electromagnetism
// begin relativity
run('special-relativity',activityTools+`
reports('reMuonRead','<b>74.7%</b>');reports('reMuonRead','5.4%');reports('reMuonRead','191 m')
adjust('reOrderParam2',.5);reports('reOrderRead','before A');adjust('reOrderParam0',1);adjust('reOrderParam1',2);reports('reOrderRead','timelike')
adjust('reOrderParam2',.9);reports('reOrderRead','after A')
reports('reCollRead','<b>not possible</b>');adjust('reCollParam0',5.63);reports('reCollRead','<b>possible</b>');adjust('reCollParam0',5.61);reports('reCollRead','<b>not possible</b>');press('reCollKind',1);adjust('reCollParam0',.94);reports('reCollRead','<b>possible</b>')
endpoints()
for(const q of ['time dilation','Lorentz transformation'])assert(results(q).includes('special-relativity.html'),q)
`)
// end relativity
// begin statmech
run('statistical-mechanics',activityTools+`
reports('smBlocksRead','<b>23.8%</b>');adjust('smBlocksParam0',5);reports('smBlocksRead','<b>57.2%</b>');adjust('smBlocksParam0',9);reports('smBlocksRead','2,000 atoms')
reports('smFreezeRead','<b>0.921');adjust('smFreezeParam0',.2);reports('smFreezeRead','0.171')
reports('smPlanckRead','<b>176 ×');adjust('smPlanckParam0',6000);reports('smPlanckRead','<b>16.00 times')
reports('smOccRead','<b>0.269</b>');press('smOccKind',1);reports('smOccRead','<b>0.582</b>');press('smOccKind',2);reports('smOccRead','<b>0.368</b>')
reports('smIsingRead','exact value is 0.99');adjust('smIsingParam0',4);reports('smIsingRead','exact value is 0.00');adjust('smIsingParam0',2);reports('smIsingRead','exact value is 0.91')
endpoints()
for(const q of ['partition function','Bose-Einstein condensation'])assert(results(q).includes('statistical-mechanics.html'),q)
`)
// end statmech
// begin pathintegral
run('path-integrals',activityTools+`
reports('paArrowRead','full turns');adjust('paArrowParam0',4);adjust('paArrowParam1',3);reports('paArrowRead','it would be 1.023');adjust('paArrowParam0',.1);reports('paArrowRead','nearly the same way')
reports('paWigRead','It costs action');adjust('paWigParam0',1.5);reports('paWigRead','lowers the action');adjust('paWigParam1',2);reports('paWigRead','It costs action')
adjust('paFluxParam0',.5);reports('paFluxRead','<b>0%</b>');adjust('paFluxParam0',1);reports('paFluxRead','<b>100%</b>');press('paFluxKind',1);reports('paFluxRead','changes nothing')
adjust('paRingParam0',12);reports('paRingRead','exact value is <b>0.500</b>');adjust('paRingParam0',2);reports('paRingRead','<b>0.657</b>')
adjust('paWellParam0',10);reports('paWellRead','instanton formula <b>0.000397</b>')
endpoints()
for(const q of ['path integral','instanton'])assert(results(q).includes('path-integrals.html'),q)
`)
// end pathintegral
// begin dirac
run('relativistic-quantum-mechanics',activityTools+`
reports('diHelRead','<b>50.00%</b>');adjust('diHelParam0',3);reports('diHelRead','<b>2.57%</b>')
reports('diAtomRead','<b>13.606 eV</b>');adjust('diAtomParam0',92);reports('diAtomRead','<b>132.3 keV</b>');reports('diAtomRead','115.2 keV')
reports('diStepRead','lower than the kinetic energy');adjust('diStepParam0',2);reports('diStepRead','<b>0.0% passes');adjust('diStepParam0',6);reports('diStepRead','negative energy');adjust('diStepParam0',0);reports('diStepRead','<b>100.0% passes')
adjust('diPackParam0',4);reports('diPackRead','can be neglected');adjust('diPackParam0',.1);reports('diPackRead','makes no sense')
endpoints()
for(const q of ['Dirac equation','positron'])assert(results(q).includes('relativistic-quantum-mechanics.html'),q)
`)
// end dirac
// begin quantumfields
run('quantum-field-theory-i',activityTools+`
reports('qfChainRead','shortest wave of the row has k = 3.14');adjust('qfChainParam0',.1);adjust('qfChainParam1',0);reports('qfChainRead','k = 31.42')
reports('qfCasRead','gives −0.1309');adjust('qfCasParam1',.01);reports('qfCasRead','Difference: <b>−0.1309</b>')
adjust('qfConeParam0',0);reports('qfConeRead','every distance');reports('qfConeRead','<b>0.0670</b>');adjust('qfConeParam0',2);reports('qfConeRead','size 0.112')
reports('qfFillRead','no lowest state');press('qfRule',1);reports('qfFillRead','Total energy <b>4</b>');adjust('qfFillParam1',8);reports('qfFillRead','found no place')
endpoints()
for(const q of ['Casimir effect','spin-statistics'])assert(results(q).includes('quantum-field-theory-i.html'),q)
`)
// end quantumfields
// begin feynman
run('quantum-field-theory-ii',activityTools+`
reports('feYukRead','<b>1.41 fm</b>');reports('feYukRead','attract');press('feSpin',1);reports('feYukRead','repel');adjust('feYukParam0',0);reports('feYukRead','no limit');reports('feYukRead','98.7 MeV')
reports('feAnnRead','<b>0.87 nanobarn</b>');reports('feAnnRead','2.00 times');adjust('feAnnParam0',20);reports('feAnnRead','<b>0.22 nanobarn</b>');press('feOut',1);reports('feAnnRead','u, d, s, c, b');reports('feAnnRead','R = <b>3.66</b>');adjust('feAnnParam0',2);reports('feAnnRead','R = <b>2.00</b>')
reports('feSerRead','to order 3');adjust('feSerParam1',0);reports('feSerRead','<b>1.000000</b>');adjust('feSerParam0',1);adjust('feSerParam1',1);reports('feSerRead','<b>0.875000</b>')
endpoints()
for(const q of ['Feynman diagram','Yukawa potential'])assert(results(q).includes('quantum-field-theory-ii.html'),q)
`)
// end feynman
// begin renormalization
run('quantum-field-theory-iii',activityTools+`
reports('reCutRead','without a cutoff gives 0.5109');adjust('reCutParam0',8);reports('reCutRead','29.2% above');reports('reCutRead','<b>0.5183</b>')
adjust('reRunParam0',-5);reports('reRunRead','<b>137.04</b>');press('reRunKind',2);adjust('reRunParam0',1.96);reports('reRunRead','<b>128.95</b>')
reports('reMomRead','0.001 161 409');adjust('reMomParam0',0);reports('reMomRead','g = 2 exactly');adjust('reMomParam0',4);reports('reMomRead','0.001 159 652 17')
adjust('reFlowParam0',.2);reports('reFlowRead','disordered');adjust('reFlowParam0',-.4);reports('reFlowRead','is ordered');reports('reFlowRead','r = −0.143, g = 1.61')
endpoints()
for(const q of ['renormalization group','universality'])assert(results(q).includes('quantum-field-theory-iii.html'),q)
`)
// end renormalization
// begin gaugetheory
run('quantum-field-theory-iv',activityTools+`
adjust('gaLatParam0',50);reports('gaLatRead','<b>40°</b>');adjust('gaLatParam2',30);reports('gaLatRead','<b>70°</b>')
adjust('gaLoopParam0',0);reports('gaLoopRead','<b>0.0°</b>');adjust('gaLoopParam0',30);reports('gaLoopRead','15.4°')
reports('gaRunRead','<b>0.0876</b>');adjust('gaRunParam0',16);reports('gaRunRead','fades');adjust('gaRunParam0',17);reports('gaRunRead','grows')
reports('gaHatRead','symmetric');adjust('gaHatParam0',1);reports('gaHatRead','v = 2.');reports('gaHatRead','mass 1.00,');adjust('gaHatParam1',0);reports('gaHatRead','Goldstone')
adjust('gaWeakParam0',.231);reports('gaWeakRead','within half a percent')
reports('gaAnomRead','Inconsistent');press('gaAnomY',2);reports('gaAnomRead','<b>Consistent');reports('gaAnomRead','0.667 and −0.333');adjust('gaAnomParam0',2);reports('gaAnomRead','Inconsistent')
endpoints()
for(const q of ['Higgs mechanism','Standard Model'])assert(results(q).includes('quantum-field-theory-iv.html'),q)
`)
// end gaugetheory
// begin amplitudes
run('quantum-mechanics-i',activityTools+`
adjust('qaSlitParam1',100);reports('qaSlitRead','No stripes');press('qaSlitKind',1);reports('qaSlitRead','One slit')
press('qaGerKind',0);reports('qaGerRead','Nothing arrives');press('qaGerKind',1);reports('qaGerRead','25');press('qaGerKind',3);reports('qaGerRead','They cancel at every tilt')
adjust('qaBlochParam0',90);adjust('qaBlochParam1',0);reports('qaBlochRead','Both are zero')
adjust('qaRabiParam0',3.1);reports('qaRabiRead','<b>1.000</b>');adjust('qaRabiParam1',1);reports('qaRabiRead','0.5')
adjust('qaZenoParam0',1);reports('qaZenoRead','0.0%');adjust('qaZenoParam0',64);reports('qaZenoRead','96.2%')
endpoints()
for(const q of ['double slit','Rabi oscillation','Born rule'])assert(results(q).includes('quantum-mechanics-i.html'),q)
`)
// end amplitudes
// begin wavemech
run('quantum-mechanics-ii',activityTools+`
adjust('qwPackParam1',20);reports('qwPackRead','nm</b>')
adjust('qwWellParam0',.05);reports('qwWellRead','One bound state');adjust('qwWellParam0',8);reports('qwWellRead','bound states')
adjust('qwBarParam0',5);reports('qwBarRead','above the wall')
press('qwAlphaKind',0);reports('qwAlphaRead','billion years')
adjust('qwDblParam0',.3);adjust('qwDblParam1',2);reports('qwDblRead','They differ by')
adjust('qwOscParam0',0);reports('qwOscRead','15.7%')
endpoints()
for(const q of ['wave function','tunnel effect','coherent state'])assert(results(q).includes('quantum-mechanics-ii.html'),q)
`)
// end wavemech
// begin spin
run('quantum-mechanics-iii',activityTools+`
adjust('qsVecParam0',.5);reports('qsVecRead','54.7°')
adjust('qsHarParam0',0);reports('qsHarRead','50%')
adjust('qsTurnParam0',360);reports('qsTurnRead','<b>0.00</b>');adjust('qsTurnParam0',720);reports('qsTurnRead','<b>1.00</b>')
adjust('qsAddParam0',.5);adjust('qsAddParam1',.5);adjust('qsAddParam2',1);reports('qsAddRead','3 + 1 = 4');reports('qsAddTable','1/2')
adjust('qsHydParam0',2);reports('qsHydRead','−3.4');adjust('qsHydParam1',5);reports('qsHydRead','l must be below n')
adjust('qsZeeParam0',0);reports('qsZeeRead','No field');adjust('qsZeeParam0',.02);reports('qsZeeRead','fine structure still rules');adjust('qsZeeParam0',3);reports('qsZeeRead','The field rules')
endpoints()
for(const q of ['Clebsch-Gordan','hydrogen atom','fine structure'])assert(results(q).includes('quantum-mechanics-iii.html'),q)
`)
// end spin
// begin approximation
run('quantum-mechanics-iv',activityTools+`
adjust('qpSerParam0',.1);adjust('qpSerParam1',6);reports('qpSerRead','0.55915')
adjust('qpTwoParam0',0);adjust('qpTwoParam1',1);reports('qpTwoRead','<b>2.000</b>')
adjust('qpHeParam0',2);reports('qpHeRead','−74.8');adjust('qpHeParam0',1.69);reports('qpHeRead','This is the minimum')
adjust('qpWkbParam0',2);reports('qpWkbRead','the rule is exact')
adjust('qpGoldParam0',10);reports('qpGoldRead','<b>4.00</b>')
adjust('qpLzParam0',0);reports('qpLzRead','no coupling')
endpoints()
for(const q of ['perturbation theory','golden rule','WKB'])assert(results(q).includes('quantum-mechanics-iv.html'),q)
`)
// end approximation
// begin identical
run('identical-particles',activityTools+`
press('qiPairKind',0);reports('qiPairRead','25%');press('qiPairKind',2);reports('qiPairRead','<b>7.0%');adjust('qiPairParam1',1);reports('qiPairRead','No such state')
adjust('qiHomParam0',0);reports('qiHomRead','<b>0.0%');adjust('qiHomParam0',6);reports('qiHomRead','<b>50.0%')
adjust('qiCountParam0',2);adjust('qiCountParam1',2);reports('qiCountRead','<b>4</b>');reports('qiCountRead','<b>3</b> for bosons and <b>1</b>')
press('qiOpKeys',0);press('qiOpKeys',1);reports('qiOpRead','<b>−|1,1,0⟩');press('qiOpKeys',1);reports('qiOpRead','zero vector')
press('qiOpKind',1);press('qiOpKeys',0);press('qiOpKeys',0);reports('qiOpRead','√2 |2,0,0⟩');press('qiOpKeys',6);reports('qiOpRead','vacuum')
adjust('qiHoleParam0',85);reports('qiHoleRead','7.05 eV')
adjust('qiStatParam1',0);reports('qiStatRead','0.500</b> fermions')
endpoints()
for(const q of ['Pauli exclusion principle','Slater determinant','Bose-Einstein condensation'])assert(results(q).includes('identical-particles.html'),q)
`)
// end identical
// begin quantumrigor
run('mathematics-of-quantum-mechanics',activityTools+`
reports('qrThetaRead','<b>1.00</b>');adjust('qrThetaParam0',180);reports('qrThetaRead','<b>1.50</b>');reports('qrThetaRead','opposite values');adjust('qrThetaParam0',360);reports('qrThetaRead','moved up by one step')
adjust('qrSumParam0',40);reports('qrSumRead','<b>5.000</b>');press('qrSumPower',2);reports('qrSumRead','<b>29.8');press('qrSumPower',3);reports('qrSumRead','<b>4,800</b>')
adjust('qrPacketParam0',10.5);reports('qrPacketRead','<b>0.048</b>')
adjust('qrCircleParam0',12);reports('qrCircleRead','0.500 ħ');adjust('qrCircleParam0',0);reports('qrCircleRead','<b>0.000 ħ</b>')
adjust('qrFallParam0',.4);adjust('qrFallParam1',.6);reports('qrFallRead','<b>−1.67</b>')
endpoints()
for(const q of ['deficiency indices','self-adjoint extension'])assert(results(q).includes('mathematics-of-quantum-mechanics.html'),q)
`)
// end quantumrigor
// begin qsymmetry
run('symmetry-in-quantum-mechanics',activityTools+`
adjust('syTurnParam0',360);reports('syTurnRead','<b>0.0%</b>');adjust('syTurnParam0',720);reports('syTurnRead','<b>100.0%</b>')
reports('syAddRead','<b>2</b> multiplets with j = 3/2, 1/2');adjust('syAddParam0',2.5);adjust('syAddParam1',2.5);reports('syAddRead','= 36')
reports('syEckPlot','2/3');press('syEckKind',2);reports('syEckRead','No line from m = 0 to 0');press('syEckKind',3);reports('syEckPlot','1/6')
adjust('syCubeParam0',2);reports('syCubeRead','E + T₂');adjust('syCubeParam0',4);reports('syCubeRead','A₁ + E + T₁ + T₂');adjust('syCubeParam0',6);reports('syCubeRead','A₁ + A₂ + E + T₁ + T₂ + T₂')
adjust('syKramParam0',.5);reports('syKramRead','<b>3</b>');press('syKramKind',1);reports('syKramRead','<b>2</b>');adjust('syKramParam1',.5);reports('syKramRead','<b>4</b>')
endpoints()
for(const q of ['Wigner-Eckart','Kramers degeneracy'])assert(results(q).includes('symmetry-in-quantum-mechanics.html'),q)
`)
// end qsymmetry
// begin scattering
run('quantum-scattering',activityTools+`
adjust('scBornParam0',5);reports('scBornRead','<b>1.0%</b>');adjust('scBornParam0',.1);reports('scBornRead','<b>92%</b>')
adjust('scWellParam0',4.5);reports('scWellRead','almost invisible');adjust('scWellParam0',1.55);reports('scWellRead','far more')
adjust('scLengthParam0',1.6);reports('scLengthRead','<b>1</b> bound state ');adjust('scLengthParam0',1.5);reports('scLengthRead','<b>no</b> bound states');adjust('scLengthParam0',4.49);reports('scLengthRead','<b>0.02</b>')
reports('scResRead','plain peak');adjust('scResParam0',45);reports('scResRead','<b>0.50</b>');adjust('scResParam0',90);reports('scResRead','hole')
press('scMottKind',1);reports('scMottRead','<b>16</b>');press('scMottKind',2);reports('scMottRead','<b>0</b>');press('scMottKind',3);reports('scMottRead','<b>4</b>')
endpoints()
for(const q of ['optical theorem','Breit-Wigner'])assert(results(q).includes('quantum-scattering.html'),q)
`)
// end scattering
// begin entanglement
run('entanglement-and-quantum-information',activityTools+`
adjust('enSchmidtParam0',45);reports('enSchmidtRead','<b>1.000 ebit</b>');adjust('enSchmidtParam1',90);reports('enSchmidtRead','<b>0.000 ebit</b>')
adjust('enBellParam0',45);reports('enBellRead','<b>2.83</b>');reports('enBellRead','<b>2.00</b>');reports('enBellRead','85.4%');adjust('enBellParam0',90);reports('enBellRead','<b>0.00</b>')
press('enTeleBell',3);reports('enTeleRead','σx, then σz');adjust('enTeleParam0',90);press('enTeleBell',2);reports('enTeleRead','already points')
adjust('enWernerParam0',.6);reports('enWernerRead','still entangled');adjust('enWernerParam0',.33);reports('enWernerRead','not entangled');adjust('enWernerParam0',.71);reports('enWernerRead','wins')
adjust('enGroverParam1',25);reports('enGroverRead','first maximum');reports('enGroverRead','<b>99.9%</b>')
reports('enCodeRead','<b>2.8%</b>');adjust('enCodeParam0',50);reports('enCodeRead','<b>50.0%</b>');adjust('enCodeParam0',60);reports('enCodeRead','worse')
endpoints()
for(const q of ['Schmidt decomposition','teleportation'])assert(results(q).includes('entanglement-and-quantum-information.html'),q)
`)
// end entanglement
// begin openquantum
run('open-quantum-systems',activityTools+`
adjust('oqLeakParam1',230);reports('oqLeakRead','<b>9.91%</b>');adjust('oqLeakParam0',1);reports('oqLeakRead','<b>100%</b>')
reports('oqBlochRead','<b>2.00 T₁</b>');adjust('oqBlochParam0',.5);reports('oqBlochRead','<b>1.00 T₁</b>');adjust('oqBlochParam1',0);reports('oqBlochRead','<b>1.00</b>, so the purity is 1.00')
adjust('oqSizeParam0',-26);adjust('oqSizeParam1',-12);reports('oqSizeRead','does not apply')
adjust('oqJumpParam1',200);reports('oqJumpRead','<b>0.478</b>');$('#oqJumpNew').onclick()
adjust('oqZenoParam0',20);reports('oqZenoRead','<b>13.9</b>');adjust('oqZenoParam0',0);reports('oqZenoRead','<b>1.0</b>')
reports('oqMemoryRead','falls all the time');adjust('oqMemoryParam0',.1);reports('oqMemoryRead','excited again')
endpoints()
for(const q of ['Lindblad','decoherence'])assert(results(q).includes('open-quantum-systems.html'),q)
`)
// end openquantum
// begin geometricphase
run('geometric-phases-and-topological-matter',activityTools+`
adjust('gpConeParam0',90);reports('gpConeRead','opposite sign');adjust('gpConeParam0',60);reports('gpConeRead','<b>−89.9°</b>');adjust('gpConeParam1',3);reports('gpConeRead','smaller area')
adjust('gpFluxParam0',.5);reports('gpFluxRead','exchanged');adjust('gpFluxParam0',1);reports('gpFluxRead','as it did')
reports('gpChainRead','<b>0</b>');adjust('gpChainParam0',.5);reports('gpChainRead','<b>1</b>');reports('gpChainRead','10<sup>−4');adjust('gpChainParam0',0);reports('gpChainRead','±0')
for(let i=-29;i<30;i++){adjust('gpChernParam0',i/10);reports('gpChernRead',i%20===0?'closed':'is <b>'+(i<-20||i>20?0:i<0?'1':'−1')+'</b>')}
adjust('gpEdgeParam0',-1);reports('gpEdgeRead','near k = 0');adjust('gpEdgeParam0',1);reports('gpEdgeRead','±π')
endpoints()
for(const q of ['Berry phase','Aharonov-Bohm'])assert(results(q).includes('geometric-phases-and-topological-matter.html'),q)
`)
// end geometricphase
// begin manybody
run('quantum-many-body-theory',activityTools+`
reports('mbPeakRead','no width');adjust('mbPeakParam1',1);reports('mbPeakRead','Z = <b>0.50</b>');adjust('mbPeakParam0',.1);reports('mbPeakRead','<b>0.050</b>')
reports('mbHubbardRead','<b>50.0%</b>');reports('mbHubbardRead','<b>2.000 t</b>');adjust('mbHubbardParam0',8);reports('mbHubbardRead','<b>0.472 t</b>')
reports('mbBogRead','<b>without friction</b>');adjust('mbBogParam1',1);reports('mbBogRead','without friction');adjust('mbBogParam1',1.05);reports('mbBogRead','slows it down');adjust('mbBogParam1',.05);adjust('mbBogParam0',0);reports('mbBogRead','slows it down')
reports('mbCooperRead','<b>0.803</b>');adjust('mbCooperParam0',1);reports('mbCooperRead','no bound pair');adjust('mbCooperParam0',.2);reports('mbCooperRead','9.1 × 10')
adjust('mbGapParam0',.5);reports('mbGapRead','<b>95.7%</b>');adjust('mbGapParam0',1);reports('mbGapRead','closed')
endpoints()
for(const q of ['Hubbard model','Cooper pair'])assert(results(q).includes('quantum-many-body-theory.html'),q)
`)
// end manybody
// end processing unit, December 26

// Seven page visits share only the browser preference store. A detour preserves the active section.
{
const shared=['catalog','shared'].map(f=>fs.readFileSync('dist/assets/'+f+'.js','utf8')).join('\n')
const disk=new Map()
function visit(id,code){
 const setup=`
 const localStorage={setItem:(k,v)=>disk.set(k,v),getItem:k=>disk.get(k)||null}
 const events={}
 const addEventListener=(name,fn)=>{events[name]=fn}
 document.getElementById=k=>{const node=element('#'+k);node.appendChild=b=>{b.parentElement=node};return node}
 document.body.dataset.page=${JSON.stringify(id)}
 location.hash=''
 `
 eval(base.replace('addEventListener=noop,','')+setup+shared+'\n'+code)
}
visit('paths',`
 journey.save(['algebra','neural'],'focused','backprop')
 assert.equal(journey.pending(journey.read()),'algebra')
`)
visit('algebra',`
 current={id:'mapsinputs'};events.pagehide()
`)
visit('term-vector',`
 assert($('#activeRoute').innerHTML.includes('algebra-functions-and-mathematical-modeling.html#mapsinputs'))
 events.pagehide()
`)
visit('algebra',`
 pref(page.key+'-done','yes')
 journey.render()
 assert($('#activeRoute').innerHTML.includes('neural-networks.html#backprop'))
`)
visit('neural',`
 assert(!$('#sectionGoal').hidden)
 $('#goalDone').onclick()
 assert(journey.read().achieved)
 assert(!journey.done('neural'))
 assert($('#activeRoute').innerHTML.includes('Goal reached'))
 $('#goalDone').onclick()
 assert(!journey.read().achieved)
 current={id:'loss'};events.pagehide()
`)
visit('tests',`
 assert($('#activeRoute').innerHTML.includes('neural-networks.html#loss'))
 events.pagehide()
`)
visit('index',`
 assert($('#activeRoute').innerHTML.includes('neural-networks.html#loss'))
 $('#leaveRoute').onclick()
 assert.equal(journey.read(),null)
 assert(journey.done('algebra'))
`)
console.log('Route across seven visits, detour, goal completion, undo, return and leave passed')
}

require('./fieldwork.cjs')

run('topological-graph-theory',activityTools+`
endpoints()
adjust('gsZarParam0',5);adjust('gsZarParam1',6)
reports('gsZarRead','30 tracks and 24 crossings')
adjust('gsBookParam0',9)
reports('gsBookRead','9 vertices need 5 pages')
adjust('gsVoltParam0',8);adjust('gsVoltParam1',2)
reports('gsVoltRead','2 inner rings of 4 vertices')
assert(results('rotation systems').includes('topological-graph-theory.html'))
`)
run('geometric-graph-theory',activityTools+`
endpoints()
for(let i=1;i<21;i++){adjust('ggTreeParam1',i);reports('ggTreeRead','The tree uses only edges')}
adjust('ggSpinParam0',33.6)
reports('ggSpinRead','three colors are not enough')
adjust('ggDiskParam0',6)
reports('ggDiskRead','neighbors touch')
adjust('ggViewParam0',100)
reports('ggViewRead','10 lines of sight')
assert(results('Moser spindle').includes('geometric-graph-theory.html'))
`)
run('graph-drawing',activityTools+`
endpoints()
press('gdCube',1)
reports('gdCubeRead','2 crossings')
press('gdTreeRule',1)
reports('gdTreeRead','12 vertices are 5.5 steps wide')
$('#gdMean').onclick()
reports('gdLayerRead','No order has fewer')
assert(results('force-directed').includes('graph-drawing.html'))
`)
run('algebraic-curves',`
const tune=(name,x)=>{const a=$('#'+name);a.value=String(x);a.oninput()}
const says=(key,w)=>assert($('#'+key).textContent.includes(w),$('#'+key).textContent)
says('acRead','Node')
tune('acTraceParam0',0);tune('acTraceParam1',0);says('acRead','horizontal tangent')
tune('acTraceParam0',-1);says('acRead','Acnode')
says('acBudget','genus 2')
tune('acGenusParam1',4);says('acBudget','Impossible')
tune('acGenusParam1',3);says('acBudget','Sphere')
tune('acGenusParam3',3);says('acBudget','Disk')
tune('acDiskParam0',.94);says('acDistance','5.2933')
for(const [h,name] of [[0,'Geodesic'],[.6,'Hypercycle'],[1,'Horocycle'],[1.25,'0.75']]){
 tune('acHeightParam0',h);says('acBend',name)
}
for(const [i,word] of ['Only the zero','Unique solution','Kernel dimension 2','inconclusive'].entries()){
 $('#acCase').selectedIndex=i
 $('#acCase').onchange()
 says('acResult',word)
 for(const a of [0,1,2]){tune('acSliceParam0',a);assert(!$('#acDots').innerHTML.includes('NaN'))}
}
`)

// Automata and strategic decisions
const machineControls=`
const adjust=(id,v)=>{const el=$('#'+id);el.value=String(v);el.oninput()}
const includesText=(id,t)=>{const s=$('#'+id).textContent;assert(s.includes(t),id+' '+s+' expected '+t)}
`
run('abstract-machines',machineControls+`
includesText('mcRead','[7]')
adjust('mcSetParam0',5);includesText('mcRead','[14]')
adjust('mcSetParam1',1);includesText('mcRead','[-14]')
adjust('mcSetParam0',0);includesText('mcRead','[]')
includesText('costRead','124 versus 120')
adjust('costSetParam0',32);includesText('costRead','6 searching')
for(let n=0;n<=31;n++){
 adjust('tmSetParam0',n);adjust('tmSetParam1',12)
 includesText('tmRead','which is '+(n+1)+'.')
}
adjust('tmSetParam0',7);includesText('tmRead','Stopped after 8 moves. The tape reads 1000')
`)
run('automata',machineControls+`
includesText('dfaResult','3, 5')
assert.equal(($('#dfaRun').innerHTML.match(/>On</g)||[]).length,2)
for(let n=0;n<=8;n++)for(let i=0;i<2**n;i++){
 const word=n?i.toString(2).padStart(n,'0'):''
 adjust('dfaBits',word)
 includesText('dfaResult',word.endsWith('101')?'Accept.':'Reject.')
}
adjust('dfaBits','10x');includesText('dfaResult','Enter up to')
assert.equal($('#dfaRun').innerHTML,'')
for(let n=0;n<=8;n++)for(let i=0;i<2**n;i++){
 const word=n?i.toString(2).padStart(n,'0'):''
 adjust('pdaBits',word)
 includesText('pdaResult',word==='0'.repeat(n/2)+'1'.repeat(n/2)?'Accept.':'Reject')
}
adjust('pdaBits','2');includesText('pdaResult','Enter up to')
`)
run('computability',machineControls+`
includesText('bbRead','State A. Head at 0. Marks 2')
adjust('bbSetParam0',6);includesText('bbRead','H (halted). Head at 0. Marks 4')
adjust('bbSetParam1',1);includesText('bbRead','State A. Head at 0. Marks 4')
adjust('bbSetParam0',0);includesText('bbRead','Marks 0')
for(const [states,steps,marks] of [[2,6,4],[3,21,5],[4,107,13],[5,47176870,4098]]){
 const run=runToEnd(tables[states])
 assert.equal(run.steps,steps)
 assert.equal(run.marks,marks)
}
`)
run('cellular-automata',machineControls+`
includesText('caRead','Positions -8, 8.')
for(let t=0;t<=15;t++){
 adjust('caSetParam1',t)
 includesText('caRead',', '+2**t.toString(2).split('0').join('').length+' marked.')
}
for(let r=0;r<256;r++)for(let i=0;i<8;i++)assert.equal(nextRow([i>>2,(i>>1)&1,i&1],r,false)[1],(r>>i)&1)
for(let n=0;n<256;n++){
 const row=Array.from({length:8},(_,i)=>(n>>i)&1)
 assert.equal(nextRow(row,184,true).join('').split('1').length,row.join('').split('1').length)
}
adjust('caSetParam0',170);adjust('caSetParam1',1);adjust('caSetParam2',-15)
includesText('caRead','0 marked.')
adjust('caSetParam3',1);includesText('caRead','Positions 15.')
includesText('lifeRead','Glider, generation 0. Live cells: 5')
adjust('lifeAge',40);includesText('lifeRead','generation 40. Live cells: 5')
let methuselah=start(patterns[2][1])
for(let i=0;i<1103;i++)methuselah=nextGeneration(methuselah)
assert.equal(methuselah.size,116)
`)
run('rational-agents',machineControls+`
includesText('agRead','67.60. Maximum fee 15.60')
assert($('#agCounts').innerHTML.includes('<td>24.00</td><td>14.00</td><td>38.00</td>'))
adjust('agSetParam1',20);includesText('agRead','fee 0.00')
adjust('agSetParam1',0);adjust('agSetParam2',100);includesText('agRead','fee 30.00')
adjust('agSetParam0',0);includesText('agCases','impossible')
for(const prior of [0,15,30,50,100])for(const a of [0,50,100])for(const b of [0,50,100]){
 adjust('agSetParam0',prior);adjust('agSetParam1',a);adjust('agSetParam2',b)
 assert(!/NaN|Infinity/.test($('#agCases').textContent+$('#agRead').textContent))
}
includesText('eduRead','Only the more productive group studies. The signal is believed, and rightly. Both groups would be better off')
adjust('eduSetParam0',.5);includesText('eduRead','Both groups study')
adjust('eduSetParam0',2);includesText('eduRead','Nobody studies')
adjust('eduSetParam0',1.05);adjust('eduSetParam1',80);includesText('eduRead','gains from the signal')
`)
run('algorithmic-game-theory',machineControls+`
includesText('routeRead','equilibrium 100.0%')
adjust('routeSetParam1',30);includesText('routeRead','Stable flow. Ring at equilibrium 50.0% with mean travel 45.00')
adjust('routeSetParam1',90);includesText('routeRead','equilibrium 0.0%')
includesText('bidRead','Kim pays 6 and gains 1')
adjust('bidSetParam0',6);includesText('bidRead','Jo wins')
adjust('bidSetParam1',16);adjust('bidSetParam0',12);includesText('bidRead','Kim pays 10 and gains -3')
includesText('reserveRead','No reserve earns 0.333, and the best reserve, 0.50, earns 0.417')
adjust('reserveSetParam1',1);adjust('reserveSetParam0',50);includesText('reserveRead','earns 0.250 on average')
for(let bidders=1;bidders<=10;bidders++)for(let i=0;i<=100;i++)assert(revenue(i/100,bidders)<=revenue(.5,bidders)+1e-12)
`)

// The combined page runs all its chapter experiments in a single document.
const pageDefaults = base;
base += `
element('#orderShape').addEventListener = (name, action) => {
    element('#orderShape')[name] = action;
};
document.getElementById = id => element('#' + id);
function makeNode() {
    return {
        createTBody: makeNode, insertRow: makeNode, insertCell: makeNode,
        append: noop, setAttribute: noop, addEventListener: noop,
        click: noop, validity: { valid: true }
    }
}
document.createElement = makeNode;
`
run('algebraic-structures', `
    assert.match(element('#binaryReport').textContent, /abelian group/);
    const report = element('#orderResult');
    const picker = element('#orderShape');
    const compareLaws = picker.change;
    assert.match(report.textContent, /60 triples/);
    picker.value = 'pentagon';
    compareLaws();
    assert.match(report.textContent, /yet/);
    picker.value = 'chain';
    compareLaws();
    assert.match(report.textContent, /125 triples/);
    assert.match(report.textContent, /75 triples/);
    const readouts = Array.from(objects.keys()).filter(name => name.endsWith('Read'));
    assert(readouts.length >= 62);
    for (const name of readouts) {
        const output = element(name);
        assert(output.textContent || output.innerHTML, name + ' did not initialize');
    }
`)
base = pageDefaults;
