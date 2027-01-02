// Search and the panel of Browse and Search. build.py puts this file at the start of shared.js.

const subjects=__SUBJECTS__,movedSubjects=__MOVED__;
// Laboratory, project, assessment and release destinations share the index of titles.
const extras=__DIRECTORY__;

// The parts of the site, in the order of the footer. "find" holds the words that lead to a part.
const places=[
 {part:'Learn',name:'Lessons',text:'Learn why something works',url:'lessons.html',icon:'book',find:'lessons library'},
 {part:'Learn',name:'Tutorials',text:'Make something, step by step',url:'lessons.html#tutorials',icon:'tools',find:'tutorials how to step by step instructions guide'},
 {part:'Learn',name:'Case Studies',text:'Follow a real event',url:'lessons.html#cases',icon:'case',find:'case studies study real event history'},
 {part:'Learn',name:'Lesson Paths',text:'Choose what comes next',url:'paths.html',icon:'branch',find:'lesson paths series maps branches route planner focused broad'},
 {part:'Practice',name:'Laboratory',text:'Play with '+extras.filter(p=>p.kind==='sim').length+' simulations',url:'topics.html',icon:'play',find:'laboratory topics simulations games play experiments'},
 {part:'Practice',name:'Projects',text:'Solve an open problem',url:'projects.html',icon:'flask',find:'projects apply independent challenges briefs'},
 {part:'Practice',name:'Comparisons',text:'Set two cases side by side',url:'projects.html#compare',icon:'panel',find:'comparisons comparative case studies paired cases'},
 {part:'Practice',name:'Tests',text:'Find out what stayed',url:'tests.html',icon:'quiz',find:'tests quiz questions exam comprehension'},
 {part:'Look up',name:'Glossary',text:'Check what a word means',url:'lessons.html#glossary',icon:'term',find:'glossary terms definitions dictionary'},
 {part:'Look up',name:'Saved',text:'Return to your bookmarks',url:'lessons.html#saved',icon:'bookmark',find:'saved bookmarks history recent'},
 {part:'Look up',name:'Releases',text:'See what is new',url:'releases.html',icon:'news',find:'releases announcements news versions updates changelog release notes'}
]
// Things the search can do at once, beside the pages it can open.
const deeds=[
 {name:'Settings',text:'Theme, text size and more',action:'settings',icon:'gear',find:'settings preferences options appearance typeface font text size zoom accent color contrast spacing motion animation accessibility theme'},
 {name:'Switch between light and dark',text:'Changes the theme now',action:'theme',icon:'moon',find:'dark mode light mode night theme midnight'},
 {name:'Random Page',text:'Opens a lesson, tutorial or case study',action:'random',icon:'shuffle',find:'random page surprise shuffle'}
]
// Questions that show what the field understands. tests/verify.cjs checks that each one finds a page.
const sampleQuestions=['Why does a wing lift?','How does an engine work?','What is entropy?','Build a neural network','Why do continents move?']
const kindNames={lesson:'Lessons',tutorial:'Tutorials',case:'Case studies',sim:'Simulations',project:'Projects',test:'Tests',term:'Glossary',release:'Releases'};
const kindLabels={lesson:'Lesson',tutorial:'Tutorial',case:'Case study',sim:'Simulation',project:'Project',test:'Test',term:'Glossary',release:'Release',page:'About this site'};
const partIcons={lesson:'book',tutorial:'tools',case:'case',sim:'play',project:'flask',test:'quiz',term:'term',release:'news',section:'section',page:'info'};
const normalized=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9α-ω]+/g,' ').trim();
const fileName=p=>normalized(p.name).replace(/^(the|an?) /,'');
const browseLabel=p=>[
 kindLabels[p.kind],
 p.reviewStatus?.replace(/^./,c=>c.toUpperCase()),
 p.category||subjects[p.cats[0]],
 p.kind==='sim'?'':p.time||p.length.split(' · ')[0].replace(' read','')
].filter(Boolean).join(' · ');

// ---- Words ----

const stopWords=new Set(__STOP_WORDS__)
const splitWords=text=>normalized(text).split(' ').filter(Boolean)
// The words that matter. "How does an engine work?" asks about an engine. A search made only of small words keeps them all.
function searchWords(text){
 const plain=normalized(text)
  .replace(/^(how .+) works?$/,'$1')
  .replace(/^(what .+) means?$/,'$1')
 const words=plain.split(' ').filter(Boolean)
 const telling=words.filter(w=>!stopWords.has(w))
 return [...new Set(telling.length?telling:words)]
}
// Brings trains, trained and training together. It need not give a real word, only the same one each time.
function stem(word){
 if(word.length<4)return word
 let root=word.replace(/ies$/,'y').replace(/(ss|sh|ch|x)es$/,'$1').replace(/([^siu])s$/,'$1')
 if(root.length>5)root=root.replace(/(ing|ed)$/,'')
 return root.replace(/([^aeiouls])\1$/,'$1').replace(/e$/,'')
}
// How well a word on a page answers a word in the field, from 0 to 1.
function likeness(word,root,candidate,candidateRoot){
 if(candidate===word)return 1
 if(candidateRoot===root)return .92
 // A prefix counts more when little is missing, because the reader may still be typing.
 // Two letters say little. "AI" should not find air.
 if(candidate.startsWith(word))return word.length<2?0:word.length===2?.25:.55+.3*word.length/candidate.length
 return word.length>=4&&candidate.includes(word)?.35:0
}
// The number of letters to change, add, drop or swap, or Infinity when it is above the limit.
function typingDistance(a,b,limit){
 if(Math.abs(a.length-b.length)>limit)return Infinity
 let older=[],last=Array.from({length:b.length+1},(_,i)=>i)
 for(let i=1;i<=a.length;i++){
  const row=[i]
  for(let j=1;j<=b.length;j++){
   row[j]=Math.min(last[j]+1,row[j-1]+1,last[j-1]+(a[i-1]===b[j-1]?0:1))
   if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])row[j]=Math.min(row[j],older[j-2]+1)
  }
  if(Math.min(...row)>limit)return Infinity
  older=last;last=row
 }
 return last[b.length]<=limit?last[b.length]:Infinity
}

// ---- The index of titles ----

// How much a word is worth, by where it stands.
const fieldWorth={name:10,was:8,aliases:5,topic:4,heading:3.5,kind:3,subject:2}
// Between equal matches a lesson comes before its test, and a paper comes last.
const kindWorth={lesson:1.15,tutorial:1.1,case:1.06,term:1.04,sim:1,page:1,project:.95,test:.85,release:.65}
let directoryRows,titleIndex,sectionRows
// Every page, simulation, project, test and release once, from A to Z. It is made when something first asks for it.
function directory(){
 return directoryRows??=[...library,...extras].map(p=>({p,file:fileName(p),name:normalized(p.name),was:(p.was||[]).map(normalized)}))
  .sort((a,b)=>a.file<b.file?-1:a.file>b.file?1:0)
  .map((row,at)=>({...row,at}))
}
// The sections stand in the order that search_index.py numbers them.
function allSections(){
 return sectionRows??=library.flatMap(p=>p.parts.map(([id,name])=>({p,id,name,plain:normalized(name)})))
}
function titles(){
 if(titleIndex)return titleIndex
 const words=new Map(),rowOf=new Map(directory().map(row=>[row.p,row.at]))
 const entry=word=>{
  if(!words.has(word))words.set(word,{root:stem(word),rows:new Map(),headings:[]})
  return words.get(word)
 }
 const add=(text,at,worth)=>{
  for(const word of new Set(splitWords(text||''))){
   const rows=entry(word).rows
   rows.set(at,Math.max(rows.get(at)||0,worth))
  }
 }
 for(const {p,at} of directory()){
  add(p.name,at,fieldWorth.name)
  add((p.was||[]).join(' '),at,fieldWorth.was)
  add(p.aliases,at,fieldWorth.aliases)
  add([p.topic,p.path,p.kind==='sim'?p.length:''].join(' '),at,fieldWorth.topic)
  add(kindNames[p.kind]+' '+kindLabels[p.kind],at,fieldWorth.kind)
  add(p.cats.map(k=>subjects[k]).join(' '),at,fieldWorth.subject)
 }
 allSections().forEach(({p,plain},number)=>{
  add(plain,rowOf.get(p),fieldWorth.heading)
  for(const word of new Set(splitWords(plain)))entry(word).headings.push(number)
 })
 return titleIndex={words,rowOf}
}

// ---- The index of the text ----

// The text of the pages is a large file, so it loads when the panel first opens. Until then, and without a connection, titles and headings still work.
let textState='',textReady;
function loadText(ready=()=>{}){
 textReady=ready
 if(window.searchIndex||textState==='loading')return
 const loader=document.createElement('script')
 textState='loading';loader.src='assets/search.js'
 loader.onload=()=>{textState='';knownWords.clear();textReady()}
 loader.onerror=()=>{textState='failed';loader.remove();textReady();toast('Full text unavailable. Searching titles and headings.')}
 document.head.appendChild(loader)
}
// The first place in a sorted list that is not before the word.
function placeOf(list,word){
 let low=0,high=list.length
 while(low<high){
  const middle=(low+high)>>1
  if(list[middle]<word)low=middle+1
  else high=middle
 }
 return low
}
// For each section, how well its text answers one word.
function textMatches(word,root){
 const {words,found,sections}=window.searchIndex,strength=new Float32Array(sections)
 const mark=(at,value)=>{
  let section=0
  for(const step of found[at]){
   section+=step
   if(strength[section]<value)strength[section]=value
  }
 }
 if(word.length<3){
  const at=placeOf(words,word)
  if(words[at]===word)mark(at,1)
  return strength
 }
 // Other forms of a word begin alike: theory and theories share "theor".
 const shared=root.replace(/[ey]$/,'')
 for(let at=placeOf(words,shared);at<words.length&&words[at].startsWith(shared);at++){
  const value=likeness(word,root,words[at],stem(words[at]))
  if(value)mark(at,value)
 }
 return strength
}

// ---- Matching ----

const knownWords=new Map()
// Everything that one word finds. Typing another word leaves this answer in place, so only the new word costs time.
function lookUp(word,useText){
 const key=word+(useText?' text':'')
 if(knownWords.has(key))return knownWords.get(key)
 const root=stem(word),rows=new Map(),headings=new Float32Array(allSections().length)
 let best=0
 for(const [candidate,entry] of titles().words){
  const value=likeness(word,root,candidate,entry.root)
  if(!value)continue
  best=Math.max(best,value)
  for(const [at,worth] of entry.rows)rows.set(at,Math.max(rows.get(at)||0,worth*value))
  for(const number of entry.headings)headings[number]=Math.max(headings[number],value)
 }
 const text=useText&&window.searchIndex?textMatches(word,root):null
 const answer={word,root,rows,headings,text,sure:best>.5||!!text?.some(value=>value>.5),rare:Math.log(1+directory().length/(1+rows.size))}
 knownWords.set(key,answer)
 return answer
}
// The nearest word that the site does use. A short word allows one slip and a long word two.
function correct(word){
 const limit=word.length<4||/^\d+$/.test(word)?0:word.length<8?1:2
 if(!limit)return ''
 let best='',bestScore=Infinity
 const weigh=(candidate,uses)=>{
  const distance=typingDistance(word,candidate,limit)
  // Most slips leave the first letter alone. Among equals, the more common word is likelier.
  const score=distance+(candidate[0]===word[0]?0:.5)-Math.min(.4,uses/200)
  if(score<bestScore){best=candidate;bestScore=score}
 }
 for(const [candidate,entry] of titles().words)if(candidate.length>3)weigh(candidate,entry.rows.size)
 if(!best&&window.searchIndex)window.searchIndex.words.forEach((candidate,at)=>{if(candidate.length>3)weigh(candidate,window.searchIndex.found[at].length)})
 return best
}
// A title that says just what the reader typed wins over one that only contains the words.
function titleBonus(row,key,roots){
 const same=name=>name===key||name.replace(/^(the|an?) /,'')===key||splitWords(name).map(stem).join(' ')===roots.join(' ')
 if(same(row.name)||row.was.some(same))return 60
 const own=splitWords(row.name).filter(w=>!stopWords.has(w)).map(stem)
 const covered=own.filter(w=>roots.includes(w)).length/Math.max(1,own.length)
 return 14*covered+(row.name.startsWith(key)?10:row.name.includes(key)?6:0)
}
// One search for the whole site. It returns things to do, parts of the site, titles and sections, each with the best match first.
// "fixed" lists corrected words, and "partial" says that no page has every word.
function siteSearch(term,{text:useText=true}={}){
 const asked=searchWords(term),nothing={words:[],fixed:[],partial:false,deeds:[],places:[],titles:[],sections:[]}
 if(!asked.length)return nothing
 const fixed=[],waiting=useText&&textState==='loading'
 const hits=asked.map(word=>{
  const hit=lookUp(word,useText)
  // The word may stand in the text that is still on its way, so a correction waits for it.
  const better=hit.sure||waiting?'':correct(word)
  if(!better)return hit
  fixed.push([word,better])
  return lookUp(better,useText)
 })
 const words=hits.map(h=>h.word),roots=hits.map(h=>h.root),key=fixed.length?words.join(' '):normalized(term)

 // Sections first, because they also say how much of a page is about the words.
 const rows=directory(),index=titles(),sections=[],inText=new Map()
 allSections().forEach((section,number)=>{
  let held=0,headed=false,score=0
  hits.forEach((hit,i)=>{
   const heading=hit.headings[number],body=hit.text?.[number]||0
   if(!heading&&!body)return
   held++
   if(heading>.5)headed=true
   score+=hit.rare*(heading*4+body)
   const at=index.rowOf.get(section.p)
   if(!inText.has(at))inText.set(at,new Float32Array(hits.length))
   inText.get(at)[i]+=body||heading
  })
  if(held<hits.length)return
  if(section.plain===key)score+=20
  else if(section.plain.includes(key))score+=6
  sections.push({...section,headed,score})
 })
 sections.sort((a,b)=>b.score-a.score)

 const scored=[]
 for(const row of rows){
  const body=inText.get(row.at)
  let held=0,named=0,score=0
  hits.forEach((hit,i)=>{
   const title=hit.rows.get(row.at)||0,mentions=body?.[i]||0
   if(title||mentions)held++
   if(title)named++
   score+=hit.rare*(title+Math.min(3,Math.log2(1+mentions)))
  })
  if(!held)continue
  if(named===hits.length)score+=titleBonus(row,key,roots)
  scored.push({p:row.p,at:row.at,held,named:named===hits.length,score:score*kindWorth[row.p.kind]})
 }
 const most=scored.reduce((n,t)=>Math.max(n,t.held),0)
 const found=scored.filter(t=>t.held===most&&t.p.kind!=='page').sort((a,b)=>b.score-a.score||a.at-b.at)
 return {
  words,fixed,partial:most<hits.length,
  deeds:namedPlaces(deeds,hits,key),
  places:namedPlaces(allPlaces(),hits,key),
  titles:found,sections
 }
}
let placeRows
// Parts of the site, subjects, focused paths and the pages about the site.
function allPlaces(){
 return placeRows??=[
  ...places,
  ...Object.entries(subjects).map(([slug,name])=>({name,text:'Browse this subject',url:'lessons.html#'+slug,icon:'index',find:name})),
  ...library.filter(p=>p.kind==='page').map(p=>({name:p.name,text:p.id==='releases'?'Research papers and site updates':'What this site is and how it is made',url:p.url,icon:partIcons.page,find:p.name+' '+p.aliases})),
  ...__TRAILS__.map(([id,name,find])=>({name,text:'Focused lesson path',url:'paths.html#path/'+id,icon:'branch',find}))
 ]
}
// A place must answer every word by its name or by the words that describe it. Its own name counts most.
function namedPlaces(list,hits,key){
 const measure=(hit,text)=>Math.max(0,...splitWords(text).map(word=>likeness(hit.word,hit.root,word,stem(word))))
 return list.flatMap(place=>{
  const values=hits.map(hit=>Math.max(measure(hit,place.name),.6*measure(hit,place.find)))
  if(values.some(value=>value<.4))return []
  const score=values.reduce((a,b)=>a+b,0)/values.length+(normalized(place.name)===key?1:0)
  return [{...place,score}]
 }).sort((a,b)=>b.score-a.score)
}
// The fields on Welcome and in the library look at titles only, and an empty field keeps everything.
const titleMatches=term=>searchWords(term).length?siteSearch(term,{text:false}).titles:directory().filter(t=>t.p.kind!=='page')
// Marks the words of a search in a title.
function markWords(name,words){
 const roots=words.map(stem)
 const fits=part=>{
  const word=normalized(part)
  return word&&words.some((w,i)=>likeness(w,roots[i],word,stem(word))>0)
 }
 return name.split(/([\p{L}\p{N}]+)/u).map((part,i)=>i%2&&fits(part)?'<mark>'+esc(part)+'</mark>':esc(part)).join('')
}

// ---- The panel ----

// Browse and Search open the same panel. An empty field shows ways in, a subject or a format lists its titles from A to Z, and words search titles and the text of every page.
function openBrowse(subject='start',format='all',query='',typing=false){
 const shelves=[['start','Start here'],['all','All subjects'],...Object.entries(subjects).sort((a,b)=>(a[0]==='project')-(b[0]==='project')||a[1].localeCompare(b[1]))]
 const kinds=[['all','Everything'],...Object.entries(kindNames),['section','Inside pages']]
 const choices=(list,attr)=>list.map(([key,name])=>'<button type="button" '+attr+'="'+key+'"><span>'+name+'</span><span class="count"></span></button>').join('')
 let topic=subject,kind=format,limit=40
 openDialog('Browse and search',
  '<div class="finderField"><label for="browseFind">'+icon('search')+'</label>'+
  '<input type="search" id="browseFind" aria-label="Search titles and the text of every page" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" placeholder="Ask a question or name a topic" aria-controls="browseResults">'+
  '<button type="button" id="browseClear" hidden>Clear</button></div>'+
  '<div class="finderKinds" role="group" aria-label="Format">'+choices(kinds,'data-kind')+'</div>'+
  '<div class="finderBody"><div class="finderShelves" role="group" aria-label="Subjects">'+choices(shelves,'data-shelf')+'</div>'+
  '<div class="finderList" id="finderList"><div class="finderHead"><h4 id="browseTitle"></h4><p id="browseCount" role="status"></p><a id="browseMore"></a></div>'+
  '<div class="finderLetters" id="browseLetters" role="group" aria-label="Go to a letter"></div><div id="browseResults"></div></div></div>'+
  '<div class="finderFoot"><p><kbd>↑</kbd><kbd>↓</kbd> move <kbd>Enter</kbd> open <kbd>Esc</kbd> close</p>'+
  '<button type="button" data-action="random">'+icon('shuffle')+'Random Page</button></div>','finder')
 const find=$('#browseFind'),results=$('#browseResults'),letters=$('#browseLetters'),list=$('#finderList')
 find.value=query

 let words=[]
 const number=n=>n.toLocaleString('en-US')
 const block=(title,rows,style='')=>rows.length?'<section class="finderGroup '+style+'"><h5>'+title+'</h5><ul>'+rows.join('')+'</ul></section>':''
 const label=(name,text,mark)=>'<i class="finderMark">'+icon(mark)+'</i><span><b>'+markWords(name,words)+'</b><small>'+esc(text)+'</small></span>'
 const row=(name,text,url,mark,here,below='')=>'<li><a class="finderRow" href="'+esc(url)+'"'+(here?' aria-current="page"':'')+'>'+label(name,text,mark)+'</a>'+below+'</li>'
 const sectionUrl=s=>(s.p===page?'':s.p.url)+'#'+s.id
 const sectionRow=s=>row(s.name,'In '+s.p.name,sectionUrl(s),partIcons.section)
 const inside=parts=>parts?.length?'<p class="finderInside">'+parts.map(s=>'<a href="'+esc(sectionUrl(s))+'">'+markWords(s.name,words)+'</a>').join('')+'</p>':''
 const titleRow=({p},parts)=>row(p.name,browseLabel(p),p.url,partIcons[p.kind],p===page,inside(parts))
 const deedRow=d=>'<li><button type="button" class="finderRow" data-action="'+d.action+'">'+label(d.name,d.text,d.icon)+'</button></li>'
 const placeRow=q=>row(q.name,q.text,q.url,q.icon)

 // Every count says how many results a press would leave.
 const count=(all,sections)=>{
  const byKind={all:0},byShelf={all:0},place=topic==='start'?'all':topic
  const add=(item,itemKind)=>{
   const here=place==='all'||item.p.cats.includes(place),chosen=kind===itemKind||kind==='all'&&itemKind!=='section'
   if(here){
    byKind[itemKind]=(byKind[itemKind]||0)+1
    if(itemKind!=='section')byKind.all++
   }
   if(chosen){
    byShelf.all++
    for(const key of item.p.cats)byShelf[key]=(byShelf[key]||0)+1
   }
  }
  for(const item of all)add(item,item.p.kind)
  for(const item of sections)add(item,'section')
  return {byKind,byShelf}
 }
 const showCounts=(selector,key,chosen,totals)=>$$(selector).forEach(b=>{
  const name=b.dataset[key],n=totals[name]||0
  b.setAttribute('aria-pressed',String(name===chosen))
  b.querySelector('.count').textContent=name==='start'?'':number(n)
  b.classList.toggle('none',!n&&name!=='start')
 })

 // The first view, before the reader types or chooses.
 const drawStart=()=>{
  const recent=recentPages().filter(p=>p!==page).slice(0,3)
  const fresh=library.filter(p=>p.kind==='lesson'&&p.created).sort((a,b)=>b.created.localeCompare(a.created)).slice(0,4)
  const part=name=>'<div><h5>'+name+'</h5><ul>'+places.filter(q=>q.part===name).map(placeRow).join('')+'</ul></div>'
  results.innerHTML='<div class="finderTry" role="group" aria-label="Questions to try">'+sampleQuestions.map(q=>'<button type="button">'+q+'</button>').join('')+'</div>'+
   block('Continue reading',recent.map(p=>titleRow({p})),'three')+
   '<div class="finderParts">'+['Learn','Practice','Look up'].map(part).join('')+'</div>'+
   block('New lessons',fresh.map(p=>titleRow({p})),'pair')
  $$('#browseResults .finderTry button').forEach((b,i)=>b.onclick=()=>{find.value=sampleQuestions[i];find.oninput();find.focus()})
 }
 const drawNothing=all=>{
  results.innerHTML='<div class="finderNone"><p>Nothing fits. Try fewer letters'+(all.length?', or look in every subject and format':', or a word such as “CPU”, “beam” or “tuning”')+'.</p><p>'+
   (all.length?'<button type="button" class="primary" id="browseWiden">Show all '+number(all.length)+' results</button>':'')+
   '<button type="button" class="secondary" id="resetBrowse">Start again</button></p></div>'
  if(all.length)$('#browseWiden').onclick=()=>{topic=kind='all';redraw();find.focus()}
  $('#resetBrowse').onclick=()=>{topic='start';kind='all';find.value='';redraw();find.focus()}
 }
 const drawFound=(found,own,deep,everywhere)=>{
  if(kind==='section'){
   results.innerHTML=block('Sections',deep.slice(0,limit).map(sectionRow))+(deep.length>limit?'<button type="button" class="secondary" id="browseNext">Show more sections</button>':'')
   if(deep.length>limit)$('#browseNext').onclick=grow
   return
  }
  // Sections named after the words stand under their page, so a long lesson opens at the right place.
  // A page that only mentions the words shows where it does.
  const parts=new Map(),about=new Set(own.filter(t=>t.named).map(t=>t.p))
  for(const s of deep){
   const known=parts.get(s.p)||[]
   if(s.id!=='overview'&&known.length<3&&(s.headed||!about.has(s.p)))parts.set(s.p,[...known,s])
  }
  const shown=own.slice(0,limit),[first,...rest]=shown
  const go=everywhere?[...found.deeds.slice(0,2).map(d=>({score:d.score,html:deedRow(d)})),...found.places.slice(0,4).map(q=>({score:q.score,html:placeRow(q)}))].sort((a,b)=>b.score-a.score).slice(0,4):[]
  const goBlock=block('Go to',go.map(g=>g.html),'pair')
  // A part of the site leads when the reader typed its name, or when no title is about the words.
  const exact=go[0]?.score>1.5&&normalized(first?.p.name||'')!==normalized(find.value)
  const placeLeads=go.length>0&&(!first||exact||!first.named&&go[0].score>=.6)
  const named=rest.filter(t=>t.named),mentioned=rest.filter(t=>!t.named)
  results.innerHTML=(placeLeads?goBlock:'')+
   (first?block('Best match',[titleRow(first,parts.get(first.p))],'best'):'')+
   (placeLeads?'':goBlock)+
   block('More pages',named.map((t,i)=>titleRow(t,i<4?parts.get(t.p)?.slice(0,2):null)))+
   block('Mentioned in the text',mentioned.map(t=>titleRow(t,parts.get(t.p)?.slice(0,1))))+
   (own.length>limit?'<button type="button" class="secondary" id="browseNext">Show more pages</button>':'')
  if(own.length>limit)$('#browseNext').onclick=grow
 }
 const drawShelf=own=>{
  const groups=new Map()
  for(const t of own){
   const key=/^[a-z]/.test(t.file)?t.file[0].toUpperCase():'0–9'
   if(!groups.has(key))groups.set(key,[])
   groups.get(key).push(t)
  }
  results.innerHTML=[...groups].map(([key,rows])=>block(key,rows.map(t=>titleRow(t)),'letter pair')).join('')
  if(own.length<=40)return
  letters.innerHTML=[...groups.keys()].map(key=>'<button type="button">'+key+'</button>').join('')
  const blocks=$$('#browseResults .finderGroup')
  $$('#browseLetters button').forEach((b,i)=>b.onclick=()=>{blocks[i].scrollIntoView({block:'start'});blocks[i].querySelector('a').focus({preventScroll:true})})
 }
 const draw=()=>{
  const typed=(find.value||'').trim(),found=siteSearch(typed),searching=searchWords(typed).length>0
  words=found.words
  const all=searching?found.titles:directory().filter(t=>t.p.kind!=='page')
  // Start is only the first view. Words or a format turn it into a list of everything.
  const place=topic==='start'?'all':topic,start=topic==='start'&&kind==='all'&&!searching
  const here=t=>place==='all'||t.p.cats.includes(place)
  const own=kind==='section'?[]:all.filter(t=>here(t)&&(kind==='all'||t.p.kind===kind)),deep=found.sections.filter(here)
  const {byKind,byShelf}=count(all,found.sections)
  showCounts('#modal [data-shelf]','shelf',start?'start':place,byShelf)
  showCounts('#modal [data-kind]','kind',kind,byKind)
  $$('#modal [data-kind=section]').forEach(b=>b.hidden=!searching)

  const shelf=place==='all'?'':subjects[place],format=kind==='all'?'':kind==='section'?'Inside pages':kindNames[kind]
  const total=kind==='section'?deep.length:own.length,unit=searching?'result':'title'
  const notes=[
   start?'':number(total)+' '+unit+(total===1?'':'s')+(searching&&shelf?' in '+shelf:''),
   found.fixed.length?'No page uses '+found.fixed.map(([was])=>'“'+was+'”').join(' or ')+', so this shows '+found.fixed.map(([,now])=>'“'+now+'”').join(' and '):'',
   found.partial&&total?'No page has all of these words':'',
   searching&&textState==='loading'?'Loading the text of the pages…':''
  ].filter(Boolean)
  $('#browseTitle').textContent=start?'What would you like to know?':searching?'Results for “'+typed+'”':[shelf,format].filter(Boolean).join(' · ')||'All titles'
  $('#browseCount').textContent=notes.join('. ')
  const more=$('#browseMore'),target=start||searching?null:kind==='all'||kind==='lesson'?['lessons.html#'+place,'Show as cards']:{tutorial:['lessons.html#tutorials','All tutorials'],case:['lessons.html#cases','All case studies'],sim:['topics.html'+(place==='all'?'':'#'+place),'Open Laboratory'],project:['projects.html','All projects'],test:['tests.html','Open Tests'],term:['lessons.html#glossary','Open the Glossary'],release:['releases.html','Open Releases']}[kind]
  more.hidden=!target
  if(target){more.href=target[0];more.textContent=target[1]+' →'}
  $('#browseClear').hidden=!find.value
  letters.innerHTML=''
  const everywhere=kind==='all'&&place==='all'
  if(start)drawStart()
  else if(!total&&!(everywhere&&(found.places.length||found.deeds.length)))drawNothing(all)
  else if(searching)drawFound(found,own,deep,everywhere)
  else drawShelf(own)
  letters.hidden=!letters.innerHTML
  results.classList.toggle('answering',searching)
 }
 // Added rows keep the reader's place, and the keyboard moves on to the first of them.
 const grow=()=>{
  const seen=$$('#browseResults .finderRow').length
  limit+=60;draw()
  $$('#browseResults .finderRow')[seen]?.focus()
 }
 const redraw=()=>{limit=40;draw();list.scrollTop=0}
 $$('#modal [data-shelf]').forEach(b=>b.onclick=()=>{
  topic=b.dataset.shelf
  if(topic==='start'){kind='all';find.value=''}
  redraw()
 })
 $$('#modal [data-kind]').forEach(b=>b.onclick=()=>{kind=b.dataset.kind;redraw()})
 // The text may arrive after the first letters. Only the panel that is open now hears of it.
 const withText=()=>loadText(()=>{if($('#browseFind')===find&&find.value)draw()})
 find.oninput=()=>{
  if(kind==='section'&&!searchWords(find.value).length)kind='all'
  withText();redraw()
 }
 $('#browseClear').onclick=()=>{find.value='';find.oninput();find.focus()}
 // Down goes from the field into the results, and Enter opens the first one.
 find.onkeydown=e=>{
  const first=$('#browseResults .finderRow')
  if(!first||!(e.key==='ArrowDown'||e.key==='Enter'&&find.value.trim()))return
  e.preventDefault()
  if(e.key==='Enter')first.click()
  else first.focus()
 }
 results.onkeydown=e=>{
  // A letter typed on a result goes back to the field.
  if(e.key.length===1&&e.key!==' '&&!e.ctrlKey&&!e.metaKey&&!e.altKey){find.focus();return}
  const links=$$('#browseResults :is(.finderRow,.finderInside a)'),at=links.indexOf(e.target)
  if(!['ArrowDown','ArrowUp'].includes(e.key)||at<0)return
  e.preventDefault()
  const next=at+(e.key==='ArrowDown'?1:-1)
  ;(next<0?find:links[Math.min(next,links.length-1)]).focus()
 }
 draw()
 withText()
 // The index of titles takes a moment to make, so it is ready before the first letter.
 setTimeout(titles,50)
 $('#modal [data-shelf][aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center'})
 // Browse leaves the field alone on a touch screen, where focus would open the keyboard over the list.
 if(typing||media('(hover:hover) and (pointer:fine)').matches)find.focus()
}
function search(){openBrowse('start','all','',true)}
