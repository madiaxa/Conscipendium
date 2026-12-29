'use strict';
;(function(){
// The share of a normal distribution below z, by a standard approximation.
const below=z=>{
 const t=1/(1+.2316419*Math.abs(z)),d=.3989422804*Math.exp(-z*z/2)*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))))
 return z>=0?1-d:d
}
sliders('#fcFit',[['Average gap between hole and pin (thousandths of a mm)',0,60,1,20],['Variation of each part (thousandths of a mm)',1,15,1,6],['Joints in one product',1,200,1,50]],(gap,spread,n)=>{
 const one=below(gap/(spread*Math.SQRT2)),all=one**n
 let g=''
 ;[['one joint fits',one,'neg'],['whole product fits',all,'red']].forEach(([name,v,c],i)=>{const y=40+i*95;g+=svgTag(30,y-10,name,c==='red'?'red':'ink')+'<rect x="30" y="'+y+'" width="560" height="42" fill="var(--soft)" stroke="var(--line)"/><rect x="30" y="'+y+'" width="'+(560*v).toFixed(1)+'" height="42" fill="var(--'+c+')"/>'})
 $('#fcFitPlot').innerHTML=g+svgTag(30,212,'0%','muted')+svgTag(590,212,'100%','muted','end')
 $('#fcFitRead').innerHTML='<b>'+round(100*one,one>.9995?2:1)+'% of single joints fit, and '+round(100*all,1)+'% of products with '+n+(n===1?' joint':' joints')+' go together.</b> '+(all>.95?'Hardly anyone needs a file.':all<.05?'Almost every product would need work by hand.':'About '+Math.round(100*(1-all))+' of 100 products would need work by hand.')
})

const steps=['Cut','Bend','Weld','Paint']
let times=[30,45,90,40],help=0
function drawLine(){
 const rate=times.map((t,i)=>3600/t*(help===i+1?2:1)),out=Math.min(...rate),slow=steps.filter((_,i)=>rate[i]-out<.01),top=Math.max(...rate)
 let g=svgTag(20,24,'Brackets an hour that each step can handle','muted')
 rate.forEach((r,i)=>{const h=165*r/top,x=35+i*145,s=r-out<.01;g+='<rect x="'+x+'" y="'+(215-h).toFixed(1)+'" width="105" height="'+h.toFixed(1)+'" fill="var(--'+(s?'red':'soft')+')" stroke="var(--'+(s?'red':'neg')+')" stroke-width="2"/>'+svgTag(x+52,240,steps[i],'ink','middle')+svgTag(x+52,262,round(r,0),s?'red':'muted','middle')})
 $('#fcLinePlot').innerHTML=g+svgSeg(20,215-165*out/top,605,215-165*out/top,'ink',2,'6 5')+svgSeg(20,215,605,215,'ink',2)
 $('#fcLineRead').innerHTML='<b>The line finishes '+round(out,0)+' brackets an hour. '+(slow.length>1?slow.join(' and ')+' set the pace together.':slow[0]+' sets the pace.')+'</b> '+(slow.length===4?'Every step is equally fast, so nobody waits.':'The other steps could handle more, and have to wait.')
}
sliders('#fcLine',steps.map((s,i)=>[s+' (s)',10,120,5,times[i]]),(...v)=>{times=v;drawLine()})
bank('#fcLineHelp',['Help nobody',...steps.map(s=>'Help: '+s)],i=>{help=i;drawLine()})

// Kingman: waiting time = load / (1 − load) × variation × job time.
sliders('#fcQueue',[['Load of the machine (% of the time busy)',10,98,1,50],['Variation (0 is clockwork, 1 is random)',0,2,.1,1]],(load,v)=>{
 const wait=l=>l/(100-l)*v,pts=[]
 for(let l=0;l<=98;l+=.5)pts.push([l,Math.min(60,wait(l))])
 plotChart('#fcQueuePlot',[['average wait',pts,'red']],[0,100,0,60],'Load (%)','Hours of waiting',[[load,Math.min(60,wait(load)),'','ink']])
 $('#fcQueueRead').innerHTML='<b>At a load of '+load+'%, a job of one hour waits '+round(wait(load),1)+' hours on average.</b> '+(v===0?'With no variation there is never a queue.':round(100/(1+wait(load)),0)+'% of its time at this machine is work. The rest is waiting.')
})

const ways=[['by hand',0,40],['with simple machines',20000,12],['on the automatic line',2000000,5]]
const sizes=[10,20,50,100,200,300,500,700,720,1000,2000,5000,10000,20000,50000,100000,200000,280000,285000,300000,500000,1000000]
$('#fcCost').innerHTML=''
const cost=i=>{
 const n=sizes[i],sums=ways.map(([name,once,each])=>[name,once+each*n]),best=sums.reduce((a,b)=>b[1]<a[1]?b:a)
 $('#fcCostRead').innerHTML='<b>For '+commas(n)+' brackets the cheapest way is '+best[0]+': $'+commas(best[1])+', or $'+round(best[1]/n,2)+' each.</b> '+sums.filter(s=>s!==best).map(s=>s[0][0].toUpperCase()+s[0].slice(1)+': $'+commas(s[1])).join('. ')+'.'
}
range($('#fcCost'),'fcCostSize','Brackets to make',0,sizes.length-1,1,6,cost,i=>commas(sizes[i]))
cost(6)

sliders('#fcNight',[['Machines in the line',1,30,1,10],['One machine runs this long between stops (hours)',10,1000,10,40],['Length of the night (hours)',4,16,1,8]],(n,each,night)=>{
 const mean=each/n,whole=Math.exp(-night/mean),alone=mean*(1-whole),manned=night*mean/(mean+1/6),k=540/16
 let g=''
 ;[['alone, on average',alone,'red'],['with a person on duty',manned,'neg']].forEach(([name,v,c],i)=>{const y=38+i*78;g+=svgTag(30,y-9,name,c==='red'?'red':'ink')+'<rect x="30" y="'+y+'" width="'+(night*k).toFixed(1)+'" height="34" fill="none" stroke="var(--muted)"/><rect x="30" y="'+y+'" width="'+(v*k).toFixed(1)+'" height="34" fill="var(--'+c+')"/>'})
 $('#fcNightPlot').innerHTML=g+svgTag(30,185,'0 h','muted')+svgTag(30+night*k,185,night+' h','muted','end')
 $('#fcNightRead').innerHTML='<b>The line runs through the night without a stop '+round(100*whole,0)+'% of the time.</b> Alone it works '+round(alone,1)+' of '+night+' hours on average. With a person on duty it works '+round(manned,1)+'.'
})
})();
