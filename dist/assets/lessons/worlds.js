'use strict';
;(function(){
 const changes=[
  ['Salt holds a voice',[
   ['Courts',['Contracts are spoken into a crystal in front of witnesses.','Both sides want the only copy, so the court keeps a cellar full of salt.','Whoever guards the cellar can make a contract vanish, and a guard has a price.']],
   ['Love',['Sailors leave a sentence for those at home.','Widows must decide whether to hear it once or to keep it silent for ever.','A trade in unplayed voices appears, and skilled mimics supply the fakes.']],
   ['War',['Orders arrive in the general’s own voice.','The enemy hires mimics, so each order must contain an agreed mistake.','A general who has died can still give orders for a month.']],
   ['Land',['Salt pans become worth more than fields.','Farmers leave the soil, and grain has to be bought from the rival inland.','A hungry coast cannot afford a war with the people who feed it.']]
  ]],
  ['People sleep once a week',[
   ['Work',['Workshops run through every night.','Lamp oil becomes the largest cost of a household.','The poor work in the dark, and good eyesight becomes a sign of wealth.']],
   ['Homes',['One bed serves seven people.','Houses have no bedrooms, and sleep happens in public halls.','Whoever wants to be alone with someone has no place to go, except the hall in daytime.']],
   ['Crime',['Everybody knows on which day a neighbor sleeps.','People keep their day secret, and the rich hire guards for it.','Calendars are forged, and asking for someone’s day is an insult or a proposal.']],
   ['Faith',['Each day has its own sleepers and its own prayers.','Seven communities grow, who seldom see each other’s feasts.','A couple with different days is a scandal, and one of them is always awake.']]
  ]],
  ['Iron is as rare as gold',[
   ['Fields',['Plows are made of wood.','Heavy clay cannot be turned, so everyone crowds onto the light soils.','The fertile valleys stay wild, and outlaws live in the best land of the kingdom.']],
   ['War',['Armies carry stone, bronze and leather.','Bronze needs tin, which comes from far away, so whoever holds the tin road holds the army.','An iron sword is a family’s fortune. It is shown at weddings and never used.']],
   ['Ships',['Planks are sewn with rope and not nailed.','The ropes rot, so each ship is taken apart in winter.','Nobody crosses the ocean, and the far shore is known only by its driftwood.']],
   ['Kitchens',['Food is cooked slowly in clay.','Dinner has to begin at noon, and somebody must stay with the fire.','A guest who arrives without notice asks for half a day of work, and that is the point of the custom.']]
  ]]
 ]
 let world=0,area=0,deep=[0,0,0,0]
 const drawRip=()=>{
  const c=[310,165],corner=[[-1,-1],[1,-1],[1,1],[-1,1]],names=changes[world][1]
  let g=[150,102,54].map((r,i)=>'<ellipse cx="310" cy="165" rx="'+r*1.55+'" ry="'+r+'" fill="'+(i===2?'var(--tint)':'none')+'" stroke="var(--line)" stroke-width="2"/>').join('')
  names.forEach(([name],a)=>{
   const [u,v]=corner[a]
   for(let k=0;k<3;k++){
    const d=[54,102,150][k]*.72,x=c[0]+u*d*1.55,y=c[1]+v*d,on=k<deep[a]
    g+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(on?11:7)+'" fill="var(--'+(on?(a===area?'red':'neg'):'paper')+')" stroke="var(--'+(a===area?'red':'muted')+')" stroke-width="2.5"/>'
   }
   g+=svgTag(c[0]+u*200,c[1]+v*128+6,name,a===area?'red':'muted',u<0?'end':'start')
  })
  $('#wbRip').innerHTML=g+svgTag(310,170,'The change','ink','middle')
  $('#wbRipList').innerHTML=names[area][1].slice(0,deep[area]).map(s=>'<li>'+esc(s)+'</li>').join('')
  $('#wbRipNext').disabled=deep[area]===3
  $('#wbRipNote').textContent=deep[area]===0?'What follows directly for '+names[area][0].toLowerCase()+'? Decide before you look.':deep[area]===3?(deep.every(n=>n===3)?'Four areas, three steps each, from a single idea. Which of these twelve could start a story?':'Three steps out. Is there somebody here who wants something? Then try another area.'):'Who gains by this, and who will try to cheat?'
 }
 bank('#wbRipWorld',changes.map(c=>c[0]),i=>{
  world=i;deep=[0,0,0,0]
  bank('#wbRipArea',changes[i][1].map(a=>a[0]),k=>{area=k;drawRip()})
 })
 $('#wbRipNext').onclick=()=>{if(deep[area]<3)deep[area]++;drawRip()}

 // [use, highest price that somebody pays in days of wages, months for which the crystal must last]
 const uses=[['Buy more onions',.1,1],['Prompt for an actor',.8,1],['Message to a sister',2,2],['Love letter by ship',4,6],['Order to an army',30,1],['Proof for a ransom',35,1],['Contract for a house',14,60],['Last words for a child',25,120]]
 function wanted(price,keep){return uses.map(u=>u[1]>=price&&u[2]<=keep)}
 sliders('#wbPriceVars',[['Price of a crystal (days of wages)',.1,40,.1,5],['A voice lasts (months)',1,120,1,12]],(price,keep)=>{
  const on=wanted(price,keep),n=on.filter(Boolean).length,X=v=>250+320*Math.sqrt(v/40)
  let g=svgTag(8,20,'Highest price that somebody would pay','muted')
  uses.forEach(([name,worth,need],i)=>{const y=50+31*i;g+=svgTag(238,y+5,name,on[i]?'ink':'muted','end')+'<rect x="250" y="'+(y-9)+'" width="'+(X(worth)-250).toFixed(1)+'" height="18" rx="4" fill="var(--'+(on[i]?'red':'line')+')"/>'+(need>keep?svgTag(X(worth)+8,y+5,'fades','muted'):'')})
  g+='<path d="M'+X(price).toFixed(1)+' 34V288" stroke="var(--neg)" stroke-width="3" stroke-dasharray="7 5"/>'+svgTag(Math.min(X(price),560),314,'Price','neg','middle')
  $('#wbPrice').innerHTML=g
  $('#wbPriceRead').textContent=n===8?'Everything is spoken into salt, even onions. Voices are cheap, and nobody treasures one.':n===0?'Nobody buys at this price. The crystal is a legend, or a toy of one king.':n+' of 8 uses exist. '+(on[2]?'Ordinary people own voices, so there are markets, fashions and thieves.':on[6]||on[7]?'Only great moments are worth it, such as '+(on[6]?'a house':'')+(on[6]&&on[7]?' or ':'')+(on[7]?'a death':'')+'. Most people hear a stored voice once or twice in their lives.':on[4]?'Voices belong to armies and kidnappers. An ordinary person may never have seen a crystal.':'It is a small luxury.')+(uses.some((u,i)=>u[1]>=price&&u[2]>keep)?' Some would pay for a voice that lasts longer. Someone will claim to sell one.':'')
 })

 // Damp air crosses the island in 24 steps. It loses water where the ground rises and a little everywhere.
 function rainOn(peak,from){
  const land=[0,0,0,0,100,200,300,400,600,1000,.25,.55,.85,1,.8,.45,.2,700,500,300,200,100,0,0].map((h,i)=>i>=10&&i<=16?1000+h*(peak-1000):Math.min(h,peak))
  const rain=Array(24).fill(0),order=[...land.keys()]
  if(from)order.reverse()
  let wet=1,last=0
  for(const i of order){
   const lift=Math.max(0,land[i]-last)/1000,fall=land[i]>0?Math.min(wet,wet*(.02+.11*lift)):0
   rain[i]=fall*900;wet-=fall;last=land[i]
  }
  return {land,rain}
 }
 let wind=0,peak=9000
 const drawRain=()=>{
  const {land,rain}=rainOn(peak,wind),X=i=>34+23*i,Y=h=>270-h*.0135
  let g='<rect x="34" y="270" width="552" height="26" fill="var(--soft)"/><path d="M34 270'+land.map((h,i)=>'L'+(X(i)+11.5)+' '+Y(h).toFixed(1)).join('')+'L586 270Z" fill="var(--soft)" stroke="var(--muted)" stroke-width="2.5"/>'
  rain.forEach((r,i)=>{if(r>.5)g+='<rect x="'+(X(i)+3)+'" y="'+(Y(land[i])-6-r*.6).toFixed(1)+'" width="17" height="'+(r*.6).toFixed(1)+'" fill="var(--neg)"/>'})
  g+=svgTag(34,318,'West','muted')+svgTag(586,318,'East','muted','end')+svgTag(310,24,'Wind','red','middle')+(wind?svgArrow(280,18,190,18):svgArrow(340,18,430,18))
  $('#wbRain').innerHTML=g+svgTag(34,48,'Bars show rain','neg')
  const west=rain.slice(4,10).reduce((a,b)=>a+b)/6,east=rain.slice(17,22).reduce((a,b)=>a+b)/5
  $('#wbRainRead').textContent='The western lowland gets '+round(west,0)+' inches a year and the eastern '+round(east,0)+'. '+(peak<=1500?'Without a real mountain, there is no strong shadow.':(wind?'The west':'The east')+' lies in the rain shadow'+(Math.min(west,east)<10?', too dry for grain. Brine would dry well there.':'.'))
 }
 sliders('#wbRainVars',[['Height of the range (feet)',1000,14000,500,9000]],h=>{peak=h;drawRain()})
 bank('#wbRainWind',['Wind from the west','Wind from the east'],i=>{wind=i;drawRain()})

 // The island is a grid of heights. A drop always moves to the lowest neighbor.
 const wide=48,tall=26
 const height=(()=>{
  const bump=(x,y,u,v,s,t)=>Math.exp(-((x-u)**2/(2*s*s)+(y-v)**2/(2*t*t))),out=[]
  for(let y=0;y<tall;y++)for(let x=0;x<wide;x++){
   const edge=((x-23.5)/22.5)**2+((y-12.5)/11.8)**2
   out.push(.95*(1-edge)+1.1*bump(x,y,16,8,6,3.4)+1.7*bump(x,y,24,9,5,4)+1.25*bump(x,y,33,16,5,4)+.35*bump(x,y,10,18,5,3)-1.25*bump(x,y,25,17.5,2.6,1.9)+.5*bump(x,y,24,22,5,1.5)+.05*Math.sin(x*1.7+y*.9)+.05*Math.cos(y*1.9-x*.6)-.12)
  }
  return out.map((h,k)=>k<wide||k>=wide*(tall-1)?-.1:Math.abs(k%wide-25)<5&&Math.abs(Math.floor(k/wide)-17)<5?Math.max(.12,h):h)
 })()
 const isSea=k=>height[k]<=0
 const around=k=>{const x=k%wide,y=(k-x)/wide,out=[];for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if((a||b)&&x+a>=0&&y+b>=0&&x+a<wide&&y+b<tall)out.push(k+a+b*wide);return out}
 // Water rises in a hollow until it spills. Working inland from the sea gives the level at each place.
 const level=(()=>{
  const out=height.map(()=>Infinity),open=[]
  height.forEach((h,k)=>{if(h<=0){out[k]=h;open.push(k)}})
  while(open.length){
   let at=0
   for(let i=1;i<open.length;i++)if(out[open[i]]<out[open[at]])at=i
   const k=open.splice(at,1)[0]
   for(const n of around(k))if(out[n]===Infinity){out[n]=Math.max(height[n],out[k]+1e-5);open.push(n)}
  }
  return out
 })()
 const isLake=k=>!isSea(k)&&level[k]-height[k]>.06
 function lowest(k){
  const x=k%wide,y=(k-x)/wide
  let best=k,drop=0
  for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){
   const u=x+a,v=y+b
   if((!a&&!b)||u<0||v<0||u>=wide||v>=tall)continue
   const n=v*wide+u,d=(level[k]-level[n])/Math.hypot(a,b)
   if(d>drop){drop=d;best=n}
  }
  return best
 }
 function runDown(k){
  const path=[k]
  while(!isSea(k)){const n=lowest(k);if(n===k)break;path.push(n);k=n}
  return path
 }
 const load=(()=>{
  const flow=height.map(h=>h>0?1:0)
  ;[...height.keys()].filter(k=>!isSea(k)).sort((a,b)=>level[b]-level[a]).forEach(k=>{const n=lowest(k);if(n!==k)flow[n]+=flow[k]})
  return flow
 })()
 let dropX=22,dropY=11,everywhere=false
 const drawFlow=()=>{
  const S=11.6,X=k=>32+S*(k%wide)+S/2,Y=k=>18+S*Math.floor(k/wide)+S/2,start=dropY*wide+dropX
  let g=''
  height.forEach((h,k)=>{if(h>0)g+='<rect x="'+(X(k)-S/2).toFixed(1)+'" y="'+(Y(k)-S/2).toFixed(1)+'" width="'+(S+.4)+'" height="'+(S+.4)+'" fill="var(--muted)" opacity="'+(.08+.2*Math.min(3,Math.floor(h*2)/2)).toFixed(2)+'"/>'})
  if(everywhere)height.forEach((h,k)=>{if(isSea(k)||load[k]<9)return;const n=lowest(k);if(n!==k)g+='<path d="M'+X(k).toFixed(1)+' '+Y(k).toFixed(1)+'L'+X(n).toFixed(1)+' '+Y(n).toFixed(1)+'" stroke="var(--neg)" stroke-linecap="round" stroke-width="'+Math.min(8,1+Math.sqrt(load[k])*.55).toFixed(1)+'"/>'})
  height.forEach((h,k)=>{if(isLake(k))g+='<rect x="'+(X(k)-S/2).toFixed(1)+'" y="'+(Y(k)-S/2).toFixed(1)+'" width="'+(S+.4)+'" height="'+(S+.4)+'" fill="var(--neg)"/>'})
  const path=runDown(start),end=path[path.length-1]
  if(path.length>1)g+='<path d="M'+path.map(k=>X(k).toFixed(1)+' '+Y(k).toFixed(1)).join('L')+'" fill="none" stroke="var(--red)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>'
  g+='<circle cx="'+X(start).toFixed(1)+'" cy="'+Y(start).toFixed(1)+'" r="8" fill="var(--paper)" stroke="var(--red)" stroke-width="4"/>'
  $('#wbFlow').innerHTML=g+svgTag(8,334,'The densest gray is the highest ground','muted')
  $('#wbFlowAll').setAttribute('aria-pressed',String(everywhere))
  const u=(end%wide-23.5)/22.5,v=(Math.floor(end/wide)-12.5)/11.8,side=Math.abs(u)>Math.abs(v)?(u<0?'western':'eastern'):v<0?'northern':'southern'
  $('#wbFlowRead').textContent=(isSea(start)?'This drop fell into the sea.':'The drop reaches the '+side+' coast'+(path.some(isLake)?', by way of the lake. A lake fills until it spills over its lowest edge, so it has one outlet.':'.'))+(everywhere?' Small streams join into larger ones. None of them divides, and none links the two coasts.':' Move it a little across the high ridge and see whether it changes sides.')
 }
 sliders('#wbFlowVars',[['West to east',2,45,1,22],['North to south',1,24,1,11]],(x,y)=>{dropX=x;dropY=y;drawFlow()})
 $('#wbFlowAll').onclick=()=>{everywhere=!everywhere;drawFlow()}

 const speeds=[['On foot',25,'walkers'],['Courier',54,'a courier'],['Relay',190,'a relay']]
 let how=1,far=400,think=4
 const news=(miles,speed,pause)=>{const hear=miles/speed;return [hear,hear+pause,hear+pause+miles/15]}
 const drawNews=()=>{
  const all=speeds.map(s=>news(far,s[1],think)),end=Math.max(...all.map(a=>a[2])),X=v=>150+430*v/end
  let g=svgTag(150,24,'Days since the rebellion','muted')
  all.forEach(([a,b,c],i)=>{
   const y=58+62*i,on=i===how
   g+=svgTag(142,y+18,speeds[i][0],on?'red':'muted','end')
   ;[[0,a,'neg'],[a,b,'line'],[b,c,'red']].forEach(([u,v,k])=>g+='<rect x="'+X(u).toFixed(1)+'" y="'+y+'" width="'+Math.max(0,X(v)-X(u)).toFixed(1)+'" height="26" fill="var(--'+k+')" opacity="'+(on?1:.4)+'"/>')
  })
  $('#wbNews').innerHTML=g+svgTag(150,254,'Blue: news travels','neg')+svgTag(150,290,'Gray: the court decides','muted')+svgTag(590,254,'Red: soldiers march','red','end')+svgTag(590,24,Math.ceil(end)+' days','muted','end')
  const [a,,c]=all[how]
  $('#wbNewsRead').textContent='The king hears of it after '+round(a,a<10?1:0)+' days. The army, at 15 miles a day, stands before the rebels on day '+Math.ceil(c)+'. '+(c>60?'They have had a season to build walls, collect taxes and choose a king of their own.':c>25?'They have had time to take the next town.':'They have hardly had time to agree on a leader.')+(how===2?' The relay needs a station with fresh horses every ten miles or so, so somebody has kept '+Math.ceil(far/10)+' stations ready for years.':'')
 }
 sliders('#wbNewsVars',[['Distance (miles)',50,1200,50,400],['The court decides in (days)',0,30,1,4]],(d,t)=>{far=d;think=t;drawNews()})
 bank('#wbNewsHow',speeds.map(s=>s[0]),i=>{how=i;drawNews()},1)

 // Each person eats 500 pounds a year. One acre in four is farmed.
 function feed(town,acres,crop){
  const spare=acres*crop-500
  if(spare<=0)return null
  const country=town*500/spare,miles=country*acres*4/640
  return {country,miles,radius:Math.sqrt(miles/Math.PI),share:100*country/(country+town)}
 }
 sliders('#wbFoodVars',[['People in the town',500,100000,500,5000],['Acres farmed per country person',1,6,.5,2],['Harvest per acre after seed (pounds)',150,1000,10,400]],(town,acres,crop)=>{
  const f=feed(town,acres,crop)
  if(!f){
   $('#wbFood').innerHTML=svgTag(310,150,'No town','red','middle')
   $('#wbFoodRead').textContent='A country person harvests '+commas(acres*crop)+' pounds and eats 500. Nothing is left for a town. People here live in villages, and a visitor who does not work is a disaster.'
   return
  }
  const near=Math.max(12,f.radius*1.15),R=v=>125*v/near,cart=10
  let g='<circle cx="150" cy="150" r="'+R(f.radius).toFixed(1)+'" fill="var(--tint)" stroke="var(--red)" stroke-width="3"/>'+(cart<near*1.1?'<circle cx="150" cy="150" r="'+R(cart).toFixed(1)+'" fill="none" stroke="var(--neg)" stroke-width="2.5" stroke-dasharray="7 6"/>':'')
  g+='<circle cx="150" cy="150" r="5" fill="var(--ink)"/>'+svgTag(320,56,'Red: land that feeds it','red')+svgTag(320,94,'Dashed: a cart’s day','neg')
  const w=260*f.share/100
  g+=svgTag(320,150,'In the fields','muted')+svgTag(580,150,'In town','muted','end')+'<rect x="320" y="162" width="'+w.toFixed(1)+'" height="30" fill="var(--red)"/><rect x="'+(320+w).toFixed(1)+'" y="162" width="'+(260-w).toFixed(1)+'" height="30" fill="var(--neg)"/>'+svgTag(320,216,round(f.share,0)+'%','red')+svgTag(580,216,(100-Math.round(f.share))+'%','neg','end')
  $('#wbFood').innerHTML=g
  $('#wbFoodRead').textContent='The town needs '+commas(Math.round(f.country))+' country people and '+commas(Math.round(f.miles))+' square miles, a circle that reaches '+round(f.radius,1)+' miles out. '+(f.radius<=cart?'A cart can bring the grain in one day.':f.radius<=30?'The far farms are days away by cart. A river would help.':'Carts cannot do this, because the oxen would eat the load. The town needs ships, a river or a smaller number of people.')
 })

 const views=[
  ['The judge','“Before the law, twelve sons fought over one will. Now they hear it together, and there is peace.”','Wants order. Would never admit that witnesses can be bought.'],
  ['The widow','“He was speaking to me. Why should a stranger with a notebook hear it?”','Wants to be alone with her husband. She keeps his crystal hidden, and that is now a crime.'],
  ['The witness','“It’s two coins a voice. I have heard four hundred last words. Do you think that I sleep?”','Lives by the law and suffers from it. Knows more secrets than anyone in town.'],
  ['The smuggler','“You’ll get an honest price from me, and I don’t listen.”','Exists only because of the law. If it were abolished tomorrow, he would be ruined.'],
  ['The priest','“The dead have spoken once. To store a voice is to chain a soul.”','Hates the law for another reason. It regulates what ought to be forbidden.']
 ]
 bank('#wbLawPick',views.map(v=>v[0]),i=>{$('#wbLawText').textContent=views[i][1];$('#wbLawNote').textContent=views[i][2]})

 askSeries('wbName',[
  ['On the map are Orrun, Melrun and Tasrun, all on river mouths. What does -run mean?',0,'Three harbors share it. You have learned a word of the language from a map.',['Harbor','Mountain','King']],
  ['A village called Orvel lies in the hills, on the same river as Orrun. What is Or?',1,'The part that both share is the river. Their other parts say where on it they lie.',['The founder of Orrun','The river','The word for village']],
  ['You need a name for a new fishing harbor on the river Hesk.',2,'It follows the pattern. A reader may even guess that it lies at the mouth of a river before you say so.',['Port Destiny','Xy’lanthraar','Heskrun']],
  ['One old harbor is called Quenna, unlike all the others. What should you do?',1,'An exception makes a reader curious if there is a history behind it. Real maps are full of the names left by earlier peoples.',['Rename it, because every name must fit','Decide who lived there before','Add five more names of that sort elsewhere']]
 ],[],'What do you think?')

 // Five statements from the manuscript, as tests of three dates. The story takes place in 412 and Ilsa says that she is sixty.
 function claims(tide,king,wall){
  return [
   ['Ilsa, who is sixty, was born in the night of the Great Tide.',412-tide===60,'She would be '+(412-tide)+'.'],
   ['She was twelve when the last king died.',king-tide===12,king<tide?'He died before she was born.':'She would have been '+(king-tide)+'.'],
   ['The harbor wall was built because of the Great Tide.',wall>tide,wall===tide?'Both fall in the same year.':'The wall is '+(tide-wall)+' years older than the tide.'],
   ['The last king laid its first stone.',wall<=king,'He had been dead for '+(wall-king)+' years.'],
   ['The wall has stood for fifty years or more.',412-wall>=50,'It has stood for '+(412-wall)+'.']
  ]
 }
 sliders('#wbTimeVars',[['The Great Tide',340,400,1,344],['Death of the last king',340,400,1,360],['Building of the wall',340,400,1,371]],(tide,king,wall)=>{
  const list=claims(tide,king,wall),bad=list.filter(c=>!c[1]).length,X=v=>40+540*(v-340)/72
  let g=svgSeg(40,90,580,90,'muted',3)
  for(let v=340;v<=410;v+=10)g+=svgSeg(X(v),84,X(v),96,'muted',2)+svgTag(X(v),160,String(v),'muted','middle')
  ;[[tide,'Tide','neg',40],[king,'King','red',40],[wall,'Wall','ink',130]].forEach(([v,n,c,y])=>g+='<circle cx="'+X(v).toFixed(1)+'" cy="90" r="8" fill="var(--'+c+')"/>'+svgSeg(X(v),90,X(v),y<90?56:112,c,2)+svgTag(X(v),y<90?(n==='King'&&Math.abs(king-tide)<8?26:48):130,n,c,'middle'))
  $('#wbTime').innerHTML=g+svgTag(X(412),56,'Story','muted','end')+'<circle cx="'+X(412)+'" cy="90" r="6" fill="var(--paper)" stroke="var(--ink)" stroke-width="3"/>'
  $('#wbTimeList').innerHTML=list.map(([s,ok,why])=>'<li>'+(ok?'✓ ':'✗ ')+esc(s)+(ok?'':' <b class="red">'+esc(why)+'</b>')+'</li>').join('')
  $('#wbTimeRead').textContent=bad?bad+' of 5 statements '+(bad===1?'does':'do')+' not hold.':'All five hold. The wall may stand anywhere from 353 to 362, and that freedom is yours. Did the king build it in his last years, or as a young man in a hurry?'
 })

 askSeries('wbTell',[
  ['Voice-salt is destroyed by damp.',1,'The fact arrives as a worry and an action. We learn the rule and see that she cares.',['Voice-salt, as every child in the Saltreach knew, was destroyed by damp.','She breathed away from the box, and wiped her fingers dry before she opened it.','“Remember, Ilsa, that voice-salt is destroyed by damp,” said her brother.']],
  ['The old king was hated.',0,'One small public habit tells us about the king, the people and their humor.',['His statue still stood in the square, and the fish sellers hung their nets on it to dry.','The old king had been a cruel tyrant whom everyone had hated.','The king’s reign (351 to 364) was characterized by high taxes.']],
  ['Night markets are illegal.',2,'Everybody in the scene knows it and nobody says it. The reader catches up within a line.',['“Is this market illegal?” “Yes, as you know, it was forbidden in 390.”','The market was illegal, which meant that it was against the law.','When the bell rang, forty lamps went out at once, and nobody asked why.']]
 ],[],'Which version would you choose?')

 const facts=[['How voice-salt grows',0],['That a crystal plays only once',1],['That selling last words is a crime',1],['The names of the last nine kings',0],['That her roof is leaking',1],['The width of the harbor',0],['Why salt remembers',0],['That the buyer does not ask whose voice it is',1]]
 const chosen=new Set()
 const drawNeed=()=>{
  const good=[...chosen].filter(i=>facts[i][1]).length,extra=chosen.size-good
  $('#wbNeedPick').innerHTML=facts.map((f,i)=>'<button type="button" aria-pressed="'+chosen.has(i)+'">'+esc(f[0])+'</button>').join('')
  $$('#wbNeedPick button').forEach((b,i)=>b.onclick=()=>{chosen.has(i)?chosen.delete(i):chosen.add(i);drawNeed();const again=$$('#wbNeedPick button')[i];if(again&&again.focus)again.focus()})
  $('#wbNeedRead').textContent=!chosen.size?'Choose the facts without which the reader cannot feel what this sale means.':good===4&&!extra?'These four are enough. We know what she loses, what she risks, why she does it and that the buyer frightens us. The rest can stay in your notes.':extra?extra+' of your facts '+(extra===1?'does':'do')+' not change what we feel about the sale. '+(good<4?'Something that matters is still missing.':'Take '+(extra===1?'it':'them')+' out.'):good+' useful fact'+(good===1?'':'s')+' so far. What does she lose, what does she risk, why now, and why is the buyer strange?'
 }
 drawNeed()

 askSeries('wbFix',[
  ['The heroine could have sent her warning by voice-salt in chapter 2. The whole plot depends on the warning being late.',0,'The main plot breaks here, so the reason has to be on the page before the reader asks. Perhaps the summer was wet, and there is no dry salt to be had.',['Close the gap early in the story','Explain it in an afterword','Leave it, since it is a detail']],
  ['On page 80 a minor character has blue eyes. On page 300 they are brown.',1,'It costs one word. Not every crack needs a legend.',['Invent an eye disease','Correct one word','Cut the character']],
  ['Two chronicles disagree about who won an old battle. Nobody has noticed yet.',2,'Two peoples who both claim a victory are more real than one true account. Make a note, so that you know which is right.',['Make both chronicles agree','Delete the battle','Keep it, and let two characters quarrel about it']],
  ['Readers of the second book ask why nobody has ever put salt in a wax case, to keep it dry.',0,'It is a fair question from the merchant. It opens the inland market, and that may be your third book. Published canon stays, and the invention is new.',['Let somebody invent it now, and follow the effects','Say that wax does not exist','Rewrite the first book']]
 ],[],'What would you do?')

 practice('#wbPractice',[
  ['A courier rides 54 miles a day. The border is 270 miles away. How long does a message take one way?','days',5,.05,'Divide the distance by the speed.','270 ÷ 54 = 5 days. An answer takes ten, and the time for thinking comes on top.'],
  ['A watchman stands on a tower with eyes 225 feet above the plain. How far is the horizon? Use d ≈ 1.2 √h.','miles',18,.3,'The square root of 225 is 15.','1.2 × 15 = 18 miles. An army that covers 15 miles a day is seen little more than a day before it arrives.'],
  ['A country person harvests 750 pounds a year and eats 500. How many country people feed a town of 3,000?','people',6000,1,'Each leaves 250 pounds. The town eats 3,000 × 500 pounds.','1,500,000 ÷ 250 = 6,000. Two out of three people live in the country.'],
  ['On a world with a 500-day year, a girl says that she is 9. How old is she in our years of 365 days?','years',12.33,.1,'Find her age in days first.','9 × 500 = 4,500 days, and 4,500 ÷ 365 ≈ 12.3. Tell the reader early, or she will seem strangely grown up.']
 ])
})();
