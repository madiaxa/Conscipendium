'use strict';
;(function(){
// BEGIN CORE
const units={g:['weight',1],kg:['weight',1000],oz:['weight',28.3495],lb:['weight',453.592],mL:['volume',1],L:['volume',1000],'fl oz':['volume',29.5735],pieces:['count',1]}
const shown={weight:['100 g',100],volume:['100 mL',100],count:['one piece',1]}
const unitPrice=(price,amount,unit)=>price/(amount*units[unit][1])*shown[units[unit][0]][1]
// What n packages of 300 g cost under each offer when one package costs 6 dollars.
const offers=[['No offer',n=>6*n],['50% more in the package',n=>6*Math.ceil(300*n/450)],['A third off the price',n=>4*n],['Second one at half price',n=>6*n-3*Math.floor(n/2)],['Three for the price of two',n=>n<3?6*n:12],['20% off the price',n=>4.8*n]]
const wasted=(price,share)=>price/500*100/(1-share/100)
// END CORE
const money=v=>'$'+(v<.1?round(v,3):round(v,2))
const start=[['3.20',340,'g'],['5.40',510,'g'],['','','g']],names=['First package','Second package','Third package']
$('#unitForm').innerHTML=names.map((name,i)=>'<fieldset style="border:0;padding:0;margin:0"><legend style="font-weight:600">'+name+'</legend><div class="inputs"><label>Price ($) <input type="number" min="0" step="0.01" id="unitCost'+i+'" value="'+start[i][0]+'"></label><label>Quantity <input type="number" min="0" step="any" id="unitSize'+i+'" value="'+start[i][1]+'"></label><label>Unit <select id="unitKind'+i+'">'+Object.keys(units).map(u=>'<option>'+u+'</option>').join('')+'</select></label></div></fieldset>').join('')
function compare(){
 const box=$('#unitRead'),rows=[]
 for(let i=0;i<3;i++){
  const a=String($('#unitCost'+i).value).trim(),b=String($('#unitSize'+i).value).trim(),kind=$('#unitKind'+i).value||'g'
  if(a===''&&(i===2||b===''))continue
  if(!(+a>=0)||a===''||!(+b>0)){box.textContent=names[i]+': enter a price and a quantity above zero.';return}
  rows.push([names[i],unitPrice(+a,+b,kind),units[kind][0]])
 }
 if(rows.length<2){box.textContent='Enter the price and the quantity of at least two packages.';return}
 if(new Set(rows.map(r=>r[2])).size>1){box.textContent='These packages cannot be compared yet. One is measured by weight and another by volume or by the piece.';return}
 const per=shown[rows[0][2]][0],sorted=rows.slice().sort((a,b)=>a[1]-b[1]),[low,next]=sorted,same=next[1]-low[1]<.0005
 box.innerHTML=rows.map(r=>r[0]+': '+money(r[1])+' for '+per+'.').join('<br>')+'<br><b>'+(same?'The '+low[0].toLowerCase()+' and the '+next[0].toLowerCase()+' cost the same for '+per+'.':low[0]+' is the cheapest for each unit.'+(low[1]>0?' The '+next[0].toLowerCase()+' costs '+round((next[1]/low[1]-1)*100,0)+'% more.':''))+'</b>'
}
for(let i=0;i<3;i++)for(const k of ['Cost','Size','Kind'])$('#unit'+k+i).oninput=$('#unit'+k+i).onchange=compare
compare()

sliders('#unitOffers',[['Packages of 300 g that you will use up',1,3,1,3]],n=>{
 let g=''
 const rows=offers.map(([name,cost])=>[name,cost(n)/n/3]),low=Math.min(...rows.map(r=>r[1]))
 rows.forEach(([name,v],i)=>{const y=14+i*61,best=v-low<.001;g+=svgTag(8,y+16,name,'ink')+'<rect x="8" y="'+(y+24)+'" width="'+(v*225).toFixed(1)+'" height="20" rx="3" fill="var(--'+(best?'red':'neg')+')"/>'+svgTag(18+v*225,y+41,'$'+round(v,2)+(best?', lowest':''),'ink')})
 $('#unitBars').innerHTML=g
 const best=rows.filter(r=>r[1]-low<.001).map(r=>r[0].toLowerCase())
 $('#unitOfferRead').innerHTML='<b>For '+n*300+' g that you use, the lowest price is $'+round(low,2)+' for 100 g.</b> You get it with '+best.join(' and with ').replace(/^(.*)$/,'“$1”').replaceAll(' and with ','” and with “')+'.'
})

sliders('#unitWaste',[['Share of the big bag that spoils (%)',0,80,1,10],['Price of the big bag ($)',3,8,.5,5]],(share,price)=>{
 const v=wasted(price,share),limit=100*(1-price/7.5)
 plotChart('#unitWastePlot',[['small',[[0,1.5],[80,1.5]],'neg'],['big',Array.from({length:161},(_,i)=>[i/2,wasted(price,i/2)]),'red']],[0,80,0,4],'Share that spoils (%)','Price for 100 g eaten ($)',[[share,v,'','ink']])
 $('#unitWasteRead').innerHTML='<b>You eat '+Math.round(500-5*share)+' g and pay $'+round(v,2)+' for each 100 g of it.</b> The small bag costs $1.50 for 100 g, so '+(Math.abs(v-1.5)<.005?'the two are equal.':v<1.5?'the big bag is the better buy.':'the small bag is the better buy.')+' '+(limit<=0?'At this price the big bag is never cheaper.':'The two are equal when '+round(limit,0)+'% spoils.')
})

askSeries('unitCase',[
 ['Rice costs $2.40 for 800 g or $3.30 for 1.2 kg. Which is cheaper for each kilogram?',1,'2.40 ÷ 0.8 is $3.00 for a kilogram, and 3.30 ÷ 1.2 is $2.75.',['The 800 g package','The 1.2 kg package','They are equal']],
 ['One detergent costs $6 and lasts for 20 washes. A concentrated one costs $9 and lasts for 45. Both bottles hold 1 liter.',2,'A liter is not the useful unit here. One wash costs $0.30 with the first and $0.20 with the second.',['The $6 bottle, because a liter costs less','They are equal, because both hold a liter','The $9 bottle, because a wash costs less']],
 ['Cereal still costs $4.00, but the box now holds 400 g instead of 500 g. How much has the unit price risen?',1,'The price for 100 g went from $0.80 to $1.00. The increase of $0.20 is 25% of $0.80. The box shrank by 20%, which is the number that tempts you.',['20%','25%','Not at all']],
 ['Yogurt: buy one, get one free, at $5 for 500 g. You will eat only one before the other spoils.',0,'You pay $5 and eat 500 g, exactly as without the offer. The second one costs you nothing and gains you nothing.',['The offer makes no difference to you','You pay half the unit price','You pay double']],
 ['The label under the oil says $0.45 per ounce, and the label beside it says $6.40 per pound.',0,'A pound has 16 ounces. 6.40 ÷ 16 is $0.40, so the second one is cheaper although its number is larger.',['The second is cheaper','The first is cheaper','They cannot be compared']]
],[],'Choose an answer.')
})();
