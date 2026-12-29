'use strict';
;(function(){
// BEGIN CORE
// Read the header of a WAV file and return its numbers as one array for each channel, from -1 to 1.
function parseWav(buffer){
 const v=new DataView(buffer),name=i=>String.fromCharCode(v.getUint8(i),v.getUint8(i+1),v.getUint8(i+2),v.getUint8(i+3))
 if(v.byteLength<44||name(0)!=='RIFF'||name(8)!=='WAVE')throw Error('This is not an ordinary WAV file. Export the song again and choose WAV.')
 let at=12,format=null,data=null
 while(at+8<=v.byteLength){
  const id=name(at),size=v.getUint32(at+4,true)
  if(id==='fmt '){
   format={code:v.getUint16(at+8,true),channels:v.getUint16(at+10,true),rate:v.getUint32(at+12,true),bits:v.getUint16(at+22,true)}
   if(format.code===0xFFFE&&size>=26){format.extended=true;format.code=v.getUint16(at+32,true)}
  }
  if(id==='data'){data=[at+8,Math.min(size,v.byteLength-at-8)];break}
  at+=8+size+size%2
 }
 if(!format||!data)throw Error('The file has no readable sound in it.')
 const {code,channels,rate,bits}=format,bytes=bits/8
 if(!(code===1&&[16,24,32].includes(bits)||code===3&&bits===32))throw Error('This checker reads 16-bit, 24-bit and 32-bit WAV files. Yours uses another kind.')
 if(channels<1||channels>2)throw Error('The file has '+channels+' channels. Export it in stereo.')
 const count=Math.floor(data[1]/bytes/channels),sound=Array.from({length:channels},()=>new Float32Array(count))
 for(let i=0,p=data[0];i<count;i++)for(let c=0;c<channels;c++,p+=bytes)
  sound[c][i]=code===3?v.getFloat32(p,true):bits===16?v.getInt16(p,true)/32768:bits===24?((v.getUint8(p)|v.getUint8(p+1)<<8|v.getInt8(p+2)<<16)/8388608):v.getInt32(p,true)/2147483648
 return {...format,count,seconds:count/rate,sound}
}
// The two filters of ITU-R BS.1770, worked out for any sample rate.
function filters(rate){
 let K=Math.tan(Math.PI*1681.974450955533/rate),Q=.7071752369554196
 const V=10**(3.999843853973347/20),W=V**.4996667741545416,a=1+K/Q+K*K
 const shelf=[(V+W*K/Q+K*K)/a,2*(K*K-V)/a,(V-W*K/Q+K*K)/a,2*(K*K-1)/a,(1-K/Q+K*K)/a]
 K=Math.tan(Math.PI*38.13547087602444/rate);Q=.5003270373238773
 const b=1+K/Q+K*K
 return [shelf,[1,-2,1,2*(K*K-1)/b,(1-K/Q+K*K)/b]]
}
// Loudness of the whole file. Blocks of 0.4 seconds overlap, and quiet passages are left out.
function loudness(sound,rate){
 const hop=Math.round(rate*.1),steps=Math.floor(sound[0].length/hop),power=new Float64Array(steps)
 for(const x of sound){
  const [[a,b,c,d,e],[f,g,h,k,l]]=filters(rate)
  let x1=0,x2=0,y1=0,y2=0,z1=0,z2=0
  for(let s=0,i=0;s<steps;s++){
   let sum=0
   for(const end=i+hop;i<end;i++){
    const y=a*x[i]+b*x1+c*x2-d*y1-e*y2,z=f*y+g*y1+h*y2-k*z1-l*z2
    x2=x1;x1=x[i];y2=y1;y1=y;z2=z1;z1=z;sum+=z*z
   }
   power[s]+=sum/hop
  }
 }
 const blocks=[]
 for(let s=0;s+4<=steps;s++)blocks.push((power[s]+power[s+1]+power[s+2]+power[s+3])/4)
 const level=p=>-.691+10*Math.log10(p),mean=list=>list.reduce((t,p)=>t+p,0)/list.length
 const heard=blocks.filter(p=>p>0&&level(p)>-70)
 if(!heard.length)return -Infinity
 const gate=level(mean(heard))-10
 return level(mean(heard.filter(p=>level(p)>gate)))
}
// Estimate the peak between the stored points at four times the sample rate.
const taps=[1,2,3].map(k=>Array.from({length:24},(_,i)=>{const t=i-11-k/4;return Math.sin(Math.PI*t)/(Math.PI*t)*(.5+.5*Math.cos(Math.PI*t/12.5))}))
function peaks(sound){
 let top=0,clipped=0
 for(const x of sound)for(let i=0,run=0;i<x.length;i++){
  const m=Math.abs(x[i]);if(m>top)top=m
  run=m>=.9999?run+1:0;if(run===3)clipped++
 }
 let high=top
 for(const x of sound)for(let i=11;i<x.length-12;i++){
  if(Math.abs(x[i])<top*.6&&Math.abs(x[i+1])<top*.6)continue
  for(const f of taps){let s=0;for(let j=0;j<24;j++)s+=x[i-11+j]*f[j];s=Math.abs(s);if(s>high)high=s}
 }
 return {top,high,clipped}
}
// Seconds of near silence at the start and at the end.
function silence(sound,rate){
 const n=sound[0].length,loud=i=>sound.some(x=>Math.abs(x[i])>.001)
 let a=0,b=n-1
 while(a<n&&!loud(a))a++
 while(b>a&&!loud(b))b--
 return [a/rate,(n-1-b)/rate]
}
const signed=(n,d=1)=>(n<0?'−':'')+Math.abs(n).toFixed(d)
function review(w){
 const lufs=loudness(w.sound,w.rate),p=peaks(w.sound),peak=20*Math.log10(p.high),[lead,tail]=silence(w.sound,w.rate),good=[],fix=[]
 const time=Math.floor(Math.round(w.seconds)/60)+':'+String(Math.round(w.seconds)%60).padStart(2,'0')
 good.push('Length '+time+', '+w.rate/1000+' kHz, '+w.bits+'-bit, '+(w.channels===2?'stereo':'mono')+'.')
 if(!Number.isFinite(lufs))return {good,fix:['The file is silent or almost silent. Check what you exported.'],lufs,peak}
 good.push('Loudness '+signed(lufs)+' LUFS. True peak about '+signed(peak)+' dBTP.')
 const shift=-14-lufs
 if(shift<-.5)good.push('At its normal setting Spotify will turn this song down by about '+Math.abs(shift).toFixed(1)+' decibels.')
 else if(shift>.5){const lift=Math.min(shift,Math.max(0,-1-peak));good.push('This is quieter than Spotify’s normal level. Spotify can raise it by about '+lift.toFixed(1)+' decibels'+(lift<shift-.1?' before the peaks reach −1 dBTP.':'.'))}
 if(w.channels===1)fix.push('The file has one channel. Export it in stereo.')
 if(w.rate<44100)fix.push('The sample rate is below 44.1 kHz. Export from the original project at 44.1 kHz or higher.')
 if(w.bits===32)fix.push('Export a 24-bit file. Distributors rarely take 32-bit files.')
 else if(w.extended)fix.push('The file uses an extended WAV header, which Spotify refuses. Your distributor may convert it. If it is rejected, export a FLAC file or a plain PCM WAV.')
 const limit=lufs>-14?-2:-1
 if(peak>limit)fix.push('The true peak is above '+signed(limit,0)+' dBTP. Lower the ceiling of your limiter and export again.')
 if(p.clipped)fix.push('The sound stays at the maximum in '+p.clipped+(p.clipped===1?' place':' places')+'. Listen there for a harsh edge.')
 if(lead>.5)fix.push('The song starts after '+lead.toFixed(1)+' seconds of silence. Trim the start.')
 if(tail>5)fix.push('There are '+tail.toFixed(0)+' seconds of silence at the end. Trim them.')
 if(w.seconds<30)fix.push('The song is shorter than 30 seconds. Check that the export is complete.')
 return {good,fix,lufs,peak}
}
// Build a small WAV so that a reader without a file can see the report.
function makeWav(seconds,rate=44100){
 const n=seconds*rate,b=new ArrayBuffer(44+n*4),v=new DataView(b),put=(i,s)=>[...s].forEach((c,k)=>v.setUint8(i+k,c.charCodeAt(0)))
 put(0,'RIFF');v.setUint32(4,36+n*4,true);put(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,rate,true);v.setUint32(28,rate*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);put(36,'data');v.setUint32(40,n*4,true)
 for(let i=0;i<n;i++){
  const t=i/rate,beat=(t-1.2)%.5,on=t>1.2?Math.exp(-3*beat):0,f=[220,277.18,329.63,277.18][Math.floor((t-1.2)*2)%4]||220
  const s=Math.max(-1,Math.min(1,1.25*on*(Math.sin(2*Math.PI*f*t)*.7+Math.sin(4*Math.PI*f*t)*.4)))
  v.setInt16(44+i*4,s*32767,true);v.setInt16(46+i*4,s*32767,true)
 }
 return b
}
// Cost of releasing singles. The fees were read on 22 December 2026.
function costs(perYear,years,income,keep){
 const songs=perYear*years,total=income*years
 return [
  ['DistroKid, Musician Plus',44.99*years+(keep?29*songs:0),0],
  ['TuneCore, Core',22.99*years,0,keep],
  ['CD Baby',9.99*songs,.09*total],
  ['RouteNote, Free',0,.15*total]
 ].map(([name,fee,share,ends])=>({name,fee,share,total:fee+share,ends:!!ends}))
}
function advise(rows,perYear){
 const usable=rows.filter(r=>!r.ends),low=Math.min(...usable.map(r=>r.total)),best=usable.filter(r=>r.total<low+.005).map(r=>r.name)
 let text='Lowest estimate: '+best.join(' and ')+', at $'+low.toFixed(2)+'.'
 if(rows.some(r=>r.ends))text+=' TuneCore is left out of the comparison because its songs come down when you stop paying.'
 return text+(perYear===1&&low<30?' The differences are small for one song a year, so choose by the contract and the help you would get.':'')
}
// Dates are counted in UTC so that a change of clocks cannot move them.
const day=86400000,read=s=>/^\d{4}-\d\d-\d\d$/.test(s)?Date.parse(s+'T00:00:00Z'):NaN
const show=t=>new Date(t).toLocaleDateString('en-US',{timeZone:'UTC',weekday:'long',day:'numeric',month:'long',year:'numeric'})
const plan=[[-42,'The recording is finished, and the shares are agreed in writing.'],[-28,'The release is uploaded to the distributor.'],[-21,'You have corrected any rejection and claimed your artist pages.'],[-14,'The song is pitched to Spotify’s editors, and each writer has registered it.'],[-7,'Last day for the pitch to count for Release Radar.'],[0,'Release day. Check each service, then share one link.'],[7,'Look at who is listening, and thank the people who shared it.'],[75,'The first statement has probably arrived.']]
function timeline(date,today){
 const t=read(date)
 if(!Number.isFinite(t))return {rows:[],text:'Choose a complete date.'}
 const left=Math.round((t-today)/day)
 return {rows:plan.map(([n,what])=>[t+n*day,what]),text:left<0?'That date has passed. Choose a later one.':left<7?'That is '+left+(left===1?' day':' days')+' away. It is too late to pitch the song to Spotify’s editors, so consider a later date.':left<28?'That is '+left+' days away. You can still pitch, but one rejection could use up the time. Four weeks is safer.':'That is '+left+' days away, which leaves time for a correction.'}
}
const nextFriday=today=>{let t=today+42*day;while(new Date(t).getUTCDay()!==5)t+=day;return new Date(t).toISOString().slice(0,10)}
// Notice the details that services most often send back.
function titleNotes(r){
 const out=[],shout=s=>s.length>4&&s===s.toUpperCase()&&s!==s.toLowerCase()
 if(!r.title)out.push('Give the song a title.')
 if(!r.artist)out.push('Give the artist a name.')
 if(shout(r.title))out.push('The title is all capitals. Write it like the title of a book.')
 if(/\b(feat|ft|featuring)\b/i.test(r.title))out.push('Take the guest out of the title and use the featured artist box.')
 if(/\b(remix|live|acoustic|radio edit|original mix|remaster(ed)?|instrumental)\b/i.test(r.title)&&!r.version)out.push('If that word describes the version, move it to the version box.')
 if(/\b(official|out now|free download|single|prod)\b/i.test(r.title))out.push('Leave advertising and production notes out of the title.')
 if(/https?:|www\.|@|\.com\b/i.test(r.title+' '+r.artist))out.push('Remove web addresses and social media names.')
 if(/\p{Extended_Pictographic}/u.test(r.title+r.artist))out.push('Remove the emoji. Services may refuse it.')
 if(r.writers&&!/\S\s+\S/.test(r.writers))out.push('Give each songwriter’s full legal name.')
 if(!r.writers)out.push('Name at least one songwriter.')
 return out
}
// END CORE
const start={artist:'Juniper Vale',title:'Slow Ferry',version:'none',feat:'nobody',writers:'Ana Reyes 60%, Tom Okafor 40%',players:'Ana Reyes (voice), Tom Okafor (electric piano, producer), Lin Park (cello)',genre:'Singer/Songwriter',lang:'English',words:'No',date:'2027-03-05'}
const ids={artist:'pmArtist',title:'pmTitle',version:'pmVersion',feat:'pmFeat',writers:'pmWriters',players:'pmPlayers',genre:'pmGenre',lang:'pmLang',words:'pmWords',date:'pmDate'},optional={version:'none',feat:'nobody'}
const now=new Date(),today=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())
start.date=nextFriday(today)
function sheet(){
 const r={}
 for(const k in ids){r[k]=$('#'+ids[k]).value.trim();fill(k,(k==='date'&&Number.isFinite(read(r[k]))?show(read(r[k])):r[k])||optional[k]||'________')}
 const notes=titleNotes(r)
 $('#pmNotes').innerHTML=notes.length?'<b>Look again at this.</b><ul>'+notes.map(n=>'<li>'+esc(n)+'</li>').join('')+'</ul>':'Nothing here looks like a common reason for rejection. A person still has to check the spelling.'
}
function drawPlan(){
 const t=timeline($('#pmDay').value,today)
 $('#pmPlanRead').textContent=t.text
 $('#pmPlanRows').innerHTML=t.rows.map(([d,what])=>'<tr><td>'+show(d)+'</td><td>'+what+'</td></tr>').join('')
}
for(const k in ids){
 const el=$('#'+ids[k])
 el.value=k in optional?'':start[k]
 el.oninput=()=>{if(k==='date'){$('#pmDay').value=el.value;drawPlan()}sheet()}
}
$('#pmDay').value=start.date
$('#pmDay').oninput=()=>{$('#pmDate').value=$('#pmDay').value;drawPlan();sheet()}
sheet();drawPlan()
let chosen=[1,3,20]
const money=n=>'$'+n.toFixed(2).replace(/\B(?=(\d{3})+\.)/g,',')
function drawCost(){
 const rows=costs(...chosen,$('#pmKeep').checked)
 $('#pmCostRows').innerHTML=rows.map(r=>'<tr><td>'+r.name+'</td><td>'+money(r.fee)+'</td><td>'+money(r.share)+'</td><td>'+(r.ends?'Comes down':'<b>'+money(r.total)+'</b>')+'</td></tr>').join('')
 $('#pmCostRead').textContent=advise(rows,chosen[0])
}
sliders('#pmCostVars',[['Singles each year',1,24,1,1],['Years',1,10,1,3],['Streaming income each year, all songs ($)',0,3000,20,20]],(...v)=>{chosen=v;drawCost()})
$('#pmKeep').onchange=drawCost
const out=$('#pmAudio')
function report(buffer,name){
 try{
  const r=review(parseWav(buffer))
  out.innerHTML='<b>'+esc(name)+'</b><br>'+r.good.map(esc).join('<br>')+(r.fix.length?'<ul>'+r.fix.map(f=>'<li>'+esc(f)+'</li>').join('')+'</ul>':'<br>Nothing here needs correcting. Now listen to it.')
 }catch(e){out.textContent=e instanceof RangeError?'The file is damaged or incomplete. Export it again.':e.message}
}
$('#pmFile').onchange=async e=>{
 const file=e.target.files[0]
 if(!file)return
 if(file.size>400e6){out.textContent='This file is larger than 400 MB, which is too much for this page. Check a single song at a time.';return}
 out.textContent='Reading '+file.name+'…'
 try{const buffer=await file.arrayBuffer();setTimeout(()=>report(buffer,file.name),30)}catch{out.textContent='The browser could not open that file. Try choosing it again.'}
}
$('#pmDemo').onclick=()=>report(makeWav(8),'A made-up file with several faults')
let art=''
$('#pmArt').onchange=e=>{
 const file=e.target.files[0]
 if(!file)return
 if(art)URL.revokeObjectURL(art)
 art=URL.createObjectURL(file)
 const img=new Image()
 img.onload=()=>{
  const w=img.naturalWidth,h=img.naturalHeight,notes=[]
  if(w!==h)notes.push('It is not square. Crop it to equal sides.')
  if(Math.min(w,h)<1400)notes.push('It is smaller than Apple’s minimum of 1400 pixels. Do not enlarge it, because that only makes it blurry. Go back to the original picture.')
  else if(Math.min(w,h)<3000)notes.push('It will be accepted by many services, but Apple recommends at least 3000 pixels.')
  if(Math.max(w,h)>10000)notes.push('Spotify refuses pictures with a side over 10,000 pixels. Reduce it to 3000.')
  if(!/jpeg|png/.test(file.type))notes.push('Save it as a JPEG or a PNG.')
  $('#pmSizes').hidden=false
  $('#pmSizes').innerHTML=[['Release page',220],['Playlist',56],['Small widget',32]].map(([n,s])=>'<figure><img alt="Your cover at '+s+' pixels" width="'+s+'" height="'+s+'" src="'+art+'"><figcaption>'+n+'</figcaption></figure>').join('')
  $('#pmArtRead').textContent='Your picture is '+commas(w)+' by '+commas(h)+' pixels. '+(notes.join(' ')||'The size and shape are right.')
 }
 img.onerror=()=>{$('#pmArtRead').textContent='The browser could not open that picture. Save it as a JPEG or a PNG.'}
 img.src=art
}
})();
