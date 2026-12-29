'use strict';
;(function(){
// BEGIN CORE
// Fees for a new limited liability company, read on 22 and 23 December 2026. Each row holds the postal code, the name,
// the cost to form, the usual repeating fee, how many years it covers, a yearly state tax that every company owes, and the official page.
const states=[
 ['AL','Alabama',200,0,1,0,'https://www.sos.alabama.gov/sites/default/files/form-files/FeeSchedule.pdf','A new company files a first privilege tax form within two and a half months. No tax is due if it comes to $100 or less.'],
 ['AK','Alaska',250,100,2,0,'https://www.commerce.alaska.gov/web/cbpl/Corporations/CorporationFormsFees','The state business license is separate.'],
 ['AZ','Arizona',50,0,1,0,'https://azcc.gov/docs/default-source/corps-files/fee-schedules/fee-schedule-llcs.pdf','In some counties the approval must also be published.'],
 ['AR','Arkansas',45,0,1,150,'https://www.sos.arkansas.gov/business-commercial-services-bcs/forms-fees/llc','The franchise tax is due on 1 May.'],
 ['CA','California',70,20,2,800,'https://www.ftb.ca.gov/file/business/types/limited-liability-company/index.html','The first $20 statement is due within 90 days. The tax is owed even without sales. It is $400 for the first tax year of an LLC that starts in 2027, 2028 or 2029, unless the LLC is taxed as a corporation. A fee is added when California income reaches $250,000.'],
 ['CO','Colorado',50,25,1,0,'https://www.sos.state.co.us/pubs/info_center/fees/business.html',''],
 ['CT','Connecticut',120,80,1,0,'https://business.ct.gov/knowledge-base/articles/domestic-limited-liability-companies-forms-and-fees','The report is due by 31 March.'],
 ['DE','Delaware',110,0,1,400,'https://corp.delaware.gov/alt-entitytaxinstructions/','The tax is due on 1 June. Older guides give $300.'],
 ['DC','District of Columbia',99,300,2,0,'https://dlcp.dc.gov/node/1621921',''],
 ['FL','Florida',125,138.75,1,0,'https://dos.fl.gov/sunbiz/forms/fees/llc-fees/','After 1 May the report costs $538.75.'],
 ['GA','Georgia',110,60,1,0,'https://sos.ga.gov/sites/default/files/forms/Reference%20-%20Filing%20Fees_0.pdf','Both figures include a $10 service charge.'],
 ['HI','Hawaii',50,15,1,0,'https://cca.hawaii.gov/breg/registration/dllc/fees/',''],
 ['ID','Idaho',100,0,1,0,'https://sos.idaho.gov/business-forms/','A yearly report is still required.'],
 ['IL','Illinois',150,75,1,0,'https://ilga.gov/Documents/legislation/ilcs/documents/080501800K50-10.htm',''],
 ['IN','Indiana',96,31,2,0,'https://www.in.gov/sos/business/business-entity-reports','Forming by mail costs $100, and the report by mail costs $50.'],
 ['IA','Iowa',50,30,2,0,'https://sos.iowa.gov/businesses/business-entity-forms-and-fees','The report is due by 1 April of odd years.'],
 ['KS','Kansas',85,90,2,0,'https://www.sos.ks.gov/forms/business_services/dl.pdf','On paper it costs $90, and the report $110. Lower fees are reported from 1 January 2027, so check before you file.'],
 ['KY','Kentucky',40,15,1,0,'https://www.sos.ky.gov/bus/business-filings/Pages/Fees.aspx',''],
 ['LA','Louisiana',125,35,1,0,'https://static.sos.la.gov/shared/fee_changes_2026.pdf','Raised on 1 October 2026.'],
 ['ME','Maine',175,85,1,0,'https://www.maine.gov/sos/corporations-commissions/i-need-a-business-form/limited-liability-company-forms',''],
 ['MD','Maryland',100,300,1,0,'https://dat.maryland.gov/media/202','The report is due on 15 April.'],
 ['MA','Massachusetts',500,500,1,0,'https://www.sec.state.ma.us/divisions/corporations/download/Fee_Schedule.pdf','Filing the report by fax or online adds $20.'],
 ['MI','Michigan',50,25,1,0,'https://www.michigan.gov/lara/-/media/Project/Websites/lara/cscl/Folder6/Filing_Fees.pdf',''],
 ['MN','Minnesota',135,0,1,0,'https://www.sos.mn.gov/business-liens/start-a-business/business-filing-certification-fee-schedule/','This is the price by mail. Online it costs $155. A free yearly renewal is still required.'],
 ['MS','Mississippi',50,0,1,0,'https://www.sos.ms.gov/content/documents/Business/Services%20&amp;%20Fees%20Document.pdf','A free yearly report is still required.'],
 ['MO','Missouri',50,0,1,0,'https://www.sos.mo.gov/business/faqs','On paper it costs $105.'],
 ['MT','Montana',35,0,1,0,'https://sosmt.gov/business/fees/','The yearly report is free until 15 April and costs $35 after that.'],
 ['NE','Nebraska',100,25,2,0,'https://sos.nebraska.gov/business-services/forms-and-fee-information','A notice must also be published, and proof of it costs $25 to file.'],
 ['NV','Nevada',425,350,1,0,'https://bizhub.nv.gov/cms-webhook-bff/uploads/bizhub/LLC_Formation_V4_1_9e5c396592.pdf','This is $75 to form, $150 for the list of managers and $200 for the business license. The last two repeat.'],
 ['NH','New Hampshire',100,100,1,0,'https://www.sos.nh.gov/corporations-0/forms-and-fees/limited-liability-companies',''],
 ['NJ','New Jersey',100,75,1,0,'https://www.nj.gov/treasury/revenue/fees.shtml',''],
 ['NM','New Mexico',50,0,1,0,'https://law.justia.com/codes/new-mexico/chapter-53/article-19/section-53-19-63/',''],
 ['NY','New York',250,9,2,25,'https://dos.ny.gov/forming-limited-liability-company-new-york','This is $200 to form and $50 for proof of publication. The two newspapers charge their own price, often far more. The yearly state fee starts at $25.'],
 ['NC','North Carolina',125,200,1,0,'https://www.sosnc.gov/fees/by_title/_Business_Registration_limited_liability_companies',''],
 ['ND','North Dakota',135,50,1,0,'https://www.sos.nd.gov/business/business-services/business-structures/limited-liability-company-llc','The report is due on 15 November.'],
 ['OH','Ohio',99,0,1,0,'https://www.ohiosos.gov/business/business-filing-forms',''],
 ['OK','Oklahoma',100,25,1,0,'https://oklahoma.gov/sos/businesses/business-services/fees.html',''],
 ['OR','Oregon',100,100,1,0,'https://sos.oregon.gov/business/Documents/business-registry-forms/br-fee-schedule.pdf',''],
 ['PA','Pennsylvania',125,7,1,0,'https://www.pa.gov/agencies/dos/programs/business/fees-and-payments',''],
 ['RI','Rhode Island',150,50,1,400,'https://www.sos.ri.gov/divisions/business-services/business-basics/costs-and-fees','The tax is owed even without profit.'],
 ['SC','South Carolina',110,0,1,0,'https://www.scstatehouse.gov/code/t33c044',''],
 ['SD','South Dakota',150,55,1,0,'https://sdsos.gov/general-information/filing-fees.aspx','On paper each costs $15 more.'],
 ['TN','Tennessee',300,300,1,0,'https://sos.tn.gov/businesses/faqs','Both are minimums. Each member beyond six adds $50. State business taxes are separate.'],
 ['TX','Texas',300,0,1,0,'https://www.sos.texas.gov/business/fee-schedule','A franchise tax report is due on 15 May, with no tax below $2.65 million of revenue.'],
 ['UT','Utah',59,18,1,0,'https://commerce.utah.gov/wp-content/uploads/2023/04/currentfees.pdf','The state may add a $5 portal charge.'],
 ['VT','Vermont',155,45,1,0,'https://sos.vermont.gov/business-services/fees-statutes',''],
 ['VA','Virginia',100,50,1,0,'https://law.lis.virginia.gov/vacode/title13.1/chapter12/section13.1-1005/',''],
 ['WA','Washington',180,70,1,0,'https://www.sos.wa.gov/corporations-charities/business-entities/limited-liability-company-llc-professional-llc-pllc-filing-resource-page','A first report is free if you file it with the formation.'],
 ['WV','West Virginia',100,25,1,0,'https://sos.wv.gov/media/335/download?inline=','The report is due by 30 June.'],
 ['WI','Wisconsin',130,25,1,0,'https://dfi.wi.gov/Pages/BusinessServices/BusinessEntities/Fees.aspx','On paper it costs $170, and the report $40.'],
 ['WY','Wyoming',100,60,1,0,'https://sos.wyo.gov/business/docs/businessfees.pdf','The yearly amount is a minimum and rises with assets in the state.']
]
const find=code=>states.find(s=>s[0]===code)
// The cost of an average year. A fee that covers two years counts as half.
const yearly=s=>s[3]/s[4]+s[5]
// California halves the tax for a first tax year that begins in 2027, 2028 or 2029.
const firstTax={CA:400}
const firstYear=s=>yearly(s)-s[5]+(firstTax[s[0]]??s[5])
const dollars=(n,d=0)=>{const [whole,cents]=Math.abs(n).toFixed(d).split('.');return (n<0&&+Math.abs(n).toFixed(d)?'−':'')+'$'+whole.replace(/\B(?=(\d{3})+$)/g,',')+(cents?'.'+cents:'')}
const money=n=>dollars(n,Number.isInteger(+n.toFixed(2))?0:2)
function repeats(s){
 const [,,,fee,years,tax]=s,parts=[]
 if(fee)parts.push(money(fee)+(years===2?' every two years':' a year'))
 if(tax)parts.push(money(tax)+' tax a year')
 return parts.join(', plus ')||'No fee'
}
// Self-employment tax at the 2027 limits. It counts 92.35% of the profit and starts at $400.
const limit=192300
function selfTax(profit){
 const base=profit*.9235
 return base<400?0:Math.min(base,limit)*.124+base*.029
}
// Work out the opening bill, the point where sales cover costs and the cash balance for twelve months.
function forecast(v){
 const planned=v.fee+v.permits+v.gear+v.stock+v.help+v.launch,opening=planned*(1+v.spare/100)
 const staff=v.wages*(1+.0765+v.extra/100),fixed=v.rent+v.cover+v.tools+v.ads+v.other+staff+v.repeat/12
 const card=v.price*v.card/100,each=v.price-v.direct-card
 const enough=each>0?Math.ceil(fixed/each-1e-9):Infinity,living=each>0?Math.ceil((fixed+v.draw)/each-1e-9):Infinity
 const cash=[-opening],rows=[]
 let earned=0
 for(let m=1;m<=12;m++){
  const sold=Math.round(v.sales*Math.min(1,m/v.ramp)),made=sold*each-fixed
  earned+=made;cash.push(cash.at(-1)+made-v.draw);rows.push([m,sold,made,cash.at(-1)])
 }
 const low=Math.min(...cash),when=cash.indexOf(low)
 return {planned,opening,staff,fixed,card,each,enough,living,cash,rows,low,when,need:Math.max(0,-low),profit:earned-planned,falling:when===12}
}
function verdict(v,r){
 const out=[]
 if(r.each<=0)return ['Each sale loses money. It brings in '+dollars(v.price,2)+' and costs '+dollars(v.direct+r.card,2)+' to make and collect. More sales cannot repair that. Raise the price or lower the cost of each sale.']
 out.push('Have about '+dollars(Math.ceil(r.need/100)*100)+' ready. '+(r.when===0?'The balance is lowest on opening day.':'The balance is lowest at the end of month '+r.when+'.'))
 out.push('You cover the running costs at '+commas(r.enough)+(r.enough===1?' sale':' sales')+' a month.'+(v.draw?' You can also pay yourself '+dollars(v.draw)+' a month at '+commas(r.living)+'.':''))
 if(v.sales<r.enough)out.push('Your plan of '+commas(v.sales)+' a month never covers the running costs. The business loses money every month, and a loan would only delay the end.')
 else if(v.sales<r.living)out.push('Your plan of '+commas(v.sales)+' a month covers the running costs but not all of your own pay.')
 if(r.falling)out.push('The balance is still falling after a year, so the real need is larger than this figure.')
 return out
}
// Dates are counted in UTC so that a change of clocks cannot move them.
const day=86400000,at=(y,m,d)=>Date.UTC(y,m-1,d)
const readDate=s=>{const m=/^(20\d\d)-(\d\d)-(\d\d)$/.exec(s),t=m?at(+m[1],+m[2],+m[3]):NaN;return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===s?t:NaN}
const showDate=t=>new Date(t).toLocaleDateString('en-US',{timeZone:'UTC',weekday:'short',day:'numeric',month:'long',year:'numeric'})
// A federal tax date that falls on a weekend or a holiday moves to the next working day.
function workday(t){
 for(;;t+=day){
  const d=new Date(t),w=d.getUTCDay(),n=d.getUTCDate(),m=d.getUTCMonth()+1
  const king=m===1&&w===1&&n>14&&n<22
  const emancipation=m===4&&(n===16&&w>0&&w<6||n===15&&w===5||n===17&&w===1)
  if(w>0&&w<6&&!king&&!emancipation)return t
 }
}
// The last day to choose S corporation tax is two months and 15 days after the start, counting the first day.
function electionDay(t){
 const d=new Date(t),y=d.getUTCFullYear(),m=d.getUTCMonth()+1,last=new Date(at(y,m+3,0)).getUTCDate()
 return at(y,m+2,Math.min(d.getUTCDate(),last))+(d.getUTCDate()>last?15:14)*day
}
const legal={sole:'sole proprietor',llc1:'LLC with one owner',llc2:'LLC with several owners',corp:'corporation'}
function deadlines(date,form,staff,helpers,s){
 const t=readDate(date)
 if(!Number.isFinite(t))return []
 const y=new Date(t).getUTCFullYear(),m=new Date(t).getUTCMonth()+1,out=[]
 const add=(when,what,move=true)=>out.push([move?workday(when):when,what])
 if(form!=='sole')add(electionDay(t),'Last day to choose S corporation tax for this first year, with Form 2553. Most new businesses can let this pass.',false)
 if(form==='corp'){
  for(const k of [4,6,9,12])if(m<k)add(at(y,k,15),'Estimated corporate tax for '+y+', if the company expects to owe $500 or more.')
 }else for(const [last,yy,mm] of [[3,y,4],[5,y,6],[8,y,9],[12,y+1,1]])if(m<=last)add(at(yy,mm,15),'Estimated tax for the owner’s '+y+' income, with Form 1040-ES.')
 if(form==='llc2')add(at(y+1,3,15),'Partnership return for '+y+', Form 1065, and a Schedule K-1 for each owner.')
 if(form==='corp')add(at(y+1,4,15),'Corporation return for '+y+', Form 1120.')
 else add(at(y+1,4,15),'Your own return for '+y+', Form 1040'+(form==='llc2'?', with your Schedule K-1.':', with Schedule C and Schedule SE.'))
 if(staff){
  for(const q of [1,2,3,4])if(m<=q*3)add(q===4?at(y+1,1,31):at(y,q*3+2,0),'Form 941 for wages paid from '+['January to March','April to June','July to September','October to December'][q-1]+' '+y+'.')
  add(at(y+1,1,31),'Form 940 for federal unemployment tax, and Form W-2 to each employee and to Social Security.')
 }
 if(helpers)add(at(y+1,1,31),'Form 1099-NEC for each contractor who reached the reporting limit in '+y+'.')
 if(form!=='sole'&&s)out.push([at(y+1,m,new Date(t).getUTCDate()),'First anniversary. '+(s[3]||s[5]?'By now you should know when '+s[1]+' wants its report or tax ('+repeats(s)+' for an LLC). Some states ask earlier.':s[1]+' charges an LLC no regular fee. Check whether it still wants a report.')])
 return out.sort((a,b)=>a[0]-b[0])
}
// END CORE
const chosen={state:'OH',form:'llc1'},kinds=Object.keys(legal)
const fields={permits:['bzPermits',75],gear:['bzGear',1450],stock:['bzStock',180],help:['bzHelp',0],launch:['bzLaunch',250],rent:['bzRent',0],cover:['bzCover',45],tools:['bzTools',40],ads:['bzAds',60],other:['bzOther',55],wages:['bzWages',0],extra:['bzExtra',4],price:['bzPrice',32],direct:['bzDirect',4.5],card:['bzCard',3],draw:['bzDraw',600],spare:['bzSpare',15],fee:['bzFee',99],repeat:['bzRepeat',0]}
const slides={sales:['Sales a month once you are established',1,400,1,60],ramp:['Months to reach that level',1,12,1,6]}
const slot='business-costs',plan={sales:60,ramp:6}
let kept={}
try{kept=JSON.parse(pref(slot)||'{}')||{}}catch{}
const number=el=>{const n=Number(el.value);return Number.isFinite(n)&&n>=0?n:0}
function draw(){
 const v={...plan}
 for(const k in fields)v[k]=number($('#'+fields[k][0]))
 const r=forecast(v),bad=Object.values(fields).some(([id])=>{const el=$('#'+id),n=Number(el.value);return el.value===''||!Number.isFinite(n)||n<0})
 $('#bzRead').innerHTML=verdict(v,r).map((s,i)=>i?s:'<b>'+s+'</b>').join('<br>')+(bad?'<br>An empty box or a negative number counts as zero.':'')
 const row=(a,b)=>'<tr><td>'+a+'</td><td>'+b+'</td></tr>'
 const own=chosen.form!=='corp'
 $('#bzRows').innerHTML=row('Opening costs, as listed',dollars(r.planned))+row('Opening costs with '+v.spare+'% for surprises',dollars(r.opening))+row('Running costs each month',dollars(r.fixed))+(v.wages?row('Of that, employees with payroll taxes',dollars(r.staff)):'')+row('Left from each sale',dollars(r.each,2))+row('First-year profit, before your own pay and taxes',dollars(r.profit))+(own?row('Self-employment tax on that profit, for a single owner',dollars(selfTax(r.profit))):'')
 const hi=Math.max(0,...r.cash),lo=Math.min(...r.cash),steps=[100,200,250,500,1000,2000,2500,5000,10000,20000,25000,50000,100000,200000,250000,500000,1e6,1e7]
 let gap=steps.find(g=>Math.floor(lo/g)*g+4*g>=hi)||Math.ceil((hi-lo)/3)
 const base=Math.floor(lo/gap)*gap
 plotChart('#bzChart',[['Cash',r.cash.map((c,m)=>[m,c]),'red'],['Zero',[[0,0],[12,0]],'neg']],[0,12,base,base+4*gap],'Months after opening','Money put in or taken out so far ($)')
 const saved={state:chosen.state,form:chosen.form,...plan}
 for(const k in fields)saved[k]=$('#'+fields[k][0]).value
 pref(slot,JSON.stringify(saved))
}
function timetable(){
 const rows=deadlines($('#bzStart').value,chosen.form,$('#bzStaff').checked,$('#bzHelpers').checked,find(chosen.state))
 $('#bzDates').innerHTML=rows.map(([t,what])=>'<tr><td>'+showDate(t)+'</td><td>'+what+'</td></tr>').join('')
 $('#bzDatesRead').textContent=rows.length?'Federal dates for a '+legal[chosen.form]+' that starts on '+showDate(readDate($('#bzStart').value))+'. Add your state and city dates by hand.':'Choose a complete date.'
}
function apply(refill){
 const s=find(chosen.state),company=chosen.form.startsWith('llc')
 for(const id of ['bzState','bzWhere'])$('#'+id).value=chosen.state
 $('#bzKind').value=chosen.form
 fill('state',s[1])
 $('#bzStateRead').innerHTML='<b>'+s[1]+'.</b> Forming an LLC costs '+money(s[2])+'. After that: '+repeats(s)+'.'+(s[7]?' '+s[7]:'')+' <a href="'+s[6]+'">Official source for '+s[1]+'</a>'
 $('#bzFeeNote').textContent=company?'The two state boxes hold the fees for an LLC in '+s[1]+'.'+(firstTax[s[0]]?' They use the '+money(firstTax[s[0]])+' tax for a first year that starts in 2027, 2028 or 2029. Each later year costs '+money(s[5])+'.':''):chosen.form==='sole'?'A sole proprietor pays no fee to exist. Type the cost of registering a business name, if you need one, in the state fee box.':'The table on this page covers LLCs only. Type the corporation fees of '+s[1]+' in the two state boxes.'
 if(refill){$('#bzFee').value=company?s[2]:0;$('#bzRepeat').value=company?+firstYear(s).toFixed(2):0}
 when('form',chosen.form)
 draw();timetable()
}
const options=states.map(s=>'<option value="'+s[0]+'">'+s[1]+'</option>').join('')
for(const id of ['bzState','bzWhere']){$('#'+id).innerHTML=options;$('#'+id).onchange=e=>{chosen.state=e.target.value;apply(true)}}
$('#bzKind').onchange=e=>{chosen.form=e.target.value;pick();apply(true)}
function pick(){$$('#bzForm button').forEach((b,i)=>b.setAttribute('aria-pressed',String(kinds[i]===chosen.form)))}
function start(from){
 chosen.state=find(from.state)?from.state:'OH';chosen.form=Object.hasOwn(legal,from.form)?from.form:'llc1'
 for(const k in fields)$('#'+fields[k][0]).value=from[k]??fields[k][1]
 for(const k in slides){const n=Number(from[k]);plan[k]=n>=slides[k][1]&&n<=slides[k][2]?n:slides[k][4]}
 $('#bzPace').innerHTML=''
 for(const k in slides){const [label,min,max,step]=slides[k];range($('#bzPace'),'bz'+k,label,min,max,step,plan[k],n=>{plan[k]=n;draw()})}
 pick();apply(from.fee===undefined)
}
for(const k in fields)$('#'+fields[k][0]).oninput=draw
bank('#bzForm',['No filing, just me','LLC, one owner','LLC, several owners','Corporation'],i=>{chosen.form=kinds[i];apply(true)},-1)
$('#bzReset').onclick=()=>start({})
$('#bzStart').value='2027-02-01'
for(const id of ['bzStart','bzStaff','bzHelpers'])$('#'+id).oninput=timetable
const names={bzName:['business','________'],bzOwner:['owner','________'],bzOffer:['offer','________'],bzBuyer:['buyer','________']}
for(const id in names)$('#'+id).oninput=e=>fill(names[id][0],e.target.value.trim()||names[id][1])
askSeries('bzCase',[
 ['Lena sells plants at one market a month to see whether anybody wants them. She works alone and has no employees. What is enough for now?',0,'A sole proprietorship needs no filing and is easy to stop. She still needs any market permit, sales tax registration and insurance that apply to her.'],
 ['Two friends open a climbing gym together and sign a lease. They would like to be taxed on their own returns. What fits best?',2,'Without a filing, the law would treat them as a general partnership, and each could be asked to pay all of its debts. An LLC with several owners protects their homes from most of those debts, and an agreement settles who decides what.'],
 ['Ravi repairs roofs alone and wants his house kept apart from the debts of the business. What fits best?',1,'An LLC with one owner is a separate legal person. It does not protect him from a claim about his own careless work, so he needs insurance as well.'],
 ['A software company wants money from investors who expect shares. What do they usually ask for?',3,'Shares can be sold and divided in a way that investors know. Such a company should have a lawyer from the beginning.']
],['No filing','LLC, one owner','LLC, several owners','Corporation'],'Choose the lightest form that does the job.')
start(kept)
})();
