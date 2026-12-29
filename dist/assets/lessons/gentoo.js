'use strict';
;(function(){
// BEGIN CORE
// A name that ends in a digit gets a p before the partition number: nvme0n1p1, but sda1.
const NO_DISK='YOUR-DISK'
const diskName=text=>text.trim().replace(/^\/dev\//,'')
const goodDisk=d=>/^((sd|vd|hd|xvd)[a-z]{1,2}|nvme\d+n\d+|mmcblk\d+)$/.test(d)
const partBase=d=>/\d$/.test(d)?d+'p':d
const goodUser=u=>/^[a-z_][a-z0-9_-]{0,30}$/.test(u)&&u!=='root'
const goodHost=h=>/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/i.test(h)
const goodZone=z=>/^[A-Z][A-Za-z_]+(\/[A-Za-z0-9_+-]+){1,2}$/.test(z)&&!z.startsWith('Etc/')
// One job for each thread, but at least 2 GiB of memory for each job.
const jobCount=(ram,threads)=>Math.max(1,Math.min(threads,Math.floor(ram/2)))
// Suggested sizes from the Handbook's table, without hibernation.
const swapSize=ram=>ram<=4?4:ram<=8?Math.ceil(ram):8
function plan(s){
 const disk=goodDisk(s.disk)?s.disk:NO_DISK,jobs=jobCount(s.ram,s.threads)
 return {disk,part:partBase(disk),swap:swapSize(s.ram),jobs,load:jobs+1,
  stage:(s.use==='desktop'?'desktop-':'')+s.init,profile:'plasma'+(s.init==='systemd'?'/systemd':''),
  bootdir:s.firm==='uefi'?'/efi':'/boot',card:s.card,
  firmware:'sys-kernel/linux-firmware'+(s.cpu==='intel'?' sys-firmware/intel-microcode':''),
  host:s.host,user:s.user,zone:s.zone}
}
// END CORE
const boxes={use:'glUse',init:'glInit',firm:'glFirm',net:'glNet',cpu:'glCpu',card:'glCard',ram:'glRam',threads:'glThreads',host:'glHost',user:'glUser',zone:'glZone',disk:'glDisk'}
const box=k=>$('#'+boxes[k])
let zone='America/New_York'
try{const here=Intl.DateTimeFormat().resolvedOptions().timeZone;if(goodZone(here))zone=here}catch{}
const start={use:'desktop',init:'openrc',firm:'uefi',net:'wifi',cpu:'amd',card:'amdgpu radeonsi radeon',ram:'8',threads:'4',host:'tux',user:'larry',zone,disk:''}
let saved={}
try{saved=JSON.parse(pref('gentoo-settings')||'{}')||{}}catch{}
for(const k in boxes)box(k).value=typeof saved[k]==='string'?saved[k]:start[k]
function read(){
 const typed={},wrong=[]
 for(const k in boxes)typed[k]=box(k).value.trim()
 pref('gentoo-settings',JSON.stringify(typed))
 const number=(k,most,name)=>{const n=Number(typed[k]);if(n>=1&&n<=most)return n;wrong.push(name);return Number(start[k])}
 const text=(k,good,name)=>{if(good(typed[k]))return typed[k];wrong.push(name);return start[k]}
 const s={...typed,ram:number('ram',4096,'the memory, a number of GiB'),threads:Math.floor(number('threads',1024,'the threads, a whole number')),
  host:text('host',goodHost,'the computer name, with letters, digits and hyphens'),user:text('user',goodUser,'the username, in lower case and without spaces'),
  zone:text('zone',goodZone,'the time zone, such as Europe/Brussels'),disk:diskName(typed.disk)}
 const p=plan(s)
 for(const k in p)fill(k,p[k])
 when('use',s.use);when('init',s.init);when('firmware',s.firm);when('net',s.net)
 $('#glRead').textContent=wrong.length?'Please check '+wrong.join(' and ')+'. Until then the commands use an example.':'Building with '+p.jobs+(p.jobs===1?' job':' jobs')+' at once and '+p.swap+' GiB of swap. The commands are ready, and your choices stay in this browser.'
 $('#glParts').textContent=p.disk===NO_DISK
  ?(typed.disk?'That does not look like the name of a whole disk. Examples are sda, vda and nvme0n1. Leave out the partition number.':'No disk chosen yet. Until you enter one, the commands say YOUR-DISK and cannot harm anything.')
  :'The disk is /dev/'+p.disk+'. Its partitions will be /dev/'+p.part+'1, /dev/'+p.part+'2 and /dev/'+p.part+'3.'
}
for(const k in boxes)box(k).oninput=box(k).onchange=read
read()
})();
