'use strict';
;(function(){
 sliders('#mockbarHalves',[['Morning, questions 1 to 50',0,50,1,36],['Morning, questions 51 to 100',0,50,1,35],['Afternoon, questions 1 to 50',0,50,1,35],['Afternoon, questions 51 to 100',0,50,1,24]],(a,b,c,d)=>{
  const Y=v=>164-130*v/50,bar=(x,v,late)=>'<rect x="'+x+'" y="'+Y(v)+'" width="66" height="'+(164-Y(v))+'" fill="var(--'+(late?'soft':'tint')+')" stroke="var(--'+(late?'red':'ink')+')" stroke-width="3"/><text x="'+(x+33)+'" y="'+(Y(v)-8)+'" text-anchor="middle" font-size="20" fill="var(--ink)">'+v+'</text>'
  $('#mockbarPlot').innerHTML='<path d="M20 164H380" stroke="var(--line)" stroke-width="3"/>'+bar(34,a)+bar(110,b,1)+bar(224,c)+bar(300,d,1)+'<text x="105" y="194" text-anchor="middle" font-size="20" fill="var(--ink)">Morning</text><text x="295" y="194" text-anchor="middle" font-size="20" fill="var(--ink)">Afternoon</text>'
  const all=a+b+c+d,drops=[a-b,c-d],say=n=>n>=10?'a drop too large to blame on chance alone':n>=6?'a drop that may be chance, so look for it again':n>-6?'no clear change':'a gain, so tiredness is not the problem there'
  $('#mockbarPace').textContent=all+' of 200 are right, or '+Math.round(all/2)+'%. Morning: '+say(drops[0])+'. Afternoon: '+say(drops[1])+'.'+(drops[0]>=6&&drops[1]>=6?' Both sessions fall, which makes chance less likely.':'')
 })
 const mean=430,spread=40,wide=150,middle=1400,off=Math.round(Math.sqrt(5*25+100)/spread*wide/2)
 sliders('#mockbarMarks',[['Average of the five essays',40,100,1,61],['Performance test',40,100,5,55],['Multiple choice on the scale of 2,000',1000,1800,10,1380]],(essay,task,choice)=>{
  const raw=5*essay+2*task,written=(raw-mean)/spread*wide+middle,total=(written+choice)/2,low=Math.round(total-off),high=Math.round(total+off),t=Math.round(total)
  const X=v=>20+360*(Math.max(1100,Math.min(1700,v))-1100)/600
  $('#mockbarLine').innerHTML='<path d="M20 72H380" stroke="var(--line)" stroke-width="4"/><path d="M'+X(low)+' 72H'+X(high)+'" stroke="var(--ink)" stroke-width="14"/><circle cx="'+X(total)+'" cy="72" r="9" fill="var(--paper)" stroke="var(--ink)" stroke-width="3"/><path d="M'+X(1390)+' 40V96" stroke="var(--red)" stroke-width="4"/><text x="'+X(1390)+'" y="30" text-anchor="middle" font-size="20" fill="var(--ink)">1,390 passes</text><text x="20" y="120" font-size="18" fill="var(--muted)">1,100</text><text x="380" y="120" text-anchor="end" font-size="18" fill="var(--muted)">1,700</text>'
  $('#mockbarTotal').textContent='The written marks add up to '+raw+' of 700. The total is about '+commas(t)+', and a fair range runs from '+commas(low)+' to '+commas(high)+'. '+(low>=1390?'The whole range lies above the line.':high<1390?'The whole range lies below the line.':'The range reaches both sides of the line, so this result does not decide.')
 })
})();
