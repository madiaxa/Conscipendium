'use strict'
// Economics
window.simulations.economics={
'price-finder'(k){
 const {view,panel}=k.split()
 // Demand: Q = a − bP. Supply: Q = c + dP. Prices run from 0 to 10 dollars.
 const solve=()=>{const a=want.value,b=want2.value,s=make.value,d=make2.value,t=tax.value;let p=(a-s+d*t)/(b+d);p=Math.max(0,p);const q=Math.max(0,a-b*p),p0=Math.max(0,(a-s)/(b+d)),q0=Math.max(0,a-b*p0);return {a,b,s,d,t,p,q,net:p-t,p0,q0}}
 const c=k.canvas(view,680,460,'A plot of price against quantity with a demand curve and a supply curve.',pen=>{
  const m=solve(),[X,Y]=k.axes(pen,{x0:0,x1:160,y0:0,y1:12,w:680,h:460,xname:'Cups each day',yname:'Price ($)',digits:0});pen.save();pen.beginPath();pen.rect(58,16,608,402);pen.clip()
  const D=p=>[X(m.a-m.b*p),Y(p)],S=p=>[X(m.s+m.d*p),Y(p)],fill=(pts,col,al)=>{pen.globalAlpha=al;pen.fillStyle=col;pen.beginPath();pts.forEach(([x,y],i)=>i?pen.lineTo(x,y):pen.moveTo(x,y));pen.fill();pen.globalAlpha=1}
  if(m.q>0){fill([[X(0),Y(m.a/m.b)],[X(0),Y(m.p)],[X(m.q),Y(m.p)]],k.color('red'),.15);const low=Math.max(0,-m.s/m.d);fill([[X(0),Y(m.net)],[X(m.q),Y(m.net)],...(m.s>0?[[X(m.s),Y(0)],[X(0),Y(0)]]:[[X(0),Y(low)]])],k.color('neg'),.17)
   if(m.t){fill([[X(0),Y(m.p)],[X(m.q),Y(m.p)],[X(m.q),Y(m.net)],[X(0),Y(m.net)]],k.color('muted'),.22);fill([[X(m.q),Y(m.p)],[X(m.q0),Y(m.p0)],[X(m.q),Y(m.net)]],k.color('ink'),.55);k.text(pen,'Tax',X(m.q/2),Y((m.p+m.net)/2)+5,k.color('ink'),'center',14,'600')}}
  k.line(pen,[D(0),D(14)],k.color('red'),4);k.line(pen,[S(0),S(14)],k.color('neg'),4,[12,7]);if(m.t)k.line(pen,[[X(m.q),Y(m.p)],[X(m.q),Y(m.net)]],k.color('ink'),3)
  k.dot(pen,X(m.q),Y(m.p),7,k.color('ink'),k.color('paper'));pen.restore();const near=(f,p)=>{const [x,y]=f(p);return [Math.min(600,Math.max(70,x)),y]};k.text(pen,'Demand',...near(D,Math.max(.6,m.p-2.6)),k.color('red'),'left',15,'600');k.text(pen,'Supply',...near(S,Math.min(11.2,m.p+3)),k.color('neg'),'left',15,'600')
 })
 const want=k.slider(panel,'Cups wanted if they were free',60,160,2,120,()=>show()),want2=k.slider(panel,'Buyers lost for each extra dollar',2,40,1,14,()=>show()),make=k.slider(panel,'Cups offered at a price of zero',-60,40,2,-20,()=>show()),make2=k.slider(panel,'Cups added for each extra dollar',2,40,1,14,()=>show()),tax=k.slider(panel,'Tax on each cup ($)',0,5,.25,0,()=>show(),v=>k.round(v,2)),box=k.status(panel)
 function show(){const m=solve(),d=v=>'$'+k.round(v,2);let s=m.q<=0?'<b>No cups are sold.</b> No buyer accepts a price that a seller would take.':'Buyers pay <b>'+d(m.p)+'</b> and take <b>'+Math.round(m.q)+'</b> cups a day.'
  if(m.t&&m.q>0){const share=(m.p-m.p0)/m.t;s+=' Sellers keep '+d(m.net)+'. Buyers carry <b>'+Math.round(share*100)+'%</b> of the tax and sellers carry '+Math.round(100-share*100)+'%. The side that reacts less to the price carries more. The state collects '+d(m.t*m.q)+', and '+Math.round(m.q0-m.q)+' trades that helped both sides no longer happen. The dark triangle is their lost value, '+d(m.t*(m.q0-m.q)/2)+'.'}else if(m.q>0)s+=' The red area is what buyers gain, and the blue area is what sellers gain.'
  box.innerHTML=s;c.draw()}
 show();k.test={solve}
},

'order-book'(k){
 const {view,panel}=k.split();let bids,asks,last,value,cash,held,log,time,mine,id=0
 const c=k.canvas(view,680,230,'The last price over time.',pen=>{const p=log.slice(-200),lo=Math.min(...p)-.2,hi=Math.max(...p)+.2,[X,Y]=k.axes(pen,{x0:Math.max(0,log.length-200),x1:Math.max(20,log.length),y0:lo,y1:hi,w:680,h:230,left:76,xname:'Orders so far',yname:'Price ($)',digits:2});const o=log.length-p.length;k.line(pen,p.map((v,i)=>[X(o+i),Y(v)]),k.color('red'),2.5)}),table=k.add(view,'div')
 const size=k.slider(panel,'Shares',10,1000,10,100),limit=k.slider(panel,'Your price limit ($)',90,110,.1,100,null,v=>k.round(v,2)),row=k.row(panel)
 k.button(row,'Buy now',()=>trade(1,0));k.button(row,'Sell now',()=>trade(-1,0));k.button(row,'Queue to buy',()=>trade(1,limit.value));k.button(row,'Queue to sell',()=>trade(-1,limit.value))
 const row2=k.row(panel);let wait=0;const run=k.player(row2,dt=>{wait+=dt;if(wait>.12){wait=0;crowd();show()}},'Open the market');k.button(row2,'Start over',()=>{run.stop();fresh()});const box=k.status(panel),news=k.status(panel,'Buying now takes the cheapest offers first. Queueing waits for somebody to accept your price.')
 const cent=v=>Math.round(v*100)/100
 function put(side,price,n,me){price=cent(price);const book=side>0?asks:bids,own=side>0?bids:asks,start=n;let paid=0
  while(n>0&&book.length&&(side>0?book[0].p<=price:book[0].p>=price)){const o=book[0],q=Math.min(n,o.n);if(o.me&&me){book.shift();mine--;continue}n-=q;o.n-=q;paid+=q*o.p;last=o.p;if(o.me){held-=side*q;cash+=side*q*o.p;news.innerHTML='Your queued order traded <b>'+q+'</b> shares at $'+k.round(o.p,2)+'.'}if(o.n<=0){if(o.me)mine--;book.shift()}}
  if(me){held+=side*(start-n);cash-=side*paid}if(n>0&&Number.isFinite(price)&&price>0&&price<1e6){own.push({p:price,n,me,id:id++,t:time});own.sort((a,b)=>side>0?b.p-a.p||a.id-b.id:a.p-b.p||a.id-b.id);if(me)mine++}return {done:start-n,paid}}
 const g=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.2832*Math.random())
 function crowd(){time++;value+=g()*.045;const s=Math.random()<.5?1:-1,n=10*(1+(Math.random()*12|0));const view=value+g()*.35;if(Math.random()<.28)put(s,s>0?view+.5:view-.5,n);else put(s,view-s*(.08+Math.abs(g())*.5),n);for(const b of [bids,asks])for(let i=b.length-1;i>=0;i--)if(!b[i].me&&(time-b[i].t>130||Math.random()<.004))b.splice(i,1);log.push(last)}
 function trade(s,p){const quote=s>0?asks[0]?.p:bids[0]?.p,want=size.value;if(s>0&&cash<want*(p||quote||0)){news.innerHTML='<b>You do not have enough cash.</b> This market lends no money.';return}if(s<0&&held<want){news.innerHTML='<b>You hold only '+held+' shares.</b> This market does not let you sell what you do not own.';return}
  if(mine>=5&&p){news.textContent='You already have five orders in the queue.';return}
  const r=put(s,p||(s>0?1e9:-1),want,true);log.push(last)
  news.innerHTML=r.done?'You '+(s>0?'bought':'sold')+' <b>'+r.done+'</b> shares at an average of $'+k.round(r.paid/r.done,3)+'. The best price before was $'+k.round(quote,2)+'. '+(r.done>=300?'A large order eats through several rows of the queue, so each row costs you more.':'')+(p&&r.done<want?' The rest waits in the queue.':''):p?'Your order waits in the queue at $'+k.round(p,2)+'.':'Nobody is on the other side.';show()}
 function show(){const level=b=>{const m=new Map();for(const o of b){const q=m.get(o.p)||{n:0,me:false};q.n+=o.n;q.me||=o.me;m.set(o.p,q)}return [...m].slice(0,6)},B=level(bids),A=level(asks),cell=x=>x?'<td>'+(x[1].me?'<b>'+x[1].n+' (you)</b>':x[1].n)+'</td><td>$'+k.round(x[0],2)+'</td>':'<td></td><td></td>'
  table.innerHTML='<table><thead><tr><th>Buyers want</th><th>at</th><th>Sellers offer</th><th>at</th></tr></thead><tbody>'+Array.from({length:6},(_,i)=>'<tr>'+cell(B[i])+cell(A[i])+'</tr>').join('')+'</tbody></table>'
  const worth=cash+held*last+0;box.innerHTML='Last price <b>$'+k.round(last,2)+'</b>. Gap between buyers and sellers: '+(asks[0]&&bids[0]?'$'+k.round(asks[0].p-bids[0].p,2):'none')+'.<br>You have $'+k.commas(cash)+' and '+held+' shares, worth <b>$'+k.commas(worth)+'</b> in all. You began with $60,000.';c.draw()}
 function fresh(){bids=[];asks=[];last=value=100;cash=50000;held=100;time=0;mine=0;log=[];for(let i=0;i<160;i++)crowd();log=log.slice(-60);const add=100*last;cash=60000-add;show()}
 fresh();k.test={trade,crowd,get s(){return {cash,held,bids,asks,last}},size}
},

'bakery'(k){
 const {view,panel}=k.split();let week,cash,fame,rows,over
 const c=k.canvas(view,680,320,'Cash at the end of each week.',pen=>{const pts=[2000,...rows.map(r=>r.cash)],hi=Math.max(4500,...pts)*1.05,lo=Math.min(0,...pts),[X,Y]=k.axes(pen,{x0:0,x1:12,y0:lo,y1:hi,w:680,h:320,xname:'Week',yname:'Cash ($)',digits:0});k.line(pen,[[X(0),Y(4000)],[X(12),Y(4000)]],k.color('neg'),2,[8,6]);k.text(pen,'Twice the start',X(12)-6,Y(4000)-7,k.color('neg'),'right',13);k.line(pen,pts.map((v,i)=>[X(i),Y(v)]),k.color('red'),3);pts.forEach((v,i)=>k.dot(pen,X(i),Y(v),5,k.color('red')))}),table=k.add(view,'div','tableView')
 table.tabIndex=0;table.setAttribute('role','region');table.setAttribute('aria-label','The weeks so far')
 const price=k.slider(panel,'Price of a loaf ($)',2,12,.25,5,()=>plan(),v=>k.round(v,2)),batch=k.slider(panel,'Loaves to bake each week',0,600,10,240,()=>plan()),ads=k.slider(panel,'Advertising ($)',0,500,25,50,()=>plan()),box=k.status(panel),row=k.row(panel),go=k.button(row,'Run the week',()=>step(),true);k.button(row,'Start over',()=>fresh());const say=k.status(panel)
 const RENT=420,FLOUR=1.4,demand=()=>560*Math.exp(-price.value/4.6)*fame*(1+.42*(1-Math.exp(-ads.value/160)))
 function plan(){const cost=batch.value*FLOUR+RENT+ads.value;box.innerHTML='This plan costs <b>$'+k.commas(cost)+'</b>. You must sell '+(price.value*batch.value<cost?'more loaves than you bake to break even, so it loses money.':'<b>'+Math.ceil(cost/price.value)+'</b> loaves to break even.')+(cost>cash?' <b class="simBad">You cannot pay for it.</b>':'');go.disabled=over||cost>cash}
 function step(){const luck=1+.12*Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.2832*Math.random()),want=Math.max(0,Math.round(demand()*luck)),sold=Math.min(want,batch.value),profit=sold*price.value-batch.value*FLOUR-RENT-ads.value;cash+=profit;week++;const lost=want-sold,stale=batch.value-sold;fame=Math.max(.6,Math.min(1.4,fame+(lost>want*.15?-.05:.02)));rows.push({week,want,sold,profit,cash});over=week>=12||cash<RENT
  say.innerHTML='Week '+week+': '+want+' people came and '+sold+' bought. '+(lost?'<b>'+lost+' left with nothing</b>, and some will not return.':stale?'<b>'+stale+' loaves went stale.</b>':'You baked exactly enough.')+' You '+(profit<0?'lost $'+k.commas(-profit):'earned $'+k.commas(profit))+'.'+(over?'<br><b>'+(week<12?'You cannot pay the rent, so the bakery closes.':cash>=4000?'You doubled your money!':cash>=2000?'The season is over and you kept your money.':'The season is over and you lost money.')+'</b>':'');show()}
 function show(){table.innerHTML=rows.length?'<table><thead><tr><th>Week</th><th>Came</th><th>Sold</th><th>Profit</th><th>Cash</th></tr></thead><tbody>'+rows.slice().reverse().map(r=>'<tr><td>'+r.week+'</td><td>'+r.want+'</td><td>'+r.sold+'</td><td>'+(r.profit<0?'−':'')+'$'+k.commas(Math.abs(r.profit))+'</td><td>'+(r.cash<0?'−':'')+'$'+k.commas(Math.abs(r.cash))+'</td></tr>').join('')+'</tbody></table>':'';plan();c.draw()}
 function fresh(){week=0;cash=2000;fame=1;rows=[];over=false;say.textContent='Rent is $420 a week, and a loaf costs $1.40 to bake.';show()}
 fresh();k.test={demand,step,price,batch,ads,get cash(){return cash}}
}
}
