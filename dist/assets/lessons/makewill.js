'use strict';
;(function(){
 const big=(x,y,s,c,a)=>svgTag(x,y,s,c,a).replace('font-size="16"','font-size="25"')
 let text=0,sign=0,wit=0
 function read(){
  const proof=$('#makewillProof').checked,hand=text===2||text===1,out=[]
  // strict
  let s
  if(sign)s='not valid, because there is no signature'
  else if(wit===0)s='valid'
  else if(wit===1)s='valid, but the witness loses the gift'
  else if(wit===2)s='not valid, because the witnesses were not together'
  else if(wit===3)s='not valid, because one witness is missing'
  else if(wit===4)s='not valid, because a notary does not replace two witnesses'
  else s=hand?'not valid, because it accepts no handwritten wills':'not valid, because there are no witnesses'
  // Colorado
  let c
  if(sign)c='not valid. A signature or an acknowledgment is needed even for the harmless error rule'
  else if(wit===0)c='valid'
  else if(wit===1)c='valid, and the witness keeps the gift'
  else if(wit===2)c='valid. The witnesses need not be together'
  else if(wit===4)c='valid. A notary can replace the witnesses'
  else if(hand)c='valid as a handwritten will, because the signature and the gifts are in the testator’s hand'
  else c=proof?'valid under the harmless error rule':'not valid without strong evidence of what the testator meant'
  // California
  let k
  if(sign)k='not valid. Strong evidence excuses faults in witnessing and not a missing signature'
  else if(wit===0)k='valid'
  else if(wit===1)k='valid. The witness must rebut a presumption of pressure to keep the whole gift'
  else if(hand)k='valid as a handwritten will, so the witnesses do not matter'
  else c0()
  function c0(){k=proof?'valid, because strong evidence of intent excuses the fault in witnessing':({2:'not valid without strong evidence, because the witnesses were not present at the same time',3:'not valid without strong evidence, because one witness is missing',4:'not valid without strong evidence, because a notary counts at most as one witness',5:'not valid without strong evidence, because there are no witnesses'})[wit]}
  $('#makewillRead').textContent='Strict state: '+s+'. Colorado: '+c+'. California: '+k+'.'
 }
 bank('#makewillText',['Typed','Printed form with the gifts filled in by hand','Entirely in the testator’s hand'],i=>{text=i;read()})
 bank('#makewillSign',['Signed','Not signed'],i=>{sign=i;read()})
 bank('#makewillWitness',['Two, together','Two, together, and one receives a gift','Two, at different times','Only one','A notary alone','None'],i=>{wit=i;read()})
 $('#makewillProof').onchange=read
 const kids=[['Ana',1],['Ben',1],['Cal',2]],gcd=(a,b)=>b?gcd(b,a%b):a
 const fr=x=>{const n=Math.round(x*360),g=gcd(n,360);return n?(360/g===1?'all':n/g+'/'+360/g):'0'}
 let method=0
 function tree(){
  const live=['Ana','Ben','Cal'].map(n=>$('#makewill'+n).checked),any=live.some(Boolean)
  let child=[0,0,0],grand=[[0],[0],[0,0]]
  if(method===0||any){
   child=live.map(a=>a?1/3:0)
   if(method===2){const pool=live.filter(a=>!a).length/3,n=kids.reduce((s,k,i)=>s+(live[i]?0:k[1]),0);grand=kids.map((k,i)=>Array(k[1]).fill(live[i]?0:pool/n))}
   else grand=kids.map((k,i)=>Array(k[1]).fill(live[i]?0:1/3/k[1]))
  }else grand=kids.map(k=>Array(k[1]).fill(1/4))
  const cx=[100,270,480],gx=[[100],[270],[410,550]]
  let g=big(290,28,'The deceased','ink','middle')
  kids.forEach((k,i)=>{
   g+=svgSeg(290,40,cx[i],92,'muted',3)+big(cx[i],118,k[0]+(live[i]?'':' (dead)'),live[i]?'ink':'muted','middle')+big(cx[i],150,live[i]?fr(child[i]):'','red','middle')
   gx[i].forEach((x,j)=>{g+=svgSeg(cx[i],162,x,222,'muted',3)+big(x,250,k[0]+'’s'+(k[1]>1?' '+(j+1):''),'ink','middle')+big(x,284,fr(grand[i][j]),'red','middle')})
  })
  $('#makewillTree').innerHTML=g+big(310,320,'Second row: children. Third row: grandchildren.','muted','middle')
  const parts=[];kids.forEach((k,i)=>{if(live[i])parts.push(k[0]+' '+fr(child[i]));else parts.push(k[1]>1?'each child of '+k[0]+' '+fr(grand[i][0]):'the child of '+k[0]+' '+fr(grand[i][0]))})
  $('#makewillShares').textContent='Shares: '+parts.join(', ')+'.'+(live.every(Boolean)?' If all children are alive, the methods agree.':method===1?' California uses this method if there is no will.':'')
 }
 bank('#makewillMethod',['Strict per stirpes','Per capita with representation','Per capita at each generation'],i=>{method=i;tree()})
 for(const n of ['Ana','Ben','Cal'])$('#makewill'+n).onchange=tree
 tree()
})();
