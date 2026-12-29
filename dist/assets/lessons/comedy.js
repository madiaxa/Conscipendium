'use strict';
;(function(){
// One joke in three word orders. The bar in the picture marks the word that turns the meaning.
const orders=[
 ['Turn at the end','Our town has a museum of lost property. Nobody can find it.','find'],
 ['Turn in the middle','Our town has a museum of lost property that nobody can find when they drive over there on a Sunday.','find'],
 ['Turn at the start','Nobody can find the museum in our town, which is a museum of lost property.','property']]
bank('#cmTurnPick',orders.map(o=>o[0]),i=>{
 const [,line,key]=orders[i],words=line.split(' '),at=words.findIndex(w=>w.startsWith(key)),after=words.length-1-at
 $('#cmTurnLine').textContent='“'+line+'”'
 let g=''
 words.forEach((w,k)=>{const x=20+k*29;g+='<rect x="'+x+'" y="'+(k===at?20:60)+'" width="22" height="'+(k===at?90:50)+'" fill="var(--'+(k===at?'red':'soft')+')" stroke="var(--'+(k===at?'red':'muted')+')" stroke-width="2"/>'})
 $('#cmTurnPlot').innerHTML=g+svgTag(20,142,'one bar for each word, the tall bar is the turn','muted')
 $('#cmTurnRead').innerHTML='<b>'+(after?after+(after===1?' word follows':' words follow')+' the turn.':'Nothing follows the turn.')+'</b> '+['The listener has the whole picture when the last words fall, and is free to laugh.','The sentence goes on after the surprise. A listener who laughs now misses the rest.','The odd fact comes first, before anyone knows why it is odd. The last word explains it.'][i]
})

// A pattern grows with each example and patience shrinks. Both rules are simple assumptions.
sliders('#cmThree',[['Examples before the break',1,8,1,2],['Patience left after each example (%)',50,95,5,70]],(n,p)=>{
 const hold=k=>(k-1)/k,wait=k=>(p/100)**k,pay=k=>100*hold(k)*wait(k),all=[1,2,3,4,5,6,7,8],best=all.reduce((a,b)=>pay(b)>pay(a)+1e-9?b:a)
 let g=svgTag(20,24,'Strength of the break (0 to 60)','muted')
 all.forEach(k=>{const h=pay(k)*3.2,x=40+(k-1)*70;g+='<rect x="'+x+'" y="'+(230-h).toFixed(1)+'" width="46" height="'+Math.max(h,1).toFixed(1)+'" fill="var(--'+(k===n?'red':'soft')+')" stroke="var(--'+(k===n?'red':'neg')+')" stroke-width="2"/>'+svgTag(x+23,256,k,'ink','middle')})
 $('#cmThreePlot').innerHTML=g+svgSeg(25,230,595,230,'ink',2)+svgTag(310,284,'examples before the break','muted','middle')
 $('#cmThreeRead').innerHTML='<b>'+(n===1?'One example makes no pattern, so nothing breaks.':'The pattern is '+round(100*hold(n),0)+'% settled and '+round(100*wait(n),0)+'% of the patience is left.')+'</b> The break is strongest after '+best+' examples, as item number '+(best+1)+'.'
})

// Benign violation: what is felt is the size of the violation, reduced by distance.
const felt=(v,d)=>v*(1-.09*d)
const zone=f=>f<2?0:f<=5?1:2
sliders('#cmMap',[['Size of the violation (0 to 10)',0,10,.5,3],['Distance (0 to 10)',0,10,.5,2]],(v,d)=>{
 const X=q=>80+50*q,Y=q=>275-25*q
 let g=''
 for(let a=0;a<10;a++)for(let b=0;b<10;b++){const z=zone(felt(a+.5,b+.5)),x=X(a),y=Y(b+1);g+='<rect x="'+x+'" y="'+y+'" width="50" height="25" fill="var(--'+['paper','tint','soft'][z]+')" stroke="var(--line)"/>'+(z===1?'<circle cx="'+(x+25)+'" cy="'+(y+12.5)+'" r="4" fill="var(--red)"/>':z===2?svgSeg(x+18,y+6,x+32,y+19,'neg',2)+svgSeg(x+32,y+6,x+18,y+19,'neg',2):'')}
 $('#cmMapPlot').innerHTML=g+'<circle cx="'+X(v)+'" cy="'+Y(d)+'" r="10" fill="var(--paper)" stroke="var(--ink)" stroke-width="4"/>'+svgTag(330,302,'size of the violation','muted','middle')+svgTag(66,40,'far','muted','end')+svgTag(66,275,'near','muted','end')
 const f=felt(v,d),need=[...Array(21)].map((_,i)=>i/2).filter(q=>zone(felt(v,q))===1)
 $('#cmMapRead').innerHTML='<b>'+['Too harmless to notice.','Wrong and all right at once: this could be funny.','Too close to be fun.'][zone(f)]+'</b> The violation is felt as '+round(f,1)+'. '+(need.length?'At this size, a distance from '+round(need[0],1)+' to '+round(need.at(-1),1)+' would work.':'No distance makes something this small into a joke.')
})

// The same rule over time. What hurts fades, and jokes work only while it is felt between two limits.
sliders('#cmSoon',[['Size of the event (0 to 10)',1,10,.5,8],['Days until it is felt half as strongly',5,60,5,25]],(size,half)=>{
 const at=t=>size*.5**(t/half),fun=f=>Math.max(0,1-Math.abs(f-3.5)/2.5),pts=[],feel=[]
 for(let t=0;t<=150;t+=2){pts.push([t,100*fun(at(t))]);feel.push([t,10*at(t)])}
 plotChart('#cmSoonPlot',[['chance that a joke works',pts,'red'],['how strongly it is felt',feel,'neg']],[0,150,0,100],'Days since the event','Strength (% of the maximum)')
 const day=f=>Math.max(0,Math.round(half*Math.log2(size/f)))
 $('#cmSoonRead').innerHTML='<b>'+(size<=1?'Too small for a joke from the first day.':size<6?'Jokes can work from the first day'+(size<=3.5?', and they are best at once.':'.'):'Too soon until about day '+day(6)+'.')+'</b> '+(size>3.5?'Jokes work best around day '+day(3.5)+'. ':'')+(size>1?'After day '+day(1)+' hardly anyone cares.':'')
})

// Everything the listener must know, multiplied.
sliders('#cmKnow',[['Things the joke takes for granted',1,6,1,3],['Share of the audience that knows each one (%)',40,100,5,80]],(n,p)=>{
 const q=(p/100)**n
 let g=''
 for(let i=0;i<100;i++){const on=i<Math.round(100*q);g+='<circle cx="'+(40+(i%20)*28.4).toFixed(1)+'" cy="'+(30+Math.floor(i/20)*40)+'" r="10" fill="var(--'+(on?'red':'paper')+')" stroke="var(--'+(on?'red':'muted')+')" stroke-width="2"/>'}
 $('#cmKnowPlot').innerHTML=g
 $('#cmKnowRead').innerHTML='<b>About '+round(100*q,0)+' of 100 listeners can follow the joke.</b> '+(q>.75?'The room can laugh together.':q>.4?'Enough will laugh, and the rest will wonder why.':'Most people will hear a sentence and wait for the joke.')
})

// A callback must be remembered and must no longer be expected.
sliders('#cmBack',[['Minutes until the callback',.5,40,.5,2],['Times it was mentioned before',1,4,1,1]],(t,n)=>{
 const know=q=>.5**(q/(12*n)),fresh=q=>1-.5**(q/(3*n)),pay=q=>100*know(q)*fresh(q),pts=[]
 let best=0
 for(let q=0;q<=40;q+=.5){pts.push([q,pay(q)]);if(pay(q)>pay(best))best=q}
 plotChart('#cmBackPlot',[['strength of the callback',pts,'red']],[0,40,0,60],'Minutes since the last mention','Strength (%)',[[t,pay(t),'','ink']])
 $('#cmBackRead').innerHTML='<b>'+round(100*know(t),0)+'% still remember it, and '+round(100*fresh(t),0)+'% no longer expect it.</b> The best moment in this model is after about '+round(best,1).replace('.0','')+' minutes.'
})

// Testing a line. The same joke is told again and again to rooms of ten.
let tour=1
function drawTour(){
 let s=tour*48271,shows=[]
 const r=()=>((s=s*48271%2147483647)/2147483647);for(let i=0;i<5;i++)r()
 for(let k=0;k<12;k++){let c=0;for(let i=0;i<10;i++)c+=r()<.5;shows.push(c)}
 let g=svgTag(20,24,'Laughs from ten people, twelve nights','muted')
 shows.forEach((c,k)=>{const x=30+k*48;g+='<rect x="'+x+'" y="'+(200-15*c)+'" width="32" height="'+Math.max(15*c,1)+'" fill="var(--soft)" stroke="var(--neg)" stroke-width="2"/>'+svgTag(x+16,226,c,'ink','middle')})
 $('#cmTourPlot').innerHTML=g+svgSeg(20,200,605,200,'ink',2)
 const sum=shows.reduce((a,b)=>a+b)
 $('#cmTourRead').innerHTML='<b>Worst night '+Math.min(...shows)+' of 10, best night '+Math.max(...shows)+' of 10.</b> All twelve together: '+sum+' of 120, or '+round(sum/1.2,0)+'%. The joke was the same every night.'
}
$('#cmTourNew').onclick=()=>{tour++;drawTour()}
drawTour()
})();
