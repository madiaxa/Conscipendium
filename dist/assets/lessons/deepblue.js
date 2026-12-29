'use strict';
;(function(){
 // Three moves with three replies each. The numbers say how good the final position is for the reader.
 const orders=[
  ['Best move first',[['A',[5,7,9]],['B',[3,8,6]],['C',[2,4,7]]]],
  ['As they come',[['B',[6,8,3]],['A',[7,5,9]],['C',[7,2,4]]]],
  ['Best move last',[['C',[7,4,2]],['B',[8,6,3]],['A',[9,7,5]]]]
 ]
 // The steps of a search with pruning: which position is looked at, what is known afterward and which ones are skipped.
 function search(tree){
  const steps=[];let best=-Infinity,name=''
  tree.forEach(([move,replies],i)=>{
   let worst=Infinity
   for(let k=0;k<replies.length;k++){
    worst=Math.min(worst,replies[k])
    const cut=worst<=best&&k<replies.length-1,done=k===replies.length-1
    const step={i,k,move,value:replies[k],worst,cut,done,before:best}
    if(!cut&&done&&worst>best){best=worst;name=move}
    step.best=best;step.name=name;steps.push(step)
    if(cut)break
   }
  })
  return steps
 }
 let order=0,at=0
 function tree(){
  const [,moves]=orders[order],steps=search(moves),seen=steps.slice(0,at),now=seen.at(-1),over=at===steps.length
  const X=(i,k)=>62+i*200+k*48,M=i=>110+i*200
  let g='<rect x="290" y="18" width="40" height="34" rx="6" fill="var(--paper)" stroke="var(--ink)" stroke-width="3"/>'+svgTag(344,42,'You choose','muted')
  moves.forEach(([move,replies],i)=>{
   const mine=seen.filter(s=>s.i===i),last=mine.at(-1),closed=last&&(last.cut||last.done),win=over&&steps.at(-1).name===move
   g+=svgSeg(310,52,M(i),126,win?'red':'muted',win?5:2)
   g+='<circle cx="'+M(i)+'" cy="146" r="21" fill="var(--'+(win?'node':'paper')+')" stroke="var(--'+(win?'red':'ink')+')" stroke-width="3"/>'+svgTag(M(i),153,move,'ink','middle')
   if(last)g+=svgTag(M(i)+27,140,(last.cut?'≤ ':closed?'':'≤ ')+last.worst,last.cut?'muted':'red')
   replies.forEach((v,k)=>{
    const looked=mine.some(s=>s.k===k),skipped=!looked&&last?.cut
    g+=svgSeg(M(i),167,X(i,k),226,'line',2)+'<rect x="'+(X(i,k)-20)+'" y="226" width="40" height="40" rx="6" fill="var(--'+(now&&now.i===i&&now.k===k?'node':'paper')+')" stroke="var(--'+(looked?'ink':'line')+')" stroke-width="3"/>'+svgTag(X(i,k),252,looked?v:skipped?'–':'?',looked?'ink':'muted','middle')
   })
  })
  g+=svgTag(310,304,'The opponent chooses the reply','muted','middle')
  $('#dbTree').innerHTML=g;$('#dbNext').disabled=over
  $('#dbTreeRead').textContent=!now?'Nine positions wait below the three moves. None has been looked at.':
   'Position '+at+' is worth '+now.value+'. '+(now.cut?'Move '+now.move+' can no longer beat the '+now.before+' that you already have, so its other replies are skipped.':now.done?(now.best===now.worst&&now.name===now.move?'The worst reply to move '+now.move+' leaves you '+now.worst+', the best so far.':'The worst reply to move '+now.move+' leaves you '+now.worst+', which is no improvement.'):'Move '+now.move+' is worth '+now.worst+' at most.')+(over?' Finished. Move '+now.name+' is worth '+now.best+', and '+at+' of 9 positions were enough.':'')
 }
 bank('#dbOrder',orders.map(o=>o[0]),i=>{order=i;at=0;tree()})
 $('#dbNext').onclick=()=>{if(at<search(orders[order][1]).length)at++;tree()}
 $('#dbReset').onclick=()=>{at=0;tree()}

 // Depth reached in three minutes with 30 moves in each position.
 const plain=n=>Math.log(n)/Math.log(30),perfect=n=>Math.max(plain(n),2*Math.log(n/2)/Math.log(30)),blue=126e6
 let power=5.1,how=1
 const say=n=>n>=1e9?round(n/1e9,1)+' billion':n>=1e6?round(n/1e6,n<1e7?1:0)+' million':commas(+n.toPrecision(2))
 function depth(){
  const v=10**power,X=p=>70+530*(p-3)/7,Y=d=>282-222*d/18,ways=[plain,perfect],name=['Plain search','Perfect order']
  let g=svgTag(12,20,'Depth (plies)','muted')
  for(const d of [0,6,12,18])g+=svgSeg(70,Y(d),600,Y(d),'line',1)+svgTag(60,Y(d)+5,d,'muted','end')
  for(const [p,s] of [[3,'1,000'],[5,'100,000'],[7,'10 million'],[9,'1 billion']])g+=svgSeg(X(p),60,X(p),282,'line',1)+svgTag(X(p),304,s,'muted',p===3?'start':'middle')
  ways.forEach((f,i)=>{const pts=[];for(let p=3;p<=10.001;p+=.25)pts.push(X(p).toFixed(1)+' '+Y(f(180*10**p)).toFixed(1));g+='<path d="M'+pts.join('L')+'" fill="none" stroke="var(--'+(i?'red':'neg')+')" stroke-width="3"'+(i?'':' stroke-dasharray="9 5"')+'/>'+svgTag(X(3)+12,Y(f(180*10**3))+(i?-42:24),name[i],i?'red':'neg')})
  g+='<circle cx="'+X(Math.log10(blue)).toFixed(1)+'" cy="'+Y(12.2).toFixed(1)+'" r="7" fill="none" stroke="var(--ink)" stroke-width="3"/>'+svgTag(X(Math.log10(blue))+14,Y(12.2)+24,'Deep Blue','ink')
  g+='<circle cx="'+X(power).toFixed(1)+'" cy="'+Y(ways[how](180*v)).toFixed(1)+'" r="8" fill="var(--ink)"/>'+svgTag(600,334,'Positions a second','muted','end')
  $('#dbDepth').innerHTML=g
  $('#dbDepthRead').textContent='At '+say(v)+' positions a second, three minutes allow '+say(180*v)+' positions. '+name[how]+' reaches '+round(ways[how](180*v),1)+' plies, about '+round(ways[how](180*v)/2,0)+' moves for each side.'
 }
 range($('#dbSpeed'),'dbSpeedParam0','Positions a second',3,10,.1,power,p=>{power=p;depth()},p=>say(10**p))
 bank('#dbHow',['Plain search','Perfect order'],i=>{how=i;depth()},1)

 // After White's move 45 in the second game of 1997, Black to move.
 const end='1r6/5kp1/RqQb1p1p/1p1PpP2/1Pp1B3/2P4P/6P1/5K2 b - - 14 45',begin='b6e3 c6d6 b8e8 '
 studyChess.mount('dbBoard',[
  ['White keeps the bishop',end,begin+'e4f3 e3c1 f1f2 c1d2 f3e2 d2f4 f2g1 f4c1 g1h2 c1f4 h2h1 f4c1'],
  ['White gives the bishop back',end,begin+'d6d7 e8e7 d7c6 e3e4 d5d6 e4f5 f1g1 e7d7 c6b5']
 ])
})();
