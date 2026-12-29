'use strict';
;(function(){
const claims=[
['“Most people in this town give to charity.”',0,'This reports what people do. A survey can check it.'],
['“People with a good income ought to give some of it away.”',1,'“Ought” asks for a reason that no survey can supply, and the reason concerns how we treat others.'],
['“You should not serve red wine that cold.”',2,'It says what to do, but the aim is a good taste. Nobody is wronged by a cold glass.'],
['“In many countries it was once legal to own people.”',0,'This describes laws of the past. You can judge those laws, but this sentence does not.'],
['“That law was unjust.”',1,'It measures a law by a standard that the law itself did not contain. This is a moral claim.'],
['“If you want to arrive by noon, you ought to take the early train.”',2,'The “ought” depends on a goal that you may or may not have. It is practical advice.']]
askSeries('etSort',claims,['Describes','Moral claim','Other advice'],'Choose the kind of claim.')
// Three societies. g is the extra weight on small incomes. The result is the equal income judged as good as the real spread.
const lands=[['Society A',[10,10,10,10,10],'muted'],['Society B',[6,14,20,28,42],'neg'],['Society C',[13,15,18,22,27],'red']]
function worth(v,g){
 if(Math.abs(g-1)<1e-9)return Math.exp(v.reduce((s,x)=>s+Math.log(x),0)/v.length)
 return (v.reduce((s,x)=>s+x**(1-g),0)/v.length)**(1/(1-g))
}
sliders('#etVeil',[['Extra weight for the poor',0,5,.1,0]],w=>{
 const score=lands.map(l=>worth(l[1],w)),best=score.indexOf(Math.max(...score))
 let g=svgSeg(20,240,600,240,'ink',2)
 lands.forEach(([name,v,color],i)=>{
  const x=30+i*197
  v.forEach((q,k)=>{g+='<rect x="'+(x+k*34)+'" y="'+(240-4.6*q).toFixed(1)+'" width="28" height="'+(4.6*q).toFixed(1)+'" fill="var(--'+color+')"/>'+svgTag(x+k*34+14,(232-4.6*q).toFixed(1),q,'ink','middle')})
  g+=svgTag(x+82,265,name,i===best?'red':'ink','middle')+svgTag(x+82,289,i===best?'preferred':' ','red','middle')
 })
 $('#etVeilPlot').innerHTML=g
 $('#etVeilRead').innerHTML='<b>'+lands[best][0]+' is preferred at this setting.</b> '+lands.map((l,i)=>l[0].slice(-1)+': average '+round(l[1].reduce((a,b)=>a+b)/5,0)+', worst off '+l[1][0]+', judged as good as '+round(score[i],1)+' for everyone').join('. ')+'.'
})
const versions=[
['As described','The owner loses more than you gain, once documents and trust are counted, so results favor returning it.','The money belongs to someone else, who has not agreed to give it up.','An honest person returns it without a struggle.','Nobody close to you depends on it.'],
['The owner is rich, and you cannot pay rent','Results become closer. The money does more for you, but the harm to trust remains.','Nothing changes. Wealth does not cancel ownership.','Honesty now costs something, which is when it shows. Asking the owner for help would be honest too.','If your children would lose their home, those who depend on you have a claim. It is a reason to seek help, and perhaps more.'],
['The money was stolen by the owner','Returning it may reward a thief. Giving it to the victims does more good.','The owner has no right to it, and somebody else does. You need to know this and not merely suspect it.','Justice joins honesty. So does caution about playing the judge.','The people who were robbed may have nobody else to speak for them.'],
['You promised a friend to hand in whatever you find','Breaking a promise adds a cost in trust.','A second duty now points the same way as the first.','A reliable person keeps their word when nobody is watching.','Your friendship is now part of the case.']]
bank('#etWallet',versions.map(v=>v[0]),i=>{
 const v=versions[i]
 $('#etWalletRead').innerHTML=['Results','Duties','Character','Care'].map((t,k)=>'<b>'+t+'.</b> '+v[k+1]).join('<br>')
})
})();
