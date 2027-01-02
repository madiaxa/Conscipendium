"""The Topics page: three or more simulations for each subject.

A row of SIMS is: id, name, one line for the card, the question above the simulation,
what the model leaves out, and the lessons it goes with. The id becomes the address,
as in topics.html#chess-bot. The code is in src/content/topics/<subject>.js under the same id.
"""
from html import escape
import json,re,projects
from pathlib import Path
plans={}
for line in (Path(__file__).resolve().parent.parent/'lessons/investigations.txt').read_text(encoding='utf8').splitlines():
 key,study,task,check=line.split('|')
 assert key not in plans and study and task and check,key
 plans[key]=[study,task,check]


SIMS={
'games':('chess',[
 ('chess-bot','Play chess against a bot','A full game, three levels and hints.','Can you beat a machine that looks three moves ahead? Choose a side and a level, then select a piece and the square it should go to.','The bot searches one to three moves ahead and then follows captures to their end. It weighs material, the position of each piece and the safety of the king. It has no opening book, and it does not plan. Castling, en passant, promotion, stalemate, repetition and the fifty-move rule all work.',['chess','advancedchess']),
 ('four-in-a-row','Four in a row','Outwit a player that never tires.','Drop disks into the columns. The first to line up four wins, in any direction. Can you set two traps at once, so that one move cannot answer both?','The opponent looks up to seven moves ahead and prefers the center. With perfect play the first player can always win on this board, which was proved in 1988. This opponent is not perfect.',['chess','logic']),
 ('repeated-dilemma','The repeated dilemma','Cooperate or betray, again and again.','You and a partner choose in secret. Together you both gain, and a betrayer gains more. Does it pay to be kind when you will meet again?','The points are the usual 3, 1, 5 and 0. Real people talk, forgive and remember other games. In the tournament every strategy meets every other one and a copy of itself for 60 rounds.',['gametheory','ethics','decisions']),
]),
'computer-science':('rust',[
 ('rust-editor','Write and run Rust','A text editor with a Run button.','Change the program and run it. What does Rust say when you use a value after you gave it away?','<b>Run here</b> uses a small interpreter written for this page. It covers a large part of beginner Rust, and it sends nothing anywhere. It checks types and borrowing only in lines that run, and it does not know threads, files, crates, modules or macros of your own. <b>Run with the full compiler</b> sends your code to the Rust Playground, a public service of the Rust project at play.rust-lang.org, which compiles it with the real compiler. It needs a connection. Do not send passwords or private data.',['rust','advrust','rustc']),
 ('pocket-processor','A pocket processor','Step through a program in machine words.','A processor with four registers can add, compare and jump. Can you write the loop that adds the numbers from 1 to 10?','The machine is invented. It has 16 memory cells and whole numbers without a size limit. A real processor adds a pipeline, caches and hundreds of instructions.',['cpu','compiler','os']),
 ('maze-search','Search a maze','Watch four algorithms look for the way out.','Draw walls, then send a search through them. Which algorithm visits the fewest squares, and which one finds a path that is too long?','Every step costs the same, and only four directions count. Greedy search can miss the shortest path. Breadth-first search and A* cannot on this grid.',['compiler','pnp','robotics']),
]),
'mathematics':('calculus',[
 ('orbit-clock','An orbit clock','Rotate a point and change its distance from the center.','When does the point first come home?','Straight segments join observations. The motion in between is unknown.',['dynamics']),
 ('branch-tracer','Branches of equilibria','Find the stable and unstable states of a flow.','Count the equilibria before and after zero.','The formulas describe one-dimensional local models. Distant branches can change the outcome.',['bifurcations']),
 ('period-window','The bifurcation diagram','Look inside a window of the logistic map.','How many distinct values survive after the first few hundred steps?','Finite samples can miss a long cycle or mistake a transient for an attractor.',['logisticmap']),
 ('forecast-gap','Two futures','Follow the gap between two nearby starts.','How much longer can a better measurement buy you?','The simulation uses ordinary floating point arithmetic. Rounding can merge two orbits.',['chaos']),
 ('function-grapher','Function grapher','Draw a formula, its slope and its area.','Type a formula in x. Where is its slope zero, and what does the curve do there?','The slope and the area are numerical estimates. A jump between two pixels can look like a steep line.',['algebra','calculus','fields']),
 ('fractal-explorer','Fractal explorer','Zoom into the Mandelbrot set and its Julia sets.','Click to look closer. Every point of the Mandelbrot set names a Julia set. What happens to that set when you choose a point just outside?','The picture stops after a fixed number of steps, so points near the edge can be drawn as inside by mistake. Ordinary decimal numbers run out after a zoom of about ten trillion.',['fractal','zeta']),
 ('matrix-mover','Move a grid with a matrix','Drag two arrows and bend the plane.','A matrix is decided by where it sends two arrows. Drag them. When does the whole plane collapse onto a line?','Only matrices of two rows and two columns with real numbers appear here. Drawn eigenvectors are rounded.',['vectors','tensor','curves']),
]),
'music':('music',[
 ('beat-maker','Beat maker','Program drums and a bass line.','Fill the squares and press Play. What changes when you leave the first beat empty?','All sounds are made in the browser from simple waves and noise. Nothing is recorded.',['music','sound']),
 ('tuning-keyboard','A keyboard in any tuning','Play 5 to 53 equal steps in an octave.','The piano divides the octave into 12 equal steps. Choose another number and play a chord. Which tuning has the purest major third?','The pure intervals are 5/4 and 3/2. A triangle wave makes the beating of a mistuned interval easy to hear.',['temperament','xen','music']),
 ('interval-trainer','Train your ear','Hear two notes and name the distance.','Two notes sound, one after the other. How far apart are they?','The notes follow 12 equal steps. Your score stays on this page and is not a test of talent.',['music','flute']),
]),
'engineering':('mechanical',[
 ('bridge-builder','Build a truss bridge','Place joints and beams, then load the deck.','Which beams are pulled, and which are pushed? Build a bridge that carries the load with as little steel as you can.','The beams meet in perfect hinges, and only their length changes. Steel fails here at 250 MPa in tension. In compression a long beam can also buckle. The weight of the beams, wind and fatigue are left out.',['mechanical','joining','blueprint']),
 ('moon-landing','Land on the Moon','Fly the last kilometer by hand.','You have fuel for one landing. Can you touch down slower than 3 m/s?','The craft moves in two dimensions with lunar gravity of 1.62 m/s². Its mass falls as it burns fuel, and there is no air. The numbers are simplified from the Apollo lunar module.',['moon','rocketry','apollo13']),
 ('steady-drone','Steady a drone','Tune a controller until it hovers.','A drone must hold 10 m while the wind pushes it. What goes wrong when you correct every error with full force?','The drone moves only up and down. Its motors answer after a short delay, as real ones do. The three settings are those of a PID controller.',['robotics','aircraft','iterate']),
 ('the-factory','The Factory','See how everyday products are made, then build a factory of your own.','Pick up almost anything on your desk. Thousands of others are exactly like it. Follow one through its factory, then build a line that can fill an order in time.','The order of the steps and the figures in the tour come from the sources named there. The pictures are simplified and not to scale. A real plant has far more machines, and some steps run in batches or in another building. In the factory you build, the times, prices, budget and faults are invented. One machine in each line spoils about one piece in ten by chance, and each run repeats the same chances. Workers, energy, repairs, noise and safety are left out, and a real factory is planned around them.',['factory','blueprint','organize']),
]),
'art':('color',[
 ('palette-studio','Palette studio','Build five colors that work together.','Start from one color and a rule. Can people read text on each of the five?','Harmony rules are habits, not laws of nature. The contrast ratio follows the Web Content Accessibility Guidelines. Screens differ in the colors they show.',['color','logo','website']),
 ('perspective-room','A room in perspective','Move the eye and the vanishing points.','Boxes stand on a floor. What happens to them when you lower the horizon until you look up from the ground?','The drawing follows one or two vanishing points. A camera that tilts would need a third.',['perspective','rendering']),
 ('flipbook','Flipbook','Draw frames and play them.','Draw a ball, add a frame and draw it again, a little farther on. How many frames does a bounce need?','Your drawing stays in this page and disappears when you close it, unless you save the picture strip.',['animation','story']),
]),
'economics':('market',[
 ('price-finder','Find the market price','Move two curves and add a tax.','Buyers want more when the price falls, and sellers want less. Who really pays when the state taxes the sale?','The curves are straight and everyone knows the price. Real markets take time, and some have only a few sellers.',['economy','market']),
 ('order-book','Trade in an order book','Buy and sell against 30 small traders.','A share has no single price. It has a queue of buyers and a queue of sellers. What does a very large order do to the price?','The traders are invented and act at random around a hidden value. There are no fees and no news. This is a model of a mechanism, not advice about money.',['market','flashcrash']),
 ('bakery','Run a bakery for 12 weeks','Set the price, the batch and the advertising.','You begin with $2,000. Bake too little and customers leave. Bake too much and it goes stale. Can you double your money?','The demand curve is invented, and chance moves it by about 12% each week. Taxes, wages for you and rivals are left out.',['business','marketing','algebra']),
]),
'society':('vote',[
 ('voting-methods','One vote, five winners','Move the candidates and compare five methods.','The voters stay the same and only the counting changes. Can you place the candidates so that the methods disagree?','Each voter ranks candidates by distance and votes sincerely. Real voters have other reasons, and some vote tactically.',['vote','checks']),
 ('draw-districts','Draw the districts','Win a state with a minority of the votes.','Fifty people live here, and 20 of them support Orange. Can you draw five equal districts so that Orange wins three?','Every person votes the same way each time. Real districts must also respect the law, geography and communities.',['vote','checks','populism']),
 ('rumor-network','Stop a rumor','Choose who checks facts first.','A rumor jumps from friend to friend. You can prepare five people to doubt it. Whom do you choose?','Each contact passes the rumor on with the same chance. Real people judge the source, and beliefs are not a disease.',['propaganda','internet']),
]),
'atmosphere':('plates',[
 ('find-the-quake','Find the earthquake','Locate it from three stations.','The first shaking and the second arrive at different times. How far away was the earthquake? Use three stations to find the place.','The waves travel at 6.0 and 3.5 km/s in a flat, uniform crust. Real networks use curved paths, many stations and the depth.',['plates','kamchatka']),
 ('climate-dial','A climate in one number','Set the emissions and wait 200 years.','What happens if emissions stop today? What if they keep growing? Choose a path and watch the temperature follow.','Two boxes stand for the upper and the deep ocean. Carbon leaves the air at four speeds, and more slowly as land and sea fill up. Only CO₂ counts here, so methane, soot and volcanoes are left out. The sensitivity is yours to set, because its value is uncertain. It shows a global average, never a forecast for one place.',['climate','flows']),
 ('weather-balloon','Lift a parcel of air','Make a cloud and see if it becomes a storm.','Warm, damp air rises and cools. At what height does a cloud begin, and will the air keep rising on its own?','The parcel does not mix with the air around it. The rate of cooling inside a cloud is calculated for each height. A real forecast uses a measured profile.',['weather','flows','tornado2021']),
]),
'project':('makelesson',[
 ('question-workshop','Write a test question','Draft it, check it and try it.','A good question tempts a reader who is unsure. Write one with four answers and see what the checks find.','The checks look for the mistakes that a program can see. Only a person can tell whether the question is fair. You receive a line in the format of <code>questions.txt</code>.',['contribute','makelesson']),
 ('style-checker','Check a paragraph','Compare your text with the style guide.','Paste a paragraph. Which sentences ask too much of the reader?','The checker knows a few rules of the Conscipendium style guide. It cannot tell whether a claim is true or a sentence is beautiful.',['contribute','makelesson']),
 ('study-planner','Plan a week of lessons','Fill the time you have.','How much can you learn in 40 minutes a day? Choose a subject and let the library fill the days.','Reading times come from the length of each lesson. Experiments and rests take longer. The plan stays on this page.',['makelesson','contribute']),
]),
'linguistics':('language',[
 ('sound-change','A thousand years of sound change','Write rules and watch words age.','Latin <i>vita</i> became Spanish <i>vida</i>. Can a short list of rules turn a whole vocabulary into its descendant?','The rules work on letters and act on every word in order. The two examples are simplified, and real changes had exceptions and borrowings.',['etymology','conlang','language']),
 ('sentence-trees','Grow sentence trees','Write a grammar and let it speak.','A few rules can make endless sentences. Which rule lets a sentence contain another one?','A context-free grammar knows nothing about meaning. The choice among rules is random, so some sentences are nonsense with perfect grammar.',['language','semantics','inference']),
 ('toki-pona-builder','Build a toki pona sentence','Say much with few words.','Toki pona has about 130 words. Choose a few and read what they can mean. How would you say “teacher”?','The builder knows 40 words and the particles <i>li</i>, <i>e</i> and <i>pi</i>. A phrase has many good translations, and the gloss offers a literal one.',['tokipona','learntoki','conlang']),
]),
'physics':('matter',[
 ('gas-box','Gas in a cylinder','Heat it, squeeze it and measure the pressure.','A gas is a crowd of moving particles. Halve the space, and what happens to the pressure?','The particles are hard disks in two dimensions and lose no energy when they collide. The pressure counts real impacts on the walls, so it trembles.',['heat','engine','matter']),
 ('lens-bench','An optical bench','Drag a candle, a lens and a second lens.','Where does the image stand, and is it upside down? Move the candle inside the focal length and look again.','The lenses are ideal and thin. Real lenses blur the edges and split colors.',['optics','light','color']),
 ('titration','Titrate an acid','Add base drop by drop until the color turns.','A flask holds an acid of unknown strength. Can you stop at the exact drop where it is neutralized?','The temperature is 25 °C and the acid gives up one proton. The curve comes from the balance of charge. Activity effects are left out.',['matter','water','measurement']),
]),
'data-science':('datasci',[
 ('fit-a-line','Fit a line','Drag points and watch one outlier pull.','Click to add points. How far can a single point turn the line?','The solid line has the smallest sum of squared vertical distances. The dashed line uses the median of all slopes, which one point can hardly move.',['relationships','datasci','calculus']),
 ('find-the-groups','Find the groups','Step through k-means clustering.','The machine is told only how many groups to find. Does it find the ones you see?','K-means prefers round groups of similar size, and it depends on where it starts. Run it several times.',['classify','datasci','tda']),
 ('train-a-network','Train a small network','Paint two classes and let it learn.','Paint red and blue points. Can the network bend its border around them?','The network has two inputs, two hidden layers and one output, and it learns with the Adam method. It sees only the points you paint and has no test set, so a perfect score may mean that it memorized them.',['neural','classify','rustnet']),
]),
'psychology':('mind',[
 ('color-word-test','The color and word test','Name the ink and ignore the word.','The word says green, but the ink is red. How much time does the conflict cost you?','A dozen answers on a home computer give a rough estimate. It cannot diagnose anything. The colors have different letters and names, so you can also play with the keys.',['mind','attention']),
 ('memory-span','Measure your memory span','Repeat a list that grows.','How many digits can you hold? Try again with chunks and see if the number changes.','One list at each length is a quick look, not a clinical test. Sleep, noise and practice all move the result.',['mind','organize','discipline']),
 ('one-neuron','Listen to one neuron','Feed it current until it fires.','A neuron adds up what reaches it and leaks a little all the time. How much current does it need before it fires?','The model is called leaky integrate-and-fire. It draws the spike by hand and leaves out the shape of the cell and its channels.',['mind','neural']),
]),
'biology':('evolution',[
 ('beetle-hunt','Hunt the beetles','Be the bird and change a population.','Eat the beetles you can see. What color will their grandchildren have?','Color passes from one parent with a small random change. Real beetles have two parents, many genes and other enemies.',['evolution','ecology']),
 ('outbreak','An outbreak in a town','Vaccinate, isolate and compare.','One of 300 people is ill. How many need a vaccine before the outbreak dies by itself?','People move at random and mix evenly. The numbers belong to no real disease, and the vaccine here protects everyone who receives it.',['immune','immune2','probability']),
 ('foxes-and-rabbits','Foxes and rabbits','Balance a meadow.','More rabbits feed more foxes, and more foxes eat more rabbits. Can both survive for 200 seasons?','The numbers follow two equations with a limit on grass. A meadow with ten animals would also depend on luck.',['ecology','evolution']),
]),
'philosophy':('ethics',[
 ('argument-tester','Test an argument','Find the case that breaks it.','“If it rains, the street is wet. The street is wet. So it rained.” Is that valid? Write the argument in symbols and search every case.','Validity is about form. A valid argument can still start from a false premise. This tool covers statements joined by not, and, or, if and if and only if.',['logic','proofs','semantics']),
 ('hidden-rule','Guess the hidden rule','Test your theory before you trust it.','The numbers 2, 4, 6 fit a rule. Try other triples to find it. Do you look for a yes or for a no?','The task follows an experiment that Peter Wason published in 1960. Many people tested only examples that agreed with their first idea.',['knowing','logic']),
 ('fair-shares','Share behind a veil','Choose a society before you know your place.','You may be born as any one of five people, and you do not know which. Which society do you choose?','The incomes are invented. Each principle is reduced to one sum, while the philosophers behind them wrote whole books.',['ethics','decisions','economy']),
]),
}

# Open the section where a reader can explain the result. Unlisted destinations open at the lead.
SECTIONS={
 'orbit-clock':'dynamics#clock','branch-tracer':'bifurcations#branches',
 'period-window':'logisticmap#diagram','forecast-gap':'chaos#horizon',
 'chess-bot':'chess#moves advancedchess#candidates','four-in-a-row':'chess#calculate','repeated-dilemma':'gametheory#repeat',
 'rust-editor':'rust#start','pocket-processor':'cpu#instructions compiler#assembler','maze-search':'compiler#loop',
 'function-grapher':'algebra#faregraph calculus#sketch','fractal-explorer':'fractal#mandelbrot','matrix-mover':'vectors#matrix',
 'beat-maker':'music#meters','tuning-keyboard':'xen#edo temperament#tuning','interval-trainer':'music#pitch',
 'bridge-builder':'mechanical#statics joining#loads','moon-landing':'moon#descent apollo13#path','steady-drone':'robotics#sensors','the-factory':'factory#bottleneck blueprint#fits organize#few',
 'palette-studio':'color#legibility logo#color','perspective-room':'perspective#vanish','flipbook':'animation#spacing',
 'price-finder':'economy#demand','order-book':'market#book flashcrash#book','bakery':'marketing#cost algebra#checkingmodels',
 'voting-methods':'vote#ranks','draw-districts':'vote#seats','rumor-network':'propaganda#effect',
 'find-the-quake':'plates#waves kamchatka#crossing','climate-dial':'climate#balance','weather-balloon':'weather#sounding flows#storms tornado2021#lid',
 'question-workshop':'contribute#feedback','style-checker':'contribute#style','study-planner':'contribute#branches',
 'sound-change':'etymology#sounds language#change','sentence-trees':'semantics#cfg','toki-pona-builder':'tokipona#first',
 'gas-box':'heat#firstlaw','lens-bench':'optics#image','titration':'matter#acids',
 'fit-a-line':'relationships#line datasci#regression','find-the-groups':'datasci#groups','train-a-network':'neural#generalization classify#bend rustnet#judge',
 'color-word-test':'mind#attention','memory-span':'mind#memory','one-neuron':'mind#spike',
 'beetle-hunt':'evolution#selection','outbreak':'immune#memory','foxes-and-rabbits':'ecology#hunters',
 'argument-tester':'logic#deduction proofs#arrows','hidden-rule':'knowing#risk','fair-shares':'ethics#contract'
}

def destination(sim,k,p):
 section=dict(ref.split('#') for ref in SECTIONS.get(sim,'').split()).get(k)
 label={'case':'Case study','lesson':'Lesson','tutorial':'Tutorial'}[p['kind']]
 if section:
  title=next((title for key,title,_ in p['parts'] if key==section),None)
  assert title,(sim,k,section)
  label=title
 return {'id':k,'name':p['name'],'url':p['url']+('#'+section if section else ''),'label':label}

def data(catalog,by_id):
 rows=[]
 names=catalog['categories']
 assert set(SIMS)==set(names),'Every subject needs simulations in topics.py: '+', '.join(set(SIMS)^set(names))
 for key,name in sorted(names.items(),key=lambda c:(c[0]=='project',c[1].lower())):
  face,sims=SIMS[key]
  assert len(sims)>=3,key+' needs at least three simulations.'
  # Keep the subject card usable when its illustration moves.
  if face not in by_id:face=next(k for k in [*(k for s in sims for k in s[5]),*by_id] if k in by_id)
  rows.append({'id':key,'name':name,'face':face,'sims':[{'id':i,'name':n,'card':card,'plan':plans[i],'projects':[[b.id,b.name] for b in projects.briefs if b.sim==i],'ask':ask,'know':know,'lessons':[destination(i,k,by_id[k]) for k in lessons if k in by_id]} for i,n,card,ask,know,lessons in sims]})
 ids=[s['id'] for t in rows for s in t['sims']]+[t['id'] for t in rows]
 assert len(ids)==len(set(ids)),'Two simulations share an id.'
 known={s['id']:{l['id'] for l in s['lessons']} for t in rows for s in t['sims']}
 assert set(plans)==set(known),set(plans)^set(known)
 for sim,refs in SECTIONS.items():
  assert sim in known and all(ref.split('#')[0] in known[sim] for ref in refs.split()),sim
 return rows

def experiments(p,s,normalize):
 """Index named experiments in place. Preserve existing IDs and the lesson's single running copy."""
 if p['kind']!='lesson':return s
 p['experiments']=[]
 taken=set(re.findall(r' id="([^"]+)"',s))
 def name(m):
  tag,title=m.groups()
  anchor=re.search(r' id="([^"]+)"',tag)
  slug='experiment-'+normalize(title).strip().replace(' ','-')[:64].strip('-')
  if anchor:slug=anchor[1]
  elif slug in taken:return m[0]
  else:
   tag=tag[:-1]+' id="'+slug+'">'
   taken.add(slug)
  p['experiments'].append((slug,title))
  return tag+'<h3>'+title+'</h3>'
 return re.sub(r'(<div class="lab(?: [^"]*)?"[^>]*>)<h3>([^<]{3,96})</h3>',name,s)

def shelves(rows,by_id,normalize):
 groups=[]
 count=0
 for t in rows:
  links=[]
  for p in by_id.values():
   if not p.get('experiments') or p['cats'][0]!=t['id']:continue
   for anchor,title in p['experiments']:
    find=escape(normalize(t['name']+' '+p['name']+' '+title))
    links.append(f'<li data-find="{find}"><a href="{p["url"]}#{anchor}">{title}</a> · {p["name"]}</li>')
  if links:
   count+=len(links)
   groups.append(f'<details><summary>{t["name"]} <span>{len(links)}</span></summary><ul>{"".join(links)}</ul></details>')
 return f'<section id="bench"><h2>Experiments inside lessons</h2><p>Open a named experiment where it is explained. The lesson contains the original controls and examples.</p><label hidden>Search experiments <input type="search" id="benchFind" placeholder="Cloud, angle, orbit"></label> <span role="status" id="benchCount">{count} experiments</span>{"".join(groups)}</section>'

def page(header,footer,catalog,by_id,draw,tabs,normalize):
 rows=data(catalog,by_id)
 total=sum(len(t['sims']) for t in rows)
 header=header.replace('Lesson library','Laboratory').replace('Skip to lessons','Skip to topics')
 header=re.sub('<meta name="description".*?>','<meta name="description" content="Play, build and measure. Interactive simulations for every subject, from a chess bot to a Rust editor.">',header)
 cards=''
 for t in rows:
  items=''.join('<li data-find="'+escape(normalize(s['name']+' '+s['card']+' '+re.sub('<[^>]*>','',s['ask'])+' '+' '.join(l['name'] for l in s['lessons'])+' '+s['id'].replace('-',' ')))+'"><a id="'+s['id']+'" href="#'+s['id']+'"><b>'+s['name']+'</b><small>'+s['card']+'</small><i data-icon="right"></i></a></li>' for s in t['sims'])
  # The icon script replaces the marked element, so a wrapper keeps the place in the grid.
  items=items.replace('<i data-icon="right"></i>','<i><i data-icon="right"></i></i>')
  cards+='<section class="topicCard" data-find="'+escape(normalize(t['name']))+'">'+draw(t['face'])+'<h2 id="'+t['id']+'"><a href="#'+t['id']+'">'+t['name']+'</a></h2><ul>'+items+'</ul></section>'
 tabs=tabs.split('<div id="lessonList">')[0].replace(' aria-current="page"','').replace('href="topics.html"','href="topics.html" aria-current="page"')
 return header+f'''<main class="home" id="overview"><div id="topicIntro"><h1>Laboratory</h1><p class="intro">Explore {total} simulations, investigate a question or take a challenge. Switch modes without resetting your experiment. Browse <a href="#bench">experiments inside lessons</a> too. Ready for a larger problem? <a href="projects.html">Choose a project</a>.</p></div>{tabs}
<noscript><p>Enable JavaScript to open a simulation.</p></noscript>
<div id="topicHub"><div id="topicFilter" hidden><label>Find <input type="search" id="topicFind" autocomplete="off" placeholder="Chess, climate, voting"></label><button type="button" class="secondary" id="topicRandom"><i data-icon="shuffle"></i>Surprise me</button><span id="topicCount" role="status">{total} simulations</span></div><p id="noTopics" hidden>No simulation fits. Try a shorter word.</p><div class="topicGrid">{cards}</div>{shelves(rows,by_id,normalize)}</div>
<div id="simStage" hidden><div class="simTop"><a href="#overview"><i data-icon="left"></i>All topics</a><a id="simTopic" href="lessons.html" title="Lessons in this subject"></a></div><nav id="simTabs" aria-label="Simulations in this topic"></nav><h2 id="simName" tabindex="-1"></h2><div id="simModes" role="group" aria-label="Experiment mode"><button type="button">Explore</button><button type="button">Investigate</button><button type="button">Challenge</button></div><p id="simAsk"></p><div id="simPlan" class="experimentPlan" hidden></div><div class="lab" id="simBox"></div><div class="simFoot"><div><h3>What the model leaves out</h3><p id="simKnow"></p></div><div><h3>Explore the idea</h3><div id="simLinks"></div></div></div><nav id="simNear" aria-label="Other topics"></nav></div>
<footer class="row"><a href="lessons.html">All lessons</a><a href="#overview">Back to top</a></footer></main>'''+footer

def missing(by_id):
 """The ids of lessons that a simulation names and the library no longer has."""
 return sorted({k for face,sims in SIMS.values() for k in [face,*(k for s in sims for k in s[5])] if k not in by_id})

def script(catalog,by_id):
 return 'const topicData='+json.dumps([{k:v for k,v in t.items() if k!='face'} for t in data(catalog,by_id)],ensure_ascii=False,separators=(',',':'))+';\n'

def beside(p,s,rows):
 """Lead from a lesson to the simulations that go with it. The links stand above the choices for the next lesson."""
 mine=[sim for t in rows for sim in t['sims'] if p['id'] in [l['id'] for l in sim['lessons']]]
 if not mine:return s
 place='<nav class="pathNext"' if '<nav class="pathNext"' in s else '<a class="testLink"'
 assert place in s,p['id']
 a='<nav class="playNext" aria-label="Simulations"><b>Try it yourself</b> '+' '.join('<a href="topics.html#'+sim['id']+'">'+sim['name']+'</a>' for sim in mine)+'</nav>'
 return s.replace(place,a+place,1)

def emit_files(assets,read,emit,catalog,by_id):
 """Write the scripts of the page. Each subject has its own file, which loads when a reader opens a simulation."""
 emit(assets/'topics.js',"'use strict';\n"+script(catalog,by_id)+read('topics.js'))
 folder=assets/'topics'
 folder.mkdir(exist_ok=True)
 for key in SIMS:
  js=read('topics/'+key+'.js')
  if key=='computer-science':js=read('topics/rust.js')+'\n'+js
  if key=='engineering':js+='\n'+read('topics/the-factory.js')
  emit(folder/(key+'.js'),js)

def index(rows,catalog,by_id,amount):
 # Catalog pages already live in library. Only extra destinations need records.
 extra=list(projects.index(by_id))
 for t in rows:
  for sim in t['sims']:
   extra.append(dict(kind='sim',name=sim['name'],url='topics.html#'+sim['id'],cats=[t['id']],length=sim['card'],aliases=' '.join(l['name'] for l in sim['lessons'])))
 for g in catalog['tests']:
  pages=[by_id[k] for k in g['parts']]
  extra.append(dict(kind='test',name=g['name'],url='tests.html#'+g['parts'][0],cats=list(dict.fromkeys(c for p in pages for c in p['cats'])),length=str(sum(amount(k) for k in g['parts']))+' questions',aliases=' '.join(p['name'] for p in pages)))
 return extra
