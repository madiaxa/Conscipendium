'use strict';
;(function(){
 // What each explanation expects, and what Pfungst measured. Rows are [questioner knows][Hans can see].
 const measured={'11':['98% of 42 tests',98],'01':['8% of 49 tests',8],'10':['6% of 35 tests',6]}
 let knows=1,sees=1
 function plan(){
  const watch=knows&&sees?90:10,found=measured[''+knows+sees],rows=[['Hans calculates',90,'neg'],['Hans watches the person',watch,'neg'],['Measured',found?found[1]:null,'red']]
  let g=''
  rows.forEach(([name,v,color],i)=>{
   const y=34+i*82
   g+=svgTag(24,y,name,'ink')+'<rect x="24" y="'+(y+12)+'" width="480" height="28" rx="4" fill="var(--soft)" stroke="var(--line)"/>'
   g+=v===null?svgTag(36,y+33,'Not in his table','muted'):'<rect x="24" y="'+(y+12)+'" width="'+(4.8*v)+'" height="28" rx="4" fill="var(--'+color+')"/>'+svgTag(516,y+33,v+'%','ink')
  })
  $('#chBars').innerHTML=g+svgTag(24,286,'Share of right answers','muted')
  $('#chRead').textContent=(watch===90?'Both explanations expect about 90%, so this test cannot tell them apart.':'A calculating horse should still reach about 90%. A watching horse should drop to about 10%. This test can tell them apart.')+' '+(found?'Pfungst found '+found[0]+' right.':'His table has no row for both changes at once. Each of them alone was enough.')
 }
 bank('#chKnow',['Yes','No'],i=>{knows=1-i;plan()})
 bank('#chSee',['Yes','No, blinders hide the person'],i=>{sees=1-i;plan()})

 // The reader taps. A questioner who knows the number raises the head when it is reached.
 let target=7,taps=0,aware=true,over=false,wins=[0,0],plays=[0,0]
 const pick=last=>{let n;do n=3+Math.floor(Math.random()*10);while(n===last);return n}
 function man(){
  const bent=taps>0&&!(aware&&taps>=target),y=bent?26:0,x=bent?30:0
  let g=svgSeg(150,88,470,88,'line',2,'8 6')+svgTag(480,94,'Upright','muted')
  g+='<path d="M196 292Q206 '+(188+y/2)+' '+(300+x)+' '+(180+y)+'Q404 '+(188+y/2)+' 414 292Z" fill="var(--soft)" stroke="var(--ink)" stroke-width="4"/>'
  g+='<circle cx="'+(300+x)+'" cy="'+(134+y)+'" r="42" fill="var(--paper)" stroke="var(--ink)" stroke-width="4"/>'
  // A round hat, which makes a small nod easier to see.
  g+='<path d="M'+(244+x)+' '+(110+y)+'H'+(356+x)+'M'+(266+x)+' '+(108+y)+'V'+(92+y)+'Q'+(300+x)+' '+(76+y)+' '+(334+x)+' '+(92+y)+'V'+(108+y)+'" fill="var(--'+(bent?'soft':'node')+')" stroke="var(--'+(bent?'ink':'red')+')" stroke-width="5"/>'
  $('#chMan').innerHTML=g+svgTag(24,40,'Taps','muted')+'<text x="24" y="92" font-size="46" fill="var(--ink)">'+taps+'</text>'
  $('#chTap').disabled=over||taps>=20;$('#chStop').disabled=over||!taps
 }
 function say(text){$('#chManRead').textContent=text}
 function start(){target=pick(target);taps=0;over=false;man();say('The question has been asked. The questioner waits.')}
 function record(){const k=aware?0:1;return ' So far you were right in '+wins[k]+' of '+plays[k]+' with a questioner who '+(aware?'knows the answer.':'does not know it.')}
 $('#chTap').onclick=()=>{if(over)return;taps++;man();say(taps+(taps===1?' tap. The questioner bends forward and looks at your hoof.':aware&&taps===target?' taps. The head goes up a little.':aware&&taps>target?' taps. The questioner stays upright.':' taps. The questioner is still bent forward.')+(taps===20?' Twenty taps are the limit.':''))}
 $('#chStop').onclick=()=>{
  if(over||!taps)return
  over=true;const k=aware?0:1,right=taps===target;plays[k]++;wins[k]+=right;man()
  say((right?'Right. The answer was '+target+'.':'Not right. You stopped at '+taps+' and the answer was '+target+'.')+record())
 }
 $('#chNew').onclick=start
 bank('#chAsker',['The questioner knows the answer','The questioner does not know it'],i=>{aware=!i;start()})
})();
