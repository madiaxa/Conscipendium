'use strict';
// Helpers for the experiments of glossary entries. An entry has three parts to fill: #termControls, #termView and #termRead.
// show(height,label,drawing) puts a drawing 620 wide into the view. The drawing is text made with svgSeg, svgTag, svgArrow and the shapes below.
const termShow=(height,label,g,width=620)=>{$('#termView').innerHTML='<svg class="plot xp" viewBox="0 0 '+width+' '+height+'" role="img" aria-label="'+label+'">'+g+'</svg>'}
const termSay=text=>{$('#termRead').textContent=text}
const svgDot=(x,y,r,c='ink',edge='')=>'<circle cx="'+(+x).toFixed(1)+'" cy="'+(+y).toFixed(1)+'" r="'+(+r).toFixed(1)+'" fill="'+(c==='none'?'none':'var(--'+c+')')+'"'+(edge?' stroke="var(--'+edge+')" stroke-width="2"':'')+'/>'
const svgBox=(x,y,w,h,c='tint',edge='',r=0)=>'<rect x="'+(+x).toFixed(1)+'" y="'+(+y).toFixed(1)+'" width="'+Math.max(0,w).toFixed(1)+'" height="'+Math.max(0,h).toFixed(1)+'" rx="'+r+'" fill="'+(c==='none'?'none':'var(--'+c+')')+'"'+(edge?' stroke="var(--'+edge+')" stroke-width="2"':'')+'/>'
const svgPath=(d,c='red',w=3,fill='none',dash='')=>'<path d="'+d+'" fill="'+(fill==='none'?'none':'var(--'+fill+')')+'" stroke="var(--'+c+')" stroke-width="'+w+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'
// A line through many points, such as [[0,1],[2,5]].
const svgLine=(points,c='red',w=3,dash='')=>svgPath('M'+points.map(([x,y])=>(+x).toFixed(1)+' '+(+y).toFixed(1)).join('L'),c,w,'none',dash)
// n + 1 evenly spaced values from a to b.
const steps=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n)
// Sliders whose draw function shows a picture and returns the sentence for the result.
function termSliders(rows,draw){sliders('#termControls',rows,(...v)=>termSay(draw(...v)))}
// Choice buttons, and sliders below them if there are rows. draw gets the index of the choice, then the values.
function termChoice(labels,draw,rows=[]){
 $('#termControls').innerHTML='<div class="bank" id="termBank"></div><div id="termSliders"></div>'
 let pick=0,vals=rows.map(r=>r[4])
 const go=()=>termSay(draw(pick,...vals))
 if(rows.length)sliders('#termSliders',rows,(...v)=>{vals=v;go()})
 bank('#termBank',labels,i=>{pick=i;go()})
}
// Cases to judge, one after another. A row is [case, index of the right answer, reason, own answers].
function termCases(labels,rows,start='Choose an answer to see the reason.'){
 $('#termControls').innerHTML='<p class="termAsk" id="termAsk" aria-live="polite"></p><div class="bank" id="termPick"></div>'
 $('#termRead').insertAdjacentHTML('afterend','<div class="row"><button type="button" class="secondary" id="termNext">Show the next case</button></div>')
 askSeries('term',rows,labels,start)
}
// Buttons that act, such as [['Add a sample',add],['Start again',clear]].
function termButtons(list){
 $('#termControls').insertAdjacentHTML('beforeend','<div class="row">'+list.map((b,i)=>'<button type="button" class="'+(i?'secondary':'primary')+'" id="termAct'+i+'">'+esc(b[0])+'</button>').join('')+'</div>')
 list.forEach((b,i)=>{$('#termAct'+i).onclick=b[1]})
}
// A plot with axes. The arguments are those of plotChart.
function termPlot(label,series,bounds,xLabel,yLabel,marks=[]){
 $('#termView').innerHTML='<svg class="plot xp" id="termPlot" viewBox="0 0 620 340" role="img" aria-label="'+label+'"></svg>'
 plotChart('#termPlot',series,bounds,xLabel,yLabel,marks)
}
