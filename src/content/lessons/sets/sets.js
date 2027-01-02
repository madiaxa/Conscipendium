;(() => {
 // Only the sets lesson has this experiment. Algebraic Structures loads this file for the ones below.
 if(!$('#stPick'))return
 const sheets=['a','b','c','d'], messages=['M','N','P'], carried=[0,0,1,2]
 const members=mask=>sheets.filter((_,i)=>mask & (1<<i))
 const label=items=>items.length?'{'+items.join(', ')+'}':'∅'
 bank('#stPick',Array.from({length:16},(_,m)=>label(members(m))),mask=>{
  const chosen=members(mask)
  const found=new Set(carried.filter((_,i)=>chosen.includes(sheets[i])))
  const back=sheets.filter((_,i)=>found.has(carried[i]))
  let g=''
  const y=i=>65+i*48, mid=i=>89+i*48
  carried.forEach((m,i)=>{
   if(chosen.includes(sheets[i]))g+=svgArrow(110,y(i),277,mid(m),'red',3)
   if(found.has(m))g+=svgArrow(343,mid(m),510,y(i),'ink',2)
  })
  ;[chosen,messages.filter((_,i)=>found.has(i)),back].forEach((items,i)=>{
   const x=[72,310,548][i]
   g+=svgTag(x,25,['Sheets','Messages','Returned'][i],'muted','middle')
   ;(i===1?messages:sheets).forEach((item,j)=>{
    g+=svgTag(x,(i===1?mid:y)(j)+6,items.includes(item)?item:'–','ink','middle')
   })
  })
  $('#stTrip').innerHTML=g
  $('#stBack').textContent=label(chosen)+' reaches '+label(messages.filter((_,i)=>found.has(i)))+' and returns '+label(back)+'. '+(chosen.length===back.length?'Exact recovery.':'The search adds '+back.find(x=>!chosen.includes(x))+'.')
 },5)
})();

;(function(){
// Guests and rooms
let many=3
const room=[0,0,1,2],names=['Ana','Ben','Carla','Dev']
function drawRooms(){
 let g=svgTag(20,24,'Guests','muted')+svgTag(600,24,'Rooms','muted','end')
 const y=(i,n)=>150+(i-(n-1)/2)*62
 for(let i=0;i<many;i++)g+=svgArrow(110,y(i,many),462,y(room[i],3)+(i-1.5)*5,'red',3)+svgTag(20,y(i,many)+6,names[i],'ink')
 for(let j=0;j<3;j++){const n=room.slice(0,many).filter(r=>r===j).length;g+='<rect x="470" y="'+(y(j,3)-23)+'" width="130" height="46" rx="6" fill="var(--'+(n?'node':'paper')+')" stroke="var(--ink)" stroke-width="2"/>'+svgTag(535,y(j,3)+6,'Room '+(j+1),'ink','middle')}
 $('#stRoomsPlot').innerHTML=g
 const used=new Set(room.slice(0,many)),inj=used.size===many,sur=used.size===3
 $('#stRoomsRead').innerHTML='<b>'+(inj&&sur?'Bijective.':inj?'Injective and not surjective.':sur?'Surjective and not injective.':'Neither injective nor surjective.')+'</b> '+(inj?'Nobody shares a room':'Somebody shares a room')+(inj===sur?' and ':', but ')+(sur?'no room is empty.':'at least one room is empty.')
}
function drawChoices(){
 $('#stRooms').innerHTML=names.slice(0,many).map((n,i)=>'<p class="guide" id="stWho'+i+'">'+n+' goes to</p><div class="bank" role="group" aria-labelledby="stWho'+i+'" id="stRoom'+i+'"></div>').join('')
 for(let i=0;i<many;i++)bank('#stRoom'+i,['Room 1','Room 2','Room 3'],r=>{room[i]=r;drawRooms()},room[i])
}
bank('#stMany',['Two guests','Three guests','Four guests'],k=>{many=k+2;drawChoices();drawRooms()},1)

// A rule on classes
sliders('#stWell',[['Members of a class differ by multiples of n',2,24,1,12],['The rule divides by m',2,12,1,5],['The class of the number',0,11,1,3]],(n,m,a)=>{
 a%=n
 const xs=[0,1,2,3,4].map(k=>a+k*n),rs=xs.map(x=>x%m),ok=n%m===0
 let g=svgTag(20,26,'Names of the class ['+a+']','muted')+svgTag(20,186,'Remainders after division by '+m,'muted')
 xs.forEach((x,i)=>{const X=80+i*115;g+=svgTag(X,66,x,'ink','middle')+svgArrow(X,76,X,124,'muted',2)+svgTag(X,150,rs[i],rs[i]===rs[0]?'ink':'red','middle')})
 $('#stWellPlot').innerHTML=g
 const other=xs.findIndex((_,i)=>rs[i]!==rs[0])
 $('#stWellRead').innerHTML=ok?'<b>Well-defined.</b> '+m+' divides '+n+', so every name of a class leaves the same remainder.':'<b>Not a function on the classes.</b> '+xs[0]+' and '+xs[other]+' name the same class, and their remainders are '+rs[0]+' and '+rs[other]+'.'
})

// The walk through the fractions
const gcd=(a,b)=>b?gcd(b,a%b):a,walk=[]
for(let s=2;s<=8;s++)for(let a=1;a<s;a++)walk.push([a,s-a])
const fresh=walk.filter(([a,b])=>gcd(a,b)===1)
sliders('#stWalk',[['Fractions in the list',1,fresh.length,1,4]],n=>{
 const X=a=>60+(a-1)*82,Y=b=>40+(b-1)*48,last=fresh[n-1],at=walk.findIndex(w=>w===last),seen=walk.slice(0,at+1)
 let g=''
 for(let i=1;i<seen.length;i++)g+=svgSeg(X(seen[i-1][0]),Y(seen[i-1][1]),X(seen[i][0]),Y(seen[i][1]),'line',2)
 walk.forEach(([a,b],i)=>{const on=i<=at,ok=gcd(a,b)===1;g+='<circle cx="'+X(a)+'" cy="'+Y(b)+'" r="21" fill="var(--'+(i===at?'node':'paper')+')" stroke="var(--'+(on&&ok?'red':'line')+')" stroke-width="'+(on&&ok?2.5:1.5)+'"/>'+svgTag(X(a),Y(b)+6,a+'/'+b,on&&!ok?'muted':'ink','middle')})
 $('#stWalkPlot').innerHTML=g
 $('#stWalkRead').innerHTML='<b>Number '+n+' in the list is '+last.join('/')+'.</b> The list so far: '+fresh.slice(0,n).map(f=>f[1]===1?f[0]:f.join('/')).join(', ')+'.'
})

// The diagonal argument
const N=6,start=[[0,0,0,0,0,0],[1,1,1,1,1,1],[0,1,0,1,0,1],[1,0,1,0,1,0],[1,1,0,1,1,0],[0,0,1,0,0,1]],cell=' style="padding:4px 2px;min-width:0;text-align:center'
let list,added
const missing=()=>list.map((r,i)=>1-r[i])
function drawList(focus){
 const m=missing()
 $('#stDiag').innerHTML='<table><tbody>'+list.map((r,i)=>'<tr><th scope="row">'+(i+1)+'</th>'+r.map((d,j)=>'<td'+cell+(i===j?';background:var(--node)':'')+'"><button type="button" class="secondary" data-r="'+i+'" data-c="'+j+'" aria-label="Sequence '+(i+1)+', digit '+(j+1)+': '+d+'">'+(i===j?'<b>'+d+'</b>':d)+'</button></td>').join('')+'</tr>').join('')+'<tr><th scope="row">Missing</th>'+m.map(d=>'<td'+cell+'"><b>'+d+'</b></td>').join('')+'</tr></tbody></table>'
 $$('#stDiag button').forEach(b=>b.onclick=()=>{const i=+b.dataset.r,j=+b.dataset.c;list[i][j]=1-list[i][j];drawList(i*N+j)})
 if(focus!==undefined)$$('#stDiag button')[focus].focus()
 $('#stDiagRead').innerHTML='<b>The sequence '+m.join('')+'… is not on the list.</b> It differs from sequence 1 in digit 1, from sequence 2 in digit 2, and so on.'+(added?' You have added '+added+(added===1?' sequence':' sequences')+', and there is still one missing.':'')
}
$('#stDiagAdd').onclick=()=>{list=[missing(),...list.slice(0,N-1)];added++;drawList()}
$('#stDiagReset').onclick=()=>{list=start.map(r=>r.slice());added=0;drawList()}
list=start.map(r=>r.slice());added=0;drawList()
})();
