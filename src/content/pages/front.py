"""Layout, artwork and dated selections for the welcome page."""
from html import escape
import paths
from edition import born,hundred,moment,review_badge
from random import Random
import re

# The featured lessons: lesson id, cover drawing and the question that invites the reader in.
# To feature another lesson, draw a 720 by 400 cover, save it as src/content/pages/assets/cover-<name>.svg and add a line.
FEATURED=[
 ('water','cover-water.svg','How do you take the salt out of the sea?'),
 ('flight','flight-cover.svg','How does an airplane stay in the air?'),
 ('plates','cover-plates.svg','Why do volcanoes grow where they do?'),
 ('neural','cover-neural.svg','How does a machine learn from its mistakes?'),
 ('moon','cover-moon.svg','How do you set a ship down on the Moon?'),
 ('optics','cover-optics.svg','Why does light bend when it enters glass?'),
 ('fractal','cover-fractal.svg','How long is a coastline?'),
]

def cover(src):
 rng=Random(80)
 trees=''
 for x in list(range(0,165,6))+list(range(542,725,6)):
  d=min(x,720-x)
  height=rng.uniform(28,104)*(1-d/220)
  y=(255+d*.57 if x<300 else 266+d*.57)-height+18
  trees+='<use href="#pine" transform="translate(%s %.1f) scale(%.2f)"/>'%(x,y,height/63)
 return src.replace('TREES',trees)

def stars():
 rng=Random(4)
 return '<g fill="#fff6dc">'+''.join('<circle cx="%d" cy="%d" r="%.1f" opacity="%.2f"/>'%(rng.uniform(0,640),rng.uniform(0,430),rng.uniform(.6,1.7),rng.uniform(.3,.9)) for _ in range(70))+'</g>'

def carousel(pages,read):
 slides=marks=''
 shown=[f for f in FEATURED if f[0] in pages]
 for i,(key,art,question) in enumerate(shown):
  p=pages[key]
  picture=cover(read(art)) if key=='flight' else read(art)
  slides+=f'''<a class="slide" href="{p['url']}">{picture}<span class="slideText"><small>{p['category']} · {p['length'].split(' · ')[0]}</small><strong>{question}</strong><span class="slideName">{p['name']} <i data-icon="right"></i></span></span></a>'''
  marks+=f'<button type="button" aria-label="Show {escape(p["name"])}"><i></i></button>'
 return f'''<section class="carousel" aria-label="Featured lessons"><div class="covers" id="covers" tabindex="0" role="group" aria-label="Featured lessons. Scroll sideways to see more.">{slides}</div>
<div class="coverBar"><div id="coverMarks">{marks}</div><span id="coverPlace" role="status"></span><button type="button" class="icon" id="coverBack" aria-label="Previous featured lesson"><i data-icon="left"></i></button><button type="button" class="icon" id="coverNext" aria-label="Next featured lesson"><i data-icon="right"></i></button></div></section>'''

COUNT=['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten']

def bloom(extra=''):
 # The petals of the logo at three sizes. poster.css colors them.
 rings=lambda name,size:'<g class="'+name+'">'+''.join('<g transform="rotate(%d)"><ellipse rx="%.1f" ry="%d" style="--i:%d"/></g>'%(30*i,size*.39,size,i) for i in range(6))+'</g>'
 return '<svg class="bloom" '+extra+' viewBox="-200 -200 400 400" aria-hidden="true"><g>'+rings('outer',196)+rings('inner',140)+rings('line',92)+'<circle r="17"/></g></svg>'

# The zoom: size, title, question, page id, section and link. src/content/pages/zoom.js draws one picture for each row, in the same order.
ZOOM=[
 ('384,400 km away','The Earth from the Moon','Stand on the Moon, hold out your arm, and your thumb covers the whole Earth. How do you travel that far and set a ship down gently?','moon','descent','Land on the Moon'),
 ('12,700 km across','A shell in pieces','The ground under every country moves a few centimeters a year. Look at Africa and South America. Which coasts once touched?','plates','shell','Move the continents'),
 ('10 km up','An airplane above the coast','A loaded airliner can weigh 300 tonnes, and only air holds it up. What is the wing doing to that air?','flight','lift','Find out how a wing lifts'),
 ('A few hundred meters of shore','The edge of the sea','Measure this coast again with a shorter ruler and it gets longer. So how long is it?','fractal','length','Measure an endless edge'),
 ('3 mm across','One drop of the sea','A drop works as a lens and turns the coast behind it upside down. Why does light bend when it enters water?','optics','boundary','Bend a ray of light'),
 ('0.02 mm across','A cell in the drop','One drop of seawater can hold thousands of living cells. Each captures energy and copies itself. How does matter do that?','cell','alive','Look inside a cell'),
 ('0.3 nm across','A molecule of water','Two hydrogen atoms and one oxygen atom. Pull these molecules away from the salt around them, and you can drink the sea. How is it done?','water','membranes','Take the salt out'),
]

# One short question for each stop of the opening, in the order of ZOOM. Each links to the same section as its row there.
ASKS=['How do you land a ship on the Moon?','Which coasts once touched?','What holds an airplane up?','How long is a coastline?','Why does light bend in a drop of water?','How does a cell capture energy?','How do you take the salt out of the sea?']

def asks(pages):
 # Without a script the first question stays. zoom.js shows the one that belongs to the picture in the lens.
 assert len(ASKS)==len(ZOOM),'The opening needs one question for each picture in ZOOM'
 rows=''.join(f"""<a class="atAsk{'' if i else ' on'}" href="{pages[row[3]]['url']}#{row[4]}"><strong>{ask}</strong><span>{row[5]} <span aria-hidden="true">→</span></span></a>""" for i,(ask,row) in enumerate(zip(ASKS,ZOOM)))
 return f'<div class="atlasAsk" id="atlasAsk">{rows}<i class="atWait" id="atlasWait" aria-hidden="true"></i></div>'

def zoom(pages,total):
 steps=''
 for i,(size,title,question,key,section,link) in enumerate(ZOOM):
  assert any(part[0]==section for part in pages[key]['parts']),'The zoom names an unknown section: '+key+'#'+section
  steps+=f'''<div class="zmStep" id="scale-{i}" tabindex="-1"><div class="zmCaption"><div class="zmStill"></div><span class="zmSize">{size}</span><h3>{title}</h3><p>{question}</p><a href="{pages[key]['url']}#{section}">{link} <span aria-hidden="true">→</span></a></div></div>'''
 steps+=f'''<div class="zmStep"><div class="zmCaption"><div class="zmStill"></div><h3>Another question</h3><p>However closely you look, there is one more question inside. This library holds {total} lessons, and each begins with one. Which will you open?</p><a href="lessons.html">See every lesson <span aria-hidden="true">→</span></a></div></div>'''
 return f'''<div class="zoomIntro"><div><h2 id="zoom">From the Moon to a molecule</h2><p>Scroll to look closer. Every lens opens on a smaller world and a new question. The drawings are not to scale.</p></div><a href="#tryLab">Skip the zoom <span aria-hidden="true">↓</span></a></div>
<div class="zmStory" id="zmStory"><div class="zmFrame" aria-hidden="true"><svg id="zmStage" viewBox="-1000 -450 1600 900" preserveAspectRatio="xMidYMid slice"></svg><div class="zmRule"><div id="zmTicks"></div><i id="zmPin"></i></div></div><div class="zmSteps">{steps}</div></div>'''

def title_card(p,draw,when='',extra=''):
 """The title card of a page: its drawing, its subject, its name and the time it takes. Every row of cards on Welcome uses it."""
 length=p.get('time') or p['length'].split(' · ')[0].replace(' read','')
 return f"""<a class="titleCard" href="{p['url']}"{extra}>{draw(p['id'])}<span class="tcText"><small>{p['category']}</small><strong>{p['name']}</strong>{review_badge(p['reviewStatus'])}<span class="tcFoot">{when}<span>{length}</span></span></span></a>"""

# The number of lessons in Newly updated.
FRESH=12

def fresh(dated,draw):
 # A row that the reader moves. Without a script it still scrolls sideways.
 cards=''
 for p in dated:
  d=moment(p['updated'])
  cards+='<div class="freshCell">'+title_card(p,draw,f'<time datetime="{p["updated"]}">{d.day} {d.strftime("%b %Y")}</time>',f' data-updated="{p["id"]}"')+'</div>'
 return f"""<section class="fresh" aria-labelledby="latest"><div class="freshHead"><h2 id="latest">Newly updated</h2><div class="freshTurn" id="freshTurn" hidden><span id="freshPlace" role="status"></span><button type="button" class="icon" id="freshBack" aria-label="Earlier cards"><i data-icon="left"></i></button><button type="button" class="icon" id="freshNext" aria-label="More cards"><i data-icon="right"></i></button></div></div>
<div class="freshRow" id="freshRow" tabindex="0" role="group" aria-label="Newly updated lessons. Scroll sideways to see more.">{cards}</div>
<div class="freshFoot"><div class="freshRail" aria-hidden="true"><i id="freshRail"></i></div><a href="lessons.html">All lessons <span aria-hidden="true">→</span></a></div></section>"""

def walk(path,most=5):
 """One way through a map: the longest chain of pages that follows its branches and their choices, up to a number of stops."""
 after={}
 for b in path['branches']:
  for a,z in zip(b['pages'],b['pages'][1:]):after.setdefault(a,[]).append(z)
  after.setdefault(b['pages'][-1],[]).extend(b.get('leads',[]))
 best=[]
 def go(way):
  nonlocal best
  if len(way)>len(best):best=way
  if len(best)==most or len(way)==most:return
  for k in after.get(way[-1],[]):
   if k in after and k not in way:go(way+[k])
 for b in path['branches']:
  if len(best)<most:go([b['pages'][0]])
 return best

def routes(c,pages):
 # Every map with one way through it. Without a script all of them are listed. front.js shows one at a time.
 a=''
 for path in c['paths']:
  way=''.join(f"""<li style="--i:{i}"><a href="{pages[k]['url']}">{pages[k]['name']}</a></li>""" for i,k in enumerate(walk(path)))
  total=len({k for b in path['branches'] for k in b['pages']})
  a+=f"""<article class="route" data-name="{escape(path['name'])}"><h3>{path['name']}</h3><p>{path['about']}</p><ol>{way}</ol><a class="routeAll" href="paths.html#{path['id']}">See all {total} stops on this path <span aria-hidden="true">→</span></a></article>"""
 return f"""<section class="routes seaBand" id="routes" aria-labelledby="follow"><h2 id="follow">Follow a lesson path</h2><p>Each broad path suggests an order for lessons and tutorials. Here is one way through. There are also <a href="paths.html">{len(paths.trails(c))} focused paths</a>, such as <a href="paths.html#path/neural-networks">Neural Networks</a> and <a href="paths.html#path/dynamical-systems">Dynamical Systems</a>.</p><div class="bank" id="routePick" role="group" aria-label="Choose a map" hidden></div><div id="routeList">{a}</div></section>"""

def directory(c,draw):
 # Every lesson on one page, folded by subject. It works without JavaScript and grows with the catalog.
 a='';drawn=set()
 for key,name in sorted(c['categories'].items(),key=lambda v:(v[0]=='project',v[1].lower())):
  own=sorted((p for p in c['lessons'] if key in p['cats']),key=lambda p:p['name'].lower())
  if not own:continue
  # Each subject shows the drawing of one of its lessons that no other subject has shown.
  face=next((p for p in sorted(own,key=lambda p:p['cats'][0]!=key) if p['id'] not in drawn),own[0])['id']
  drawn.add(face)
  a+=f'<details class="shelfCard"><summary>{draw(face)}<span><b>{name}</b></span><span class="count">{len(own)}</span></summary><ul>'
  a+=''.join(f"""<li><a href="{p['url']}">{p['name']}</a><small>{p['length'].split(' · ')[0].replace(' read','')}</small></li>""" for p in own)
  a+=f'</ul><a class="shelfAll" href="lessons.html#{key}">See lesson cards →</a><button type="button" class="shelfAll" data-directory="{key}" hidden>Browse all formats →</button></details>'
 return a

def render(header,footer,c,pages,draw,read):
 header=header.replace('Conscipendium · Lesson library','Conscipendium · Welcome').replace('Skip to lessons','Skip to welcome').replace('Find a hands-on lesson by subject or by the time you have available.','Try an interactive lesson, discover the latest updates, or explore a new subject at random.')
 def link(key):return pages[key]['url']
 # The newest lessons, last arrival first.
 newest=sorted(c['lessons'],key=born)[:-7:-1]
 created=''
 for p in newest:
  d=moment(p['created'])
  created+=f"""<a class="recentItem" href="{p['url']}" data-created="{p['id']}">{draw(p['id'])}<div class="rcInfo"><div class="rcMeta"><b>{p['category']}</b><time datetime="{p['created']}">{d.day} {d.strftime('%b %Y')}</time></div><h3>{p['name']}</h3>{review_badge(p['reviewStatus'])}</div></a>"""
 # Older lessons that were revised. Updates carry a UTC time. Use the editorial order only for ties, then reverse catalog order.
 dated=sorted((p for p in reversed(c['lessons']) if p['updated'][:10]>p['created']),key=lambda p:(p['updated'],p.get('recentOrder',0)),reverse=True)[:FRESH]
 # Three first projects for the last band.
 made=''.join(title_card(pages[k],draw) for k in ('website','logo','publish'))
 # Three case studies from different subjects, newest first.
 events='';shown=[]
 for p in sorted(c['cases'],key=lambda p:p['updated'],reverse=True):
  if len(shown)==3 or p['cats'][0] in shown:continue
  shown.append(p['cats'][0])
  events+=f"""<a class="recentItem" href="{p['url']}">{draw(p['id'])}<div class="rcInfo"><div class="rcMeta"><b>{p['category']}</b><span>{p['when']}</span></div><h3>{p['name']}</h3>{review_badge(p['reviewStatus'])}<p>{p['question']}</p><small>{p['length'].split(' · ')[0]} <span aria-hidden="true">→</span></small></div></a>"""
 if events:events=f"""<div class="frontHeading"><div><h2 id="events">What happened next?</h2><p>Each case study follows one event and uses what the lessons teach.</p></div><a href="lessons.html#cases">All {len(c['cases'])} case studies <span aria-hidden="true">→</span></a></div>
<div class="recents eventCards cascade">{events}</div>"""
 return header+f'''<main id="overview" class="welcome">
<div class="openingSpread">
<div class="openingText">
<p class="openingLabel"><span></span> A free interactive library</p>
<h1>Start with <em>a question.</em></h1>
<p class="openingIntro">Explore {len(c['lessons'])} lessons in {len(c['categories'])} subjects. Test a prediction, follow the evidence, or build something of your own.</p>
<div class="openActions">
<button type="button" class="primary" data-action="search"><i data-icon="search"></i>Search the library</button>
<a href="#directory">Browse subjects <span aria-hidden="true">↓</span></a>
</div>
<a id="resumeRecent" hidden></a>
</div>
<a class="openPlate" href="#zoom">{read('welcome-plate.svg')}<span>From the Moon to a molecule <b aria-hidden="true">↘</b></span></a>
</div>
<div class="openShortcuts"><a href="paths.html#planner"><i data-icon="branch"></i>Plan a route</a><a href="#pickBox" id="pickJump" hidden>Choose by time</a><a href="#created">Latest additions</a><button type="button" data-action="random"><i data-icon="shuffle"></i>Random page</button></div>
<nav aria-label="Explore Conscipendium" class="startNav">
<a href="lessons.html"><i data-icon="book"></i>Lessons</a>
<a href="paths.html"><i data-icon="branch"></i>Lesson Paths</a>
<a href="lessons.html#tutorials"><i data-icon="steps"></i>Tutorials</a>
<a href="topics.html"><i data-icon="flask"></i>Laboratory</a>
<a href="projects.html"><i data-icon="tools"></i>Projects</a>
<a href="lessons.html#cases"><i data-icon="case"></i>Case Studies</a>
<a href="tests.html"><i data-icon="quiz"></i>Tests</a>
<a href="lessons.html#glossary"><i data-icon="term"></i>Glossary</a>
</nav>
<div class="frontHeading"><div><h2 id="created">Latest additions</h2></div><a href="releases.html">Papers and site updates <span aria-hidden="true">→</span></a></div>
<div class="recents arrivalList cascade">{created}</div>
<section class="atlasIndex" aria-labelledby="directory">
<div class="frontHeading"><div><h2 id="directory">Browse by subject</h2><p>Search across the library or open one of {len(c['categories'])} subjects.</p></div><a href="lessons.html">Filter by time or sort <span aria-hidden="true">→</span></a></div>
<div class="frontSearch" id="frontSearch" hidden><label for="frontQuery"><i data-icon="search"></i>Find a title</label><input type="search" id="frontQuery" placeholder="Try water, antenna or Apollo" autocomplete="off" aria-controls="frontResults"><button id="frontClear" type="button" hidden>Clear</button><span role="status" id="frontCount"></span></div>
<div class="directory cascade" id="frontShelves">{directory(c,draw)}</div>
<ul id="frontResults" hidden></ul>
</section>
<section class="pickBox" id="pickBox" aria-labelledby="pickName" hidden><div class="freshHead"><h2 id="pickName">Choose by goal and time</h2><a href="paths.html#planner">Plan a learning route <span aria-hidden="true">→</span></a></div><div class="pickAsk"><div><small id="wishName">I would like to</small><div class="bank" id="pickWish" role="group" aria-labelledby="wishName"></div></div><div id="pickTime"><small id="spanName">I have time for</small><div class="bank" id="pickSpan" role="group" aria-labelledby="spanName"></div></div></div><ul id="pickList"></ul><div class="pickFoot"><button type="button" class="secondary" id="pickMore"><i data-icon="shuffle"></i>Show three more</button><span id="pickSaid" role="status"></span></div></section>
<details class="scalePreview"><summary>Preview the seven stops on the journey</summary>
<div class="atlas" id="atlas">
<canvas id="atlasStars" aria-hidden="true"></canvas>
<div class="atlasCopy">
<p class="atlasLabel">A tour in seven scales</p>
<h2>From the Moon to a molecule</h2>
{asks(pages)}
<div class="startActions"><a href="#zoom">Start the story <span aria-hidden="true">↓</span></a></div>
</div>
<section class="atlasScope" aria-label="Preview the zoom">
<svg class="atlasSky" viewBox="-320 -300 640 640" aria-hidden="true">
<g id="atlasGlow"><radialGradient id="atlasHalo"><stop offset=".3" stop-color="currentColor" stop-opacity=".62"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient>
<circle r="470" fill="url(#atlasHalo)"/></g>
<g id="atlasOrbit"><ellipse class="atPath" rx="318" ry="104" transform="rotate(-24)" pathLength="1"/><g id="atlasBehind"></g></g>
<g class="atGlass"><circle r="246" fill="#0a1730"/>
<clipPath id="scopeWindow"><circle r="232"/></clipPath>
<g clip-path="url(#scopeWindow)"><svg id="atlasLens" x="-232" y="-232" width="464" height="464" viewBox="-400 -400 800 800"><circle r="400" fill="#3087be"/><path d="M-330-190L-160-360 32-305 82-169-53-60-229-96ZM-190-45L57-62 121 36 4 225-95 334-123 83Z" fill="#95bb84"/></svg></g>
<circle class="atRim" r="233"/><path class="atShine" d="M-196-92A216 216 0 0 1-92-196"/>
<g id="atlasRing"><circle class="atTicks" r="252"/><circle class="atTicks atLong" r="254"/>{''.join(f'<text class="atSize" transform="rotate({-40*i})" y="290">{row[0].split(" of shore")[0].replace(" away","").replace(" across","").replace(" up","").replace("A few hundred meters","300 m")}</text>' for i,row in enumerate(ZOOM))}</g>
<path class="atPoint" d="M0 262l7 11h-14Z"/></g>
<g id="atlasBefore"><g id="atlasMoon" transform="translate(-268 -150)"><circle r="23" fill="#e4e6ef"/><path d="M0-23A23 23 0 0 1 0 23 30 30 0 0 0 0-23Z" fill="#8f95b5" opacity=".6"/><g fill="#b8bed7"><circle cx="-9" cy="3" r="7"/><circle cx="4" cy="-12" r="4"/><circle cx="8" cy="9" r="3"/></g></g>
<path id="atlasDrop" transform="translate(268 150) scale(1.5)" d="M0-13C6-4 9 0 9 5A9 9 0 0 1-9 5C-9 0-6-4 0-13Z" fill="var(--water)" stroke="white" stroke-width="1.6"/></g>
</svg>
<div class="atlasDial" role="group" aria-label="Choose a starting point for the story" hidden><button type="button" id="atlasPrev" aria-label="Zoom out"><i data-icon="left"></i></button>
<div><a id="atlasLink" href="#zoom" aria-live="off"></a><label><span>Moon</span><input id="atlasRange" type="range" min="0" max="{len(ZOOM)-1}" value="0" aria-label="Preview a scale" aria-controls="atlasLens atlasLink atlasAsk"><span>Molecule</span></label></div>
<button type="button" id="atlasNext" aria-label="Zoom in"><i data-icon="right"></i></button><button type="button" id="atlasPlay" aria-label="Pause the animation" hidden><span class="atPause"><i data-icon="pause"></i></span><span class="atPlay"><i data-icon="play"></i></span></button></div>
</section></div>
</details>
{zoom(pages,len(c['lessons']))}
<section class="tryLab nightBand" id="tryLab" aria-labelledby="tryName" hidden><div class="tryText"><p class="eyeline">Try one now</p><h2 id="tryName">Can you launch a ball into orbit?</h2><p>Imagine a cannon on a tower 640 km high, where no air slows the ball. A slow ball drops nearby. Can you make one that never lands?</p><div id="tryVars"></div><div class="tryButtons"><button type="button" class="primary" id="tryFire">Fire</button><button type="button" class="secondary" id="tryClear">Clear the sky</button></div><p id="tryRead" role="status">Guess a speed first. Then fire and compare.</p><a href="{link('moon')}#conic">Follow the ball to the Moon →</a></div>
<svg id="tryView" viewBox="0 0 640 430" role="img" aria-label="The round Earth with a cannon on a tower, and the paths of the balls fired from it"><rect width="640" height="430" fill="#111735"/>{stars()}<circle cx="320" cy="170" r="118" fill="#7fb2e6" opacity=".14"/><circle cx="320" cy="170" r="102.8" fill="#3b73a8"/><path d="M250 120q34-34 62-22t10 34-34 20-8 34-30-10-0-56ZM352 176q30-14 46 8t-14 44-34 4-12-32 14-24Z" fill="#7fa870"/><path d="M320 68V57" stroke="#fff" stroke-width="4"/><path d="M313 57h15" stroke="#ff9b83" stroke-width="5" stroke-linecap="round"/><g id="tryTrails"></g><polyline id="tryPath" points=""/><g id="tryBall" transform="translate(320 56.9)"><circle r="5" fill="#fff"/></g></svg></section>
<div class="softBand featured"><div><h2 id="featured">{COUNT[sum(f[0] in pages for f in FEATURED)]} questions to start with</h2><p>Turn through the covers and open the one you would like to answer.</p></div>
{carousel(pages,read)}
</div>
{routes(c,pages)}
{events}
{fresh(dated,draw)}
<section class="fieldBand makeBand" aria-labelledby="make">{bloom()}<div class="freshHead"><div><h2 id="make">Build your first project</h2><p>Try a first project in code, design or music.</p></div><a href="lessons.html#tutorials">All {len(c['tutorials'])} tutorials <span aria-hidden="true">→</span></a></div>
<div class="makeCards cascade">{made}</div></section>
{hundred(c)}
<p class="promise">No account and no ads. Your progress stays in this browser. <a href="about.html">About Conscipendium</a></p>
</main>'''+footer

def artwork(s,draw):
 return re.sub(r'@@([a-z]+)@@',lambda m:draw(m[1]),s)
