'use strict';
const zValues=[0,1.46902216,2.32388074,2.68870328,2.37453901,3.56385176,2.78688302,3.94099275,1.38443451,3.62248808,4.46486624,2.44885211,5.08446732,2.90232461,2.55987939,4.39068101,3.47628104,4.52889291,0.56265878,5.21435086,3.29910487,3.87702407,5.85751044,1.95682273,5.70999322,3.52711452,4.16431791,3.60518317,3.33622369,4.20078531,2.02428953,6.80991584,2.68748686,3.02616806,5.81093684,2.26664475,5.88505886,4.97537974,1.33002735,0.22756589,3.54920403,7.49783303,2.68889386,5.81453094,4.47958308,1.59333026,7.45194903,4.26807626,5.76900942,0.8625959,4.77380771,1.75304311,3.25670286,8.24365874,0.8532872,0.16434772,6.02334438,4.36116169,5.2776714,3.95412793,3.54735159,3.64629547,4.11258989,6.53420783,0.02671604,7.64237319,1.37108552,5.32975304,6.14751705,3.25503079,5.68742406,1.99738488,7.50128158,3.22063543,3.50083284,1.07184933,2.16022973,8.14529777,5.1074866,0.00398777,4.54096506,3.58376797,5.15452353,3.29803089,8.01495343,2.98445927,2.13601121,8.71423173,2.45879043,7.15869696,4.81066356,2.68668875,4.47427825,5.57056062,8.58515085,0.10994754,5.72135694,0.8743261,0.96859905,7.54334286,3.96779822,4.94615339,1.35651659,5.62036513,5.53390959,4.11544071,7.54909441,1.20469324,2.23375561,7.15168973,2.36015471,6.13146799,3.05245432,7.3351421,4.07853194,6.22463361,0.68162649,2.39769257,8.96841193,0.39541103,5.89363688];
const cents=r=>1200*Math.log2(r);
const nearest=(r,n)=>Math.round(Math.log2(r)*n);
const errC=(r,n)=>1200*nearest(r,n)/n-cents(r);
const gcd=(a,b)=>b?gcd(b,a%b):a;
const posMod=(x,n)=>(x%n+n)%n;
const signedC=x=>(x>.000001?'+':'')+round(x,3);
const xr='var(--red)',xb='var(--neg)',xi='var(--ink)';
const xt=(x,y,v,size=16,c=xi)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="middle" fill="'+c+'">'+v+'</text>';
const xl=(x,y,u,v,c,w=2)=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>';
let context,bus,seqID=0;
function mute(){
 seqID++;
 if(bus){bus.gain.setTargetAtTime(0,context.currentTime,.01);const old=bus;setTimeout(()=>old.disconnect(),90);bus=null}
}
async function listenX(tones,delay=0,timbre=1,duration=2){
 mute();const own=seqID;
 try{
 if(!context)context=new (window.AudioContext||window.webkitAudioContext)();
 if(context.state!=='running')await context.resume();
 if(own!==seqID)return;
 bus=context.createGain();bus.gain.value=.19/(delay?1:Math.sqrt(tones.length));bus.connect(context.destination);
 const t0=context.currentTime+.035;
 tones.forEach((f,i)=>{
 for(let j=1;j<=(timbre?7:1);j++){
 const osc=context.createOscillator(),v=context.createGain(),when=t0+i*delay;
 osc.frequency.value=f*j**(timbre===2?1.08:1);const level=.62/j**1.2;
 v.gain.setValueAtTime(0,when);v.gain.linearRampToValueAtTime(level,when+.018);v.gain.exponentialRampToValueAtTime(level*.62,when+duration*.8);v.gain.exponentialRampToValueAtTime(.00001,when+duration);osc.connect(v);v.connect(bus);osc.start(when);osc.stop(when+duration+.03)
 }
 })
 }catch{mute();toast('For playback, open this lesson in a browser with Web Audio support.')}
}
for(const b of ['muteX','xStop','scaleStop','stopEar'])$('#'+b).onclick=mute;
addEventListener('pagehide',mute);document.addEventListener('keydown',e=>{if(e.key==='Escape')mute()});
let ratio=1.5;
function mono(i){
 const [a,b]=[[2,1],[3,2],[4,3],[5,4],[81,64]][i];ratio=a/b;
 let s='';
 [1,ratio].forEach((q,k)=>{
 const y=56+k*82,right=40+480/q,col=k?xr:xb;
 s+=xl(40,y,520,y,'var(--line)',5)+xl(40,y,right,y,col,3);
 s+='<path d="M40 '+y+' q'+240/q+' -43 '+480/q+' 0 q-'+240/q+' 43 -'+480/q+' 0" stroke="'+col+'" fill="none" opacity=".68"/>';
 for(const x of [40,right])s+=xl(x,y-16,x,y+16,xi,5);
 s+=xt(601,y+6,round(220*q,2)+' Hz',20,col)
 });
 $('#strings').innerHTML=s;$('#stringText').textContent='Length '+b+'/'+a+' of the original   ·   Frequency ratio '+a+'/'+b+'   ·   '+round(cents(ratio))+' cents'
}
group('#stringSteps',mono);mono(1);
$('#both').onclick=()=>listenX([220,220*ratio]);$('#apart').onclick=()=>listenX([220,220*ratio],.8,1,.78);
function monzo(a,b){
 let vec=[];
 for(let p=2;p<=Math.max(a,b);p++){
 let prime=true;for(let j=2;j*j<=p;j++)if(p%j===0){prime=false;break}
 if(!prime)continue;
 let exp=0;while(a%p===0){a/=p;exp++}while(b%p===0){b/=p;exp--}vec.push(exp)
 }
 while(!vec.at(-1)&&vec.length)vec.pop();return vec.length?vec:[0]
}
function inspect(){
 const a=+$('#num').value,b=+$('#den').value,n=+$('#divCount').value;
 const ok=[a,b,n].every(x=>Number.isInteger(x)&&x>=1&&x<=999)&&n<=120;
 $('#jiListen').disabled=$('#edoListen').disabled=!ok||a/b<.5||a/b>3;
 if(!ok){$('#ratioResult').textContent='Use integers 1–999 for the ratio and 1–120 for the division count.';return}
 const r=a/b,g=gcd(a,b),v=monzo(a,b);
 $('#ratioResult').innerHTML='<b>'+a/g+'/'+b/g+' = ['+v.join(' ')+'⟩</b><br>'+round(cents(r))+' cents · '+round(220*r,2)+' Hz over 220 Hz<br>Nearest '+n+'edo interval &nbsp; '+nearest(r,n)+' steps · '+signedC(errC(r,n))+' cents error'
}
for(const id of ['num','den','divCount'])$('#'+id).oninput=inspect;
$$('#ratChoices button').forEach(b=>b.onclick=()=>{const v=b.textContent.split('/');$('#num').value=v[0];$('#den').value=v[1];inspect()});
inspect();$('#jiListen').onclick=()=>listenX([220,220*$('#num').value/$('#den').value]);
$('#edoListen').onclick=()=>{const n=+$('#divCount').value;listenX([220,220*2**(nearest($('#num').value/$('#den').value,n)/n)])};
const goals=[[3,2],[5,4],[7,4],[11,8],[13,8]];
let N=31,targets=[true,true,true,false,false];
function rms(n){
 const a=goals.filter((_,i)=>targets[i]);
 return Math.sqrt(a.reduce((s,[p,q])=>s+errC(p/q,n)**2,0)/a.length)
}
function fit(){
 $('#fitTable').innerHTML='<table><tr><th>Ratio</th><th>Steps</th><th>Cents</th><th>Error (¢)</th></tr>'+goals.map(([a,b],i)=>targets[i]?'<tr><td>'+a+'/'+b+'</td><td>'+nearest(a/b,N)+'</td><td>'+round(nearest(a/b,N)*1200/N)+'</td><td>'+signedC(errC(a/b,N))+'</td></tr>':'').join('')+'</table>';
 $('#fitSummary').textContent='RMS error at '+N+'edo   ·   '+round(rms(N))+' cents'
}
$('#fitTargets').innerHTML=goals.map(([a,b],i)=>'<label><input type="checkbox" '+(targets[i]?'checked':'')+'> '+a+'/'+b+'</label>').join('');
$$('#fitTargets input').forEach((b,i)=>b.onchange=()=>{targets[i]=b.checked;if(!targets.some(Boolean)){targets[i]=b.checked=true;toast('Keep at least one ratio selected.')}fit()});
const nSlider=range($('#sizeSlider'),'edoN','Equal divisions',1,120,1,N,v=>{N=v;fit()});
$('#bestFit').onclick=()=>{let best=1;for(let k=2;k<=N;k++)if(rms(k)<rms(best)-1e-10)best=k;$('#fitSummary').textContent='Lowest RMS error for 1–'+N+' divisions   ·   '+best+'edo, '+round(rms(best))+' cents. Move the slider to hear it.'};
for(const id of ['playFit','playJust'])$('#'+id).onclick=()=>listenX([165,...goals.filter((_,i)=>targets[i]).map(([a,b])=>165*(id==='playFit'?2**(nearest(a/b,N)/N):a/b))]);
fit();
function scaleData(n,g,k,start){
 const degrees=Array.from({length:k},(_,i)=>posMod((i-start)*g,n)).sort((a,b)=>a-b);
 const classes=Array.from({length:k-1},(_,i)=>Array.from(new Set(degrees.map((p,j)=>posMod(degrees[(j+i+1)%k]-p,n)))).sort((a,b)=>a-b));
 const gaps=degrees.map((p,i)=>(degrees[i+1]??n)-p);
 return {degrees,classes,gaps,mos:classes.every(c=>c.length===2)}
}
let divs=31,gen=18,amount=7,before=1,scale;
const ms=$('#mosSliders');
const knobs=[range(ms,'mosN','Divisions',5,72,1,divs,x=>{divs=x;mosUpdate()}),range(ms,'mosG','Generator in steps',1,30,1,gen,x=>{gen=x;mosUpdate()}),range(ms,'mosK','Notes per octave',2,16,1,amount,x=>{amount=x;mosUpdate()}),range(ms,'mosR','Generators below tonic',0,6,1,before,x=>{before=x;mosUpdate()})];
function scalaData(n,ds){
 return ['! Conscipendium.scl','Conscipendium - '+ds.length+' notes in '+n+'edo',String(ds.length),'!',...ds.slice(1).map(v=>(1200*v/n).toFixed(7)),'2/1'].join('\n')+'\n'
}
function mosUpdate(){
 gen=Math.min(gen,divs-1);const cycle=divs/gcd(divs,gen);
 amount=Math.min(amount,cycle,16);before=Math.min(amount-1,before);
 knobs[1].max=divs-1;knobs[2].max=Math.min(16,cycle);knobs[3].max=amount-1;
 [divs,gen,amount,before].forEach((v,i)=>{knobs[i].value=v;$('#'+['mosN','mosG','mosK','mosR'][i]+'Value').textContent=v});
 $$('#mosPresets button').forEach((b,i)=>b.classList.toggle('active',[31,12,19,22][i]===divs&&[18,7,11,4][i]===gen&&amount===7&&before===1));
 scale=scaleData(divs,gen,amount,before);
 const {degrees,classes,gaps,mos}=scale;
 const point=(k,r=130)=>[180+Math.sin(2*Math.PI*k/divs)*r,180-Math.cos(2*Math.PI*k/divs)*r];
 let svg='<circle cx="180" cy="180" r="130" fill="none" stroke="var(--line)" stroke-width="2"/>';
 for(let j=0;j<divs;j++)svg+=xl(...point(j,126),...point(j,135),'var(--muted)',1.2);
 for(let j=1;j<amount;j++)svg+=xl(...point((j-1-before)*gen),...point((j-before)*gen),xb,1.6);
 degrees.forEach(d=>{let [x,y]=point(d),[a,b]=point(d,d%2&&divs>44?165:151);svg+='<circle cx="'+x+'" cy="'+y+'" r="'+(d?5:8)+'" fill="'+xr+'"/>'+xt(a,b+5,d,14)});
 $('#ring').innerHTML=svg;
 const pattern=mos?gaps.map(v=>v===classes[0][0]?'s':'L').join(''):'';
 $('#mosOut').innerHTML='<b>'+(mos?'MOS · '+pattern:classes[0].length===1?'Equal steps':'Outside the two-size MOS test')+'</b><br>Degrees &nbsp; '+degrees.concat(divs).join(' · ')+'<br>Gaps &nbsp; '+gaps.join(' + ')+' = '+divs+'<br>Generator cycle &nbsp; '+cycle+' distinct pitches';
 $('#mosTests').innerHTML='<table><tr><th>Scale steps</th><th>Possible sizes in EDO steps</th></tr>'+classes.map((c,i)=>'<tr><td>'+(i+1)+'</td><td>'+c.join(', ')+'</td></tr>').join('')+'</table>';
 const data=scalaData(divs,degrees);$('#scala').textContent=data;$('#exportScale').href='data:text/plain;charset=utf-8,'+encodeURIComponent(data)
}
group('#mosPresets',i=>{divs=[31,12,19,22][i];gen=[18,7,11,4][i];amount=7;before=1;mosUpdate()});mosUpdate();
$('#scalePlay').onclick=()=>listenX(scale.degrees.concat(divs).map(k=>220*2**(k/divs)),.31,1,.31);
let timbre=1,baseHz=220,distance=702;
function spectrum(){
 const f=baseHz*2**(distance/1200),count=timbre?7:1,power=timbre===2?1.08:1;
 let s='',diff=Infinity,which;
 const px=x=>20+675*x/(f*count**power);
 [baseHz,f].forEach((root,index)=>{
 const y=index?149:75,c=index?xr:xb;
 s+=xl(20,y,700,y,'var(--line)',1.5);
 for(let j=1;j<=count;j++){
 const freq=root*j**power,x=px(freq);
 s+=xl(x,y,x,y-44/j**.6,c,4)+xt(x,y-49/j**.6-3,j,15,c);
 if(!index)for(let k=1;k<=count;k++){const delta=Math.abs(freq-f*k**power);if(delta<diff-1e-9){diff=delta;which=[j,k]}}
 }
 });
 $('#partials').innerHTML=s;
 $('#beats').textContent='Lower tone (blue) '+baseHz+' Hz · Upper tone (red) '+round(f,2)+' Hz. Closest pair among the displayed partials: '+which[0]+' and '+which[1]+', separated by '+round(diff,2)+' Hz.'
}
group('#spectrum',i=>{timbre=i;spectrum()});
range($('#earSliders'),'pitch','Lower tone (Hz)',90,440,5,baseHz,x=>{baseHz=x;spectrum()});
range($('#earSliders'),'intC','Interval (cents)',0,1200,1,distance,x=>{distance=x;spectrum()});spectrum();
$('#audition').onclick=()=>listenX([baseHz,baseHz*2**(distance/1200)],0,timbre,3);
let selectedEDO=31;
const records=zValues.map((v,i)=>i&&v>Math.max(...zValues.slice(0,i))?i:0).filter(Boolean);
function drawPeaks(){
 let s='',axis=n=>40+(n-.5)*5.8;
 for(let k=0;k<=10;k+=2)s+=xl(40,242-22*k,736,242-22*k,'var(--line)',1)+xt(20,248-22*k,k);
 for(let n=1;n<=120;n++){
 const h=22*zValues[n],x=axis(n);
 s+='<rect x="'+(x-2.3)+'" y="'+(242-h)+'" width="4.6" height="'+h+'" fill="'+(records.includes(n)?xr:xb)+'"><title>'+n+'edo · '+zValues[n]+'</title></rect>';
 if(n%10===0||n===1)s+=xt(x,267,n,15)
 }
 const x=axis(selectedEDO),y=242-22*zValues[selectedEDO];
 $('#zChart').innerHTML=s+xl(x,17,x,242,xi,1)+'<circle cx="'+x+'" cy="'+y+'" r="5" fill="'+xi+'"/>';
 $('#zRead').innerHTML='<strong>'+selectedEDO+'edo · '+round(zValues[selectedEDO],5)+(records.includes(selectedEDO)?' · Record':'')+'</strong><br>Fifth '+signedC(errC(1.5,selectedEDO))+' ¢ &nbsp; · &nbsp; Major third '+signedC(errC(1.25,selectedEDO))+' ¢';
 $$('#peaks button').forEach(b=>b.classList.toggle('chosen',+b.textContent===selectedEDO))
}
const zPicker=range($('#zSelect'),'zNumber','Division count N',1,120,1,selectedEDO,v=>{selectedEDO=v;drawPeaks()});
$('#peaks').innerHTML=records.map(n=>'<button class="secondary">'+n+'</button>').join('');
$$('#peaks button').forEach(b=>b.onclick=()=>{zPicker.value=b.textContent;zPicker.oninput()});
$('#zChart').onclick=e=>{const pt=$('#zChart').createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const x=pt.matrixTransform($('#zChart').getScreenCTM().inverse()).x;zPicker.value=Math.min(120,Math.max(1,1+Math.floor((x-40)/5.8)));zPicker.oninput()};
$('#transfer').onclick=()=>{nSlider.value=selectedEDO;nSlider.oninput();$('#fitTargets').closest('.lab').scrollIntoView({block:'center'});nSlider.focus({preventScroll:true})};drawPeaks();
