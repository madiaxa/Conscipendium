'use strict';
;(function(){
// Nitrogen in one invented hectare, in kg. A slow store releases 2% a year, and the residues of last year release 40%.
const fieldYears=(plan,fert,years=60)=>{
 let store=2500,fresh=0
 const rows=[]
 for(let y=0;y<years;y++){
  const crop=plan[y%plan.length]
  const mineral=20+.02*store+.4*fresh+(crop==='wheat'?fert:0)
  store=store*.98+.6*fresh;fresh=0
  const taken=.6*mineral
  if(crop==='wheat'){
   const grain=Math.min(8,taken/24)
   fresh=8*grain
   rows.push([y+1,grain,crop])
  }else if(crop==='clover'){fresh=120+taken;rows.push([y+1,0,crop])}
  else{fresh=60;rows.push([y+1,0,crop])}
 }
 return rows
}
const plans=[['Wheat every year',['wheat']],['Beans, then wheat',['beans','wheat']],['Clover plowed in, then wheat',['clover','wheat']]]
let plan=0,feed=0
function drawField(){
 const [name,crops]=plans[plan],rows=fieldYears(crops,feed).filter(r=>r[2]==='wheat'),base=fieldYears(['wheat'],0)
 const last=rows.at(-1)[1],per=last/crops.length
 plotChart('#fmFieldPlot',[['this plan',rows.map(r=>[r[0],r[1]]),'red'],['wheat, unfed',base.map(r=>[r[0],r[1]]),'neg']],[0,60,0,8],'Years','Wheat (t/ha)')
 $('#fmFieldRead').innerHTML='<b>'+name+', with '+feed+' kg/ha of nitrogen as fertilizer.</b> The first wheat gives '+round(rows[0][1],1)+' t/ha and the last one '+round(last,1)+' t/ha. '+(crops.length>1?'Wheat grows every second year, so the field averages '+round(per,1)+' t of wheat per hectare and year.'+(plan===1?' The beans are a second harvest.':' The clover is not harvested.'):'Wheat grows every year, so that is also the yearly average.')
}
sliders('#fmFieldFeed',[['Nitrogen fertilizer for each wheat crop (kg/ha)',0,300,10,0]],v=>{feed=v;drawField()})
bank('#fmFieldPlan',plans.map(p=>p[0]),i=>{plan=i;drawField()})

// A disease of cereal roots: it multiplies on a host and starves without one.
const crops=[['Wheat',1,'cereal'],['Barley',1,'cereal'],['Beans',0,'legume'],['Clover',0,'legume'],['Turnips',0,'root crop'],['Oilseed rape',0,'cabbage family']]
const start=[0,0,0,0]
$('#fmPlan').innerHTML=start.map((v,i)=>'<label class="pick">Year '+(i+1)+' <select id="fmYear'+i+'">'+crops.map(([n],k)=>'<option value="'+k+'"'+(k===v?' selected':'')+'>'+n+'</option>').join('')+'</select></label>').join('')
function pathogen(order,rounds=6){
 let level=5
 const out=[]
 for(let r=0;r<rounds;r++)for(const k of order){out.push([k,level]);level=crops[k][1]?Math.min(100,level*3):Math.max(1,level*.15)}
 return out.slice(-order.length)
}
function drawPlan(){
 const order=start.map((v,i)=>{const s=$('#fmYear'+i).value;return s===''||s===undefined?v:+s}),levels=pathogen(order)
 let g=svgTag(20,24,'Disease in the soil at sowing time','muted')
 levels.forEach(([k,v],i)=>{const x=30+i*145,h=Math.max(2,1.7*v),host=crops[k][1];g+='<rect x="'+x+'" y="'+(220-h).toFixed(1)+'" width="105" height="'+h.toFixed(1)+'" fill="var(--'+(host?'red':'soft')+')" stroke="var(--'+(host?'red':'neg')+')" stroke-width="2"/>'+svgTag(x+52,246,crops[k][0],'ink','middle')+svgTag(x+52,270,round(v,0)+' of 100','muted','middle')})
 $('#fmPlanPlot').innerHTML=g+svgSeg(20,220,600,220,'ink',2)
 const hosts=levels.filter(([k])=>crops[k][1]),worst=hosts.length?Math.max(...hosts.map(h=>h[1])):0,legumes=order.filter(k=>crops[k][2]==='legume').length
 const pairs=order.filter((k,i)=>crops[k][2]===crops[order[(i+1)%4]][2]).length
 $('#fmPlanRead').innerHTML=(hosts.length?'<b>The worst cereal year starts at a disease level of '+round(worst,0)+' of 100.</b> ':'<b>No cereal is grown, so this disease has no host.</b> ')+(legumes?legumes+' of 4 years '+(legumes===1?'adds':'add')+' nitrogen from the air. ':'No crop adds nitrogen from the air. ')+(pairs?'The same family follows itself '+pairs+(pairs===1?' time':' times')+' in each round of four years.':'No family follows itself.')
}
start.forEach((_,i)=>$('#fmYear'+i).onchange=drawPlan)
drawPlan()

// The law of the minimum.
sliders('#fmLimit',[['Nitrogen (kg/ha)',0,300,10,60],['Phosphorus (kg/ha)',0,60,1,30],['Water for the crop (mm)',100,700,10,500]],(n,p,w)=>{
 const parts=[['nitrogen',n/24],['phosphorus',p/4],['water',(w-100)/50]],low=Math.min(...parts.map(q=>q[1])),names=parts.filter(q=>q[1]-low<.05).map(q=>q[0])
 let g=svgTag(20,24,'Wheat that each supply could feed (t/ha)','muted')
 parts.forEach(([name,v],i)=>{const y=45+i*62,limit=v-low<.05;g+='<rect x="130" y="'+y+'" width="'+(v*34).toFixed(1)+'" height="36" fill="var(--'+(limit?'red':'soft')+')" stroke="var(--'+(limit?'red':'neg')+')" stroke-width="2"/>'+svgTag(120,y+24,name,limit?'red':'ink','end')+svgTag(Math.min(585,140+v*34),y+24,round(v,1),limit&&v*34>440?'paper':'ink',v*34>440?'end':'start')})
 g+=svgSeg(130+low*34,38,130+low*34,212,'ink',2,'6 5')
 $('#fmLimitPlot').innerHTML=g
 $('#fmLimitRead').innerHTML='<b>The harvest is '+round(low,1)+' t/ha, limited by '+names.join(' and ')+'.</b> '+(names.length===3?'All three run out together.':'More of anything else would change nothing until this limit moves.')
})

// Rootworms: the share of females that also lay eggs in soybean fields.
function worms(corn,startShare,years=60){
 const c=corn/100,normal=.99*c+.01,variant=.5*c+.5
 let p=startShare
 const out=[[0,100*p]]
 for(let y=1;y<=years;y++){p=p*variant/(p*variant+(1-p)*normal);out.push([y,100*p])}
 return out
}
sliders('#fmWorm',[['Corn fields planted to corn again next year (%)',0,100,5,20]],c=>{
 const pts=worms(c,.0001),half=pts.find(q=>q[1]>=50)
 plotChart('#fmWormPlot',[['lay eggs in both crops',pts,'red']],[0,60,0,100],'Years','Share of females (%)')
 $('#fmWormRead').innerHTML=half&&half[0]?'<b>After '+half[0]+' years more than half of the females lay eggs in soybean fields too.</b> They began as 1 in 10,000.':'<b>The new behavior stays rare for all 60 years.</b> '+(c===100?'Where corn always follows corn, eggs in a soybean field bring no advantage.':'The advantage is too small to show within this time.')
})
})();
