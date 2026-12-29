'use strict';
;(function(){
 // Peers reached by a flooded question when no two paths meet.
 const crowd=50000
 function reach(links,steps){let edge=links,sum=0;for(let i=0;i<steps;i++){sum+=edge;edge*=links-1}return sum}
 sliders('#npFloodVars',[['Connections of each peer',2,8,1,4],['Steps before the question stops (TTL)',1,9,1,7]],(links,steps)=>{
  const X=s=>84+496*s/9,Y=n=>282-222*Math.log10(Math.max(1,n))/5,pts=[]
  let g=svgTag(12,20,'Peers reached','muted')+svgTag(600,334,'Steps','muted','end')
  for(let e=0;e<=4;e++)g+=svgSeg(84,Y(10**e),580,Y(10**e),'line',1)+svgTag(76,Y(10**e)+5,['1','10','100','1,000','10,000'][e],'muted','end')
  g+=svgSeg(84,Y(crowd),580,Y(crowd),'red',2,'7 5')+svgTag(580,Y(crowd)-8,'Everybody, 50,000','red','end')
  for(let s=1;s<=steps;s++)pts.push([X(s),Y(Math.min(crowd,reach(links,s)))])
  for(let s=1;s<=9;s++)g+=svgTag(X(s),306,s,'muted','middle')
  g+='<path d="M'+pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')+'" fill="none" stroke="var(--neg)" stroke-width="3"/>'+pts.map(p=>'<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="5" fill="var(--neg)"/>').join('')
  $('#npFlood').innerHTML=g
  const all=reach(links,steps),n=Math.min(crowd,all),rate=n/600
  $('#npFloodRead').textContent='One question reaches '+(all>=crowd?'all 50,000 peers. The ideal count would pass the size of the network, so many peers get the question more than once.':commas(n)+' peers, '+round(100*n/crowd,n<500?2:1)+'% of the network, with at least as many messages.')+' If every user searches once in ten minutes, each peer receives about '+(rate<1?round(rate,2):round(rate,0))+(rate>=.995&&rate<1.5?' question':' questions')+' a second. A central list needs one question and one answer.'
 })

 // Five well-connected peers and 25 with one or two links. Peers 0 to 4 are the hubs.
 const spots=[],links=[],songs=[7,16,28]
 for(let h=0;h<5;h++){const a=(h*72-90)*Math.PI/180;spots.push([310+100*Math.cos(a),200+72*Math.sin(a)])}
 for(let i=0;i<25;i++){const a=(i*14.4-90-28.8)*Math.PI/180;spots.push([310+270*Math.cos(a),200+168*Math.sin(a)]);links.push([5+i,Math.floor(i/5)])}
 for(const pair of [[0,1],[1,2],[2,3],[3,4],[4,0],[0,2],[1,3],[9,10],[14,15],[19,20],[24,25],[29,5],[6,3],[12,4],[17,0],[22,1],[27,2]])links.push(pair)
 const degree=spots.map((_,i)=>links.filter(l=>l.includes(i)).length)
 let kind=0,hit=0,luck=[8,13,1,21,26]
 const gone=()=>hit===1?luck:hit===2?[0,1,2,3,4]:[]
 // Which remaining peers can find a song within seven steps?
 function finders(out,list,server=true){
  const here=spots.map((_,i)=>i).filter(i=>!out.includes(i)),held=songs.filter(i=>!out.includes(i))
  if(list)return server&&held.length?here:[]
  const far=new Map(held.map(i=>[i,0])),queue=[...held]
  while(queue.length){
   const at=queue.shift()
   if(far.get(at)===7)continue
   for(const l of links)if(l.includes(at)){const to=l[0]===at?l[1]:l[0];if(!out.includes(to)&&!far.has(to)){far.set(to,far.get(at)+1);queue.push(to)}}
  }
  return here.filter(i=>far.has(i))
 }
 function net(){
  const list=kind===0,server=!(list&&hit===3),out=gone(),found=finders(out,list,server)
  let g=''
  if(list){for(let i=0;i<30;i++)if(server&&!out.includes(i))g+=svgSeg(310,200,...spots[i],'line',2)}
  else for(const [a,b] of links)if(!out.includes(a)&&!out.includes(b))g+=svgSeg(...spots[a],...spots[b],'muted',1.5)
  if(list)g+='<rect x="266" y="180" width="88" height="40" rx="6" fill="var(--paper)" stroke="var(--'+(server?'ink':'red')+')" stroke-width="3"'+(server?'':' stroke-dasharray="6 5"')+'/>'+svgTag(310,206,server?'List':'Off',server?'ink':'red','middle')
  spots.forEach(([x,y],i)=>{
   if(out.includes(i)){g+=svgSeg(x-8,y-8,x+8,y+8,'red',3)+svgSeg(x-8,y+8,x+8,y-8,'red',3);return}
   const look='fill="var(--'+(found.includes(i)?'neg':'paper')+')" stroke="var(--neg)" stroke-width="3"'
   g+=songs.includes(i)?'<rect x="'+(x-11).toFixed(1)+'" y="'+(y-11).toFixed(1)+'" width="22" height="22" '+look+'/>':'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="10" '+look+'/>'
  })
  $('#npNet').innerHTML=g
  $('#npNetAgain').disabled=hit!==1
  const left=30-out.length,copies=songs.filter(i=>!out.includes(i)).length
  $('#npNetRead').textContent=found.length+' of '+left+' remaining peers can find the song. '+copies+(copies===1?' copy is':' copies are')+' still there. '+(!list&&hit===3?'This network has no list to switch off, so nothing changes.':list&&hit===3?'Nobody can ask where the copies are.':list?'The list still answers everybody who is connected.':hit===2?'The five best-connected peers held the pieces together.':'')
 }
 bank('#npNetKind',['One central list','No center'],i=>{kind=i;net()})
 bank('#npNetHit',['Nothing','Five by chance','The five best-connected','The central list'],i=>{hit=i;net()})
 $('#npNetAgain').onclick=()=>{const pool=spots.map((_,i)=>i);luck=Array.from({length:5},()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0]);net()}
})();
