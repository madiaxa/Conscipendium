'use strict';
;(function(){
// BEGIN CORE
// Yearly returns in percent, 1928 to 2025, from Aswath Damodaran's table of 5 January 2026: the S&P 500 with dividends and the 10-year U.S. Treasury bond.
const first=1928
const shares=[43.81,-8.3,-25.12,-43.84,-8.64,49.98,-1.19,46.74,31.94,-35.34,29.28,-1.1,-10.67,-12.77,19.17,25.06,19.03,35.82,-8.43,5.2,5.7,18.3,30.81,23.68,18.15,-1.21,52.56,32.6,7.44,-10.46,43.72,12.06,0.34,26.64,-8.81,22.61,16.42,12.4,-9.97,23.8,10.81,-8.24,3.56,14.22,18.76,-14.31,-25.9,37,23.83,-6.98,6.51,18.52,31.74,-4.7,20.42,22.34,6.15,31.24,18.49,5.81,16.54,31.48,-3.06,30.23,7.49,9.97,1.33,37.2,22.68,33.1,28.34,20.89,-9.03,-11.85,-21.97,28.36,10.74,4.83,15.61,5.48,-36.55,25.94,14.82,2.1,15.89,32.15,13.52,1.38,11.77,21.61,-4.23,31.21,18.02,28.47,-18.04,26.06,24.88,17.78]
const bonds=[0.84,4.2,4.54,-2.56,8.79,1.86,7.96,4.47,5.02,1.38,4.21,4.41,5.4,-2.02,2.29,2.49,2.58,3.8,3.13,0.92,1.95,4.66,0.43,-0.3,2.27,4.14,3.29,-1.34,-2.26,6.8,-2.1,-2.65,11.64,2.06,5.69,1.68,3.73,0.72,2.91,-1.58,3.27,-5.01,16.75,9.79,2.82,3.66,1.99,3.61,15.98,1.29,-0.78,0.67,-2.99,8.2,32.81,3.2,13.73,25.71,24.28,-4.96,8.22,17.69,6.24,15,9.36,14.21,-8.04,23.48,1.43,9.94,14.92,-8.25,16.66,5.57,15.12,0.38,4.49,2.87,1.96,10.21,20.1,-11.12,8.46,16.04,2.97,-9.1,10.75,1.28,0.69,2.8,-0.02,9.64,11.33,-4.42,-17.83,3.88,-1.64,7.8]
// The consumer price index (CPI-U) for December, 1927 to 2025, from the Bureau of Labor Statistics.
const prices=[17.3,17.1,17.2,16.1,14.6,13.1,13.2,13.4,13.8,14,14.4,14,14,14.1,15.5,16.9,17.4,17.8,18.2,21.5,23.4,24.1,23.6,25,26.5,26.7,26.9,26.7,26.8,27.6,28.4,28.9,29.4,29.8,30,30.4,30.9,31.2,31.8,32.9,33.9,35.5,37.7,39.8,41.1,42.5,46.2,51.9,55.5,58.2,62.1,67.7,76.7,86.3,94,97.6,101.3,105.3,109.3,110.5,115.4,120.5,126.1,133.8,137.9,141.9,145.8,149.7,153.5,158.6,161.3,163.9,168.3,174,176.7,180.9,184.3,190.3,196.8,201.8,210.036,210.228,215.949,219.179,225.672,229.601,233.049,234.812,236.525,241.432,246.524,251.233,256.974,260.474,278.802,296.797,306.746,315.605,324.054]
// Growth of one dollar in each year for a mix that is set back to its shares every January, after inflation.
const yearly=w=>shares.map((s,i)=>(1+w*s/100+(1-w)*bonds[i]/100)*prices[i]/prices[i+1])
function periods(w,n){
 const g=yearly(w),out=[]
 for(let i=0;i+n<=g.length;i++)out.push([first+i,g.slice(i,i+n).reduce((a,b)=>a*b,1)])
 return out
}
function record(w,n){
 const list=periods(w,n),sorted=[...list].sort((a,b)=>a[1]-b[1]),k=sorted.length,mid=(sorted[(k-1)>>1][1]+sorted[k>>1][1])/2
 return {list,count:k,lost:list.filter(p=>p[1]<1).length,worst:sorted[0],best:sorted.at(-1),middle:mid}
}
// Saving every month in today's money. The payment rises with prices, so the return is the part above inflation.
function build(monthly,years,real,fee){
 const factor=((1+real/100)*(1-fee/100))**(1/12),line=[[0,0]]
 let sum=0
 for(let m=1;m<=years*12;m++){sum=sum*factor+monthly;if(m%12===0)line.push([m/12,sum])}
 return {line,sum,paid:monthly*12*years}
}
// The order for the next dollar. The two debt rates are judgment, explained in the text.
function nextDollar(cushion,match,debt){
 if(cushion<1)return ['Build one month of expenses in savings.','A first small cushion keeps the next surprise off a credit card.']
 if(match)return ['Contribute enough to get the whole employer match.','A match adds money on the day you contribute. No fund can promise that.']
 if(debt>=8)return ['Pay down the debt at '+debt+'%.','Each dollar repaid saves '+debt+'% a year with certainty. Shares have grown by less than that in many decades, and never with certainty.']
 if(cushion<3)return ['Build the cushion up to three months.','You are less likely to sell investments at a bad moment if the rent is already covered.']
 if(debt>=5)return ['Split it, or choose. Repaying saves a sure '+debt+'%, and investing may earn more or less.','At this rate the two are close. Repaying is the calmer choice.']
 return ['Invest it for the long term.',(debt>0?'The debt at '+debt+'% is cheap enough to repay on schedule. ':'')+'Continue with the steps below.']
}
// What $1,000 of pay leaves after tax, if it grows fourfold.
const pair=(now,later)=>[1000*4*(1-later/100),1000*(1-now/100)*4]
// Bring a mix back to its target. New money goes in first, then a sale covers what is left.
function rebalance(stock,bond,target,fresh){
 const total=stock+bond+fresh,want=total*target/100,gap=want-stock
 const buyStock=Math.min(fresh,Math.max(0,gap)),buyBond=fresh-buyStock,move=want-stock-buyStock
 return {total,want,buyStock,buyBond,move,before:stock+bond>0?100*stock/(stock+bond):0,after:total>0?100*(stock+buyStock)/total:0}
}
const usd=n=>(Math.round(n)<0?'−':'')+'$'+String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+$)/g,',')
const ceiling=x=>{const p=10**Math.floor(Math.log10(x));return [1,2,4,5,8,10].map(k=>k*p).find(k=>k>=x)}
// END CORE
const value=(id,most)=>{const n=Number($('#'+id).value);return Number.isFinite(n)&&n>=0?Math.min(n,most):0}

function drawNext(){
 const r=nextDollar(value('ivCushion',1200),$('#ivMatch').checked,value('ivDebt',1000))
 $('#ivNextRead').innerHTML='<b>'+r[0]+'</b> '+r[1]
}
for(const id of ['ivCushion','ivMatch','ivDebt'])$('#'+id).oninput=drawNext
drawNext()

sliders('#ivGoal',[['Saved each month, match included ($)',25,3000,5,545],['Years',1,45,1,36],['Yearly return above inflation (%)',0,8,.5,5],['Yearly fund fee (%)',0,2,.05,.1]],(monthly,years,real,fee)=>{
 const r=build(monthly,years,real,fee),free=build(monthly,years,real,0),top=ceiling(Math.max(r.sum,r.paid))
 plotChart('#ivGoalPlot',[['Balance',r.line,'red'],['Paid in',[[0,0],[years,r.paid]],'neg']],[0,years,0,top],'Years from now','Today’s dollars')
 $('#ivGoalRead').innerHTML='<b>About '+usd(r.sum)+' in today’s money after '+years+(years===1?' year':' years')+'.</b> You paid in '+usd(r.paid)+(r.sum>=r.paid?' and growth added '+usd(r.sum-r.paid):'. Fees took more than growth added')+'. The fund fee cost '+usd(free.sum-r.sum)+' over that time.'
 fill('monthly',usd(monthly))
})

sliders('#ivPast',[['Share in stocks (%)',0,100,10,80],['Years held',1,30,1,20]],(w,n)=>{
 const r=record(w/100,n),top=ceiling(r.best[1]*10000),last=r.list.at(-1)[0]
 plotChart('#ivPastPlot',[['Result',r.list.map(([y,g])=>[y,g*10000]),'red'],['No gain',[[first,10000],[last,10000]],'neg']],[first,last,0,top],'Year of the start','Value of $10,000 after inflation')
 // The chart helper writes a comma in every large number. Years need none.
 const past=$('#ivPastPlot');past.innerHTML=past.innerHTML.replace(/>(1),(9\d\d)<|>(2),(0[0-2]\d)</g,(m,a,b,c,d)=>'>'+(a||c)+(b||d)+'<')
 $('#ivPastRead').innerHTML='<b>'+(r.lost?r.lost+' of '+r.count+' periods lost buying power.':'None of the '+r.count+' periods lost buying power.')+'</b> The worst began in '+r.worst[0]+' and turned $10,000 into '+usd(r.worst[1]*10000)+'. The middle result was '+usd(r.middle*10000)+'. The best began in '+r.best[0]+' and reached '+usd(r.best[1]*10000)+'.'
})

sliders('#ivTax',[['Your tax rate now (%)',0,40,1,12],['Your tax rate when you withdraw (%)',0,40,1,22]],(now,later)=>{
 const [old,roth]=pair(now,later)
 $('#ivTaxRead').innerHTML='<b>Traditional leaves '+usd(old)+'. Roth leaves '+usd(roth)+'.</b> '+(old===roth?'The rates are equal, so the order of taxing and growing makes no difference.':old>roth?'The rate falls, so paying later is better.':'The rate rises, so paying now is better.')
})

function drawMix(){
 const target=Math.min(100,value('ivTarget',100)),r=rebalance(value('ivStock',1e9),value('ivBond',1e9),target,value('ivFresh',1e9))
 const cash=n=>Math.round(n)!==0
 let say
 if(r.total<=0)say='Enter an amount above zero.'
 else{
  say='<b>'+(value('ivFresh',1e9)>0?'Put '+[cash(r.buyStock)&&usd(r.buyStock)+' of the new money into stocks',cash(r.buyBond)&&usd(r.buyBond)+(cash(r.buyStock)?' into bonds':' of the new money into bonds')].filter(Boolean).join(' and ')+'.':'There is no new money to add.')+'</b> Stocks go from '+round(r.before,1)+'% to '+round(r.after,1)+'%. '
  say+=cash(r.move)?'To reach '+target+'% exactly, also move '+usd(Math.abs(r.move))+(r.move<0?' from stocks to bonds.':' from bonds to stocks.'):'That reaches your target of '+target+'%.'
 }
 $('#ivMixRead').innerHTML=say
}
for(const id of ['ivStock','ivBond','ivTarget','ivFresh'])$('#'+id).oninput=drawMix
drawMix()

const names={ivWho:['name','Noor'],ivGoalName:['goal','retirement at 65'],ivYear:['year','2063'],ivShare:['share','80']}
for(const id in names)$('#'+id).oninput=e=>{
 fill(names[id][0],e.target.value.trim()||names[id][1])
 if(id==='ivShare'){const n=Math.min(100,Math.max(0,Math.round(Number(e.target.value)||0)));fill('share',String(n));fill('rest',String(100-n))}
}
const places=['plan','none']
bank('#ivWork',['I have a plan at work','I do not have one'],i=>when('work',places[i]),0)
})();
