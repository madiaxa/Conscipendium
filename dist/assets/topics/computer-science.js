'use strict'
// A small interpreter for a part of Rust. It runs a program in the page and sends nothing anywhere.
// rustRun(source) returns {out, error}. An error has a title, a line and, where one exists, the code that rustc uses.
// It checks names, mutability, moves and types while the program runs, so a mistake in a line that never runs goes unseen.
window.rustRun=(()=>{
class Fault extends Error{constructor(kind,text,line,help=''){super(text);this.kind=kind;this.line=line;this.help=help}}
const bad=(text,line,help)=>{throw new Fault('compile',text,line,help)}
const lacks=(what,line)=>{throw new Fault('unsupported',what+' is outside the part of Rust that runs here.',line)}
const panic=(text,line)=>{throw new Fault('panic',text,line)}

// Words
function lex(src){
 const out=[];let i=0,line=1
 const push=(k,v)=>out.push({k,v,line})
 const escapes={n:'\n',t:'\t',r:'\r','0':'\0','\\':'\\','"':'"',"'":"'"}
 const special=()=>{
  const c=src[++i]
  if(c==='u'){const m=/^u\{([0-9a-fA-F_]+)\}/.exec(src.slice(i));if(!m)bad('This \\u escape is not complete.',line);i+=m[0].length;return String.fromCodePoint(parseInt(m[1],16))}
  if(c==='x'){const v=parseInt(src.substr(i+1,2),16);i+=3;return String.fromCharCode(v)}
  if(c==='\n'){line++;i++;while(/\s/.test(src[i]||'')){if(src[i]==='\n')line++;i++}return ''}
  if(!(c in escapes))bad('unknown character escape: `'+c+'`',line)
  i++;return escapes[c]
 }
 while(i<src.length){
  const c=src[i],rest=src.slice(i,i+80)
  if(c==='\n'){line++;i++;continue}
  if(/\s/.test(c)){i++;continue}
  if(rest.startsWith('//')){while(i<src.length&&src[i]!=='\n')i++;continue}
  if(rest.startsWith('/*')){let d=0;do{if(src.startsWith('/*',i)){d++;i+=2}else if(src.startsWith('*/',i)){d--;i+=2}else{if(src[i]==='\n')line++;i++}}while(d&&i<src.length);continue}
  let m
  if(m=/^r(#*)"/.exec(rest)){const end='"'+m[1],a=i+m[0].length,b=src.indexOf(end,a);if(b<0)bad('unterminated raw string',line);const s=src.slice(a,b);push('str',s);line+=s.split('\n').length-1;i=b+end.length;continue}
  if(c==='"'||rest.startsWith('b"')){
   if(c==='b')lacks('A byte string',line)
   const start=line;let s='';i++
   while(src[i]!=='"'){if(i>=src.length)bad('unterminated double quote string',start);if(src[i]==='\\')s+=special();else{if(src[i]==='\n')line++;s+=src[i++]}}
   i++;out.push({k:'str',v:s,line:start});continue
  }
  if(c==="'"||rest.startsWith("b'")){
   const byte=c==='b';if(byte)i++
   if(!byte&&(m=/^'([A-Za-z_]\w*)(?!')/.exec(src.slice(i,i+80)))){push('life',m[1]);i+=m[0].length;continue}
   i++;let s;if(src[i]==='\\')s=special();else{s=String.fromCodePoint(src.codePointAt(i));i+=s.length}
   if(src[i]!=="'")bad('A character literal holds one character. Use double quotation marks for text.',line)
   i++;if(byte)out.push({k:'int',v:BigInt(s.codePointAt(0)),t:'u8',line});else push('chr',s);continue
  }
  if(m=/^(0x[0-9a-fA-F_]+|0b[01_]+|0o[0-7_]+)(?:([iu](?:8|16|32|64|128|size)))?/.exec(rest)){out.push({k:'int',v:BigInt(m[1].replaceAll('_','')),t:m[2]||null,line});i+=m[0].length;continue}
  if(m=/^\d[\d_]*(\.(?![.A-Za-z_])\d*[\d_]*)?([eE][+-]?\d+)?(?:_?([iu](?:8|16|32|64|128|size)|f32|f64))?/.exec(rest)){
   const plain=m[0].replace(/_?(?:[iu](?:8|16|32|64|128|size)|f32|f64)$/,'').replaceAll('_','')
   if(m[1]!==undefined||m[2]||(m[3]||'')[0]==='f')out.push({k:'flt',v:+plain,t:m[3]||'f64',line})
   else out.push({k:'int',v:BigInt(plain),t:m[3]||null,line})
   i+=m[0].length;continue
  }
  if(m=/^[\p{L}_][\p{L}\p{N}_]*/u.exec(rest)){push('id',m[0]);i+=m[0].length;continue}
  m=['<<=','>>=','...','..=','::','->','=>','==','!=','<=','>=','&&','||','+=','-=','*=','/=','%=','^=','&=','|=','<<','>>','..'].find(p=>rest.startsWith(p))||c
  if(!'+-*/%^!&|=<>@.,;:#$?~()[]{}'.includes(m[0]))bad('unknown start of token: '+c,line)
  push('p',m);i+=m.length
 }
 out.push({k:'eof',v:'the end of the program',line});return out
}

// Sentences
const levels=[['||'],['&&'],['==','!=','<','>','<=','>='],['|'],['^'],['&'],['<<','>>'],['+','-'],['*','/','%']]
const assigns=['=','+=','-=','*=','/=','%=','^=','&=','|=','<<=','>>=']
const reserved=new Set('as break const continue else enum fn for if impl in let loop match mod move mut pub ref return static struct trait type unsafe use where while async await dyn'.split(' '))
function parse(src){
 let ts=lex(src),p=0
 const t=()=>ts[p],line=()=>t().line
 const is=(v,o=0)=>{const x=ts[p+o];return x&&(x.k==='p'||x.k==='id')&&x.v===v}
 const eat=v=>is(v)?(p++,true):false
 const shown=x=>x.k==='str'?'a string':x.k==='eof'?x.v:'`'+x.v+'`'
 const need=v=>{if(!eat(v))bad('expected `'+v+'`, found '+shown(t()),v===';'&&p?ts[p-1].line:line(),v===';'?'Add a semicolon at the end of this line.':'')}
 // The lexer reads >> as one mark. Inside types it closes two lists.
 const close=()=>{const x=t();if(x.k==='p'&&['>>','>=','>>='].includes(x.v)){ts.splice(p,1,{...x,v:'>'},{...x,v:x.v.slice(1)})}need('>')}
 const name=()=>{const x=t();if(x.k!=='id'||reserved.has(x.v))bad('expected a name, found '+shown(x),x.line);p++;return x.v}
 const list=(end,fn)=>{const a=[];while(!is(end)){a.push(fn());if(!eat(','))break}end==='>'?close():need(end);return a}
 function type(){
  if(eat('&')||is('&&')){if(is('&&'))p++;if(t().k==='life')p++;const m=eat('mut');return {n:'&',m,a:[type()]}}
  if(eat('(')){const a=list(')',type);return {n:'()',a}}
  if(eat('[')){const e=type();if(eat(';')){expr();need(']');return {n:'array',a:[e]}}need(']');return {n:'slice',a:[e]}}
  if(eat('impl')||eat('dyn')){const first=type();while(eat('+')){if(t().k==='life')p++;else type()}return {n:'dyn',a:[first]}}
  if(eat('!'))return {n:'!',a:[]}
  if(is('fn')||is('Fn')||is('FnMut')||is('FnOnce')){p++;need('(');const a=list(')',type);if(eat('->'))type();return {n:'fn',a}}
  let n=name();while(is('::')&&ts[p+1].k==='id'){p++;n=name()}
  let a=[];eat('::');if(eat('<'))a=list('>',()=>{if(t().k==='life'){p++;return {n:'life',a:[]}}if(t().k==='id'&&is('=',1)){p+=2}if(t().k==='int'){p++;return {n:'const',a:[]}}return type()})
  return {n,a}
 }
 function generics(){
  const names=[]
  if(eat('<'))list('>',()=>{if(t().k==='life'){p++;if(eat(':'))while(t().k==='life'||is('+'))p++;return}if(eat('const')){name();need(':');type();return}names.push(name());if(eat(':'))bounds()})
  return names
 }
 const bounds=()=>{do{if(t().k==='life')p++;else{eat('?');type()}}while(eat('+'))}
 const where=()=>{if(eat('where'))while(!is('{')&&!is(';')){type();need(':');bounds();if(!eat(','))break}}
 function pattern(){
  eat('|');const at=line(),a=[one()];while(eat('|'))a.push(one())
  return a.length===1?a[0]:{k:'or',a,line:at}
 }
 function one(){
  const x=t(),at=x.line
  if(eat('_'))return {k:'wild',line:at}
  if(eat('..'))return {k:'rest',line:at}
  if(eat('&')){eat('mut');return {k:'deref',p:one(),line:at}}
  if(eat('&&')){eat('mut');return {k:'deref',p:{k:'deref',p:one(),line:at},line:at}}
  if(eat('('))return {k:'tup',a:list(')',pattern),line:at}
  if(eat('['))return {k:'arr',a:list(']',pattern),line:at}
  // One end of a range is a literal or the path of a constant, such as i32::MAX.
  const simple=()=>['int','flt','str','chr'].includes(t().k)||is('-')||is('true')||is('false')
  const end=()=>{
   if(!simple()){const path=[name()];while(eat('::'))path.push(name());return {e:{k:'path',path,line:at}}}
   const minus=eat('-'),y=t();p++;return {k:'lit',v:y.k==='id'?y.v==='true':y.k==='int'?mk(minus?-y.v:y.v,y.t):y.k==='flt'?fl(minus?-y.v:y.v,y.t):y.k==='chr'?ch(y.v):y.v,line:at}
  }
  const range=a=>eat('..=')?{k:'range',a,b:end(),inc:true,line:at}:eat('..')?{k:'range',a,b:simple()||t().k==='id'&&!is('if')?end():null,line:at}:null
  if(is('..='))return range(null)
  if(simple()){const a=end();return range(a)||a}
  if(is('ref')||is('mut')||(x.k==='id'&&!is('::',1)&&!is('(',1)&&!is('{',1)&&/^[a-z_]/.test(x.v))){
   eat('ref');const m=eat('mut'),n=name();return {k:'bind',n,m,p:eat('@')?one():null,line:at}
  }
  const path=[name()];while(eat('::')){if(eat('<')){list('>',type)}else path.push(name())}
  if(eat('('))return {k:'enum',path,a:list(')',pattern),line:at}
  if(is('..=')||is('..'))return range({e:{k:'path',path,line:at}})
  if(eat('{')){let rest=false;const f=list('}',()=>{if(eat('..')){rest=true;return null}const r=eat('ref'),m=eat('mut'),n=t().k==='int'?String(t().v):0;if(n){p++}const key=n||name();return [key,eat(':')?pattern():{k:'bind',n:key,m,line:at}]}).filter(Boolean);return {k:'rec',path,f,rest,line:at}}
  return {k:'enum',path,a:null,line:at}
 }
 let noRec=false
 const guard=(v,fn)=>{const old=noRec;noRec=v;try{return fn()}finally{noRec=old}}
 const cond=()=>guard(true,()=>{
  const one=()=>{if(is('let')){const at=line();p++;const q=pattern();need('=');return {k:'islet',p:q,e:binary(2),line:at}}return binary(2)}
  if(!is('let'))return expr()
  let a=one();while(is('&&')){const at=line();p++;a={k:'bin',op:'&&',a,b:one(),line:at}}return a
 })
 const block=()=>{
  const at=line();need('{')
  return guard(false,()=>{
   const s=[];let tail=null;const items=[]
   while(!is('}')){
    if(t().k==='eof')bad('this file contains an unclosed delimiter','{'&&at,'The brace opened on line '+at+' is never closed.')
    if(eat(';'))continue
    if(is('#')||['fn','struct','enum','impl','const','static','trait','use','type'].some(w=>is(w))){const it=item();if(it)items.push(it);continue}
    if(is('let')){
     const at=line();p++;const q=pattern(),ty=eat(':')?type():null
     let e=null,other=null;if(eat('=')){e=expr();if(eat('else'))other=block()}
     need(';');s.push({k:'let',p:q,ty,e,other,line:at});continue
    }
    const x=statement(),blocky=['if','match','while','for','loop','block'].includes(x.k)
    if(eat(';'))s.push({k:'semi',e:x,line:x.line})
    else if(is('}'))tail=x
    else if(blocky)s.push({k:'semi',e:x,line:x.line})
    else if(x.k==='mac'&&x.brace)s.push({k:'semi',e:x,line:x.line})
    else need(';')
   }
   p++;return {k:'block',s,tail,items,line:at}
  })
 }
 // A statement that begins with if, match or a loop ends at its closing brace.
 const statement=()=>{
  if(['if','match','while','for','loop','{','unsafe'].some(w=>is(w))||t().k==='life'){
   const e=primary()
   return is('.')||is('?')?assign(climb(cast(postfix(e)),0)):e
  }
  return expr()
 }
 const expr=()=>assign(range())
 function assign(a){
  const x=t()
  if(x.k==='p'&&assigns.includes(x.v)){p++;return {k:'set',op:x.v,a,b:expr(),line:x.line}}
  return a
 }
 function range(){
  const at=line()
  const end=()=>!(['p','eof'].includes(t().k)&&[')',']','}',',',';','=>','the end of the program'].includes(t().v))&&!(noRec&&is('{'))
  if(is('..')||is('..=')){const inc=t().v==='..=';p++;return {k:'range',a:null,b:end()?binary(0):null,inc,line:at}}
  const a=binary(0)
  if(is('..')||is('..=')){const inc=t().v==='..=';p++;return {k:'range',a,b:end()?binary(0):null,inc,line:at}}
  return a
 }
 const binary=l=>climb(null,l)
 function climb(a,l){
  if(l===levels.length)return a||cast(unary())
  a=climb(a,l+1)
  while(t().k==='p'&&levels[l].includes(t().v)){
   const {v:op,line:at}=t();p++
   const b=climb(null,l+1)
   if(l===2&&t().k==='p'&&levels[2].includes(t().v))bad('comparison operators cannot be chained',at,'Write a < b && b < c.')
   a={k:'bin',op,a,b,line:at}
  }
  return a
 }
 function cast(a){while(is('as')){const at=line();p++;a={k:'as',a,ty:type(),line:at}}return a}
 function unary(){
  const at=line()
  if(eat('-'))return {k:'neg',a:unary(),line:at}
  if(eat('!'))return {k:'not',a:unary(),line:at}
  if(eat('*'))return {k:'deref',a:unary(),line:at}
  if(is('&')||is('&&')){const two=is('&&');p++;const m=eat('mut'),a={k:'ref',m,a:unary(),line:at};return two?{k:'ref',a,line:at}:a}
  return postfix(primary())
 }
 function postfix(a){
  for(;;){
   const at=line()
   if(eat('?'))a={k:'try',a,line:at}
   else if(eat('.')){
    if(t().k==='int'){a={k:'field',a,n:String(t().v),line:at};p++;continue}
    // Two tuple steps such as x.0.1 reach the lexer as one decimal number.
    if(t().k==='flt'){const y=t();p++;for(const n of String(y.v).split('.'))a={k:'field',a,n,line:at};continue}
    if(is('await'))lacks('Asynchronous code',at)
    const n=name();let ty=null
    if(eat('::')){need('<');ty=list('>',type)}
    if(eat('('))a={k:'call.',a,n,ty,args:guard(false,()=>list(')',expr)),line:at}
    else a={k:'field',a,n,line:at}
   }
   else if(eat('('))a={k:'call',f:a,args:guard(false,()=>list(')',expr)),line:at}
   else if(eat('['))a={k:'index',a,i:guard(false,()=>{const e=expr();need(']');return e}),line:at}
   else return a
  }
 }
 function closure(){
  const at=line();eat('move');let ps=[]
  if(!eat('||')){need('|');while(!is('|')){const q=one();ps.push([q,eat(':')?type():null]);if(!eat(','))break}need('|')}
  const ret=eat('->')?type():null
  return {k:'fn',ps,ret,e:ret?block():expr(),line:at}
 }
 function macro(n,at){
  p++;const open=t().v,end={'(':')','[':']','{':'}'}[open];p++
  if(!end)bad('expected `(` after the macro name',at)
  return guard(false,()=>{
   if(n==='vec'&&!is(end)){const a=expr();if(eat(';')){const b=expr();need(end);return {k:'fill',a,b,vec:true,line:at}}const l=[a];while(eat(',')&&!is(end))l.push(expr());need(end);return {k:'list',a:l,vec:true,line:at}}
   if(n==='vec'){p++;return {k:'list',a:[],vec:true,line:at}}
   if(n==='matches'){const e=expr();need(',');const q=pattern(),g=eat('if')?expr():null;eat(',');need(end);return {k:'matches',e,p:q,g,line:at}}
   const args=[];while(!is(end)){if(t().k==='id'&&is('=',1)&&!is('=',2)){const key=name();p++;args.push({key,e:expr()})}else args.push({e:expr()});if(!eat(','))break}
   need(end);return {k:'mac',n,args,brace:open==='{',line:at}
  })
 }
 function primary(){
  const x=t(),at=x.line
  if(x.k==='int'){p++;return {k:'const',v:mk(x.v,x.t),line:at}}
  if(x.k==='flt'){p++;return {k:'const',v:fl(x.v,x.t),line:at}}
  if(x.k==='str'){p++;return {k:'const',v:x.v,line:at}}
  if(x.k==='chr'){p++;return {k:'const',v:ch(x.v),line:at}}
  if(x.k==='life'){p++;need(':');const e=primary();e.label=x.v;return e}
  if(is('|')||is('||')||is('move'))return closure()
  if(eat('('))return guard(false,()=>{if(eat(')'))return {k:'tup',a:[],line:at};const a=expr();if(eat(')'))return {k:'paren',a,line:at};const l=[a];while(eat(',')&&!is(')'))l.push(expr());need(')');return {k:'tup',a:l,line:at}})
  if(eat('['))return guard(false,()=>{if(eat(']'))return {k:'list',a:[],line:at};const a=expr();if(eat(';')){const b=expr();need(']');return {k:'fill',a,b,line:at}}const l=[a];while(eat(',')&&!is(']'))l.push(expr());need(']');return {k:'list',a:l,line:at}})
  if(is('{'))return block()
  if(eat('unsafe'))lacks('Unsafe code',at)
  if(eat('if')){const c=cond(),a=block();let b=null;if(eat('else'))b=is('if')?primary():block();return {k:'if',c,a,b,line:at}}
  if(eat('while')){const c=cond();return {k:'while',c,b:block(),line:at}}
  if(eat('loop'))return {k:'loop',b:block(),line:at}
  if(eat('for')){const q=pattern();need('in');const e=guard(true,expr);return {k:'for',p:q,e,b:block(),line:at}}
  if(eat('match')){
   const e=guard(true,expr),arms=[];need('{')
   guard(false,()=>{while(!is('}')){const q=pattern(),g=eat('if')?expr():null;need('=>');const b=statement();arms.push({p:q,g,e:b});if(!eat(',')&&!is('}')&&b.k!=='block'&&!['if','match','loop','while','for'].includes(b.k))need(',')}})
   p++;return {k:'match',e,arms,line:at}
  }
  if(eat('return'))return {k:'return',e:[';','}',',',')'].some(v=>is(v))?null:expr(),line:at}
  if(eat('break')){const label=t().k==='life'?ts[p++].v:null;return {k:'break',label,e:[';','}',',',')'].some(v=>is(v))?null:expr(),line:at}}
  if(eat('continue'))return {k:'continue',label:t().k==='life'?ts[p++].v:null,line:at}
  if(eat('true'))return {k:'const',v:true,line:at}
  if(eat('false'))return {k:'const',v:false,line:at}
  if(is('async')||is('await'))lacks('Asynchronous code',at)
  if(eat('<'))lacks('A path that begins with <',at)
  const path=[name()],turbo=[]
  if(is('!')&&!is('=',1)&&['(','[','{'].some(v=>is(v,1)))return macro(path[0],at)
  while(eat('::')){if(eat('<'))turbo.push(...list('>',type));else path.push(name())}
  if(!noRec&&is('{')&&/^[A-Z]/.test(path.at(-1))){
   p++;let base=null
   const f=guard(false,()=>list('}',()=>{if(eat('..')){base=expr();return null}const n=name();return [n,eat(':')?expr():{k:'path',path:[n],line:line()}]})).filter(Boolean)
   return {k:'rec',path,f,base,line:at}
  }
  return {k:'path',path,ty:turbo,line:at}
 }
 function params(){
  const ps=[];let self=null;need('(')
  while(!is(')')){
   while(eat('#')){need('[');while(!eat(']'))p++}
   const amp=is('&')
   if(is('self')||(amp&&(is('self',1)||(is('mut',1)&&is('self',2))||(ts[p+1].k==='life'&&(is('self',2)||is('mut',2)))))||(is('mut')&&is('self',1))){
    let m=false;while(!is('self')){if(is('mut'))m=true;p++}p++;self={ref:amp,m};if(eat(':'))type()
   }else{const q=one();need(':');ps.push([q,type()])}
   if(!eat(','))break
  }
  need(')');return {ps,self}
 }
 function fn(){
  const at=line();p++;const n=name(),g=generics(),{ps,self}=params(),ret=eat('->')?type():null;where()
  return {k:'fndef',n,g,ps,self,ret,e:eat(';')?null:block(),line:at}
 }
 function item(){
  const derive=[]
  while(eat('#')){eat('!');need('[');if(is('derive')){while(!is(']')){if(t().k==='id')derive.push(t().v);p++}}else{let d=0;while(!is(']')||d){if(is('['))d++;if(is(']'))d--;p++}}need(']')}
  if(eat('pub')&&eat('(')){while(!eat(')'))p++}
  const at=line()
  if(is('fn'))return fn()
  if(is('const')&&is('fn',1)){p++;return fn()}
  if(eat('use')){const w=[];while(!eat(';')){if(t().k==='eof')need(';');w.push(t().v);p++}return {k:'use',w,line:at}}
  if(eat('type')){const n=name();generics();need('=');const ty=type();need(';');return {k:'alias',n,ty,line:at}}
  if(eat('const')||eat('static')){if(eat('mut'))lacks('A mutable static',at);const n=name();need(':');const ty=type();need('=');const e=expr();need(';');return {k:'constdef',n,ty,e,line:at}}
  const fields=()=>{if(eat('{'))return {f:list('}',()=>{if(eat('pub')&&eat('('))while(!eat(')'))p++;const n=name();need(':');return [n,type()]})};if(eat('('))return {tup:list(')',()=>{eat('pub');return type()})};return {}}
  if(eat('struct')){const n=name();generics();where();const d=fields();where();if(!d.f)need(';');return {k:'struct',n,derive,...d,line:at}}
  if(eat('enum')){const n=name();generics();where();need('{');const v=list('}',()=>{while(eat('#')){need('[');while(!eat(']'))p++}const n=name(),d=fields();if(eat('='))d.disc=expr();return {n,...d}});return {k:'enum',n,derive,v,line:at}}
  if(eat('trait')){const n=name();generics();if(eat(':'))bounds();where();need('{');const m=[];while(!eat('}')){if(eat('type')){while(!eat(';'))p++}else if(eat('const')){while(!eat(';'))p++}else{while(is('#'))item();m.push(fn())}}return {k:'trait',n,m,line:at}}
  if(eat('impl')){const g=generics();let a=type(),tr=null;if(eat('for')){tr=a;a=type()}where();need('{');const m=[],c=[];while(!eat('}')){if(eat('type')){while(!eat(';'))p++;continue}if(t().k==='eof')bad('this file contains an unclosed delimiter',at);const it=item();if(it?.k==='fndef')m.push(it);else if(it)c.push(it)}return {k:'impl',g,tr,ty:a,m,c,line:at}}
  if(is('mod')||is('extern')||is('macro_rules')||is('unsafe')||is('async'))lacks('`'+t().v+'`',at)
  bad('expected an item such as `fn`, found '+shown(t()),at)
 }
 const items=[];while(t().k!=='eof'){const it=item();if(it)items.push(it)}
 return items
}

// Values. A &str is a JavaScript string. Everything that can change is an object with a tag t.
const mk=(n,t=null)=>({t:'int',n,w:t}),fl=(n,t='f64')=>({t:'flt',n:t==='f32'?Math.fround(n):n,w:t}),ch=s=>({t:'chr',s}),str=s=>({t:'String',s})
const unit={t:'tup',a:[]}
const bitsOf=w=>w==='isize'||w==='usize'?64:+w.slice(1)
const bounds=w=>{const b=BigInt(bitsOf(w));return w[0]==='u'?[0n,(1n<<b)-1n]:[-(1n<<(b-1n)),(1n<<(b-1n))-1n]}
const limits=Object.fromEntries(['i8','i16','i32','i64','i128','isize','u8','u16','u32','u64','u128','usize'].map(w=>[w,bounds(w)]))
const enumOf=(e,v,a=null,f=null)=>({t:'enum',e,v,a:a&&a.map(v=>({v})),f})
const some=v=>enumOf('Option','Some',[v]),none=()=>enumOf('Option','None'),ok=v=>enumOf('Result','Ok',[v]),err=v=>enumOf('Result','Err',[v])
const opt=v=>v===undefined?none():some(v)
const seq=a=>a.map(v=>({v}))
const deref=v=>{while(v&&v.t==='ref')v=v.p.v;return v}
const text=v=>{v=deref(v);return typeof v==='string'?v:v&&v.t==='String'?v.s:v&&v.t==='chr'?v.s:null}
const iter=next=>({t:'iter',next})
const fromList=(a,wrap=v=>v)=>{let i=0,j=a.length;return {t:'iter',next:()=>i<j?wrap(a[i++],i-1):undefined,back:()=>i<j?wrap(a[--j],j):undefined,size:()=>j-i}}
const drain=it=>{const a=[];let v;while((v=it.next())!==undefined){a.push(v);if(a.length>2e6)panic('This iterator never ends, so it cannot be collected.')}return a}
const chars=s=>[...s]
const kindName=v=>{
 v=v&&v.t==='ref'?v:v
 if(typeof v==='string')return '&str';if(typeof v==='boolean')return 'bool'
 return {int:v.w||'integer',flt:v.w,chr:'char',String:'String',vec:v.fixed?'array':v.queue?'VecDeque':'Vec',tup:v.a&&v.a.length?'tuple':'()',struct:v.name,enum:v.e,map:'HashMap',set:'HashSet',fn:'closure',ref:v.t==='ref'?'&'+(v.m?'mut ':'')+kindName(v.p.v):'',iter:'iterator',range:'Range'}[v.t]||v.t
}

function run(src,ms=4000){
 let out='',steps=0,depth=0
 const began=Date.now()
 const tick=()=>{if((++steps&2047)===0&&Date.now()-began>ms)panic('The program was stopped after '+ms/1000+' seconds. Look for a loop that never ends.')}
 const print=s=>{out+=s;if(out.length>60000){out=out.slice(0,60000);panic('The output was cut after 60,000 characters.')}}
 const types=new Map(),fns=new Map(),consts=new Map(),methods=new Map(),traits=new Map(),alias=new Map(),uses=[]
 const isCopy=v=>typeof v==='string'||typeof v==='boolean'||['int','flt','chr','fn','range'].includes(v.t)||v.t==='ref'&&!v.m||v.t==='tup'&&v.a.every(c=>isCopy(c.v))||v.t==='vec'&&v.fixed&&v.a.every(c=>isCopy(c.v))||v.t==='struct'&&!!types.get(v.name)?.derive.includes('Copy')||v.t==='enum'&&(!!types.get(v.e)?.derive.includes('Copy')||['Option','Result'].includes(v.e)&&(v.a||[]).every(c=>isCopy(c.v)))
 const clone=v=>{
  if(typeof v!=='object')return v
  if(v.t==='ref'||['int','flt','chr','fn','iter'].includes(v.t))return v
  if(v.t==='String')return str(v.s)
  if(v.t==='range')return {...v}
  if(v.t==='map')return {...v,m:new Map([...v.m].map(([k,[a,b]])=>[k,[clone(a),{v:clone(b.v)}]]))}
  const c={...v};if(v.a)c.a=v.a.map(x=>({v:clone(x.v)}));if(v.f)c.f=Object.fromEntries(Object.entries(v.f).map(([k,x])=>[k,{v:clone(x.v)}]));return c
 }
 const methodOf=(v,n)=>{const own=typeName(v);return methods.get(own)?.get(n)||methods.get('*')?.get(n)}
 const typeName=v=>typeof v==='string'?'str':typeof v==='boolean'?'bool':v.t==='struct'?v.name:v.t==='enum'?v.e:v.t==='int'?v.w||'i32':v.t==='flt'?v.w:v.t==='vec'?'Vec':v.t==='String'?'String':v.t==='chr'?'char':v.t

 // Text
 const number=(n,dbg)=>Number.isInteger(n)?(Object.is(n,-0)?'-0':Math.abs(n)>=1e21?BigInt(n).toString():String(n))+(dbg?'.0':''):n===Infinity?'inf':n===-Infinity?'-inf':Number.isNaN(n)?'NaN':/e/.test(String(n))&&!dbg?Number(n).toFixed(20).replace(/0+$/,''):String(n)
 const float=(v,dbg)=>v.w==='f32'&&!Number.isInteger(v.n)&&Number.isFinite(v.n)?String(+[...Array(9)].map((_,i)=>v.n.toPrecision(i+1)).find(s=>Math.fround(+s)===v.n)):number(v.n,dbg)
 const quote=(s,q)=>q+s.replace(/[\\\n\t\r]/g,c=>({'\\':'\\\\','\n':'\\n','\t':'\\t','\r':'\\r'}[c])).replaceAll(q,'\\'+q)+q
 function debug(v,pretty,at,prec,ind=''){
  v=deref(v)
  if(typeof v==='string')return quote(v,'"');if(typeof v==='boolean')return String(v)
  const inner=ind+'    ',sub=x=>debug(x,pretty,at,prec,inner)
  const wrap=(a,parts,b,space='')=>!parts.length?a+b:pretty?a+'\n'+parts.map(x=>inner+x+',\n').join('')+ind+b:a+space+parts.join(', ')+space+b
  const own=typeName(v),d=types.get(own)
  if((v.t==='struct'||v.t==='enum')&&d){
   const m=methods.get(own)?.get('fmt@Debug');if(m){const f={t:'fmt',s:''};call(m,[{t:'ref',p:{v}},{t:'ref',m:true,p:{v:f}}],at);return f.s}
   if(!d.derive.includes('Debug'))bad('`'+own+'` does not implement `Debug` [E0277]',at,'Write #[derive(Debug)] above its definition.')
  }
  switch(v.t){
   case 'int':return String(v.n)
   case 'flt':return prec!==undefined?v.n.toFixed(prec):float(v,true)
   case 'chr':return quote(v.s,"'")
   case 'String':return quote(v.s,'"')
   case 'vec':return wrap('[',v.a.map(c=>sub(c.v)),']')
   case 'tup':return !v.a.length?'()':v.a.length===1&&!pretty?'('+sub(v.a[0].v)+',)':wrap('(',v.a.map(c=>sub(c.v)),')')
   case 'map':return wrap('{',entries(v).map(([k,c])=>v.set?sub(k):sub(k)+': '+sub(c.v)),'}')
   case 'range':return (v.a?sub(v.a):'')+'..'+(v.inc?'=':'')+(v.b?sub(v.b):'')
   case 'struct':if(v.a)return wrap(v.name+'(',v.a.map(c=>sub(c.v)),')');{const f=Object.entries(v.f);return f.length?wrap(v.name+' {',f.map(([k,c])=>k+': '+sub(c.v)),'}',' '):v.name}
   case 'enum':if(v.a)return wrap(v.v+'(',v.a.map(c=>sub(c.v)),')');return v.f?wrap(v.v+' {',Object.entries(v.f).map(([k,c])=>k+': '+sub(c.v)),'}',' '):v.v
   case 'fault':return v.s
  }
  bad('A '+kindName(v)+' cannot be printed with {:?} [E0277]',at)
 }
 function display(v,at,prec,spec){
  v=deref(v)
  if(typeof v==='string')return prec===undefined?v:chars(v).slice(0,prec).join('');if(typeof v==='boolean')return String(v)
  if(v.t==='int')return String(v.n);if(v.t==='flt')return prec===undefined||!Number.isFinite(v.n)?float(v):fixed(v.n,prec);if(v.t==='chr')return v.s;if(v.t==='String')return prec===undefined?v.s:chars(v.s).slice(0,prec).join('');if(v.t==='fault')return v.text
  const m=methods.get(typeName(v))?.get('fmt@Display')
  if(m){const f={t:'fmt',s:'',spec};call(m,[{t:'ref',p:{v}},{t:'ref',m:true,p:{v:f}}],at);return f.s}
  bad('`'+kindName(v)+'` cannot be printed with {} because it does not implement `Display` [E0277]',at,'Try {:?} instead.')
 }
 // Rust rounds an exact half in a decimal expansion to the even digit. toFixed does so only by accident.
 function fixed(n,d){const s=n.toFixed(d);if(d>15)return s;const x=Math.abs(n)*10**d,f=Math.floor(x);if(x-f===.5&&x<2**52&&Number.isInteger(Math.abs(n)*2**20)){const e=f%2?f+1:f;return (n<0?'-':'')+(e/10**d).toFixed(d)}return s}
 function format(args,env,at){
  if(!args.length)return ''
  const first=args[0].e
  if(first.k!=='const'||typeof first.v!=='string')bad('format argument must be a string literal',at,'Try "{}" followed by the value.')
  const named={},values=[],spare=new Set()
  for(const a of args.slice(1)){const c=look(a.e,env);if(a.key)named[a.key]=c;else{spare.add(values.length);values.push(c)}}
  let next=0
  const arg=key=>{
   if(key===''){key=next++}
   if(/^\d+$/.test(key)){if(!(key in values))bad('The format string uses more values than it was given.',at,'It asks for value '+(+key+1)+' but there '+(values.length===1?'is 1.':'are '+values.length+'.'));spare.delete(+key);return values[key]}
   return named[key]||{v:look({k:'path',path:[key],line:at},env).v}
  }
  const result=first.v.replace(/\{\{|\}\}|\{([^{}:]*)(?::([^{}]*))?\}|[{}]/g,(m,key,spec)=>{
   if(m==='{{')return '{';if(m==='}}')return '}'
   if(m==='{'||m==='}')bad('invalid format string: a brace has no partner',at,'Write {{ or }} to print a brace.')
   const v=arg((key||'').trim()).v
   const f=/^(?:(.)?([<^>]))?([+])?(#)?(0)?(\d+|\w+\$)?(?:\.(\d+|\w+\$))?(\?|x|X|b|o|e)?$/u.exec(spec||'')
   if(!f)bad('unknown format `'+spec+'`',at)
   const size=s=>s===undefined?undefined:s.endsWith('$')?Number(deref(arg(s.slice(0,-1)).v).n):+s
   const width=size(f[6]),prec=size(f[7]),plain=deref(v)
   let s=f[8]==='?'?debug(v,!!f[4],at,prec):f[8]?radix(plain,f[8],!!f[4],at,prec):display(v,at,prec)
   if(f[3]&&(plain.t==='int'||plain.t==='flt')&&!s.startsWith('-'))s='+'+s
   const pad=(width||0)-chars(s).length
   if(pad>0){
    const numeric=plain.t==='int'||plain.t==='flt'
    if(f[5]&&numeric){const m=/^([+-]?(?:0[xbo])?)(.*)$/.exec(s);s=m[1]+'0'.repeat(pad)+m[2]}
    else{const side=f[2]||(numeric?'>':'<'),fill=f[1]||' ',l=side==='>'?pad:side==='^'?Math.floor(pad/2):0;s=fill.repeat(l)+s+fill.repeat(pad-l)}
   }
   return s
  })
  if(spare.size)bad('argument never used',at,'Add {} to the string for each value.')
  return result
 }
 const radix=(v,k,alt,at,prec)=>{
  if(k==='e')return v.t==='flt'||v.t==='int'?Number(v.n).toExponential(prec).replace('e+','e'):bad('{:e} needs a number',at)
  if(v.t!=='int')bad('This format needs an integer [E0277]',at)
  let n=v.n;if(n<0n)n+=1n<<BigInt(bitsOf(v.w||'i32'))
  const s=n.toString({x:16,X:16,b:2,o:8}[k]);return (alt?{x:'0x',X:'0x',b:'0b',o:'0o'}[k]:'')+(k==='X'?s.toUpperCase():s)
 }

 // Numbers
 function whole(n,w,at,what='arithmetic operation'){
  const [lo,hi]=limits[w||'i32']
  if(n<lo||n>hi){if(!w)bad('This number no longer fits in i32, the type Rust chooses when you do not name one.',at,'Give the variable a larger type, as in let mut total: u64 = 1.');panic(what,at)}
  return mk(n,w)
 }
 const resolve=ty=>ty&&alias.has(ty.n)?resolve(alias.get(ty.n)):ty
 // Give an untyped number its type, and refuse a value of another type.
 function fit(v,ty,at,g=[]){
  ty=resolve(ty)
  if(!ty||ty.n==='_'||ty.n==='dyn'||ty.n==='!'||g.includes(ty.n)||ty.n==='Self')return v
  const wrong=()=>bad('mismatched types: expected `'+shownType(ty)+'`, found `'+kindName(v)+'` [E0308]',at,ty.n==='String'&&typeof v==='string'?'Add .to_string() to the text.':limits[ty.n]&&v.t==='int'||ty.n==='f64'&&(v.t==='int'||v.t==='flt')?'Convert it with `as '+ty.n+'`.':'')
  if(ty.n==='Box'||ty.n==='Rc')return fit(v,ty.a[0],at,g)
  if(ty.n==='&'){
   const e=resolve(ty.a[0])
   if(e.n==='str'){if(typeof v==='string')return v;if(v.t==='ref'&&text(v)!==null&&deref(v).t!=='chr')return v;return wrong()}
   if(v.t!=='ref'){if(typeof v==='string'&&(g.includes(e.n)||e.n==='dyn'))return v;return wrong()}
   if(ty.m&&!v.m)return wrong()
   const inner=v.p.v;if(inner.t==='int'&&!inner.w&&limits[e.n])v.p.v=fit(inner,e,at)
   else if(inner.t!=='ref'&&e.n!=='slice')fit(inner,e,at,g)
   return v
  }
  if(limits[ty.n]){if(v.t!=='int')return wrong();if(v.w&&v.w!==ty.n)return wrong();if(v.w)return v;const [lo,hi]=limits[ty.n];if(v.n<lo||v.n>hi)bad('literal out of range for `'+ty.n+'`',at);return mk(v.n,ty.n)}
  if(ty.n==='f64'||ty.n==='f32'){if(v.t!=='flt')return wrong();return v.w===ty.n?v:fl(v.n,ty.n)}
  if(ty.n==='bool')return typeof v==='boolean'?v:wrong()
  if(ty.n==='char')return v.t==='chr'?v:wrong()
  if(ty.n==='String')return v.t==='String'?v:wrong()
  if(ty.n==='()'){if(v.t!=='tup'||v.a.length!==ty.a.length)return wrong();v.a.length&&v.a.forEach((c,i)=>c.v=fit(c.v,ty.a[i],at,g));return v}
  if(['Vec','VecDeque','array','slice'].includes(ty.n)){if(v.t!=='vec'||(ty.n[0]==='V')===!!v.fixed&&ty.n!=='slice'||(ty.n==='VecDeque')!==!!v.queue&&ty.n[0]==='V')return wrong();v.of=ty.a[0];const e=resolve(ty.a[0]);if(v.loose&&e&&e.n!=='&')v.a.forEach(c=>{if(isCopy(deref(c.v)))c.v=clone(deref(c.v))});if(e)for(const c of v.a)c.v=fit(c.v,e,at,g);return v}
  if(ty.n==='Option'||ty.n==='Result'){if(v.t!=='enum'||v.e!==ty.n)return wrong();if(v.a){const e=v.v==='Err'?ty.a[1]:ty.a[0];if(e&&v.a[0].v.t!=='fault')v.a[0].v=fit(v.a[0].v,e,at,g)}return v}
  if(types.has(ty.n)&&typeName(v)!==ty.n)return wrong()
  if(v.t==='map'&&ty.a.length){v.of=ty.a;for(const e of v.m.values()){e[0]=fit(e[0],ty.a[0],at,g);if(ty.a[1])e[1].v=fit(e[1].v,ty.a[1],at,g)}}
  return v
 }
 const shownType=ty=>ty.n==='&'?'&'+(ty.m?'mut ':'')+shownType(ty.a[0]):ty.n==='()'?'('+ty.a.map(shownType).join(', ')+')':ty.n==='array'||ty.n==='slice'?'['+shownType(ty.a[0])+']':ty.n+(ty.a.length?'<'+ty.a.map(shownType).join(', ')+'>':'')
 const operators={'+':'add','-':'sub','*':'mul','/':'div','%':'rem'}
 function math(op,a,b,at){
  a=deref(a);b=deref(b)
  if(a.t==='String'&&op==='+'){const s=text(b);if(s===null||b.t==='chr')bad('mismatched types: expected `&str` [E0308]',at);return str(a.s+s)}
  if(typeof a==='string'&&op==='+')bad('cannot add to a `&str` [E0369]',at,'Start with a String, as in a.to_string() + b, or use format!.')
  if((a.t==='struct'||a.t==='enum')&&operators[op]){const m=methods.get(typeName(a))?.get(operators[op]);if(m)return call(m,[a,b],at)}
  if(typeof a==='boolean'&&typeof b==='boolean'&&'&|^'.includes(op))return op==='&'?a&&b:op==='|'?a||b:a!==b
  if(a.t==='flt'&&b.t==='flt'){
   if(a.w!==b.w&&a.w!=='f32'&&b.w!=='f32')bad('mismatched types',at)
   const x=a.n,y=b.n,w=a.w==='f32'||b.w==='f32'?'f32':'f64'
   if('+-*/%'.includes(op))return fl(op==='+'?x+y:op==='-'?x-y:op==='*'?x*y:op==='/'?x/y:x%y,w)
  }
  if(a.t==='int'&&b.t==='int'){
   const x=a.n,y=b.n
   if(op==='<<'||op==='>>'){const w=a.w||'i32',bits=BigInt(bitsOf(w));if(y<0n||y>=bits)panic('attempt to shift '+(op==='<<'?'left':'right')+' with overflow',at);return mk(op==='>>'?x>>y:w[0]==='u'?BigInt.asUintN(Number(bits),x<<y):BigInt.asIntN(Number(bits),x<<y),a.w)}
   if(a.w&&b.w&&a.w!==b.w)bad('mismatched types: `'+a.w+'` and `'+b.w+'` cannot be combined [E0308]',at,'Convert one of them with `as`.')
   const w=a.w||b.w
   if((op==='/'||op==='%')&&y===0n)panic(op==='/'?'attempt to divide by zero':'attempt to calculate the remainder with a divisor of zero',at)
   const n=op==='+'?x+y:op==='-'?x-y:op==='*'?x*y:op==='/'?x/y:op==='%'?x%y:op==='&'?x&y:op==='|'?x|y:x^y
   return whole(n,w,at,'attempt to '+({'+':'add','-':'subtract','*':'multiply','/':'divide'}[op]||'calculate')+' with overflow')
  }
  bad('cannot apply `'+op+'` to `'+kindName(a)+'` and `'+kindName(b)+'` [E0277]',at,a.t==='int'&&b.t==='flt'||a.t==='flt'&&b.t==='int'?'Rust does not mix integers and decimals. Convert one with `as f64`, or write 2.0 in place of 2.':'')
 }
 function compare(a,b,at){
  a=deref(a);b=deref(b)
  const s=text(a),r=text(b)
  if(s!==null&&r!==null&&(a.t==='chr')===(b.t==='chr')){const x=chars(s),y=chars(r);for(let i=0;i<Math.min(x.length,y.length);i++){const d=x[i].codePointAt(0)-y[i].codePointAt(0);if(d)return Math.sign(d)}return Math.sign(x.length-y.length)}
  if(typeof a==='boolean'&&typeof b==='boolean')return a-b
  if(a.t===b.t&&(a.t==='int'||a.t==='flt')){if(a.t==='int'&&a.w&&b.w&&a.w!==b.w)bad('mismatched types: `'+a.w+'` and `'+b.w+'` cannot be compared [E0308]',at,'Convert one of them with `as`.');return a.n<b.n?-1:a.n>b.n?1:a.n==b.n?0:NaN}
  if(a.t==='vec'&&b.t==='vec'||a.t==='tup'&&b.t==='tup'){for(let i=0;i<Math.min(a.a.length,b.a.length);i++){const d=compare(a.a[i].v,b.a[i].v,at);if(d)return d}return Math.sign(a.a.length-b.a.length)}
  if((a.t==='struct'||a.t==='enum')&&typeName(a)===typeName(b)){
   const n=typeName(a),m=methods.get(n)?.get('cmp')||methods.get(n)?.get('partial_cmp')
   if(m){let r=call(m,[{t:'ref',p:{v:a}},{t:'ref',p:{v:b}}],at);if(r.e==='Option')r=r.a[0].v;return {Less:-1,Equal:0,Greater:1}[r.v]}
   const d=types.get(n);if(d&&!d.derive.includes('PartialOrd'))bad('binary operation `<` cannot be applied to type `'+n+'` [E0369]',at,'Write #[derive(PartialEq, PartialOrd)] above its definition.')
   if(a.t==='enum'){const order=d?d.v.map(v=>v.n):n==='Option'?['None','Some']:['Ok','Err'],i=order.indexOf(a.v)-order.indexOf(b.v);if(i)return Math.sign(i)}
   const x=Object.values(a.a||a.f||{}),y=Object.values(b.a||b.f||{});for(let i=0;i<x.length;i++){const d=compare(x[i].v,y[i].v,at);if(d)return d}return 0
  }
  bad('`'+kindName(a)+'` and `'+kindName(b)+'` cannot be compared [E0308]',at)
 }
 function equal(a,b,at){
  a=deref(a);b=deref(b)
  if((a.t==='struct'||a.t==='enum')&&typeName(a)===typeName(b)){
   const n=typeName(a),m=methods.get(n)?.get('eq');if(m)return call(m,[{t:'ref',p:{v:a}},{t:'ref',p:{v:b}}],at)
   const d=types.get(n);if(d&&!d.derive.includes('PartialEq'))bad('binary operation `==` cannot be applied to type `'+n+'` [E0369]',at,'Write #[derive(PartialEq)] above its definition.')
   if(a.t==='enum'&&a.v!==b.v)return false
   const x=Object.values(a.a||a.f||{}),y=Object.values(b.a||b.f||{});return x.every((c,i)=>equal(c.v,y[i].v,at))
  }
  if(a.t==='vec'&&b.t==='vec'||a.t==='tup'&&b.t==='tup')return a.a.length===b.a.length&&a.a.every((c,i)=>equal(c.v,b.a[i].v,at))
  if(a.t==='map'&&b.t==='map')return a.m.size===b.m.size&&[...a.m].every(([k,[,c]])=>b.m.has(k)&&(a.set||equal(c.v,b.m.get(k)[1].v,at)))
  if(a.t==='range'||a.t==='fn')bad('These values cannot be compared.',at)
  return compare(a,b,at)===0
 }
 const keyOf=(v,at)=>{v=deref(v);return typeof v==='string'||v.t==='String'?'s'+text(v):v.t==='int'?'i'+v.n:v.t==='flt'?bad('`f64` cannot be a key, because it does not implement `Eq` [E0277]',at):v.t==='struct'||v.t==='enum'?typeName(v)+(v.v||'')+Object.values(v.a||v.f||{}).map(c=>keyOf(c.v,at)).join('|'):v.a?'('+v.a.map(c=>keyOf(c.v,at)).join(',')+')':typeof v+(v.s||v)}

 // Names
 const scope=(up,extra)=>({up,vars:new Map(),g:up?.g||[],self:up?.self,ret:up?.ret,...extra})
 const find=(env,n)=>{for(let e=env;e;e=e.up)if(e.vars.has(n))return e.vars.get(n)}
 const bind=(env,n,v,m)=>env.vars.set(n,{v,m,n})
 const near=(n,pool)=>{const d=(a,b)=>{const r=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let last=r[0];r[0]=i;for(let j=1;j<=b.length;j++){const old=r[j];r[j]=Math.min(r[j]+1,r[j-1]+1,last+(a[i-1]!==b[j-1]));last=old}}return r[b.length]};const best=pool.map(x=>[d(n,x),x]).sort((a,b)=>a[0]-b[0])[0];return best&&best[0]<=Math.max(1,n.length/3)?'Did you mean `'+best[1]+'`?':''}
 const usable=(c,at)=>{if(c.moved)bad('borrow of moved value: `'+c.n+'` [E0382]',at,'Its value moved away on line '+c.moved+'. Borrow it there with &, or call .clone().');if(c.v===undefined)bad('used binding `'+c.n+'` isn\'t initialized [E0381]',at);return c}
 // A place is a box that holds a value. Every variable, field and element is one.
 function look(e,env){
  switch(e.k){
   case 'paren':return look(e.a,env)
   case 'path':{
    if(e.path.length===1){
     const c=find(env,e.path[0]);if(c)return usable(c,e.line)
    }
    return {v:value(e,env),m:true}
   }
   case 'field':{
    const base=look(e.a,env);let v=base.v,m=base.m;while(v.t==='ref'){m=v.m;v=v.p.v}
    const c=/^\d/.test(e.n)?v.a?.[e.n]:v.f?.[e.n]
    if(!c)bad('no field `'+e.n+'` on type `'+kindName(v)+'` [E0609]',e.line,v.f?near(e.n,Object.keys(v.f)):'')
    usable(c,e.line);c.n??=e.n;return {get v(){return c.v},set v(x){c.v=x;c.moved=0},m,cell:c}
   }
   case 'index':{
    const base=look(e.a,env);let v=base.v,m=base.m;while(v.t==='ref'){m=v.m;v=v.p.v}
    let i=deref(value(e.i,env))
    if(v.t==='map'){const c=v.m.get(keyOf(i,e.line));if(!c)panic('key not found in map',e.line);return {v:c[1].v}}
    if(i.t==='range')return {v:slice(v,i,e.line),m}
    if(v.t!=='vec')bad('cannot index into a value of type `'+kindName(v)+'` [E0608]',e.line,text(v)!==null?'Use .chars().nth(i) to reach a character.':'')
    if(i.t!=='int'||i.w&&i.w!=='usize')bad('the type `['+(v.a[0]?kindName(v.a[0].v):'_')+']` cannot be indexed by `'+kindName(i)+'` [E0277]',e.line,'Use a usize, for example with `as usize`.')
    const c=v.a[Number(i.n)];if(!c)panic('index out of bounds: the len is '+v.a.length+' but the index is '+i.n,e.line)
    return {get v(){return c.v},set v(x){c.v=x},m,cell:c,item:true}
   }
   case 'deref':{const v=look(e.a,env).v;if(v.t!=='ref'){if(typeof v==='object'&&v.t!=='int')return {v,m:true};bad('type `'+kindName(v)+'` cannot be dereferenced [E0614]',e.line)}const p=v.p;return {get v(){return p.v},set v(x){p.v=x},m:v.m,deref:true}}
   default:return {v:value(e,env),m:true,temp:true}
  }
 }
 function slice(v,r,at){
  const s=text(v),bytes=s!==null?new TextEncoder().encode(s):null,n=bytes?bytes.length:v.a.length
  const a=r.a?Number(r.a.n):0,b=r.b?Number(r.b.n)+(r.inc?1:0):n
  if(a>b)panic('slice index starts at '+a+' but ends at '+b,at)
  if(b>n)panic('range end index '+b+' out of range for slice of length '+n,at)
  if(bytes){const cut=new TextDecoder().decode(bytes.slice(a,b));if(cut.includes('\ufffd'))panic('byte index is not a char boundary',at);return cut}
  return {t:'vec',fixed:true,a:v.a.slice(a,b)}
 }
 const take=(c,e)=>{ // Read a place by value. Values that are not Copy move out of it.
  const v=c.v
  if(isCopy(v))return clone(v)
  const spot=c.cell||c
  if(c.temp)return v
  if(c.item)bad('cannot move out of an index [E0507]',e.line,'Borrow it with &, or call .clone().')
  if(c.deref)bad('cannot move out of a borrow [E0507]',e.line,'Call .clone() to make a copy.')
  if('n' in spot)spot.moved=e.line
  return v
 }
 const rootName=e=>e.k==='path'?e.path[0]:e.a?rootName(e.a):'value'
 const mustMut=(c,e,what)=>{if(!c.m)bad('cannot '+what+' `'+rootName(e)+'` as mutable [E0596]',e.line,'Declare it with `let mut '+rootName(e)+'`, or borrow it with &mut.')}

 // Patterns return true and add names to the scope when they fit.
 function fits(q,c,env,by){
  const v=deref(c.v);if(c.v.t==='ref')by=c.v.m?'mut':'ref'
  const kid=x=>by?x:x
  switch(q.k){
   case 'wild':case 'rest':return true
   case 'bind':{
    const con=consts.get(q.n);if(con&&!q.p)return equal(con.v,c.v)
    if(q.p&&!fits(q.p,c,env,by))return false
    const whole=c.v.t==='ref'?c.v:by?{t:'ref',m:by==='mut',p:c}:isCopy(c.v)?clone(c.v):c.v
    bind(env,q.n,whole,q.m);return true
   }
   case 'deref':return fits(q.p,{v:deref(c.v)},env)
   case 'lit':{const x=q.v;if(typeof v!==typeof x&&!(typeof x==='string'&&text(v)!==null)||x.t&&x.t!==v.t)bad('mismatched types: this pattern does not suit a `'+kindName(v)+'` [E0308]',q.line);return equal(v,x)}
   case 'range':{const at=x=>x.e?value(x.e,env):x.v;return (!q.a||compare(v,at(q.a))>=0)&&(!q.b||(q.inc?compare(v,at(q.b))<=0:compare(v,at(q.b))<0))}
   case 'or':return q.a.some(x=>fits(x,c,env,by))
   case 'tup':case 'arr':{
    if(!v.a)bad('mismatched types: a pattern with parts cannot fit a `'+kindName(v)+'` [E0308]',q.line)
    return parts(q.a,v.a,env,by,q)
   }
   case 'enum':case 'rec':{
    const n=q.path.at(-1)
    if(v.t==='struct'){if(q.k==='enum')return q.a?parts(q.a,v.a,env,by,q):true;return q.f.every(([k,x])=>fits(x,v.f[k]||bad('struct `'+v.name+'` has no field `'+k+'` [E0026]',q.line),env,by))}
    if(q.k==='enum'&&!q.a&&q.path.length===1&&consts.has(n))return equal(consts.get(n).v,v)
    if((v.t==='int'||v.t==='flt')&&q.k==='enum'&&!q.a&&q.path.length>1)return equal(value({k:'path',path:q.path,line:q.line},env),v)
    if(v.t!=='enum')bad('mismatched types: `'+q.path.join('::')+'` does not fit a `'+kindName(v)+'` [E0308]',q.line)
    const d=types.get(v.e);if(d&&!d.v.some(x=>x.n===n)||!d&&!['Some','None','Ok','Err','Less','Equal','Greater'].includes(n))bad('no variant named `'+n+'` found for enum `'+v.e+'` [E0599]',q.line)
    if(v.v!==n)return false
    if(q.k==='rec')return q.f.every(([k,x])=>fits(x,v.f?.[k]||bad('variant `'+n+'` has no field `'+k+'` [E0026]',q.line),env,by))
    if(!q.a){if(v.a)bad('expected a pattern with contents for `'+n+'` [E0532]',q.line,'Write '+n+'(..) or name the contents.');return true}
    return parts(q.a,v.a||[],env,by,q)
   }
  }
 }
 function parts(ps,cs,env,by,q){
  const r=ps.findIndex(x=>x.k==='rest'||x.k==='bind'&&x.p?.k==='rest')
  if(r<0){if(ps.length!==cs.length){if(q.k==='arr')return false;bad('this pattern has '+ps.length+' parts, but the value has '+cs.length+' [E0308]',q.line)}return ps.every((x,i)=>fits(x,cs[i],env,by))}
  const after=ps.length-r-1;if(cs.length<ps.length-1)return false
  if(ps[r].k==='bind')bind(env,ps[r].n,{t:'vec',fixed:true,a:cs.slice(r,cs.length-after)},false)
  return ps.slice(0,r).every((x,i)=>fits(x,cs[i],env,by))&&ps.slice(r+1).every((x,i)=>fits(x,cs[cs.length-after+i],env,by))
 }

 class Leave{constructor(k,label,v){this.k=k;this.label=label;this.v=v}}
 function call(f,args,at,ty){
  f=deref(f)
  if(f.native)return f.native(args,at)
  if(!f.ps)bad('expected a function, found `'+kindName(f)+'` [E0618]',at)
  const ps=f.self?[[{k:'bind',n:'self',m:f.self.m&&!f.self.ref},null],...f.ps]:f.ps
  if(args.length!==ps.length)bad('this function takes '+(ps.length-(f.self?1:0))+' argument'+(ps.length-(f.self?1:0)===1?'':'s')+' but '+(args.length-(f.self?1:0))+' '+(args.length-(f.self?1:0)===1?'was':'were')+' supplied [E0061]',at)
  if(++depth>1200){depth=0;panic('thread main has overflowed its stack. A function may be calling itself without end.',at)}
  const env=scope(f.env||null,{g:[...(f.env?.g||[]),...(f.g||[])],self:f.owner||f.env?.self,ret:f.ret})
  ps.forEach(([q,t],i)=>{if(!fits(q,{v:t?fit(args[i],t,at,env.g):args[i]},env))bad('refutable pattern in function argument [E0005]',at)})
  let v
  try{v=value(f.e,env,f.ret)}catch(x){if(!(x instanceof Leave)||x.k!=='return')throw x;v=x.v}
  depth--
  if(f.ret)return fit(v,f.ret,f.e.tail?.line||f.line||at,env.g)
  if(f.k==='fndef'&&v.t==='tup'&&!v.a.length)return unit
  if(f.k==='fndef')bad('mismatched types: `'+f.n+'` has no return type but gives back a `'+kindName(v)+'` [E0308]',f.e.tail?.line||at,'Add -> and a type to the function, or end the last line with a semicolon.')
  return v
 }
 const truth=(v,at)=>{v=deref(v);if(typeof v!=='boolean')bad('mismatched types: expected `bool`, found `'+kindName(v)+'` [E0308]',at);return v}
 const loopBody=(e,env)=>{ // true means leave the loop
  try{value(e.b,env)}catch(x){
   if(!(x instanceof Leave)||x.k==='return'||x.label&&x.label!==e.label)throw x
   if(x.k==='break')return x
  }
 }
 function value(e,env,want){
  tick()
  switch(e.k){
   case 'const':return e.v
   case 'paren':return value(e.a,env,want)
   case 'path':{
    // A &mut reference that goes where a &mut is wanted is borrowed again and does not move.
    if(e.path.length===1){const c=find(env,e.path[0]);if(c){usable(c,e.line);return want?.n==='&'&&c.v?.t==='ref'?c.v:take(c,e)}}
    return named(e,env,want)
   }
   case 'field':{const c=look(e,env);return take(c,e)}
   case 'index':case 'deref':return take(look(e,env),e)
   case 'ref':{const c=look(e.a,env);if(e.m)mustMut(c,e.a,'borrow');if(typeof c.v==='string'&&c.temp)return c.v;return {t:'ref',m:!!e.m,p:c.cell||c}}
   case 'neg':{const v=deref(value(e.a,env,want));if(v.t==='flt')return fl(-v.n,v.w);if(v.t==='int'){if(v.w&&v.w[0]==='u')bad('cannot apply unary operator `-` to type `'+v.w+'` [E0600]',e.line);return whole(-v.n,v.w,e.line,'attempt to negate with overflow')}const m=methods.get(typeName(v))?.get('neg');if(m)return call(m,[v],e.line);bad('cannot apply unary operator `-` to `'+kindName(v)+'` [E0600]',e.line)}
   case 'not':{const v=deref(value(e.a,env));if(typeof v==='boolean')return !v;if(v.t==='int'){const w=v.w||'i32';return mk(w[0]==='u'?limits[w][1]-v.n:-v.n-1n,v.w)}bad('cannot apply unary operator `!` to `'+kindName(v)+'` [E0600]',e.line)}
   case 'bin':{
    if(e.op==='&&')return truth(value(e.a,env),e.line)&&truth(value(e.b,env),e.line)
    if(e.op==='||')return truth(value(e.a,env),e.line)||truth(value(e.b,env),e.line)
    if(levels[2].includes(e.op)){const a=look(e.a,env).v,b=look(e.b,env).v;if(e.op==='==')return equal(a,b,e.line);if(e.op==='!=')return !equal(a,b,e.line);const c=compare(a,b,e.line);return e.op==='<'?c<0:e.op==='>'?c>0:e.op==='<='?c<=0:c>=0}
    return math(e.op,value(e.a,env,want),value(e.b,env,want),e.line)
   }
   case 'as':{
    const v=deref(value(e.a,env)),w=resolve(e.ty).n
    if(limits[w]){const n=v.t==='int'?v.n:v.t==='chr'?BigInt(v.s.codePointAt(0)):typeof v==='boolean'?BigInt(v):v.t==='enum'&&types.has(v.e)?BigInt(v.disc):v.t==='flt'?(()=>{const [lo,hi]=limits[w];return Number.isNaN(v.n)?0n:v.n>=Number(hi)?hi:v.n<=Number(lo)?lo:BigInt(Math.trunc(v.n))})():bad('casting `'+kindName(v)+'` as `'+w+'` is invalid [E0606]',e.line);return mk(w[0]==='u'?BigInt.asUintN(bitsOf(w),n):BigInt.asIntN(bitsOf(w),n),w)}
    if(w==='f64'||w==='f32'){if(v.t!=='int'&&v.t!=='flt')bad('casting `'+kindName(v)+'` as `'+w+'` is invalid [E0606]',e.line);return fl(Number(v.n),w)}
    if(w==='char'&&v.t==='int'&&(!v.w||v.w==='u8'))return ch(String.fromCodePoint(Number(v.n)))
    bad('casting `'+kindName(v)+'` as `'+w+'` is not supported [E0605]',e.line)
   }
   case 'tup':{const w=resolve(want);return e.a.length?{t:'tup',a:seq(e.a.map((x,i)=>value(x,env,w?.a?.[i])))}:unit}
   case 'list':{const a=e.a.map(x=>value(x,env,resolve(want)?.a?.[0]));same(a,e.line);return {t:'vec',fixed:!e.vec,a:seq(a)}}
   case 'fill':{const v=value(e.a,env,resolve(want)?.a?.[0]),n=Number(deref(value(e.b,env)).n);if(n>5e6)panic('This list is too long for the page.',e.line);return {t:'vec',fixed:!e.vec,a:Array.from({length:n},()=>({v:clone(v)}))}}
   case 'range':{const a=e.a&&deref(value(e.a,env)),b=e.b&&deref(value(e.b,env));let x=a,y=b;if(a&&b&&a.t==='int'&&b.t==='int'){if(a.w&&b.w&&a.w!==b.w)bad('mismatched types: `'+a.w+'` and `'+b.w+'` cannot form a range [E0308]',e.line);const w=a.w||b.w;x=mk(a.n,w);y=mk(b.n,w)}return {t:'range',a:x,b:y,inc:e.inc}}
   case 'rec':return record(e,env)
   case 'fn':return {t:'fn',ps:e.ps,ret:e.ret,e:e.e,env,line:e.line}
   case 'block':{
    const inner=scope(env);inner.g=env.g
    if(e.items.length)declare(e.items,inner)
    for(const s of e.s){
     if(s.k==='semi'){value(s.e,inner);continue}
     if(!s.e){bind(inner,s.p.n,undefined,true);continue}
     let v=value(s.e,inner,s.ty);if(s.ty)v=fit(v,s.ty,s.line,env.g)
     if(!fits(s.p,{v},inner)){if(s.other){value(s.other,inner);bad('`else` clause of `let...else` does not diverge [E0308]',s.line)}bad('refutable pattern in local binding [E0005]',s.line,'Use `if let` or `match`.')}
    }
    return e.tail?value(e.tail,inner,want):unit
   }
   case 'islet':return fits(e.p,refable(e.e,env),env)
   case 'if':{const inner=scope(env);if(truth(value(e.c,inner),e.line))return value(e.a,inner,want);return e.b?value(e.b,env,want):unit}
   case 'match':{
    const c=refable(e.e,env)
    for(const arm of e.arms){const inner=scope(env);if(fits(arm.p,c,inner)&&(!arm.g||truth(value(arm.g,inner),e.line)))return value(arm.e,inner,want)}
    bad('non-exhaustive patterns: `'+debugSafe(c.v)+'` not covered [E0004]',e.line,'Add an arm for it, or a last arm that begins with _.')
   }
   case 'matches':{const inner=scope(env);return fits(e.p,refable(e.e,env),inner)&&(!e.g||truth(value(e.g,inner),e.line))}
   case 'while':for(;;){tick();const inner=scope(env);if(!truth(value(e.c,inner),e.line))return unit;if(loopBody(e,inner))return unit}
   case 'loop':for(;;){tick();const x=loopBody(e,scope(env));if(x)return x.v||unit}
   case 'for':{const it=toIter(value(e.e,env),e.line);let v;while((v=it.next())!==undefined){tick();const inner=scope(env);if(!fits(e.p,{v},inner))bad('refutable pattern in `for` loop binding [E0005]',e.line);if(loopBody(e,inner))break}return unit}
   case 'return':throw new Leave('return',null,e.e?value(e.e,env,retOf(env)):unit)
   case 'break':throw new Leave('break',e.label,e.e?value(e.e,env):null)
   case 'continue':throw new Leave('continue',e.label)
   case 'try':{const w=want&&{n:'Result',a:[want]},v=value(e.a,env,w);if(v.t!=='enum'||!['Option','Result'].includes(v.e))bad('the `?` operator can only be applied to a Result or an Option [E0277]',e.line);if(v.v==='Some'||v.v==='Ok')return v.a[0].v;let r=v;const to=resolve(retOf(env))?.a?.[1];if(v.v==='Err'&&to){const m=methods.get(to.n)?.get('from');if(m&&typeName(v.a[0].v)!==to.n)r=err(call(m,[v.a[0].v],e.line))}throw new Leave('return',null,r)}
   case 'set':{
    if(e.a.k==='path'&&e.a.path[0]==='_'){value(e.b,env);return unit}
    if(e.a.k==='tup'&&e.op==='='){const v=value(e.b,env);e.a.a.forEach((x,i)=>{look(x,env).v=v.a[i].v});return unit}
    const own=e.a.k==='path'&&find(env,e.a.path[0]),fresh=own&&(own.v===undefined||own.moved)
    const b=value(e.b,env,own&&own.v&&own.v.t==='int'&&own.v.w?{n:own.v.w,a:[]}:null)
    if(own&&e.op==='='){
     if(!own.m)bad('cannot assign twice to immutable variable `'+own.n+'` [E0384]',e.line,'Declare it with `let mut '+own.n+'`.')
     if(fresh){own.v=b;own.moved=0;return unit}
    }
    const c=look(e.a,env);if(!c.m)bad(own?'cannot assign twice to immutable variable `'+own.n+'` [E0384]':'cannot assign through `'+rootName(e.a)+'`, which is not mutable [E0594]',e.line,'Declare it with `let mut '+rootName(e.a)+'`, or borrow it with &mut.')
    if(e.op!=='='){
     const old=c.v;if(old.t==='ref'&&e.a.k!=='deref')bad('binary assignment operation `'+e.op+'` cannot be applied to type `'+kindName(old)+'` [E0368]',e.line,'Write *'+rootName(e.a)+' to reach the value behind the reference.')
     const m=(old.t==='struct')&&methods.get(old.name)?.get(operators[e.op[0]]+'_assign');if(m){call(m,[{t:'ref',m:true,p:c},b],e.line);return unit}
     if(old.t==='String'&&e.op==='+='){const s=text(b);if(s===null||b.t==='String')bad('mismatched types: expected `&str`, found `'+kindName(b)+'` [E0308]',e.line,'Borrow it with &.');old.s+=s;return unit}
     c.v=math(e.op.slice(0,-1),old,b,e.line)
    }else{const old=c.v;c.v=old.t==='int'&&b.t==='int'?math('+',mk(0n,old.w),b,e.line):old.t!=='enum'&&(typeof old!==typeof b||old.t!==b.t)?bad('mismatched types: expected `'+kindName(old)+'`, found `'+kindName(b)+'` [E0308]',e.line):b}
    return unit
   }
   case 'call':return invoke(e,env,want)
   case 'call.':return method(e,env,want)
   case 'mac':return macroCall(e,env)
  }
  lacks('This expression',e.line)
 }
 const retOf=env=>env.ret
 const debugSafe=v=>{try{return debug(v)}catch{return kindName(deref(v))}}
 // A match on a variable borrows it, unless the variable holds the only copy and the arm needs it.
 const refable=(e,env)=>{if(['path','field','index','deref','paren'].includes(e.k)){const c=look(e,env);return {v:c.v.t==='ref'?c.v:c.v,m:c.m}}return {v:value(e,env)}}
 const same=(a,at)=>{for(const x of a.slice(1)){if(typeof x!==typeof a[0]||x.t!==a[0].t)bad('mismatched types: a list holds values of one type, but this one mixes `'+kindName(a[0])+'` and `'+kindName(x)+'` [E0308]',at)}const w=a.find(x=>x.t==='int'&&x.w);if(w)a.forEach((x,i)=>{if(!x.w)a[i]=mk(x.n,w.w)})}
 function named(e,env,want){
  let path=e.path;const n=path.at(-1)
  if(path.length===1&&uses.length&&!types.has(n)){const u=uses.find(([from,names])=>types.get(from)?.k==='enum'&&types.get(from).v.some(v=>v.n===n)&&(names.includes(n)||names.includes('*')));if(u)path=[u[0],n]}
  if(path.length===1){
   if(fns.has(n)||env.fns?.has(n))return fns.get(n)
   if(consts.has(n))return clone(consts.get(n).v)
   if(n==='None')return none()
   if(['Some','Ok','Err'].includes(n))return {t:'fn',native:a=>n==='Some'?some(a[0]):n==='Ok'?ok(a[0]):err(a[0])}
   if(types.get(n)?.k==='struct'){const d=types.get(n);if(d.tup)return {t:'fn',wants:d.tup,native:(a,at)=>({t:'struct',name:n,a:seq(a.map((v,i)=>fit(v,d.tup[i],at)))})};if(!d.f)return {t:'struct',name:n,f:{}}}
   if(n==='self'){bad('expected value, found module `self` [E0424]',e.line,'Give the method a &self parameter.')}
   const pool=[...fns.keys(),...consts.keys()];for(let s=env;s;s=s.up)pool.push(...s.vars.keys())
   bad('cannot find '+(/^[A-Z]/.test(n)?'type or value':'value')+' `'+n+'` in this scope [E0425]',e.line,near(n,pool))
  }
  let owner=path.at(-2);if(owner==='Self')owner=env.self
  owner=resolve({n:owner,a:[]}).n
  const d=types.get(owner)
  if(d?.k==='enum'){
   const v=d.v.find(x=>x.n===n)
   if(v){const disc=d.v.indexOf(v);const num=v.disc?deref(value(v.disc,scope(null))).n:d.v.slice(0,disc).reduce((s,x)=>x.disc?deref(value(x.disc,scope(null))).n+1n:s+1n,0n);const make=(a,f)=>({...enumOf(owner,n,a,f),disc:num});return v.tup?{t:'fn',wants:v.tup,native:(a,at)=>{if(a.length!==v.tup.length)bad('this variant takes '+v.tup.length+' value'+(v.tup.length===1?'':'s')+' but '+a.length+' '+(a.length===1?'was':'were')+' supplied [E0061]',at);return make(a.map((x,i)=>fit(x,v.tup[i],at,env.g)))}}:make(null)}
  }
  const c=consts.get(owner+'::'+n);if(c)return clone(c.v)
  const m=methods.get(owner)?.get(n);if(m)return m
  if(limits[owner]){if(n==='MAX')return mk(limits[owner][1],owner);if(n==='MIN')return mk(limits[owner][0],owner)}
  if(path.includes('consts')||['f64','f32'].includes(owner)){const k={PI:Math.PI,E:Math.E,TAU:2*Math.PI,SQRT_2:Math.SQRT2,LN_2:Math.LN2,MAX:Number.MAX_VALUE,MIN:-Number.MAX_VALUE,INFINITY:Infinity,NEG_INFINITY:-Infinity,NAN:NaN,EPSILON:Number.EPSILON}[n];if(k!==undefined)return fl(k)}
  if(owner==='Ordering'&&['Less','Equal','Greater'].includes(n))return enumOf('Ordering',n)
  const made=builtin(owner,n,want);if(made)return {t:'fn',native:made}
  // A method named by its type, such as f64::max or char::is_alphabetic.
  if(limits[owner]||['f64','f32','char','str','bool','String','Vec','Option','Result','ToString','Iterator','Clone'].includes(owner)||traits.has(owner))return {t:'fn',native:(a,at)=>method({k:'call.',a:{k:'const',v:a[0],line:at},n,args:a.slice(1).map(v=>({k:'const',v,line:at})),line:at},env,want)}
  if(!d&&!['String','Vec','Option','Result','HashMap','HashSet','BTreeMap','BTreeSet','Box'].includes(owner)&&!limits[owner]){if(owner==='Default')bad('type annotations needed [E0790]',e.line,'Name the type, as in let x: i32 = Default::default();');if(['Rc','Arc','RefCell','Cell','Mutex','thread','io','fs','env','time','Instant','BinaryHeap'].includes(owner)||path.includes('std'))lacks('`'+path.join('::')+'`',e.line);bad('failed to resolve: use of undeclared type `'+owner+'` [E0433]',e.line,near(owner,[...types.keys()]))}
  if(d||methods.has(owner))bad('no function or associated item named `'+n+'` found for `'+owner+'` [E0599]',e.line,near(n,[...(methods.get(owner)?.keys()||[]),...(d?.v||[]).map(v=>v.n)]))
  lacks('`'+path.join('::')+'`',e.line)
 }
 function builtin(owner,n,want){
  if(owner==='String'){if(n==='new'||n==='with_capacity')return ()=>str('');if(n==='from')return a=>str(text(a[0]));if(n==='from_utf8')return a=>ok(str(new TextDecoder().decode(Uint8Array.from(deref(a[0]).a,c=>Number(c.v.n)))))}
  if(owner==='Vec'){if(n==='new'||n==='with_capacity')return ()=>({t:'vec',a:[]});if(n==='from')return a=>{const v=deref(a[0]);return {t:'vec',a:v.a.map(c=>({v:clone(c.v)}))}}}
  if(owner==='VecDeque'){const queue=a=>({t:'vec',queue:true,a});if(n==='new'||n==='with_capacity')return ()=>queue([]);if(n==='from')return a=>queue(deref(a[0]).a.map(c=>({v:clone(c.v)})))}
  if(owner==='Box'&&n==='new')return a=>a[0]
  if(['HashMap','BTreeMap','HashSet','BTreeSet'].includes(owner)){const make=()=>({t:'map',m:new Map(),sorted:owner[0]==='B',set:owner.endsWith('Set')});if(n==='new')return make;if(n==='from')return (a,at)=>gather(toIter(a[0],at),{n:owner,a:[]},at)}
  if(limits[owner]&&(n==='from'||n==='try_from'))return (a,at)=>{const v=deref(a[0]),x=v.t==='chr'?BigInt(v.s.codePointAt(0)):BigInt(v.n??v);if(n==='from')return mk(x,owner);return x<limits[owner][0]||x>limits[owner][1]?err({t:'fault',s:'TryFromIntError(())',text:'out of range integral type conversion attempted'}):ok(mk(x,owner))}
  if(limits[owner]&&n==='from_str_radix')return a=>{const r=Number(deref(a[1]).n),w=text(a[0]).toLowerCase(),good=/^[+-]?[0-9a-z]+$/.test(w)&&[...w.replace(/^[+-]/,'')].every(c=>parseInt(c,36)<r);let x=0n;for(const c of w.replace(/^[+-]/,''))x=x*BigInt(r)+BigInt(parseInt(c,36)||0);if(w[0]==='-')x=-x;return good&&x>=limits[owner][0]&&x<=limits[owner][1]?ok(mk(x,owner)):err({t:'fault',s:good?'ParseIntError { kind: PosOverflow }':'ParseIntError { kind: InvalidDigit }',text:good?'number too large to fit in target type':'invalid digit found in string'})}
  if(owner==='f64'&&n==='from')return a=>fl(Number(deref(a[0]).n))
  if(owner==='char'){if(n==='from')return a=>ch(String.fromCodePoint(Number(deref(a[0]).n)));if(n==='from_digit')return a=>{const d=Number(deref(a[0]).n),r=Number(deref(a[1]).n);return d<r?some(ch(d.toString(r))):none()};if(n==='from_u32')return a=>some(ch(String.fromCodePoint(Number(deref(a[0]).n))))}
  if(owner==='mem'){if(n==='swap')return a=>{const x=a[0].p.v;a[0].p.v=a[1].p.v;a[1].p.v=x;return unit};if(n==='replace')return a=>{const x=a[0].p.v;a[0].p.v=a[1];return x};if(n==='take')return a=>{const x=a[0].p.v;a[0].p.v=blank(x);return x}}
  if(owner==='cmp'&&(n==='max'||n==='min'))return (a,at)=>(compare(a[0],a[1],at)>0)===(n==='max')?a[0]:a[1]
  if(owner==='iter'&&n==='repeat')return a=>iter(()=>clone(a[0]));if(owner==='iter'&&n==='once')return a=>fromList([a[0]])
  if(owner==='iter'&&n==='successors')return (a,at)=>{let c=a[0];return iter(()=>{if(c.v==='None')return;const v=c.a[0].v;c=call(a[1],[{t:'ref',p:{v}}],at);return v})}
  if(owner==='Default'&&n==='default'&&want)return ()=>zero(want)
  if(n==='default'&&['i32','u32','i64','u64','usize','f64','bool','String','Vec','HashMap'].includes(owner))return ()=>zero({n:owner,a:[]})
  if(n==='default'&&types.get(owner)?.derive.includes('Default'))return ()=>zero({n:owner,a:[]})
 }
 const blank=v=>v.t==='String'?str(''):v.t==='vec'?{t:'vec',a:[]}:v.t==='int'?mk(0n,v.w):v.t==='flt'?fl(0,v.w):v.t==='enum'&&v.e==='Option'?none():v.t==='map'?{...v,m:new Map()}:typeof v==='boolean'?false:lacks('Default for this type')
 function zero(ty){
  ty=resolve(ty);if(limits[ty.n])return mk(0n,ty.n)
  if(ty.n==='f64'||ty.n==='f32')return fl(0,ty.n);if(ty.n==='bool')return false;if(ty.n==='String')return str('');if(ty.n==='&')return '';if(ty.n==='char')return ch('\0')
  if(ty.n==='Vec')return {t:'vec',a:[]};if(ty.n==='Option')return none();if(ty.n==='()')return {t:'tup',a:seq(ty.a.map(zero))}
  if(/Map$|Set$/.test(ty.n))return {t:'map',m:new Map(),sorted:ty.n[0]==='B',set:ty.n.endsWith('Set')}
  const d=types.get(ty.n),m=methods.get(ty.n)?.get('default');if(m)return call(m,[])
  if(d?.k==='struct'&&d.derive.includes('Default'))return d.tup?{t:'struct',name:ty.n,a:seq(d.tup.map(zero))}:{t:'struct',name:ty.n,f:Object.fromEntries((d.f||[]).map(([k,t])=>[k,{v:zero(t)}]))}
  bad('`'+ty.n+'` does not implement `Default` [E0277]')
 }
 function record(e,env){
  const n=e.path.at(-1),own=n==='Self'?env.self:n
  let d=types.get(resolve({n:own,a:[]}).n),v=null
  if(e.path.length>1){const en=types.get(e.path.at(-2)==='Self'?env.self:e.path.at(-2));v=en?.v?.find(x=>x.n===n);if(!v)bad('no variant named `'+n+'` [E0599]',e.line);d=v;v=en}
  if(!d||!d.f)bad('cannot find struct `'+n+'` in this scope [E0422]',e.line,near(n,[...types.keys()]))
  const f={}
  for(const [k,x] of e.f){const field=d.f.find(y=>y[0]===k);if(!field)bad('struct `'+n+'` has no field named `'+k+'` [E0560]',x.line||e.line,near(k,d.f.map(y=>y[0])));f[k]={v:fit(value(x,env,field[1]),field[1],x.line||e.line,env.g.concat('T','U','K','V'))}}
  if(e.base){const b=value(e.base,env,{n:d.n,a:[]});for(const [k] of d.f)f[k]??={v:b.f[k].v}}
  const gone=d.f.filter(([k])=>!f[k]).map(([k])=>'`'+k+'`');if(gone.length)bad('missing field'+(gone.length>1?'s ':' ')+gone.join(', ')+' in initializer of `'+n+'` [E0063]',e.line)
  const inOrder=Object.fromEntries(d.f.map(([k])=>[k,f[k]]))
  return v?enumOf(v.n,n,null,inOrder):{t:'struct',name:d.n,f:inOrder}
 }
 function invoke(e,env,want){
  const f=e.f.k==='path'&&!(e.f.path.length===1&&find(env,e.f.path[0]))?named(e.f,env,want):look(e.f,env).v
  const fd=deref(f),wants=fd.wants||(fd.ps||[]).map(x=>x[1]);if(fd.self)wants.unshift(null)
  const inner=['Some','Ok'].includes(e.f.path?.at(-1))?resolve(want)?.a?.[0]:null
  return call(f,e.args.map((x,i)=>value(x,env,wants[i]||inner)),e.line)
 }
 function macroCall(e,env){
  const at=e.line,say=(list,other)=>list.length?format(list,env,at):other
  switch(e.n){
   case 'println':print(format(e.args,env,at)+'\n');return unit
   case 'print':print(format(e.args,env,at));return unit
   case 'eprintln':case 'eprint':print(format(e.args,env,at)+(e.n==='eprintln'?'\n':''));return unit
   case 'format':return str(format(e.args,env,at))
   case 'write':case 'writeln':{const f=deref(look(e.args[0].e,env).v),s=format(e.args.slice(1),env,at)+(e.n==='writeln'?'\n':'');if(f.t!=='fmt'&&f.t!=='String')lacks('Writing to this target',at);f.s+=s;return ok(unit)}
   case 'panic':panic(say(e.args,'explicit panic'),at)
   case 'todo':case 'unimplemented':panic('not yet implemented'+(e.args.length?': '+say(e.args):''),at)
   case 'unreachable':panic('internal error: entered unreachable code'+(e.args.length?': '+say(e.args):''),at)
   case 'assert':case 'debug_assert':if(!truth(value(e.args[0].e,env),at))panic(say(e.args.slice(1),'assertion failed'),at);return unit
   case 'assert_eq':case 'assert_ne':{const a=look(e.args[0].e,env).v,b=look(e.args[1].e,env).v;if(equal(a,b,at)!==(e.n==='assert_eq'))panic('assertion `left '+(e.n==='assert_eq'?'==':'!=')+' right` failed'+(e.args.length>2?': '+say(e.args.slice(2)):'')+'\n  left: '+debug(a,false,at)+'\n right: '+debug(b,false,at),at);return unit}
   case 'dbg':{const v=value(e.args[0].e,env);print('[line '+at+'] '+debug(v,true,at)+'\n');return v}
  }
  bad('cannot find macro `'+e.n+'` in this scope',at,near(e.n,['println','print','format','vec','panic','assert','assert_eq']))
 }

 // Iterators
 const entries=v=>{const a=[...v.m.values()];return v.sorted?a.sort((x,y)=>compare(x[0],y[0])):a}
 const borrow=(c,m)=>({t:'ref',m:!!m,p:c})
 function toIter(v,at,m){
  if(v.t==='iter')return v
  if(v.t==='range'){
   if(!v.a)bad('`RangeTo` is not an iterator [E0277]',at)
   if(v.a.t==='chr'){let i=v.a.s.codePointAt(0);const end=v.b.s.codePointAt(0)+(v.inc?1:0);const a=[];for(;i<end;i++)a.push(ch(String.fromCodePoint(i)));return fromList(a)}
   if(v.a.t!=='int')bad('a range of decimals is not an iterator [E0277]',at)
   let i=v.a.n,j=v.b?v.b.n-(v.inc?0n:1n):null;const w=v.a.w
   return {t:'iter',next:()=>j===null||i<=j?mk(i++,w):undefined,back:()=>i<=j?mk(j--,w):undefined,size:()=>j===null?Infinity:Math.max(0,Number(j-i)+1)}
  }
  if(v.t==='ref'){const x=v.p.v;if(x.t==='ref')return toIter(x,at);if(x.t==='iter')return x;if(x.t==='vec')return fromList(x.a,c=>borrow(c,v.m));if(x.t==='map')return fromList(entries(x),([k,c])=>x.set?borrow({v:k}):{t:'tup',a:seq([borrow({v:k}),borrow(c,v.m)])});const n=methodOf(x,'next');if(n)return iter(()=>{const r=call(n,[{t:'ref',m:true,p:v.p}],at);return r.v==='None'?undefined:r.a[0].v})}
  if(v.t==='vec')return fromList(v.a,c=>c.v)
  if(v.t==='map')return fromList(entries(v),([k,c])=>v.set?k:{t:'tup',a:seq([k,c.v])})
  if(v.t==='enum'&&v.e==='Option')return fromList(v.a?[v.a[0].v]:[])
  const n=typeof v==='object'&&methodOf(v,'next');if(n){const p={v};return iter(()=>{const r=call(n,[{t:'ref',m:true,p}],at);return r.v==='None'?undefined:r.a[0].v})}
  bad('`'+kindName(v)+'` is not an iterator [E0277]',at,v.t==='int'?'To count, write a range such as 0..n.':text(v)!==null?'Use .chars() to visit the characters.':'')
 }
 function gather(it,ty,at){
  ty=resolve(ty)
  const n=ty?.n
  if(!ty||n==='_')bad('type annotations needed [E0283]',at,'Name the collection, as in let v: Vec<i32> = … or .collect::<Vec<_>>().')
  if(n==='String')return str(drain(it).map(v=>text(v)).join(''))
  if(/Map$|Set$/.test(n)){const m={t:'map',m:new Map(),sorted:n[0]==='B',set:n.endsWith('Set')};for(const v of drain(it)){if(m.set)m.m.set(keyOf(v,at),[v,{v:unit}]);else m.m.set(keyOf(v.a[0].v,at),[v.a[0].v,{v:v.a[1].v}])}return m}
  if(n==='Result'||n==='Option'){const a=[];let v;while((v=it.next())!==undefined){if(v.v==='Err'||v.v==='None')return v;a.push(v.a[0].v)}const g=gather(fromList(a),ty.a[0],at);return n==='Result'?ok(g):some(g)}
  if(n==='Vec'||n==='Box')return {t:'vec',a:seq(drain(it))}
  lacks('Collecting into `'+n+'`',at)
 }
 const order=n=>enumOf('Ordering',n<0?'Less':n>0?'Greater':'Equal')
 const signOf=v=>({Less:-1,Equal:0,Greater:1}[v.v])
 const adapters={
  map:(it,[f],at)=>({t:'iter',next:()=>{const v=it.next();return v===undefined?v:call(f,[v],at)},back:it.back&&(()=>{const v=it.back();return v===undefined?v:call(f,[v],at)}),size:it.size}),
  filter:(it,[f],at)=>{const go=k=>()=>{let v;while((v=it[k]())!==undefined)if(truth(call(f,[borrow({v})],at),at))return v};return {t:'iter',next:go('next'),back:it.back&&go('back')}},
  filter_map:(it,[f],at)=>iter(()=>{let v;while((v=it.next())!==undefined){const r=call(f,[v],at);if(r.v==='Some'||r.v==='Ok')return r.a[0].v}}),
  enumerate:it=>{let i=0n;return {t:'iter',next:()=>{const v=it.next();return v===undefined?v:{t:'tup',a:seq([mk(i++,'usize'),v])}},size:it.size,back:it.back&&it.size&&(()=>{const n=it.size(),v=it.back();return v===undefined?v:{t:'tup',a:seq([mk(i+BigInt(n-1),'usize'),v])}})}},
  rev:(it,a,at)=>it.back?{t:'iter',next:it.back,back:it.next,size:it.size}:bad('This iterator cannot run backward [E0277]',at),
  zip:(it,[b],at)=>{const o=toIter(b,at);return {t:'iter',next:()=>{const x=it.next();if(x===undefined)return;const y=o.next();return y===undefined?y:{t:'tup',a:seq([x,y])}}}},
  chain:(it,[b],at)=>{const o=toIter(b,at);return iter(()=>{const v=it.next();return v===undefined?o.next():v})},
  take:(it,[n])=>{let k=Number(n.n);return {t:'iter',next:()=>k-->0?it.next():undefined}},
  skip:(it,[n])=>{let k=Number(n.n);const go=()=>{while(k>0){k--;it.next()}};return {t:'iter',next:()=>{go();return it.next()},back:it.back&&(()=>{go();return it.back()}),size:it.size&&(()=>{go();return it.size()})}},
  step_by:(it,[n],at)=>{const s=Number(n.n);if(!s)panic('assertion failed: step != 0',at);let first=true;return iter(()=>{if(first){first=false;return it.next()}for(let i=1;i<s;i++)if(it.next()===undefined)return;return it.next()})},
  take_while:(it,[f],at)=>{let done=false;return iter(()=>{if(done)return;const v=it.next();if(v===undefined||!call(f,[borrow({v})],at)){done=true;return}return v})},
  skip_while:(it,[f],at)=>{let on=false;return iter(()=>{let v;while((v=it.next())!==undefined)if(on||!call(f,[borrow({v})],at)){on=true;return v}})},
  flat_map:(it,[f],at)=>adapters.flatten(adapters.map(it,[f],at),[],at),
  flatten:(it,a,at)=>{let cur=null;return iter(()=>{for(;;){if(cur){const v=cur.next();if(v!==undefined)return v}const n=it.next();if(n===undefined)return;cur=toIter(n,at)}})},
  scan:(it,[s,f],at)=>{const p={v:s};return iter(()=>{const v=it.next();if(v===undefined)return;const r=call(f,[borrow(p,true),v],at);return r.v==='Some'?r.a[0].v:undefined})},
  inspect:(it,[f],at)=>iter(()=>{const v=it.next();if(v!==undefined)call(f,[borrow({v})],at);return v}),
  peekable:it=>{let kept=[];const o=iter(()=>kept.length?kept.pop():it.next());o.peek=()=>{if(!kept.length)kept.push(it.next());return kept[0]};return o},
  cycle:it=>{const a=drain(it);let i=0;return iter(()=>a.length?a[i++%a.length]:undefined)},
  cloned:it=>adapters.copied(it),
  copied:it=>({t:'iter',next:()=>{const v=it.next();return v===undefined?v:clone(v.t==='ref'?v.p.v:v)},back:it.back&&(()=>{const v=it.back();return v===undefined?v:clone(v.t==='ref'?v.p.v:v)}),size:it.size}),
  iter:it=>it,into_iter:it=>it,by_ref:it=>it
 }
 const best=(it,sign,by,at)=>{let b,k,v;while((v=it.next())!==undefined){const x=by?by(v):v;if(b===undefined||sign*compare(x,k,at)>(sign>0?-1:0)&&(sign>0?compare(x,k,at)>=0:compare(x,k,at)<0)){b=v;k=x}}return opt(b)}
 const enders={
  collect:(it,a,at,ty)=>gather(it,ty,at),
  count:it=>mk(BigInt(drain(it).length),'usize'),
  sum:(it,a,at,ty)=>total(it,'+',ty,at),product:(it,a,at,ty)=>total(it,'*',ty,at),
  fold:(it,[s,f],at)=>{let v;while((v=it.next())!==undefined){tick();s=call(f,[s,v],at)}return s},
  reduce:(it,[f],at)=>{let s=it.next(),v;while((v=it.next())!==undefined)s=call(f,[s,v],at);return opt(s)},
  for_each:(it,[f],at)=>{let v;while((v=it.next())!==undefined)call(f,[v],at);return unit},
  any:(it,[f],at)=>{let v;while((v=it.next())!==undefined)if(truth(call(f,[v],at),at))return true;return false},
  all:(it,[f],at)=>{let v;while((v=it.next())!==undefined)if(!truth(call(f,[v],at),at))return false;return true},
  find:(it,[f],at)=>{let v;while((v=it.next())!==undefined)if(truth(call(f,[borrow({v})],at),at))return some(v);return none()},
  position:(it,[f],at)=>{let i=0n,v;while((v=it.next())!==undefined){if(truth(call(f,[v],at),at))return some(mk(i,'usize'));i++}return none()},
  max:(it,a,at)=>best(it,1,null,at),min:(it,a,at)=>best(it,-1,null,at),
  max_by_key:(it,[f],at)=>best(it,1,v=>call(f,[borrow({v})],at),at),min_by_key:(it,[f],at)=>best(it,-1,v=>call(f,[borrow({v})],at),at),
  max_by:(it,[f],at)=>{let b=it.next(),v;while((v=it.next())!==undefined)if(signOf(call(f,[borrow({v:b}),borrow({v})],at))<=0)b=v;return opt(b)},
  min_by:(it,[f],at)=>{let b=it.next(),v;while((v=it.next())!==undefined)if(signOf(call(f,[borrow({v:b}),borrow({v})],at))>0)b=v;return opt(b)},
  last:it=>opt(drain(it).at(-1)),nth:(it,[n])=>{for(let i=0n;i<n.n;i++)it.next();return opt(it.next())},
  next:it=>opt(it.next()),next_back:it=>opt(it.back()),peek:(it,a,at)=>{if(!it.peek)bad('no method named `peek` found [E0599]',at,'Call .peekable() first.');const v=it.peek();return v===undefined?none():some(borrow({v}))},len:it=>mk(BigInt(it.size()),'usize'),
  partition:(it,[f],at)=>{const y=[],n=[];for(const v of drain(it))(truth(call(f,[borrow({v})],at),at)?y:n).push(v);return {t:'tup',a:seq([{t:'vec',loose:true,a:seq(y)},{t:'vec',loose:true,a:seq(n)}])}},
  unzip:it=>{const a=drain(it);return {t:'tup',a:seq([0,1].map(i=>({t:'vec',a:a.map(v=>v.a[i])})))}}
 }
 function total(it,op,ty,at){let s,v;while((v=it.next())!==undefined){tick();v=deref(v);s=s===undefined?v:math(op,s,v,at)}ty=resolve(ty);if(s===undefined){const n=op==='+'?0:1;return ty&&(ty.n==='f64'||ty.n==='f32')?fl(n,ty.n):mk(BigInt(n),limits[ty?.n]?ty.n:null)}return ty&&(limits[ty.n]||ty.n[0]==='f')?fit(s,ty,at):s}
 const nat=n=>mk(BigInt(n),'usize')
 const blankEdge=/^[\s]+|[\s]+$/g
 // How a text method looks for something: a string, a character or a test.
 const seek=(p,at)=>{const s=text(p);if(s!==null)return {s,test:c=>chars(s).length===1&&c===s};const d=deref(p);if(d.t==='vec')return {test:c=>d.a.some(x=>x.v.s===c)};return {test:c=>truth(call(d.t==='fn'?d:p,[ch(c)],at),at)}}
 const splits=(s,p,at)=>{const k=seek(p,at);if(k.s!==undefined)return k.s===''?['',...chars(s),'']:s.split(k.s);const out=[''];for(const c of chars(s))k.test(c)?out.push(''):out[out.length-1]+=c;return out}
 const parsed=(s,ty,at)=>{
  ty=resolve(ty)
  if(!ty||ty.n==='_')bad('type annotations needed [E0284]',at,'Name the type, as in s.parse::<i32>() or let n: i32 = …')
  const fault=(s,text)=>err({t:'fault',s,text})
  if(limits[ty.n]){if(!s)return fault('ParseIntError { kind: Empty }','cannot parse integer from empty string');if(!/^[+-]?\d+$/.test(s)||s[0]==='-'&&ty.n[0]==='u')return fault('ParseIntError { kind: InvalidDigit }','invalid digit found in string');const n=BigInt(s.replace('+',''));if(n>limits[ty.n][1])return fault('ParseIntError { kind: PosOverflow }','number too large to fit in target type');if(n<limits[ty.n][0])return fault('ParseIntError { kind: NegOverflow }','number too small to fit in target type');return ok(mk(n,ty.n))}
  if(ty.n==='f64'||ty.n==='f32')return /^[+-]?(\d+\.?\d*([eE][+-]?\d+)?|\.\d+|inf|NaN)$/.test(s)?ok(fl(s.endsWith('inf')?(s[0]==='-'?-Infinity:Infinity):+s,ty.n)):fault('ParseFloatError { kind: Invalid }',s?'invalid float literal':'cannot parse float from empty string')
  if(ty.n==='bool')return s==='true'||s==='false'?ok(s==='true'):fault('ParseBoolError','provided string was not `true` or `false`')
  if(ty.n==='char')return chars(s).length===1?ok(ch(s)):fault('CharTryFromError','too many characters in string')
  if(ty.n==='String')return ok(str(s));lacks('Parsing into `'+ty.n+'`',at)
 }
 const words={
  len:s=>nat(new TextEncoder().encode(s).length),is_empty:s=>!s,chars:s=>fromList(chars(s),ch),char_indices:s=>{let b=0;return fromList(chars(s).map(c=>{const i=b;b+=new TextEncoder().encode(c).length;return {t:'tup',a:seq([nat(i),ch(c)])}}))},
  matches:(s,[p],at)=>{if(text(p)===null)lacks('This use of `matches`',at);return fromList(s.split(text(p)).slice(1).map(()=>text(p)))},
  bytes:s=>fromList([...new TextEncoder().encode(s)],b=>mk(BigInt(b),'u8')),as_bytes:s=>({t:'vec',fixed:true,a:[...new TextEncoder().encode(s)].map(b=>({v:mk(BigInt(b),'u8')}))}),
  to_string:s=>str(s),to_owned:s=>str(s),into:s=>str(s),as_str:s=>s,as_ref:s=>s,to_uppercase:s=>str(s.toUpperCase()),to_lowercase:s=>str(s.toLowerCase()),to_ascii_uppercase:s=>str(s.toUpperCase()),to_ascii_lowercase:s=>str(s.toLowerCase()),
  trim:s=>s.replace(blankEdge,''),trim_start:s=>s.trimStart(),trim_end:s=>s.trimEnd(),lines:s=>fromList((s.endsWith('\n')?s.slice(0,-1):s).split('\n').filter((x,i,a)=>s||0)),
  split_whitespace:s=>fromList(s.split(/\s+/).filter(Boolean)),split:(s,[p],at)=>fromList(splits(s,p,at)),
  splitn:(s,[n,p],at)=>{const a=splits(s,p,at),k=Number(n.n),d=text(p);return fromList(a.length>k?[...a.slice(0,k-1),a.slice(k-1).join(d)]:a)},
  split_once:(s,[p])=>{const d=text(p),i=s.indexOf(d);return i<0?none():some({t:'tup',a:seq([s.slice(0,i),s.slice(i+d.length)])})},
  contains:(s,[p],at)=>{const k=seek(p,at);return k.s!==undefined?s.includes(k.s):chars(s).some(k.test)},starts_with:(s,[p],at)=>{const k=seek(p,at);return k.s!==undefined?s.startsWith(k.s):!!s&&k.test(chars(s)[0])},ends_with:(s,[p],at)=>{const k=seek(p,at);return k.s!==undefined?s.endsWith(k.s):!!s&&k.test(chars(s).at(-1))},
  strip_prefix:(s,[p])=>s.startsWith(text(p))?some(s.slice(text(p).length)):none(),strip_suffix:(s,[p])=>s.endsWith(text(p))?some(s.slice(0,s.length-text(p).length)):none(),
  find:(s,[p],at)=>{const k=seek(p,at);let i=k.s!==undefined?s.indexOf(k.s):-1;if(k.s===undefined){let b=0;for(const c of chars(s)){if(k.test(c)){i=b;break}b+=c.length}}return i<0?none():some(nat(new TextEncoder().encode(s.slice(0,i)).length))},
  replace:(s,[p,r])=>str(s.replaceAll(text(p),()=>text(r))),repeat:(s,[n])=>str(s.repeat(Number(n.n))),
  trim_matches:(s,[p],at)=>{const k=seek(p,at),a=chars(s);while(a.length&&k.test(a[0]))a.shift();while(a.length&&k.test(a.at(-1)))a.pop();return a.join('')},trim_end_matches:(s,[p],at)=>{const k=seek(p,at),a=chars(s);while(a.length&&k.test(a.at(-1)))a.pop();return a.join('')},trim_start_matches:(s,[p],at)=>{const k=seek(p,at),a=chars(s);while(a.length&&k.test(a[0]))a.shift();return a.join('')},
  parse:(s,a,at,ty)=>parsed(s,ty,at),eq_ignore_ascii_case:(s,[o])=>s.toLowerCase()===text(o).toLowerCase(),get:(s,[r],at)=>{try{return some(slice(s,r,at))}catch{return none()}}
 }
 const letters={is_alphabetic:c=>/\p{L}/u.test(c),is_numeric:c=>/\p{N}/u.test(c),is_alphanumeric:c=>/[\p{L}\p{N}]/u.test(c),is_whitespace:c=>/\s/.test(c),is_uppercase:c=>/\p{Lu}/u.test(c),is_lowercase:c=>/\p{Ll}/u.test(c),is_ascii_digit:c=>/[0-9]/.test(c),is_ascii_alphabetic:c=>/[A-Za-z]/.test(c),is_ascii_alphanumeric:c=>/[A-Za-z0-9]/.test(c),is_ascii_uppercase:c=>/[A-Z]/.test(c),is_ascii_lowercase:c=>/[a-z]/.test(c),is_ascii_punctuation:c=>/[!-/:-@[-`{-~]/.test(c),is_ascii:c=>c<'\x80',
  to_ascii_uppercase:c=>ch(c.toUpperCase()),to_ascii_lowercase:c=>ch(c.toLowerCase()),to_uppercase:c=>fromList(chars(c.toUpperCase()),ch),to_lowercase:c=>fromList(chars(c.toLowerCase()),ch),to_string:c=>str(c),len_utf8:c=>nat(new TextEncoder().encode(c).length),
  to_digit:(c,[r])=>{const d=parseInt(c,Number(r.n));return Number.isNaN(d)?none():some(mk(BigInt(d),'u32'))},is_digit:(c,[r])=>!Number.isNaN(parseInt(c,Number(r.n)))}
 const isqrt=n=>{if(n<2n)return n;let x=BigInt(Math.floor(Math.sqrt(Number(n))));while(x*x>n)x--;while((x+1n)*(x+1n)<=n)x++;return x}
 const wrapTo=(n,w)=>w[0]==='u'?BigInt.asUintN(bitsOf(w),n):BigInt.asIntN(bitsOf(w),n)
 const ints={
  abs:(v,a,at)=>whole(v.n<0n?-v.n:v.n,v.w,at),pow:(v,[e],at)=>whole(v.n**deref(e).n,v.w,at,'attempt to multiply with overflow'),signum:v=>mk(v.n>0n?1n:v.n<0n?-1n:0n,v.w),is_positive:v=>v.n>0n,is_negative:v=>v.n<0n,
  rem_euclid:(v,[o],at)=>{const m=deref(o).n;if(!m)panic('attempt to calculate the remainder with a divisor of zero',at);const a=m<0n?-m:m;return mk((v.n%a+a)%a,v.w||o.w)},abs_diff:(v,[o])=>{const d=v.n-deref(o).n;return mk(d<0n?-d:d,(v.w||'i32').replace('i','u').replace('uszue','usize'))},isqrt:v=>mk(isqrt(v.n),v.w),
  count_ones:v=>mk(BigInt(wrapTo(v.n,(v.w||'i32').replace(/^i/,'u')).toString(2).replaceAll('0','').length),'u32'),leading_zeros:v=>{const u=wrapTo(v.n,(v.w||'i32').replace(/^i/,'u'));return mk(BigInt(bitsOf(v.w||'i32')-(u?u.toString(2).length:0)),'u32')},trailing_zeros:v=>{let n=0n,b=BigInt(bitsOf(v.w||'i32'));while(n<b&&!(v.n>>n&1n))n++;return mk(n,'u32')},is_power_of_two:v=>v.n>0n&&!(v.n&(v.n-1n)),
  is_ascii_digit:v=>v.n>=48n&&v.n<=57n
 }
 for(const [n,op] of [['add',(a,b)=>a+b],['sub',(a,b)=>a-b],['mul',(a,b)=>a*b],['pow',(a,b)=>a**b],['div',(a,b)=>b?a/b:null],['rem',(a,b)=>b?a%b:null]]){
  const inside=(x,w)=>x!==null&&x>=limits[w][0]&&x<=limits[w][1]
  ints['checked_'+n]=(v,[o])=>{const w=v.w||deref(o).w||'i32',x=op(v.n,deref(o).n);return inside(x,w)?some(mk(x,w)):none()}
  ints['wrapping_'+n]=(v,[o])=>{const w=v.w||'i32';return mk(wrapTo(op(v.n,deref(o).n),w),w)}
  ints['saturating_'+n]=(v,[o])=>{const w=v.w||'i32',x=op(v.n,deref(o).n);return mk(x<limits[w][0]?limits[w][0]:x>limits[w][1]?limits[w][1]:x,w)}
  ints['overflowing_'+n]=(v,[o])=>{const w=v.w||'i32',x=op(v.n,deref(o).n);return {t:'tup',a:seq([mk(wrapTo(x,w),w),!inside(x,w)])}}
 }
 const reals={powi:(x,[e])=>x**Number(deref(e).n),powf:(x,[e])=>x**deref(e).n,round:x=>Math.sign(x)*Math.round(Math.abs(x)),ln:Math.log,to_radians:x=>x*Math.PI/180,to_degrees:x=>x*180/Math.PI,signum:x=>x<0||Object.is(x,-0)?-1:1,fract:x=>x-Math.trunc(x),recip:x=>1/x,exp:Math.exp,atan2:(x,[y])=>Math.atan2(x,deref(y).n),hypot:(x,[y])=>Math.hypot(x,deref(y).n),mul_add:(x,[a,b])=>x*a.n+b.n,rem_euclid:(x,[m])=>((x%m.n)+m.n)%m.n}
 for(const n of ['abs','sqrt','floor','ceil','trunc','sin','cos','tan','asin','acos','atan','log10','log2','cbrt','sinh','cosh','tanh'])reals[n]=x=>Math[n](x)
 const changers=new Set('push_back push_front pop_back pop_front push pop insert remove push_str clear sort sort_by sort_by_key sort_unstable sort_unstable_by extend truncate dedup reverse retain append swap drain entry iter_mut get_mut last_mut first_mut get_or_insert_with take replace fill resize values_mut swap_remove next peek split_off rotate_left rotate_right as_mut'.split(' '))
 const put=(v,x,at)=>{x=v.of?fit(x,v.of,at,['T','U','K','V','_']):x;const s=v.a.find(c=>c.v.t==='int'&&c.v.w)?.v.w;if(v.a.length){const k=v.a[0].v;if(typeof k!==typeof x||k.t!==x.t||k.t==='int'&&k.w&&x.w&&k.w!==x.w)bad('mismatched types: this Vec holds `'+kindName(k)+'`, but the value is `'+kindName(x)+'` [E0308]',at)}return {v:s&&x.t==='int'&&!x.w?mk(x.n,s):x}}
 const arrange=(v,by)=>{const a=v.a.map(c=>c.v).sort(by);v.a.forEach((c,i)=>c.v=a[i]);return unit}
 const spot=(v,i,at,n=v.a.length)=>{const k=Number(deref(i).n);if(k>=n)panic('index out of bounds: the len is '+v.a.length+' but the index is '+k,at);return k}
 const lists={
  push_back:(v,[x],at)=>{v.a.push(put(v,x,at));if(v.a.length>5e6)panic('This queue grew too long for the page.',at);return unit},push_front:(v,[x],at)=>{v.a.unshift(put(v,x,at));return unit},pop_back:v=>v.a.length?some(v.a.pop().v):none(),pop_front:v=>v.a.length?some(v.a.shift().v):none(),front:v=>v.a.length?some(borrow(v.a[0])):none(),back:v=>v.a.length?some(borrow(v.a.at(-1))):none(),
  len:v=>nat(v.a.length),is_empty:v=>!v.a.length,push:(v,[x],at)=>{v.a.push(put(v,x,at));if(v.a.length>5e6)panic('This list grew too long for the page.',at);return unit},pop:v=>v.a.length?some(v.a.pop().v):none(),
  insert:(v,[i,x],at)=>{v.a.splice(spot(v,i,at,v.a.length+1),0,put(v,x,at));return unit},remove:(v,[i],at)=>v.a.splice(spot(v,i,at),1)[0].v,swap_remove:(v,[i],at)=>{const k=spot(v,i,at),x=v.a[k].v,l=v.a.pop();if(k<v.a.length)v.a[k]=l;return x},clear:v=>{v.a.length=0;return unit},truncate:(v,[n])=>{v.a.length=Math.min(v.a.length,Number(n.n));return unit},
  first:v=>v.a.length?some(borrow(v.a[0])):none(),last:v=>v.a.length?some(borrow(v.a.at(-1))):none(),last_mut:v=>v.a.length?some(borrow(v.a.at(-1),true)):none(),first_mut:v=>v.a.length?some(borrow(v.a[0],true)):none(),
  get:(v,[i],at)=>{i=deref(i);if(i.t==='range'){try{return some(slice(v,i,at))}catch{return none()}}const c=v.a[Number(i.n)];return c?some(borrow(c)):none()},get_mut:(v,[i])=>{const c=v.a[Number(deref(i).n)];return c?some(borrow(c,true)):none()},
  iter:v=>fromList(v.a,c=>borrow(c)),iter_mut:v=>fromList(v.a,c=>borrow(c,true)),into_iter:v=>fromList(v.a,c=>c.v),drain:(v,[r],at)=>{const a=r.a?Number(r.a.n):0,b=r.b?Number(r.b.n)+(r.inc?1:0):v.a.length;return fromList(v.a.splice(a,b-a),c=>c.v)},
  contains:(v,[x],at)=>v.a.some(c=>equal(c.v,x,at)),sort:(v,a,at)=>{if(v.a.some(c=>c.v.t==='flt'))bad('`f64` does not implement `Ord` [E0277]',at,'Use v.sort_by(|a, b| a.partial_cmp(b).unwrap()).');return arrange(v,(x,y)=>compare(x,y,at))},sort_by:(v,[f],at)=>arrange(v,(x,y)=>signOf(call(f,[borrow({v:x}),borrow({v:y})],at))),sort_by_key:(v,[f],at)=>arrange(v,(x,y)=>compare(call(f,[borrow({v:x})],at),call(f,[borrow({v:y})],at),at)),
  reverse:v=>{const a=v.a.map(c=>c.v).reverse();v.a.forEach((c,i)=>c.v=a[i]);return unit},swap:(v,[i,j],at)=>{const x=v.a[spot(v,i,at)],y=v.a[spot(v,j,at)],k=x.v;x.v=y.v;y.v=k;return unit},dedup:(v,a,at)=>{v.a=v.a.filter((c,i,l)=>!i||!equal(c.v,l[i-1].v,at));return unit},
  retain:(v,[f],at)=>{v.a=v.a.filter(c=>truth(call(f,[borrow(c)],at),at));return unit},extend:(v,[x],at)=>{for(const y of drain(toIter(x,at)))v.a.push(put(v,clone(deref(y)),at));return unit},append:(v,[o])=>{const x=deref(o);v.a.push(...x.a);x.a=[];return unit},
  extend_from_slice:(v,[x])=>{v.a.push(...deref(x).a.map(c=>({v:clone(c.v)})));return unit},to_vec:v=>({t:'vec',a:clone(v).a}),as_slice:v=>v,fill:(v,[x])=>{v.a.forEach(c=>c.v=clone(x));return unit},resize:(v,[n,x])=>{const k=Number(n.n);while(v.a.length<k)v.a.push({v:clone(x)});v.a.length=k;return unit},
  windows:(v,[n])=>{const k=Number(n.n);return fromList(Array.from({length:Math.max(0,v.a.length-k+1)},(_,i)=>({t:'vec',fixed:true,a:v.a.slice(i,i+k)})))},chunks:(v,[n])=>{const k=Number(n.n);return fromList(Array.from({length:Math.ceil(v.a.length/k)},(_,i)=>({t:'vec',fixed:true,a:v.a.slice(i*k,i*k+k)})))},
  join:(v,[s],at)=>str(v.a.map(c=>text(c.v)??bad('only strings can be joined [E0599]',at)).join(text(s))),concat:(v,a,at)=>v.a.length&&deref(v.a[0].v).t==='vec'?{t:'vec',a:v.a.flatMap(c=>clone(deref(c.v)).a)}:str(v.a.map(c=>text(c.v)).join('')),split_at:(v,[n],at)=>{const k=spot(v,n,at,v.a.length+1);return {t:'tup',a:seq([v.a.slice(0,k),v.a.slice(k)].map(a=>({t:'vec',fixed:true,a})))}},
  split_first:v=>v.a.length?some({t:'tup',a:seq([borrow(v.a[0]),{t:'vec',fixed:true,a:v.a.slice(1)}])}):none(),split_off:(v,[n])=>({t:'vec',a:v.a.splice(Number(n.n))}),
  binary_search:(v,[x],at)=>{let a=0,b=v.a.length;while(a<b){const m=a+b>>1,c=compare(v.a[m].v,x,at);if(!c)return ok(nat(m));c<0?a=m+1:b=m}return err(nat(a))},starts_with:(v,[o],at)=>deref(o).a.every((c,i)=>v.a[i]&&equal(c.v,v.a[i].v,at)),
  rotate_left:(v,[n])=>{const a=v.a.map(c=>c.v),k=Number(n.n);v.a.forEach((c,i)=>c.v=a[(i+k)%a.length]);return unit},rotate_right:(v,[n])=>{const a=v.a.map(c=>c.v),k=Number(n.n);v.a.forEach((c,i)=>c.v=a[(i-k+a.length)%a.length]);return unit}
 }
 lists.sort_unstable=lists.sort;lists.sort_unstable_by=lists.sort_by
 const tables={
  len:v=>nat(v.m.size),is_empty:v=>!v.m.size,clear:v=>{v.m.clear();return unit},
  insert:(v,[k,x],at)=>{if(v.of){k=fit(k,v.of[0],at,['T','K','V']);if(v.of[1])x=fit(x,v.of[1],at,['T','K','V'])}const id=keyOf(k,at),old=v.m.get(id);if(v.set){if(!old)v.m.set(id,[k,{v:unit}]);return !old}v.m.set(id,[old?old[0]:k,{v:x}]);return old?some(old[1].v):none()},
  get:(v,[k],at)=>{const c=v.m.get(keyOf(k,at));return c?some(borrow(v.set?{v:c[0]}:c[1])):none()},get_mut:(v,[k],at)=>{const c=v.m.get(keyOf(k,at));return c?some(borrow(c[1],true)):none()},contains_key:(v,[k],at)=>v.m.has(keyOf(k,at)),contains:(v,[k],at)=>v.m.has(keyOf(k,at)),
  remove:(v,[k],at)=>{const id=keyOf(k,at),c=v.m.get(id);v.m.delete(id);return v.set?!!c:c?some(c[1].v):none()},keys:v=>fromList(entries(v),([k])=>borrow({v:k})),values:v=>fromList(entries(v),([,c])=>borrow(c)),values_mut:v=>fromList(entries(v),([,c])=>borrow(c,true)),iter:(v,a,at)=>toIter(borrow({v}),at),iter_mut:(v,a,at)=>toIter(borrow({v},true),at),into_iter:(v,a,at)=>toIter(v,at),
  entry:(v,[k],at)=>{if(v.of)k=fit(k,v.of[0],at,['K','T']);return {t:'entry',v,k,id:keyOf(k,at)}},extend:(v,[x],at)=>{for(const y of drain(toIter(x,at)))v.set?tables.insert(v,[y],at):tables.insert(v,y.a.map(c=>c.v),at);return unit},
  first_key_value:v=>{const e=entries(v)[0];return e?some({t:'tup',a:seq([borrow({v:e[0]}),borrow(e[1])])}):none()},last_key_value:v=>{const e=entries(v).at(-1);return e?some({t:'tup',a:seq([borrow({v:e[0]}),borrow(e[1])])}):none()}
 }
 for(const [n,f] of [['union',(x,y)=>[...x.m.values(),...[...y.m].filter(([k])=>!x.m.has(k)).map(e=>e[1])]],['intersection',(x,y)=>[...x.m].filter(([k])=>y.m.has(k)).map(e=>e[1])],['difference',(x,y)=>[...x.m].filter(([k])=>!y.m.has(k)).map(e=>e[1])]])tables[n]=(v,[o])=>{const r=f(v,deref(o));if(v.sorted)r.sort((a,b)=>compare(a[0],b[0]));return fromList(r,([k])=>borrow({v:k}))}
 const slots={or_insert:(e,[x],at)=>{if(!e.v.m.has(e.id))tables.insert(e.v,[e.k,x],at);return borrow(e.v.m.get(e.id)[1],true)},or_insert_with:(e,[f],at)=>e.v.m.has(e.id)?borrow(e.v.m.get(e.id)[1],true):slots.or_insert(e,[call(f,[],at)],at),or_default:(e,a,at)=>e.v.m.has(e.id)?borrow(e.v.m.get(e.id)[1],true):e.v.of?.[1]&&resolve(e.v.of[1]).n!=='_'?slots.or_insert(e,[zero(e.v.of[1])],at):bad('type annotations needed [E0282]',at,'Name the types of the map, as in HashMap<String, i32>.'),and_modify:(e,[f],at)=>{if(e.v.m.has(e.id))call(f,[borrow(e.v.m.get(e.id)[1],true)],at);return e}}
 const good=v=>v.v==='Some'||v.v==='Ok',held=v=>v.a[0].v
 const maybe={
  is_some:v=>good(v),is_ok:v=>good(v),is_none:v=>!good(v),is_err:v=>!good(v),
  unwrap:(v,a,at)=>good(v)?held(v):panic(v.e==='Option'?'called `Option::unwrap()` on a `None` value':'called `Result::unwrap()` on an `Err` value: '+debug(held(v),false,at),at),expect:(v,[m],at)=>good(v)?held(v):panic(text(m)+(v.e==='Result'?': '+debug(held(v),false,at):''),at),
  unwrap_or:(v,[x])=>good(v)?held(v):x,unwrap_or_else:(v,[f],at)=>good(v)?held(v):call(f,v.e==='Result'?[held(v)]:[],at),unwrap_or_default:(v,a,at,ty)=>good(v)?held(v):ty?zero(ty):mk(0n),unwrap_err:(v,a,at)=>good(v)?panic('called `Result::unwrap_err()` on an `Ok` value: '+debug(held(v)),at):held(v),
  map:(v,[f],at)=>good(v)?enumOf(v.e,v.v,[call(f,[held(v)],at)]):v,map_err:(v,[f],at)=>good(v)?v:err(call(f,[held(v)],at)),map_or:(v,[d,f],at)=>good(v)?call(f,[held(v)],at):d,and_then:(v,[f],at)=>good(v)?call(f,[held(v)],at):v,or_else:(v,[f],at)=>good(v)?v:call(f,v.e==='Result'?[held(v)]:[],at),or:(v,[o])=>good(v)?v:o,filter:(v,[f],at)=>good(v)&&call(f,[borrow(v.a[0])],at)?v:none(),is_some_and:(v,[f],at)=>good(v)&&truth(call(f,[held(v)],at),at),
  ok:v=>good(v)?some(held(v)):none(),err:v=>good(v)?none():some(held(v)),ok_or:(v,[x])=>good(v)?ok(held(v)):err(x),ok_or_else:(v,[f],at)=>good(v)?ok(held(v)):err(call(f,[],at)),as_ref:v=>good(v)?enumOf(v.e,v.v,[borrow(v.a[0])]):v,as_mut:v=>good(v)?enumOf(v.e,v.v,[borrow(v.a[0],true)]):v,as_deref:v=>good(v)?enumOf(v.e,v.v,[borrow(v.a[0])]):v,
  cloned:v=>good(v)?some(clone(deref(held(v)))):v,copied:v=>good(v)?some(clone(deref(held(v)))):v,take:v=>{const old=enumOf(v.e,v.v,v.a?[held(v)]:null);v.v='None';v.a=null;return old},replace:(v,[x])=>{const old=enumOf(v.e,v.v,v.a?[held(v)]:null);v.v='Some';v.a=seq([x]);return old},insert:(v,[x])=>{v.v='Some';v.a=seq([x]);return borrow(v.a[0],true)},iter:v=>fromList(v.a?[borrow(v.a[0])]:[]),unwrap_unchecked:v=>held(v)
 }
 function method(e,env,want){
  const at=e.line,n=e.n
  // Methods that pass a wanted type back to their receiver, such as let n: i32 = s.parse().unwrap().
  // An iterator hands the wanted item type back to the closure of its last map.
  const goal=n==='collect'?resolve(e.ty?.[0]||want):null,item=goal&&(goal.n==='Vec'||goal.n==='VecDeque')&&goal.a?.[0]?.n!=='_'?goal.a[0]:null
  const w=want&&resolve(want),hope=e.a.k!=='call.'?null:item?{n:'Items',a:[item]}:!w?null:w.n==='Items'?['filter','take','skip','rev','step_by','take_while','skip_while'].includes(n)?w:null:['unwrap','expect','unwrap_or','unwrap_or_default','unwrap_or_else'].includes(n)?{n:'Result',a:[want]}:n==='map_err'?w:['ok','ok_or','ok_or_else'].includes(n)&&w.a?.length?{n:'Result',a:[w.a[0]]}:null
  const c=hope?{v:value(e.a,env,hope),m:true,temp:true}:look(e.a.k==='call.'||e.a.k==='call'?{k:'paren',a:e.a}:e.a,env),recv=c
  let v=recv.v,m=recv.m;while(v.t==='ref'){m=v.m;v=v.p.v}
  const f=methodOf(v,n)
  if(f&&f.self){
   if(f.self.ref&&f.self.m&&!m)bad('cannot borrow `'+rootName(e.a)+'` as mutable [E0596]',at,'Declare it with `let mut '+rootName(e.a)+'`.')
   const own=recv.v.t==='ref'?recv.v.p:recv.cell||recv
   const args=e.args.map((x,i)=>value(x,env,f.ps[i]?.[1]))
   return call(f,[f.self.ref?{t:'ref',m:f.self.m,p:own}:isCopy(v)?clone(v):recv.v.t==='ref'?bad('cannot move out of a borrow [E0507]',at,'Let the method take &self, or call .clone().'):take(recv,e.a.k==='path'||e.a.k==='field'?{line:at}:e),...args],at)
  }
  if(v.f?.[n]&&deref(v.f[n].v).t==='fn')bad('no method named `'+n+'` found, but there is a field [E0599]',at,'Write (value.'+n+')(…) to call a function kept in a field.')
  if(changers.has(n)&&!(v.t==='iter'&&recv.temp)&&!m&&(['vec','String','map','iter'].includes(v.t)||v.t==='enum'&&['take','replace','insert','as_mut'].includes(n)))bad('cannot borrow `'+rootName(e.a)+'` as mutable, as it is not declared as mutable [E0596]',at,'Declare it with `let mut '+rootName(e.a)+'`.')
  let ty=e.ty?.[0]
  if(!ty&&['collect','sum','product','unwrap_or_default'].includes(n))ty=want
  if(!ty&&n==='parse')ty=resolve(want)?.a?.[0]
  // What goes into a collection of a known type has that type.
  const hints=v.t==='vec'&&v.of?(n==='insert'?[null,v.of]:/^push/.test(n)?[v.of]:[]):v.t==='map'&&v.of&&n==='insert'?v.of:[]
  const args=e.args.map((x,i)=>value(x,env,hints[i])),first=args[0]
  if(n==='map'&&w?.n==='Items'&&first?.t==='fn'&&first.ps&&!first.ret)args[0]={...first,ret:w.a[0]}
  if(n==='clone'||n==='to_owned'&&text(v)===null)return clone(v)
  if(n==='cmp'||n==='partial_cmp'){const r=compare(v,first,at);if(n==='cmp'&&v.t==='flt')bad('`f64` does not implement `Ord` [E0599]',at,'Use partial_cmp or total_cmp.');return n==='cmp'?order(r):Number.isNaN(r)?none():some(order(r))}
  if(n==='total_cmp')return order(compare(v,first,at))
  if((n==='max'||n==='min')&&args.length){const w=fitPair(v,first,at);return (compare(w[0],w[1],at)>0)===(n==='max')?w[0]:w[1]}
  if(n==='clamp'&&args.length===2){const lo=fitPair(first,v,at)[0],hi=fitPair(args[1],v,at)[0];return compare(v,lo,at)<0?lo:compare(v,hi,at)>0?hi:v}
  if((n==='eq'||n==='ne')&&args.length)return equal(v,first,at)===(n==='eq')
  if(v.t==='fmt'){if(n==='write_str'){v.s+=text(first);return ok(unit)}if(n==='pad'){v.s+=text(first);return ok(unit)}}
  let table
  if(v.t==='iter'||v.t==='range'){
   if(v.t==='range'&&n==='contains')return (!v.a||compare(v.a,first,at)<=0)&&(!v.b||(v.inc?compare(first,v.b,at)<=0:compare(first,v.b,at)<0))
   if(v.t==='range'&&n==='is_empty')return compare(v.a,v.b)>=0
   if(!(n in adapters)&&!(n in enders)&&n==='to_string')return str(drain(v).map(x=>text(x)).join(''))
   const it=toIter(v,at);if(n in adapters)return adapters[n](it,args,at);if(n in enders)return enders[n](it,args,at,ty)
  }
  else if(text(v)!==null&&v.t!=='chr'){
   if(v.t==='String'){if(n==='push'){if(first.t!=='chr')bad('mismatched types: expected `char`, found `'+kindName(first)+'` [E0308]',at,'Use push_str to add a string.');v.s+=first.s;return unit}if(n==='push_str'){v.s+=text(first);return unit}if(n==='pop'){const a=chars(v.s),l=a.pop();v.s=a.join('');return l?some(ch(l)):none()}if(n==='clear'){v.s='';return unit}if(n==='insert'||n==='insert_str'){const b=slice(v,{b:first},at);v.s=b+text(args[1])+v.s.slice(b.length);return unit}if(n==='remove'){const b=slice(v,{b:first},at),l=chars(v.s.slice(b.length))[0];v.s=b+v.s.slice(b.length+l.length);return ch(l)}if(n==='truncate'){v.s=slice(v,{b:first},at);return unit}if(n==='extend'){v.s+=drain(toIter(first,at)).map(x=>text(x)).join('');return unit}if(n==='capacity')return nat(v.s.length);if(n==='into_bytes')return {...words.as_bytes(v.s),fixed:false};if(n==='retain'){v.s=chars(v.s).filter(x=>call(first,[ch(x)],at)).join('');return unit}}
   if(n in words)return words[n](text(v),args,at,ty)
  }
  else if(v.t==='chr'&&n in letters)return letters[n](v.s,args)
  else if(v.t==='int'){if(n==='to_string')return str(String(v.n));if(n in ints)return ints[n](v,args,at);if(n==='into')return want?fit(want.n[0]==='f'?fl(Number(v.n)):mk(v.n,limits[resolve(want).n]?resolve(want).n:v.w),want,at):v;if(n==='sqrt'||n==='powi'||n==='powf')bad('no method named `'+n+'` found for an integer [E0599]',at,'Convert it first with `as f64`.')}
  else if(v.t==='flt'){if(n==='to_string')return str(display(v,at));if(n==='is_nan')return Number.isNaN(v.n);if(n==='is_finite')return Number.isFinite(v.n);if(n==='is_infinite')return Math.abs(v.n)===Infinity;if(n==='is_sign_negative')return v.n<0||Object.is(v.n,-0);if(n==='sin_cos')return {t:'tup',a:seq([fl(Math.sin(v.n)),fl(Math.cos(v.n))])};if(n==='log')return fl(Math.log(v.n)/Math.log(first.n));if(n==='into')return v;if(Object.hasOwn(reals,n)){if(n==='powi'&&deref(first).t!=='int'||n==='powf'&&deref(first).t!=='flt')bad('mismatched types: '+n+' takes '+(n==='powi'?'an integer':'a decimal number')+' [E0308]',at);return fl(reals[n](v.n,args),v.w)}}
  else if(v.t==='vec'){table=lists;if(!(n in lists)&&(n in adapters||n in enders))bad('no method named `'+n+'` found for `'+kindName(v)+'` [E0599]',at,'Call .iter() first.');if(v.fixed&&['push','pop','insert','remove','extend','truncate','retain','clear'].includes(n))bad('no method named `'+n+'` found for an array [E0599]',at,'An array has a fixed length. Use vec![…] for a list that can grow.')}
  else if(v.t==='map')table=tables
  else if(v.t==='entry')table=slots
  else if(v.t==='enum'&&['Option','Result'].includes(v.e)){
   if(n==='unwrap_or'&&first.t==='int'&&good(v))return fitPair(held(v),first,at)[0]
   table=maybe
  }
  else if(v.t==='enum'&&v.e==='Ordering'){if(n==='reverse')return order(-signOf(v));if(n==='then')return v.v==='Equal'?first:v;if(n==='then_with')return v.v==='Equal'?call(first,[],at):v;if(n.startsWith('is_'))return {is_lt:signOf(v)<0,is_gt:signOf(v)>0,is_eq:!signOf(v),is_le:signOf(v)<=0,is_ge:signOf(v)>=0}[n]}
  else if(typeof v==='boolean'){if(n==='then')return v?some(call(first,[],at)):none();if(n==='then_some')return v?some(first):none()}
  if(table&&Object.hasOwn(table,n)){
   if(n==='into_iter'){
    if(recv.v.t==='ref')return toIter(recv.v,at)
    if(!isCopy(v)&&'n' in (recv.cell||recv))(recv.cell||recv).moved=at
   }
   return table[n](v,args,at,ty)
  }
  if(n==='to_string')return str(display(v,at))
  if(['borrow','as_ref','to_owned','as_mut','iter'].includes(n)&&v.t!=='struct')return borrow({v})
  if(n==='into'&&want){const to=resolve(want).n,m=methods.get(to)?.get('from');if(m)return call(m,[v],at);return v}
  if(v.t==='struct'&&methodOf(v,'next')&&(n in adapters||n in enders)){const it=toIter(recv.v.t==='ref'?recv.v:borrow(recv.cell||recv,true),at);return n in adapters?adapters[n](it,args,at):enders[n](it,args,at,ty)}
  const pool=v.t==='struct'||v.t==='enum'&&types.has(v.e)?[...(methods.get(typeName(v))?.keys()||[])]:Object.keys(table||(text(v)!==null?words:v.t==='iter'?{...adapters,...enders}:v.t==='int'?ints:v.t==='flt'?reals:{}))
  if(types.has(typeName(v)))bad('no method named `'+n+'` found for `'+kindName(v)+'` [E0599]',at,near(n,pool))
  // The full language has many more methods than this runner, so an unknown one is not called an error.
  throw new Fault('unsupported','The method `'+n+'` of `'+kindName(v)+'` is not known here.',at,near(n,pool)||'If Rust has it, the full compiler will accept it.')
 }
 const fitPair=(a,b,at)=>{a=deref(a);b=deref(b);if(a.t==='int'&&b.t==='int'){const w=a.w||b.w;return [mk(a.n,w),mk(b.n,w)]}return [a,b]}

 function declare(items,env){
  for(const it of items){
   if(it.k==='fndef'){if(fns.has(it.n)&&!env)bad('the name `'+it.n+'` is defined multiple times [E0428]',it.line);it.t='fn';fns.set(it.n,it)}
   // Remember where each name of a use line comes from: use List::{Cons, Nil} or use Suit::*.
   if(it.k==='use'){const i=it.w.lastIndexOf('::'),many=it.w.indexOf('{'),from=many>0?it.w[many-2]:it.w[i-1];if(from)uses.push([from,it.w.slice(many>0?many+1:i+1).filter(x=>/^[A-Z*]/.test(x))])}
   if(it.k==='struct'||it.k==='enum')types.set(it.n,it)
   if(it.k==='alias')alias.set(it.n,it.ty)
   if(it.k==='trait')traits.set(it.n,it)
  }
  for(const it of items)if(it.k==='impl'){
   const owner=it.ty.n==='&'?it.ty.a[0].n:it.ty.n,own=it.g.includes(owner)?'*':owner
   if(!methods.has(own))methods.set(own,new Map())
   const table=methods.get(own),add=(m,key=m.n)=>{m.t='fn';table.set(key,{...m,owner,g:[...m.g,...it.g]})}
   for(const m of it.m)add(m,m.n==='fmt'?'fmt@'+it.tr?.n:m.n)
   for(const c of it.c)consts.set(own+'::'+c.n,{lazy:c})
   const tr=it.tr&&traits.get(it.tr.n)
   if(tr)for(const m of tr.m){if(it.m.some(x=>x.n===m.n))continue;if(!m.e)bad('not all trait items implemented, missing: `'+m.n+'` [E0046]',it.line);add(m)}
  }
  const all=[...items.filter(i=>i.k==='constdef').map(i=>[i.n,i])];for(const [k,c] of consts)if(c.lazy)all.push([k,c.lazy])
  for(const [k,c] of all)consts.set(k,{v:fit(value(c.e,scope(null),c.ty),c.ty,c.line)})
 }
 const done=(error=null)=>({out,error})
 try{
  declare(parse(src))
  const main=fns.get('main');if(!main)bad('`main` function not found in this program [E0601]',0,'Every program starts at fn main() { … }.')
  const r=main.ret?call({...main},[],main.line):call(main,[],main.line)
  if(r&&r.v==='Err'){out+='Error: '+debug(r.a[0].v)+'\n'}
  return done()
 }catch(x){
  if(x instanceof Fault){if(x.kind==='compile'||x.kind==='unsupported')return {out:'',error:{kind:x.kind,text:x.message,line:x.line,help:x.help}};return done({kind:'panic',text:x.message,line:x.line})}
  if(x instanceof Leave)return done({kind:'compile',text:'`'+x.k+'` outside of a loop [E0268]',line:0})
  if(x instanceof RangeError)return done({kind:'panic',text:'thread main has overflowed its stack. A function may be calling itself without end.'})
  return {out:'',error:{kind:'unsupported',text:'This program uses something the built-in runner does not understand.',detail:String(x&&x.stack||x)}}
 }
}
return run
})()

'use strict'
// Computer science. The interpreter that runs Rust in the page is in rust.js, which the builder places before this file.
window.simulations['computer-science']={
'rust-editor'(k){
 const samples=[
  ['Hello','fn main() {\n    let name = "world";\n    println!("Hello, {name}!");\n\n    for n in 1..=5 {\n        println!("{n} squared is {}", n * n);\n    }\n}\n'],
  ['Ownership: repair it','// This program has a mistake. Run it, read the message and repair it.\nfn main() {\n    let letter = String::from("Dear reader");\n    let post_box = letter;\n    println!("In the box: {post_box}");\n    println!("In my hand: {letter}");\n}\n'],
  ['Guess the pattern','fn collatz(mut n: u64) -> Vec<u64> {\n    let mut path = vec![n];\n    while n != 1 {\n        n = if n % 2 == 0 { n / 2 } else { 3 * n + 1 };\n        path.push(n);\n    }\n    path\n}\n\nfn main() {\n    for start in [6, 7, 27] {\n        let path = collatz(start);\n        let top = path.iter().max().unwrap();\n        println!("{start}: {} steps, highest {top}", path.len() - 1);\n    }\n}\n'],
  ['Count words','use std::collections::BTreeMap;\n\nfn main() {\n    let text = "the cat saw the dog and the dog saw the moon";\n    let mut counts: BTreeMap<&str, i32> = BTreeMap::new();\n    for word in text.split_whitespace() {\n        *counts.entry(word).or_insert(0) += 1;\n    }\n    for (word, n) in &counts {\n        println!("{word:<5} {}", "#".repeat(*n as usize));\n    }\n}\n'],
  ['Shapes and match','#[derive(Debug)]\nenum Shape {\n    Circle { radius: f64 },\n    Rectangle { width: f64, height: f64 },\n}\n\nimpl Shape {\n    fn area(&self) -> f64 {\n        match self {\n            Shape::Circle { radius } => std::f64::consts::PI * radius * radius,\n            Shape::Rectangle { width, height } => width * height,\n        }\n    }\n}\n\nfn main() {\n    let shapes = vec![\n        Shape::Circle { radius: 1.5 },\n        Shape::Rectangle { width: 2.0, height: 3.5 },\n    ];\n    for shape in &shapes {\n        println!("{shape:?} has area {:.2}", shape.area());\n    }\n}\n'],
  ['Errors with Result','fn half(text: &str) -> Result<i32, String> {\n    let n: i32 = text.parse().map_err(|_| format!("{text:?} is not a number"))?;\n    if n % 2 != 0 {\n        return Err(format!("{n} is odd"));\n    }\n    Ok(n / 2)\n}\n\nfn main() {\n    for text in ["42", "7", "seven"] {\n        match half(text) {\n            Ok(n) => println!("half of {text} is {n}"),\n            Err(why) => println!("no answer: {why}"),\n        }\n    }\n}\n'],
  ['Game of Life','const W: usize = 24;\nconst H: usize = 10;\n\nfn step(old: &Vec<Vec<bool>>) -> Vec<Vec<bool>> {\n    let mut new = vec![vec![false; W]; H];\n    for y in 0..H {\n        for x in 0..W {\n            let mut near = 0;\n            for dy in [H - 1, 0, 1] {\n                for dx in [W - 1, 0, 1] {\n                    if (dx != 0 || dy != 0) && old[(y + dy) % H][(x + dx) % W] {\n                        near += 1;\n                    }\n                }\n            }\n            new[y][x] = near == 3 || (near == 2 && old[y][x]);\n        }\n    }\n    new\n}\n\nfn main() {\n    let mut world = vec![vec![false; W]; H];\n    for (y, x) in [(0, 1), (1, 2), (2, 0), (2, 1), (2, 2)] {\n        world[y][x] = true; // a glider\n    }\n    for time in 0..4 {\n        println!("time {}", time * 4);\n        for row in &world {\n            let line: String = row.iter().map(|&c| if c { \'O\' } else { \'.\' }).collect();\n            println!("{line}");\n        }\n        for _ in 0..4 {\n            world = step(&world);\n        }\n    }\n}\n']]
 const {view,panel}=k.split(),{esc}=k
 const box=k.add(view,'div','codeEdit'),gutter=k.add(box,'pre','gutter'),paint=k.add(box,'pre'),text=k.add(box,'textarea')
 gutter.setAttribute('aria-hidden','true');paint.setAttribute('aria-hidden','true')
 text.setAttribute('aria-label','Rust program. Press Escape and then Tab to leave the editor.');text.spellcheck=false;text.autocapitalize='off';text.setAttribute('autocorrect','off');text.wrap='off'
 let bad=0,free=false
 const words=/^(?:as|break|const|continue|else|enum|false|fn|for|if|impl|in|let|loop|match|mod|move|mut|pub|ref|return|self|Self|static|struct|trait|true|type|use|where|while|dyn)$/
 const color=s=>s.replace(/(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"?|'(?:\\.|[^'\\])')|\b(\d[\w.]*)|\b([A-Za-z_]\w*)|([&<>])/g,(m,c,q,n,w)=>c?'<span class="cm">'+esc(m)+'</span>':q?'<span class="st">'+esc(m)+'</span>':n?'<span class="nu">'+m+'</span>':w?(words.test(w)?'<span class="kw">'+w+'</span>':w):esc(m))
 const slide=()=>{paint.scrollTop=text.scrollTop;paint.scrollLeft=text.scrollLeft;gutter.scrollTop=text.scrollTop}
 const draw=()=>{paint.innerHTML=color(text.value)+'\n\n\n';gutter.innerHTML=text.value.split('\n').map((_,i)=>i+1===bad?'<b>'+(i+1)+'</b>':i+1).join('\n')+'\n\n\n';slide()}
 text.oninput=()=>{bad=0;k.keep('code',text.value);draw()};text.onscroll=slide
 const insert=s=>{if(!document.execCommand('insertText',false,s)){text.setRangeText(s,text.selectionStart,text.selectionEnd,'end');text.oninput()}}
 text.onkeydown=e=>{
  if(e.key==='Escape'){free=true;return}
  if(e.key==='Tab'&&!free){e.preventDefault();if(!e.shiftKey)insert('    ');return}
  free=false
  if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)){e.preventDefault();here();return}
  if(e.key==='Enter'){e.preventDefault();const before=text.value.slice(0,text.selectionStart),line=before.split('\n').at(-1),pad=/^ */.exec(line)[0]+(/[{([]\s*$/.test(line)?'    ':'');insert('\n'+pad)}
  if(e.key==='}'){const a=text.selectionStart,line=text.value.slice(0,a).split('\n').at(-1);if(line&&!line.trim()&&line.length>=4&&a===text.selectionEnd){e.preventDefault();text.setSelectionRange(a-4,a);insert('}')}}
 }
 const pick=k.select(panel,'Example',samples.map(s=>s[0]),i=>{const old=text.value;text.value=samples[i][1];text.oninput();out.textContent='';say.textContent='Press Run here to see what this program prints.'
  if(old.trim()&&!samples.some(s=>s[1]===old)){undo.hidden=false;undo.onclick=()=>{text.value=old;text.oninput();undo.hidden=true}}else undo.hidden=true})
 const row=k.row(panel);k.button(row,'Run here',()=>here(),true);const full=k.button(row,'Run with the full compiler',()=>send());const undo=k.button(row,'Bring back my program',()=>{});undo.hidden=true
 k.note(panel,'<b>Run here</b> understands a large part of beginner Rust and keeps your code in this page. The full compiler sends your code to play.rust-lang.org and needs a connection. Ctrl or Command with Enter also runs the program here.')
 const say=k.status(panel,'Press Run here to see what this program prints.')
 const out=k.add(view,'pre','codeOut');out.tabIndex=0;out.setAttribute('aria-label','Output of the program')
 function here(){
  say.textContent='Running …';bad=0
  k.after(20,()=>{
   const t=performance.now(),r=rustRun(text.value),ms=performance.now()-t,x=r.error
   out.textContent=r.out;bad=x?.line||0;draw()
   if(!x){say.innerHTML='<b>Finished</b> in '+(ms<10?k.round(ms,1):Math.round(ms))+' ms.'+(r.out?'':' The program printed nothing.');return}
   const where=x.line?' on line '+x.line:''
   say.innerHTML='<b class="simBad">'+({compile:'Error',panic:'The program panicked',unsupported:'Not available here'}[x.kind])+where+'.</b> '+esc(x.text).replaceAll('\n','<br>').replace(/`([^`]+)`/g,'<code>$1</code>')+(x.help?'<br>'+esc(x.help).replace(/`([^`]+)`/g,'<code>$1</code>'):'')+(x.kind==='unsupported'?'<br>Try the full compiler.':'')
  })
 }
 async function send(){
  full.disabled=true;say.textContent='The Rust Playground is compiling your program …';bad=0;draw()
  const stop=new AbortController(),clock=setTimeout(()=>stop.abort(),40000);k.ends(()=>{clearTimeout(clock);stop.abort()})
  try{
   const r=await fetch('https://play.rust-lang.org/execute',{method:'POST',signal:stop.signal,credentials:'omit',referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json'},body:JSON.stringify({channel:'stable',mode:'debug',edition:'2024',crateType:'bin',tests:false,backtrace:false,code:text.value})})
   if(!r.ok)throw Error(r.status===429?'busy':'status '+r.status)
   const d=await r.json(),err=(d.stderr||'').replace(/^\s*(Compiling|Finished|Running) .*\n?/gm,'').trim()
   out.textContent=(d.stdout||'')+(err?(d.stdout?'\n':'')+err:'')
   bad=+(/-->\s*src\/main\.rs:(\d+)/.exec(err)||/src\/main\.rs:(\d+)/.exec(err)||[])[1]||0;if(d.success)bad=0;draw()
   say.innerHTML=d.success?'<b>Finished.</b> The real Rust compiler built and ran this program.':'<b class="simBad">The real compiler or the program stopped.</b> Its message is under the editor.'
  }catch(e){if(place())say.textContent=e.message==='busy'?'The Rust Playground is busy. Wait a moment and try again.':'The Rust Playground did not answer. Check your connection, or use Run here.'}
  full.disabled=false
 }
 const place=()=>say.isConnected
 const mine=k.keep('code');text.value=mine&&mine.trim()?mine:samples[0][1];const own=samples.findIndex(s=>s[1]===text.value);if(own>=0)pick.value=own;draw()
},

'pocket-processor'(k){
 const programs=[
  ['Add 1 to 10','; A holds the sum, B counts down\n      set A 0\n      set B 10\nloop: add A B\n      sub B 1\n      jnz B loop\n      out A\n      halt'],
  ['Multiply 6 by 7','; the processor cannot multiply, so it adds\n      set A 6\n      set B 7\n      set C 0\nagain: add C A\n      sub B 1\n      jnz B again\n      out C\n      halt'],
  ['Fibonacci numbers','      set A 0\n      set B 1\n      set D 10\nnext: out A\n      mov C A\n      add C B\n      mov A B\n      mov B C\n      sub D 1\n      jnz D next\n      halt'],
  ['Largest of three','; memory cells 0, 1 and 2 hold the numbers\n      set A 14\n      store A 0\n      set A 52\n      store A 1\n      set A 33\n      store A 2\n      load A 0\n      load B 1\n      jlt A B useb\n      jmp two\nuseb: mov A B\ntwo:  load B 2\n      jlt A B usec\n      jmp done\nusec: mov A B\ndone: out A\n      halt']]
 const shape={set:'rn',mov:'rr',add:'rx',sub:'rx',load:'rx',store:'rx',jmp:'l',jnz:'rl',jlt:'rrl',out:'r',halt:''}
 const {view,panel}=k.split()
 k.select(view,'Program',programs.map(p=>p[0]),i=>{code.value=programs[i][1];reset()})
 const code=k.area(view,'Edit the program',programs[0][1],()=>reset(),13);code.style.fontFamily='monospace';code.wrap='off'
 k.note(view,'<b>set</b> A 5 · <b>mov</b> A B · <b>add</b> A B or a number · <b>sub</b> A 1 · <b>load</b> A 3 reads cell 3 · <b>store</b> A 3 writes it · <b>jmp</b> name · <b>jnz</b> A name jumps when A is not zero · <b>jlt</b> A B name jumps when A is less than B · <b>out</b> A · <b>halt</b>. A semicolon begins a remark.')
 const row=k.row(panel)
 let ops,labels,r,mem,at,out,steps,fault,ended
 const run=k.player(row,()=>{for(let i=0;i<speed();i++)if(!step())return false;show()},'Run')
 k.button(row,'Step',()=>{run.stop();step();show()});k.button(row,'Reset',()=>reset())
 const quick=k.choice(panel,'Speed',['Slow','Fast'],null);let wait=0;const speed=()=>quick.value?4:(wait=(wait+1)%14)===0?1:0
 const box=k.status(panel),state=k.add(panel,'div')
 function read(){
  ops=[];labels={};fault=''
  code.value.split('\n').forEach((line,n)=>{
   let s=line.split(';')[0].trim();const m=/^([a-z]\w*):\s*/i.exec(s);if(m){labels[m[1]]=ops.length;s=s.slice(m[0].length)}
   if(s)ops.push({n:n+1,w:s.split(/[\s,]+/),s})
  })
  for(const {n,w:[op,...a]} of ops){
   const kinds=shape[op];if(kinds===undefined){fault='Line '+n+': there is no instruction “'+op+'”.';return}
   if(a.length!==kinds.length){fault='Line '+n+': “'+op+'” takes '+kinds.length+(kinds.length===1?' part.':' parts.');return}
   a.forEach((v,i)=>{const t=kinds[i],reg=/^[ABCD]$/.test(v),num=/^-?\d+$/.test(v);if(!fault&&(t==='r'&&!reg||t==='n'&&!num||t==='x'&&!reg&&!num||t==='l'&&!(v in labels)))fault='Line '+n+': “'+v+'” should be '+({r:'a register, A to D',n:'a whole number',x:'a register or a number',l:'a name that marks a line'}[t])+'.'})
   if(fault)return
  }
 }
 function step(){
  if(fault||ended)return false
  if(at>=ops.length){ended='The program ran past its last line. End it with halt.';return false}
  if(++steps>100000){ended='Stopped after 100,000 steps. This loop may never end.';return false}
  const [op,a,b,c]=ops[at].w,val=x=>/^[ABCD]$/.test(x)?r[x]:+x;at++
  const cell=()=>{const i=val(b);if(i<0||i>15){ended='There is no memory cell '+i+'. The cells run from 0 to 15.';return -1}return i}
  if(op==='set'||op==='mov')r[a]=val(b);else if(op==='add')r[a]+=val(b);else if(op==='sub')r[a]-=val(b)
  else if(op==='load'){const i=cell();if(i>=0)r[a]=mem[i]}else if(op==='store'){const i=cell();if(i>=0)mem[i]=r[a]}
  else if(op==='jmp')at=labels[a];else if(op==='jnz'){if(r[a])at=labels[b]}else if(op==='jlt'){if(r[a]<r[b])at=labels[c]}
  else if(op==='out')out.push(r[a]);else if(op==='halt'){ended='Halted after '+steps+' steps.';at--}
  return !ended
 }
 function show(){
  const next=ops[at]
  box.innerHTML=fault?'<b class="simBad">'+k.esc(fault)+'</b>':(ended?'<b>'+ended+'</b>':'Step '+steps+'. Next: '+(next?'line '+next.n+', <code>'+k.esc(next.s)+'</code>':'nothing'))+'<br>Output: <b>'+(out.join(', ')||'none yet').replaceAll('-','−')+'</b>'
  state.innerHTML='<table><thead><tr>'+['A','B','C','D'].map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody><tr>'+['A','B','C','D'].map(x=>'<td>'+String(r[x]).replace('-','−')+'</td>').join('')+'</tr></tbody></table><table aria-label="Memory cells 0 to 15"><tbody>'+[0,1].map(y=>'<tr>'+Array.from({length:8},(_,x)=>'<td><small>'+(y*8+x)+'</small><br>'+mem[y*8+x]+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
 }
 function reset(){run.stop();r={A:0,B:0,C:0,D:0};mem=Array(16).fill(0);at=steps=0;out=[];ended='';read();show()}
 reset()
},

'maze-search'(k){
 const W=31,H=19,{view,panel}=k.split()
 let wall,start,goal,order=[],path=[],seen=0
 const S=20,id=(x,y)=>y*W+x
 const c=k.canvas(view,W*S,H*S,'A grid with walls, a start on the left and a goal on the right.',pen=>{
  const rank=new Map(order.slice(0,seen).map((v,i)=>[v,i]))
  for(let i=0;i<W*H;i++){const x=i%W*S,y=(i/W|0)*S;pen.fillStyle=wall[i]?k.color('ink'):rank.has(i)?k.color('neg'):k.color('paper');pen.globalAlpha=rank.has(i)&&!wall[i]?.25+.5*rank.get(i)/order.length:1;pen.fillRect(x+.5,y+.5,S-1,S-1)}
  pen.globalAlpha=1;const mid=i=>[i%W*S+S/2,(i/W|0)*S+S/2]
  if(seen>=order.length&&path.length)k.line(pen,path.map(mid),k.color('red'),6)
  k.dot(pen,...mid(start),8,k.color('red'),k.color('paper'));pen.fillStyle=k.color('red');const [gx,gy]=mid(goal);pen.fillRect(gx-8,gy-8,16,16);pen.strokeStyle=k.color('paper');pen.lineWidth=2;pen.strokeRect(gx-8,gy-8,16,16)
  if(cur>=0&&document.activeElement===c.el){const [x,y]=mid(cur);pen.strokeStyle=k.color('red');pen.lineWidth=3;pen.strokeRect(x-9,y-9,18,18)}
 })
 let mode=null,cur=-1
 const cell=e=>{const [x,y]=c.at(e);return id(Math.max(0,Math.min(W-1,x/S|0)),Math.max(0,Math.min(H-1,y/S|0)))}
 const clean=()=>{play.stop();order=[];path=[];seen=0}
 c.el.style.touchAction='none';c.el.tabIndex=0
 c.el.onpointerdown=e=>{const i=cell(e);clean();mode=i===start?'start':i===goal?'goal':wall[i]?'open':'wall';c.el.setPointerCapture(e.pointerId);paint(i)}
 c.el.onpointermove=e=>{if(mode)paint(cell(e))};c.el.onpointerup=()=>mode=null
 c.el.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-W,ArrowDown:W}[e.key];if(cur<0)cur=start;if(d){e.preventDefault();const n=cur+d;if(n>=0&&n<W*H&&(Math.abs(d)>1||(n/W|0)===(cur/W|0)))cur=n;c.draw()}if(e.key===' '){e.preventDefault();clean();mode=wall[cur]?'open':'wall';paint(cur);mode=null}}
 function paint(i){if(mode==='start'){if(!wall[i]&&i!==goal)start=i}else if(mode==='goal'){if(!wall[i]&&i!==start)goal=i}else if(i!==start&&i!==goal)wall[i]=mode==='wall';box.textContent='Press Search to try this map.';c.draw()}
 const how=k.choice(panel,'Search',['Breadth first','Depth first','Greedy','A*'],()=>{clean();c.draw()},3)
 const row=k.row(panel),play=k.player(row,()=>{seen=Math.min(order.length,seen+3);c.draw();if(seen>=order.length){report();return false}},'Search')
 play.button.onclick=()=>{if(play.on){play.stop();return}if(!order.length||seen>=order.length)search();if(k.still()){seen=order.length;c.draw();report()}else play.start()}
 k.button(row,'New maze',()=>{carve();fresh()});k.button(row,'Clear walls',()=>{wall.fill(false);fresh()})
 k.button(k.row(panel),'Compare all four',()=>{const old=how.value;const rows=[0,1,2,3].map(i=>{how.value=i;search();return [['Breadth first','Depth first','Greedy','A*'][i],order.length,path.length?path.length-1:'none']});how.value=old;clean();c.draw();box.innerHTML='<table><thead><tr><th>Search</th><th>Visited</th><th>Path</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+r.join('</td><td>')+'</td></tr>').join('')+'</tbody></table>'})
 const box=k.status(panel);k.note(panel,'Drag to draw or erase walls. Drag the dot or the square to move the start or the goal. With a keyboard, use the arrow keys and Space.')
 const near=i=>[i%W?i-1:-1,i%W<W-1?i+1:-1,i-W,i+W].filter(j=>j>=0&&j<W*H&&!wall[j]),far=i=>Math.abs(i%W-goal%W)+Math.abs((i/W|0)-(goal/W|0))
 function search(){
  const m=how.value,from=new Map([[start,-1]]),dist=new Map([[start,0]]),done=new Set();let open=[start];order=[];path=[];seen=0
  while(open.length){
   let at=0;if(m===1)at=open.length-1;if(m>1){let best=1e9;open.forEach((v,i)=>{const s=far(v)*1.0001+(m===3?dist.get(v):0);if(s<best){best=s;at=i}})}
   const i=open.splice(at,1)[0];if(done.has(i))continue;done.add(i);order.push(i);if(i===goal)break
   for(const j of near(i)){const d=dist.get(i)+1;if(done.has(j)||(m!==1&&dist.has(j)&&dist.get(j)<=d))continue;dist.set(j,d);from.set(j,i);open.push(j)}
  }
  if(done.has(goal))for(let i=goal;i>=0;i=from.get(i))path.unshift(i)
 }
 const report=()=>box.innerHTML=path.length?'It visited <b>'+order.length+'</b> squares and found a path of <b>'+(path.length-1)+'</b> steps.':'It visited '+order.length+' squares. <b>No path leads to the goal.</b>'
 function carve(){
  wall=Array(W*H).fill(true);const stack=[id(1,1)];wall[id(1,1)]=false
  while(stack.length){const i=stack.at(-1),x=i%W,y=i/W|0,go=[[2,0],[-2,0],[0,2],[0,-2]].filter(([a,b])=>x+a>0&&x+a<W&&y+b>0&&y+b<H&&wall[id(x+a,y+b)]);if(!go.length){stack.pop();continue}const [a,b]=go[Math.random()*go.length|0];wall[id(x+a/2,y+b/2)]=wall[id(x+a,y+b)]=false;stack.push(id(x+a,y+b))}
  // Open a few extra gaps, so that more than one path exists.
  for(let n=0;n<70;n++){const x=1+(Math.random()*(W-2)|0),y=1+(Math.random()*(H-2)|0);wall[id(x,y)]=false}
 }
 function fresh(){clean();start=id(1,1);goal=id(W-2,H-2);wall[start]=wall[goal]=false;box.textContent='Choose a search and press Search.';c.draw()}
 carve();fresh()
}
}
