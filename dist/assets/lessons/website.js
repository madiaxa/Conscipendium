'use strict';
;(function(){
const start={name:'Mara Bell',line:'I draw maps of small harbors.',about:'I have drawn maps by hand since 2014. I walk each harbor first and talk to the people who work there.',one:'The harbor at Low Point',onetext:'An ink map with the depths written by hand.',two:'A map for ferry children',twotext:'A folding map of one crossing, made with a school.',mail:'hello@example.com',color:'#9a3412',user:'marabell',domain:'example.com'}
const inputs={name:'pwName',line:'pwLine',about:'pwAbout',one:'pwOne',onetext:'pwOneText',two:'pwTwo',twotext:'pwTwoText',mail:'pwMail',color:'pwColor',user:'pwUser',domain:'pwDomain'}
// BEGIN CORE
// Contrast ratio from the Web Content Accessibility Guidelines.
function luminance(hex){
 const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
 return .2126*r+.7152*g+.0722*b
}
function contrast(a,b){const [x,y]=[luminance(a),luminance(b)].sort((m,n)=>n-m);return (x+.05)/(y+.05)}
function hostName(text){return text.trim().toLowerCase().replace(/^[a-z]+:\/\//,'').replace(/^www\./,'').replace(/[/?#:].*$/,'').replace(/\.$/,'')}
const goodHost=h=>h.length<64&&/^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z][a-z0-9-]*[a-z0-9]$/.test(h)
const goodUser=u=>/^[a-z0-9]+(-[a-z0-9]+)*$/.test(u)&&u.length<40
// END CORE
const field=k=>$('#'+inputs[k]),source=id=>$('#'+id+' code').textContent
const attribute=t=>esc(t).replaceAll('"','&quot;')
function preview(){
 const css=source('pwCss')
 $('#pwFrame').srcdoc=source('pwHtml').replace('<link rel="stylesheet" href="style.css">',()=>'<base target="_blank"><style>'+css+'</style>')
}
function text(){
 for(const k of ['name','line','about','one','onetext','two','twotext','mail'])fill(k,attribute(field(k).value.trim()||start[k]))
 const color=/^#[0-9a-f]{6}$/i.test(field('color').value)?field('color').value:start.color,ratio=contrast(color,'#ffffff')
 fill('color',color)
 $('#pwContrast').textContent='Your link color on white has a contrast of '+round(ratio,1)+' to 1. '+(ratio>=4.5?'That is enough for ordinary text, which needs 4.5.':'Ordinary text needs at least 4.5, so choose a darker color.')
 preview()
}
function addresses(){
 const user=field('user').value.trim().toLowerCase(),domain=hostName(field('domain').value),okUser=goodUser(user),okDomain=goodHost(domain)
 fill('user',okUser?user:start.user);fill('domain',okDomain?domain:start.domain)
 $('#pwAddresses').textContent=(okUser?'Free address: https://'+user+'.github.io. ':'A username has letters, digits and single hyphens. ')+(okDomain?'Your own address: https://'+domain+'. The commands and records below now use these names.':'Enter a domain such as '+start.domain+', without spaces or slashes.')
}
for(const k in inputs){field(k).value=start[k];field(k).oninput=['user','domain'].includes(k)?addresses:text}
function save(name,body,type){const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([body+'\n'],{type:type+';charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
$('#pwSaveHtml').onclick=()=>save('index.html',source('pwHtml'),'text/html')
$('#pwSaveCss').onclick=()=>save('style.css',source('pwCss'),'text/css')
$('#pwSaveWork').onclick=()=>save('work.html',source('pwWork'),'text/html')
let narrow=false
$('#pwNarrow').onclick=()=>{narrow=!narrow;$('#pwFrame').style.maxWidth=narrow?'360px':'none';$('#pwNarrow').setAttribute('aria-pressed',String(narrow));$('#pwNarrow').textContent=narrow?'Show at full width':'Show at phone width'}
text();addresses()
})();
