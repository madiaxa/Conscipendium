'use strict';
;(()=>{
// Shared pieces
const text=(x,y,s,c='ink',a='middle',z=16)=>'<text x="'+x+'" y="'+y+'" font-size="'+z+'" text-anchor="'+a+'" fill="var(--'+c+')">'+esc(String(s))+'</text>'
const money=n=>'€'+n
const power=n=>{const e=Math.floor(Math.log10(n));return n<1e6?commas(n):round(n/10**e,1)+' × 10'+String(e).split('').map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('')}
const names=['Lanterns','Kites','Drums','Masks','Bread','Knots','Maps','Tiles']
const place=(i,n=8,cx=310,cy=200,rx=215,ry=135)=>[cx+rx*Math.sin(2*Math.PI*i/n),cy-ry*Math.cos(2*Math.PI*i/n)]
// Pressing a marked part of a drawing works with the mouse and with the keyboard.
function press(id,act){
 const box=$(id),go=e=>{const g=e.target.closest?.('[data-n]');if(!g)return;const n=+g.dataset.n;act(n);$(id+' [data-n="'+n+'"]')?.focus?.()}
 box.onclick=go
 box.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go(e)}}
}
const mark=(kind,x,y,r,fill,stroke='ink')=>{
 const look=' fill="var(--'+fill+')" stroke="var(--'+stroke+')" stroke-width="2.5"'
 return kind===1?'<rect x="'+(x-r*.9)+'" y="'+(y-r*.9)+'" width="'+1.8*r+'" height="'+1.8*r+'"'+look+'/>':kind===2?'<path d="M'+x+' '+(y-1.25*r)+'l'+1.25*r+' '+1.25*r+'l'+-1.25*r+' '+1.25*r+'l'+-1.25*r+' '+-1.25*r+'Z"'+look+'/>':'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"'+look+'/>'
}
const slotNames=['morning','afternoon','evening'],slotFill=['red','neg','tint']

// The voucher
const prices=[18,32,35,36,41,46,49,53,58,59]
let basket=new Set()
function everySet(list,target){
 const found=[]
 for(let m=0;m<2**list.length;m++){let sum=0;for(let i=0;i<list.length;i++)if(m>>i&1)sum+=list[i];if(sum===target)found.push(list.filter((_,i)=>m>>i&1))}
 return found
}
function showBasket(note=''){
 const list=prices.filter((_,i)=>basket.has(i)),sum=list.reduce((a,b)=>a+b,0)
 $('#pnSumItems').innerHTML=prices.map((p,i)=>'<button type="button" aria-pressed="'+basket.has(i)+'">'+money(p)+'</button>').join('')
 $$('#pnSumItems button').forEach((b,i)=>b.onclick=()=>{if(basket.has(i))basket.delete(i);else basket.add(i);showBasket();$$('#pnSumItems button')[i].focus?.()})
 $('#pnSumRead').textContent=note||(list.length?list.join(' + ')+' = '+sum+'. '+(sum===150?'That is exactly 150. One addition was enough to check it.':sum<150?money(150-sum)+' would be lost.':'That is '+money(sum-150)+' too much.'):'No item chosen. The sum is 0.')
}
$('#pnSumClear').onclick=()=>{basket=new Set();showBasket()}
$('#pnSumAll').onclick=()=>{const f=everySet(prices,150);basket=new Set(f[0].map(p=>prices.indexOf(p)));showBasket('Tried '+commas(2**prices.length)+' sets. '+(f.length===1?'Exactly one':f.length)+' has the sum 150: '+f[0].join(' + ')+'.')}
showBasket()

// Growth
function duration(s){
 if(s<1e-6)return 'less than a millionth of a second'
 if(s<1e-3)return round(s*1e6,s*1e6<10?1:0)+' millionths of a second'
 if(s<1)return round(s*1e3,s*1e3<10?1:0)+' thousandths of a second'
 if(s<120)return round(s,s<10?1:0)+' seconds'
 if(s<7200)return round(s/60,0)+' minutes'
 if(s<172800)return round(s/3600,0)+' hours'
 const years=s/31557600
 return years<2?round(s/86400,0)+' days':power(years)+' years'
}
const factorial=n=>n<2?1:n*factorial(n-1)
const growths=[['n',n=>n],['n²',n=>n*n],['n³',n=>n**3],['2ⁿ',n=>2**n],['n!',factorial]]
sliders('#pnGrow',[['Size n',5,100,5,20]],n=>{$('#pnGrowRows').innerHTML=growths.map(([s,f])=>'<tr><th scope="row">'+s+'</th><td>'+power(f(n))+'</td><td>'+duration(f(n)/1e9)+'</td><td>'+duration(f(n)/1e12)+'</td></tr>').join('')})

// Two slots
const calm=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,0],[2,7],[3,6]]
let twoEdges=calm,twoSlot,twoQueue,twoClash
function resetTwo(){twoSlot=Array(8).fill(null);twoQueue=[];twoClash=null;paintTwo('Nothing is planned yet. The first step puts Lanterns in the morning.')}
function stepTwo(){
 if(twoClash)return
 if(!twoQueue.length){
  const free=twoSlot.indexOf(null)
  if(free<0)return paintTwo('Finished. Every workshop has a slot and no conflict is broken. Two slots are enough.')
  twoSlot[free]=0;twoQueue.push(free)
  return paintTwo(names[free]+' goes in the morning. This is a free choice, because the slots can be exchanged.')
 }
 const v=twoQueue.shift(),next=twoEdges.filter(e=>e.includes(v)).map(([a,b])=>a===v?b:a),fresh=next.filter(u=>twoSlot[u]===null)
 fresh.forEach(u=>{twoSlot[u]=1-twoSlot[v];twoQueue.push(u)})
 const bad=next.find(u=>twoSlot[u]===twoSlot[v])
 if(bad!==undefined){twoClash=[v,bad];return paintTwo(names[v]+' and '+names[bad]+' conflict, and both were forced into the '+slotNames[twoSlot[v]]+'. No plan with two slots exists.')}
 paintTwo('The neighbors of '+names[v]+' must go in the '+slotNames[1-twoSlot[v]]+'. '+(fresh.length?'New: '+fresh.map(u=>names[u]).join(', ')+'.':'All of them are there already.'))
}
function graphPicture(edges,slot,clash,act){
 return edges.map(([a,b])=>{const [x,y]=place(a),[u,v]=place(b),bad=clash(a,b);return svgSeg(x,y,u,v,bad?'red':'muted',bad?6:2,bad?'9 5':'')}).join('')+names.map((s,i)=>{
  const [x,y]=place(i),up=y<130,none=slot[i]===null
  return '<g'+(act?' data-n="'+i+'" role="button" tabindex="0" class="pnNode" aria-label="'+s+', '+(none?'no slot':slotNames[slot[i]])+'"':'')+'>'+(act?'<circle cx="'+x+'" cy="'+y+'" r="30" fill="transparent"/>':'')+mark(none?0:slot[i],x,y,16,none?'paper':slotFill[slot[i]])+(Math.abs(y-200)<1?text(x+(x>310?26:-26),y+6,s,'ink',x>310?'start':'end'):text(x,up?y-28:y+42,s))+'</g>'
 }).join('')
}
function paintTwo(note){
 $('#pnTwoPlot').innerHTML=graphPicture(twoEdges,twoSlot,(a,b)=>twoClash&&twoClash.includes(a)&&twoClash.includes(b))
 $('#pnTwoRead').textContent=note
}
$('#pnTwoStep').onclick=stepTwo;$('#pnTwoReset').onclick=resetTwo
bank('#pnTwoPick',['First plan','Second plan, one more conflict'],i=>{twoEdges=i?[...calm,[4,6]]:calm;resetTwo()})

// Three slots
const busy=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,0],[0,2],[2,5],[4,6],[1,7],[3,6]]
let plan=Array(8).fill(null)
const conflicts=p=>busy.filter(([a,b])=>p[a]!==null&&p[a]===p[b])
function goodPlans(){const all=[];for(let m=0;m<3**8;m++){const p=Array.from({length:8},(_,i)=>Math.floor(m/3**i)%3);if(!conflicts(p).length)all.push(p)}return all}
function paintPlan(){
 const bad=conflicts(plan),open=plan.filter(s=>s===null).length
 $('#pnColorPlot').innerHTML=graphPicture(busy,plan,(a,b)=>bad.some(e=>e[0]===a&&e[1]===b),true)
 $('#pnColorRead').textContent='Inspector: '+(bad.length?'rejected. '+bad.map(([a,b])=>names[a]+' and '+names[b]+' share the '+slotNames[plan[a]]).join('. ')+'.':open?'no conflict so far. '+open+(open===1?' workshop has':' workshops have')+' no slot yet.':'accepted. All '+busy.length+' conflicts were looked at, and none is broken.')
}
press('#pnColorPlot',i=>{plan[i]=plan[i]===null?0:plan[i]===2?null:plan[i]+1;paintPlan()})
$('#pnColorReset').onclick=()=>{plan=Array(8).fill(null);paintPlan()}
$('#pnColorShow').onclick=()=>{plan=goodPlans()[0];paintPlan()}
paintPlan()

const yesNo=['Yes','No']
askSeries('pnCert',[
 ['The question is whether a town map has a round trip of at most 80 km through all stops. Someone hands you a list of the stops in order. Is that a good certificate?',0,'You check that every stop appears once and add up the legs. Both are quick.'],
 ['The question is the same. Someone hands you a signed statement that ten experts have found such a trip. Is that a good certificate?',1,'A verifier must reject every certificate when the answer is no. A signature could be given for a wrong claim as well.'],
 ['The question is whether a graph has no coloring with three colors. Someone hands you a list of all colorings, each with one broken edge. Is that a certificate as NP requires it?',1,'It convinces, but it is exponentially long. NP requires a certificate of polynomial length.'],
 ['The question is whether a number with 200 digits is composite. Someone hands you one of its divisors. Is that a good certificate?',0,'One division settles it. The size of the instance is about 200, and dividing numbers of that length is quick.'],
 ['The question is whether two workshops on a list have the same name. Someone hands you nothing at all. Can the verifier still do its job?',0,'The verifier can compare all pairs itself in polynomial time. A problem in P needs no certificate.']
],yesNo,'Decide before you read the explanation.')

// Turing machine for palindromes. Each rule gives the symbol to write, the move and the next state.
const rules={start:{A:['',1,'carry A'],B:['',1,'carry B'],'':['',0,'accept']},'carry A':{A:['A',1,'carry A'],B:['B',1,'carry A'],'':['',-1,'compare A']},'carry B':{A:['A',1,'carry B'],B:['B',1,'carry B'],'':['',-1,'compare B']},'compare A':{A:['',-1,'return'],B:['B',0,'reject'],'':['',0,'accept']},'compare B':{B:['',-1,'return'],A:['A',0,'reject'],'':['',0,'accept']},return:{A:['A',-1,'return'],B:['B',-1,'return'],'':['',1,'start']}}
const newTape=word=>({word,cells:['',...word,''],at:1,state:'start',steps:0})
function tapeStep(m){
 const rule=rules[m.state]?.[m.cells[m.at]]
 if(!rule)return false
 m.cells[m.at]=rule[0];m.at+=rule[1];m.state=rule[2];m.steps++
 return true
}
const finish=m=>{while(tapeStep(m));return m}
const tapeWords=['ABBA','ABBAABBA','ABBAABBAABBAABBA','ABAB']
let tape
function paintTape(){
 const n=tape.cells.length,w=Math.min(48,600/n),x0=310-n*w/2
 $('#pnTapePlot').innerHTML=tape.cells.map((c,i)=>'<rect x="'+(x0+i*w)+'" y="62" width="'+w+'" height="46" fill="var(--'+(i===tape.at?'tint':'paper')+')" stroke="var(--'+(i===tape.at?'red':'muted')+')" stroke-width="'+(i===tape.at?3:1.2)+'"/>'+text(x0+(i+.5)*w,92,c,'ink','middle',19)).join('')+'<path d="M'+(x0+(tape.at+.5)*w)+' 58l-9 -15h18Z" fill="var(--red)"/>'+text(Math.min(520,Math.max(100,x0+(tape.at+.5)*w)),34,tape.state,'red')
 const over=tape.state==='accept'||tape.state==='reject'
 $('#pnTapeRead').textContent='Word of '+tape.word.length+' letters. Steps: '+tape.steps+'. State: '+tape.state+'. '+(over?tape.state==='accept'?'The word reads the same in both directions.':'Two letters did not match, so the word is not a palindrome.':'')
}
bank('#pnTapePick',tapeWords.map(w=>w.length>8?'16 letters':w),i=>{tape=newTape(tapeWords[i]);paintTape()})
$('#pnTapeStep').onclick=()=>{tapeStep(tape);paintTape()}
$('#pnTapeMore').onclick=()=>{for(let i=0;i<10;i++)tapeStep(tape);paintTape()}
$('#pnTapeEnd').onclick=()=>{finish(tape);paintTape()}

// One group in two graphs
const people=['Ilse','Jomo','Kaja','Levi','Mira','Noor','Otis','Pia'],know=[[0,2],[0,3],[0,6],[2,3],[2,6],[3,6],[0,1],[1,4],[4,5],[5,7],[6,7],[1,2],[4,7],[3,5]]
const joined=(a,b)=>know.some(e=>e.includes(a)&&e.includes(b))
let party=new Set()
function paintParty(){
 const g=[...party].sort((a,b)=>a-b),pairs=g.flatMap((a,i)=>g.slice(i+1).map(b=>[a,b])),yes=pairs.filter(([a,b])=>joined(a,b)).length
 const draw=(want,act)=>{
  let s=''
  for(let a=0;a<8;a++)for(let b=a+1;b<8;b++)if(joined(a,b)===want){const [x,y]=place(a,8,150,150,108,108),[u,v]=place(b,8,150,150,108,108),on=party.has(a)&&party.has(b);s+=svgSeg(x,y,u,v,on?'red':'muted',on?5:1.6)}
  return s+people.map((p,i)=>{const [x,y]=place(i,8,150,150,108,108),on=party.has(i);return '<g'+(act?' data-n="'+i+'" role="button" tabindex="0" class="pnNode" aria-pressed="'+on+'" aria-label="'+p+'"':'')+'><circle cx="'+x+'" cy="'+y+'" r="24" fill="var(--'+(on?'red':'paper')+')" stroke="var(--ink)" stroke-width="2"/>'+text(x,y+5,p,on?'paper':'ink','middle',15)+'</g>'}).join('')
 }
 $('#pnFlipA').innerHTML=draw(true,true);$('#pnFlipB').innerHTML=draw(false,false)
 $('#pnFlipRead').textContent=g.length<2?'Choose at least two people.':'Group of '+g.length+': '+g.map(i=>people[i]).join(', ')+'. Of its '+pairs.length+(pairs.length===1?' pair, ':' pairs, ')+yes+' know each other. '+(yes===pairs.length?'It is a clique in the first drawing and an independent set in the second.':yes===0?'It is an independent set in the first drawing and a clique in the second.':'It is neither a clique nor an independent set.')
}
press('#pnFlipA',i=>{if(party.has(i))party.delete(i);else party.add(i);paintParty()})
$('#pnFlipClear').onclick=()=>{party=new Set();paintParty()}
paintParty()

// Satisfiability. A literal is the number of its variable, negative if the variable is negated.
const letters='ABCD'
const lists=[
 ['An easy list',[[1,2],[-4,2],[3,4],[-1,-3]]],
 ['A stubborn list',[[1,2,3],[-1,2],[-2,3],[-3,4],[-2,-4,1],[-1,-3,4],[-1,-2]]],
 ['A tricky list',[[1,2],[-1,2],[-2,3],[-3,4],[-4,-2]]]]
const wish=['the stage is on the pier','the band plays','there are candles','there is dancing']
const holds=(l,v)=>l>0?v[l-1]:!v[-l-1],clauseTrue=(c,v)=>c.some(l=>holds(l,v))
const literal=l=>(l<0?'¬':'')+letters[Math.abs(l)-1]
const settings=n=>Array.from({length:2**n},(_,m)=>Array.from({length:n},(_,i)=>!!(m>>i&1)))
let satAt=0,values=[false,false,false,false]
function paintSat(note=''){
 const list=lists[satAt][1]
 $('#pnSatSwitches').innerHTML=values.map((v,i)=>'<button type="button" class="secondary" aria-pressed="'+v+'">'+letters[i]+' is '+(v?'true':'false')+'</button>').join('')
 $$('#pnSatSwitches button').forEach((b,i)=>b.onclick=()=>{values[i]=!values[i];paintSat();$$('#pnSatSwitches button')[i].focus?.()})
 $('#pnSatRows').innerHTML=list.map(c=>'<tr><th scope="row">'+c.map(literal).join(' ∨ ')+'</th><td>'+c.map(l=>(l<0?'not: ':'')+wish[Math.abs(l)-1]).join(', or ')+'</td><td>'+(clauseTrue(c,values)?'✓ true':'✗ false')+'</td></tr>').join('')
 const bad=list.filter(c=>!clauseTrue(c,values)).length
 $('#pnSatRead').textContent=note||(bad?bad+' of '+list.length+' clauses '+(bad===1?'is':'are')+' false.':'All '+list.length+' clauses are true. This setting satisfies the formula.')
}
const solutions=list=>settings(4).filter(v=>list.every(c=>clauseTrue(c,v)))
$('#pnSatAll').onclick=()=>{const s=solutions(lists[satAt][1]);if(s.length)values=s[0].slice();paintSat('Tried 16 settings. '+(s.length?s.length+(s.length===1?' satisfies':' satisfy')+' the formula. One of them is shown.':'None satisfies the formula. Here is a reason: the first two clauses force B, then C and D must be true, and the last clause forbids D together with B.'))}
bank('#pnSatPick',lists.map(l=>l[0]),i=>{satAt=i;values=[false,false,false,false];paintSat()})

// Size of the table in the Cook–Levin proof, with twelve kinds of cell content
const tableSize=(n,k)=>{const T=n**k;return {T,cells:2*T*T,vars:24*T*T}}
sliders('#pnTabSet',[['Size of the instance n',5,100,5,10],['Exponent k of the verifier',1,3,1,2]],(n,k)=>{
 const a=tableSize(n,k),b=tableSize(2*n,k)
 $('#pnTabRead').textContent='The verifier runs for at most '+commas(a.T)+' steps. The table has about '+power(a.cells)+' cells. With twelve possible contents for each cell there are about '+power(a.vars)+' variables. Doubling n multiplies this by '+commas(b.vars/a.vars)+'.'
})

// Triangles for clauses
const gadget=[[1,2,3],[-1,-2,3],[1,-2,-3]],corner=(j,i)=>[[110+200*j,j===1?250:105],[45+200*j,j===1?130:235],[175+200*j,j===1?130:235]][i]
let three=[true,true,false]
function paintGadget(){
 let s=''
 const spots=gadget.flatMap((c,j)=>c.map((l,i)=>({l,j,p:corner(j,i)})))
 spots.forEach((a,i)=>spots.slice(i+1).forEach(b=>{if(a.j===b.j)s+=svgSeg(...a.p,...b.p,'ink',2.5);else if(a.l===-b.l)s+=b.j-a.j>1&&a.p[1]===b.p[1]?'<path d="M'+a.p.join(' ')+'Q'+(a.p[0]+b.p[0])/2+' 350 '+b.p.join(' ')+'" fill="none" stroke="var(--muted)" stroke-width="1.6" stroke-dasharray="6 5"/>':svgSeg(...a.p,...b.p,'muted',1.6,'6 5')}))
 const picks=gadget.map(c=>c.findIndex(l=>holds(l,three)))
 spots.forEach((a,i)=>{const on=holds(a.l,three),[x,y]=a.p;s+=(picks[a.j]===i%3?'<circle cx="'+x+'" cy="'+y+'" r="30" fill="var(--paper)" stroke="var(--red)" stroke-width="4"/>':'')+'<circle cx="'+x+'" cy="'+y+'" r="22" fill="var(--'+(on?'ink':'paper')+')" stroke="var(--ink)" stroke-width="2"/>'+text(x,y+6,literal(a.l),on?'paper':'ink','middle',18)})
 gadget.forEach((_,j)=>s+=text(110+200*j,350,'Clause '+(j+1),'muted'))
 $('#pnGadPlot').innerHTML=s
 $('#pnGadSwitches').innerHTML=three.map((v,i)=>'<button type="button" class="secondary" aria-pressed="'+v+'">'+letters[i]+' is '+(v?'true':'false')+'</button>').join('')
 $$('#pnGadSwitches button').forEach((b,i)=>b.onclick=()=>{three[i]=!three[i];paintGadget();$$('#pnGadSwitches button')[i].focus?.()})
 const chosen=picks.map((p,j)=>p<0?null:literal(gadget[j][p])),lost=picks.indexOf(-1)
 $('#pnGadRead').textContent=lost<0?'Every clause has a true literal. The corners '+chosen.join(', ')+' form an independent set with three vertices.':'Clause '+(lost+1)+' has no true literal, so this setting gives only '+picks.filter(p=>p>=0).length+' corners.'
}
paintGadget()

askSeries('pnPair',[
 ['Two buses must carry a school class. Some children may not share a bus. Can they be divided?',0,'This is two-coloring. Follow the forced choices.'],
 ['Four rooms are free for the exams. Some exams may not share a room. Is that enough?',1,'Coloring with three or more colors is NP-complete in general.'],
 ['A snow plow has to drive along every street exactly once and return to the depot. Can it?',0,'This is the walk over every edge. Check that the streets are connected and count the streets at each crossing.'],
 ['A postal drone has to visit every village exactly once along given air lanes and return. Can it?',1,'This is the Hamiltonian cycle problem.'],
 ['You mix animal feed from ten ingredients in any amounts. Can it meet all limits for cost and nutrients?',0,'Amounts may be fractions, so this is linear programming.'],
 ['You buy whole machines, not parts of machines. Can a purchase meet all limits for cost, space and output?',1,'Whole numbers turn it into integer programming.'],
 ['A list has a thousand conditions. Each says “this lamp or that lamp must be on” or “off.” Can all hold?',0,'Two literals in each clause make it 2-SAT.']
],['In P','NP-complete'],'Name the problem behind the story first.')

// Map of the classes
const mapSpots=[
 ['Two-coloring',[310,250],[310,250],'It is in P under both answers. That is proved.'],
 ['Satisfiability',[168,145],[270,170],'It is NP-complete. If P ≠ NP it lies outside P. If P = NP it lies inside.'],
 ['Factoring',[310,155],[370,205],'It is in NP and in co-NP. Its place outside P is a belief, even if P ≠ NP. If P = NP it is in P.'],
 ['No solution to a formula',[450,145],[330,170],'Here a no has the short proof, so it is in co-NP and among its hardest problems. The upper drawing assumes that NP and co-NP differ.'],
 ['Chess on n by n squares',[310,53],[310,53],'It is outside P under both answers. That is proved. Nobody knows whether it is in NP, and most people expect that it is not.']]
let mapMode=0,mapAt=0
function paintMap(){
 const oval=(x,y,a,b,f,s,d='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+f+'" fill-opacity=".6" stroke="var(--'+s+')" stroke-width="2.5"'+(d?' stroke-dasharray="'+d+'"':'')+'/>'
 const spot=mapSpots[mapAt],[x,y]=spot[1+mapMode]
 let s='<rect x="12" y="12" width="596" height="376" rx="18" fill="var(--soft)" stroke="var(--muted)"/>'+text(30,370,'EXPTIME','muted','start',18)
 s+=mapMode?oval(310,210,190,125,'var(--tint)','red')+text(310,310,'P = NP = co-NP','red','middle',18):oval(225,205,180,135,'var(--tint)','red')+oval(395,205,180,135,'var(--paper)','neg','9 5')+oval(310,250,72,48,'var(--paper)','ink')+text(100,215,'NP','red','middle',20)+text(520,215,'co-NP','neg','middle',20)+text(310,288,'P','ink','middle',18)
 s+='<circle cx="'+x+'" cy="'+y+'" r="9" fill="var(--ink)" stroke="var(--paper)" stroke-width="3"/>'+text(x,y-16,spot[0],'ink','middle',16).replace('<text','<text stroke="var(--paper)" stroke-width="5" stroke-linejoin="round" paint-order="stroke"')
 $('#pnMapPlot').innerHTML=s
 $('#pnMapRead').textContent=(mapMode?'If P = NP. ':'If P ≠ NP. ')+spot[0]+': '+spot[3].replace('The upper drawing','The drawing for P ≠ NP')
}
bank('#pnMapMode',['If P ≠ NP','If P = NP'],i=>{mapMode=i;paintMap()})
bank('#pnMapPick',mapSpots.map(s=>s[0]),i=>{mapAt=i;paintMap()})

// Where a polynomial wins. Everything is compared by powers of ten.
const lastLead=(k,c,b)=>{let last=0;for(let n=1;n<=20000;n++)if(c+k*Math.log10(n)>=n*Math.log10(b))last=n;return last}
sliders('#pnCross',[['Exponent k of the polynomial',1,10,1,3],['Zeros in its multiplier',0,12,1,3],['Base of the exponential',1.05,2,.05,1.3]],(k,c,b)=>{
 const last=lastLead(k,c,b),x1=Math.max(20,Math.ceil(last*1.5/10)*10),f=n=>c+k*Math.log10(n),g=n=>n*Math.log10(b),ns=Array.from({length:101},(_,i)=>Math.max(1,x1*i/100)),top=Math.ceil(Math.max(f(x1),g(x1))*1.05)
 plotChart('#pnCrossPlot',[['Polynomial',ns.map(n=>[n,f(n)]),'red'],['Exponential',ns.map(n=>[n,g(n)]),'neg']],[0,x1,0,top],'Size n','Steps, as a power of ten')
 $('#pnCrossRead').textContent='Polynomial: 10 to the power '+c+', times n to the power '+k+'. Exponential: '+round(b,2)+' to the power n. '+(last?'The polynomial needs at least as many steps up to n = '+commas(last)+'. From n = '+commas(last+1)+' on it needs fewer, for good.':'The polynomial needs fewer steps for every n.')
})

// Reachable sums
let sums,loaded
function addItem(list,p,limit=150){return [...new Set([...list,...list.map(s=>s+p).filter(s=>s<=limit)])].sort((a,b)=>a-b)}
function paintSums(fresh=[]){
 let s=''
 for(let v=0;v<=150;v++){const x=66+36*(v%15),y=8+22*Math.floor(v/15),on=sums.includes(v),is=fresh.includes(v);s+='<rect x="'+x+'" y="'+y+'" width="33" height="19" rx="3" fill="var(--'+(is?'red':on?'neg':'soft')+')" stroke="var(--'+(v===150?'ink':'line')+')" stroke-width="'+(v===150?3:1)+'"/>'+(is?'<circle cx="'+(x+16.5)+'" cy="'+(y+9.5)+'" r="3.5" fill="var(--paper)"/>':'');if(v%15===0)s+=text(56,y+15,v,'muted','end',15)}
 $('#pnLoadPlot').innerHTML=s
 $('#pnLoadRead').textContent=(loaded?'After '+loaded+(loaded===1?' item':' items')+' (last '+money(prices[loaded-1])+'), '+sums.length+' sums can be reached. New ones have a dot. ':'Only the sum 0 can be reached. Each row starts at the number on its left. ')+(sums.includes(150)?'The sum 150, in the outlined cell, can be reached.':'The sum 150, in the outlined cell, cannot be reached yet.')
}
const resetSums=()=>{sums=[0];loaded=0;paintSums()}
$('#pnLoadStep').onclick=()=>{if(loaded>=prices.length)return;const before=sums;sums=addItem(sums,prices[loaded++]);paintSums(sums.filter(s=>!before.includes(s)))}
$('#pnLoadReset').onclick=resetSums
resetSums()

// Round trips
const chance=seed=>()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
function newStops(seed){
 const next=chance(seed),list=[]
 while(list.length<10){const p=[40+540*next(),40+300*next()];if(list.every(q=>Math.hypot(p[0]-q[0],p[1]-q[1])>62))list.push(p)}
 return list
}
const leg=(p,a,b)=>Math.hypot(p[a][0]-p[b][0],p[a][1]-p[b][1])/20
const tourLength=(p,t)=>t.reduce((s,v,i)=>s+leg(p,v,t[(i+1)%t.length]),0)
function nearest(p){const t=[0];while(t.length<p.length){let best=-1;for(let v=0;v<p.length;v++)if(!t.includes(v)&&(best<0||leg(p,t.at(-1),v)<leg(p,t.at(-1),best)))best=v;t.push(best)}return t}
function improve(p,t){
 for(let changed=true;changed;){
  changed=false
  for(let i=1;i<t.length-1;i++)for(let j=i+1;j<t.length;j++){const u=[...t.slice(0,i),...t.slice(i,j+1).reverse(),...t.slice(j+1)];if(tourLength(p,u)<tourLength(p,t)-1e-9){t=u;changed=true}}
 }
 return t
}
// The shortest tour, built from shortest partial tours for every set of stops.
function shortest(p){
 const n=p.length-1,size=1<<n,cost=Array.from({length:size},()=>Array(n).fill(Infinity)),from=Array.from({length:size},()=>Array(n).fill(-1))
 for(let v=0;v<n;v++)cost[1<<v][v]=leg(p,0,v+1)
 for(let m=1;m<size;m++)for(let v=0;v<n;v++)if(m>>v&1&&cost[m][v]<Infinity)for(let u=0;u<n;u++)if(!(m>>u&1)){const c=cost[m][v]+leg(p,v+1,u+1),k=m|1<<u;if(c<cost[k][u]){cost[k][u]=c;from[k][u]=v}}
 let m=size-1,v=0
 for(let u=1;u<n;u++)if(cost[m][u]+leg(p,u+1,0)<cost[m][v]+leg(p,v+1,0))v=u
 const t=[]
 while(v>=0){t.push(v+1);const u=from[m][v];m^=1<<v;v=u}
 return [0,...t]
}
let mapSeed=4,stops=newStops(mapSeed),tourWay=0
function paintTour(){
 const near=nearest(stops),tours=[near,improve(stops,near),shortest(stops)],t=tours[tourWay],len=tours.map(x=>tourLength(stops,x)),over=len[tourWay]/len[2]-1
 $('#pnTourPlot').innerHTML=t.map((v,i)=>svgSeg(...stops[v],...stops[t[(i+1)%t.length]],'red',i===t.length-1&&!tourWay?5:3,i===t.length-1&&!tourWay?'9 6':'')).join('')+stops.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(i?8:12)+'" fill="var(--'+(i?'ink':'neg')+')"/>'+(i?'':text(x,y<60?y+32:y-18,'Start'))).join('')
 $('#pnTourRead').textContent=['Nearest stop next','Improve by swaps','Best of all'][tourWay]+': '+round(len[tourWay],1)+' km. '+(tourWay===2?'No tour through these stops is shorter.':over<1e-9?'That equals the shortest tour.':'That is '+round(100*over,1)+'% longer than the shortest tour.')+(tourWay?'':' The dashed leg leads back to the start.')
}
$('#pnTourNew').onclick=()=>{stops=newStops(++mapSeed);paintTour()}
bank('#pnTourPick',['Nearest stop next','Improve by swaps','Best of all'],i=>{tourWay=i;paintTour()})

const worlds=[
 ['Algorithmica','P = NP, or something almost as good. Every search with a quick check is easy. There are no secrets except with keys as long as the message.'],
 ['Heuristica','Hard instances exist, but they are so rare that you would have to search for a long time to find one. Typical instances are easy, so codes are not safe.'],
 ['Pessiland','The worst of both. Typical instances can be hard, so many useful problems stay unsolved. But nobody can create a hard instance together with its answer, so there are no one-way functions and no codes.'],
 ['Minicrypt','One-way functions exist. Two people who already share a key can keep secrets, and digital signatures work. Agreeing on a key in public is impossible.'],
 ['Cryptomania','Public-key cryptography works. Two strangers can agree on a secret while everyone listens. This is how today’s internet operates, on the belief that we live here.']]
bank('#pnWorld',worlds.map(w=>w[0]),i=>{$('#pnWorldRead').textContent=worlds[i][0]+'. '+worlds[i][1]})

// Exponents of two for a formula with n variables, n being a power of ten
const refuted=d=>{const L=d*Math.log2(10);return Math.log2(L)/Math.sqrt(L)}
sliders('#pnEth',[['Zeros in n',2,60,1,3]],d=>{
 const L=d*Math.log2(10),big=x=>{const e=Math.floor(x);return d<=6?commas(10**x):round(10**(x-e),2)+' × 10<sup>'+e+'</sup>'},share=x=>x>=.01?round(100*x,0)+'%':'less than 1%'
 $('#pnEthRows').innerHTML='<tr><th scope="row">Polynomial n³</th><td>'+round(3*L,0)+'</td><td>'+share(3*L/10**d)+'</td></tr><tr><th scope="row">Published bound, 2026</th><td>'+big(d+Math.log10(refuted(d)))+'</td><td>'+share(refuted(d))+'</td></tr><tr><th scope="row">Trying everything</th><td>'+big(d)+'</td><td>100%</td></tr>'
})

askSeries('pnClaim',[
 ['“Program solves 10,000 Sudokus in a second. Is P versus NP history?”',1,'All ordinary Sudokus have the same size. The question is about grids of growing size and about the worst case.'],
 ['“Proof accepted: clique has no polynomial-time method.”',0,'Clique is in NP. If one problem in NP is outside P, the classes differ. This would settle the question, once it is really accepted.'],
 ['“Prime numbers recognized in polynomial time.”',1,'This happened in 2002. The problem of recognizing primes is in P. It is not known to be NP-complete, so nothing follows.'],
 ['“Method for subset sum runs in n × t steps for a target t.”',1,'This is the old pseudo-polynomial method. The value t grows exponentially with the number of its digits.'],
 ['“Every roster problem, of any size, solved in at most n⁴ steps, with proof.”',0,'If the roster problem in question is NP-complete and the proof is right, then P = NP.'],
 ['“3-SAT solved in subexponential time.”',1,'Subexponential is not polynomial. This is the claim of October 2026. It concerns the exponential time hypothesis.']
],['Would settle P versus NP','Would not settle it'],'Judge what would follow if the headline were true.')

practice('#pnPractice',[
 ['How many different sets, including the empty one, can be made from 12 items?','sets',4096,0,'Each item doubles the number of sets.','2¹² = 4,096.'],
 ['A method needs n² steps and takes 3 seconds for n = 1,000. How long does it take for n = 4,000?','seconds',48,0,'The size is multiplied by 4. What happens to the square?','4² = 16, and 16 × 3 = 48.'],
 ['A method needs 2ⁿ steps and takes 1 minute for n = 30. How long does it take for n = 36?','minutes',64,0,'Six doublings.','2⁶ = 64.'],
 ['Write three-coloring as a formula, as in the lesson. There are 5 workshops, 6 conflicts and 3 slots. How many clauses do you get?','clauses',38,0,'Four clauses for each workshop and three for each conflict.','5 × 4 + 6 × 3 = 38.'],
 ['A 3-SAT formula with 7 clauses is turned into a graph with triangles. How many vertices does the graph have?','vertices',21,0,'One triangle for each clause.','7 × 3 = 21. The independent set must have 7 vertices.'],
 ['The method for guards picked 9 paths that share no crossing and placed 18 guards. What is the smallest number that any solution must have?','guards',9,0,'Each picked path needs a guard of its own.','No two picked paths share a crossing, so at least 9 are needed. The result is at most twice as large as the best.']
])
})();
