'use strict';
;(function(){
 // One gray pixel, stored from 0 to 255, over an opaque one.
 const toLight=v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4),toStored=v=>v<=.0031308?12.92*v:1.055*Math.pow(v,1/2.4)-.055
 const modes=[(b,s)=>s,(b,s)=>b*s,(b,s)=>1-(1-b)*(1-s),(b,s)=>b<=.5?2*b*s:1-2*(1-b)*(1-s)],names=['Normal','Multiply','Screen','Overlay']
 const over=(b,s,a,mode)=>a*modes[mode](b,s)+(1-a)*b
 const mix=(low,up,a,mode)=>[over(low/255,up/255,a,mode),toStored(over(toLight(low/255),toLight(up/255),a,mode))].map(v=>Math.round(255*Math.min(1,Math.max(0,v))+1e-9))
 let mode=0,now=[255,0,50]
 function paint(low,up,opacity){
  now=[low,up,opacity]
  const [stored,light]=mix(low,up,opacity/100,mode)
  $('#phMode').innerHTML=[['Lower',low],['Upper',up],['Stored mix',stored],['Light mix',light]].map(([name,v],i)=>{const x=20+i*150;return '<rect x="'+x+'" y="46" width="130" height="120" fill="rgb('+v+','+v+','+v+')" stroke="var(--muted)" stroke-width="2"/>'+svgTag(x+65,30,name,i>1?'red':'ink','middle')+svgTag(x+65,196,v,'ink','middle')}).join('')
  $('#phModeRead').textContent=names[mode]+' at '+opacity+'% opacity. Mixing the stored values gives '+stored+'. Mixing the light gives '+light+'. '+(stored===light?'The two agree here.':'They differ by '+Math.abs(stored-light)+' of 255 steps.')
 }
 bank('#phModePick',names,i=>{mode=i;sliders('#phModeVars',[['Lower layer, stored value',0,255,1,now[0]],['Upper layer, stored value',0,255,1,now[1]],['Opacity of the upper layer (%)',0,100,1,now[2]]],paint)})

 const scores=[['Menu items',100,'631 of 631 menu items do something when chosen. It says nothing about whether they do the right thing.'],['Tools',100,'All 68 tools exist. Some of them are listed elsewhere as partial.'],['Breadth',79,'An estimate of how many functions of Photoshop are there in some usable form.'],['Files saved',99,'307 of 309 sample files could be opened and saved again. Parts that the program does not understand can be carried along.'],['Files drawn',52,'133 of 256 files made in Photoshop look as they do in Photoshop.'],['Simple use',61,'An estimate for somebody who only opens, crops, brightens, writes and saves.'],['Real work',45,'An estimate for full professional work, with depth, speed, stability and exchange of files.']]
 bank('#phHowPick',scores.map(s=>s[0]),i=>{
  const X=v=>150+4.1*v
  $('#phHow').innerHTML=[0,50,100].map(v=>svgSeg(X(v),20,X(v),300,'line',1)+svgTag(X(v),322,v+'%','muted','middle')).join('')+scores.map(([name,v],k)=>{const y=26+k*39,on=k===i;return svgTag(140,y+20,name,on?'ink':'muted','end')+'<rect x="150" y="'+y+'" width="'+(4.1*v).toFixed(1)+'" height="28" fill="var(--'+(on?'red':'paper')+')" stroke="var(--'+(on?'red':'muted')+')" stroke-width="2"/>'+(on?svgTag(v>80?X(v)-8:X(v)+8,y+20,v+'%',v>80?'paper':'red',v>80?'end':'start'):'')}).join('')
  $('#phHowRead').textContent=scores[i][0]+', '+scores[i][1]+'%. '+scores[i][2]
 })

 sliders('#phChainVars',[['Chance that one step works (%)',50,100,.5,85],['Steps in the job',1,30,1,10]],(p,n)=>{
  const pts=[];for(let k=1;k<=30;k++)pts.push([k,100*Math.pow(p/100,k)])
  const all=100*Math.pow(p/100,n),needed=100*Math.pow(.9,1/n)
  plotChart('#phChain',[['',pts,'neg']],[0,32,0,100],'Steps in the job','Jobs without a fault (%)',[[n,all,'','red']])
  $('#phChainRead').textContent=round(all,all<10?1:0)+' of 100 jobs with '+n+(n===1?' step':' steps')+' finish without a fault. For 90 of 100, each step would have to work '+round(needed,1)+'% of the time.'
 })
})();
