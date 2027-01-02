// The settings panel. build.py adds this file to shared.js. look.js puts the settings on the page.

const appearance={theme:'light',palette:'classic',font:'Original',zoom:'100',width:'Normal',density:'Comfortable',spacing:'no',contrast:'no',links:'no',motion:'no'};
const settingChoices={
 theme:['Theme',{light:'Light',dark:'Dark',midnight:'Midnight',system:'Follow device'}],
 palette:['Accent',{classic:'Classic red',rust:'Rust',sunset:'Coral',sunflower:'Ochre',mocha:'Mocha',monochrome:'Monochrome',sea:'Ocean',forest:'Forest',plum:'Plum',sand:'Parchment'}],
 font:['Typeface',{Original:'Original','Sans serif':'Sans serif',Serif:'Serif',Verdana:'Verdana',Mono:'Monospace'}],
 width:['Line length',{Narrow:'Narrow',Normal:'Standard',Wide:'Wide'}],
 density:['Line spacing',{Compact:'Compact',Comfortable:'Comfortable',Spacious:'Spacious'}]
}
const settingSwitches={
 contrast:['Higher contrast','Black and white pages with one strong accent'],
 links:['Underline links','Shows links without relying on color'],
 spacing:['Extra word and letter spacing','Also opens up the lines'],
 motion:['Reduce motion','Keeps pictures and pages still']
}
const settingName=key=>key==='motion'?'reduce-motion':key
// The value a control shows. An unknown value from an older version counts as the default.
function settingValue(key){
 if(key==='zoom')return String(zoomLevel())
 if(key==='motion')return reduceMotion()?'yes':'no'
 const saved=pref(key)
 if(key in settingSwitches)return saved==='yes'?'yes':'no'
 return Object.hasOwn(settingChoices[key][1],saved)?saved:appearance[key]
}
function setSetting(key,value){
 if(key==='motion')allowMotion(value!=='yes')
 else{pref(key,String(value));stylePage()}
}
// The button in the header goes back to Midnight for a reader who left it.
function toggleTheme(){
 if(body.classList.contains('dark')){
  if(['dark','midnight'].includes(pref('theme')))pref('dark-theme',pref('theme'))
  setSetting('theme','light')
 }else setSetting('theme',pref('dark-theme')==='midnight'?'midnight':'dark')
}
function openSettings(){
 // What stands beside each name: a small page, a color, a letter or three lines of text.
 const sample={
  theme:value=>'<i class="lookPage" data-look="'+value+'"></i>',
  palette:value=>'<i class="accentDot" data-palette="'+value+'"></i>',
  font:value=>'<i class="lookFont" data-face="'+value+'">Aa</i>',
  width:value=>'<i class="lookLines" data-lines="'+value+'"></i>',
  density:value=>'<i class="lookLines" data-lines="'+value+'"></i>'
 }
 const group=key=>{
  const [title,values]=settingChoices[key]
  const options=Object.entries(values).map(([value,name])=>
   '<label><input type="radio" name="opt-'+key+'" value="'+value+'">'+sample[key](value)+'<span>'+name+'</span></label>').join('')
  return '<fieldset class="choices '+key+'Choices"><legend>'+title+'</legend><div>'+options+'</div></fieldset>'
 }
 const switches=Object.entries(settingSwitches).map(([key,[name,text]])=>
  '<label class="switchRow"><span><b>'+name+'</b><small id="about-'+key+'">'+text+'</small></span><input type="checkbox" role="switch" id="opt-'+key+'" aria-describedby="about-'+key+'"></label>').join('')
 openDialog('Settings',
  '<div class="settingsBody"><div class="readingSample" aria-hidden="true"><small>Preview</small><strong>A drop of water</strong><p>Sunlight lifts a drop from the sea. <a>Follow its journey</a> through a cloud, a river and a root.</p></div>'+
  '<div id="options"><section class="settingsSection"><h4>Appearance</h4>'+group('theme')+group('palette')+
  '<small id="contrastNote" hidden>Higher contrast replaces your accent for now. Your choice is kept.</small></section>'+
  '<section class="settingsSection"><h4>Reading</h4>'+
  '<div class="sizeRow"><label for="opt-zoom">Text size</label><output id="zoomValue" for="opt-zoom"></output>'+
  '<div><button type="button" id="zoomLess" aria-label="Smaller text">A</button><input type="range" min="90" max="175" step="5" id="opt-zoom"><button type="button" id="zoomMore" aria-label="Larger text">A</button></div></div>'+
  group('font')+'<div class="choicePair">'+group('width')+group('density')+'</div></section>'+
  '<section class="settingsSection"><h4>Accessibility</h4>'+switches+
  '<small id="motionNote" hidden>Your device asks for less motion. Turn “Reduce motion” off to play animations here.</small></section>'+
  '<section class="settingsSection dataSettings"><h4>Browser data</h4><p>Remove all Conscipendium data saved in this browser for this site: settings, saved pages, reading progress, test history, project and laboratory records. Other websites, browser history, downloaded files and other browser profiles are not affected.</p>'+
  '<button type="button" class="secondary" id="clearBrowserData">Clear Conscipendium data…</button>'+
  '<div id="clearDataConfirm" class="dataConfirm" hidden><p id="clearDataWarning"><strong>This cannot be undone.</strong> You may lose unsaved work in other open Conscipendium tabs. You will return to Welcome with default settings.</p><div class="dataActions"><button type="button" class="secondary" id="cancelClearData">Cancel</button><button type="button" class="primary" id="confirmClearData" aria-describedby="clearDataWarning">Clear all data</button></div></div><p id="clearDataStatus" role="status"></p></section></div></div>'+
  '<div class="prefButtons"><button class="secondary" id="resetAppearance">Restore defaults</button><p class="prefsNote" id="settingsState" role="status"></p><button class="primary" data-action="close">Done</button></div>',
  'settings')
 const radios=key=>$$('#options input[name="opt-'+key+'"]'),zoom=$('#opt-zoom'),reset=$('#resetAppearance')
 let undo=null
 const say=text=>$('#settingsState').textContent=storageUnavailable?'Storage is unavailable. Changes last until you leave this page.':text
 const refresh=()=>{
  for(const key of Object.keys(settingChoices))radios(key).forEach(input=>{
   input.checked=input.value===settingValue(key)
   // This accent is dark ochre on a light page and yellow on a dark one.
   if(input.value==='sunflower')input.closest('label').querySelector('span').textContent=body.classList.contains('dark')?'Sunflower':'Ochre'
  })
  for(const key of Object.keys(settingSwitches))$('#opt-'+key).checked=settingValue(key)==='yes'
  const size=zoomLevel()
  zoom.value=size
  zoom.setAttribute('aria-valuetext',size+' percent')
  $('#zoomValue').textContent=size+'%'
  $('#zoomLess').disabled=size<=90
  $('#zoomMore').disabled=size>=175
  $('#motionNote').hidden=!stillOS.matches
  $('#contrastNote').hidden=settingValue('contrast')!=='yes'
  reset.textContent=undo?'Undo restore':'Restore defaults'
 }
 const change=(key,value)=>{
  undo=null
  setSetting(key,value)
  refresh()
  say('Saved in this browser.')
 }
 for(const key of Object.keys(settingChoices))radios(key).forEach(input=>input.onchange=()=>change(key,input.value))
 for(const key of Object.keys(settingSwitches))$('#opt-'+key).onchange=()=>change(key,$('#opt-'+key).checked?'yes':'no')
 zoom.oninput=()=>change('zoom',zoom.value)
 $('#zoomLess').onclick=()=>change('zoom',Math.max(90,zoomLevel()-5))
 $('#zoomMore').onclick=()=>change('zoom',Math.min(175,zoomLevel()+5))
 reset.onclick=()=>{
  const before=Object.keys(appearance).map(key=>[settingName(key),pref(settingName(key))??''])
  const values=undo||Object.entries(appearance).map(([key,value])=>[settingName(key),value])
  say(undo?'Your settings are back.':'Defaults restored.')
  undo=undo?null:before
  for(const [name,value] of values)pref(name,value)
  stylePage()
  refresh()
 }
 const clearButton=$('#clearBrowserData'),confirmation=$('#clearDataConfirm')
 const cancelClear=$('#cancelClearData'),confirmClear=$('#confirmClearData')
 clearButton.onclick=()=>{
  confirmation.hidden=false
  clearButton.setAttribute('aria-expanded','true')
  $('#clearDataStatus').textContent=''
  cancelClear.focus()
 }
 cancelClear.onclick=()=>{
  confirmation.hidden=true
  clearButton.setAttribute('aria-expanded','false')
  clearButton.focus()
 }
 clearButton.setAttribute('aria-controls','clearDataConfirm')
 clearButton.setAttribute('aria-expanded','false')
 confirmClear.onclick=()=>{
  if(!clearBrowserData()){
   undo=null
   $('#clearDataStatus').textContent='Could not confirm removal of all saved data. Use your browser’s site-data controls to finish clearing it.'
  }
 }
 // The device may turn dark or ask for less motion while the panel is open.
 const watched=[darkOS,stillOS]
 for(const query of watched)query.addEventListener?.('change',refresh)
 modal.addEventListener('close',()=>{for(const query of watched)query.removeEventListener?.('change',refresh)},{once:true})
 refresh()
 say('Changes apply at once and stay in this browser.')
 modal.scrollTop=0
 radios('theme').find(input=>input.checked)?.focus()
}
