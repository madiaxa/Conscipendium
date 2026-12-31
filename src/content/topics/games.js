'use strict'
// Games and strategy
window.simulations.games={
'chess-bot'(k){
 const {read,legal,play,notation}=k.chess
 const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
 // The search uses its own small board: 64 numbers, positive for White. 1 pawn, 2 knight, 3 bishop, 4 rook, 5 queen, 6 king.
 const worth=[0,100,320,330,500,900,20000]
 const code=p=>p?('pnbrqk'.indexOf(p.toLowerCase())+1)*(p===p.toUpperCase()?1:-1):0
 const jumps=[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]],straight=[[1,0],[-1,0],[0,1],[0,-1]],diagonal=[[1,1],[1,-1],[-1,1],[-1,-1]],round8=[...straight,...diagonal]
 const table=(list)=>Array.from({length:64},(_,s)=>list.map(([x,y])=>{const r=[];let f=s%8+x,g=(s>>3)+y;while(f>=0&&f<8&&g>=0&&g<8){r.push(g*8+f);f+=x;g+=y}return r}).filter(r=>r.length))
 const leaps=table(jumps).map(r=>r.map(x=>x[0])),kings=table(round8).map(r=>r.map(x=>x[0])),rays={3:table(diagonal),4:table(straight),5:table(round8)}
 function moves(b,w,only){
  const out=[]
  for(let s=0;s<64;s++){
   const p=b[s]*w;if(p<=0)continue
   if(p===1){
    const f=s%8,up=s+8*w,last=(up>>3)===(w>0?7:0)
    if(!b[up]&&(!only||last)){out.push(s|up<<6);if(!only&&(s>>3)===(w>0?1:6)&&!b[up+8*w])out.push(s|up+8*w<<6)}
    if(f>0&&b[up-1]*w<0)out.push(s|up-1<<6);if(f<7&&b[up+1]*w<0)out.push(s|up+1<<6)
   }else if(p===2||p===6){for(const t of (p===2?leaps:kings)[s]){const c=b[t]*w;if(c<0||c===0&&!only)out.push(s|t<<6)}}
   else for(const ray of rays[p][s])for(const t of ray){const c=b[t]*w;if(c>0)break;if(c<0){out.push(s|t<<6);break}if(!only)out.push(s|t<<6)}
  }
  return out.sort((x,y)=>Math.abs(b[y>>6])*10-Math.abs(b[y&63])-Math.abs(b[x>>6])*10+Math.abs(b[x&63]))
 }
 const make=(b,m)=>{const c=b.slice(),s=m&63,t=m>>6;let p=c[s];if(Math.abs(p)===1&&((t>>3)===7||(t>>3)===0))p*=5;c[t]=p;c[s]=0;return c}
 function score(b,w){
  let sum=0,heavy=0
  for(let s=0;s<64;s++){const p=Math.abs(b[s]);if(p>1&&p<6)heavy+=worth[p]}
  for(let s=0;s<64;s++){
   const v=b[s];if(!v)continue
   const c=v>0?1:-1,p=v*c,f=s%8,r=c>0?s>>3:7-(s>>3),mid=3.5-Math.max(Math.abs(f-3.5),Math.abs(r-3.5))
   let x=worth[p]
   if(p===1)x+=r*r*2+(f>1&&f<6?r*4:0)
   else if(p===2)x+=mid*14-(r===0?12:0)
   else if(p===3)x+=mid*8-(r===0?12:0)
   else if(p===4)x+=r===6?18:0
   else if(p===5)x+=mid*3
   else x+=heavy>2600?(r===0&&(f<3||f>5)?32:-r*22-(f>2&&f<6?14:0)):mid*13
   sum+=c*x
  }
  if(heavy<1100){ // Drive a lone king to the edge and bring the other king closer.
   const kw=b.indexOf(6),kb=b.indexOf(-6),edge=s=>Math.max(Math.abs(s%8-3.5),Math.abs((s>>3)-3.5)),near=14-Math.abs(kw%8-kb%8)-Math.abs((kw>>3)-(kb>>3)),lead=Math.sign(Math.round(sum/300))
   sum+=lead*(edge(lead>0?kb:kw)*12+near*5)
  }
  return sum*w
 }
 function quiet(b,w,lo,hi,left,ply){
  const list=moves(b,w,true);if(list.length&&Math.abs(b[list[0]>>6])===6)return 90000-ply
  const now=score(b,w);if(now>=hi||left===0)return now;if(now>lo)lo=now
  for(const m of list){const v=-quiet(make(b,m),-w,-hi,-lo,left-1,ply+1);if(v>=hi)return v;if(v>lo)lo=v}
  return lo
 }
 const inCheck=(b,w)=>{const k=b.indexOf(6*w);return moves(b,-w,true).some(m=>m>>6===k)}
 function search(b,w,depth,lo,hi,ply){
  if(depth<=0)return quiet(b,w,lo,hi,6,ply)
  let top=-1e6
  for(const m of moves(b,w)){
   if(Math.abs(b[m>>6])===6)return 90000-ply
   const v=-search(make(b,m),-w,depth-1,-hi,-lo,ply+1)
   if(v>top)top=v;if(v>lo)lo=v;if(lo>=hi)break
  }
  // Every move loses the king at once: checkmate, or stalemate when the king is not attacked now.
  return top===-1e6||top===-(90000-ply-1)&&!inCheck(b,w)?0:top
 }
 const pack=pos=>Int8Array.from(pos.b,code)
 const sq=s=>'abcdefgh'.indexOf(s[0])+8*(+s[1]-1)
 function think(pos,level,seen){
  const list=legal(pos),w=pos.w?1:-1,depth=[0,1,2][level],spread=[140,18,6][level]
  let best=null,top=-1e9
  const order=list.map(m=>({m,c:Math.abs(code(pos.b[sq(m.slice(2))]))+(m[4]==='q'?9:0)})).sort((a,b)=>b.c-a.c)
  for(const {m} of order){
   const next=play(pos,m)
   let v=level===0?-score(pack(next),-w):-search(pack(next),-w,depth,-1e6,1e6,1)
   if(!legal(next).length)v=attackedKing(next)?1e6:0
   if((seen.get(keyOf(next))||0)>=1&&v>50)v-=60
   v+=Math.random()*spread;if(v>top){top=v;best=m}
  }
  return best
 }
 const attackedKing=p=>{const b=p.b,king=b.indexOf(p.w?'K':'k');return b.some((q,i)=>q&&(q===q.toUpperCase())!==p.w&&k.chess.attacks(b,i,king))}
 const keyOf=p=>p.b.map(x=>x||'.').join('')+p.w+p.rights+(legalEp(p)?p.ep:-1)
 const legalEp=p=>p.ep>=0&&legal(p).some(m=>sq(m.slice(2))===p.ep&&p.b[sq(m)].toLowerCase()==='p')
 const starts=[['Whole game',START],['King and queen against king','8/8/8/4k3/8/8/8/3QK3 w - - 0 1'],['King and rook against king','8/8/8/4k3/8/8/8/R3K3 w - - 0 1'],['King and pawn against king','4k3/8/8/8/8/8/4P3/4K3 w - - 0 1'],['Pawns only','4k3/pppppppp/8/8/8/8/PPPPPPPP/4K3 w - - 0 1']]
 const {view,panel}=k.split()
 const grid=k.add(view,'div','cbGrid');grid.style.maxWidth='none';grid.setAttribute('role','group');grid.setAttribute('aria-label','Chessboard. Use the arrow keys and Enter.')
 const side=k.choice(panel,'You play',['White','Black'],()=>fresh())
 const level=k.choice(panel,'Level',['Beginner','Casual','Harder'],null,1)
 const from=k.select(panel,'Start from',starts.map(s=>s[0]),()=>fresh())
 const promo=k.select(panel,'Promote a pawn to',['Queen','Rook','Bishop','Knight'])
 const say=k.status(panel),row=k.row(panel)
 k.button(row,'New game',()=>fresh(),true)
 const back=k.button(row,'Take back',()=>{if(busy)return;let n=hist.at(-1)&&hist.length>1&&pos.w===mine?2:1;while(n--&&hist.length)pos=hist.pop().pos;recount();draw();if(pos.w!==mine)answer()})
 const hint=k.button(row,'Hint',()=>{if(busy||over())return;const m=think(pos,2,seen);tip=m;focus=sq(m);draw()})
 const record=k.add(panel,'div','simMoves')
 let pos,hist,seen,picked=-1,mine=true,busy=false,tip='',focus=4,turn=0
 const cells=Array.from({length:64},(_,i)=>{const b=k.add(grid,'button');b.type='button';b.onclick=()=>use(index(i));b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1,ArrowUp:-8,ArrowDown:8}[e.key];if(!d)return;e.preventDefault();const j=i+d;if(!cells[j]||Math.abs(j%8-i%8)>1)return;focus=index(j);draw();cells[j].focus()};return b})
 const index=i=>{const s=(7-(i>>3))*8+i%8;return mine?s:63-s}
 const recount=()=>{seen=new Map();for(const p of [...hist.map(h=>h.pos),pos]){const q=keyOf(p);seen.set(q,(seen.get(q)||0)+1)}picked=-1;tip=''}
 function over(){
  const list=legal(pos),men=pos.b.filter(p=>p&&!'Kk'.includes(p))
  if(!list.length)return attackedKing(pos)?(pos.w===mine?'Checkmate. The bot wins.':'Checkmate. You win!'):'Stalemate. The game is a draw.'
  if(!men.length||men.length===1&&/[nb]/i.test(men[0]))return 'Neither side has enough pieces to give checkmate. Draw.'
  if((seen.get(keyOf(pos))||0)>=3)return 'The same position came up three times. Draw.'
  let still=0;for(let i=hist.length-1;i>=0&&!hist[i].hard;i--)still++
  if(still>=100)return 'Fifty moves by each side without a capture or a pawn move. Draw.'
  return ''
 }
 function take(m){
  const next=play(pos,m),answers=legal(next),hard=!!pos.b[sq(m.slice(2))]||pos.b[sq(m)].toLowerCase()==='p'
  hist.push({pos,m,hard,words:notation(pos,m,legal(pos),next,answers)});pos=next;const q=keyOf(pos);seen.set(q,(seen.get(q)||0)+1);picked=-1;tip='';draw()
 }
 function answer(){
  if(over()){draw();return}
  busy=true;const mark=turn;draw();k.after(60,()=>{if(mark!==turn)return;const m=think(pos,level.value,seen);busy=false;take(m)})
 }
 function use(s){
  focus=s;if(busy||over()||pos.w!==mine)return draw()
  const m=legal(pos).find(m=>sq(m)===picked&&sq(m.slice(2))===s&&(!m[4]||m[4]==='qrbn'[promo.value]))
  if(m){take(m);answer();return}
  const p=pos.b[s];picked=p&&(p===p.toUpperCase())===mine&&picked!==s?s:-1;draw()
 }
 const names={k:'king',q:'queen',r:'rook',b:'bishop',n:'knight',p:'pawn'}
 function draw(){
  const end=over(),goals=picked<0||end?[]:legal(pos).filter(m=>sq(m)===picked).map(m=>sq(m.slice(2))),last=hist.at(-1)?.m
  cells.forEach((el,i)=>{
   const s=index(i),p=pos.b[s],white=p&&p===p.toUpperCase(),goal=goals.includes(s),hinted=tip&&(sq(tip)===s||sq(tip.slice(2))===s)
   el.className='cbCell'+((s%8+(s>>3))%2?'':' cbDark')+(s===picked?' cbChosen':'')+(goal?' cbTarget':'')+(last&&(sq(last)===s||sq(last.slice(2))===s)?' cbLast':'')+(hinted?' cbWatch':'')
   el.innerHTML='<span class="'+(white?'cbLight':'cbBlack')+'">'+(p?String.fromCodePoint(9818+'kqrbnp'.indexOf(p.toLowerCase()))+'\uFE0E':'')+'</span>'+(i%8===0?'<small>'+((s>>3)+1)+'</small>':'')+(i>=56?'<small class="cbFile">'+'abcdefgh'[s%8]+'</small>':'')
   el.setAttribute('aria-label','abcdefgh'[s%8]+((s>>3)+1)+', '+(p?(white?'White ':'Black ')+names[p.toLowerCase()]:'empty')+(goal?', legal destination':'')+(s===picked?', selected':'')+(hinted?', part of the hint':''))
   el.tabIndex=s===focus?0:-1
  })
  say.innerHTML=end?'<b>'+end+'</b>':busy?'The bot is thinking …':(attackedKing(pos)?'<b>Check.</b> ':'')+(tip?'Hint: move from '+tip.slice(0,2)+' to '+tip.slice(2,4)+'.':'Your move.'+(hist.length?' The bot played '+hist.at(-1).words+'.':''))
  record.textContent=hist.map((h,i)=>(h.pos.w?h.pos.number+'. ':i?'':h.pos.number+'… ')+h.words).join(' ')
  record.scrollTop=1e5;back.disabled=busy||!hist.length||!mine&&hist.length<2;hint.disabled=busy||!!end
 }
 function fresh(){turn++;busy=false;mine=side.value===0;pos=read(starts[from.value][1]);hist=[];recount();focus=mine?4:60;draw();if(pos.w!==mine)answer()}
 fresh()
 k.test={think,read,legal,play,search,pack,moves}
},

'four-in-a-row'(k){
 const {view,panel}=k.split(),W=7,H=6
 const lines=[];for(let x=0;x<W;x++)for(let y=0;y<H;y++)for(const [a,b] of [[1,0],[0,1],[1,1],[1,-1]])if(x+3*a<W&&y+3*b<H&&y+3*b>=0)lines.push([0,1,2,3].map(i=>(y+b*i)*W+x+a*i))
 let b,done,win,busy,col=3,stamp=0
 const drop=(x,s)=>{for(let y=0;y<H;y++)if(!b[y*W+x]){b[y*W+x]=s;return y*W+x}return -1}
 const four=s=>lines.find(l=>l.every(i=>b[i]===s))
 const rate=()=>{let v=0;for(const l of lines){let a=0,c=0;for(const i of l)b[i]===2?a++:b[i]===1?c++:0;if(a&&c)continue;v+=a?[0,1,6,40][a]||0:-([0,1,6,40][c]||0)}for(let y=0;y<H;y++)v+=b[y*W+3]===2?3:b[y*W+3]===1?-3:0;return v}
 const order=[3,2,4,1,5,0,6]
 function seek(s,depth,lo,hi){
  if(four(3-s))return -10000-depth;if(depth===0)return s===2?rate():-rate()
  let top=-1e9
  for(const x of order){const i=drop(x,s);if(i<0)continue;const v=-seek(3-s,depth-1,-hi,-lo);b[i]=0;if(v>top)top=v;if(v>lo)lo=v;if(lo>=hi)break}
  return top===-1e9?0:top
 }
 const c=k.canvas(view,700,640,'A board of seven columns and six rows.',pen=>{
  pen.fillStyle=k.color('neg');pen.beginPath();pen.roundRect(0,40,700,600,20);pen.fill()
  if(!done&&!busy){k.dot(pen,col*100+50,20,15,k.color('red'))}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=b[y*W+x],X=x*100+50,Y=590-y*100;k.dot(pen,X,Y,40,v===1?k.color('red'):v===2?'#e9b949':k.color('paper'));if(v===2){pen.strokeStyle='#6b4d00';pen.lineWidth=4;pen.beginPath();pen.arc(X,Y,22,0,7);pen.stroke()}if(win?.includes(y*W+x)){pen.strokeStyle=k.color('ink');pen.lineWidth=7;pen.beginPath();pen.arc(X,Y,38,0,7);pen.stroke()}}
 })
 const row=k.row(view);const keys=order.map((_,x)=>k.button(row,String(x+1),()=>mine(x)));keys.forEach((b,i)=>b.setAttribute('aria-label','Drop in column '+(i+1)))
 c.el.onpointermove=e=>{const x=Math.min(6,Math.max(0,Math.floor(c.at(e)[0]/100)));if(x!==col){col=x;c.draw()}};c.el.onclick=e=>mine(Math.min(6,Math.max(0,Math.floor(c.at(e)[0]/100))))
 const first=k.choice(panel,'Who begins',['You','The machine'],()=>fresh()),depth=k.choice(panel,'It looks ahead',['2 moves','4 moves','7 moves'],null,1)
 const box=k.status(panel);k.button(k.row(panel),'New game',()=>fresh(),true);k.note(panel,'You are red. The machine is yellow with a ring.')
 function show(t){box.innerHTML=t;keys.forEach((el,x)=>el.disabled=done||busy||!!b[35+x]);c.draw()}
 function ended(s){win=four(s);if(win){done=true;show(s===1?'<b>You win.</b> Four in a row.':'<b>The machine wins.</b> Look for the move where it had two threats at once.');return true}if(b.every(Boolean)){done=true;show('<b>A draw.</b> The board is full.');return true}}
 function mine(x){if(done||busy)return;if(drop(x,1)<0)return show('That column is full. Choose another.');if(ended(1))return;reply()}
 function reply(){
  busy=true;show('The machine is looking ahead …');const s=stamp
  k.after(80,()=>{if(s!==stamp)return;let top=-1e9,best=0;const d=[2,4,7][depth.value];for(const x of order){const i=drop(x,2);if(i<0)continue;const v=-seek(1,d-1,-1e9,-top)+Math.random()*.9;b[i]=0;if(v>top){top=v;best=x}}drop(best,2);busy=false;if(!ended(2))show('Your move. The machine chose column '+(best+1)+'.'+(top>9000?' It sees a win.':top<-9000?' It is in trouble.':''))})
 }
 function fresh(){stamp++;b=Array(42).fill(0);done=busy=false;win=null;show('Your move. Choose a column.');if(first.value===1)reply()}
 fresh()
},

'repeated-dilemma'(k){
 const {view,panel}=k.split()
 // A strategy sees its own moves and those of the other player. true means cooperate.
 const minds=[
  ['Always kind',()=>true],['Always betrays',()=>false],
  ['Tit for tat',(a,b)=>b.length?b.at(-1):true],
  ['Forgiving',(a,b,r)=>b.length&&!b.at(-1)?r()<.3:true],
  ['Grudger',(a,b)=>!b.includes(false)],
  ['Win, stay',(a,b)=>a.length?(b.at(-1)?a.at(-1):!a.at(-1)):true],
  ['Coin toss',(a,b,r)=>r()<.5]]
 const pay=(x,y)=>x?(y?3:0):(y?5:1)
 let a,b,who
 const table=k.add(view,'div'),chart=k.canvas(view,620,250,'Points after each round.',pen=>{
  let s=0,t=0;const n=Math.max(10,a.length),p=[[0,0]],q=[[0,0]];a.forEach((x,i)=>{s+=pay(x,b[i]);t+=pay(b[i],x);p.push([i+1,s]);q.push([i+1,t])})
  const [X,Y]=k.axes(pen,{x0:0,x1:n,y0:0,y1:Math.max(20,s,t),w:620,h:250,xname:'Round',yname:'Points',digits:0})
  k.line(pen,p.map(([x,y])=>[X(x),Y(y)]),k.color('red'),3);k.line(pen,q.map(([x,y])=>[X(x),Y(y)]),k.color('neg'),3,[9,5])
 })
 const partner=k.select(panel,'Your partner',['A stranger',...minds.map(m=>m[0])],()=>fresh())
 const row=k.row(panel);k.button(row,'Cooperate',()=>go(true),true);k.button(row,'Betray',()=>go(false));k.button(row,'Start over',()=>fresh())
 const box=k.status(panel)
 k.button(k.row(panel),'Run a tournament of all seven',()=>{
  const sum=minds.map(()=>0),r=Math.random
  for(let i=0;i<7;i++)for(let j=i;j<7;j++)for(let g=0;g<10;g++){const x=[],y=[];let s=0,t=0;for(let n=0;n<60;n++){const u=minds[i][1](x,y,r),v=minds[j][1](y,x,r);x.push(u);y.push(v);s+=pay(u,v);t+=pay(v,u)}sum[i]+=s/600;if(j!==i)sum[j]+=t/600}
  const rank=sum.map((s,i)=>[minds[i][0],s/7]).sort((p,q)=>q[1]-p[1])
  table.innerHTML='<table><thead><tr><th>Strategy</th><th>Points a round</th></tr></thead><tbody>'+rank.map(([n,s])=>'<tr><td>'+n+'</td><td>'+k.round(s,2)+'</td></tr>').join('')+'</tbody></table>'
  box.innerHTML='<b>'+rank[0][0]+'</b> earned the most in this tournament. The result depends on who takes part. In a crowd of betrayers, kindness earns less.'
 })
 const last=()=>{const n=a.length,f=v=>v?'cooperated':'betrayed';let s=0,t=0;a.forEach((x,i)=>{s+=pay(x,b[i]);t+=pay(b[i],x)});box.innerHTML=n?'Round '+n+': you '+f(a.at(-1))+' and your partner '+f(b.at(-1))+'. You have <b>'+s+'</b> points and your partner has <b>'+t+'</b>.'+(partner.value===0&&n>=12?' The stranger’s strategy is called “'+minds[who][0]+'”.':''):'Both cooperate: 3 points each. Both betray: 1 each. A lone betrayer gets 5 and the other gets 0. A stranger’s strategy is revealed after 12 rounds.'}
 function go(x){const y=minds[who][1](b,a,Math.random);a.push(x);b.push(y);last();chart.draw()}
 function fresh(){a=[];b=[];who=partner.value?partner.value-1:Math.floor(Math.random()*7);last();chart.draw()}
 fresh()
}
}
