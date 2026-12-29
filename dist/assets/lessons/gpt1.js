'use strict';
;(function(){
 // Each row is the number of the join, the pair and the pieces afterward. The joins come from vocab_40000.bpe in openai/finetune-transformer-lm (MIT License).
 const joins={"whispered":[[3,"e+d▪","w · h · i · s · p · e · r · ed▪"],[10,"e+r","w · h · i · s · p · er · ed▪"],[14,"h+i","w · hi · s · p · er · ed▪"],[106,"s+p","w · hi · sp · er · ed▪"],[208,"w+hi","whi · sp · er · ed▪"],[382,"er+ed▪","whi · sp · ered▪"],[940,"whi+sp","whisp · ered▪"],[1292,"whisp+ered▪","whispered▪"]],"spreadsheet":[[16,"r+e","s · p · re · a · d · s · h · e · e · t▪"],[100,"s+h","s · p · re · a · d · sh · e · e · t▪"],[106,"s+p","sp · re · a · d · sh · e · e · t▪"],[114,"e+t▪","sp · re · a · d · sh · e · et▪"],[172,"re+a","sp · rea · d · sh · e · et▪"],[2440,"sh+e","sp · rea · d · she · et▪"],[4594,"she+et▪","sp · rea · d · sheet▪"],[7844,"rea+d","sp · read · sheet▪"],[32999,"sp+read","spread · sheet▪"]],"unlockable":[[42,"l+o","u · n · lo · c · k · a · b · l · e▪"],[65,"l+e▪","u · n · lo · c · k · a · b · le▪"],[87,"u+n","un · lo · c · k · a · b · le▪"],[94,"a+b","un · lo · c · k · ab · le▪"],[341,"ab+le▪","un · lo · c · k · able▪"],[406,"c+k","un · lo · ck · able▪"],[10842,"lo+ck","un · lock · able▪"]],"photosynthesis":[[1,"t+h","p · h · o · t · o · s · y · n · th · e · s · i · s▪"],[58,"th+e","p · h · o · t · o · s · y · n · the · s · i · s▪"],[66,"s+i","p · h · o · t · o · s · y · n · the · si · s▪"],[72,"h+o","p · ho · t · o · s · y · n · the · si · s▪"],[95,"t+o","p · ho · to · s · y · n · the · si · s▪"],[975,"s+y","p · ho · to · sy · n · the · si · s▪"],[1829,"p+ho","pho · to · sy · n · the · si · s▪"],[3036,"si+s▪","pho · to · sy · n · the · sis▪"],[3053,"pho+to","photo · sy · n · the · sis▪"],[6691,"sy+n","photo · syn · the · sis▪"],[15662,"the+sis▪","photo · syn · thesis▪"]]}
 const words=Object.keys(joins)
 let word=words[0],done=0
 function pieces(){
  const rows=joins[word],now=done?rows[done-1]:null
  const text=now?now[2]:word.split('').join(' · ')+'▪',n=text.split(' · ').length
  $('#gptPieces').textContent=text+'. '+(now?'Join number '+commas(now[0])+' in the list put '+now[1].replace('+',' and ')+' together. ':'These are the single letters. ')+(done===rows.length?'No other pair is in the list. The word has '+n+(n===1?' token.':' tokens.'):'')
  $('#gptMerge').disabled=$('#gptAll').disabled=done===rows.length
 }
 bank('#gptWord',words,i=>{word=words[i];done=0;pieces()})
 $('#gptMerge').onclick=()=>{if(done<joins[word].length)done++;pieces()}
 $('#gptAll').onclick=()=>{done=joins[word].length;pieces()}

 sliders('#gptSize',[['Blocks',1,48,1,12],['Length of the lists',192,1536,192,768]],(blocks,d)=>{
  const inside=blocks*(12*d*d+13*d),tokens=40478*d,places=512*d,all=inside+tokens+places
  const row=(name,n)=>'<tr><td>'+name+'</td><td>'+commas(n)+'</td><td>'+round(100*n/all,1)+'%</td></tr>'
  $('#gptTable').innerHTML='<table><thead><tr><th>Part</th><th>Parameters</th><th>Share</th></tr></thead><tbody>'+row('Blocks',inside)+row('List of tokens',tokens)+row('Positions',places)+'</tbody></table>'
  $('#gptCount').textContent=commas(all)+' parameters, '+(all===116534784?'the size of GPT-1. ':round(all/116534784,2)+' times GPT-1. ')+'At four bytes each they take '+commas(Math.round(all*4/1e6))+' MB.'
 })

 // name, date, trained parameters public, transformer, program for the whole training public, training text public
 const models=[['Google’s model','September 2016',1,0,0,1],['ULMFiT','January 2018',1,0,1,1],['ELMo','February 2018',1,0,1,1],['GPT-1','June 2018',1,1,0,0]]
 const rules=['Trained parameters can be downloaded','It is a transformer','The program for the whole training is public','The training text is available to others'],on=[true,false,false,false]
 $('#gptRules').innerHTML=rules.map((r,i)=>'<label class="pick"><input type="checkbox" id="gptRule'+i+'"'+(on[i]?' checked':'')+'> '+r+'</label>').join('')
 function judge(){
  const fits=m=>on.every((v,i)=>!v||m[i+2])
  $('#gptOpen').innerHTML='<table><thead><tr><th>Model</th><th>Date</th><th>Parameters</th><th>Transformer</th><th>Training program</th><th>Training text</th></tr></thead><tbody>'+models.map(m=>'<tr><td>'+m[0]+'</td><td>'+m[1]+'</td>'+m.slice(2).map(v=>'<td>'+(v?'Yes':'No')+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
  const good=models.filter(fits)
  $('#gptFirst').textContent=!on.some(Boolean)?'Choose at least one requirement.':good.length?good[0][0]+' ('+good[0][1]+') is the first in this table to meet your test. '+(good.length>1?(good.length===4?'All':good.length)+(good.length===4?' four':' of the four')+' meet it.':'It is the only one of the four.'):'None of the four meets this test.'
 }
 rules.forEach((_,i)=>{$('#gptRule'+i).onchange=e=>{on[i]=e.target.checked;judge()}})
 judge()
})();
