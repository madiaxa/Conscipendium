'use strict';
let on=false;
function gateView(){
 $('#toggleGate').textContent=on?'Lower gate voltage':'Raise gate voltage';
 $('#channel').innerHTML=on?'<path stroke="var(--neg)" stroke-width="12" d="M218 131H462"/><text x="340" y="167" font-size="17" fill="var(--ink)" text-anchor="middle">Electron channel</text>':'';
 $('#switchRead').textContent=on?'On · Electrons drift from source to drain. Conventional current runs the other way.':'Off · No strong inversion channel. Only small leakage currents flow.'
}
$('#toggleGate').onclick=()=>{on=!on;gateView()};gateView();
function fab(i){
 let strips=(y,h,col,cut)=> (cut?[[50,118],[234,192],[492,118]]:[[50,560]]).map(([x,w])=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+col+'"/>').join('');
 $('#fab').innerHTML=strips(113,57,'var(--neg)')+strips(80,33,'#c89431',i>=3)+(i===4?'':strips(55,25,'var(--pos)',i>=2))+(i===1?[168,426].map(x=>'<rect x="'+x+'" y="6" width="66" height="74" fill="#ffe172" opacity=".68"/>').join(''):'')+'<text x="330" y="150" fill="var(--paper)" text-anchor="middle" font-size="21">Silicon wafer</text>';
 $('#fabRead').textContent=['A light-sensitive resist coats the film on the wafer.','Two exposed stripes become soluble in developer.','Developer opens windows in the resist. The film remains intact.','Etching removes exposed film through the openings.','Removing the remaining resist reveals three separate film regions.'][i]
}
group('#stepsFab',fab);fab(0);
const signed=v=>v>127?v-256:v;
function adder(a,b,sub){
 let c=+sub,out=0,rows=[[],[],[],[],[]];
 for(let i=0;i<8;i++){
  const x=a>>i&1,y=(b>>i&1)^sub,s=x^y^c,next=(x&y)|(c&(x^y));
  [x,y,c,s,next].forEach((v,r)=>rows[r].unshift(v));out|=s<<i;c=next
 }
 return {rows,out,carry:c,overflow:rows[2][0]^c}
}
let byteA=127,byteB=1,minus=0;
function calcByte(){
 const {rows,out,carry,overflow}=adder(byteA,byteB,minus);
 $('#bitTrace').innerHTML='<table class="traceBits"><tr><th>Bit</th>'+[7,6,5,4,3,2,1,0].map(i=>'<th>'+i+'</th>').join('')+'</tr>'+rows.map((r,i)=>'<tr><td>'+['A',minus?'~B':'B','Carry in','Result','Carry out'][i]+'</td>'+r.map(b=>'<td>'+b+'</td>').join('')+'</tr>').join('')+'</table>';
 $('#bitRead').innerHTML='<span>Byte <b>'+out+'</b></span><span>Signed <b>'+signed(out)+'</b></span><span>Carry <b>'+carry+'</b></span><span>Signed overflow <b>'+(overflow?'Yes':'No')+'</b></span>'
}
group('#operation',i=>{minus=i;calcByte()});
range($('#operands'),'lhs','Byte A',0,255,1,byteA,x=>{byteA=x;calcByte()});
range($('#operands'),'rhs','Byte B',0,255,1,byteB,x=>{byteB=x;calcByte()});calcByte();
let inputX=13,machine;
function setupMachine(x){return {pc:0,r:[0,0,0,0],data:null,halt:false,program:[0x1000+x,0x2400,0x3402,0x4400,0x5407,0x6120,0xf000]}}
// 1 + 2 + … + n, by counting R1 down to zero. The table in the lesson explains the codes.
const loopProgram=n=>[0x1000,0x1400+n,0x1801,0x4100,0x9600,0xb403,0x6020,0xf000]
// Cell 32 is the only data cell that these programs use, so data stands for the whole memory.
function execute(m){
 if(m.halt)return;
 const v=m.program[m.pc],op=v>>12,d=v>>10&3,s=v>>8&3,k=v&255,r=m.r;
 switch(op){
 case 1:r[d]=k;break;
 case 2:r[d]=r[s];break;
 case 3:r[d]=r[d]<<k&255;break;
 case 4:r[d]=(r[d]+r[s])&255;break;
 case 5:r[d]=(r[d]+k)&255;break;
 case 6:m.data=r[s];break;
 case 7:r[d]=m.data??0;break;
 case 8:r[d]=r[d]*r[s]&255;break;
 case 9:r[d]=r[d]-r[s]&255;break;
 case 10:m.pc=k;return
 case 11:if(r[d]){m.pc=k;return}break;
 case 15:m.halt=true;return
 }
 m.pc++
}
function cpuRender(){
 const m=machine,n=m.pc;
 $('#listing').innerHTML=m.program.map((v,i)=>'<div class="'+(n===i?'here':'')+'">'+i+' &nbsp; '+v.toString(16).toUpperCase()+' &nbsp; '+['LDI R0, '+inputX,'MOV R1, R0','SHL R1, 2','ADD R1, R0','ADDI R1, 7','ST R1, [32]','HALT'][i]+'</div>').join('');
 $('#registers').innerHTML=['PC = '+n,...m.r.map((v,i)=>'R'+i+' = '+v),'[32] = '+(m.data??'—')].map(s=>'<div>'+s+'</div>').join('');
 $('#cpuStep').disabled=$('#cpuRun').disabled=m.halt;
 $('#cpuMessage').textContent=m.halt?'Halted. Exact value '+(inputX*5+7)+'. Stored low byte '+m.data+'.':['Ready. Load the argument.','Loaded x. Copy it to keep the original available.','The copy will be multiplied by four.','Shift complete. Add the original x.','R1 holds the low byte of 5x.','Store the result at address 32.','Memory updated. HALT is next.'][n]
}
function cpuReset(){machine=setupMachine(inputX);cpuRender()}
range($('#cpuInput'),'xbyte','Input x',0,255,1,inputX,x=>{inputX=x;cpuReset()});
$('#cpuStep').onclick=()=>{execute(machine);cpuRender()};$('#cpuRun').onclick=()=>{while(!machine.halt)execute(machine);cpuRender()};$('#cpuReset').onclick=cpuReset;cpuReset();
const coreParts=[
 ['Fetch & predict','The PC supplies the next instruction address. A predictor proposes the next path before branches resolve.'],
 ['L1 instruction','A small, fast instruction cache supplies recently used code to the decoder.'],
 ['Decode & issue','Instruction fields become control operations. Ready work is directed to execution units.'],
 ['Registers','Fast local storage supplies operands and receives results. A load writes its returned data here.'],
 ['Integer ALU','Adders, shifters and Boolean logic compute integer results and comparisons.'],
 ['Float & vector','Arithmetic lanes operate on floating-point values or several packed data elements at once.'],
 ['Load & store','The address unit combines a base and offset. Translation hardware maps virtual addresses before memory access.'],
 ['L1 data','The private data cache checks the line tag and reads a selected byte or word on a hit. A miss goes to the shared cache.']
];
const rest=[['Shared L2 cache','Both cores reuse data and instruction lines here. A missing line is requested from the memory system.'],['Coherent interconnect','Moves requests and responses between caches and controllers, coordinating shared copies.'],['Memory controller','Schedules off-chip DRAM transfers. In this example the requested line returns to the caches through the interconnect.'],['I/O interface','Connects the chip to external devices through communication links.'],['Clock & power','Distributes timing signals and manages power states. The actual clock and power networks span the die.']];
const parts=[...coreParts,...coreParts,...rest],route=[0,1,2,3,6,7,17,16,17,18,17,16,7,3];
const block=i=>'<button data-region="'+i+'" aria-pressed="false">'+parts[i][0]+'</button>';
$('#floorplan').innerHTML=[0,1].map(k=>'<div class="core"><strong>Core '+k+'</strong>'+coreParts.map((_,j)=>block(j+8*k)).join('')+'</div>').join('')+'<div class="outside">'+rest.map((_,j)=>block(j+16)).join('')+'</div>';
let cursor=-1;
function showBlock(i){
 $$('#floorplan button').forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
 const label=cursor<0?'':'Load '+(cursor+1)+' of '+route.length+' · ';
 const notes={8:'The lookup missed. The request continues to the memory controller.',10:'The response carries a complete cache line back toward L2.',11:'L2 installs the returned cache line and passes it to the requesting core.',12:'L1 fills the line and selects the requested word.',13:'The destination register receives the word. The load is complete.'};
 $('#floorText').innerHTML='<strong>'+label+(i<16?'Core '+(i>>3)+' · ':'')+parts[i][0]+'</strong><br>'+(notes[cursor]||parts[i][1]);
 $('#traceChip').textContent=cursor<0?'Trace a load':cursor===route.length-1?'Restart trace':'Next stage'
}
$$('#floorplan button').forEach((b,i)=>b.onclick=()=>{cursor=-1;showBlock(i)});
$('#traceChip').onclick=()=>{cursor=(cursor+1)%route.length;showBlock(route[cursor])};showBlock(0);
// The experiments added on 26 December 2026. The models are plain functions, so that verify.cjs can test them.
const cpuRect=(x,y,w,h,f='soft',s='ink',k=2,r=4)=>'<rect x="'+(+x).toFixed(1)+'" y="'+(+y).toFixed(1)+'" width="'+Math.max(0,w).toFixed(1)+'" height="'+Math.max(0,h).toFixed(1)+'" rx="'+r+'" fill="'+(f==='none'?f:'var(--'+f+')')+'" stroke="'+(s==='none'?s:'var(--'+s+')')+'" stroke-width="'+k+'"/>'
const cpuPlural=(n,word)=>n+' '+word+(n===1?'':'s')
const cpuModels={
 // Current of an invented transistor in amperes. Below the threshold it falls tenfold for every 85 mV.
 current:(gate,threshold)=>gate<threshold?1e-6*10**((gate-threshold)/.085):1e-6+5e-4*(gate-threshold)**2,
 // Whole dies on a wafer 300 mm wide, and the ones that a defect hits. The defects fall at fixed pseudo-random places.
 wafer(side,density){
  const dies=[],n=Math.ceil(150/side),area=side*side/100
  for(let i=-n;i<n;i++)for(let j=-n;j<n;j++)if(Math.max(Math.abs(i),Math.abs(i+1))**2+Math.max(Math.abs(j),Math.abs(j+1))**2<=(150/side)**2)dies.push([i,j])
  let seed=12345;const next=()=>(seed=(seed*48271)%2147483647)/2147483647
  const spots=[],bad=new Set(),known=new Set(dies.map(String))
  while(spots.length<Math.round(density*Math.PI*225)){const x=300*next()-150,y=300*next()-150;if(x*x+y*y<=22500){spots.push([x,y]);const key=Math.floor(x/side)+','+Math.floor(y/side);if(known.has(key))bad.add(key)}}
  return {dies,spots,bad,area,expected:Math.exp(-density*area)}
 },
 // Pull-up and pull-down networks. Each branch is a list of inputs in series.
 gates:{NOT:{down:[['A']],up:[['A']]},NAND:{down:[['A','B']],up:[['A'],['B']]},NOR:{down:[['A'],['B']],up:[['A','B']]}},
 gate(kind,v){const g=cpuModels.gates[kind],up=g.up.some(p=>p.every(k=>!v[k])),down=g.down.some(p=>p.every(k=>v[k]));return {up,down,out:up?1:0}},
 // The smallest sum of products for a table with three inputs. A term is [mask of inputs used, their values].
 minimize(table){
  const on=[0,1,2,3,4,5,6,7].filter(i=>table[i]);if(!on.length)return []
  const terms=[];for(let mask=0;mask<8;mask++)for(let val=0;val<8;val++)if((val&mask)===val){const cover=[0,1,2,3,4,5,6,7].filter(i=>(i&mask)===val);if(cover.every(i=>table[i]))terms.push({mask,val,cover})}
  const prime=terms.filter(t=>!terms.some(u=>u!==t&&(u.mask&t.mask)===u.mask&&u.mask!==t.mask&&t.cover.every(i=>u.cover.includes(i))))
  const bits=m=>(m&1)+(m>>1&1)+(m>>2&1);let best=null,cost=1e9
  for(let s=1;s<1<<prime.length;s++){const pick=prime.filter((_,i)=>s>>i&1),c=pick.length*10+pick.reduce((a,t)=>a+bits(t.mask),0);if(c<cost&&on.every(i=>pick.some(t=>t.cover.includes(i)))){best=pick;cost=c}}
  return best
 },
 // Output of a latch and of an edge-triggered flip-flop at time t. The clock is high from 1 to 2, 3 to 4 and so on.
 stored(kind,data,t){
  const clock=x=>x>=1&&Math.floor(x)%2===1
  if(kind==='latch'){if(clock(t))return data(t);const fall=Math.floor(t);return t<1?0:data(fall-1e-6)}
  const edge=Math.floor((t-1)/2)*2+1;return t<1?0:data(edge-1e-6)
 },
 // Sign, exponent and fraction of the nearest number in binary32.
 float(x){const view=new DataView(new ArrayBuffer(4));view.setFloat32(0,x);const n=view.getUint32(0);return {bits:n.toString(2).padStart(32,'0'),sign:n>>>31,exponent:n>>>23&255,fraction:n&8388607,value:view.getFloat32(0)}},
 // Cycle by cycle timing of a five-stage pipeline. An instruction is {t:text,d:destination,s:[sources],load,taken}.
 pipeline(program,forward){
  const ready={},rows=[];let fetch=0,free=0
  for(const p of program){
   let decode=Math.max(fetch+1,free)
   for(const r of p.s)if(r in ready)decode=Math.max(decode,ready[r])
   rows.push({...p,fetch,decode,wait:decode-fetch-1})
   const execute=decode+1
   if(p.d)ready[p.d]=forward?execute+(p.load?1:0):execute+2
   free=decode+1;fetch=p.taken?execute+1:decode
  }
  return {rows,cycles:rows.at(-1).decode+4}
 },
 programs:{
  'Independent':[['ADD R1, R2, R3','R1',['R2','R3']],['SUB R4, R5, R6','R4',['R5','R6']],['ADD R7, R2, R5','R7',['R2','R5']],['SUB R8, R3, R6','R8',['R3','R6']]],
  'A chain of sums':[['ADD R1, R2, R3','R1',['R2','R3']],['ADD R1, R1, R4','R1',['R1','R4']],['ADD R1, R1, R5','R1',['R1','R5']],['ADD R1, R1, R6','R1',['R1','R6']]],
  'Load, then use':[['LD R1, [R2]','R1',['R2'],1],['ADD R3, R1, R4','R3',['R1','R4']],['SUB R5, R3, R6','R5',['R3','R6']],['ADD R7, R2, R4','R7',['R2','R4']]],
  'A taken branch':[['ADD R1, R2, R3','R1',['R2','R3']],['JNZ R1, loop','',['R1'],0,1],['ADD R4, R5, R6','R4',['R5','R6']],['SUB R7, R4, R2','R7',['R4','R2']]]
 },
 // Outcomes of one branch, 200 times. 1 means taken.
 patterns:{
  'Loop of ten':i=>+(i%10!==9),'Taken, taken, not':i=>+(i%3!==2),'Every other time':i=>i%2,
  'A biased coin':(()=>{let s=77;const list=Array.from({length:200},()=>+((s=s*48271%2147483647)/2147483647<.7));return i=>list[i]})()
 },
 predict(kind,pattern,n=200){
  let last=1,count=2,past=0;const table=Array(16).fill(2),out=[]
  for(let i=0;i<n;i++){
   const real=pattern(i),guess=kind===0?1:kind===1?last:kind===2?+(count>1):+(table[past]>1)
   out.push([real,guess]);last=real;count=Math.max(0,Math.min(3,count+(real?1:-1)));table[past]=Math.max(0,Math.min(3,table[past]+(real?1:-1)));past=(past*2+real)&15
  }
  return {out,right:out.filter(([a,b])=>a===b).length/n}
 },
 // Issue times of eight instructions. Each row is [text, latency or 'load', needed rows].
 work:[['LD  R1, [a]','load',[]],['ADD R2, R1, 1',1,[0]],['MUL R3, R2, R2',3,[1]],['LD  R4, [b]',2,[]],['ADD R5, R4, 1',1,[3]],['MUL R6, R5, R5',3,[4]],['ADD R7, R5, R6',1,[4,5]],['ADD R8, R3, R7',1,[2,6]]],
 schedule(width,load,free){
  const list=cpuModels.work.map(([t,l,need])=>({t,l:l==='load'?load:l,need,start:-1})),done=i=>list[i].start>=0?list[i].start+list[i].l:1e9
  for(let c=0,left=list.length;left;c++){let slots=width;for(const p of list){if(p.start>=0)continue;if(slots&&p.need.every(i=>done(i)<=c)){p.start=c;slots--;left--}else if(!free)break}}
  return {list,cycles:Math.max(...list.map(p=>p.start+p.l))}
 },
 // Share of misses when a square table of 4-byte numbers is read once. 32 KiB, 64-byte lines, 8 places in each of 64 sets.
 misses(n,byColumn){
  const tags=new Int32Array(512).fill(-1);let miss=0
  for(let a=0;a<n;a++)for(let b=0;b<n;b++){
   const line=((byColumn?b*n+a:a*n+b)*4)>>6,base=(line&63)*8;let w=0
   while(w<8&&tags[base+w]!==line)w++
   if(w===8){miss++;w=7}
   for(;w;w--)tags[base+w]=tags[base+w-1]
   tags[base]=line
  }
  return miss/n/n
 },
 // One line in two private caches, with the states of the Illinois protocol.
 share(state,core,write){
  const s=[...state],o=1-core;let bus=0,why
  if(!write){
   if(s[core]!=='I')why='The copy is valid, so the core reads it without telling anybody.'
   else{bus=1;const had=s[o];if(had==='I'){s[core]='E';why='No other cache has the line. It comes from memory and is exclusive.'}else{s[core]=s[o]='S';why=had==='M'?'The other core holds the only current copy. It hands the line over, and memory is brought up to date.':'The other core has the line too, so both copies are now shared.'}}
  }else if(s[core]==='M')why='The line is already modified here. The write is silent.'
  else if(s[core]==='E'){s[core]='M';why='No other cache has the line, so the write needs no message.'}
  else{bus=1;why=s[core]==='S'?'The other copy must go first. A message makes it invalid, and then the write proceeds.':s[o]==='I'?'The line is fetched for writing.':s[o]==='M'?'The other core gives up its modified line, and this core takes it over.':'The line is fetched for writing, and the other copy becomes invalid.';s[core]='M';s[o]='I'}
  return {state:s,bus,why}
 },
 speedup:(serial,n)=>1/(serial+(1-serial)/n),
 // Time for one instruction in ps. Logic of 3,000 ps is cut into k stages with 90 ps for each register, and an upset costs k cycles.
 depth:(k,upsets)=>(3000/k+90)*(1+upsets/100*k),
 lanes(n,share){const all=share**n,none=(1-share)**n,both=1-all-none;return {both,time:both*11+all*10+none*1,ideal:share*10+(1-share)}}
}
;(function(){
 const M=cpuModels,say=(id,t)=>{$('#'+id).textContent=t},draw=(id,g)=>{$('#'+id).innerHTML=g}
 const mark=(id,on)=>$(id).setAttribute('aria-pressed',String(on))
 const amps=a=>a>=1e-6?round(a*1e6,0)+' µA':a>=1e-9?round(a*1e9,1)+' nA':round(a*1e12,1)+' pA'
 // Threshold voltage
 sliders('#cuCurveVars',[['Threshold voltage (V)',.15,.6,.05,.4]],vt=>{
  const pts=[];for(let v=0;v<1.001;v+=.01)pts.push([v,Math.log10(M.current(v,vt))])
  plotChart('#cuCurve',[['',pts,'red']],[0,1,-14,-2],'gate voltage (V)','power of ten of the current in amperes',[[0,pts[0][1],'','ink'],[1,pts.at(-1)[1],'on','ink']])
  const on=M.current(1,vt),off=M.current(0,vt)
  say('cuCurveRead','With the gate at 1 V the transistor carries '+amps(on)+'. With the gate at 0 V it still leaks '+amps(off)+'. A billion such transistors, all switched off, would leak '+(off*1e9>=1?round(off*1e9,1)+' A':round(off*1e12,1)+' mA')+' together.')
 })
 // Yield
 sliders('#cuYieldVars',[['Side of the die (mm)',8,28,1,10],['Defects per square centimeter',0,.5,.05,.1]],(side,d)=>{
  const w=M.wafer(side,d),sc=132/150,X=v=>155+v*sc,cell=side*sc;let ok='',no=''
  for(const [i,j] of w.dies){const p='M'+(X(i*side)+.6).toFixed(1)+' '+(X(j*side)-4.4).toFixed(1)+'h'+(cell-1.2).toFixed(1)+'v'+(cell-1.2).toFixed(1)+'h-'+(cell-1.2).toFixed(1)+'z';if(w.bad.has(i+','+j))no+=p;else ok+=p}
  let g='<circle cx="155" cy="150" r="134" fill="var(--soft)" stroke="var(--ink)" stroke-width="2"/><path d="'+(ok||'M0 0')+'" fill="var(--paper)" stroke="var(--neg)"/><path d="'+(no||'M0 0')+'" fill="var(--pos)"/>'
  for(const [x,y] of w.spots)g+='<circle cx="'+X(x).toFixed(1)+'" cy="'+(X(y)-5).toFixed(1)+'" r="2.2" fill="var(--ink)"/>'
  const good=w.dies.length-w.bad.size
  g+=svgTag(330,70,'dies on the wafer','muted')+svgTag(330,96,w.dies.length)+svgTag(330,140,'good dies','muted')+svgTag(330,166,good)+svgTag(330,210,'formula expects','muted')+svgTag(330,236,round(100*w.expected,0)+'% good')
  draw('cuYield',g)
  say('cuYieldRead',good+' of '+w.dies.length+' dies work, or '+round(100*good/w.dies.length,0)+'%. If the wafer costs $10,000, each good die costs '+(good?'$'+commas(10000/good):'more than anyone can pay')+'.')
 })
 // CMOS gates
 let kind='NOT';const vin={A:0,B:0}
 const gateDraw=()=>{
  const g=M.gates[kind],r=M.gate(kind,vin),X=310;let s=svgSeg(150,26,470,26,'ink',3)+svgTag(484,31,'supply, 1')+svgSeg(150,314,470,314,'ink',3)+svgTag(484,319,'ground, 0')
  const net=(paths,y0,y1,low,live)=>{
   paths.forEach((p,i)=>{
    const x=X+(paths.length>1?(i?70:-70):0),on=p.every(k=>low?!vin[k]:vin[k]),h=(y1-y0)/p.length,c=on?'red':'muted',w=on?5:2
    p.forEach((k,j)=>{const a=y0+j*h,m=a+h/2,closed=low?!vin[k]:!!vin[k];s+=svgSeg(x,a,x,m-15,c,w)+(closed?svgSeg(x,m-15,x,m+15,on?'red':'ink',on?5:3):svgSeg(x,m+15,x+17,m-12,'muted',3))+svgSeg(x,m+15,x,a+h,c,w)+svgTag(x-20,m+6,k+' = '+vin[k],closed?'ink':'muted','end')})
    if(x!==X)s+=svgSeg(x,low?y1:y0,X,low?y1:y0,c,w)
   })
  }
  net(g.up,26,146,true);net(g.down,194,314,false)
  s+=svgSeg(X,146,X,194,'red',5)+svgSeg(X,170,470,170,'red',5)+svgTag(484,176,'output '+r.out,'red')
  draw('cuGate',s);mark('#cuGateA',!!vin.A);mark('#cuGateB',!!vin.B)
  $('#cuGateA').textContent='Set A to '+(1-vin.A);$('#cuGateB').textContent='Set B to '+(1-vin.B);$('#cuGateB').disabled=kind==='NOT'
  say('cuGateRead',(kind==='NOT'?'NOT with A = '+vin.A:kind+' with A = '+vin.A+' and B = '+vin.B)+'. The '+(r.up?'upper':'lower')+' network conducts and joins the output to the '+(r.up?'supply':'ground')+', so the output is '+r.out+'. The other network is open.')
 }
 $('#cuGateA').onclick=()=>{vin.A=1-vin.A;gateDraw()};$('#cuGateB').onclick=()=>{vin.B=1-vin.B;gateDraw()}
 bank('#cuGateKind',['NOT','NAND','NOR'],i=>{kind=['NOT','NAND','NOR'][i];gateDraw()},1)
 // Any truth table
 const table=[0,0,0,1,0,1,1,1]
 $('#cuTable').innerHTML='<div class="tableView" tabindex="0" role="region" aria-label="Truth table with an output that you can change"><table><tr><th>A</th><th>B</th><th>C</th><th>Output</th></tr>'+table.map((v,i)=>'<tr><td>'+(i>>2)+'</td><td>'+(i>>1&1)+'</td><td>'+(i&1)+'</td><td><button type="button" class="secondary" id="cuOut'+i+'"></button></td></tr>').join('')+'</table></div>'
 const tableDraw=()=>{
  table.forEach((v,i)=>{const b=$('#cuOut'+i);b.textContent=v;b.setAttribute('aria-label','Output for A '+(i>>2)+', B '+(i>>1&1)+', C '+(i&1)+' is '+v+'. Press to change it.')})
  const name=(mask,val)=>['A','B','C'].map((k,j)=>mask>>(2-j)&1?(val>>(2-j)&1?k:'NOT '+k):'').filter(Boolean).join(' AND ')
  const rows=table.map((v,i)=>v?i:-1).filter(i=>i>=0),small=M.minimize(table)
  const join=list=>list.map(t=>list.length>1?'('+t+')':t).join(' OR ')
  $('#cuTableRead').innerHTML=rows.length===0?'The output is always 0. It needs no gates, only a wire to ground.':rows.length===8?'The output is always 1. It needs no gates, only a wire to the supply.':'<b>One term for each 1:</b> '+join(rows.map(i=>name(7,i)))+'<br><b>Shortest form of this kind:</b> '+join(small.map(t=>name(t.mask,t.val)))+'<br>The first form has '+cpuPlural(rows.length*3,'input')+' to its AND gates and the second '+small.reduce((a,t)=>a+name(t.mask,t.val).split(' AND ').length,0)+'.'
 }
 table.forEach((_,i)=>{$('#cuOut'+i).onclick=()=>{table[i]=1-table[i];tableDraw()}});tableDraw()
 // Latch and flip-flop
 let store='flip-flop',begin=3.3
 const waves=()=>{
  const data=t=>+(t>=.4&&t<1.6||t>=begin&&t<begin+.5||t>=6.3&&t<8.5),clock=t=>+(t>=1&&Math.floor(t)%2===1),q=t=>M.stored(store,data,t),X=t=>86+t*57
  const wave=(f,y,c,w)=>{let d='',old=null,n=0;for(let i=0;i<=1800;i++){const t=i/200,v=f(t);if(v!==old){d+=(old===null?'M'+X(t).toFixed(1)+' ':'H'+X(t).toFixed(1)+'V')+(y-v*44);if(old!==null)n++;old=v}}return ['<path d="'+d+'H'+X(9)+'" fill="none" stroke="var(--'+c+')" stroke-width="'+w+'"/>',n]}
  let g='';for(const e of [1,3,5,7])g+=svgSeg(X(e),24,X(e),268,'line',2,'5 5')
  const [a]=wave(clock,84,'muted',3),[b]=wave(data,164,'neg',3),[c,n]=wave(q,244,'red',4)
  g+=a+b+c+svgTag(10,70,'clock','muted')+svgTag(10,150,'input','neg')+svgTag(10,230,'stored','red')+svgTag(X(9),290,'time','muted','end')
  draw('cuWave',g);const seen=Array.from({length:101},(_,i)=>q(begin+i*.005)).some(Boolean)
  const edge=[3,5].some(e=>begin<e&&begin+.5>=e)
  say('cuWaveRead','The '+store+' changes its output '+cpuPlural(n,'time')+'. The short pulse on the input '+(store==='latch'?seen?'arrives while the clock is high, and it shows at the output at once.':'falls while the clock is low, and the latch ignores it.':edge?'covers a rising edge, so it is stored for a whole cycle.':'lies between two rising edges, so the flip-flop never sees it.'))
 }
 bank('#cuWaveKind',['Latch','Flip-flop'],i=>{store=i?'flip-flop':'latch';waves()},1)
 sliders('#cuWaveVars',[['Start of the short pulse',2.1,5.4,.1,3.3]],v=>{begin=v;waves()})
 // Bits of a floating-point number
 const floatDraw=()=>{
  const raw=String($('#cuFloatIn').value).trim(),x=Number(raw)
  if(!raw||!Number.isFinite(x)){say('cuFloatRead','Enter a number, such as 13.25 or −0.1.');return}
  const f=M.float(x),e=f.exponent
  $('#cuFloatBits').innerHTML='<table><tr><th>Part</th><th>Bits</th><th>Meaning</th></tr><tr><td>Sign</td><td><code>'+f.sign+'</code></td><td>'+(f.sign?'negative':'positive')+'</td></tr><tr><td>Exponent</td><td><code>'+f.bits.slice(1,9)+'</code></td><td>'+(e===255?'reserved for infinity and NaN':e===0?'reserved for zero and the smallest numbers':e+' − 127 = '+String(e-127).replace('-','−'))+'</td></tr><tr><td>Fraction</td><td><code>'+f.bits.slice(9)+'</code></td><td>'+(e===255?'zero, for infinity':(e?'1':'0')+' + '+commas(f.fraction)+' / 8,388,608')+'</td></tr></table>'
  say('cuFloatRead',!Number.isFinite(f.value)?'The number is too large for 32 bits and becomes infinity.':f.value===x?'This number is stored exactly.':'The nearest number that fits is '+String(f.value).replace('-','−')+'. The original does not fit, so it was rounded.')
 }
 $('#cuFloatIn').oninput=floatDraw;floatDraw()
 // Datapath
 const wires={pc:'M70 112V80',word:'M158 52H190',dec:'M250 82V116',srcD:'M308 134H328V84H336',regA:'M396 100V200',regB:'M446 100V200',imm:'M308 160H378V200',aluW:'M430 252V274H576V68H500',memA:'M220 176V200',memD:'M344 100V230H262',memW:'M186 262V286H594V46H500',immW:'M298 116V100H316V48H336',jump:'M190 136H128',zero:'M362 100V187H100V158'}
 const routes=[
  ['LDI R1, 7',['pc','word','dec','srcD','immW'],'The number 7 travels from the instruction word straight to the register file.','register write'],
  ['ADD R1, R0',['pc','word','dec','srcD','regA','regB','aluW'],'Both registers are read. The ALU adds them, and the sum returns to R1.','register write, ALU adds'],
  ['ADDI R1, 7',['pc','word','dec','srcD','regA','imm','aluW'],'The second input of the ALU takes the number from the instruction, not a register.','register write, ALU adds, second input from the word'],
  ['LD R1, [32]',['pc','word','dec','srcD','memA','memW'],'The address 32 goes to the data memory. The byte that comes back is written to R1.','register write, value from memory'],
  ['ST R1, [32]',['pc','word','dec','srcD','memA','memD'],'The address and the value both go to the data memory. No register changes.','memory write'],
  ['JNZ R1, 3',['pc','word','dec','srcD','jump','zero'],'R1 is compared with zero. If it is not zero, the program counter takes the number 3 from the word.','counter takes the target if R1 is not zero']]
 bank('#cuPathPick',routes.map(r=>r[0]),i=>{
  const [,on,text,signals]=routes[i],line=k=>'<path d="'+wires[k]+'" fill="none" stroke="var(--'+(on.includes(k)?'red':'line')+')" stroke-width="'+(on.includes(k)?5:3)+'" stroke-linejoin="round"/>'
  const box=(x,y,w,h,a,b,act)=>cpuRect(x,y,w,h,act?'tint':'paper',act?'red':'muted')+svgTag(x+w/2,y+h/2+(b?-3:6),a,'ink','middle')+(b?svgTag(x+w/2,y+h/2+19,b,'muted','middle'):'')
  const alu=on.includes('aluW'),mem=on.includes('memA'),off=Object.keys(wires).filter(k=>!on.includes(k))
  draw('cuPath',off.map(line).join('')+on.map(line).join('')+box(18,22,140,58,'Instruction','memory',1)+box(190,22,120,60,'Word','16 bits',1)+box(18,112,110,46,'Counter','',1)+box(190,116,118,60,'Decoder','',1)+box(336,22,164,78,'Registers','R0 to R3',1)+box(110,200,152,62,'Data memory','',mem)+box(350,200,150,52,'ALU','',alu))
  $('#cuPathRead').innerHTML='<b>'+routes[i][0]+'.</b> '+text+'<br><b>Control signals switched on:</b> '+signals+'.'
 },1)
 // A loop in machine code
 let loopN=5,chip,steps
 const loopText=()=>['LDI R0, 0','LDI R1, '+loopN,'LDI R2, 1','ADD R0, R1','SUB R1, R2','JNZ R1, 3','ST R0, [32]','HALT']
 const loopReset=()=>{chip={pc:0,r:[0,0,0,0],data:null,halt:false,program:loopProgram(loopN)};steps=0;loopDraw()}
 const loopDraw=()=>{
  const t=loopText(),n=chip.pc
  $('#cuLoopList').innerHTML=chip.program.map((v,i)=>'<div class="'+(i===n?'here':'')+'">'+i+' &nbsp; '+v.toString(16).toUpperCase().padStart(4,'0')+' &nbsp; '+t[i]+'</div>').join('')
  $('#cuLoopRegs').innerHTML=['PC = '+n,'R0 = '+chip.r[0],'R1 = '+chip.r[1],'R2 = '+chip.r[2],'[32] = '+(chip.data??'—'),'steps = '+steps].map(s=>'<div>'+s+'</div>').join('')
  $('#cuLoopStep').disabled=$('#cuLoopRun').disabled=chip.halt
  say('cuLoopRead',chip.halt?'Halted after '+steps+' instructions. Cell 32 holds '+chip.data+'.'+(loopN===0?' With n = 0 the subtraction wrapped to 255, so the loop ran 256 times.':loopN*(loopN+1)/2>255?' The true sum is '+loopN*(loopN+1)/2+', which does not fit in a byte.':' That is 1 + 2 + … + '+loopN+'.'):n===5?(chip.r[1]?'R1 is '+chip.r[1]+', not zero. The jump will be taken, back to word 3.':'R1 is zero. The jump will not be taken.'):'Next: '+t[n]+'.')
 }
 const loopStep=()=>{if(!chip.halt){execute(chip);steps++}}
 sliders('#cuLoopVars',[['n',0,25,1,5]],n=>{loopN=n;loopReset()})
 $('#cuLoopStep').onclick=()=>{loopStep();loopDraw()};$('#cuLoopRun').onclick=()=>{while(!chip.halt)loopStep();loopDraw()};$('#cuLoopBack').onclick=loopReset
 // Pipeline
 let prog='A chain of sums',forward=false
 const pipeDraw=()=>{
  const list=M.programs[prog].map(([t,d,s,load,taken])=>({t,d,s,load,taken})),{rows,cycles}=M.pipeline(list,forward),W=(620-186)/Math.max(cycles,8);let g=''
  for(let c=0;c<cycles;c++)g+=svgTag(186+W*(c+.5),24,c+1,'muted','middle')
  rows.forEach((r,i)=>{
   const y=36+i*50;g+=svgTag(4,y+27,r.t)
   const cell=(c,s,f,k)=>cpuRect(186+W*c+1,y,W-2,40,f,k,1.5,3)+svgTag(186+W*(c+.5),y+26,s,k==='muted'?'muted':'ink','middle')
   g+=cell(r.fetch,'F','soft','ink');for(let c=r.fetch+1;c<r.decode;c++)g+=cell(c,'–','paper','muted')
   ;['D','X','M','W'].forEach((s,j)=>{g+=cell(r.decode+j,s,s==='X'?'tint':'soft',s==='X'?'red':'ink')})
  })
  draw('cuPipe',g);const lost=cycles-8
  $('#cuPipeForward').textContent=forward?'Remove the shortcuts':'Add forwarding shortcuts'
  say('cuPipeRead','Four instructions take '+cycles+' cycles. '+(lost?cpuPlural(lost,'cycle')+' of these '+(lost===1?'is':'are')+' lost to waiting.':'That is the best possible, 5 + 4 − 1.')+(prog==='A taken branch'?' The branch settles its target in stage X, so the next useful fetch comes one cycle later.':''))
 }
 $('#cuPipeForward').onclick=()=>{forward=!forward;pipeDraw()}
 bank('#cuPipeKind',Object.keys(M.programs),i=>{prog=Object.keys(M.programs)[i];pipeDraw()},1)
 // Pipeline depth
 sliders('#cuDepthVars',[['Upsets in 100 instructions',0,12,1,4],['Number of stages',1,60,1,5]],(u,k)=>{
  const f=n=>M.depth(n,u),pts=[];for(let n=2;n<=60;n++)pts.push([n,f(n)]);let best=1;for(let n=1;n<=60;n++)if(f(n)<f(best))best=n
  plotChart('#cuDepth',[['',pts,'red']],[0,60,0,1600],'number of stages','time for each instruction (ps)',[[best,f(best),'best: '+best,'ink'],...(k===best?[]:[[k,f(k),'','red']])])
  say('cuDepthRead','With '+cpuPlural(k,'stage')+' the clock runs at '+round(1000/(3000/k+90),2)+' GHz, and an instruction takes '+commas(f(k))+' ps on average. '+(u?'The shortest time is reached with '+best+' stages.':'Without upsets, more stages always help a little.'))
 })
 // Branch prediction
 let way='Loop of ten',pre=1
 const names=['Always taken','Same as last time','Two-bit counter','History of four']
 const guessDraw=()=>{
  const all=names.map((_,i)=>M.predict(i,M.patterns[way])),{out}=all[pre];let g=svgTag(4,34,'branch','muted')+svgTag(4,84,'guess','muted')
  out.slice(0,30).forEach(([real,guess],i)=>{const x=78+i*18,miss=real!==guess;g+=cpuRect(x,14,15,28,real?'neg':'paper','neg',1.5,2)+cpuRect(x,64,15,28,guess?'neg':'paper','neg',1.5,2)+(miss?svgSeg(x+1,104,x+14,122,'red',3)+svgSeg(x+14,104,x+1,122,'red',3):'')})
  g+=svgTag(4,120,'wrong','red')+svgTag(78,152,'filled = taken, empty = not taken','muted')
  names.forEach((n,i)=>{const y=172+i*34;g+=svgTag(4,y+19,n,i===pre?'red':'ink')+cpuRect(200,y,330*all[i].right,24,i===pre?'pos':'line','none',0,2)+svgTag(612,y+19,round(100*all[i].right,0)+'%',i===pre?'red':'ink','end')})
  draw('cuGuess',g);const m=1-all[pre].right
  say('cuGuessRead','“'+names[pre]+'” is right in '+round(100*(1-m),0)+'% of 200 branches. If every fifth instruction is a branch and a wrong guess costs 15 cycles, each instruction takes '+round(1+.2*15*m,2)+' cycles on average in place of 1.')
 }
 bank('#cuGuessPattern',Object.keys(M.patterns),i=>{way=Object.keys(M.patterns)[i];guessDraw()},0)
 bank('#cuGuessKind',names,i=>{pre=i;guessDraw()},1)
 // Out-of-order execution
 let free=false,wide=1,wait=2
 const orderDraw=()=>{
  const {list,cycles}=M.schedule(wide,wait,free),span=Math.max(cycles,12),W=418/span;let g=''
  for(let c=0;c<=span;c+=span>24?4:2)g+=svgTag(180+W*c,22,c,'muted','middle')+svgSeg(180+W*c,30,180+W*c,320,'line',1)
  list.forEach((p,i)=>{const y=38+i*35;g+=svgTag(4,y+20,p.t)+cpuRect(180+W*p.start,y,W*p.l,27,p.l>=wait&&i===0?'pos':'tint','red',1.5,3)})
  draw('cuOrder',g);const other=M.schedule(wide,wait,!free).cycles
  $('#cuOrderKind').textContent=free?'Start them in program order':'Start them when ready'
  say('cuOrderRead',(free?'Started as soon as their inputs are ready':'Started in program order')+', the eight instructions take '+cycles+' cycles. The other way takes '+other+'.')
 }
 $('#cuOrderKind').onclick=()=>{free=!free;orderDraw()}
 sliders('#cuOrderVars',[['Instructions started in one cycle, at most',1,4,1,2],['Cycles until the first load arrives',2,30,1,10]],(a,b)=>{wide=a;wait=b;orderDraw()})
 // Cache
 sliders('#cuCacheVars',[['Rows and columns in the table',32,640,4,256]],n=>{
  const rate=[M.misses(n,false),M.misses(n,true)],t=rate.map(m=>1+m*14);let g=''
  ;['Along the rows','Down the columns'].forEach((s,i)=>{const y=20+i*92;g+=svgTag(4,y+16,s)+cpuRect(4,y+28,500,34,'soft','muted',1,3)+cpuRect(4,y+28,500*rate[i],34,i?'pos':'neg','none',0,3)+svgTag(612,y+51,round(100*rate[i],1)+'%','ink','end')})
  draw('cuCache',g)
  say('cuCacheRead','The table fills '+round(n*n*4/1024,0)+' KiB. Reading along the rows misses in '+round(100*rate[0],1)+'% of the reads, and reading down the columns in '+round(100*rate[1],1)+'%. If a hit costs 1 cycle and a miss 14 more, '+(Math.abs(t[1]/t[0]-1)<.05?'both orders take about the same time.':'the columns take '+round(t[1]/t[0],1)+' times as long.'))
 })
 // Coherence
 let lines=['I','I'],sent=0,last='Nothing has happened yet. Neither cache has the line.'
 const full={M:'modified',E:'exclusive',S:'shared',I:'invalid'}
 const shareDraw=()=>{
  let g=svgSeg(160,150,460,150,'muted',4)+svgSeg(310,150,310,190,'muted',4)+cpuRect(210,190,200,50,'soft','muted')+svgTag(310,221,lines.includes('M')?'Memory, out of date':'Memory, current',lines.includes('M')?'red':'ink','middle')
  ;[0,1].forEach(i=>{const x=i?360:60,live=lines[i]!=='I';g+=svgSeg(x+100,110,x+100,150,'muted',4)+cpuRect(x,20,200,90,live?'tint':'paper',live?'red':'muted')+svgTag(x+100,52,'Cache of core '+i,'ink','middle')+svgTag(x+100,86,lines[i]+', '+full[lines[i]],live?'red':'muted','middle')})
  draw('cuShare',g);say('cuShareRead',last+' Messages so far: '+sent+'.')
 }
 const act=(core,write)=>{const r=M.share(lines,core,write);lines=r.state;sent+=r.bus;last='Core '+core+(write?' writes. ':' reads. ')+r.why;shareDraw()}
 ;[['cuR0',0,0],['cuW0',0,1],['cuR1',1,0],['cuW1',1,1]].forEach(([id,c,w])=>{$('#'+id).onclick=()=>act(c,w)})
 $('#cuShareBack').onclick=()=>{lines=['I','I'];sent=0;last='Nothing has happened yet. Neither cache has the line.';shareDraw()};shareDraw()
 // Amdahl
 sliders('#cuAmdahlVars',[['Share that must run alone (%)',0,50,1,5],['Number of cores',1,64,1,16]],(p,n)=>{
  const s=p/100,f=x=>M.speedup(s,x),pts=[];for(let x=1;x<=64;x++)pts.push([x,f(x)])
  plotChart('#cuAmdahl',[['',[[1,1],[64,64]],'line'],['',pts,'red']],[0,64,0,64],'number of cores','times as fast',[[n,f(n),round(f(n),1),'ink']])
  say('cuAmdahlRead','With '+cpuPlural(n,'core')+' the program runs '+round(f(n),1)+' times as fast. '+(p?'However many cores you add, it stays below '+round(1/s,1)+' times.':'With no serial part, every core counts in full.'))
 })
 // Power
 sliders('#cuPowerVars',[['Clock rate compared with now (%)',50,130,5,100],['Supply voltage compared with now (%)',70,120,5,100],['Number of cores',1,4,1,1]],(f,v,n)=>{
  const speed=n*f/100,power=n*f/100*(v/100)**2;let g=''
  ;[['Work done in a second',speed,'neg'],['Power',power,'pos'],['Energy for the same work',power/speed,'pos']].forEach(([s,x,c],i)=>{const y=16+i*68;g+=svgTag(4,y+14,s)+cpuRect(4,y+22,104*Math.min(x,4.8),26,c,'none',0,2)+svgTag(612,y+42,'× '+round(x,2),'ink','end')})
  for(const y of [37,105,173])g+=svgSeg(108,y,108,y+29,'ink',3);g+=svgTag(108,226,'now','muted','middle');draw('cuPower',g)
  say('cuPowerRead','The chip does '+round(speed,2)+' times the work each second and turns '+round(power,2)+' times the power into heat. The same work costs '+round(power/speed,2)+' times the energy.')
 })
 // Lanes that disagree
 sliders('#cuLanesVars',[['Lanes that share one instruction',1,64,1,32],['Items that need the long path (%)',0,100,1,10]],(n,p)=>{
  const r=M.lanes(n,p/100);let g=''
  ;[['Time for a group, in steps',r.time/11,round(r.time,1),'pos'],['Average need of an item, in steps',r.ideal/11,round(r.ideal,1),'neg']].forEach(([s,x,t,c],i)=>{const y=16+i*74;g+=svgTag(4,y+14,s)+cpuRect(4,y+24,520*x,28,c,'none',0,2)+svgTag(612,y+45,t,'ink','end')})
  draw('cuLanes',g)
  say('cuLanesRead',round(100*r.both,0)+'% of the groups contain both kinds of item and must walk both paths. The lanes do useful work '+round(100*r.ideal/r.time,0)+'% of the time.')
 })
 practice('#cuPractice',[
  ['A path between two flip-flops has a clock-to-output delay of 60 ps, 300 ps of logic and a setup time of 40 ps. What is the highest clock rate, without a margin?','GHz',2.5,.01,'Add the three delays to find the shortest period.','The period is 400 ps, and 1 / 400 ps = 2.5 GHz.'],
  ['In eight-bit two’s complement, what is 100 + 100?','units',-56,.1,'200 does not fit. Subtract 256.','200 − 256 = −56. Signed overflow has occurred.'],
  ['A program runs 6 billion instructions at 0.8 cycles each on a 4 GHz processor. How long does it take?','seconds',1.2,.01,'Multiply the instructions by the cycles, then divide by the clock rate.','4.8 billion cycles at 4 billion cycles a second take 1.2 s.'],
  ['One instruction in 5 is a branch, 4% of the branches are guessed wrong, and each wrong guess costs 15 cycles. How many extra cycles does that add to an average instruction?','cycles',.12,.005,'Multiply the three numbers.','0.2 × 0.04 × 15 = 0.12.'],
  ['A hit in the first cache takes 4 cycles. 10% of the accesses miss and go to the second cache for 12 more. 20% of those miss again and wait another 200. What is the average time?','cycles',9.2,.05,'Start at the far end: the second cache costs 12 + 0.2 × 200 on average.','12 + 40 = 52, and 4 + 0.1 × 52 = 9.2.'],
  ['A 64 KiB cache has 64-byte lines and 4 places in each set. How many sets does it have?','sets',256,.1,'Divide the size by the line and by the places.','65,536 / 64 = 1,024 lines, and 1,024 / 4 = 256 sets.'],
  ['10% of a program is serial. How much faster does it run on 8 equal cores, without other losses?','times',4.71,.03,'The new time is 0.1 + 0.9 / 8.','0.1 + 0.1125 = 0.2125, and 1 / 0.2125 ≈ 4.71.']
 ])
})()
