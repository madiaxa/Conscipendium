'use strict';
;(function(){
 const big=(x,y,s,c,a)=>svgTag(x,y,s,c,a).replace('font-size="16"','font-size="24"')
 let days=[12,10,15]
 const X=d=>30+(d-1)*560/24
 function draw(){
  const [ana,buys,ben]=days,knew=$('#selllandKnew').checked
  if(ben<buys){$('#selllandLine').innerHTML=big(310,100,'Ben cannot record before he buys','red','middle');$('#selllandRead').textContent='Ben cannot record a deed that he does not have yet. Move his recording to day '+buys+' or later.';return}
  const notice=knew||ana<=buys,first=ben<ana
  const race=first?'Ben':'Ana',note=notice?'Ana':'Ben',both=!notice&&first?'Ben':'Ana'
  const dot=(d,y,c)=>'<circle cx="'+X(d)+'" cy="'+y+'" r="9" fill="var(--'+c+')"/>'
  let g=big(12,28,'Ana: deed day 1, records day '+ana,'neg')+svgSeg(X(1),55,X(25),55,'line',3)+svgSeg(X(1),55,X(ana),55,'neg',4)+dot(1,55,'neg')+dot(ana,55,'neg')
  g+=big(12,112,'Ben: pays day '+buys+', records day '+ben,'red')+svgSeg(X(1),139,X(25),139,'line',3)+svgSeg(X(buys),139,X(ben),139,'red',4)+dot(buys,139,'red')+dot(ben,139,'red')
  $('#selllandLine').innerHTML=g+big(X(1),186,'Day 1','muted')+big(X(25),186,'Day 25','muted','end')
  const why=knew?'Ben had actual notice when he paid.':ana<=buys?'Ben had record notice, because Ana’s deed was in the register when he paid.':'Ben had no notice when he paid.'
  $('#selllandRead').textContent=why+' '+(first?'He recorded first.':'Ana recorded first.')+' Race act: '+race+' owns the lot. Notice act: '+note+'. Race-notice act: '+both+'.'
 }
 $('#selllandKnew').onchange=draw
 sliders('#selllandTry',[['Day on which Ana records',1,25,1,12],['Day on which Ben buys and pays',2,25,1,10],['Day on which Ben records',2,25,1,15]],(...v)=>{days=v;draw()})
 const FIRST=300000,SECOND=100000,usd=n=>'$'+commas(Math.round(n))
 let who=0,price=350000
 function share(){
  let left=price;const take=n=>{const x=Math.min(left,n);left-=x;return x}
  if(who===0){
   const a=take(FIRST),b=take(SECOND)
   $('#selllandMoney').textContent='The first lender receives '+usd(a)+', the second '+usd(b)+' and the owner '+usd(left)+'. The buyer takes the land free of both mortgages.'+(a<FIRST?' The first lender is short by '+usd(FIRST-a)+'.':'')+(b<SECOND?' The second lender is short by '+usd(SECOND-b)+' and has no lien left.':'')+(b<SECOND?' Whether the owner must pay a shortfall depends on the state.':'')
  }else{
   const b=take(SECOND)
   $('#selllandMoney').textContent='The second lender receives '+usd(b)+', the owner '+usd(left)+' and the first lender nothing. The first mortgage of '+usd(FIRST)+' stays on the land, so the buyer has in effect paid '+usd(price+FIRST)+'.'+(b<SECOND?' The second lender is short by '+usd(SECOND-b)+'.':'')
  }
 }
 bank('#selllandWho',['The first lender forecloses','The second lender forecloses'],i=>{who=i;share()})
 sliders('#selllandSale',[['Sale price ($)',0,600000,10000,350000]],v=>{price=v;share()})
})();
