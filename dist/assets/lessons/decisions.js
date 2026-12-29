'use strict';
;(function(){
let weights=[40,35,25]
const val=id=>$('#'+id).value,num=id=>val(id).trim()===''?NaN:Number(val(id)),key=(i,j)=>'dec'+i+'c'+j
function calculate(){
 const out=$('#choiceRead'),plot=$('#choicePlot')
 plot.innerHTML=''
 const bad=msg=>{out.textContent=msg},sum=weights.reduce((a,b)=>a+b,0)
 if(sum===0)return bad('Give at least one swing a positive value.')
 const [a,b,...data]=[1,2,3,4,5].map(j=>[0,1,2].map(i=>num(key(i,j))))
 if(![...a,...b,...data.flat()].every(Number.isFinite)||a.some((x,i)=>x===b[i]))return bad('Use finite numbers and distinct best and worst anchors in each row.')
 if($('#capCheck').checked&&!Number.isFinite(num('capValue')))return bad('Enter a maximum or turn off the limit.')
 const names=[3,4,5].map((j,i)=>val(key(3,j)).trim()||'Option '+(i+1))
 const use=data.map(x=>!$('#capCheck').checked||x[0]<=num('capValue'))
 if(!use.some(Boolean))return bad('Nothing fits this limit. Revisit your alternatives or budget.')
 let clipped=false
 const v=data.map(x=>x.map((z,j)=>{const y=(z-a[j])/(b[j]-a[j]);clipped||=y<0||y>1;return Math.min(1,Math.max(0,y))}))
 const scores=v.map(row=>100*row.reduce((s,z,j)=>s+z*weights[j],0)/sum)
 const rank=[0,1,2].filter(i=>use[i]).sort((i,j)=>scores[j]-scores[i])
 const label=i=>esc(names[i])
 const tied=rank.filter(i=>Math.abs(scores[rank[0]]-scores[i])<1e-8)
 const dominated=i=>rank.some(k=>v[k].every((x,j)=>x>=v[i][j])&&v[k].some((x,j)=>x>v[i][j]))
 out.innerHTML='<b>Highest value · '+tied.map(label).join(' and ')+'</b><br>Weights '+weights.map(x=>round(100*x/sum,1)+'%').join(' / ')+'<br>'+bars(rank.map(i=>names[i]+(dominated(i)?' (dominated on scores)':'')),rank.map(i=>scores[i]))+names.map((_,i)=>use[i]?'':label(i)+' exceeds the limit. ').join('')+(clipped?'Values outside the anchor range were capped. ':'')
 let rest=weights[1]+weights[2],r=v.map(x=>rest?(x[1]*weights[1]+x[2]*weights[2])/rest:(x[1]+x[2])/2),m=v.map((x,i)=>x[0]-r[i])
 if(!rest)out.innerHTML+='For this graph the other two weights are split equally.'
 graph('#choicePlot',rank.slice().sort().map(i=>[String.fromCharCode(65+i),[[0,100*r[i]],[100,100*v[i][0]]],['red','neg','ink'][i]]),[0,100,0,100],'First weight (%)','Value (%)')
 const cuts=[]
 for(let i of rank)for(let j of rank)if(i<j&&Math.abs(m[i]-m[j])>1e-10){
 const t=(r[j]-r[i])/(m[i]-m[j])
 if(t>0&&t<1&&rank.every(k=>r[k]+t*m[k]<=r[i]+t*m[i]+1e-9))cuts.push(label(i)+' and '+label(j)+' at '+round(100*t,2)+'%')
 }
 out.innerHTML+='<br>'+(cuts.length?'Leading lines meet · '+cuts.join(' · '):'No isolated crossing at the top inside this range.')
}
function reset(){
 let cells=''
 const inp=(i,j,x,desc)=>'<input id="'+key(i,j)+'" class="datum" aria-label="'+desc+'" type="'+(i===3||j===0?'text':'number')+'" '+(i===3||j===0?'':'step="any"')+' value="'+x+'">'
 const head=['Walk','Bus','Ride'].map((n,k)=>'<th>'+String.fromCharCode(65+k)+' '+inp(3,3+k,n,'Option '+(k+1))+'</th>').join('')
 ;[['Cost $',8,0,0,2,8],['Minutes',30,10,30,20,10],['On time %',80,100,90,80,100]].forEach((r,i)=>{cells+='<tr>'+r.map((x,j)=>'<td>'+inp(i,j,x,'Row '+(i+1)+' '+['criterion','worst','best','A','B','C'][j])+'</td>').join('')+'</tr>'})
 $('#matrixEdit').innerHTML='<table><tr><th>Criterion</th><th>Worst</th><th>Best</th>'+head+'</tr>'+cells+'</table>'
 $('#capCheck').checked=false;$('#capValue').value=5
 $('#matrixEdit').oninput=$('#capCheck').onchange=$('#capValue').oninput=calculate
 sliders('#swingVars',[['First swing',0,100,1,40],['Second swing',0,100,1,35],['Third swing',0,100,1,25]],(...w)=>{weights=w;calculate()})
}
$('#choiceReset').onclick=reset;reset()
})();
