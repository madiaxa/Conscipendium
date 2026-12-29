'use strict';
;(function(){
askSeries('memeLaw',[
 ['You found a funny photograph of a stranger asleep on a train.',2,'The photographer has rights, and so does the sleeper’s dignity. A private person did not agree to become a joke.',['Use it and blur the station','Use it, since it is already online','Choose another picture']],
 ['A museum offers a scan of a painting from 1650 and marks it as public domain.',0,'The protection of the painting ended long ago, and the museum has released the scan. Naming the museum is still good manners.',['Use it and name the museum','Ask the painter’s family','Do not use anything old']],
 ['Your bakery wants to advertise with a still from a current film.',1,'Advertising uses the film’s value to sell something else, and the owner sells such permissions. Fair use is unlikely to help.',['Add a caption, then it is yours','Get a license or make your own picture','Use only the lower half']],
 ['A photograph is marked CC BY 4.0.',1,'The license allows changes and even commercial use, as long as you name the maker, link the license and say that you changed the picture.',['Use it without a word','Use it with the maker, the license and a note about the change','Ask for written permission first']],
 ['You drew the picture yourself after seeing the idea of outside and inside in many memes.',0,'Copyright protects a particular expression, not a general idea. Your own drawing of a common pattern is yours.',['Use it','Pay whoever had the idea first','Copy the best-known one instead']]
],[],'Choose an answer.')

// The workshop. Everything happens on the canvas of this page.
const canvas=$('#memeCanvas'),c=canvas.getContext('2d'),S=1080
let art=0,own=null,size=84
const shape=(fill,path,line)=>{c.beginPath();path();if(fill){c.fillStyle=fill;c.fill()}if(line){c.strokeStyle='#26303a';c.lineWidth=line;c.stroke()}}
const arts=[['Duck',()=>{
 c.fillStyle='#dcebf2';c.fillRect(0,0,S,540);c.fillStyle='#4f8199';c.fillRect(0,540,S,540)
 shape('#f6efe2',()=>{c.moveTo(330,500);c.quadraticCurveTo(400,640,590,620);c.quadraticCurveTo(760,610,800,440);c.quadraticCurveTo(700,500,600,470);c.quadraticCurveTo(480,420,330,500)},8)
 shape('#f6efe2',()=>{c.moveTo(355,520);c.quadraticCurveTo(300,440,340,390);c.arc(400,350,78,2.6,.8);c.quadraticCurveTo(440,440,480,470)},8)
 shape('#e9a13b',()=>{c.moveTo(330,325);c.lineTo(235,362);c.lineTo(332,385);c.closePath()},8)
 shape('#26303a',()=>c.arc(378,335,11,0,7))
 c.fillStyle='rgba(79,129,153,.55)';c.fillRect(0,548,S,110)
 shape('',()=>{c.moveTo(0,548);for(let x=0;x<=S;x+=90)c.quadraticCurveTo(x+45,526,x+90,548)},6)
 for(const [x,y,u] of [[520,640,470],[640,640,730]]){
  shape('',()=>{c.moveTo(x,y);c.lineTo(u,y+130)},20)
  shape('#e9a13b',()=>{c.moveTo(u,y+110);c.lineTo(u-80,y+200);c.lineTo(u-10,y+185);c.lineTo(u+60,y+205);c.closePath()},8)
 }
 c.strokeStyle='#dcebf2';c.lineWidth=9;for(const [x,y,r] of [[440,790,120],[760,790,120]])for(const k of [0,1]){c.beginPath();c.arc(x,y,r+k*42,k?2.6:-.5,k?3.9:.7);c.stroke()}
}],['Two doors',()=>{
 c.fillStyle='#efe7da';c.fillRect(0,0,S,S);c.fillStyle='#c9b79c';c.fillRect(0,860,S,220)
 for(const [x,k] of [[130,0],[590,1]]){
  shape(k?'#b4553f':'#5d7f6c',()=>c.rect(x,250,360,610),10)
  shape('',()=>{c.rect(x+45,300,270,220);c.rect(x+45,570,270,240)},6)
  shape('#e6c25a',()=>c.arc(x+(k?40:320),570,17,0,7),6)
 }
 for(let i=0;i<4;i++)shape('#26303a',()=>c.ellipse(700+(i%2)*85,1010-i*42,22,34,0,0,7))
 c.strokeStyle='#8d8474';c.lineWidth=4;for(const [a,b,u,v] of [[130,250,210,250],[130,250,130,330]]){c.beginPath();c.moveTo(a,b);c.lineTo(u,v);c.stroke()}
 for(const r of [60,95,130]){c.beginPath();c.arc(130,250,r,0,1.57);c.stroke()}
}],['Huge pot',()=>{
 c.fillStyle='#e8e2f0';c.fillRect(0,0,S,S);c.fillStyle='#b9aecb';c.fillRect(0,890,S,190)
 shape('#b4633f',()=>{c.moveTo(230,470);c.lineTo(850,470);c.lineTo(750,930);c.lineTo(330,930);c.closePath()},10)
 shape('#c9764f',()=>c.rect(195,400,690,95),10)
 shape('',()=>{c.moveTo(540,400);c.lineTo(540,335)},9)
 shape('#5f9a5b',()=>c.ellipse(512,325,34,15,.5,0,7),6);shape('#5f9a5b',()=>c.ellipse(568,322,34,15,-.5,0,7),6)
}]]
function split(text){
 const lines=[];let line=''
 for(const word of text.trim().split(/\s+/)){const next=line?line+' '+word:word;if(c.measureText(next).width>S-90&&line){lines.push(line);line=word}else line=next}
 return line?[...lines,line]:lines
}
function paint(words=true){
 c.clearRect(0,0,S,S);c.lineJoin='round'
 if(own){
  c.fillStyle='#fff';c.fillRect(0,0,S,S)
  const k=Math.max(S/own.width,S/own.height),w=own.width*k,h=own.height*k
  c.drawImage(own,(S-w)/2,(S-h)/2,w,h)
 }else arts[art][1]()
 if(!words)return []
 c.font='800 '+size+'px "Arial Black",Impact,Arial,sans-serif';c.textAlign='center';c.textBaseline='alphabetic'
 const top=split($('#memeTop').value),low=split($('#memeBottom').value)
 const put=(line,y)=>{c.strokeStyle='#111';c.lineWidth=size/5;c.strokeText(line,S/2,y,S-40);c.fillStyle='#fff';c.fillText(line,S/2,y,S-40)}
 top.forEach((l,i)=>put(l,30+size*(i+.95)*1.1));low.forEach((l,i)=>put(l,S-40-(low.length-1-i)*size*1.1))
 return [...top,...low]
}
function refresh(){
 const lines=paint(),words=($('#memeTop').value+' '+$('#memeBottom').value).trim().split(/\s+/).filter(Boolean).length,small=size/S*390
 canvas.setAttribute('aria-label','Preview of the meme. '+(own?'Your own picture':'Picture: '+arts[art][0])+'. Text: '+$('#memeTop').value+'. '+$('#memeBottom').value)
 $('#memeRead').innerHTML=!words?'No words yet. This is the version that you can give away for others to fill.':'<b>'+words+(words===1?' word':' words')+' in '+lines.length+(lines.length===1?' line.':' lines.')+'</b> On a phone 390 pixels wide, the letters are about '+round(small,0)+' pixels tall. '+(small<22?'That is small for a glance. Make them larger.':lines.length>4?'That covers much of the picture. Cut some words.':'That can be read at a glance.')
}
bank('#memeArt',arts.map(a=>a[0]),i=>{art=i;own=null;$('#memeFile').value='';refresh()},-1)
$$('#memeArt button')[0].setAttribute('aria-pressed','true')
range($('#memeSize'),'memeLetters','Size of the letters',40,130,2,84,v=>{size=v;refresh()})
$('#memeTop').oninput=$('#memeBottom').oninput=refresh
$('#memeFile').onchange=e=>{
 const file=e.target.files[0];if(!file)return
 const address=URL.createObjectURL(file),image=new Image()
 image.onload=()=>{own=image;URL.revokeObjectURL(address);$$('#memeArt button').forEach(b=>b.setAttribute('aria-pressed','false'));refresh()}
 image.onerror=()=>{URL.revokeObjectURL(address);$('#memeRead').textContent='This file cannot be opened as a picture. Choose a JPEG, PNG or WebP file.'}
 image.src=address
}
function save(words){
 paint(words)
 canvas.toBlob(blob=>{
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=words?'meme.png':'meme-empty.png';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);refresh()
 },'image/png')
}
$('#memeSave').onclick=()=>save(true);$('#memeBlank').onclick=()=>save(false)
refresh()

// BEGIN CORE
// Number of sharers in one release. Viewers of each round decide independently, drawn as a Poisson number.
function poisson(mean,random){
 if(mean>60){const u=Math.sqrt(-2*Math.log(1-random()))*Math.cos(2*Math.PI*random());return Math.max(0,Math.round(mean+Math.sqrt(mean)*u))}
 const limit=Math.exp(-mean);let k=0,p=random()
 while(p>limit){k++;p*=random()}
 return k
}
function release(r,random=Math.random,cap=5000){
 let now=1,all=1
 while(now&&all<cap){now=poisson(now*r,random);all+=now}
 return Math.min(all,cap)
}
// END CORE
let views=100,rate=.8
const ratio=()=>views*rate/100
function ready(){
 $('#memeBars').innerHTML=''
 $('#memeSpreadRead').innerHTML='<b>R is '+round(ratio(),2)+'.</b> '+(ratio()<1?'On average, a release ends with '+round(1/(1-ratio()),1)+' sharers, counting you.':'On average each round is at least as large as the last. Will every release take off?')+' Press the button to see single releases.'
}
range($('#memeSpreadVars'),'memeViews','New people who see each share',10,400,10,100,v=>{views=v;ready()})
range($('#memeSpreadVars'),'memeRate','Share rate (%)',.1,3,.1,.8,v=>{rate=v;ready()},v=>round(v,1))
$('#memeRun').onclick=()=>{
 const got=Array.from({length:200},()=>release(ratio())).sort((a,b)=>a-b),bins=[['Only you',1,1],['2 to 5 sharers',2,5],['6 to 20',6,20],['21 to 100',21,100],['101 to 4,999',101,4999],['5,000 or more',5000,Infinity]]
 $('#memeBars').innerHTML=bars(bins.map(b=>b[0]),bins.map(([,lo,hi])=>got.filter(n=>n>=lo&&n<=hi).length/2))
 const past=got.filter(n=>n>20).length
 $('#memeSpreadRead').innerHTML='<b>'+past+' of 200 releases got past 20 sharers.</b> The middle one reached '+commas(got[100])+(got[100]===1?' sharer':' sharers')+' and the best '+(got[199]>=5000?'at least 5,000':commas(got[199]))+', with R = '+round(ratio(),2)+' each time.'+(ratio()>1&&got[0]===1?' Even above 1, some releases ended at once.':'')
}
ready()
})();
