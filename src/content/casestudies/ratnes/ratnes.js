;(function(){
 const say=(id,text)=>{$('#'+id).textContent=text}

 // ---------- A bound from ranges ----------
 // The runner starts on field 0, moves 0 to 3 fields a frame and finishes on field 23.
 const FIELDS=24
 const REACH=3
 const ranges=width=>Array.from({length:Math.ceil(FIELDS/width)},(_,i)=>[i*width,Math.min(FIELDS,(i+1)*width)-1])
 // One step can lead from range a to range b when some field of a reaches some field of b.
 const leads=(a,b)=>b[1]>=a[0]&&b[0]<=a[1]+REACH
 function numbers(list){
  const h=list.map(range=>range[1]===FIELDS-1?0:Infinity)
  for(let change=true;change;){
   change=false
   list.forEach((a,i)=>list.forEach((b,k)=>{
    if(leads(a,b)&&h[k]+1<h[i]){
     h[i]=h[k]+1
     change=true
    }
   }))
  }
  return h
 }
 function check(list,h){
  let pairs=0
  for(let i=0;i<list.length;i++){
   if(list[i][1]===FIELDS-1&&h[i]!==0)return {pairs,wrong:'Range '+(i+1)+' contains the finish, but its number is '+h[i]+'.'}
   for(let k=0;k<list.length;k++){
    if(!leads(list[i],list[k]))continue
    pairs++
    if(h[i]>h[k]+1)return {pairs,wrong:'One step can lead from range '+(i+1)+' with h = '+h[i]+' to range '+(k+1)+' with h = '+h[k]+'. That lowers h by '+(h[i]-h[k])+'.'}
   }
  }
  return {pairs,wrong:''}
 }
 const TRUE=Math.ceil((FIELDS-1)/REACH)
 let width=2
 function drawRanges(h){
  const list=ranges(width)
  const size=590/FIELDS
  let art='<text x="15" y="36" font-size="24" fill="var(--ink)">start</text><text x="605" y="36" font-size="24" text-anchor="end" fill="var(--ink)">finish</text>'
  for(let x=0;x<FIELDS;x++)art+='<rect x="'+(15+x*size)+'" y="52" width="'+(size-3)+'" height="38" fill="'+(x===0||x===FIELDS-1?'var(--red)':'none')+'" stroke="var(--muted)" stroke-width="2"/>'
  list.forEach(([from,to],i)=>{
   const left=15+from*size
   const wide=(to-from+1)*size-3
   art+='<rect x="'+left+'" y="112" width="'+wide+'" height="62" fill="var(--tint)" stroke="var(--ink)" stroke-width="2"/>'
   art+='<text x="'+(left+wide/2)+'" y="151" font-size="'+(width===1?20:24)+'" text-anchor="middle" fill="var(--ink)">'+h[i]+'</text>'
  })
  art+='<text x="15" y="214" font-size="24" fill="var(--muted)">h, the frames still needed at least</text>'
  $('#rnPlot').innerHTML=art
 }
 function showRanges(){
  const list=ranges(width)
  const h=numbers(list)
  drawRanges(h)
  const {pairs,wrong}=check(list,h)
  const fields=width===1?'1 field':width+' fields'
  say('rnSay',list.length+' ranges of up to '+fields+' prove that at least '+h[0]+(h[0]===1?' frame is':' frames are')+' needed. '+(wrong?wrong:'The check passed for all '+pairs+' possible steps.')+' The true least number is '+TRUE+'.')
 }
 function claimMore(){
  const list=ranges(width)
  const h=numbers(list)
  h[0]++
  drawRanges(h)
  say('rnSay','Claim: at least '+h[0]+' frames. Refused. '+check(list,h).wrong)
 }
 function resetRanges(){
  width=2
  sliders('#rnSliders',[['Fields in a range',1,12,1,2]],n=>{width=n;showRanges()})
  bank('#rnGuess',['Yes, always','No, not always'],i=>{
   say('rnSay',(i===1?'Right. ':'Not quite. ')+'Ranges of 2 fields prove 6 frames, and the wider ranges of 3 fields prove 7. Set the slider to both values and compare how far one step can lead.')
  },-1)
  showRanges()
 }
 $('#rnClaim').onclick=claimMore
 $('#rnReset').onclick=resetRanges
 resetRanges()

 // ---------- Two weeks of bounds ----------
 const DAYS=[
  ['20 December',164,17826,'A list of 3.5 million descriptions is checked one frame at a time.'],
  ['21 December',168,17826,'15.7 million descriptions bring 4 more frames.'],
  ['22 December',188,17826,'The run is cut into segments with contracts.'],
  ['23 December',358,17826,'A book of contracts covers the first part of World 1-1.'],
  ['24 December',372,17826,'Three books are combined.'],
  ['25 December',372,3416,'A run reaches the ending from World 1-2.'],
  ['28 December',434,3389,'Elián’s run is replayed.'],
  ['29 December',435,3389,'One more frame.'],
  ['30 December',2020,3389,'The drawing of the level and the count of the time are used as slow clocks.'],
  ['31 December',2192,3389,'The proof enters World 1-2.'],
  ['1 January',2275,3389,'Mario’s start from rest in World 1-2 is counted.']
 ]
 // A logarithmic height, because the values run from 164 to 17,826.
 const X=i=>100+i*48
 const Y=v=>290-(Math.log10(v)-2)*104
 function drawClimb(at){
  let art=''
  for(const v of [100,1000,10000])art+='<path d="M90 '+Y(v)+'H600" stroke="var(--line)" stroke-width="2"/><text x="82" y="'+(Y(v)+8)+'" font-size="24" text-anchor="end" fill="var(--muted)">'+commas(v)+'</text>'
  for(const [column,color,dash] of [[2,'ink','10 7'],[1,'red','']]){
   const line=DAYS.map((day,i)=>X(i)+' '+Y(day[column])).join('L')
   art+='<path d="M'+line+'" fill="none" stroke="var(--'+color+')" stroke-width="4"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'
  }
  art+='<path d="M'+X(at)+' '+Y(DAYS[at][2])+'V'+Y(DAYS[at][1])+'" stroke="var(--muted)" stroke-width="3"/>'
  art+='<circle cx="'+X(at)+'" cy="'+Y(DAYS[at][2])+'" r="8" fill="var(--ink)"/><circle cx="'+X(at)+'" cy="'+Y(DAYS[at][1])+'" r="8" fill="var(--red)"/>'
  art+='<text x="112" y="36" font-size="24" fill="var(--ink)">best run</text><text x="300" y="278" font-size="24" fill="var(--red)">proved bound</text>'
  $('#rnClimb').innerHTML=art
  const [day,low,high,what]=DAYS[at]
  say('rnClimbSay',day+': proved at least '+commas(low)+' frames, best run '+commas(high)+'. Open: '+commas(high-low)+' frames. The proof covers '+round(100*low/high,1)+'% of the best run. '+what)
 }
 function resetClimb(){
  const box=$('#rnDay')
  box.innerHTML=''
  range(box,'rnDayParam0','Moment',1,DAYS.length,1,1,n=>drawClimb(n-1),n=>DAYS[n-1][0])
  const parts=['About 7%','About 33%','About 67%','About 97%']
  bank('#rnPart',parts,i=>{
   say('rnClimbSay',(i===2?'Right. ':'Not quite. ')+'2,275 of 3,389 frames are about 67%. Notice that the share can also rise when a shorter run is found, without any new proof.')
  },-1)
  drawClimb(0)
 }
 $('#rnClimbReset').onclick=resetClimb
 resetClimb()
})()
