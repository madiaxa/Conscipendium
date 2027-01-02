;(function(){
 const say=(id,text)=>{$('#'+id).textContent=text}
 const plural=(n,word)=>commas(n)+' '+word+(n===1?'':'s')

 // ---------- The 96 lamp kits ----------
 const LAMPS=[['L1',4,300,12],['L2',6,500,15],['L3',9,800,21]]
 const PANELS=[['P1',10,18],['P2',20,27],['P3',30,38],['P4',40,52]]
 const CELLS=[['B1',40,14],['B2',80,24],['B3',120,37],['B4',160,45]]
 const BOXES=[['C1',.75,5],['C2',.9,14]]
 const kits=[]
 CELLS.forEach((cell,c)=>BOXES.forEach((box,x)=>LAMPS.forEach((lamp,l)=>PANELS.forEach((panel,p)=>{
  kits.push({
   name:[lamp[0],panel[0],cell[0],box[0]].join(', '),
   row:c*2+x,
   column:l*4+p,
   watts:lamp[1],
   lumens:lamp[2],
   panel:panel[1],
   store:cell[1],
   efficiency:box[1],
   box:x,
   price:lamp[3]+panel[2]+cell[2]+box[2]
  })
 }))))
 const usual={light:450,hours:5,sun:3,nights:2}
 const needs={
  Light:(kit,q)=>kit.lumens>=q.light,
  Store:(kit,q)=>kit.store>=q.nights*q.hours*kit.watts,
  // A tiny allowance keeps rounding from rejecting an exact tie.
  Energy:(kit,q)=>kit.panel*q.sun*kit.efficiency+1e-9>=q.hours*kit.watts
 }
 const fits=(kit,q)=>Object.values(needs).every(test=>test(kit,q))
 const cheapest=list=>list.reduce((best,kit)=>!best||kit.price<best.price?kit:best,null)

 let demand={...usual}
 function drawSpan(){
  const feasible=kits.filter(kit=>fits(kit,demand))
  const optimal=cheapest(feasible)
  const ties=optimal?feasible.filter(kit=>kit.price===optimal.price):[]
  let art=''
  LAMPS.forEach((lamp,l)=>{art+='<text x="'+(150+l*160)+'" y="28" font-size="24" text-anchor="middle" fill="var(--ink)">'+lamp[0]+'</text>'})
  CELLS.forEach((cell,c)=>{art+='<text x="40" y="'+(83+c*70)+'" font-size="24" text-anchor="middle" fill="var(--ink)">'+cell[0]+'</text>'})
  kits.forEach(kit=>{
   const lamp=Math.floor(kit.column/4)
   const x=86+lamp*160+(kit.column%4)*34
   const y=46+Math.floor(kit.row/2)*70+(kit.row%2)*30
   const open=feasible.includes(kit)
   const best=ties.includes(kit)
   art+='<rect x="'+x+'" y="'+y+'" width="24" height="24" rx="4" fill="'+(open?'var(--red)':'none')+'" stroke="'+(best?'var(--ink)':open?'var(--red)':'var(--muted)')+'" stroke-width="'+(best?7:2)+'"/>'
  })
  $('#dfSpanPlot').innerHTML=art
  say('dfSpanSay',optimal
   ?plural(feasible.length,'of 96 kit')+(feasible.length===1?' is':' are')+' feasible. '+(ties.length>1?'The optimal solution is shared by '+ties.map(kit=>kit.name).join(' and '):'The optimal solution is '+optimal.name)+' at $'+optimal.price+'.'
   :'No kit is feasible. The demands cannot all be met with these parts. Look in the table for the demand that removes the most.')
  $('#dfSpanTable').innerHTML=Object.entries(needs).map(([name,test])=>'<tr><td>'+name+'</td><td>'+kits.filter(kit=>!test(kit,demand)).length+'</td></tr>').join('')
 }
 function resetSpan(){
  demand={...usual}
  sliders('#dfSpanSliders',[
   ['Light needed, lumens',0,900,50,usual.light],
   ['Hours of light a night',1,12,1,usual.hours],
   ['Hours of full sun a day',1,8,1,usual.sun],
   ['Nights without sun',1,5,1,usual.nights]
  ],(light,hours,sun,nights)=>{
   demand={light,hours,sun,nights}
   drawSpan()
  })
  const groups=[['0 kits',n=>n===0],['1 to 10',n=>n>0&&n<=10],['11 to 20',n=>n>10&&n<=20],['More than 20',n=>n>20]]
  bank('#dfSpanGuess',groups.map(g=>g[0]),i=>{
   const eight=kits.filter(kit=>fits(kit,{...usual,hours:8}))
   const best=cheapest(eight)
   say('dfSpanSay',(groups[i][1](eight.length)?'Right. ':'Not quite. ')+'With 8 hours, '+eight.length+' kits stay feasible and the optimal solution costs $'+best.price+'. Longer use asks more of the battery and of the panel at once. Set the second slider to 8 to see them.')
  },-1)
  drawSpan()
 }
 $('#dfSpanReset').onclick=resetSpan
 resetSpan()

 // ---------- Rules of obviation ----------
 const optimalKit=cheapest(kits.filter(kit=>fits(kit,usual)))
 const rules=[
  ['Light test','Sound',set=>set.filter(kit=>needs.Light(kit,usual))],
  ['Store test','Sound',set=>set.filter(kit=>needs.Store(kit,usual))],
  ['Energy test','Sound',set=>set.filter(kit=>needs.Energy(kit,usual))],
  ['Bound: a feasible $80 kit is known','Sound',set=>set.filter(kit=>kit.price<=80)],
  ['Keep only the smallest panel','Heuristic',set=>set.filter(kit=>kit.panel===10)],
  ['Keep only the largest battery','Heuristic',set=>set.filter(kit=>kit.store===160)],
  ['Keep only the brightest lamp','Heuristic',set=>set.filter(kit=>kit.lumens===800)],
  ['Keep the 24 cheapest','Heuristic',set=>[...set].sort((a,b)=>a.price-b.price).slice(0,24)]
 ]
 let inUse=[]
 let expectation=-1
 function applyRules(){
  let set=kits
  let body=''
  inUse.forEach(i=>{
   const [name,kind,cut]=rules[i]
   set=cut(set)
   body+='<tr><td>'+esc(name)+'</td><td>'+kind+'</td><td>'+set.length+'</td><td>'+set.filter(kit=>fits(kit,usual)).length+'</td></tr>'
  })
  $('#dfRuleTable').innerHTML=body||'<tr><td>None yet</td><td></td><td>96</td><td>30</td></tr>'
  return set
 }
 function reportRules(){
  const set=applyRules()
  const feasible=set.filter(kit=>fits(kit,usual))
  const best=cheapest(feasible)
  const kept=set.includes(optimalKit)
  const risky=inUse.some(i=>rules[i][1]==='Heuristic')
  let text=''
  if(!inUse.length)text='No rule is on. The search span contains all 96 solutions.'
  else{
   if(expectation>=0)text=((expectation===0)===kept?'As you predicted, the ':'Against your prediction, the ')+'$71 kit '+(kept?'survives. ':'is gone. ')
   else text='The $71 kit '+(kept?'survives. ':'is gone. ')
   text+='The search span contains '+plural(set.length,'solution')+'. '
   text+=best?'The cheapest feasible survivor costs $'+best.price+'. ':'No feasible kit is left, although 30 exist. '
   text+=risky
    ?(kept?'A heuristic is in use, so the rules alone do not prove this. It held here.':'This is the damage that a heuristic can do. Any claim that nothing better exists would be false.')
    :'Every rule in use is sound, so a best kit had to survive.'
  }
  say('dfRuleSay',text)
 }
 function resetRules(){
  inUse=[]
  expectation=-1
  bank('#dfRuleGuess',['It will survive','It will be removed'],i=>{
   expectation=i
   say('dfRuleSay','Prediction noted. Now switch on a rule.')
  },-1)
  $('#dfRules').innerHTML=rules.map((rule,i)=>'<button type="button" aria-pressed="false" data-rule="'+i+'">'+esc(rule[0])+'</button>').join('')
  $$('#dfRules button').forEach(button=>{
   button.onclick=()=>{
    const i=+button.dataset.rule
    inUse=inUse.includes(i)?inUse.filter(k=>k!==i):[...inUse,i]
    button.setAttribute('aria-pressed',inUse.includes(i))
    button.classList.toggle('on',inUse.includes(i))
    reportRules()
   }
  })
  reportRules()
 }
 $('#dfRuleReset').onclick=resetRules
 resetRules()

 // ---------- Discretization ----------
 const BEST=.37
 const SLOT=[.612,.618]
 const inSlot=x=>x>=SLOT[0]&&x<=SLOT[1]
 const kinds=[
  ['Smooth, all feasible',()=>true,x=>Math.max(...x.map(v=>Math.abs(v-BEST)))],
  ['A hidden bargain',()=>true,x=>x.every(inSlot)?-1:Math.max(...x.map(v=>Math.abs(v-BEST)))],
  ['A thin feasible strip',x=>inSlot(x[0]),x=>Math.max(...x.map(v=>Math.abs(v-BEST)))]
 ]
 const centres=m=>Array.from({length:m},(_,k)=>(k+.5)/m)
 let tess={kind:0,n:2,m:8}
 // The objective looks at one coordinate at a time, so one dimension decides the best value.
 function bestByFormula(){
  const line=centres(tess.m)
  const near=Math.min(...line.map(x=>Math.abs(x-BEST)))
  const hits=line.filter(inSlot)
  if(tess.kind===1&&hits.length)return -1
  if(tess.kind===2){
   if(!hits.length)return null
   const first=Math.min(...hits.map(x=>Math.abs(x-BEST)))
   return tess.n===1?first:Math.max(first,near)
  }
  return near
 }
 const trueBest=()=>tess.kind===0?0:tess.kind===1?-1:SLOT[0]-BEST
 function duration(seconds){
  if(seconds<1)return 'less than a second'
  if(seconds<120)return 'about '+plural(Math.round(seconds),'second')
  if(seconds<7200)return 'about '+plural(Math.round(seconds/60),'minute')
  if(seconds<172800)return 'about '+plural(Math.round(seconds/3600),'hour')
  if(seconds<63115200)return 'about '+plural(Math.round(seconds/86400),'day')
  return 'about '+plural(Math.round(seconds/31557600),'year')
 }
 function drawTess(){
  const {kind,n,m}=tess
  const count=m**n
  const found=bestByFormula()
  const truth=trueBest()
  const X=x=>40+x*540
  const Y=v=>230-v*320
  const curve='M'+X(0)+' '+Y(BEST)+'L'+X(BEST)+' '+Y(0)+'L'+X(1)+' '+Y(1-BEST)
  let art='<path d="M40 230H580" stroke="var(--line)" stroke-width="3"/>'
  if(kind>0)art+='<rect x="'+(X(SLOT[0])-2)+'" y="28" width="'+(540*(SLOT[1]-SLOT[0])+4)+'" height="202" fill="var(--tint)" stroke="var(--red)" stroke-width="2"/>'
  art+='<path d="'+curve+'" fill="none" stroke="var(--ink)" stroke-width="3"/>'
  centres(m).forEach(x=>{art+='<circle cx="'+X(x)+'" cy="'+Y(Math.abs(x-BEST))+'" r="6" fill="var(--red)"/>'})
  art+='<text x="40" y="268" font-size="24" fill="var(--ink)">0</text><text x="580" y="268" font-size="24" text-anchor="end" fill="var(--ink)">1</text>'
  art+='<text x="310" y="290" font-size="24" text-anchor="middle" fill="var(--muted)">first dimension, '+m+' centers</text>'
  $('#dfTessPlot').innerHTML=art
  let text=m+' cells per side in '+plural(n,'dimension')+' make '+commas(count)+' evaluations, '+duration(count/1e6)+'. '
  if(found===null)text+='No center is feasible. The grid finds nothing, although a strip 0.006 wide is feasible. The bound does not apply, because no center near the optimum is feasible.'
  else{
   const error=found-truth
   text+='Best value found: '+round(found,4)+'. True least value: '+round(truth,4)+'. Error: '+round(error,4)+'. '
   if(kind===0)text+='The bound promises at most 1/(2m) = '+round(1/(2*m),4)+', and it holds.'
   else if(kind===1)text+=error>1e-9?'The value drops to −1 in a tiny box that no center hits. No Lipschitz constant covers that jump, so there is no bound.':'A center happens to lie in the tiny box. Change the number of cells by one and it is lost again.'
   else text+='A center lies in the strip, by luck of this resolution.'
  }
  say('dfTessSay',text)
  say('dfTessCheck','The count and the best value come from formulas. Press the button to compare them with a complete evaluation.')
 }
 function evaluateAll(){
  const {kind,n,m}=tess
  const count=m**n
  if(count>200000)return say('dfTessCheck',commas(count)+' cells are too many for this page. Lower a slider until at most 200,000 remain. That limit is the curse of dimensionality at work.')
  const line=centres(m)
  const [,feasible,value]=kinds[kind]
  let best=null
  for(let code=0;code<count;code++){
   let rest=code
   const x=[]
   for(let i=0;i<n;i++){
    x.push(line[rest%m])
    rest=Math.floor(rest/m)
   }
   if(!feasible(x))continue
   const v=value(x)
   if(best===null||v<best)best=v
  }
  const formula=bestByFormula()
  const agrees=best===formula||best!==null&&formula!==null&&Math.abs(best-formula)<1e-12
  say('dfTessCheck','Evaluated all '+commas(count)+' centers. Best value: '+(best===null?'none feasible':round(best,4))+'. '+(agrees?'This agrees with the formula.':'This disagrees with the formula. Please report it.'))
 }
 function resetTess(){
  tess={kind:0,n:2,m:8}
  sliders('#dfTessSliders',[['Dimensions',1,8,1,2],['Cells per side',1,40,1,8]],(n,m)=>{
   tess.n=n
   tess.m=m
   drawTess()
  })
  bank('#dfTessKind',kinds.map(k=>k[0]),i=>{tess.kind=i;drawTess()})
  const factors=[2,4,8,16]
  bank('#dfTessGuess',factors.map(f=>f+' times'),i=>{
   say('dfTessSay',(factors[i]===16?'Right. ':'Not quite. ')+'Every dimension doubles its number of cells, and the counts multiply: 2 · 2 · 2 · 2 = 16. Try 4 dimensions with 5 cells and then with 10: 625 and 10,000.')
  },-1)
  drawTess()
 }
 $('#dfTessRun').onclick=evaluateAll
 $('#dfTessReset').onclick=resetTess
 resetTess()

 // ---------- The game ----------
 const MAP=['S.#.#..','...#G~#','..~~D..','~...###','K.~##..']
 const MOVES=[['up',-1,0],['down',1,0],['left',0,-1],['right',0,1],['wait',0,0]]
 const cellAt=(r,c)=>MAP[r]&&MAP[r][c]||'#'
 const START={r:0,c:0,key:false,clock:0}
 const nameOf=s=>[s.r,s.c,s.key,s.clock].join()
 const won=s=>cellAt(s.r,s.c)==='G'
 function step(s,a){
  let r=s.r+MOVES[a][1]
  let c=s.c+MOVES[a][2]
  const clock=(s.clock+1)%3
  if(cellAt(r,c)==='#'||cellAt(r,c)==='D'&&!s.key){
   r=s.r
   c=s.c
  }
  if(cellAt(r,c)==='~'&&clock===0)return null
  return {r,c,key:s.key||cellAt(r,c)==='K',clock}
 }
 // Walking distances with harmless spikes and an open door.
 function walk(mark){
  const r=MAP.findIndex(row=>row.includes(mark))
  const far={}
  far[r+','+MAP[r].indexOf(mark)]=0
  const queue=Object.keys(far)
  for(const here of queue){
   const [y,x]=here.split(',').map(Number)
   MOVES.slice(0,4).forEach(([,dy,dx])=>{
    const there=(y+dy)+','+(x+dx)
    if(cellAt(y+dy,x+dx)!=='#'&&!(there in far)){
     far[there]=far[here]+1
     queue.push(there)
    }
   })
  }
  return far
 }
 const toExit=walk('G')
 const toKey=walk('K')
 const keyToExit=toExit['4,0']
 const least=s=>s.key?toExit[s.r+','+s.c]:toKey[s.r+','+s.c]+keyToExit
 const straight=s=>Math.abs(s.r-1)+Math.abs(s.c-4)

 function layers(name,width){
  const seen=new Set([name(START)])
  let layer=[{s:START,path:[]}]
  let expanded=0
  let dropped=false
  for(let depth=1;layer.length&&depth<60;depth++){
   const next=[]
   for(const item of layer){
    expanded++
    MOVES.forEach((_,a)=>{
     const t=step(item.s,a)
     if(!t||seen.has(name(t)))return
     seen.add(name(t))
     next.push({s:t,path:[...item.path,a]})
    })
   }
   const win=next.find(item=>won(item.s))
   if(win)return {path:win.path,expanded,dropped}
   if(next.length>width){
    next.sort((p,q)=>straight(p.s)-straight(q.s))
    next.length=width
    dropped=true
   }
   layer=next
  }
  return {path:null,expanded,dropped}
 }
 function guided(){
  const best={[nameOf(START)]:0}
  const open=[{s:START,path:[],f:least(START)}]
  let expanded=0
  while(open.length){
   // Lowest bound first. Among equals, the longer route, then the newer one.
   let pick=0
   open.forEach((item,i)=>{
    const now=open[pick]
    if(item.f<now.f||item.f===now.f&&item.path.length>=now.path.length)pick=i
   })
   const [item]=open.splice(pick,1)
   if(item.path.length>best[nameOf(item.s)])continue
   if(won(item.s))return {path:item.path,expanded}
   expanded++
   MOVES.forEach((_,a)=>{
    const t=step(item.s,a)
    const cost=item.path.length+1
    if(!t||cost>=(best[nameOf(t)]??Infinity))return
    best[nameOf(t)]=cost
    open.push({s:t,path:[...item.path,a],f:cost+least(t)})
   })
  }
 }
 const SURE='Shortest, proved by exhausted layers'
 const methods=[
  ['Exhaustive',()=>layers(nameOf,Infinity),SURE],
  ['Guided by a lower bound',guided,'Shortest, proved by the bound'],
  ['Exhaustive, clock forgotten',()=>layers(s=>[s.r,s.c,s.key].join(),Infinity),'None, because the merge is unsound'],
  ...[1,2,4,8,12].map(width=>['Beam of '+width,()=>layers(nameOf,width),'None'])
 ]
 let method=0
 let guess=-1
 let history=[]
 function drawGame(path){
  const size=82
  const words={S:'S',K:'K',D:'D',G:'G'}
  let art=''
  MAP.forEach((row,r)=>[...row].forEach((mark,c)=>{
   const x=24+c*size
   const y=18+r*size
   art+='<rect x="'+x+'" y="'+y+'" width="76" height="76" rx="6" fill="'+(mark==='#'?'var(--muted)':'var(--paper)')+'" stroke="var(--line)" stroke-width="2"/>'
   if(mark==='~')art+='<path d="M'+(x+14)+' '+(y+62)+'q8 -14 16 0t16 0t16 0" fill="none" stroke="var(--ink)" stroke-width="4"/>'
   if(words[mark])art+='<text x="'+(x+8)+'" y="'+(y+28)+'" font-size="26" fill="var(--ink)">'+mark+'</text>'
  }))
  if(path){
   let s=START
   let line='M'+(24+38)+' '+(18+38)
   path.forEach(a=>{
    s=step(s,a)
    line+='L'+(24+s.c*size+38)+' '+(18+s.r*size+38)
   })
   art+='<path d="'+line+'" fill="none" stroke="var(--red)" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><circle cx="'+(24+s.c*size+38)+'" cy="'+(18+s.r*size+38)+'" r="10" fill="var(--red)"/>'
  }
  $('#dfOptimalPlot').innerHTML=art
 }
 function replay(path){
  return path.reduce((s,a)=>s&&step(s,a),START)
 }
 function runSearch(){
  const [name,search,guarantee]=methods[method]
  const {path,expanded,dropped}=search()
  const exact=method<2||method>2&&!dropped
  const promise=exact&&method>2?'Shortest, since nothing was dropped':guarantee
  const shortest=Boolean(path)&&path.length===12
  history=history.filter(row=>row[0]!==name)
  history.push([name,path?path.length:'no route',expanded,promise])
  $('#dfOptimalTable').innerHTML=history.map(row=>'<tr>'+row.map(v=>'<td>'+esc(String(v))+'</td>').join('')+'</tr>').join('')
  drawGame(path)
  const outcome=exact?0:shortest?1:2
  let text=guess<0?'':guess===outcome?'Your prediction was right. ':'Your prediction did not hold. '
  if(path){
   const end=replay(path)
   text+=path.length+' steps: '+path.map(a=>MOVES[a][0]).join(', ')+'. Replayed from the start, the route '+(end&&won(end)?'reaches the exit. ':'fails. ')
  }else text+='The search ran out of candidates and found no route. Routes exist, so this failure is no proof. '
  text+=exact?'No shorter route exists.':shortest?'The route is in fact a shortest one, but this method cannot know that.':path?'A shorter route exists, and this method gives no warning.':''
  say('dfOptimalSay',text.trim())
 }
 function checkCertificate(){
  const states=new Map([[nameOf(START),START]])
  const list=[START]
  for(const s of list)MOVES.forEach((_,a)=>{
   const t=step(s,a)
   if(t&&!states.has(nameOf(t))){
    states.set(nameOf(t),t)
    list.push(t)
   }
  })
  // Producer: repeated relaxation. The checker below does not rely on how h was found.
  const h={}
  list.forEach(s=>{h[nameOf(s)]=won(s)?0:Infinity})
  for(let change=true;change;){
   change=false
   list.forEach(s=>{
    if(won(s))return
    MOVES.forEach((_,a)=>{
     const t=step(s,a)
     if(t&&h[nameOf(t)]+1<h[nameOf(s)]){
      h[nameOf(s)]=h[nameOf(t)]+1
      change=true
     }
    })
   })
  }
  let pairs=0
  let broken=0
  list.forEach(s=>{
   if(won(s)!==(h[nameOf(s)]===0))broken++
   MOVES.forEach((_,a)=>{
    const t=step(s,a)
    pairs++
    if(t&&h[nameOf(s)]>h[nameOf(t)]+1)broken++
   })
  })
  say('dfOptimalSay','Certificate: '+list.length+' states and '+pairs+' pairs of a state and an input checked, '+broken+' violations. The start has h = '+h[nameOf(START)]+', h is 0 only at the exit, and no step lowers it by more than 1. So every winning route has at least '+h[nameOf(START)]+' steps.')
 }
 function resetSearch(){
  method=0
  guess=-1
  history=[]
  bank('#dfOptimalGuess',['Shortest and proved','Shortest, not proved','Not the shortest, or no route'],i=>{guess=i},-1)
  bank('#dfOptimalMethod',methods.map(m=>m[0]),i=>{method=i})
  $('#dfOptimalTable').innerHTML='<tr><td>None yet</td><td></td><td></td><td></td></tr>'
  say('dfOptimalSay','Choose a method and press Run.')
  drawGame(null)
 }
 $('#dfOptimalRun').onclick=runSearch
 $('#dfOptimalCheck').onclick=checkCertificate
 $('#dfOptimalReset').onclick=resetSearch
 resetSearch()
})()
