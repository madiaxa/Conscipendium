'use strict';
;(function(){
 const chain=[
  ['Latin','frater','“Brother.” The word is recorded in countless Latin texts.','This is the start of the chain only because we chose to stop here. Latin inherited the word from an older ancestor, which it shares with English “brother.”'],
  ['Old French','frere','“Brother,” and also a member of a religious order.','French descends from Latin, so the word was inherited. The sounds wore down, and the second meaning grew out of the first. Members of an order called one another brothers.'],
  ['Middle English','frere','A member of a religious order.','English borrowed the word. It took only the religious meaning, because “brother” already covered the family.'],
  ['Modern English','friar','A member of one of the begging orders, such as the Franciscans.','The meaning narrowed once more. The vowel changed in an unusual way, as it did in “briar” and “choir.”']]
 bank('#etChainPick',chain.map(c=>c[0]),i=>{const c=chain[i];$('#etChainRead').innerHTML='<p><strong>'+c[1]+'</strong> '+c[2]+'</p><p>'+c[3]+'</p>'})

 // Shares of words judged clearly or probably borrowed, counted from the World Loanword Database (Lexibank edition, December 2026).
 const loans=[
  ['Kind of word',['Nouns (927 words)','Verbs (357)','Adjectives (130)','Function words (90)'],[47.9,33.9,33.8,8.9],'English words by kind. Nouns name things, and new things arrive with their names. Function words are few, frequent and learned early, so they are rarely replaced.'],
  ['Topic',['Law','Religion and belief','Food and drink','Animals','The body','Quantity'],[73.1,60.7,51.2,38.4,28.1,13.2],'English words in six of the topics. Law was conducted in French and Latin for centuries. Everybody already had words for hands and numbers.'],
  ['Language',['Selice Romani','English','Old High German','Mandarin Chinese'],[62.6,41,5.8,1.2],'Four of the 41 languages. Selice Romani had the largest share and Mandarin Chinese the smallest. A low share does not mean that a language is purer. Its speakers may have translated foreign words or built their own.']]
 bank('#etLoanPick',loans.map(l=>l[0]),i=>{const l=loans[i];$('#etLoanBars').innerHTML=bars(l[1],l[2]);$('#etLoanRead').textContent=l[3]})

 askSeries('etCh',[
  ['“Chief”',0,'It has the sound of “church,” so it came before the French sound changed. It is found in English from around 1300.'],
  ['“Chef”',1,'It has the sound of “sh.” English took it from modern French in the nineteenth century.'],
  ['“Champion”',0,'The sound of “church” marks a medieval loan.'],
  ['“Chandelier”',1,'The sound of “sh” marks a later loan. The related word “chandler,” a maker of candles, came early and has the older sound.'],
  ['“Machine”',1,'The spelling could mislead you. The sound is “sh,” so the word follows later French.'],
  ['“Church”',2,'The test applies only to words from French. “Church” was already in Old English, as “cirice.” First show that a word is French, and then use the clock.']
 ],['Early loan from French','Late loan from French','The test does not apply'],'Choose an answer.')

 askSeries('etTea',[
  ['Dutch. Its traders bought in Xiamen.',0,'Dutch has “thee,” from the Min word, and passed it on to much of Europe.'],
  ['Portuguese. Its traders used Macao, where Cantonese is spoken.',1,'Portuguese has “chá.” Cantonese belongs to the languages with a “cha” form.'],
  ['Javanese. Java was long ruled by the Dutch.',0,'Javanese has “teh.” Dahl counts it with the Dutch influence.'],
  ['Russian. Tea came over land through Asia.',1,'Russian has “chai.” The forms with a final i spread over land.'],
  ['Yoruba, in Nigeria. The word came through English.',0,'Yoruba has “tii.” It copies the English vowel, so we can even tell which “te” language supplied it.']
 ],['Like te','Like cha'],'Choose the type of word.')

 const processes=['Compounding','Clipping','Blending','Acronym','Back-formation','Conversion','Eponym']
 askSeries('etProc',[
  ['“Brunch” names a meal between breakfast and lunch.',2,'The beginning of one word is joined to the end of the other. In a compound both words would stay whole.'],
  ['“Flu” means the same as “influenza.”',1,'A piece from the middle was kept, and the meaning did not change.'],
  ['“Edit” is recorded later than “editor.”',4,'The ending of “editor” was taken for the “-er” in “baker” and removed.'],
  ['“Scuba” is read from “self-contained underwater breathing apparatus.”',3,'The first letters are read as one word. The long form is on record.'],
  ['“To bottle” means to put something into a bottle.',5,'The noun is used as a verb without any added piece.'],
  ['“Diesel” is named after the engineer Rudolf Diesel.',6,'A family name became a common noun.'],
  ['“Lighthouse”',0,'Both parts are complete words, and the whole is a kind of house.']
 ],processes,'Choose a process.')

 const cuts=[
  ['anapron',['a napron','an apron'],0,'French “naperon” begins with n, and so does the related “napkin.” The n moved to the article.'],
  ['anaddre',['a naddre','an addre'],0,'Old English has “nǣdre” for a snake, and German still has “Natter.” The n moved to the article, which gave “adder.”'],
  ['anekename',['a nekename','an ekename'],1,'“Eke” meant “addition,” so this was an added name. The n moved from the article to the word, which gave “nickname.”'],
  ['anewte',['a newte','an ewte'],1,'The older word is “ewte,” and the form “eft” for a kind of newt still lacks the n. The n moved to the word.']]
 let word=0,place=-1
 const cut=()=>{
  const [heard,parts,older,why]=cuts[word]
  if(place<0){$('#etCutRead').textContent='Heard: '+heard+'. Choose a cut.';return}
  $('#etCutRead').innerHTML='<p>Heard: <strong>'+heard+'</strong>. Your cut: <strong>'+parts[place]+'</strong>.</p><p>'+(place===older?'This cut is the older one. ':'This cut is the newer one, and it won. ')+why+'</p>'
 }
 bank('#etCutWord',cuts.map(c=>c[0]),i=>{word=i;place=-1;bank('#etCutPlace',['Cut after a','Cut after an'],k=>{place=k;cut()},-1);cut()})

 // A year and the sense first recorded about then. 900 stands for Old English texts without an exact date.
 const senses=[
  ['nice',[[1300,'foolish, ignorant'],[1390,'fussy, fastidious'],[1550,'precise, as in “a nice distinction”'],[1769,'agreeable'],[1830,'kind']]],
  ['silly',[[900,'happy, fortunate'],[1200,'innocent, harmless'],[1300,'pitiable, weak'],[1387,'simple, easily fooled'],[1570,'foolish, lacking sense']]],
  ['bead',[[900,'a prayer'],[1350,'a ball on a string for counting prayers'],[1590,'a drop of liquid']]],
  ['meat',[[900,'food of any kind'],[1300,'the flesh of animals as food']]],
  ['girl',[[1300,'a child of either sex'],[1375,'a girl or young woman'],[1640,'a sweetheart']]]]
 let sense=0,year=1300
 const read=()=>{
  const [name,rows]=senses[sense],known=rows.filter(r=>r[0]<=year)
  $('#etSenseRead').innerHTML='<p><strong>'+name+'</strong> in '+year+'</p>'+(known.length?'<ul>'+known.map(([y,s])=>'<li>'+s+', '+(y===900?'in Old English texts':'recorded from about '+y)+'</li>').join('')+'</ul>'+(known.length<rows.length?'<p>Another sense is recorded later. Move the year on.</p>':'<p>All the senses in this list are now recorded.</p>'):'<p>The word is not yet recorded.</p>')
 }
 sliders('#etSenseVars',[['Year of the text',1000,2000,10,1300]],y=>{year=y;read()})
 bank('#etSenseWord',senses.map(s=>s[0]),i=>{sense=i;read()})

 const proposals=[
  ['tt','This explains Italian and fails for the others. Spanish and Portuguese have a plain t where Italian has tt in “gatto.” If “night” had also had tt, Spanish should have “note,” and it has “noche.” The two sets need two different ancestors.'],
  ['ch','Then three languages would each have had to turn ch into something else, tt in one and it in two. No general change of ch does that in these languages. Only Spanish becomes simple.'],
  ['it','French and Portuguese would then be unchanged. But Italian would have to turn a vowel sound into a t, and only before another t. That is hard to explain. A change in the other direction is common.'],
  ['kt','This is the best proposal. In Italian the k became like the t beside it, which gives tt. In the west the k weakened to a sound like y, which gives it. In Spanish that y then melted into the t and gave ch. Each step is common in the languages of the world, and “gatto” is kept apart.']]
 bank('#etRecPick',proposals.map(p=>p[0]),i=>$('#etRecRead').textContent=proposals[i][1],-1)
 $('#etRecRead').textContent='Choose the consonants of the ancestor.'

 sliders('#etMissVars',[['Uses per million words',.1,5,.1,1],['Surviving words (millions)',.5,20,.5,3]],(f,n)=>{
  const mean=f*n,miss=100*Math.exp(-mean)
  $('#etMissRead').textContent='Expected number of finds: '+round(f,1)+' × '+round(n,1)+' = '+round(mean,2)+'. Chance of no trace: '+(miss<.01?'less than 0.01':round(miss,miss<1?2:1))+'%. '+(miss>50?'We would probably miss this word.':miss>1?'Out of 1,000 such words, about '+Math.round(miss*10)+' would be missing from the record.':'A word this common should have left a trace, unless it belonged to a subject that nobody wrote about.')
 })

 askSeries('etCase',[
  ['“News” is made of the first letters of north, east, west and south.',2,'The word is a plural of “new,” meaning “new things,” and is recorded in the late fourteenth century. It follows the pattern of French “nouvelles.” The story of the compass is a later joke.'],
  ['“OK” began as a jocular abbreviation of “oll korrect.”',0,'There is a dated text from 1839 with the explanation beside it, and there are similar abbreviations from the same newspapers.'],
  ['“Dog” comes from a word that can be identified in another old language.',1,'The word appears late in Old English, and no certain relative or source has been found.'],
  ['“Female” was made from “male.”',2,'It comes from Latin “femella,” a small form of “femina.” Only the spelling was changed to match “male.”'],
  ['“Posh” comes from tickets marked “port out, starboard home.”',1,'No such ticket has been found, so the story has no support. The true origin is not known either.'],
  ['“Sincere” comes from Latin “sine cera,” without wax, because honest sculptors did not hide cracks.',2,'Latin already had the adjective “sincerus,” “whole, pure.” Dictionaries reject the story of the wax. The earlier history of “sincerus” is less certain.'],
  ['“Smog” was first used by a doctor in London in 1905.',2,'It stands in a California guidebook of 1880. He may have made the word popular.']
 ],['Supported','Unknown','Refuted'],'Choose a verdict.')

 practice('#etDrill',[
  ['A list has 1,505 words, and 617 of them are borrowed. What percentage is that?','%',41,.1,'Divide 617 by 1,505 and multiply by 100.','617 / 1,505 = 0.410, or 41.0%.'],
  ['A word is used twice in every million words, and 1.5 million words survive. What is the chance that it left no trace? Use e⁻³ = 0.0498.','%',4.98,.1,'First find the expected number of finds.','2 × 1.5 = 3 expected finds. The chance of none is e⁻³ = 0.0498, or about 5%.'],
  ['A meaning has a half-life of 1,000 years. What is the chance that its word survives 3,000 years?','%',12.5,.1,'Count the half-lives and halve once for each.','Three half-lives give 1/2 × 1/2 × 1/2 = 1/8, or 12.5%.'],
  ['Of 230 languages, 110 have a word like “cha” and 84 a word like “te.” What percentage has another word?','%',15.7,.2,'Subtract both numbers from 230 first.','230 − 110 − 84 = 36, and 36 / 230 = 0.157, or 15.7%.']
 ])
})()
