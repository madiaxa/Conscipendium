'use strict';
;(function(){
 // Share of black moths after n generations. Black is dominant and q is the share of pale copies. The cost falls on one form.
 function share(start,cost,years,onBlack){
  let q=Math.sqrt(1-start)
  for(let i=0;i<years;i++){
   const p=1-q,black=onBlack?1-cost:1,pale=onBlack?1:1-cost
   q=(q*q*pale+p*q*black)/((1-q*q)*black+q*q*pale)
  }
  return 1-q*q
 }
 const changes=[
  {from:1960,to:1994,start:.942,end:.187,onBlack:true,near:2.5,place:'At Caldy Common'},
  {from:1848,to:1895,start:.001,end:.98,onBlack:false,near:.5,place:'In Manchester'}
 ]
 let which=0,cost=5
 function draw(){
  const c=changes[which],pts=[],years=c.to-c.from
  for(let i=0;i<=years;i++)pts.push([c.from+i,100*share(c.start,cost/100,i,c.onBlack)])
  const last=pts[pts.length-1][1],real=100*c.end,close=Math.abs(last-real)<c.near
  // Whole years on the scale, so the last year has a little room beside it.
  plotChart('#pmPlot',[['',pts,'neg']],[c.from,c.from+(which?48:40),0,100],'Year','Black moths (%)',[[c.from,100*c.start,'','ink'],[c.to,real,round(real,1)+'% counted','ink']])
  $$('#pmPlot text').forEach(t=>{if(/^[12],\d{3}$/.test(t.textContent))t.textContent=t.textContent.replace(',','')})
  $('#pmRead').textContent=c.place+', a cost of '+cost+'% for the '+(c.onBlack?'black':'pale')+' form gives '+round(last,1)+'% black moths in '+c.to+'. The count was '+round(real,1)+'%. '+(close?'This cost fits.':(last>real)===c.onBlack?'The selection in the model is too weak.':'The selection in the model is too strong.')
 }
 range($('#pmCost'),'pmCostParam0','Cost of the wrong color in each generation (%)',0,40,1,5,v=>{cost=v;draw()})
 bank('#pmWhich',['The fall near Liverpool','The rise in Manchester'],i=>{which=i;draw()})

 // Two sets of counts: [name, group A, hits in A, group B, hits in B, what a hit is].
 const sets=[
  {black:[447,123],pale:[137,18],hit:'caught again',size:30},
  {black:[342,100],pale:[4522,963],hit:'gone by mid-morning',size:12}
 ]
 let set=0
 const gap=(k,s)=>100*(k/s.black[0]-(s.black[1]+s.pale[1]-k)/s.pale[0])
 // Deal the hits to the black form by chance, without replacement.
 function deal(s){
  let cards=s.black[0]+s.pale[0],hits=s.black[1]+s.pale[1],k=0
  for(let i=0;i<s.black[0];i++){if(Math.random()*cards<hits){k++;hits--}cards--}
  return k
 }
 function luck(){
  const s=sets[set],real=gap(s.black[1],s),runs=Array.from({length:1000},()=>gap(deal(s),s))
  const edge=s.size,bins=24,wide=2*edge/bins,tall=new Array(bins).fill(0)
  runs.forEach(d=>tall[Math.min(bins-1,Math.max(0,Math.floor((d+edge)/wide)))]++)
  const top=Math.max(...tall),X=d=>60+500*(d+edge)/(2*edge),Y=n=>270-200*n/top
  let g=svgTag(12,20,'Number of shuffles','muted')
  tall.forEach((n,i)=>{if(n)g+='<rect x="'+(X(-edge+i*wide)+1).toFixed(1)+'" y="'+Y(n).toFixed(1)+'" width="'+(500/bins-2).toFixed(1)+'" height="'+(270-Y(n)).toFixed(1)+'" fill="var(--neg)"/>'})
  g+=svgSeg(60,270,560,270,'ink',1.5)
  for(const d of [-edge,0,edge])g+=svgTag(X(d),296,(d>0?'+':d<0?'−':'')+Math.abs(d),'muted','middle')
  g+=svgSeg(X(real),52,X(real),270,'red',3,'7 5')+svgTag(X(real)-8,66,'Real','red','end')+svgTag(600,326,'Black minus pale (percentage points)','muted','end')
  $('#pmLuck').innerHTML=g
  const far=runs.filter(d=>Math.abs(d)>=Math.abs(real)-1e-9).length
  $('#pmLuckRead').textContent='Of the black moths '+round(100*s.black[1]/s.black[0],1)+'% were '+s.hit+', and of the pale ones '+round(100*s.pale[1]/s.pale[0],1)+'%. The real difference is '+round(real,1)+' points. A difference at least as large appeared in '+far+' of 1,000 shuffles.'
 }
 bank('#pmSet',['Birmingham, 1953','Cambridge, 2002 to 2007'],i=>{set=i;luck()})
 $('#pmShuffle').onclick=luck
})();
