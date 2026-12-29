'use strict';
;(function(){
 const table=(head,rows,note='')=>'<table><thead><tr>'+head.map(h=>'<th>'+esc(String(h))+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+(v===null?'<em>NULL</em>':esc(String(v)))+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+note
 const large=n=>n>=1e12?sciText(n):n>=1e9?round(n/1e9,1)+' billion':n>=1e6?round(n/1e6,1)+' million':commas(n)
 const sciText=n=>{const e=Math.floor(Math.log10(n));return round(n/10**e,1)+' × 10'+String(e).split('').map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('')}
 const wait=s=>s<1e-3?'under a millisecond':s<1?round(s*1000,0)+' ms':s<120?round(s,1)+' s':s<7200?round(s/60,0)+' minutes':s<172800?round(s/3600,1)+' hours':s<6.3e7?round(s/86400,0)+' days':large(s/3.156e7)+' years'

 // One sheet against linked tables
 const sheet=[['3 May','Ana Ruiz','ana@old.example','Tomato'],['3 May','Ana Ruiz','ana@old.example','Bean'],['9 May','Kofi Mensah','kofi@post.example','Kale'],['12 May','Ana Ruiz','ana@old.example','Pea']]
 let flat
 function drawFlat(text){
  $('#dbFlat').innerHTML=table(['Day','Member','Email','Seed'],flat)
  $('#dbFlatRead').textContent=text
 }
 const resetFlat=()=>{flat=sheet.map(r=>[...r]);drawFlat('Four loans on one sheet. Ana’s address is stored three times.')}
 $('#dbFlatOne').onclick=()=>{
  if(!flat.length){drawFlat('The sheet is empty. Start again first.');return}
  const row=flat.find(r=>r[1]==='Ana Ruiz'&&r[2]!=='ana@new.example')
  if(row)row[2]='ana@new.example'
  const kinds=new Set(flat.filter(r=>r[1]==='Ana Ruiz').map(r=>r[2])).size
  drawFlat(!flat.some(r=>r[1]==='Ana Ruiz')?'Ana is no longer on the sheet.':kinds>1?'One line changed. The sheet now gives two addresses for Ana, and nothing says which is right.':'Every line has been changed. It took one edit for each loan, and none may be forgotten.')
 }
 $('#dbFlatDrop').onclick=()=>{flat=flat.filter(r=>r[1]!=='Kofi Mensah');drawFlat('Kofi returned the kale and his only loan was deleted. His name and address went with it.')}
 $('#dbFlatReset').onclick=resetFlat
 resetFlat()

 // BEGIN SQL. A small query engine for the three tables of the seed library.
 const start=()=>({
  members:{cols:['id','name','email','town'],rows:[[1,'Ana Ruiz','ana@post.example','Dale'],[2,'Kofi Mensah','kofi@post.example','Firth'],[3,'Lin Wei','lin@post.example','Dale'],[4,'Omar Aziz','omar@post.example','Moss']]},
  seeds:{cols:['id','plant','packets'],rows:[[1,'Tomato',5],[2,'Bean',12],[3,'Kale',0],[4,'Pea',7],[5,'Squash',3]]},
  loans:{cols:['id','member_id','seed_id','day'],rows:[[1,1,1,'2026-05-03'],[2,1,2,'2026-05-03'],[3,2,3,'2026-05-09'],[4,1,4,'2026-05-12'],[5,3,2,'2026-05-15'],[6,3,1,'2026-05-20']]}
 })
 const links=[['loans','member_id','members'],['loans','seed_id','seeds']]
 let store=start()
 const fail=text=>{throw new Error(text)}
 function words(sql){
  const list=[],rule=/\s+|--[^\n]*|'((?:[^']|'')*)'|(\d+(?:\.\d+)?)|([A-Za-z_][A-Za-z_0-9]*(?:\.(?:[A-Za-z_][A-Za-z_0-9]*|\*))?)|(<>|!=|<=|>=|[=<>(),*;+-])/y
  let at=0
  while(at<sql.length){
   rule.lastIndex=at
   const m=rule.exec(sql)
   if(!m)fail(sql[at]==="'"?'A quotation mark was opened and never closed.':'I cannot read “'+sql.slice(at,at+8)+'”.')
   at=rule.lastIndex
   if(m[1]!==undefined)list.push({kind:'value',v:m[1].replaceAll("''","'")})
   else if(m[2]!==undefined)list.push({kind:'value',v:Number(m[2])})
   else if(m[3]!==undefined)list.push({kind:'word',v:m[3],up:m[3].toUpperCase()})
   else if(m[4])list.push({kind:'sign',v:m[4],up:m[4]})
  }
  return list
 }
 function run(sql,db=store){
  const list=words(sql),peek=()=>list[at]||{kind:'end',v:'the end',up:''}
  let at=0
  const is=s=>peek().kind!=='value'&&peek().up===s
  const take=s=>is(s)?(at++,true):false
  const need=s=>take(s)||fail('I expected '+s+' but found “'+peek().v+'”.')
  const name=what=>{const t=peek();if(t.kind!=='word')fail('I expected '+what+' but found “'+t.v+'”.');at++;return t.v}
  const tableOf=n=>{const k=n.toLowerCase();if(!Object.hasOwn(db,k))fail('There is no table called '+n+'. Try members, seeds or loans.');return k}
  const done=()=>{take(';');if(at<list.length)fail('Something is left over after the statement, beginning with “'+peek().v+'”.')}
  // A column list maps names to positions in the joined row.
  let fields=[]
  const where=n=>{
   const [a,b]=n.toLowerCase().split('.'),hits=fields.map((f,i)=>i).filter(i=>b?fields[i].t===a&&fields[i].c===b:fields[i].c===a)
   if(!hits.length)fail('There is no column called '+n+' here.')
   if(hits.length>1)fail('Two tables have a column called '+n+'. Write the table first, as in '+fields[hits[0]].t+'.'+(b||a)+'.')
   return hits[0]
  }
  const atom=()=>{
   const t=peek()
   if(take('(')){const e=either();need(')');return e}
   if(t.kind==='value'){at++;return ()=>t.v}
   if(take('NULL'))return ()=>null
   const i=where(name('a column or a value'));return r=>r[i]
  }
  const sum=()=>{let a=atom();while(is('+')||is('-')){const plus=is('+');at++;const b=atom(),old=a;a=r=>plus?old(r)+b(r):old(r)-b(r)}return a}
  const compare=()=>{
   if(take('NOT')){const e=compare();return r=>!e(r)}
   const a=sum(),op=peek().up
   if(take('LIKE')){const b=sum();return r=>new RegExp('^'+String(b(r)).replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replaceAll('%','.*').replaceAll('_','.')+'$','i').test(String(a(r)))}
   if(take('IS')){const no=take('NOT');need('NULL');return r=>(a(r)===null)!==no}
   if(!['=','<>','!=','<','>','<=','>='].includes(op))return a
   at++
   const b=sum(),f={'=':(x,y)=>x===y,'<>':(x,y)=>x!==y,'!=':(x,y)=>x!==y,'<':(x,y)=>x<y,'>':(x,y)=>x>y,'<=':(x,y)=>x<=y,'>=':(x,y)=>x>=y}[op]
   return r=>{const x=a(r),y=b(r);return x===null||y===null?false:f(x,y)}
  }
  const both=()=>{let a=compare();while(take('AND')){const b=compare(),old=a;a=r=>old(r)&&b(r)}return a}
  const either=()=>{let a=both();while(take('OR')){const b=both(),old=a;a=r=>old(r)||b(r)}return a}
  const filter=()=>take('WHERE')?either():()=>true
  const columnsOf=t=>db[t].cols.map(c=>({t,c}))
  // Rules that every change must respect
  const verify=next=>{
   for(const [t,{cols,rows}] of Object.entries(next)){
    const ids=rows.map(r=>r[0])
    if(ids.some(v=>v===null))fail('Refused. Every row needs an id.')
    if(new Set(ids).size!==ids.length)fail('Refused. The primary key of '+t+' must be unique.')
    if(t==='members'){const mails=rows.map(r=>r[2]);if(new Set(mails).size!==mails.length)fail('Refused. Two members cannot have the same email.')}
    if(t==='seeds'&&rows.some(r=>!(r[2]>=0)))fail('Refused. The number of packets cannot be below zero.')
   }
   for(const [t,c,to] of links){
    const i=next[t].cols.indexOf(c),known=new Set(next[to].rows.map(r=>r[0]))
    const bad=next[t].rows.find(r=>!known.has(r[i]))
    if(bad)fail('Refused. Loan '+bad[0]+' would point to a row of '+to+' that does not exist.')
   }
   Object.assign(db,next)
  }
  const copy=()=>Object.fromEntries(Object.entries(db).map(([t,d])=>[t,{cols:d.cols,rows:d.rows.map(r=>[...r])}]))
  if(take('SELECT')){
   const from=list.findIndex(t=>t.kind==='word'&&t.up==='FROM')
   if(from<0)fail('Say where to look, with FROM and a table.')
   const picks=at
   at=from+1
   let t=tableOf(name('a table'))
   fields=columnsOf(t)
   let rows=db[t].rows.map(r=>[...r])
   while(take('JOIN')){
    t=tableOf(name('a table'));need('ON')
    if(fields.some(f=>f.t===t))fail('This small engine can join each table only once.')
    fields=fields.concat(columnsOf(t))
    const test=either()
    rows=rows.flatMap(a=>db[t].rows.map(b=>a.concat(b))).filter(test)
   }
   rows=rows.filter(filter())
   let key=null
   if(take('GROUP')){need('BY');key=where(name('a column'))}
   const after=at
   at=picks
   const out=[]
   do{
    if(take('*')){fields.forEach((f,i)=>out.push({name:f.c,get:g=>g[0]?.[i]??null}));continue}
    const word=peek().up,fn=['COUNT','SUM','AVG','MIN','MAX'].includes(word)&&list[at+1]?.v==='('?word:null
    let item
    if(fn){
     at+=2
     if(fn==='COUNT'&&take('*'))item={name:'COUNT(*)',group:true,get:g=>g.length}
     else{const n=name('a column'),i=where(n),v=g=>g.map(r=>r[i]).filter(x=>x!==null);item={name:fn+'('+n+')',group:true,get:g=>{const x=v(g);return fn==='COUNT'?x.length:!x.length?null:fn==='SUM'?x.reduce((a,b)=>a+b,0):fn==='AVG'?Math.round(100*x.reduce((a,b)=>a+b,0)/x.length)/100:x.reduce((a,b)=>(fn==='MIN'?b<a:b>a)?b:a)}}}
     need(')')
    }else{const n=name('a column'),i=where(n);item={name:n.split('.').pop(),full:n.toLowerCase(),get:g=>g[0]?.[i]??null}}
    if(take('AS'))item.name=name('a name')
    out.push(item)
   }while(take(','))
   if(at!==from)fail('I did not expect “'+peek().v+'” before FROM.')
   at=after
   const grouped=key!==null||out.some(o=>o.group)
   let groups
   if(key!==null){const m=new Map();rows.forEach(r=>{if(!m.has(r[key]))m.set(r[key],[]);m.get(r[key]).push(r)});groups=[...m.values()]}
   else groups=grouped?[rows]:rows.map(r=>[r])
   if(take('ORDER')){
    need('BY')
    let get
    if(is('COUNT')){at++;need('(');need('*');need(')');get=g=>g.length}
    else{const n=name('a column'),o=out.find(o=>o.name.toLowerCase()===n.toLowerCase());const i=o?0:where(n);get=o?o.get:g=>g[0]?.[i]}
    const sign=take('DESC')?-1:(take('ASC'),1)
    groups=groups.map((g,i)=>[g,i]).sort(([a,i],[b,j])=>{const x=get(a),y=get(b);return x<y?-sign:x>y?sign:i-j}).map(x=>x[0])
   }
   if(take('LIMIT')){const n=peek();if(n.kind!=='value'||!(n.v>=0))fail('LIMIT needs a number.');at++;groups=groups.slice(0,n.v)}
   done()
   return {head:out.map(o=>o.name),rows:groups.map(g=>out.map(o=>o.get(g)))}
  }
  if(take('INSERT')){
   need('INTO')
   const t=tableOf(name('a table'));need('(')
   const cols=[];do cols.push(name('a column').toLowerCase());while(take(','));need(')');need('VALUES')
   for(const c of cols)if(!db[t].cols.includes(c))fail('The table '+t+' has no column '+c+'.')
   const next=copy();let n=0
   do{
    need('(');const vals=[];do{const v=sum();vals.push(v([]))}while(take(','));need(')')
    if(vals.length!==cols.length)fail('There are '+cols.length+' columns and '+vals.length+' values.')
    next[t].rows.push(db[t].cols.map(c=>cols.includes(c)?vals[cols.indexOf(c)]:c==='id'?Math.max(0,...next[t].rows.map(r=>r[0]))+1:null));n++
   }while(take(','))
   done();verify(next)
   return {done:n+(n===1?' row':' rows')+' added to '+t+'.',show:t}
  }
  if(take('UPDATE')){
   const t=tableOf(name('a table'));fields=columnsOf(t);need('SET')
   const sets=[];do{const i=where(name('a column'));need('=');sets.push([i,sum()])}while(take(','))
   const test=filter();done()
   const next=copy();let n=0
   next[t].rows=next[t].rows.map(r=>{if(!test(r))return r;n++;const q=[...r];sets.forEach(([i,v])=>q[i]=v(r));return q})
   verify(next)
   return {done:n+(n===1?' row':' rows')+' of '+t+' changed.',show:t}
  }
  if(take('DELETE')){
   need('FROM');const t=tableOf(name('a table'));fields=columnsOf(t)
   const test=filter();done()
   const next=copy(),n=next[t].rows.filter(test).length
   next[t].rows=next[t].rows.filter(r=>!test(r));verify(next)
   return {done:n+(n===1?' row':' rows')+' deleted from '+t+'.',show:t}
  }
  fail('Begin with SELECT, INSERT, UPDATE or DELETE.')
 }
 // END SQL

 const asks=[
  ['Everyone in Dale',"SELECT name, email\nFROM members\nWHERE town = 'Dale'"],
  ['Who borrowed what',"SELECT name, plant, day\nFROM loans\nJOIN members ON members.id = loans.member_id\nJOIN seeds ON seeds.id = loans.seed_id\nORDER BY day"],
  ['Loans for each member',"SELECT name, COUNT(*) AS loans\nFROM loans\nJOIN members ON members.id = loans.member_id\nGROUP BY name\nORDER BY loans DESC"],
  ['Change an address',"UPDATE members\nSET email = 'ana@new.example'\nWHERE id = 1"],
  ['Add a member',"INSERT INTO members (name, email, town)\nVALUES ('Rosa Lind', 'rosa@post.example', 'Moss')"],
  ['Break a rule',"DELETE FROM members WHERE id = 1"]
 ]
 function perform(){
  try{
   const r=run($('#dbSql').value)
   const shown=r.head?r:{head:store[r.show].cols,rows:store[r.show].rows}
   $('#dbSqlOut').innerHTML=shown.rows.length?table(shown.head,shown.rows):''
   $('#dbSqlRead').textContent=r.done||(r.rows.length===0?'No rows match.':r.rows.length+(r.rows.length===1?' row.':' rows.'))
  }catch(e){$('#dbSqlOut').innerHTML='';$('#dbSqlRead').textContent=e.message}
 }
 $('#dbSqlRun').onclick=perform
 $('#dbSqlReset').onclick=()=>{store=start();perform()}
 $('#dbSql').onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();perform()}}
 bank('#dbSqlPick',asks.map(a=>a[0]),i=>{$('#dbSql').value=asks[i][1];perform()})

 // Searching with and without an index
 sliders('#dbIndexVars',[['Rows in the table, as a power of ten',1,10,.1,6],['Keys on each page of the index',10,500,10,200]],(p,keys)=>{
  const n=10**p,levels=Math.max(1,Math.ceil(Math.log(n)/Math.log(keys)-1e-9)),pages=Math.ceil(n/100)
  $('#dbIndexRead').textContent=large(n)+' rows. Without an index the database reads the whole table, about '+large(pages)+' pages at 100 rows a page. At 0.1 ms for each page that is '+wait(pages*1e-4)+'. With an index it reads '+levels+(levels===1?' page':' pages')+' of the index and one of the table, '+wait((levels+1)*1e-4)+'.'
 })

 // A loan is two changes. The crash can fall between them.
 let guarded=0,crash=1
 function drawTx(){
  const steps=['Read: 5 packets of tomato','Write: 4 packets of tomato','Write: loan 7 for Lin','Commit'],reached=crash===0?0:crash===1?2:crash===2?3:4
  const stock=guarded?(reached===4?4:5):(reached>=2?4:5),loan=guarded?reached===4:reached>=3
  $('#dbTx').innerHTML='<ol>'+steps.filter((s,i)=>guarded||i<3).map((s,i)=>'<li>'+esc(s)+(i<reached?' ✓':' · never happened')+'</li>').join('')+'</ol>'
  const fine=(stock===5&&!loan)||(stock===4&&loan)
  $('#dbTxRead').textContent='After the restart the shelf says '+stock+' packets, and '+(loan?'the loan is recorded. ':'no loan is recorded. ')+(fine?(loan?'Both changes are there.':'Neither change is there. Lin can simply try again.'):'One packet has vanished. Nobody has it, and nothing says where it went.')
 }
 bank('#dbTxHow',['Two separate changes','One transaction'],i=>{guarded=i;drawTx()})
 bank('#dbTxWhen',['Before the first write','Between the two writes','After the second write','After everything'],i=>{crash=i;drawTx()},1)

 // The same facts in five shapes
 const shapes=[
  ['Relational','members\n id | name\n  1 | Ana Ruiz\n\nloans\n member_id | plant\n         1 | Tomato\n         1 | Bean','Facts are stored once and combined when you ask. You can ask questions nobody planned. The shape is fixed in advance, and rules protect it.'],
  ['Document','{\n  "name": "Ana Ruiz",\n  "loans": [\n    {"plant": "Tomato", "day": "2026-05-03"},\n    {"plant": "Bean", "day": "2026-05-03"}\n  ]\n}','Everything about Ana is read in one step. Two documents may have different fields. The question “who has borrowed beans?” has to look inside every member, unless you add an index.'],
  ['Key–value','session:9f2c…  →  member 1, until Friday\nvisits:2026-05-03  →  418','Give a key and get its value, very fast, often straight from memory. You cannot search by what is inside the value.'],
  ['Wide-column','sensor 12 | 2026-05-03 10:00 | 18.4\nsensor 12 | 2026-05-03 10:01 | 18.5\nsensor 12 | 2026-05-03 10:02 | 18.5','Rows with the same first key lie side by side, in order, and different keys lie on different machines. It takes in enormous streams. You must know your questions before you choose the key.'],
  ['Graph','(Ana) —borrowed→ (Tomato)\n(Lin) —borrowed→ (Tomato)\n(Lin) —borrowed→ (Bean)\n(Ana) —knows→ (Kofi)','The connections are the data. “What did people borrow who borrowed what I did?” means walking along arrows. Adding up all packets is not its strength.']
 ]
 bank('#dbShapePick',shapes.map(s=>s[0]),i=>{$('#dbShape').textContent=shapes[i][1];$('#dbShapeRead').textContent=shapes[i][2]})

 // Quorums
 sliders('#dbQuorumVars',[['Copies N',1,7,1,3],['Copies that must confirm a write, W',1,7,1,2],['Copies asked for a read, R',1,7,1,2]],(N,W,R)=>{
  const X=i=>60+i*82
  let g=''
  for(let i=0;i<N;i++){
   const w=i<W,r=i>=N-R
   g+='<rect x="'+(X(i)-28)+'" y="60" width="56" height="66" rx="8" fill="var(--'+(w?'tint':'soft')+')" stroke="var(--'+(w?'red':'muted')+')" stroke-width="'+(w?3:1.5)+'"/>'+svgTag(X(i),100,w?'new':'old',w?'red':'muted','middle')
   if(r)g+='<circle cx="'+X(i)+'" cy="152" r="11" fill="none" stroke="var(--neg)" stroke-width="4"/>'
  }
  g+=svgTag(32,38,'Tinted: has confirmed the write','red')+svgTag(32,194,'Ring: is asked by the reader','neg')
  $('#dbQuorum').innerHTML=g
  $('#dbQuorumRead').textContent=W>N||R>N?'You cannot ask for more copies than exist. Every request would fail.':(W+R>N?'W + R = '+(W+R)+' is more than '+N+'. Any copies you read include at least '+(W+R-N)+' with the latest write.':'W + R = '+(W+R)+' is not more than '+N+'. A reader may ask only copies that have not heard the news, as drawn.')+' Writing still works with '+(N-W)+(N-W===1?' copy':' copies')+' down and reading with '+(N-R)+' down.'
 })

 // A day of traffic
 const traffic=Array.from({length:97},(_,i)=>{const h=i/4;return 60+520*Math.exp(-((h-12.5)**2)/7)+900*Math.exp(-((h-20)**2)/2.2)})
 let scaling=1
 const day={each:100,fixed:8}
 function drawScale(){
  const need=traffic.map(t=>Math.ceil(t/day.each)),have=need.map((n,i)=>scaling?Math.max(2,Math.ceil(1.2*need[Math.max(0,i-1)])):day.fixed)
  const top=Math.max(...need,...have)*day.each*1.08,lost=traffic.reduce((s,t,i)=>s+Math.max(0,t-have[i]*day.each),0),total=traffic.reduce((a,b)=>a+b,0),hours=have.slice(0,96).reduce((a,b)=>a+b,0)/4
  plotChart('#dbScale',[['Requests',traffic.map((t,i)=>[i/4,t]),'red'],['Capacity',have.flatMap((n,i)=>[[i/4,n*day.each],[Math.min(24,(i+1)/4),n*day.each]]),'neg']],[0,24,0,top],'Hour of the day','Requests each second')
  const busy=100*traffic.reduce((s,t,i)=>s+Math.min(t,have[i]*day.each),0)/have.reduce((s,n)=>s+n*day.each,0)
  $('#dbScaleRead').textContent=(scaling?'Between '+Math.min(...have)+' and '+Math.max(...have)+' servers run. ':day.fixed+' servers run all day. ')+'You pay for '+commas(hours)+' server-hours, and they are busy '+round(busy,0)+'% of the time. '+(lost>0?round(100*lost/total,2)+'% of the requests are turned away.':'Every request is answered.')
 }
 sliders('#dbScaleVars',[['Requests one server can answer each second',20,300,10,100],['Servers, if the number is fixed',1,40,1,8]],(a,b)=>{day.each=a;day.fixed=b;drawScale()})
 bank('#dbScaleHow',['Fixed number of servers','Follow the traffic'],i=>{scaling=i;drawScale()})

 // Availability in a chain and in parallel
 sliders('#dbUpVars',[['Availability of one server (%)',90,99.9,.1,99],['Web servers side by side',1,4,1,1],['Database copies side by side',1,3,1,1]],(a,web,data)=>{
  const p=a/100,w=1-(1-p)**web,d=1-(1-p)**data,all=w*d,down=(1-all)*8760
  $('#dbUpRead').textContent='The web part is up '+round(100*w,w>.9999?6:3)+'% of the time and the database '+round(100*d,d>.9999?6:3)+'%. Both are needed, so the site is up '+round(100*all,all>.9999?5:3)+'%. That is about '+(down>=1?round(down,1)+' hours':round(down*60,1)+' minutes')+' of failure a year. This holds only if the machines fail independently.'
 })

 // A monthly bill with invented prices
 sliders('#dbBillVars',[['Files stored (GB)',1,5000,1,200],['Data sent to visitors (GB a month)',0,20000,50,500],['Small servers running all month',0,20,1,2],['Database size (GB)',1,500,1,10]],(files,sent,servers,data)=>{
  const rows=[['Object storage',files+' GB × $0.02',files*.02],['Data sent out',sent+' GB × $0.09',sent*.09],['Servers',servers+' × 730 hours × $0.02',servers*14.6],['Managed database','$15 for the machine + '+data+' GB × $0.12',15+data*.12]],sum=rows.reduce((s,r)=>s+r[2],0)
  $('#dbBill').innerHTML=table(['Item','How it is counted','Each month'],rows.map(r=>[r[0],r[1],'$'+round(r[2],2)]))
  const most=rows.reduce((a,b)=>b[2]>a[2]?b:a)
  $('#dbBillRead').textContent='Total $'+round(sum,2)+' a month. The largest part is “'+most[0].toLowerCase()+'”, '+round(100*most[2]/sum,0)+'%.'
 })

 // Guessing stolen password hashes
 const hashes=[['A fast hash, SHA-256',1e10],['A slow hash, scrypt as in our program',5e3]],secretsOf=[['8 lowercase letters',26**8],['12 random letters and digits',62**12],['4 random words from 7,776',7776**4],['“Summer2026!” and its relatives',1e8]]
 let speed=1e10,pool=secretsOf[0]
 const drawGuess=()=>{$('#dbGuessRead').textContent=pool[0]+': about '+large(pool[1])+' possibilities. At '+large(speed)+' guesses a second, trying half of them takes '+wait(pool[1]/2/speed)+'. '+(pool[1]/2/speed<86400*30?'Treat it as broken.':pool[1]/2/speed>3.156e9?'Out of reach.':'It resists for a while, and attackers can add machines.')}
 bank('#dbGuessHash',hashes.map(h=>h[0]),i=>{speed=hashes[i][1];drawGuess()})
 bank('#dbGuessWord',secretsOf.map(s=>s[0]),i=>{pool=secretsOf[i];drawGuess()})

 // Injection, run on the small engine above with a fresh copy of the data
 let careful=0
 function attack(){
  const typed=$('#dbInject').value,db=start()
  if(careful){
   const rows=db.members.rows.filter(r=>r[2]===typed)
   $('#dbInjectSql').textContent='SELECT name, email FROM members WHERE email = ?\n\nValue sent separately: '+typed
   $('#dbInjectOut').innerHTML=rows.length?table(['name','email'],rows.map(r=>[r[1],r[2]])):''
   $('#dbInjectRead').textContent=rows.length?'One member has exactly this address.':'No member has this address. Whatever was typed is only text to compare.'
   return
  }
  const sql="SELECT name, email FROM members WHERE email = '"+typed+"'"
  $('#dbInjectSql').textContent=sql
  try{
   const r=run(sql,db)
   $('#dbInjectOut').innerHTML=r.rows.length?table(r.head,r.rows):''
   $('#dbInjectRead').textContent=r.rows.length>1?'The whole member list has leaked. The quotation mark ended the text early, and the rest was obeyed as part of the question.':r.rows.length?'One member. Nothing looks wrong yet.':'No member matches.'
  }catch(e){$('#dbInjectOut').innerHTML='';$('#dbInjectRead').textContent='The database reports an error. '+e.message+' For an attacker, an error is a hint that the text reaches the command.'}
 }
 $('#dbInject').oninput=attack
 $('#dbInjectTry').onclick=()=>{$('#dbInject').value="' OR '1'='1";attack()}
 bank('#dbInjectHow',['Paste the text into the command','Send the text separately'],i=>{careful=i;attack()})

 // One sign-in, step by step
 const scene=[
  ['Browser → server','POST /login\nemail=ana@post.example\npassword=tulip gravel ferry moss','The form is sent over HTTPS, so nobody on the way can read it.'],
  ['Server → database','SELECT * FROM users WHERE email = ?','The program asks for the row with this address. The answer holds the salt and the stored hash. It does not hold the password, because nobody has it.'],
  ['Server, by itself','scrypt(“tulip gravel ferry moss”, salt)  =  stored hash ?','The slow hash is calculated again and compared. If they agree, the visitor knows the password.'],
  ['Server → database','INSERT INTO sessions VALUES (hash of token, user 1, next Tuesday)','A long random token is made. Only its hash is kept, so a stolen database contains no usable tokens.'],
  ['Server → browser','303 See Other\nSet-Cookie: session=kR3v…; HttpOnly; Secure; SameSite=Lax','The browser stores the token in a cookie. HttpOnly keeps scripts from reading it.'],
  ['Browser → server','GET /\nCookie: session=kR3v…','HTTP has no memory, so the browser shows the cookie with every request from now on.'],
  ['Server → database','SELECT users.* FROM sessions JOIN users …\nWHERE token = ? AND expires > ?','The token leads to the session and the session leads to Ana. The page can greet her by name.']
 ]
 let step=0
 function drawScene(){
  const [who,code,text]=scene[step]
  $('#dbLoginCode').textContent=who+'\n\n'+code
  $('#dbLoginRead').textContent='Step '+(step+1)+' of '+scene.length+'. '+text
 }
 $('#dbLoginNext').onclick=()=>{step=(step+1)%scene.length;drawScene()}
 $('#dbLoginBack').onclick=()=>{step=(step+scene.length-1)%scene.length;drawScene()}
 drawScene()

 // The program on the page can be copied or saved.
 const program=()=>$('#dbProgram').textContent
 $('#dbCopy').onclick=async()=>{$('#dbCodeRead').textContent=await copy(program(),$('#dbProgram'))?'Copied. Paste it into an empty file called accounts.py.':'The program is selected. Use your copy shortcut.'}
 $('#dbSave').onclick=()=>{
  const link=document.createElement('a'),url=URL.createObjectURL(new Blob([program()],{type:'text/x-python'}))
  link.href=url;link.download='accounts.py';link.click()
  setTimeout(()=>URL.revokeObjectURL?.(url),2000)
  $('#dbCodeRead').textContent='Saved as accounts.py in your downloads.'
 }

 practice('#dbPractice',[
  ['An index page holds 100 keys. How many levels does an index for 1,000,000 rows need?','levels',3,.01,'How many times must you multiply 100 by itself?','100 × 100 × 100 = 1,000,000.'],
  ['There are 5 copies and a write needs 3 confirmations. How many copies must a read ask to be sure of the latest value?','copies',3,.01,'W + R must be more than N.','3 + 3 = 6 is more than 5, and 3 + 2 is not.'],
  ['Two parts are both needed, and each works 99% of the time. How often does the whole work?','percent',98.01,.02,'Multiply the two shares.','0.99 × 0.99 = 0.9801.'],
  ['Two servers work side by side, and either is enough. Each is up 95% of the time and they fail independently. How often is at least one up?','percent',99.75,.01,'Find the chance that both are down.','0.05 × 0.05 = 0.0025, and 100% − 0.25% = 99.75%.'],
  ['A server costs $0.05 an hour. What does it cost to run six of them for 10 hours?','dollars',3,.01,'Count server-hours first.','6 × 10 = 60 server-hours, and 60 × 0.05 = 3.'],
  ['A table has 40 members and 200 loans. How many rows does a join of loans with their members return, if every loan has one member?','rows',200,.01,'Each loan is matched with one member.','One row for each loan, so 200.']
 ])
})();
