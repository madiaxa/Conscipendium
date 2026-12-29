'use strict';
;(function(){
 const line=(x,y,u,v,c='muted',w=2,dash='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="var(--'+c+')" stroke-width="'+w+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'
 const label=(x,y,s,c='ink',a='start',size=16)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="'+a+'" fill="var(--'+c+')">'+s+'</text>'
 const many=n=>Math.round(n).toLocaleString('en-US')

 // A row of bits that switch independently.
 function toggles(id,bits,draw){
  const box=$(id)
  box.innerHTML=bits.map(b=>'<button type="button">'+b+'</button>').join('')
  const bs=$$(id+' button')
  const show=()=>{bs.forEach((b,i)=>{b.textContent=String(bits[i]);b.setAttribute('aria-pressed',String(bits[i]===1));b.setAttribute('aria-label','Bit '+(i+1)+' of '+bits.length+', now '+bits[i])});draw(bits)}
  bs.forEach((b,i)=>b.onclick=()=>{bits[i]=1-bits[i];show()})
  show()
 }
 const value=bits=>bits.reduce((n,b)=>2*n+b,0)

 toggles('#stHole',[0,1,0,0,0,0,0,1],bits=>{
  let g='<path d="M20 14H600V116H20Z" fill="var(--soft)" stroke="var(--ink)" stroke-width="2.5"/>'
  bits.forEach((b,i)=>{const x=65+i*70;g+=(b?'<circle cx="'+x+'" cy="54" r="17" fill="var(--ink)"/>':'<circle cx="'+x+'" cy="54" r="17" fill="none" stroke="var(--line)" stroke-width="2.5"/>')+label(x,101,2**(7-i),'muted','middle')})
  $('#stHolePlot').innerHTML=g
  const n=value(bits),sum=bits.map((b,i)=>b?2**(7-i):0).filter(Boolean)
  $('#stHoleRead').textContent=(sum.length>1?sum.join(' + ')+' = '+n:String(n))+'. '+(n>32&&n<127?'In ASCII this is the character '+String.fromCharCode(n)+'.':n===32?'In ASCII this is a space.':n>127?'Above 127 lies outside ASCII. Other codes use these numbers.':'In ASCII this number is a control code, not a printed character.')
 })

 toggles('#stMag',[1,0,1,1,0,0,1,0],bits=>{
  let way=1,g=label(30,28,'Magnetization of the track'),pulses=line(30,170,590,170,'line',1.5),ones=0,prev=30
  let wave='M30 170'
  bits.forEach((b,i)=>{
   const x=30+i*70
   if(b){way=-way;ones++;wave+='H'+(x-0+8)+'q5 '+(-way*62)+' 10 0'}
   g+='<rect x="'+x+'" y="42" width="70" height="42" fill="var(--'+(way>0?'tint':'soft')+')" stroke="var(--muted)"/>'
   g+='<path d="M'+(x+35-way*22)+' 63H'+(x+35+way*22)+'M'+(x+35+way*12)+' 55L'+(x+35+way*22)+' 63L'+(x+35+way*12)+' 71" fill="none" stroke="var(--'+(way>0?'red':'neg')+')" stroke-width="4"/>'
   g+=label(x+35,106,b,'ink','middle')
  })
  g+=pulses+'<path d="'+wave+'H590" fill="none" stroke="var(--red)" stroke-width="3"/>'+label(30,230,'Signal in the reading head','muted')
  $('#stMagPlot').innerHTML=g
  let run=0,longest=0;for(const b of bits){run=b?0:run+1;longest=Math.max(longest,run)}
  $('#stMagRead').textContent=ones+(ones===1?' reversal':' reversals')+' and '+ones+(ones===1?' pulse':' pulses')+'. The longest stretch without a change is '+longest+(longest===1?' bit':' bits')+'. '+(longest>4?'With nothing to count, a head running slightly fast or slow could lose its place.':'The pulses come often enough to keep time.')
 })

 sliders('#stDiskVars',[['File size (MB)',1,2000,1,100],['Pieces the file is split into',1,20000,1,10000],['Turns per minute',4200,15000,300,7200],['Average seek (ms)',2,15,.5,8.5]],(mb,parts,rpm,seek)=>{
  const wait=30000/rpm,disk=parts*(seek+wait)/1000+mb/250,ssd=parts*.00006+mb/7000
  const show=t=>t>=60?round(t/60,1)+' minutes':t>=1?round(t,1)+' s':round(t*1000,1)+' ms'
  $('#stDiskRead').textContent='Each piece costs '+round(seek,1)+' ms of seeking and '+round(wait,1)+' ms of waiting. The disk takes '+show(disk)+', of which '+show(mb/250)+' is reading. An NVMe drive that starts each piece in 0.06 ms and reads 7,000 MB per second takes about '+show(ssd)+' if it fetches the pieces one by one, and less if it fetches many at once.'
 })

 const discs=[['CD',780,.45,1600],['DVD',650,.6,740],['Blu-ray',405,.85,320]]
 let track=1600
 function spot(nm,na){
  const w=nm/(2*na),cd=780/.9,scale=.09
  let g='<rect x="0" y="0" width="620" height="230" fill="var(--soft)"/>'
  for(let y=115%(track*scale)-track*scale;y<250;y+=track*scale)for(let x=(y*7.3%60+60)%60-50;x<620;x+=w*scale*2.6)g+='<rect x="'+x.toFixed(1)+'" y="'+(y-w*scale*.32).toFixed(1)+'" width="'+(w*scale*1.35).toFixed(1)+'" height="'+(w*scale*.64).toFixed(1)+'" rx="'+(w*scale*.3).toFixed(1)+'" fill="var(--muted)"/>'
  g+='<circle cx="310" cy="115" r="'+(w*scale/2).toFixed(1)+'" fill="var(--red)" opacity=".55"/><circle cx="310" cy="115" r="'+(w*scale/2).toFixed(1)+'" fill="none" stroke="var(--red)" stroke-width="2"/><rect x="14" y="180" width="150" height="42" rx="4" fill="var(--paper)"/>'+line(24,190,114,190,'ink',3)+label(24,212,'1 micrometer','ink','start',14)
  $('#stSpot').innerHTML=g
  const gain=(cd/w)**2
  $('#stSpotRead').textContent='Spot '+many(w)+' nm wide. Compared with a CD, '+round(gain,1)+' times as many spots fit on the same area. By area alone a disc of 0.7 GB would grow to about '+round(.7*gain,1)+' GB.'
 }
 bank('#stSpotSet',discs.map(d=>d[0]),i=>{
  track=discs[i][3]
  sliders('#stSpotVars',[['Laser wavelength (nm)',350,850,5,discs[i][1]],['Numerical aperture',.3,.95,.01,discs[i][2]]],spot)
 })

 // Teaching model of threshold voltages: levels are evenly spaced, then leak and widen.
 const tail=x=>{const t=1/(1+.3275911*Math.abs(x)/Math.SQRT2),e=t*(.254829592+t*(-.284496736+t*(1.421413741+t*(-1.453152027+t*1.061405429))))*Math.exp(-x*x/2)/2;return x>0?e:1-e}
 function cell(bits,cycles,years){
  const n=2**bits,step=6.4/(n-1),width=.05+.012*Math.sqrt(cycles),leak=(.02+.012*Math.sqrt(cycles))*Math.log(1+years)
  const centers=Array.from({length:n},(_,i)=>i*step*(1-leak))
  const wrong=centers.reduce((s,c,i)=>s+(i?tail((c-(i-.5)*step)/width):0)+(i<n-1?tail(((i+.5)*step-c)/width):0),0)/n
  return {n,step,width,centers,wrong}
 }
 sliders('#stCellVars',[['Bits per cell',1,5,1,3],['Earlier erasures (thousands)',0,50,1,1],['Years without power',0,10,.5,0]],(bits,cycles,years)=>{
  const c=cell(bits,cycles,years),X=v=>50+v*80
  let g=line(30,210,600,210,'muted',1.5)
  for(let i=1;i<c.n;i++)g+=line(X((i-.5)*c.step).toFixed(1),36,X((i-.5)*c.step).toFixed(1),210,'line',1.5)
  c.centers.forEach((m,i)=>{
   const pts=Array.from({length:41},(_,k)=>{const d=(k/20-1)*3.5;return X(m+d*c.width).toFixed(1)+','+(210-Math.min(150,8/c.width)*Math.exp(-d*d/2)).toFixed(1)})
   g+='<polygon points="'+pts.join(' ')+'" fill="var(--'+(i%2?'red':'neg')+')" opacity=".72"/>'
   if(bits<4)g+=label(X(m).toFixed(1),232,(c.n-1-i).toString(2).padStart(bits,'0'),'ink','middle',bits<3?16:14)
  })
  $('#stCell').innerHTML=g+label(30,24,'Number of cells')+label(600,262,'Voltage needed to turn the cell on','muted','end')
  const p=100*c.wrong
  $('#stCellRead').textContent=c.n+' levels, '+round(c.step,2)+' V apart. '+(p<.0001?'Practically every cell is read correctly.':'About '+(p<.1?round(p,4):round(p,1))+'% of cells are read as the wrong level. '+(p<.5?'Error correction can repair this.':'That is too much for error correction. Data is lost.'))
 })

 // A tiny flash translation layer: 30 data pages in 6 blocks of 8, with one block kept erased.
 let blocks,open,where,asked,written
 const names=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcd']
 const full=b=>b.pages.length===8
 const good=b=>b.pages.filter(p=>p.live)
 const empty=()=>blocks.filter(b=>!b.pages.length&&b!==open)
 function put(name){
  if(full(open)){
   if(empty().length>1)open=empty()[0]
   else{
    const victim=blocks.filter(full).reduce((a,b)=>good(b).length<good(a).length?b:a),keep=good(victim).map(p=>p.name)
    open=empty()[0];victim.pages=[];victim.erased++
    for(const k of keep)store(k)
   }
  }
  store(name)
 }
 function store(name){const page={name,live:true};open.pages.push(page);where[name]=page;written++}
 function change(name){if(where[name])where[name].live=false;asked++;put(name)}
 function resetDrive(){blocks=Array.from({length:6},()=>({pages:[],erased:0}));open=blocks[0];where={};asked=written=0;names.forEach(put);asked=written=0;drawDrive()}
 function drawDrive(){
  let g='',stale=0
  blocks.forEach((b,i)=>{
   const x=16+(i%3)*202,y=26+Math.floor(i/3)*128
   g+='<rect x="'+x+'" y="'+y+'" width="186" height="98" rx="6" fill="none" stroke="var(--'+(b===open?'red':'muted')+')" stroke-width="'+(b===open?3:1.5)+'"/>'
   for(let k=0;k<8;k++){
    const p=b.pages[k],u=x+8+(k%4)*43.5,v=y+8+Math.floor(k/4)*43;if(p&&!p.live)stale++
    g+='<rect x="'+u+'" y="'+v+'" width="39" height="38" rx="3" fill="var(--'+(!p?'paper':p.live?'tint':'soft')+')" stroke="var(--line)"/>'
    if(p)g+='<text x="'+(u+19.5)+'" y="'+(v+26)+'" font-size="18" text-anchor="middle" fill="var(--'+(p.live?'ink':'muted')+')"'+(p.live?'':' text-decoration="line-through" opacity=".65"')+'>'+p.name+'</text>'
   }
   g+=label(x+4,y-6,'Block '+(i+1)+' · erased '+b.erased+'×','muted','start',14)
  })
  $('#stFtl').innerHTML=g
  $('#stFtlRead').textContent='You asked for '+asked+' page writes. The drive made '+written+'. '+(asked?'Write amplification '+round(written/asked,2)+'. ':'')+stale+' stale pages are waiting, crossed out. The outlined block receives the next write. At least one block is kept empty for moving data.'
 }
 const random=()=>names[Math.floor(Math.random()*names.length)]
 $('#stFtlOne').onclick=()=>{change(random());drawDrive()}
 $('#stFtlMany').onclick=()=>{for(let i=0;i<50;i++)change(random());drawDrive()}
 $('#stFtlReset').onclick=resetDrive
 resetDrive()

 toggles('#stVox',[0,1,1,1,0],bits=>{
  const turn=value(bits.slice(0,3)),power=value(bits.slice(3)),angle=turn*22.5
  const dot=(x,y,a,s,main)=>{
   const r=main?52:15,n=main?5:3;let o='<g transform="translate('+x+' '+y+') rotate('+(-a)+')"><circle r="'+r+'" fill="var(--'+(main?'tint':'paper')+')" stroke="var(--'+(main?'red':'line')+')" stroke-width="2"/>'
   for(let k=0;k<n;k++){const yy=(k-(n-1)/2)*r*1.5/n,h=Math.sqrt(r*r-yy*yy)*.82;o+='<line x1="'+(-h).toFixed(1)+'" y1="'+yy.toFixed(1)+'" x2="'+h.toFixed(1)+'" y2="'+yy.toFixed(1)+'" stroke="var(--'+(main?'red':'muted')+')" stroke-width="'+((main?2.5:1)*(1+s)).toFixed(1)+'"/>'}
   return o+'</g>'
  }
  let g='<path d="M30 40H330L390 14H90Z" fill="var(--soft)" stroke="var(--line)"/><path d="M30 40H330V216H30Z" fill="var(--soft)" stroke="var(--muted)" stroke-width="2"/><path d="M330 40L390 14V190L330 216Z" fill="var(--soft)" stroke="var(--line)"/>'
  for(let i=0;i<7;i++)for(let j=0;j<4;j++)g+=i===3&&j===1?dot(62+i*40,66+j*42,angle,power,false)+'<circle cx="'+(62+i*40)+'" cy="'+(66+j*42)+'" r="19" fill="none" stroke="var(--red)" stroke-width="3"/>':dot(62+i*40,66+j*42,(i*5+j*3)%8*22.5,(i+2*j)%4,false)
  g+=line(202,108,440,112,'red',1.5,'5 5')+dot(510,112,angle,power,true)+label(510,194,round(angle,1)+'°, strength '+(power+1),'ink','middle')
  $('#stVoxPlot').innerHTML=g
  $('#stVoxRead').textContent='The first three bits, '+bits.slice(0,3).join('')+', choose direction '+(turn+1)+' of 8, '+round(angle,1)+'°. The last two, '+bits.slice(3).join('')+', choose strength '+(power+1)+' of 4. One dot stores '+bits.join('')+'. A byte needs 8 bits, so two dots hold a byte with 2 bits to spare.'
 })

 let data,sent,rowsCheck,colsCheck
 const parity=v=>v.reduce((a,b)=>a^b,0)
 const row=i=>data.slice(i*4,i*4+4),col=j=>[0,1,2,3].map(i=>data[i*4+j])
 function newData(){sent=Array.from({length:16},()=>Math.random()<.5?0:1);data=[...sent];rowsCheck=[0,1,2,3].map(i=>parity(row(i)));colsCheck=[0,1,2,3].map(j=>parity(col(j)));drawGrid('Every row and column agrees with its check bit. Click a bit to damage it.')}
 const badRows=()=>[0,1,2,3].filter(i=>parity(row(i))!==rowsCheck[i]),badCols=()=>[0,1,2,3].filter(j=>parity(col(j))!==colsCheck[j])
 function drawGrid(message){
  const R=badRows(),C=badCols();let s=''
  for(let i=0;i<4;i++){for(let j=0;j<4;j++)s+='<button type="button" aria-label="Row '+(i+1)+', column '+(j+1)+', '+data[i*4+j]+'">'+data[i*4+j]+'</button>';s+='<span class="'+(R.includes(i)?'odd':'')+'">'+rowsCheck[i]+(R.includes(i)?' ✗':' ✓')+'</span>'}
  for(let j=0;j<4;j++)s+='<span class="'+(C.includes(j)?'odd':'')+'">'+colsCheck[j]+(C.includes(j)?' ✗':' ✓')+'</span>'
  $('#stGrid').innerHTML=s+'<span></span>'
  $$('#stGrid button').forEach((b,k)=>b.onclick=()=>{data[k]=1-data[k];drawGrid();$$('#stGrid button')[k]?.focus?.()})
  const damaged=data.filter((b,k)=>b!==sent[k]).length
  $('#stGridRead').textContent=message||(damaged===0?'All checks agree, and the data is as it was.':'You have damaged '+damaged+(damaged===1?' bit. ':' bits. ')+(R.length+C.length?'Rows that disagree: '+(R.map(i=>i+1).join(', ')||'none')+'. Columns: '+(C.map(j=>j+1).join(', ')||'none')+'.':'Every check agrees, so the damage is invisible.'))
 }
 $('#stGridFix').onclick=()=>{
  const R=badRows(),C=badCols()
  if(!R.length&&!C.length){const hidden=data.some((b,k)=>b!==sent[k]);drawGrid(hidden?'The checker sees nothing wrong, yet the data is damaged. Four errors at the corners of a rectangle cancel in every check.':'Nothing to repair.');return}
  if(R.length===1&&C.length===1){const k=R[0]*4+C[0];data[k]=1-data[k];const ok=data.every((b,i)=>b===sent[i]);drawGrid('The checker flipped row '+(R[0]+1)+', column '+(C[0]+1)+'. '+(ok?'The data is whole again.':'All checks now agree, but the data is wrong. Three errors looked like one.'));return}
  drawGrid('The checker knows that something is wrong but cannot tell which bits. This code repairs one error and no more.')
 }
 $('#stGridReset').onclick=newData
 newData()

 practice('#stPractice',[
  ['A punched row has holes at the positions worth 64, 8 and 2. What number does it store?','a whole number',74,.01,'Add the values of the holes.','64 + 8 + 2 = 74, the letter J.'],
  ['A disk turns 6,000 times a minute. What is the average wait for a spot to come round?','milliseconds',5,.01,'Half a turn, or 30,000 / rpm.','30,000 / 6,000 = 5.'],
  ['A laser has a wavelength of 500 nm and the lens an aperture of 0.5. How wide is the spot?','nanometers',500,.5,'Divide the wavelength by twice the aperture.','500 / (2 × 0.5) = 500.'],
  ['How many charge levels must a cell distinguish to store 4 bits?','levels',16,.01,'Multiply 2 by itself.','2⁴ = 16.'],
  ['An SSD was asked for 200 GB of writes and wrote 500 GB to its cells. What is the write amplification?','times',2.5,.01,'Divide physical by requested.','500 / 200 = 2.5.'],
  ['A glass dot can take 16 directions and 4 strengths. How many bits does it hold?','bits',6,.01,'Find the bits for each property and add.','16 directions give 4 bits, 4 strengths give 2.']
 ])
})();
