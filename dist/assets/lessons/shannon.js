'use strict';
;(function(){
const lg=Math.log2,H=p=>p<=0||p>=1?0:-p*lg(p)-(1-p)*lg(1-p)
const box=(x,y,w,h,fill,line='muted')=>'<rect x="'+x.toFixed(1)+'" y="'+y+'" width="'+Math.max(0,w).toFixed(1)+'" height="'+h+'" fill="var(--'+fill+')" stroke="var(--'+line+')" stroke-width="1.5"/>'

sliders('#shQuest',[['Cups that the question covers',1,15,1,1]],k=>{
 let g=svgTag(20,24,'Filled cups are part of the question','muted')
 for(let i=0;i<16;i++){const x=25+(i%8)*73,y=45+Math.floor(i/8)*95,on=i<k;g+='<path d="M'+(x+8)+' '+y+'H'+(x+46)+'L'+(x+56)+' '+(y+72)+'H'+(x-2)+'Z" fill="var(--'+(on?'node':'paper')+')" stroke="var(--'+(on?'red':'muted')+')" stroke-width="'+(on?3:1.5)+'"/>'}
 $('#shQuestPlot').innerHTML=g
 const left=n=>n+(n===1?' cup':' cups')
 $('#shQuestRead').innerHTML='Yes comes in '+k+' of 16 cases, leaves '+left(k)+' and is worth '+round(lg(16/k),2)+' bits. No leaves '+left(16-k)+' and is worth '+round(lg(16/(16-k)),2)+'. <b>On average the answer brings '+round(H(k/16),2)+' bits.</b>'+(k===8?' Both answers are equally likely, and no question does better.':'')
})

// Average word length of the best code: every join adds one digit to all words below it.
function bestLength(ps){
 const a=ps.slice().sort((x,y)=>x-y),b=[];let i=0,j=0,sum=0
 const take=()=>j>=b.length||(i<a.length&&a[i]<=b[j])?a[i++]:b[j++]
 for(let n=1;n<ps.length;n++){const s=take()+take();b.push(s);sum+=s}
 return sum
}
const blockCost=(p,n)=>bestLength(Array.from({length:2**n},(_,m)=>{let q=1;for(let i=0;i<n;i++)q*=m>>i&1?1-p:p;return q}))/n
sliders('#shBlock',[['Tosses in one block',1,10,1,1],['Heads (% of tosses)',50,99,1,90]],(n,pc)=>{
 const p=pc/100,h=H(p),c=blockCost(p,n)
 plotChart('#shBlockPlot',[['best code',Array.from({length:10},(_,i)=>[i+1,Math.min(1,blockCost(p,i+1))]),'red'],['entropy',[[0,h],[10,h]],'neg']],[0,10,0,1],'Tosses in one block','Digits for each toss',[[n,Math.min(1,c),'','ink']])
 $('#shBlockRead').innerHTML='<b>With '+(n===1?'one toss at a time':'blocks of '+n)+', the best code uses '+round(c,3)+' digits for each toss.</b> The entropy is '+round(h,3)+'. '+(c-h<.0005?'Nothing is wasted.':'The code uses '+round(100*(c/h-1),1)+'% more than that.')
})

// Digits that number the likeliest sequences covering 99% of the chance.
function cover(n,p){
 let count=0,chance=0,top=null // log2 of C(n,k), starting with all heads
 for(let k=n,c=0;k>=0;k--){
  const each=k*lg(p)+(n-k)*lg(1-p),group=2**(c+each)
  const part=chance+group>=.99?Math.max(0,(.99-chance)/group):1
  if(part>0){const add=c+lg(part);top=top===null?add:Math.max(top,add)+lg(1+2**-Math.abs(top-add))}
  chance+=group
  if(part<1)break
  c+=lg(k/(n-k+1))
 }
 return Math.max(0,top)
}
sliders('#shTypical',[['Tosses',10,1000,10,100],['Heads (% of tosses)',50,99,1,90]],(n,pc)=>{
 const p=pc/100,c=cover(n,p),h=n*H(p)
 let g=''
 ;[['all sequences',n,'soft'],['likeliest, covering 99%',c,'red'],['entropy',h,'neg']].forEach(([name,v,f],i)=>{const y=34+i*78;g+=svgTag(20,y-8,name+': '+round(v,0)+' digits','ink')+box(20,y,580*v/n,34,f)})
 $('#shTypicalPlot').innerHTML=g
 $('#shTypicalRead').innerHTML='<b>'+round(c,0)+' digits number enough of the 2<sup>'+n+'</sup> sequences to cover 99% of the chance.</b> The entropy of '+n+' tosses is '+round(h,0)+' bits. That is '+round(c/n,2)+' against '+round(h/n,2)+' for each toss.'
})

const texts=['THE OLD BRIDGE WAS CLOSED AFTER THE FLOOD SO WE TOOK THE FERRY','SHE PUT THE LETTER BACK IN THE DRAWER AND SAID NOTHING ABOUT IT','IF THE RAIN STOPS BEFORE NOON WE CAN STILL WALK TO THE LAKE'],keys='ABCDEFGHIJKLMNOPQRSTUVWXYZ '
let which=0,at=10,tried=[],tally=[]
$('#shGuessKeys').innerHTML=[...keys].map(k=>'<button type="button" aria-label="'+(k===' '?'Space':k)+'">'+(k===' '?'␣':k)+'</button>').join('')
const keyButtons=$$('#shGuessKeys button')
function showGuess(word){
 const t=texts[which],done=at>=t.length
 $('#shGuessText').textContent=t.slice(0,at).replaceAll(' ','␣')+(done?'':'_')
 keyButtons.forEach((b,i)=>{b.disabled=done||tried.includes(keys[i])})
 $('#shGuessTell').disabled=done
 const n=tally.reduce((a,b)=>a+(b||0),0)
 let s=word?'<b>'+word+'</b> ':''
 if(!n)s+='Nothing counted yet. Choose the character that you expect next.'
 else{
  const first=tally[1]||0,h=tally.reduce((a,b)=>a+(b?b/n*lg(n/b):0),0)
  s+='You found '+first+' of '+n+(n===1?' character':' characters')+' at the first guess.'+(n<15?' After 15 characters an estimate will appear here.':' The entropy of your numbers of guesses is '+round(h,2)+' bits for each character, against '+round(lg(27),2)+' for 27 equally likely ones.')
 }
 if(done)s+=' The sentence is complete.'
 $('#shGuessRead').innerHTML=s
}
function settle(count,word){tally[count]=(tally[count]||0)+1;at++;tried=[];showGuess(word)}
const named=c=>c===' '?'a space':c
keyButtons.forEach((b,i)=>b.onclick=()=>{
 const want=texts[which][at]
 if(want===undefined)return
 if(keys[i]===want)settle(tried.length+1,'Yes, '+named(want)+'.')
 else{if(!tried.includes(keys[i]))tried.push(keys[i]);showGuess('Not '+named(keys[i])+'. Guess again.')}
})
$('#shGuessTell').onclick=()=>{const want=texts[which][at];if(want!==undefined)settle(tried.length+1,'It was '+named(want)+'. This counts as found at the next guess.')}
$('#shGuessNext').onclick=()=>{which=(which+1)%texts.length;at=10;tried=[];showGuess('')}
showGuess('')

sliders('#shJoint',[['Days with rain (%)',1,99,1,10],['Rainy days for which rain was forecast (%)',0,100,1,80],['Dry days for which rain was forecast (%)',0,100,1,20]],(r,a,b)=>{
 const p=r/100,hit=a/100,fa=b/100,says=p*hit+(1-p)*fa
 const before=H(p),after=(says?says*H(p*hit/says):0)+(says<1?(1-says)*H(p*(1-hit)/(1-says)):0),info=Math.max(0,before-after),right=100*(p*hit+(1-p)*(1-fa)),w=560*before
 $('#shJointPlot').innerHTML=svgTag(30,30,'Uncertainty before the forecast: '+round(before,3)+' bits','ink')+box(30,44,w,40,'soft')+svgTag(30,118,'Removed by the forecast: '+round(info,3)+' bits','red')+box(30,132,w*(before?info/before:0),40,'red')+svgTag(30,205,'The full width of the picture is 1 bit.','muted')
 $('#shJointRead').innerHTML='<b>The forecast is right on '+round(right,0)+'% of days and tells you '+round(info,3)+' bits a day.</b> '+(info<5e-7?'You learn nothing from it, because rain is equally likely whatever it says.':after<1e-9?'It removes all uncertainty.'+(right<50?' It is always wrong, so believe the opposite.':''):'It removes '+round(100*info/before,0)+'% of the uncertainty.')+' Always naming the more common weather is right on '+Math.max(r,100-r)+'%.'
})

// Hamming's code with four digits of data and three checks.
const circles=[[0,1,2,4],[1,2,3,5],[0,2,3,6]],sent=[1,0,1,1,0,0,1],hub=[[310,125],[390,235],[230,235]]
// Digit 1 lies in circles A and C, digit 2 in A and B, digit 4 in B and C and digit 3 in all three.
const spots=[[243,172],[377,172],[310,196],[310,262],[310,70],[455,268],[165,268]]
const flipped=new Set([1])
$('#shHamBits').innerHTML=sent.map((_,i)=>'<button type="button">Digit '+(i+1)+'</button>').join('')
function showHam(){
 const now=sent.map((b,i)=>flipped.has(i)?1-b:b),odd=circles.map(c=>c.reduce((s,i)=>s+now[i],0)%2)
 $$('#shHamBits button').forEach((b,i)=>b.setAttribute('aria-pressed',String(flipped.has(i))))
 let g=''
 hub.forEach(([x,y],i)=>{g+='<circle cx="'+x+'" cy="'+y+'" r="112" fill="none" stroke="var(--'+(odd[i]?'red':'muted')+')" stroke-width="'+(odd[i]?5:2)+'"/>'})
 g+=svgTag(430,62,'A '+(odd[0]?'odd':'even'),odd[0]?'red':'muted')+svgTag(505,335,'B '+(odd[1]?'odd':'even'),odd[1]?'red':'muted')+svgTag(115,335,'C '+(odd[2]?'odd':'even'),odd[2]?'red':'muted','end')
 spots.forEach(([x,y],i)=>{const f=flipped.has(i);g+=(f?'<rect x="'+(x-18)+'" y="'+(y-22)+'" width="36" height="32" rx="5" fill="var(--node)" stroke="var(--red)" stroke-width="2"/>':'')+svgTag(x,y+1,now[i],f?'red':'ink','middle').replace('font-size="16"','font-size="24"')+svgTag(x,y+27,'d'+(i+1),'muted','middle')})
 $('#shHam').innerHTML=g
 const which=['A','B','C'].filter((_,i)=>odd[i]),guess=which.length?sent.findIndex((_,i)=>circles.every((c,k)=>c.includes(i)===!!odd[k])):-1
 const left=new Set(flipped);if(guess>=0)left.has(guess)?left.delete(guess):left.add(guess)
 const n=flipped.size
 $('#shHamRead').innerHTML=(which.length?(which.length===1?'Circle '+which[0]+' is':'Circles '+which.join(' and ').replace('A and B and C','A, B and C')+' are')+' odd. Only digit '+(guess+1)+' lies in exactly '+(which.length===1?'this circle':'these circles')+', so the repair flips it. ':'All circles are even, so the repair changes nothing. ')+'<b>'+(left.size===0?(n?'The block is whole again.':'The block arrived as it was sent.'):left.size+' of 7 digits are wrong after the repair, where '+n+(n===1?' was':' were')+' wrong before.')+'</b>'
}
$$('#shHamBits button').forEach((b,i)=>b.onclick=()=>{flipped.has(i)?flipped.delete(i):flipped.add(i);showHam()})
showHam()

const choose=(n,k)=>{let c=1;for(let i=1;i<=k;i++)c=c*(n-k+i)/i;return c}
const repeat=(n,f)=>{let s=0;for(let k=(n+1)/2;k<=n;k++)s+=choose(n,k)*f**k*(1-f)**(n-k);return s}
// Average share of wrong data digits after repair, over all 128 patterns of flips.
function hamming(f){
 let sum=0
 for(let m=0;m<128;m++){
  const e=Array.from({length:7},(_,i)=>m>>i&1),k=e.reduce((a,b)=>a+b),odd=circles.map(c=>c.reduce((s,i)=>s+e[i],0)%2)
  const g=odd.some(Boolean)?e.findIndex((_,i)=>circles.every((c,j)=>c.includes(i)===!!odd[j])):-1
  if(g>=0)e[g]=1-e[g]
  sum+=f**k*(1-f)**(7-k)*(e[0]+e[1]+e[2]+e[3])/4
 }
 return sum
}
const share=v=>100*v>=1?round(100*v,1)+'%':'1 in '+commas(+(1/v).toPrecision(2))
sliders('#shCodes',[['Digits flipped on the way (%)',1,30,1,10]],pc=>{
 const f=pc/100,C=1-H(f),h=hamming(f),rows=[['no code',1,f],['Hamming',4/7,h],['3×',1/3,repeat(3,f)],['7×',1/7,repeat(7,f)]]
 plotChart('#shCodesPlot',[['',[],'red'],['limit '+round(C,2),[[C,-8],[C,0]],'neg']],[0,1,-8,0],'Rate (bits for each digit sent)','Mistakes left (power of ten)',rows.map(([n,x,e],i)=>[x,Math.log10(e),n,i<2?'ink':'red']))
 $('#shCodesRead').innerHTML='<b>At '+pc+'% noise the capacity is '+round(C,3)+' bits for each digit.</b> Repeating three times leaves '+share(rows[2][2])+' wrong at a rate of 0.333. Hamming’s code leaves '+share(h)+' at 0.571, which is '+(4/7>C?'above':'below')+' the capacity.'
})

practice('#shPractice',[
 ['A lock has 4 wheels with 10 digits each, all combinations equally likely. How many bits is the combination worth?','bits',13.29,.06,'There are 10,000 combinations. Take log₂ of that.','log₂ 10,000 = 4 × 3.322 ≈ 13.29.'],
 ['A sensor says “normal” with probability 0.75 and “alarm” with 0.25. What is its entropy?','bits',.811,.006,'The surprises are 0.415 and 2 bits. Weigh them.','0.75 × 0.415 + 0.25 × 2 ≈ 0.811.'],
 ['Messages have the probabilities 1/2, 1/4, 1/8 and 1/8. How many digits does the best code need for 1,000 messages on average?','digits',1750,1,'Find the entropy of one message first.','The entropy is 1.75 bits, and the words 0, 10, 110 and 111 reach it.'],
 ['A line sends 1,000 digits a second and flips 5% of them. What is its capacity?','bits per second',714,4,'The entropy of a 5 to 95 choice is about 0.286 bits.','1,000 × (1 − 0.286) ≈ 714.'],
 ['X has an entropy of 3 bits. Once Y is known, 1.2 bits remain. How large is the mutual information?','bits',1.8,.001,'Subtract what remains from what was there.','3 − 1.2 = 1.8.']
])
})();
