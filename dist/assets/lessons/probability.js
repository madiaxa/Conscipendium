'use strict';
;(function(){
// Two dice. Cells are red (row) and blue (column).
const told=[['Nothing',()=>true],['At least one six',(r,b)=>r===6||b===6],['The red die is six',r=>r===6],['The sum is 10 or more',(r,b)=>r+b>9],['The dice differ',(r,b)=>r!==b]]
const wanted=[['Both are six',(r,b)=>r===6&&b===6],['The sum is 7',(r,b)=>r+b===7],['The blue die is even',(r,b)=>b%2===0]]
let given=1,want=0
const divisor=(a,b)=>b?divisor(b,a%b):a
function count(g,w){
 let kept=0,hit=0
 for(let r=1;r<7;r++)for(let b=1;b<7;b++)if(told[g][1](r,b)){kept++;if(wanted[w][1](r,b))hit++}
 return [hit,kept]
}
function grid(){
 let g=svgTag(345,20,'blue die','muted','middle')+svgTag(60,184,'red die','muted','middle')
 for(let r=1;r<7;r++){
  g+=svgTag(150,40+r*46-10,r,'ink','middle')+svgTag(150+r*65,42,r,'ink','middle')
  for(let b=1;b<7;b++){
   const x=183+(b-1)*65,y=52+(r-1)*46,keep=told[given][1](r,b),hit=wanted[want][1](r,b)
   g+='<rect x="'+x+'" y="'+y+'" width="61" height="42" rx="4" fill="var(--'+(keep?'tint':'paper')+')" stroke="var(--'+(keep?'red':'line')+')" stroke-width="'+(keep?2:1)+'"/>'
   if(!keep)g+=svgSeg(x+8,y+36,x+53,y+6,'line',2)
   if(hit)g+='<circle cx="'+(x+30.5)+'" cy="'+(y+21)+'" r="9" fill="var(--'+(keep?'red':'line')+')"/>'
  }
 }
 $('#prGrid').innerHTML=g
 const [h,k]=count(given,want),d=divisor(h,k)||1
 $('#prGridRead').innerHTML='<b>'+h+' of '+k+(h&&d>1?' = '+h/d+'/'+k/d:'')+', about '+round(100*h/k,1)+'%.</b> '+(given?'The news leaves '+k+' of 36 pairs.':'All 36 pairs are possible.')+(h?'':' The news rules the event out.')
}
bank('#prGiven',told.map(t=>t[0]),i=>{given=i;grid()},1)
bank('#prWant',wanted.map(t=>t[0]),i=>{want=i;grid()})
// Screening, for 10,000 people.
sliders('#prBayes',[['People who have the condition (%)',.1,50,.1,1],['Cases the test finds (%)',50,100,1,90],['False alarms among the others (%)',0,20,.5,5]],(rate,find,wrong)=>{
 const sick=100*rate,yes=sick*find/100,no=(10000-sick)*wrong/100,all=yes+no,w=560*yes/all
 $('#prBayesPlot').innerHTML=svgTag(30,28,'Everybody with a positive result','muted')+'<rect x="30" y="45" width="560" height="50" fill="var(--soft)" stroke="var(--neg)" stroke-width="2"/><rect x="30" y="45" width="'+w.toFixed(1)+'" height="50" fill="var(--red)"/>'+svgTag(30,125,'has the condition, '+commas(Math.round(yes)),'red')+svgTag(590,125,'false alarm, '+commas(Math.round(no)),'neg','end')
 $('#prBayesRead').innerHTML='Of 10,000 people, about '+commas(Math.round(all))+' test positive. <b>A positive result means a '+round(100*yes/all,1)+'% chance</b> of having the condition.'
})
// Binomial distribution.
function chances(n,p){
 const out=[];let c=1
 for(let k=0;k<=n;k++){out.push(c*p**k*(1-p)**(n-k));c=c*(n-k)/(k+1)}
 return out
}
sliders('#prBin',[['Number of trials n',1,60,1,20],['Chance of success p',0,1,.01,.5],['Count results up to',0,60,1,10]],(n,p,k)=>{
 const v=chances(n,p),top=Math.max(...v),w=530/(n+1),lim=Math.min(k,n)
 let g=svgTag(70,22,'probability','muted')+svgTag(600,324,'number of successes','muted','end')+svgSeg(70,280,600,280,'ink',2)
 v.forEach((q,i)=>{const h=230*q/top;g+='<rect x="'+(70+i*w+w*.1).toFixed(1)+'" y="'+(280-h).toFixed(1)+'" width="'+(w*.8).toFixed(1)+'" height="'+h.toFixed(1)+'" fill="var(--'+(i<=lim?'red':'soft')+')" stroke="var(--'+(i<=lim?'red':'muted')+')"/>'})
 const every=n<=12?1:n<=30?5:10
 for(let i=0;i<=n;i+=every)g+=svgTag((70+(i+.5)*w).toFixed(1),301,i,'muted','middle')
 g+=svgTag(62,55,round(top,2),'muted','end')
 $('#prBinPlot').innerHTML=g
 const below=v.slice(0,lim+1).reduce((a,b)=>a+b,0)
 $('#prBinRead').innerHTML='Exactly '+lim+': '+round(v[lim],3)+'. <b>At most '+lim+': '+round(below,3)+'.</b> Expected value '+round(n*p,2)+', standard deviation '+round(Math.sqrt(n*p*(1-p)),2)+'.'
})
// Coin tosses, only when the reader presses a button.
let tosses=0,heads=0,trail=[]
function coins(){
 const end=Math.max(100,tosses)
 plotChart('#prTossPlot',[['share of heads',trail,'red'],['one half',[[0,.5],[end,.5]],'neg']],[0,end,.3,.7],'tosses','share')
 $('#prTossRead').innerHTML=tosses?commas(tosses)+' tosses, '+commas(heads)+' heads. <b>Share '+round(heads/tosses,4)+'.</b> Heads and tails differ by '+commas(Math.abs(2*heads-tosses))+'.':'No toss yet.'
}
function toss(n){
 const step=Math.max(1,n/100)
 for(let i=1;i<=n;i++){tosses++;if(Math.random()<.5)heads++;if(i%step===0)trail.push([tosses,heads/tosses])}
 coins()
}
$('#prToss').onclick=()=>toss(100)
$('#prTossMany').onclick=()=>toss(5000)
$('#prTossClear').onclick=()=>{tosses=0;heads=0;trail=[];coins()}
coins()
})();
