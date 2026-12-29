'use strict';
// The chat service in the sections on messages between people.
;(function(){
 sliders('#imChunks',[['Maximum bytes per read',1,7,1,2]],n=>{
  const source=[2,72,105,3,84,101,97],buf=[],out=[],log=[]
  while(source.length){
   const next=source.splice(0,n);buf.push(...next)
   while(buf.length>buf[0]){
    const length=buf.shift()
    out.push(String.fromCharCode(...buf.splice(0,length)))
   }
   log.push('Read '+next.join(' ')+' → held ['+buf.join(' ')+'] → '+(out.join(', ')||'waiting'))
  }
  $('#imTrace').textContent=log.join('\n')
  $('#imParsed').textContent=log.length+(log.length===1?' read, ':' reads, ')+out.length+' complete messages.'
 })
 const step=$('#imStep'),history=$('#imHistory')
 let mode,events
 function reset(){
  const records=new Map(),inbox=new Set()
  let state='pending'
  const sync=()=>{for(const id of records.values())inbox.add(id)}
  const send=id=>{if(!records.has(id))records.set(id,913+records.size)}
  function show(){
   $('#imState').textContent='Mira · '+state+' / Server · '+records.size+(records.size===1?' event':' events')+' / Jo · '+inbox.size+(inbox.size===1?' visible message':' visible messages')+' / Remaining steps · '+events.length
   step.disabled=!events.length
  }
  history.replaceChildren()
  events=[
   [mode===1?'The first send never reaches the server.':'Lantern commits m41 as e913.',()=>{if(mode!==1)send('m41')}],
   [mode===1?'Mira times out. Jo has no copy.':'The acknowledgment is lost. Jo syncs and can reply.',sync],
   [mode===2?'Mira retries as m42. Lantern creates a second event.':'Mira retries m41. Lantern returns e913.',()=>{send(mode===2?'m42':'m41');state='accepted'}],
   ['Jo syncs again, merging by event id.',sync],
   ['Jo’s device returns a delivery receipt.',()=>{state='delivered'}]]
  step.onclick=()=>{
   const [what,act]=events.shift();act()
   const li=document.createElement('li');li.textContent=what;history.append(li);show()
  }
  show()
 }
 bank('#imMode',['Lose acknowledgment','Lose first send','Lose acknowledgment, change id'],i=>{mode=i;reset()})
 $('#imReset').onclick=reset
 sliders('#imGap',[['Live event received',109,115,1,110],['Sync complete through',105,114,1,108]],(live,last)=>{
  $('#imGapRead').textContent=live<=last+1?'Contiguous through '+Math.max(live,last)+'. Merge any replay.':'Keep cursor '+last+'. Fetch '+(last+1)+' through '+(live-1)+' before advancing to '+live+'.'
 })
 sliders('#imFan',[['People',2,500,1,40],['Devices per person',1,4,1,2],['Envelope (bytes)',100,2000,100,500]],(p,d,b)=>{
  const n=p*d-1
  $('#imFanRead').textContent=n+' destinations. Sender uploads '+(n*b)+' bytes pairwise or '+b+' bytes for one group envelope. Relay delivers '+n*b+' bytes either way.'
 })
 sliders('#imDelay',[['Wake delay (ms)',0,5000,50,0],['Extra setup round trips',0,4,1,0],['Commit (ms)',5,200,5,20]],(w,k,c)=>{
  $('#imDelayRead').textContent='First display after '+(35+c+45+10+w+70*k)+' ms. Each extra setup adds 70 ms. This example adds wake time after dispatch.'
 })
})();
;(function(){
 const line=(x,y,u,v,c='muted',w=2,dash='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="var(--'+c+')" stroke-width="'+w+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'
 const label=(x,y,s,c='ink',a='middle')=>'<text x="'+x+'" y="'+y+'" font-size="16" text-anchor="'+a+'" fill="var(--'+c+')">'+s+'</text>'
 function shuffle(v){for(let i=v.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[v[i],v[j]]=[v[j],v[i]]}return v}

 // Packets are lost at random. Each round resends whatever was not acknowledged.
 let size=6,loss=25
 function transmit(){
  const chars=[...$('#nwText').value]
  if(!chars.length){$('#nwLog').textContent='';$('#nwPackRead').textContent='Type a message first.';return}
  const packets=[];for(let i=0;i<chars.length;i+=size)packets.push(chars.slice(i,i+size).join(''))
  const got=new Map(),log=[];let sent=0,round=0
  while(got.size<packets.length&&round<50){
   round++;const waiting=packets.map((_,i)=>i).filter(i=>!got.has(i)),arrive=[]
   sent+=waiting.length;log.push('Round '+round+' · sent '+waiting.map(i=>'#'+(i+1)).join(' '))
   for(const i of waiting)if(Math.random()*100>=loss)arrive.push(i)
   shuffle(arrive).forEach(i=>{got.set(i,packets[i]);log.push('  arrived  #'+(i+1)+'  ['+packets[i]+']')})
   const missing=waiting.filter(i=>!got.has(i));if(missing.length)log.push('  no acknowledgment for '+missing.map(i=>'#'+(i+1)).join(' '))
  }
  $('#nwLog').textContent=log.join('\n')
  $('#nwPackRead').textContent=got.size<packets.length?'After 50 rounds some packets are still missing. The sender would give up.':'Sorted by number: “'+packets.map((_,i)=>got.get(i)).join('')+'”. '+packets.length+(packets.length===1?' packet':' packets')+' needed '+sent+(sent===1?' transmission':' transmissions')+' in '+round+(round===1?' round.':' rounds.')+' Without numbers, the first arrivals would have read “'+[...got.values()].join('')+'”.'
 }
 sliders('#nwPackVars',[['Letters per packet',1,20,1,6],['Packets lost (%)',0,80,1,25]],(a,b)=>{size=a;loss=b})
 $('#nwSend').onclick=transmit
 transmit()

 const table=[['198.51.0.0',16,'North'],['198.51.100.0',24,'East'],['203.0.113.0',24,'South'],['0.0.0.0',0,'West']]
 const number=ip=>ip.split('.').reduce((n,x)=>n*256+ +x,0)
 const inside=(ip,[net,bits])=>Math.floor(number(ip)/2**(32-bits))===Math.floor(number(net)/2**(32-bits))
 const lookup=ip=>table.filter(r=>inside(ip,r)).sort((a,b)=>b[1]-a[1])[0]
 const letters=['198.51.100.20','198.51.7.20','203.0.114.9','203.0.113.200','192.0.2.1']
 let at=0
 function ask(){
  const ip=letters[at],hits=table.filter(r=>inside(ip,r)),best=lookup(ip)
  $('#nwAddrAsk').textContent='Packet '+(at+1)+' of '+letters.length+' is addressed to '+ip+'.';$('#nwAddrRead').textContent='Where does this packet go?'
  bank('#nwAddrPick',table.map(r=>r[2]),i=>{
   const list=hits.map(r=>r[0]+'/'+r[1]).join(' and ')
   $('#nwAddrRead').textContent=(table[i]===best?'Correct. ':'Not this time. ')+'It matches '+list+'. '+(hits.length>1?'The longest match, /'+best[1]+', sends it '+best[2]+'.':'Nothing more specific fits, so the default route sends it West.')
  },-1)
 }
 $('#nwAddrNext').onclick=()=>{at=(at+1)%letters.length;ask()}
 ask()

 const nodes={Home:[50,150],A:[170,60],B:[170,240],C:[310,60],D:[310,240],E:[440,150],Server:[570,150]}
 const links=[['Home','A',4],['Home','B',7],['A','B',3],['A','C',12],['B','D',6],['C','D',5],['C','E',4],['D','E',9],['E','Server',5],['D','Server',20]]
 const cut=new Set()
 function shortest(from,to){
  const dist={[from]:0},prev={},done=new Set()
  for(;;){
   const here=Object.keys(dist).filter(k=>!done.has(k)).sort((a,b)=>dist[a]-dist[b])[0]
   if(!here)return null
   if(here===to){const path=[to];while(path[0]!==from)path.unshift(prev[path[0]]);return {path,cost:dist[to]}}
   done.add(here)
   links.forEach(([a,b,w],i)=>{if(cut.has(i)||(a!==here&&b!==here))return;const next=a===here?b:a;if(!(next in dist)||dist[here]+w<dist[next]){dist[next]=dist[here]+w;prev[next]=here}})
  }
 }
 function drawMap(){
  const best=shortest('Home','Server'),used=(a,b)=>best&&best.path.some((n,i)=>i&&((best.path[i-1]===a&&n===b)||(best.path[i-1]===b&&n===a)))
  let g=''
  links.forEach(([a,b,w],i)=>{
   const [x,y]=nodes[a],[u,v]=nodes[b],mx=(x+u)/2,my=(y+v)/2,off=cut.has(i),hot=used(a,b)
   g+=line(x,y,u,v,off?'line':hot?'red':'muted',hot?6:2.5,off?'4 8':'')+'<rect x="'+(mx-17)+'" y="'+(my-14)+'" width="34" height="26" rx="5" fill="var(--paper)"/>'+label(mx,my+5,off?'✕':w,off?'red':'ink')
  })
  for(const [n,[x,y]] of Object.entries(nodes)){const wide=n.length>1;g+=(wide?'<rect x="'+(x-40)+'" y="'+(y-20)+'" width="80" height="40" rx="7"':'<circle cx="'+x+'" cy="'+y+'" r="20"')+' fill="var(--soft)" stroke="var(--ink)" stroke-width="2.5"/>'+label(x,y+5,n)}
  $('#nwMap').innerHTML=g
  const bs=$$('#nwLinks button');bs.forEach((b,i)=>b.setAttribute('aria-pressed',String(cut.has(i))))
  $('#nwMapRead').textContent=best?'Cheapest path: '+best.path.join(' to ')+', '+best.cost+' ms one way.'+(cut.size?' Links cut: '+cut.size+'.':''):'No path is left. The two ends are cut off from each other, whatever the protocol does.'
 }
 $('#nwLinks').innerHTML=links.map(([a,b])=>'<button type="button" aria-pressed="false">'+a+'–'+b+'</button>').join('')
 $$('#nwLinks button').forEach((b,i)=>b.onclick=()=>{cut.has(i)?cut.delete(i):cut.add(i);drawMap()})
 drawMap()

 sliders('#nwDelayVars',[['Distance to the server (km)',10,20000,10,6000],['Detour of the cable (times the distance)',1,2.5,.1,1.5],['Page size (KB)',5,20000,5,100],['Bandwidth (Mbit/s)',1,1000,1,50]],(km,detour,kb,mbit)=>{
  const trip=2*km*detour/200,setup=3*trip,send=kb*8/mbit
  $('#nwDelayRead').textContent='One round trip takes '+round(trip,1)+' ms. Greeting, encryption and request take three round trips, '+round(setup,0)+' ms. The data itself needs '+round(send,0)+' ms. Total about '+round(setup+send,0)+' ms. '+(setup>send?'Distance dominates. Ten times the bandwidth would save '+round(.9*send,0)+' ms, and half the distance '+round(setup/2,0)+' ms.':'Bandwidth dominates. Ten times as much would save '+round(.9*send,0)+' ms.')+' The slow start of TCP is left out.'
 })

 sliders('#nwWinVars',[['Line speed (Mbit/s)',10,1000,10,100],['Window (KB)',16,8192,16,256],['Round trip (ms)',2,300,1,100]],(cap,kb,rtt)=>{
  const speed=t=>Math.min(cap,kb*8/t)
  graph('#nwWin',[['Achieved',Array.from({length:150},(_,i)=>[2+i*2,speed(2+i*2)]),'red'],['Line',[[2,cap],[300,cap]],'neg']],[0,300,0,cap*1.1],'Round trip (ms)','Speed (Mbit/s)')
  const v=speed(rtt)
  $('#nwWinRead').textContent=kb+' KB every '+rtt+' ms gives '+round(kb*8/rtt,1)+' Mbit/s, so the transfer runs at '+round(v,1)+' of '+cap+' Mbit/s. '+(v<cap?'The line is idle '+round(100*(1-v/cap),0)+'% of the time.':'The line is full.')+' Filling it needs a window of about '+round(cap*rtt/8,0)+' KB.'
 })

 const people=[['You',70,125],['Resolver',230,125],['Root',480,40],['.example',480,125],['Name’s own',480,210]]
 const walk=[
  [0,1,'Your computer asks the resolver, “What is the address of www.conscipendium.example?”'],
  [1,2,'The resolver remembers nothing yet. It asks a root server, which replies, “I don’t know, but these servers handle .example.”'],
  [1,3,'It asks a server for .example, which replies, “These servers are responsible for conscipendium.example.”'],
  [1,4,'It asks the name’s own server, which replies, “The address is 203.0.113.7. You may remember this for one hour.”'],
  [1,0,'The resolver keeps a copy and passes the answer to you. It asked three questions so that you could ask one.']
 ]
 let step=0,known=false,quick=false
 function drawDns(message){
  let g=''
  const now=quick?[1,0]:step?walk[step-1]:null
  for(let i=1;i<5;i++){const a=people[i===1?0:1],b=people[i];g+=line(a[1],a[2],b[1],b[2],'line',2)}
  if(now){const a=people[now[0]],b=people[now[1]];g+=line(a[1],a[2],b[1],b[2],'red',5)}
  people.forEach(([n,x,y],i)=>{const on=now&&(now[0]===i||now[1]===i);g+='<rect x="'+(x-64)+'" y="'+(y-24)+'" width="128" height="48" rx="8" fill="var(--'+(on?'tint':'soft')+')" stroke="var(--'+(on?'red':'ink')+')" stroke-width="2.5"/>'+label(x,y+6,n)})
  if(known)g+=label(230,175,'remembers the answer','red')
  $('#nwDns').innerHTML=g;$('#nwDnsRead').textContent=message
  $('#nwDnsStep').disabled=step>=walk.length;$('#nwDnsAgain').disabled=!known
 }
 $('#nwDnsStep').onclick=()=>{if(step>=walk.length)return;quick=false;step++;if(step===walk.length)known=true;drawDns('Step '+step+' of '+walk.length+'. '+walk[step-1][2])}
 $('#nwDnsAgain').onclick=()=>{if(!known)return;quick=true;drawDns('The resolver still remembers. One question, one answer, and no other server is asked. After an hour it must walk the whole way again.')}
 const forget=()=>{step=0;known=quick=false;drawDns('Press Next step to begin.')}
 $('#nwDnsReset').onclick=forget
 forget()

 const layers=[
  ['Ethernet or Wi-Fi','18 bytes or more. Names the next machine on this one link and carries a check for damage. Every router removes it and writes a new one.'],
  ['IP','20 bytes for IPv4, 40 for IPv6. Holds the source and destination addresses and a counter that ends endless loops. Routers read this layer.'],
  ['TCP','20 bytes or more. Holds the port numbers, the sequence number and the acknowledgment. Only the two ends need it.'],
  ['TLS','About 20 bytes for each sealed record. Hides the content and reveals any change. Only the two ends hold the keys.'],
  ['HTTP','The request or a part of the page. A plain Ethernet packet has 1,500 bytes for everything inside it, which leaves about 1,460 after IP and TCP.']
 ]
 bank('#nwLayer',layers.map(l=>l[0]),i=>{
  let g=''
  layers.forEach(([name],k)=>{
   const x=20+k*92,w=580-k*92
   g+='<rect x="'+x+'" y="'+(20+k*9)+'" width="'+(w-k*6)+'" height="'+(130-k*18)+'" rx="6" fill="var(--'+(k===i?'tint':'soft')+')" stroke="var(--'+(k===i?'red':'muted')+')" stroke-width="'+(k===i?4:1.5)+'"/>'
   g+=label(x+(k===4?92:46),91,k?name:'Link',k===i?'red':'ink')
  })
  $('#nwStack').innerHTML=g;$('#nwStackRead').textContent=layers[i][0]+'. '+layers[i][1]
 })

 // A pair of wires passes a motor. Each short piece of wire picks up noise that falls with the square of its distance.
 const pairAt=(turns,x)=>1.5*Math.cos(2*Math.PI*turns*x/100)
 function pickup(turns,far){
  let near=0,other=0
  for(let i=0;i<1000;i++){const x=(i+.5)/10,o=pairAt(turns,x),e=y=>900/((x-35)**2+y*y);near+=e(far-o);other+=e(far+o)}
  return [near,other]
 }
 sliders('#nwTwistVars',[['Full twists in this stretch',0,12,1,0],['Distance to the motor (cm)',5,30,1,8]],(turns,far)=>{
  const [a,b]=pickup(turns,far),left=Math.abs(a-b),my=100+far*3
  const wire=sign=>'<path d="M'+Array.from({length:291},(_,i)=>(20+i*2)+' '+(50+sign*pairAt(turns,i*100/290)*16).toFixed(1)).join('L')+'" fill="none" stroke="var(--'+(sign>0?'red':'neg')+')" stroke-width="4"'+(sign>0?'':' stroke-dasharray="9 5"')+'/>'
  $('#nwTwist').innerHTML=wire(1)+wire(-1)+line(223,my-20,223,84,'line',2,'4 6')+'<circle cx="223" cy="'+my+'" r="20" fill="var(--soft)" stroke="var(--ink)" stroke-width="2.5"/>'+label(223,my+6,'M')+label(255,my+6,'Motor','ink','start')+label(600,108,'Wire 1 solid, wire 2 dashed','muted','end')
  $('#nwTwistRead').textContent='The motor adds '+commas(Math.round(a))+' mV to wire 1 and '+commas(Math.round(b))+' mV to wire 2. In the difference '+commas(Math.round(left))+' mV of noise is left. '+(left>1000?'That is more than the signal of 1,000 mV, so bits are misread.':left>300?'The signal of 1,000 mV still wins, but not by much.':'The signal of 1,000 mV is easy to read.')
 })

 const orderB=['White and orange','Orange','White and green','Blue','White and blue','Green','White and brown','Brown'],orderA=['White and green','Green','White and orange','Blue','White and blue','Orange','White and brown','Brown']
 const inRow=['White and orange','Orange','White and green','Green','White and blue','Blue','White and brown','Brown']
 const outcomes=['It runs at 1,000 Mbit/s','It falls back to 100 Mbit/s','There is usually no link','It links but is unreliable']
 const cables=[
  [orderB,orderB,null,0,'Every pin reaches the same pin, and pins 3 and 6 share a pair. Both ends follow T568B.'],
  [orderB,orderB,7,1,'The brown wire is broken. The orange and green pairs are whole, and 100 Mbit/s needs only those two. The lost speed is the only sign of the fault.'],
  [orderA,orderB,null,0,'One end follows T568A and the other T568B, so two pairs change places. This is a crossover cable, once needed between two computers. Equipment for 1,000 Mbit/s notices the exchange and sorts it out by itself.'],
  [orderB,orderB,0,2,'The white and orange wire is broken. Pins 1 and 2 are needed at every speed, so the two ends usually cannot even greet each other.'],
  [inRow,inRow,null,3,'Every pin is connected, so a simple tester finds nothing. But pin 3 uses the green pair and pin 6 the blue one. The signal on pins 3 and 6 has lost the protection of the twist. This is a split pair.']
 ]
 const short=s=>s.replace('White and ','White-')
 let cable=0
 bank('#nwWire',cables.map((_,i)=>'Cable '+(i+1)),i=>{
  cable=i;const [left,right,broken]=cables[i];let g=label(170,22,'Pins at one end','muted','end')+label(450,22,'Pins at the other','muted','start')
  left.forEach((name,k)=>{
   const j=right.indexOf(name),y=52+k*36,v=52+j*36,c=name.startsWith('White')?'neg':'red'
   g+=k===broken?line(170,y,285,y,c,3.5,'')+line(335,v,450,v,c,3.5,'')+label(310,y+6,'✕','red'):line(170,y,450,v,c,3.5,c==='neg'?'9 5':'')
   g+=label(158,y+6,short(name)+' '+(k+1),'ink','end')+label(462,v+6,(j+1)+' '+short(name),'ink','start')
  })
  $('#nwPins').innerHTML=g;$('#nwWireRead').textContent='Cable '+(i+1)+'. Follow the wires, then choose an answer.'
  bank('#nwWirePick',outcomes,p=>{const right=cables[cable][3];$('#nwWireRead').textContent=(p===right?'Correct. ':'Not this one. '+outcomes[right]+'. ')+cables[cable][4]},-1)
 })

 // Greatest length in meters that the standards promise for each speed in Gbit/s.
 const speeds=[1,2.5,5,10,25,40],reach=[['Cat 5e',[100,100,0,0,0,0]],['Cat 6',[100,100,100,55,0,0]],['Cat 6A',[100,100,100,100,0,0]],['Cat 7',[100,100,100,100,0,0]],['Cat 8',[100,100,100,100,30,30]]]
 let runLength=70,speedAt=3
 function drawReach(){
  let g='';const X=m=>90+m*3.8,good=[]
  reach.forEach(([name,far],i)=>{
   const y=34+i*38,m=far[speedAt],ok=m>=runLength;if(ok)good.push(name)
   g+=label(78,y+17,name,'ink','end')+line(90,y+11,470,y+11,'line',1)+(m?'<rect x="90" y="'+y+'" width="'+m*3.8+'" height="22" rx="3" fill="var(--'+(ok?'neg':'line')+')"/>':'')+label(482,y+17,(ok?'✓ ':'✕ ')+(m?m+' m':'no promise'),ok?'ink':'muted','start')
  })
  g+=line(X(runLength),20,X(runLength),226,'red',3)+label(Math.max(120,Math.min(440,X(runLength))),250,'Your length, '+runLength+' m','red')
  $('#nwReach').innerHTML=g
  $('#nwReachRead').textContent=speeds[speedAt]+' Gbit/s over '+runLength+' m. '+(good.length?good[0]+' is the lowest category that will do.'+(good.length>1?' '+good.slice(1).join(', ').replace(/, ([^,]*)$/,' and $1')+' would work too, but not faster.':''):'No copper category here promises this. Use optical fiber, a shorter way or a lower speed.')
 }
 bank('#nwReachSpeed',speeds.map(s=>s+' Gbit/s'),i=>{speedAt=i;drawReach()},3)
 sliders('#nwReachVars',[['Length of the cable (m)',1,100,1,70]],m=>{runLength=m;drawReach()})

 const suspects=['Your own device, its cable or Wi-Fi','Your provider’s line','The name lookup','The website’s server','Distance or a busy line']
 const faults=[
  ['The laptop opens nothing. The phone on the same Wi-Fi works normally.',0,'The router, the line and the sites all serve the phone. What remains is the laptop and its connection to the Wi-Fi.'],
  ['Nothing in the house works. The router answers at its own address, but its light for the outside line is red.',1,'The home network is fine up to the router. Beyond it nothing answers. Use a mobile connection to check the provider’s fault page.'],
  ['No site opens by name. A ping to a known numerical address answers in 12 ms.',2,'Packets travel both ways. Only names fail, so try another resolver.'],
  ['One shop shows “503 Service Unavailable.” Every other site is fine.',3,'You received an answer, so the lookup, the path and the server’s front door work. A number from 500 up reports a failure inside.'],
  ['Pages load, but calls stutter every evening. Ping times jump between 20 and 400 ms.',4,'Everything is reachable, but packets wait in queues. See whether someone is uploading, then compare the times with a cable to the router.'],
  ['The line gives 500 Mbit/s. A laptop on one cable gets 480, but the desktop on another cable never passes 94.',0,'The laptop shows that the line and the router are fast. A speed just under 100 Mbit/s suggests that the desktop’s link fell back from 1,000, often because of one broken wire. Try the laptop’s cable on the desktop.']
 ]
 let report=0
 function showReport(){
  $('#nwFixAsk').textContent='Report '+(report+1)+' of '+faults.length+'. '+faults[report][0];$('#nwFixRead').textContent='Which part would you suspect first?'
  bank('#nwFixPick',suspects,i=>{$('#nwFixRead').textContent=i===faults[report][1]?'Good reasoning. '+faults[report][2]:'Look at what still works. It rules this one out or makes it unlikely.'},-1)
 }
 $('#nwFixNext').onclick=()=>{report=(report+1)%faults.length;showReport()}
 showReport()

 practice('#nwPractice',[
  ['A file of 14,600 bytes travels in packets of 1,460 bytes of data. How many packets are needed?','packets',10,.01,'Divide.','14,600 / 1,460 = 10.'],
  ['How many addresses does a /24 block contain? IPv4 has 32 bits.','addresses',256,.01,'Eight bits are left free.','2⁸ = 256.'],
  ['A server is 4,000 km away along the fiber. What is the least round-trip time at 200,000 km/s?','milliseconds',40,.1,'The signal goes there and back.','8,000 / 200,000 = 0.04 s.'],
  ['How long does a 50 MB file take at 100 Mbit/s, ignoring delays?','seconds',4,.01,'Turn bytes into bits first.','400 megabits / 100 = 4.'],
  ['A window of 1,000 KB and a round trip of 200 ms. What speed can one connection reach?','Mbit/s',40,.1,'Window in bits divided by time.','8,000 kilobits in 0.2 s is 40,000 kilobits per second.'],
  ['A line loses 20% of its packets at random. How many transmissions does each packet need on average?','transmissions',1.25,.01,'Four of five attempts succeed.','1 / 0.8 = 1.25.'],
  ['One wire of a pair carries 650 mV and the other −350 mV. What difference does the receiver see?','mV',1000,.5,'Subtract the second from the first.','650 − (−350) = 1,000. Each wire has picked up 150 mV, and it cancels.'],
  ['Data passes through a line of 400 Mbit/s, a socket of 1,000 Mbit/s and a cable for 2,500 Mbit/s. How long do 100 MB take at best?','seconds',2,.01,'The slowest part decides. Turn bytes into bits.','800 megabits / 400 = 2.']
 ])
})();
