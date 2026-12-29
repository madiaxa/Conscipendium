'use strict';
;(function(){
const signedMoney=v=>(v<-.005?'−$':'$')+Math.abs(v).toFixed(2)
// Dinner: pasta costs 10 and is worth 14, lobster costs 30 and is worth 24.
const dinner=(n,lobsters)=>{
 const others=Math.min(lobsters,n-1),rest=30*others+10*(n-1-others)
 return {others,pasta:14-(10+rest)/n,lobster:24-(30+rest)/n}
}
function gainBars(id,rows){
 // Gains and losses on one scale from −20 to 20.
 const X=v=>370+10.5*v
 let g=svgTag(20,24,'Your gain or loss in dollars','muted')
 rows.forEach(([name,v,color],i)=>{const y=44+i*66,a=Math.min(X(0),X(v));g+=svgTag(20,y+30,name,'ink')+'<rect x="'+a.toFixed(1)+'" y="'+y+'" width="'+Math.max(2,Math.abs(X(v)-X(0))).toFixed(1)+'" height="44" fill="var(--'+color+')"/>'+svgTag(v<0?X(0)+12:X(0)-12,y+30,signedMoney(v),'ink',v<0?'start':'end')})
 $(id).innerHTML=g+svgSeg(X(0),36,X(0),166,'ink',2)+svgTag(X(0),194,'0','muted','middle')
}
sliders('#gtBill',[['People at the table',1,12,1,6],['Other people who order lobster',0,11,1,5]],(n,k)=>{
 const d=dinner(n,k),gap=d.lobster-d.pasta
 gainBars('#gtBillPlot',[['Pasta',d.pasta,'neg'],['Lobster',d.lobster,'red']])
 $('#gtBillRead').innerHTML='<b>'+(Math.abs(gap)<.005?'Both dishes are equally good for you.':(gap>0?'Lobster':'Pasta')+' is better for you by '+signedMoney(Math.abs(gap))+'.')+'</b> '+(n===1?'You eat alone and pay for everything yourself.':'With '+d.others+' of the '+(n-1)+(n===2?' other person':' others')+' ordering lobster, pasta leaves you '+signedMoney(d.pasta)+' and lobster '+signedMoney(d.lobster)+'.')+(n>1&&k>n-1?' There '+(n===2?'is only 1 other person':'are only '+(n-1)+' others')+' at this table.':'')
})

// Small games. Payoffs are listed as [row, column] for the cells of a table with two rows and two columns.
const games=[
 ['Two bakeries','North','South',['Keep the price','Cut the price'],['Keep the price','Cut the price'],[[[3,3],[0,5]],[[5,0],[1,1]]]],
 ['Two friends','Ana','Ben',['Station','Museum'],['Station','Museum'],[[[2,2],[0,0]],[[0,0],[2,2]]]],
 ['Two hunters','First','Second',['Stag','Hare'],['Stag','Hare'],[[[4,4],[0,3]],[[3,0],[3,3]]]],
 ['Two drivers','First','Second',['Give way','Drive on'],['Give way','Drive on'],[[[3,3],[2,4]],[[4,2],[0,0]]]],
 ['Two spies','Seeker','Hider',['Left door','Right door'],['Left door','Right door'],[[[1,0],[0,1]],[[0,1],[1,0]]]]]
let game=0,row=0,col=0
const moves=(g,i,j)=>{const p=games[g][5];return [p[1-i][j][0]>p[i][j][0],p[i][1-j][1]>p[i][j][1]]}
const stable=g=>[0,1].flatMap(i=>[0,1].map(j=>[i,j])).filter(([i,j])=>!moves(g,i,j).some(Boolean))
function drawCell(){
 const [,rowName,colName,rows,cols,pay]=games[game],X=j=>180+j*215,Y=i=>70+i*130,[up,side]=moves(game,row,col)
 let g=svgTag(X(0)+100,56,cols[0],'ink','middle')+svgTag(X(1)+100,56,cols[1],'ink','middle')+svgTag(395,24,colName,'muted','middle')+svgTag(12,24,rowName,'muted')
 for(let i=0;i<2;i++){
  g+=svgTag(12,Y(i)+66,rows[i],'ink')
  for(let j=0;j<2;j++){const on=i===row&&j===col;g+='<rect x="'+X(j)+'" y="'+Y(i)+'" width="200" height="115" rx="7" fill="var(--'+(on?'tint':'paper')+')" stroke="var(--'+(on?'red':'line')+')" stroke-width="'+(on?3:1.5)+'"/>'+svgTag(X(j)+100,Y(i)+64,pay[i][j].join(' , '),'ink','middle')}
 }
 const x=X(col)+30,y=Y(row)+(row?28:88),cx=X(col)+(col?26:174),cy=Y(row)+(row?95:22)
 if(up)g+=svgArrow(x,y,x,Y(1-row)+(row?88:28),'red',4)
 if(side)g+=svgArrow(cx,cy,X(1-col)+(col?174:26),cy,'neg',4)
 $('#gtCell').innerHTML=g+svgTag(12,342,'First number: '+rowName+'. Second: '+colName+'.','muted')
 $('#gtCellRead').innerHTML=!up&&!side?'<b>This cell is an equilibrium.</b> Neither '+rowName+' nor '+colName+' gains by changing alone.':'<b>This cell does not last.</b> '+[up&&rowName+' would rather choose “'+rows[1-row]+'” and get '+pay[1-row][col][0]+' instead of '+pay[row][col][0]+'.',side&&colName+' would rather choose “'+cols[1-col]+'” and get '+pay[row][1-col][1]+' instead of '+pay[row][col][1]+'.'].filter(Boolean).join(' ')
}
bank('#gtGame',games.map(g=>g[0]),i=>{
 game=i;row=col=0
 const g=games[i]
 $('#gtRowName').textContent=g[1]+' chooses the row';$('#gtColName').textContent=g[2]+' chooses the column'
 bank('#gtRow',g[3],k=>{row=k;drawCell()});bank('#gtCol',g[4],k=>{col=k;drawCell()})
})

// Penalties: scoring rates in percent, from the table in the text.
const scored=p=>({natural:p*89.4+(1-p)*70.4,other:p*64+(1-p)*90.7})
sliders('#gtKick',[['Kicks to the less natural side (%)',0,100,1,0]],v=>{
 const p=v/100,r=scored(p),low=Math.min(r.natural,r.other),even=Math.abs(r.natural-r.other)<.6
 plotChart('#gtKickPlot',[['keeper natural',[[0,70.4],[100,89.4]],'red'],['keeper other',[[0,90.7],[100,64]],'neg']],[0,100,60,100],'Kicks to the less natural side (%)','Scored (%)',[[v,low,'','ink']])
 $('#gtKickRead').innerHTML='<b>A clever keeper holds you to '+round(low,1)+'%.</b> '+(even?'Both dives now give almost the same result, so the keeper has no better side.':'The keeper dives to '+(r.natural<r.other?'your natural side':'the other side')+'. Against the wrong dive you would score '+round(Math.max(r.natural,r.other),1)+'%.')
})

// Fifteen counters. The page always leaves a multiple of four if it can.
let left=15,hint=false,over=''
const reply=n=>n%4||1
function drawTake(text){
 let g=''
 for(let i=0;i<15;i++){const aim=hint&&(i+1)%4===0;g+='<circle cx="'+(34+i*39.4).toFixed(1)+'" cy="34" r="15" fill="var(--'+(i<left?'red':'paper')+')" stroke="var(--'+(i<left?'red':'line')+')" stroke-width="2"/>'+(aim?svgTag(34+i*39.4,80,i+1,'ink','middle'):'')}
 $('#gtTakePlot').innerHTML=g
 $('#gtTakeRead').innerHTML=text
}
function take(k){
 if(over||left<k){drawTake('<b>'+(over||'There '+(left===1?'is 1 counter':'are only '+left+' counters')+' left.')+'</b> '+(over?'Press “Start again” for a new game.':'Take fewer.'));return}
 left-=k
 if(!left){over='You took the last counter and won.';drawTake('<b>'+over+'</b> You left a multiple of four each time.');return}
 const r=Math.min(left,reply(left));left-=r
 if(!left){over='The opponent took the last '+(r===1?'counter':r+' counters')+' and won.';drawTake('<b>'+over+'</b> Start again and look for the numbers that you must hand over.');return}
 drawTake('<b>'+left+(left===1?' counter is':' counters are')+' left, and it is your turn.</b> You took '+k+' and the opponent took '+r+'.')
}
const fresh=()=>{left=15;over='';drawTake('<b>15 counters are left, and it is your turn.</b> Take one, two or three.')}
$('#gtTakePick').innerHTML=[1,2,3].map(k=>'<button type="button">Take '+k+'</button>').join('')
$$('#gtTakePick button').forEach((b,i)=>b.onclick=()=>take(i+1))
$('#gtTakeAgain').onclick=fresh
$('#gtTakeHint').onclick=()=>{hint=!hint;$('#gtTakeHint').textContent=hint?'Hide the numbers':'Mark the numbers to aim for';drawTake($('#gtTakeRead').innerHTML)}
fresh()

// Two long bars on one scale.
function longBars(id,title,rows,top,unit=''){
 let g=svgTag(20,24,title,'muted')
 rows.forEach(([name,v,color],i)=>{const y=62+i*70,w=Math.max(2,570*v/top);g+=svgTag(20,y-8,name+': '+round(v,1)+unit,'ink')+'<rect x="20" y="'+y+'" width="'+w.toFixed(1)+'" height="32" fill="var(--'+color+')"/>'})
 $(id).innerHTML=g
}
// R = 3 and P = 1. The partner never forgives.
sliders('#gtFuture',[['Chance of another round (%)',0,95,1,80],['Points for a lone betrayer',4,8,.5,5]],(c,t)=>{
 const w=c/100,kind=3/(1-w),cheat=t+w/(1-w),least=100*(t-3)/(t-1),d=kind-cheat
 longBars('#gtFuturePlot','Expected points in the whole game',[['Cooperate always',kind,'neg'],['Betray from the start',cheat,'red']],Math.max(20,kind,cheat))
 $('#gtFutureRead').innerHTML='<b>'+(Math.abs(d)<.01?'Both plans are worth the same.':(d>0?'Cooperation':'Betrayal')+' is worth more by '+round(Math.abs(d),1)+' points.')+'</b> About '+round(1/(1-w),1)+' rounds are expected. With this temptation, cooperation needs a chance of at least '+round(least,0)+'%.'
})

// An auction for an object worth 60. The rival wins a tie.
let second=true,bid=60,rival=50
const profit=(b,r)=>b>r?60-(second?r:b):0
function drawBid(){
 const X=v=>30+5.6*v,p=profit(bid,rival),honest=profit(60,rival)
 const mark=(v,name,y,c)=>svgSeg(X(v),75,X(v),y<75?y+6:y-18,c,3)+'<circle cx="'+X(v).toFixed(1)+'" cy="75" r="7" fill="var(--'+c+')"/>'+svgTag(Math.min(540,Math.max(70,X(v))),y,name+' '+v,c,'middle')
 $('#gtBidPlot').innerHTML=svgSeg(30,75,590,75,'muted',2)+mark(60,'value',24,'ink')+mark(rival,'rival',146,'neg')+mark(bid,'bid',118,'red')
 $('#gtBidRead').innerHTML='<b>'+(bid>rival?'You win and pay $'+(second?rival:bid)+'. Your gain is '+(p<0?'−$'+-p:'$'+p)+'.':'You do not win. Your gain is $0.')+'</b> An honest bid of $60 would give '+(honest<0?'−$'+-honest:'$'+honest)+'.'+(p>honest?' Under this rule it pays to bid less than the truth.':p<honest?' Your bid costs you $'+(honest-p)+'.':' You cannot do better than that here'+(second?'.':' unless you guess the rival’s bid.'))
}
sliders('#gtBid',[['Your bid ($)',0,100,1,60],['Highest rival bid ($)',0,100,1,50]],(b,r)=>{bid=b;rival=r;drawBid()})
bank('#gtBidRule',['Winner pays the second-highest bid','Winner pays their own bid'],i=>{second=!i;drawBid()})

// The ultimatum game with an invented curve of acceptance.
const accept=o=>1/(1+Math.exp(-(o-25)/5)),kept=o=>(100-o)*accept(o)
sliders('#gtOffer',[['Offer out of $100',0,60,1,1]],o=>{
 plotChart('#gtOfferPlot',[['average kept',Array.from({length:61},(_,i)=>[i,kept(i)]),'red']],[0,60,0,80],'Offer ($)','First player keeps ($)',[[o,kept(o),'','ink']])
 $('#gtOfferRead').innerHTML='<b>An offer of $'+o+' is accepted in '+round(100*accept(o),0)+'% of cases.</b> The first player keeps $'+(100-o)+' if it is accepted, and $'+round(kept(o),1)+' on average.'
})
})();
