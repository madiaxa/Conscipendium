'use strict';
;(function(){
 const usd=v=>'$'+commas(v)
 sliders('#mxValVars',[['Next dividend ($)',.5,3,.1,1],['Required return (%)',6,12,.5,8],['Yearly growth (%)',0,5.5,.1,3]],(d,r,g)=>{
  const f=x=>d/((r-x)/100),top=100
  plotChart('#mxVal',[['Value',Array.from({length:110},(_,i)=>[i*.05,f(i*.05)]),'red']],[0,5.5,0,top],'Yearly growth (%)','Value of a share ($)',[[g,f(g),'','red']])
  $('#mxValRead').textContent='Value: '+round(d,2)+' / ('+round(r/100,3)+' − '+round(g/100,3)+') = $'+round(f(g),2)+'. '+(g+1<r?'One more point of growth would make it $'+round(f(g+1),2)+', a rise of '+round(100*(f(g+1)/f(g)-1),0)+'%.':'One more point of growth would reach the required return, and the formula would break down.')+(f(g)>top?' The point lies above the chart.':'')
 })
 sliders('#mxMixVars',[['Volatility of the first (%)',5,40,1,20],['Volatility of the second (%)',5,40,1,30],['Correlation',-1,1,.05,.2],['Share held in the second (%)',0,100,1,40]],(a,b,c,s)=>{
  const f=w=>Math.sqrt(Math.max(0,((1-w)*a)**2+(w*b)**2+2*w*(1-w)*c*a*b))
  plotChart('#mxMix',[['Mixture',Array.from({length:101},(_,i)=>[i,f(i/100)]),'red']],[0,100,0,40],'Share in the second (%)','Volatility (%)',[[s,f(s/100),'','red']])
  let best=0;for(let i=0;i<=100;i++)if(f(i/100)<f(best/100)-1e-9)best=i
  $('#mxMixRead').textContent='The mixture has a volatility of '+round(f(s/100),1)+'%. The calmest mixture holds '+best+'% in the second and has '+round(f(best/100),1)+'%'+(f(best/100)<Math.min(a,b)-.05?', less than either part alone.':'. Here no mixture is calmer than the calmer part.')
 })
 sliders('#mxFeeVars',[['Return before fees (%)',1,10,.5,7],['Yearly fee (%)',0,2.5,.1,1],['Years',5,45,1,30]],(r,q,n)=>{
  const f=(t,fee)=>10000*((1+r/100)*(1-fee/100))**t,top=Math.ceil(f(n,0)*1.05/20000)*20,pts=fee=>Array.from({length:n+1},(_,t)=>[t,f(t,fee)/1000])
  plotChart('#mxFee',[['No fee',pts(0),'neg'],['With fee',pts(q),'red']],[0,n,0,top],'Years','Thousands of dollars')
  $('#mxFeeRead').textContent='Without a fee '+usd(f(n,0))+', with it '+usd(f(n,q))+'. The fee took '+round(100*(1-f(n,q)/f(n,0)),0)+'% of the final amount.'
 })
 practice('#mxPractice',[
  ['A company earns $9 million and has 6 million shares. What are its earnings per share?','dollars',1.5,.005,'Divide profit by shares.','9 / 6 = $1.50.'],
  ['The share in the first problem trades at $27. What is its P/E ratio?','times',18,.05,'Divide price by earnings per share.','27 / 1.50 = 18.'],
  ['A dividend of $2 grows by 2% a year and you require 7%. What does the growth formula give?','dollars',40,.05,'Subtract the growth rate from the required return first.','2 / (0.07 − 0.02) = $40.'],
  ['A share falls by 40%. What percentage rise brings it back?','percent',66.7,.1,'Use L / (1 − L).','0.40 / 0.60 ≈ 66.7%.'],
  ['You buy 200 shares at $15 and sell them at $16.20. Dividends were $0.30 per share. What is the return on your purchase?','percent',10,.05,'Add the dividend to the price gain, then divide by $15.','(1.20 + 0.30) / 15 = 10%.'],
  ['Use the rule of 72. About how many years does money take to double at 4%?','years',18,.5,'Divide 72 by the percentage.','72 / 4 = 18. The exact answer is 17.7.'],
  ['An investor owns $3,000 of shares with a loan of $1,200. The shares fall by 25%. What percentage of their own money is lost?','percent',41.7,.1,'The loan does not shrink.','Own money was $1,800. The loss is $750, and 750 / 1,800 ≈ 41.7%.']
 ])
})();
;(function(){
const money=n=>(n<0?'−':'')+'$'+Math.abs(n).toFixed(2)
const asks=[[2002,40],[2005,60],[2010,80]], bids=[[2000,50],[1998,60],[1994,70]]
let side=0,type=0,size=70,limit=2002
function fill(){
 let remaining=size,cents=0
 const lines=[]
 for(const [price,qty] of side?bids:asks){
  const allowed=!type||(side?price>=limit:price<=limit)
  const n=allowed?Math.min(remaining,qty):0
  lines.push(money(price/100)+' × '+qty+' available · '+n+' traded · '+(qty-n)+' left')
  remaining-=n;cents+=n*price
 }
 const n=size-remaining
 $('#mkDepth').textContent=(side?'Buyers bidding':'Sellers offering')+'\n'+lines.join('\n')
 $('#mkFill').textContent=n+' of '+size+' shares traded. '+(n?(side?'Proceeds ':'Cost ')+money(cents/100)+' · average $'+(cents/100/n).toFixed(4)+' per share. ':'No matching price. ')+(remaining?(type?'Cancel the remaining '+remaining+' immediately.':'The visible book ends here. The next price is unknown.'):'Order complete.')
}
bank('#mkSide',['Buy','Sell owned shares'],v=>{side=v;fill()})
bank('#mkType',['Market','Immediate limit'],v=>{type=v;fill()})
sliders('#mkOrder',[['Shares',10,220,10,70],['Limit in cents (limit orders only)',1990,2015,1,2002]],(n,p)=>{size=n;limit=p;fill()})
let kind=0,end=17
function payoff(k,s){
 const call=Math.max(0,s-20),put=Math.max(0,20-s)
 return [s-20,20-s,call-2,put-2,s-20+put-2,s-20-call+2,2-put,2-call][k]
}
function draw(){
 const pts=Array.from({length:41},(_,x)=>[x,payoff(kind,x)])
 graph('#mkChart',[['Result',pts,'red'],['Zero',[[0,0],[40,0]],'muted']],[0,40,-24,24],'Final stock price ($)','Profit per share ($)')
 $('#mkResult').textContent='At '+money(end)+' the position makes '+money(payoff(kind,end))+' per share, or '+money(100*payoff(kind,end))+' for 100 shares or their contract equivalent. '+['At zero, all $20 is lost.','Loss keeps growing above the chart.','The premium is lost at or below $20.','The premium is lost at or above $20.','The put limits total loss to $2 per share.','The call caps total profit at $2 per share.','At zero the writer loses $18 per share.','Loss has no fixed ceiling.'][kind]
}
bank('#mkKinds',['Long stock','Short stock','Buy call','Buy put','Protective put','Covered call','Sell put','Uncovered call'],v=>{kind=v;draw()})
sliders('#mkEnd',[['Final stock price ($)',0,40,1,17]],v=>{end=v;draw()})
sliders('#mkRates',[['Expected payment in one year ($)',80,140,1,105],['Required return (%)',0,20,1,5]],(c,r)=>{
 $('#mkValue').textContent='Present value '+money(c/(1+r/100))+' · change from $100 is '+money(c/(1+r/100)-100)+'. This is one hypothetical payment.'
})
practice('#mkQuiz',[['A buyer takes all 40 shares at $20.02 and 10 more at $20.05. What is the total cost before fees?','dollars',1001.30,.001,'Multiply each price by its own quantity.','800.80 + 200.50 = 1,001.30.']])
})();
