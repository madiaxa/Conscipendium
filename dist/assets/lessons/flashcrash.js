'use strict';
;(function(){
 const total=75000,others=20000,vars=[9,6]
 let rule=0
 function run(share,passes){
  let volume=others,left=total;const sold=[]
  while(left>0&&sold.length<400){
   const n=Math.min(left,rule?250:share/100*volume)
   sold.push(n);left-=n;volume=others+n*(1+passes)
  }
  return sold
 }
 function sale(){
  const [share,passes]=vars,sold=run(share,passes),n=sold.length,factor=share/100*(1+passes)
  const top=Math.max(1000,Math.ceil(Math.max(...sold)/1000)*1000),end=Math.max(10,n)
  plotChart('#flashChart',[['Contracts sold',sold.map((v,i)=>[i+1,v]),'red']],[0,end,0,top],'Minutes','Contracts sold in a minute')
  $('#flashRead').textContent='The sale takes '+n+' minutes'+(n>90?', which is '+round(n/60,1)+' hours':'')+'. The fastest minute sells '+commas(Math.round(Math.max(...sold)))+' contracts. '+(rule?'The rate never changes, whatever the market does.':'Growth factor: '+round(share/100,2)+' × (1 + '+passes+') = '+round(factor,2)+'. '+(factor<.95?'The echoes shrink, and the rate settles.':factor<1.05?'Each echo is about as large as the one before, so the rate keeps climbing.':'The echoes grow. Only the end of the order stops them.'))
 }
 sliders('#flashVars',[['Share of last minute’s volume (%)',2,20,1,9],['Times each contract is passed on',0,15,1,6]],(a,b)=>{vars[0]=a;vars[1]=b;sale()})
 bank('#flashRule',['Follow the volume','Sell 250 every minute'],i=>{rule=i;$$('#flashVars input').forEach(e=>e.disabled=!!i);sale()})

 const levels=[[39.99,500],[39.95,800],[39.80,1200],[39.50,1500],[38,2000],[.01,1e9]]
 let kind=0,size=3000,depth=100
 function book(){
  const floor=[0,39.5,36][kind]
  let left=size,money=0,last=0,rows=''
  for(const [price,usual] of levels){
   const there=price<1?usual:Math.round(usual*depth/100),n=price>=floor?Math.min(left,there):0
   left-=n;money+=n*price;if(n)last=price
   rows+='<tr><td>$'+price.toFixed(2)+'</td><td>'+(price<1?'Placeholder, no limit':commas(there))+'</td><td>'+commas(n)+'</td></tr>'
  }
  const done=size-left
  $('#flashLevels').innerHTML='<table><thead><tr><th>Buyers offer</th><th>Shares wanted</th><th>Sold here</th></tr></thead><tbody>'+rows+'</tbody></table>'
  $('#flashFill').textContent=commas(done)+' of '+commas(size)+' shares are sold, at $'+(money/done).toFixed(2)+' on average. The last one brings $'+last.toFixed(2)+'. '+(left?commas(left)+' shares remain unsold. ':'')+(last<1?'The order reached the placeholder.':'')
 }
 sliders('#flashBook',[['Shares to sell',500,6000,500,3000],['Offers still in the book (% of usual)',5,100,5,100]],(a,b)=>{size=a;depth=b;book()})
 bank('#flashOrder',['Market order','Limit of $39.50','Market order, band of 10%'],i=>{kind=i;book()})
})();
