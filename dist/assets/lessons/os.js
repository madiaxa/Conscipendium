'use strict';
;(function(){
 // Who gets the processor? Simulated in steps of a tenth of a millisecond.
 function share(rule,slice,loops,span=2000){
  const STEP=.1,COST=1,jobs=[{name:'Music',need:0,since:0},{name:'Editor',need:0,since:0},...Array.from({length:loops},(_,i)=>({name:'Loop '+(i+1),endless:true}))]
  const queue=jobs.map((j,i)=>i).filter(i=>jobs[i].endless),bands=[]
  let now=-1,left=0,swap=0,switches=0,silent=0,slow=0
  const wake=(i,t,work)=>{
   const j=jobs[i]
   if(j.need>0){if(!i)silent++;else slow=Math.max(slow,t-j.since);j.need+=i?work:0;return}
   j.need=work;j.since=t
   if(rule===2){queue.unshift(i);if(now>=0&&jobs[now].endless){queue.push(now);now=-1}}
   else queue.push(i)
  }
  for(let k=0;k<span/STEP;k++){
   const t=k*STEP
   if(k%100===0)wake(0,t,10)
   if(k%900===450)wake(1,t,20)
   if(now>=0&&left<=0&&rule!==0){queue.push(now);now=-1}
   if(now<0&&queue.length){const next=queue.shift();if(bands.length&&bands[bands.length-1][0]===next&&swap===0){now=next;left=slice*10}else{now=next;left=slice*10;swap=COST;switches++}}
   if(now<0)continue
   if(swap>0){swap--;continue}
   const last=bands[bands.length-1]
   if(last&&last[0]===now&&Math.abs(last[2]-t)<.05)last[2]=t+STEP;else bands.push([now,t,t+STEP])
   left--
   const j=jobs[now]
   if(!j.endless&&--j.need<=0){j.need=0;if(now===1)slow=Math.max(slow,t+STEP-j.since);now=-1}
  }
  if(jobs[1].need>0)slow=Math.max(slow,span-jobs[1].since)
  return {jobs,bands,silent,slow,lost:switches*COST*STEP/span}
 }
 const rules=['Wait until a program stops','Take turns','Take turns, sleepers first']
 let rule=1
 bank('#osSchedRule',rules,i=>{
  rule=i
  sliders('#osSchedVars',[['Length of a turn (ms)',1,50,1,10],['Endless loops running',0,5,1,2]],(slice,loops)=>{
   const r=share(rule,slice,loops),X=t=>150+t*2.8,rows=r.jobs.length
   let s=''
   r.jobs.forEach((j,n)=>{const y=22+n*36;s+=svgTag(140,y+18,j.name,n<2?'ink':'muted','end')+svgSeg(150,y+13,598,y+13,'line',1)})
   for(const [n,a,b] of r.bands){if(a>160)break;const y=22+n*36;s+='<rect x="'+X(a).toFixed(1)+'" y="'+y+'" width="'+Math.max(1,X(Math.min(b,160))-X(a)).toFixed(1)+'" height="26" fill="var(--'+(n===0?'red':n===1?'neg':'muted')+')"/>'}
   const base=22+rows*36
   s+=svgSeg(150,base,598,base,'muted',1.5)+[0,40,80,120,160].map(t=>svgTag(X(t),base+20,t,'muted','middle')).join('')+svgTag(374,base+42,'Time (ms)','muted','middle')
   $('#osSched').setAttribute('viewBox','0 0 620 '+(base+54));$('#osSched').innerHTML=s
   $('#osSchedRead').textContent='In two seconds the music needed 200 pieces of sound in time. '+(r.silent?r.silent+' came too late, so you hear gaps.':'All of them came in time.')+' The longest wait between a key press and its letter was '+Math.round(r.slow)+' ms. Switching between programs used '+round(100*r.lost,1)+'% of the processor.'
  })
 },1)

 // One system call of Pebble, step by step.
 const call=[
  [3,'The program calls write("Hi", 2). The small function in user.h puts 1, the number of the call, into EAX, the address of the text into EBX and the length into ECX.'],
  [3,'The program executes INT 0x80. It cannot choose where this leads. It can only knock.'],
  [0,'The processor looks up entry 0x80 in the table that the kernel wrote at the start. It switches to ring 0 and to the kernel’s stack, and it saves where the program was.'],
  [0,'The stub in entry.asm saves the other registers and calls trap(). That calls syscall().'],
  [0,'The kernel reads EAX, finds 1 and goes to the code for writing. It checks that both letters lie in pages that belong to this program.'],
  [0,'It copies each letter to the screen memory at 0xB8000 and to the serial port. The program itself may touch neither.'],
  [0,'It puts the answer, 2 letters written, into the saved EAX. Then it restores all registers.'],
  [3,'IRET switches back to ring 3 and the program goes on after INT 0x80. It finds 2 in EAX, as if a normal function had returned.']
 ]
 let at=0
 function showCall(){
  const X=i=>60+i*71,Y=i=>call[i][0]?70:190
  let s='<rect x="10" y="20" width="600" height="95" rx="6" fill="var(--soft)"/><rect x="10" y="140" width="600" height="95" rx="6" fill="var(--tint)"/>'+svgTag(22,42,'Ring 3 · the program')+svgTag(22,226,'Ring 0 · the kernel')
  for(let i=1;i<call.length;i++)s+=svgSeg(X(i-1),Y(i-1),X(i),Y(i),i<=at?'red':'line',i<=at?4:2)
  s+=call.map((c,i)=>'<circle cx="'+X(i)+'" cy="'+Y(i)+'" r="'+(i===at?13:9)+'" fill="var(--'+(i===at?'red':i<at?'ink':'paper')+')" stroke="var(--ink)" stroke-width="2"/>').join('')
  $('#osCall').innerHTML=s;$('#osCallRead').textContent='Step '+(at+1)+' of '+call.length+'. '+call[at][1]
  $('#osCallNext').textContent=at===call.length-1?'Start again':'Next step'
 }
 $('#osCallNext').onclick=()=>{at=(at+1)%call.length;showCall()}
 showCall()

 // What may a program do by itself?
 const wishes=[
  ['add two numbers in its registers',0,'Ordinary arithmetic needs no permission. The kernel is not involved, so programs run at the full speed of the processor.'],
  ['open one of your photos',1,'Files exist only inside the kernel’s bookkeeping. The program asks, and the kernel compares the owner and the permissions of the file with those of the program.'],
  ['execute CLI, which turns interrupts off',2,'This would keep the timer from ever returning control to the kernel. In ring 3 the instruction causes a trap, and the kernel ends the program.'],
  ['write to its own variables',0,'These pages are marked as belonging to the program. The processor checks the mark in hardware at each access, at almost no cost.'],
  ['read a password in the memory of another program',2,'The other program’s pages are not in this program’s page tables. There is no address it could even use. Debuggers may do it by asking the kernel, which demands special rights.'],
  ['send a message over the network',1,'The network card is a device, so only the kernel or a driver it trusts may touch it. The program hands over the message through a system call.'],
  ['learn the time',1,'The clock belongs to the kernel. Linux makes this question cheap by placing a page with the time inside every program, readable and not writable, so most such calls never need a trap.']
 ]
 let wish=0
 function showWish(){
  $('#osRingAsk').textContent='Request '+(wish+1)+' of '+wishes.length+'. A program wants to '+wishes[wish][0]+'.'
  $('#osRingRead').textContent='Choose what happens.'
  bank('#osRingPick',['It simply does it','It asks the kernel','The processor stops it'],i=>{$('#osRingRead').textContent=(i===wishes[wish][1]?'Yes. ':'Not quite. ')+wishes[wish][2]},-1)
 }
 $('#osRingNext').onclick=()=>{wish=(wish+1)%wishes.length;showWish()}
 showWish()

 // Two programs that each need the disk and the printer.
 let order=0,held,places
 const wants=()=>[['disk','printer'],order?['disk','printer']:['printer','disk']]
 function showLock(text){
  const names=['Report','Backup']
  $('#osLockRead').textContent=text+' '+names.map((n,p)=>n+' '+(places[p]===4?'is finished':'holds '+(['disk','printer'].filter(k=>held[k]===p).join(' and ')||'nothing'))).join('. ')+'.'
 }
 function stepLock(p){
  const n=['Report','Backup'][p],w=wants()[p],k=places[p]
  if(k===4)return showLock(n+' has nothing left to do.')
  if(k<2){
   const thing=w[k],owner=held[thing]
   if(owner!==null){
    const stuck=places.every((q,i)=>q<2&&held[wants()[i][q]]!==null&&held[wants()[i][q]]!==i)
    return showLock(n+' waits for the '+thing+'.'+(stuck?' Deadlock. Each waits for the other, forever.':''))
   }
   held[thing]=p;places[p]++;return showLock(n+' takes the '+thing+'.')
  }
  if(k===2){places[p]=3;return showLock(n+' prints from the disk.')}
  held.disk=held.disk===p?null:held.disk;held.printer=held.printer===p?null:held.printer;places[p]=4;showLock(n+' gives both back.')
 }
 const freshLock=()=>{held={disk:null,printer:null};places=[0,0];showLock('Try to make both of them wait.')}
 bank('#osLockRule',['Each in its own order','Always the disk first'],i=>{order=i;freshLock()})
 $('#osLockA').onclick=()=>stepLock(0);$('#osLockB').onclick=()=>stepLock(1);$('#osLockReset').onclick=freshLock

 // Address translation as Pebble does it: 10 bits, 10 bits, 12 bits.
 const hex=(n,w=8)=>'0x'+(n>>>0).toString(16).toUpperCase().padStart(w,'0')
 const spaces=[{name:'the shell',pages:{0:0x7FDC,255:0x7FDA}},{name:'the prime counter',pages:{0:0x7FD5,255:0x7FD3}}] // frame numbers, for illustration
 let who=0,address=0x400001A0
 function showPage(){
  const top=address>>>22,mid=address>>>12&1023,low=address&4095,part=(x,w,n,label,col)=>'<rect x="'+x+'" y="34" width="'+w+'" height="46" fill="var(--'+col+')" stroke="var(--ink)"/>'+svgTag(x+w/2,64,n,'ink','middle')+svgTag(x+w/2,24,label,'muted','middle')
  let kind,out,line
  if(top<32){kind='red';out='Page fault';line='This address belongs to the kernel. An entry exists, but it lacks the mark for programs, so the processor refuses. Pebble prints “page fault” and ends the program.'}
  else{
   const frame=top===256?spaces[who].pages[mid]:undefined
   if(frame){const p=frame*4096+low;kind='neg';out=hex(p);line='The entry is valid and marked for programs. It names a frame of memory. The offset is added unchanged, so the byte is at '+hex(p)+' in the memory chips.'}
   else{kind='red';out='Page fault';line='No entry exists for this page in the tables of '+spaces[who].name+'. The processor traps into the kernel, which ends the program.'}
  }
  $('#osPage').innerHTML=part(20,150,top,'10 bits · table','soft')+part(170,150,mid,'10 bits · page','soft')+part(320,280,hex(low,3),'12 bits · place in the page','tint')+svgArrow(310,92,310,132,kind,4)+'<rect x="180" y="138" width="260" height="46" rx="6" fill="var(--paper)" stroke="var(--'+kind+')" stroke-width="3"/>'+svgTag(310,168,out,'ink','middle')
  $('#osPageRead').textContent=hex(address)+' in '+spaces[who].name+'. '+line
 }
 bank('#osPageWho',['The shell','The prime counter'],i=>{who=i;showPage()})
 $('#osPageText').oninput=()=>{
  const t=$('#osPageText').value.trim().replace(/^0x/i,'')
  if(!/^[0-9a-f]{1,8}$/i.test(t)){$('#osPageRead').textContent='Enter up to eight hexadecimal digits, such as 400FFFF0.';return}
  address=parseInt(t,16);showPage()
 }
 const samples=[0x400001A0,0x400FFFF0,0x40002000,0x00010000,0x50000000]
 $('#osPageTry').innerHTML=samples.map((a,i)=>'<button type="button" id="osPageTry'+i+'">'+hex(a)+'</button>').join('')
 samples.forEach((a,i)=>$('#osPageTry'+i).onclick=()=>{address=a;$('#osPageText').value=hex(a).slice(2);showPage()})

 // Power loss while one block is added to a file.
 const plans=[
  {steps:['Mark block 88 as used','Write “the file continues in block 88”','Write the new text into block 88'],
   after:['Nothing was changed. The file has its old contents.','Block 88 is marked as used, but no file owns it. The space is lost until a repair program compares every file with the list of used blocks.','The file now ends in block 88, which still holds whatever was there before. You may see garbage, or part of a letter that somebody else deleted.','Everything was written. The file is complete.']},
  {steps:['Write the whole plan and the new text into the journal','Write the mark “this plan is complete”','Carry out the plan in the real places','Erase the plan'],
   after:['Nothing was changed. The file has its old contents.','The journal holds a plan without its final mark. The kernel throws it away at the next start. The file has its old contents.','The plan is complete. The kernel carries it out at the next start. The file is complete.','The real places are up to date and the plan is still there. The kernel carries it out again, which changes nothing. The file is complete.','Everything was written. The file is complete.']}
 ]
 bank('#osCrashRule',['Straight to the disk','Through a journal'],i=>{
  const {steps,after}=plans[i]
  sliders('#osCrashVars',[['Power fails after step',0,steps.length,1,2]],n=>{
   $('#osCrashSteps').innerHTML=steps.map((s,k)=>'<li>'+(k<n?'<strong>Done.</strong> ':'Never happens. ')+esc(s)+'</li>').join('')
   $('#osCrashRead').textContent='After the restart: '+after[n]
  })
 })

 // From the power button to the first program.
 const paths=[
  [['Reset','The processor wakes in 16-bit real mode and fetches its first instruction from an address near the top of its range. The board connects a flash chip there. RAM does not work yet.','the firmware chip'],['Self-test','The BIOS switches on the memory, checks the parts and finds the screen, the keyboard and the disks. This is the POST, the power-on self-test.','the firmware chip'],['Choose a disk','It reads the first 512 bytes of each disk in its list. The first one that ends in the bytes 55 AA wins.','the firmware chip'],['First stage','Those 512 bytes are copied to 0x7C00 and started, still in 16-bit mode. They are the beginning of the bootloader. Their one job is to load more.','sector 0 of the disk'],['Rest of the loader','GRUB or a similar program shows a menu, understands file systems and loads the kernel and its first files into memory.','the disk'],['Kernel','It switches the processor to its full mode, sets up memory, traps and drivers, and mounts the disk.','the file that was loaded'],['First program','The kernel starts process number 1. That one starts everything else, up to your desktop.','the file that was loaded']],
  [['Reset','The processor wakes the same way and starts code from the flash chip. That code moves to 64-bit mode almost at once.','the firmware chip'],['Self-test','The firmware trains the memory and loads its own drivers for screen, disks and network.','the firmware chip'],['Choose an entry','It reads a list of names from its settings, such as “Linux” or “Windows,” each with the path of a file. For a new USB stick it uses \\EFI\\BOOT\\BOOTX64.EFI.','the firmware chip and its settings'],['Check the signature','With Secure Boot on, it refuses a file that is not signed with a key it trusts.','the EFI system partition'],['Loader','The file is an ordinary program for the firmware. It runs in 64-bit mode and can call functions to read files, draw and find memory. It loads the kernel.','the EFI system partition'],['Kernel','The loader calls ExitBootServices. From then on the firmware lets go, and the kernel owns the machine.','the file that was loaded'],['First program','The kernel starts process number 1, as before.','the file that was loaded']]
 ]
 let path=0,stage=0
 function showBoot(){
  const list=paths[path],[name,text,from]=list[stage]
  $('#osBoot').innerHTML=svgSeg(50,50,570,50,'line',3)+list.map((s,i)=>{const x=50+i*520/6;return '<circle cx="'+x.toFixed(1)+'" cy="50" r="'+(i===stage?17:12)+'" fill="var(--'+(i===stage?'red':i<stage?'ink':'paper')+')" stroke="var(--ink)" stroke-width="2"/>'}).join('')+svgTag(310,106,(stage+1)+'. '+name,'ink','middle')
  $('#osBootRead').textContent=text+' Where this code comes from: '+from+'.'
  $('#osBootNext').textContent=stage===list.length-1?'Switch it on again':'Next stage'
 }
 bank('#osBootPick',['BIOS','UEFI'],i=>{path=i;stage=0;showBoot()})
 $('#osBootNext').onclick=()=>{stage=(stage+1)%paths[path].length;showBoot()}

 // The 512 bytes of hello.asm, with a message of the reader's own.
 const code=[0x31,0xC0,0x8E,0xD8,0xBE,0x19,0x7C,0xFC,0xAC,0x84,0xC0,0x74,0x09,0xB4,0x0E,0xBB,0x07,0x00,0xCD,0x10,0xEB,0xF2,0xF4,0xEB,0xFD]
 let mark=true
 function sector(){
  const text=[...$('#osHelloText').value].map(c=>{const n=c.charCodeAt(0);return n>31&&n<127?n:63}),b=new Uint8Array(512)
  b.set(code);b.set(text,code.length)
  if(mark){b[510]=0x55;b[511]=0xAA}
  return {b,text}
 }
 function showSector(){
  const {b,text}=sector(),two=n=>n.toString(16).toUpperCase().padStart(2,'0'),end=code.length+text.length
  const cell=i=>{const c=i>=510?'osMark':i<code.length?'osCode':i<end?'osText':'';return c?'<b class="'+c+'">'+two(b[i])+'</b>':two(b[i])}
  const row=r=>'<span>'+r.toString(16).toUpperCase().padStart(3,'0')+'  </span>'+Array.from({length:8},(_,i)=>cell(r+i)).join(' ')
  const last=Math.ceil((end+1)/8)
  $('#osHelloBytes').innerHTML=Array.from({length:last},(_,r)=>row(r*8)).join('\n')+'\n···  zeros\n'+row(504)
  $('#osHelloRead').textContent=mark?'The BIOS finds 55 AA at the end and starts it. The screen shows: '+String.fromCharCode(...text):'The last two bytes are not 55 AA. The BIOS decides that this disk cannot start and tries the next one.'
 }
 bank('#osHelloMark',['With 55 AA','Without it'],i=>{mark=!i;showSector()})
 $('#osHelloText').oninput=showSector
 function save(bytes,name){
  const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([bytes],{type:'application/octet-stream'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }
 $('#osHelloSave').onclick=()=>save(sector().b,'hello.img')

 // All listings of the page as one tar archive. The format is 512-byte blocks:
 // a header with name, size and checksum, then the contents.
 function tar(files){
  const enc=new TextEncoder(),parts=[]
  for(const [name,text] of files){
   const h=new Uint8Array(512),body=enc.encode(text),put=(s,o)=>h.set(enc.encode(s),o),oct=(n,w)=>n.toString(8).padStart(w,'0')
   put('pebble/'+name,0);put('0000644\0',100);put('0000000\0',108);put('0000000\0',116);put(oct(body.length,11)+'\0',124);put(oct(Math.floor(Date.now()/1000),11)+'\0',136);put('        ',148);put('0',156);put('ustar\0',257);put('00',263)
   put(oct(h.reduce((s,v)=>s+v,0),6)+'\0 ',148)
   const padded=new Uint8Array(Math.ceil(body.length/512)*512);padded.set(body);parts.push(h,padded)
  }
  parts.push(new Uint8Array(1024))
  const all=new Uint8Array(parts.reduce((s,p)=>s+p.length,0));let o=0
  for(const p of parts){all.set(p,o);o+=p.length}
  return all
 }
 $('#osTar').onclick=()=>{
  const files=$$('code[data-file]').map(c=>[c.dataset.file,c.textContent.trimEnd()+'\n'])
  save(tar(files),'pebble.tar');$('#osTarRead').textContent=files.length+' files were packed into pebble.tar from the listings on this page.'
 }

 practice('#osPractice',[
  ['Memory of 32 MB is divided into frames of 4 KB. How many frames are there?','frames',8192,0,'One MB is 1,024 KB.','32 × 1,024 / 4 = 8,192.'],
  ['Six programs are always ready. Each turn lasts 10 ms. How long does a program wait between its turns, if switching costs nothing?','ms',50,.01,'Count the turns of the others.','Five others × 10 ms = 50 ms.'],
  ['A kernel file has 30,408 bytes. How many sectors of 512 bytes must the bootloader read?','sectors',60,0,'Divide, then round up, since a part of a sector cannot be read alone.','30,408 / 512 = 59.4, so 60.'],
  ['The timer chip counts at 1,193,182 Hz. What number do you give it to interrupt 1,000 times a second? Round to a whole number.','counts',1193,1,'Divide the clock by the wanted rate.','1,193,182 / 1,000 = 1,193.'],
  ['In text mode a letter takes two bytes and a line has 80 letters. How many bytes after 0xB8000 is the letter in row 3, column 10? Count from 0.','bytes',500,0,'First count the letters before it.','(3 × 80 + 10) × 2 = 500.'],
  ['The old partition table stores sector numbers in 32 bits. With sectors of 512 bytes, how much can it address?','TB (10¹² bytes)',2.2,.01,'2³² is 4,294,967,296.','4,294,967,296 × 512 = 2.199 × 10¹² bytes.'],
  ['A program reads a file of 1 MB, 64 bytes at a time. Each system call costs 0.2 microseconds on top of the copying. How much time do the calls add? Take 1 MB as 1,048,576 bytes.','ms',3.28,.03,'Count the calls first.','1,048,576 / 64 = 16,384 calls. × 0.2 µs = 3.28 ms.'],
  ['Three processes in Pebble each use two pages of their own, one page table, one page directory and one kernel stack. How many KB is that in total?','KB',60,0,'Count the 4 KB frames of one process first.','2 + 1 + 1 + 1 = 5 frames. 3 × 5 × 4 KB = 60 KB.']
 ])
})();
