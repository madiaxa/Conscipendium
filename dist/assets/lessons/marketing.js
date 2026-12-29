'use strict';
;(function(){
 // A small repeatable random source, so that a model can be replayed and tested.
 function chance(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
 const money=n=>(n<0?'−':'')+'$'+Math.abs(n).toFixed(2)

 // Shoppers gather in two groups. Nobody wants a dear product that takes no effort, or a cheap and troublesome one.
 const shoppers=(()=>{
  const r=chance(12),out=[],bell=()=>(r()+r()+r()+r()-2)/2
  const near=(x,y,s,n)=>{while(n--)out.push([Math.max(2,Math.min(98,x+bell()*s)),Math.max(2,Math.min(98,y+bell()*s))])}
  near(34,30,46,70);near(68,68,40,50)
  return out
 })()
 const rivals=[['Brite',30,24],['Homely',46,34],['Verdura',86,56]]
 function pickShop(x,y){
  const brands=[['Tidewell',x,y],...rivals],count=brands.map(()=>0),who=[]
  for(const [a,b] of shoppers){
   let best=-1,far=26
   brands.forEach(([,u,v],i)=>{const d=Math.hypot(a-u,b-v);if(d<far){far=d;best=i}})
   if(best>=0)count[best]++
   who.push(best)
  }
  return {brands,count,who}
 }
 sliders('#mkMapVars',[['Price, from cheap to dear',0,100,1,64],['Effort, from none to a lot',0,100,1,22]],(x,y)=>{
  const {brands,count,who}=pickShop(x,y),X=v=>70+5.1*v,Y=v=>330-2.9*v
  let g='<rect x="70" y="40" width="510" height="290" fill="var(--soft)" stroke="var(--line)"/>'+svgTag(12,24,'Effort it takes','muted')+svgTag(580,364,'Price →','muted','end')
  shoppers.forEach(([a,b],i)=>g+='<circle cx="'+X(a).toFixed(1)+'" cy="'+Y(b).toFixed(1)+'" r="4.5" fill="var(--'+(who[i]===0?'red':'muted')+')" opacity="'+(who[i]<0?.3:.8)+'"/>')
  brands.slice(1).forEach(([n,a,b])=>g+='<rect x="'+(X(a)-7)+'" y="'+(Y(b)-7)+'" width="14" height="14" fill="var(--neg)" stroke="var(--paper)" stroke-width="2"/>'+svgTag(X(a)+12,Y(b)+5,n,'neg'))
  g+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="10" fill="none" stroke="var(--red)" stroke-width="4"/>'+svgTag(X(x),Y(y)+(y>92||brands.slice(1).some(([,a,b])=>a-x>-26&&a-x<16&&Math.abs(Y(b)-Y(y)+23)<26)?32:-18),'Tidewell','red',x>88?'end':x<10?'start':'middle')
  $('#mkMap').innerHTML=g
  $('#mkMapRead').textContent='Tidewell wins '+count[0]+' of 120 shoppers. '+rivals.map((b,i)=>b[0]+' has '+count[i+1]).join(', ')+'. '+who.filter(k=>k<0).length+' buy none of these. '+(count[0]<6?'This corner is empty for a reason.':count[0]>=45?'You are the nearest choice for a large group that nobody served well.':'')
 })

 sliders('#mkWorthVars',[['Price of a refill ($)',5,20,.5,8],['Cost of a refill ($)',1,15,.5,5],['Repeat rate (%)',0,90,5,60],['Spent to win a customer ($)',0,40,1,6]],(p,c,r,a)=>{
  const m=p-c,n=1/(1-r/100),v=m*n
  $('#mkWorthRead').textContent='Margin per refill '+money(m)+'. Purchases per customer '+round(n,2)+'. Lifetime value '+money(v)+'. '+(m<=0?'Every sale loses money or breaks even, so no amount of advertising can help.':Math.abs(v-a)<.005?'The customer exactly pays for the advertising.':v>a?'Each new customer leaves '+money(v-a)+' after advertising.':'Each new customer costs '+money(a-v)+' more than they bring.')
 })

 // The Bass model, one year at a time.
 function bass(p,q,M,years){
  let N=0;const out=[]
  for(let t=1;t<=years;t++){const add=Math.min(M-N,(p+q*N/M)*(M-N));N+=add;out.push([t,add,N])}
  return out
 }
 sliders('#mkBassVars',[['Outside influence p',0,.2,.01,.03],['Imitation q',0,.8,.02,.38]],(p,q)=>{
  const run=bass(p,q,10000,20),top=run.reduce((a,b)=>b[1]>a[1]?b:a)
  plotChart('#mkBass',[['New this year',run.map(r=>[r[0],r[1]]),'red']],[0,20,0,Math.max(400,Math.ceil(top[1]/400)*400)],'Year','Households',top[1]>0?[[top[0],top[1],'best year','ink']]:[])
  $('#mkBassRead').textContent=p===0?'With no outside influence nobody is ever first, so there is nothing to imitate and nothing happens.':'The best year is year '+top[0]+', with '+commas(top[1])+' new households. After 20 years '+commas(run[19][2])+' of 10,000 have adopted.'+(q===0?' Without imitation, sales fall from the first year on.':'')
 })

 // Forty people with four friends each.
 const people=40
 function friends(kind){
  const near=Array.from({length:people},(_,i)=>new Set([1,2,-1,-2].map(d=>(i+d+people)%people)))
  if(kind===0)return near
  const r=chance(5)
  // Swap the ends of two links again and again. Everyone keeps exactly four friends.
  for(let k=0;k<900;k++){
   const a=Math.floor(r()*people),c=Math.floor(r()*people),b=[...near[a]][Math.floor(r()*4)],d=[...near[c]][Math.floor(r()*4)]
   if(new Set([a,b,c,d]).size<4||near[a].has(d)||near[c].has(b))continue
   near[a].delete(b);near[b].delete(a);near[c].delete(d);near[d].delete(c)
   near[a].add(d);near[d].add(a);near[c].add(b);near[b].add(c)
  }
  return near
 }
 let net=friends(0),need=1,joined,week
 function startNet(){joined=new Set([0,[...net[0]][0]]);week=0;drawNet()}
 function spread(){
  const add=[]
  for(let i=0;i<people;i++)if(!joined.has(i)&&[...net[i]].filter(k=>joined.has(k)).length>=need)add.push(i)
  add.forEach(i=>joined.add(i));if(add.length)week++
  return add.length
 }
 function drawNet(){
  const at=i=>[310+185*Math.sin(2*Math.PI*i/people),210-185*Math.cos(2*Math.PI*i/people)]
  let g=''
  net.forEach((set,i)=>set.forEach(k=>{if(k>i){const a=at(i),b=at(k),on=joined.has(i)&&joined.has(k);const bend=Math.min(k-i,people-k+i)===2?.8:1,mx=310+((a[0]+b[0])/2-310)*bend,my=210+((a[1]+b[1])/2-210)*bend;g+='<path d="M'+a.map(v=>v.toFixed(1)).join(' ')+'Q'+mx.toFixed(1)+' '+my.toFixed(1)+' '+b.map(v=>v.toFixed(1)).join(' ')+'" fill="none" stroke="var(--'+(on?'red':'muted')+')" stroke-width="'+(on?2.5:1)+'"/>'}}))
  for(let i=0;i<people;i++){const [x,y]=at(i),on=joined.has(i);g+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(on?10:7)+'" fill="var(--'+(on?'red':'paper')+')" stroke="var(--'+(on?'red':'muted')+')" stroke-width="2"/>'}
  $('#mkNet').innerHTML=g+'<rect x="262" y="182" width="96" height="58" rx="8" fill="var(--paper)"/>'+svgTag(310,206,joined.size+' of 40','ink','middle')+svgTag(310,230,'week '+week,'muted','middle')
  $('#mkNetRead').textContent=week===0?'Two friends have bought. Press “Next week” and watch who follows.':joined.size===people?'Everyone has joined after '+week+(week===1?' week.':' weeks.'):joined.size+' of 40 have joined after '+week+(week===1?' week.':' weeks.')
 }
 bank('#mkNetKind',['Close neighborhood','All over town'],i=>{net=friends(i);startNet()})
 bank('#mkNetNeed',['one friend has','two friends have'],i=>{need=i+1;startNet()})
 $('#mkNetStep').onclick=()=>{const n=spread();drawNet();if(!n&&joined.size<people)$('#mkNetRead').textContent='The spread has stopped at '+joined.size+' of 40 after '+week+(week===1?' week':' weeks')+'. Nobody else has enough friends who joined.'}
 $('#mkNetReset').onclick=startNet

 function worlds(follow,seed){
  const r=chance(seed),out=[]
  for(let w=0;w<8;w++){
   const count=Array(12).fill(0)
   for(let n=0;n<400;n++){
    let k=Math.floor(r()*12)
    if(n&&r()<follow){let t=r()*n;k=0;while(k<11&&(t-=count[k])>=0)k++}
    count[k]++
   }
   const top=Math.max(...count);out.push([count.indexOf(top)+1,top/4])
  }
  return out
 }
 let luckSeed=3,follow=0
 function drawLuck(){
  const res=worlds(follow/100,luckSeed),Y=v=>270-2.2*v
  let g=svgTag(12,24,'Share of the winning song (%)','muted')
  for(const v of [0,25,50,75,100])g+=svgSeg(60,Y(v),600,Y(v),'line',1)+svgTag(52,Y(v)+5,v,'muted','end')
  res.forEach(([song,share],i)=>{const x=74+66*i;g+='<rect x="'+x+'" y="'+Y(share).toFixed(1)+'" width="44" height="'+(2.2*share).toFixed(1)+'" fill="var(--red)"/>'+svgTag(x+22,Y(share)-7,Math.round(share),'ink','middle')+svgTag(x+22,293,'no. '+song,'ink','middle')})
  $('#mkLuck').innerHTML=g+svgTag(600,320,'Number of the winning song in each world','muted','end')
  const wins=new Set(res.map(x=>x[0])).size,mean=res.reduce((a,b)=>a+b[1],0)/8
  $('#mkLuckRead').textContent='An equal split would give each song 8.3%. The winners have '+round(mean,1)+'% on average. '+wins+' different songs won in the eight worlds, although all are equally good.'
 }
 sliders('#mkLuckVars',[['Chance that a listener follows the counts (%)',0,95,5,0]],v=>{follow=v;drawLuck()})
 $('#mkLuckNew').onclick=()=>{luckSeed++;drawLuck()}

 const kinds=['Search','Television or video','Posters nearby','Email to customers','Demonstration']
 askSeries('mkRoad',[
  ['People already type “emergency plumber” at two in the morning. You are a plumber.',0,'The demand exists at this moment. You only need to be there when it is typed.'],
  ['You sell a stain remover that works so well that nobody believes it.',4,'Disbelief is the obstacle, and seeing it work removes it. A good video of a demonstration can later show it to more people.'],
  ['Everybody in the country should learn that your old, well-known drink now comes without sugar.',1,'The news is simple and concerns nearly everyone, so broad reach is not wasted. The brand is known. The news is not.'],
  ['Your bakery has a new sandwich, and 3,000 people walk past the corner on their way to work.',2,'A short message, seen daily, a few steps from the place where people can act on it.'],
  ['Four hundred people bought a bicycle from you last year. A yearly check would do them good.',3,'You know who they are and what they own. No other road reaches exactly these people for almost nothing. Ask for permission when they buy.']
 ],kinds,'What does the situation call for?')

 sliders('#mkFunnelVars',[['Budget ($)',50,2000,50,400],['Price for 1,000 showings ($)',2,40,1,8],['Click-through rate (%)',.1,5,.1,1],['Conversion rate (%)',.5,20,.5,3]],(b,cpm,ctr,cvr)=>{
  const shows=b/cpm*1000,clicks=shows*ctr/100,buy=clicks*cvr/100,each=b/buy,rows=[['Showings',shows,'neg'],['Clicks',clicks,'neg'],['Customers',buy,'red']]
  $('#mkFunnel').innerHTML=rows.map(([n,v,c],i)=>{const w=Math.max(4,375*Math.log10(1+v)/6.1),y=20+76*i;return svgTag(120,y+32,n,'ink','end')+'<rect x="134" y="'+y+'" width="'+w.toFixed(1)+'" height="48" rx="4" fill="var(--'+c+')" opacity=".8"/>'+svgTag(134+w+10,y+31,v>=20?commas(v):round(v,1),'ink')}).join('')
  $('#mkFunnelRead').textContent='One click costs '+money(b/clicks)+'. One customer costs '+money(each)+'. '+(each<=7.5?'That is within the $7.50 a customer is worth.':'That is '+money(each-7.5)+' more than the $7.50 a customer is worth.')+' The bars are shortened so that small numbers stay visible. Each equal step in length means multiplying.'
 })

 sliders('#mkBidVars',[['Your highest bid for a click ($)',.1,6,.1,2],['Quality of your advertisement (1 to 10)',1,10,1,4]],(bid,q)=>{
  const all=[['You',bid,q],['Megaclean',4,3],['Sudsy',1.5,6]].map(([n,b,k])=>({n,b,k,s:b*k})).sort((a,b)=>b.s-a.s||(a.n==='You'?1:-1)),pay=i=>i<2?Math.min(all[i].b,all[i+1].s/all[i].k+.01):.1
  $('#mkBidTable').innerHTML='<thead><tr><th>Place</th><th>Advertiser</th><th>Bid</th><th>Quality</th><th>Score</th><th>Pays per click</th></tr></thead><tbody>'+all.map((a,i)=>'<tr><td>'+(i+1)+'</td><td>'+(a.n==='You'?'<strong>You</strong>':a.n)+'</td><td>'+money(a.b)+'</td><td>'+a.k+'</td><td>'+round(a.s,1)+'</td><td>'+(i?'':money(pay(0)))+'</td></tr>').join('')+'</tbody>'
  $('#mkBidRead').textContent=all[0].n==='You'?'You take the first place and pay '+money(pay(0))+' for a click, although you were ready to pay '+money(bid)+'.':'First place goes to '+all[0].n+'. To win with a quality of '+q+', you would have to bid more than '+money(all[0].s/q)+'.'
 })

 askSeries('mkCopy',[
  ['A poster for Tidewell at the market',1,'It makes one point, in words anyone would use, and it can be checked. The others are vague or try to say everything.',['Experience a new dimension of clean','Your last dish soap bottle. Refill it at stall 14.','Concentrated, vegan, local, fragrance-free, refillable, award-winning and affordable']],
  ['A headline for an online course in bookkeeping',2,'It names the reader’s situation and the result. The first boasts, and the second describes the course from the teacher’s side.',['The number one course for ambitious professionals','Twelve modules on double-entry bookkeeping','Do your own books by April, in 20 minutes a day']],
  ['Proof that a backpack keeps water out',0,'A picture of a severe test lets people judge for themselves. Adjectives and unnamed experts ask them to trust you.',['A photo of the pack after an hour under a waterfall, with a dry book inside','“Extremely water-resistant”','“Experts agree that it is the best”']],
  ['The last line of an email about a repair day',1,'A single next step with a place and a time. Three choices make people postpone all three.',['Find out more, follow us, or call for details','Bring one broken lamp to the library on Saturday between 10 and 2.','We look forward to a sustainable future together']]
 ],null,'Which version would work best on a stranger?')

 // One fifth of the people are eager. Reported lift compares those who saw the message with those who did not.
 function reading(seenEager,seenOther,lift){
  const E=2000,O=8000,g=1+lift/100,a=E*seenEager/100,b=O*seenOther/100
  const seen=(a*.1*g+b*.01*g)/(a+b),not=((E-a)*.1+(O-b)*.01)/(E-a+O-b)
  return {seen,not,naive:100*(seen/not-1)}
 }
 sliders('#mkLiftVars',[['Eager shoppers who see it (%)',5,95,5,80],['Others who see it (%)',5,95,5,20],['True effect of the advertisement (%)',0,50,1,5]],(e,o,l)=>{
  const r=reading(e,o,l),big=Math.max(100,Math.ceil(Math.abs(r.naive)/100)*100),X=v=>250+320*Math.max(0,v)/big
  $('#mkLift').innerHTML=[['Simple comparison',r.naive,'neg',26],['Random holdout',l,'red',96]].map(([n,v,c,y])=>svgTag(236,y+31,n,'ink','end')+'<rect x="250" y="'+y+'" width="'+Math.max(2,X(v)-250).toFixed(1)+'" height="46" rx="4" fill="var(--'+c+')"/>'+svgTag(X(v)+(X(v)>520?-10:10),y+(X(v)>520?-6:31),round(v,0)+'%','ink',X(v)>520?'end':'start')).join('')+svgSeg(250,14,250,156,'ink',2)+svgTag(250,178,'0','muted','middle')+svgTag(570,178,big+'%','muted','middle')
  $('#mkLiftRead').textContent='Of those who saw it, '+round(100*r.seen,2)+'% bought. Of those who did not, '+round(100*r.not,2)+'% did. A simple comparison reports an effect of '+round(r.naive,0)+'%. The true effect is '+l+'%.'+(e===o?' The groups are alike, so both readings agree.':r.naive>l+20?' Most of the reported effect is the choice of audience.':'')
 })

 const gain=(x,a)=>a*Math.sqrt(Math.max(0,x))
 sliders('#mkSplitVars',[['Budget ($)',100,2000,50,600],['Share for demonstrations (%)',0,100,5,100]],(b,s)=>{
  const f=t=>gain(b*t/100,4)+gain(b*(1-t/100),2.7),now=f(s),line=Array.from({length:101},(_,i)=>[i,f(i)]),peak=line.reduce((a,c)=>c[1]>a[1]?c:a)
  const d=b*s/100,next=[gain(d+10,4)-gain(d,4),gain(b-d+10,2.7)-gain(b-d,2.7)]
  plotChart('#mkSplit',[['',line,'red']],[0,100,0,Math.ceil(peak[1]/40)*40],'Share for demonstrations (%)','New customers',[[s,now,'you','ink'],[peak[0],peak[1],Math.abs(peak[0]-s)<20?'':'best','neg']])
  $('#mkSplitRead').textContent=round(now,1)+' new customers, or '+money(b/now)+' each on average. The next $10 would win '+round(next[0],2)+' at demonstrations and '+round(next[1],2)+' with posters. '+(Math.abs(next[0]-next[1])<.06?'The two are nearly equal, so this division is close to the best.':next[0]>next[1]?'Move money toward demonstrations.':'Move money toward posters.')
 })

 askSeries('mkFair',[
  ['A creator receives a free refill kit and praises it. The caption ends with “#partner” after 14 other tags.',1,'The gift has to be disclosed so that nobody can miss it. The word is vague, and it is buried. “Ad” or “They gave me this for free” at the beginning would do.'],
  ['A sign at the market says, “We think it cleans as well as any soap. Try it on this pan.”',0,'It is openly the seller’s opinion, and the buyer can check it on the spot.'],
  ['A site shows, “14 people are looking at this now.” The number comes from a random generator.',2,'It is an invented fact, meant to hurry the buyer. The number would be fair only if it were real.'],
  ['Customers get $5 off the next refill for writing an honest review, whatever they say. The review shows a note about the discount.',0,'The reward does not depend on praise, and readers are told of it. Making it conditional on five stars would be forbidden in the United States.'],
  ['The basket shows $24. A “service fee” of $6 appears after the card number has been typed.',2,'The true price was hidden until the buyer had invested time. The defense is to compare final prices, and the honest way is to show the fee at once.'],
  ['The owner’s sister reviews the soap and does not say who she is.',2,'A family tie would change how readers weigh the review. She may write one if she says so plainly at the start.']
 ],['Fair','Unclear, needs a better notice','Deceptive'],'How would a buyer see it who knew everything?')

 practice('#mkPractice',[
  ['A refill sells for $10 and costs $6. Half of the customers return after each purchase. What is a customer worth?','dollars',8,.01,'Find the margin, then divide by 1 minus the repeat rate.','The margin is $4 and there are 1 / 0.5 = 2 purchases, so $8.'],
  ['1,000 showings cost $12. One viewer in 50 clicks. What does a click cost?','dollars',.6,.005,'How many clicks do 1,000 showings bring?','1,000 / 50 = 20 clicks, and $12 / 20 = $0.60.'],
  ['With that price for a click, 4% of clickers buy. What does a customer cost?','dollars',15,.05,'How many clicks does one purchase need?','1 / 0.04 = 25 clicks, and 25 × $0.60 = $15. This customer is worth $8, so the campaign loses money.'],
  ['Each customer brings on average 0.6 further customers. One advertisement wins 200. How many come in the end?','customers',500,.5,'Use 1 / (1 − R).','1 / (1 − 0.6) = 2.5, and 200 × 2.5 = 500.']
 ])
})();
