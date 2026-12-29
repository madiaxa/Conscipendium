'use strict';
;(function(){
// BEGIN CORE
const minutes=t=>75*2.37**((28-t)/10)
// Heat that the flour takes up equals heat that the water gives. 500 g of flour and 325 g of water.
const waterFor=(dough,flour)=>dough+500*1.8*(dough-flour)/(325*4.18)
// END CORE
const span=m=>{const t=Math.round(m/5)*5,h=Math.floor(t/60),r=t%60;return (h?h+(h===1?' hour':' hours'):'')+(h&&r?' ':'')+(r?r+' minutes':'')}
sliders('#breadScale',[['Water (% of the flour)',55,85,1,65],['Flour for one loaf (g)',300,800,50,500],['Loaves',1,6,1,1]],(share,flour,n)=>{
 const f=flour*n,w=f*share/100,all=f+w+f*.03
 $('#breadScaleRead').innerHTML='<b>'+commas(f)+' g flour, '+commas(w)+' g water, '+round(f*.02,0)+' g salt and '+round(f*.01,1)+' g yeast.</b> The dough weighs '+commas(all)+' g, and each loaf about '+commas(all/n*.88)+' g after baking. '+(share<60?'This dough is stiff and easy to shape, with a close crumb.':share<=70?'This dough is soft and can be kneaded by hand.':share<=77?'This dough is sticky. Fold it in the bowl with wet hands and do not knead it on the table.':'This dough runs. It needs a tin or a basket, and some practice.')
})
sliders('#breadWarmVars',[['Temperature of the dough (°C)',16,35,1,27],['Temperature of the flour (°C)',5,30,1,20]],(t,f)=>{
 const m=minutes(t),w=waterFor(t,f)
 plotChart('#breadWarm',[['',Array.from({length:39},(_,i)=>[16+i/2,minutes(16+i/2)]),'red']],[16,36,0,240],'Temperature of the dough (°C)','First rise (minutes)',[[t,m,'','ink']])
 $('#breadWarmRead').innerHTML='<b>The first rise takes about '+span(m)+'.</b> '+(w<1?'The flour is so warm that even ice water would not cool the dough that far. Cool the flour first.':'With flour at '+f+' °C, use water at about '+round(w,0)+' °C, or '+round(w*1.8+32,0)+' °F.')+(w>=45?' That is close to the temperature that kills yeast. Warm the flour first, or accept a cooler dough.':'')+(t>30?' The dough gets very soft at this temperature, so do not leave it alone for long.':'')
})
askSeries('breadCase',[
 ['After 40 minutes in a cool kitchen, a finger leaves a dent that springs back at once.',0,'A dent that disappears at once means that the net is still tight and there is little gas. The clock does not matter.',['Wait another 15 minutes and test again','Bake it now, since the time is up','Knead it once more']],
 ['The dough hangs over the edge of the tin and wobbles. A dent stays exactly as it is.',1,'It has gone too far. In the oven it would sink. Press the gas out, shape it again and watch it, because the next rise is faster.',['Leave it for ten minutes more','Press it down, shape it again and let it rise once more','Cut it deeply and bake it']],
 ['A gentle dent comes back slowly and not completely.',2,'There is enough gas, and the net has a little strength left for the oven. This is the moment.',['Add more yeast','Wait an hour','Cut the top and bake it']],
 ['After 30 minutes in the oven the crust is dark brown, but the center has only 75 °C.',1,'Color shows how hot the crust is and says nothing about the middle. Shield the top and give the center time.',['Take it out, since it is brown','Cover the top loosely with foil and go on baking','Turn the oven up']]
],[],'Choose an answer.')
})();
