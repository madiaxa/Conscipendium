import re,sys
from pathlib import Path
R=Path(sys.argv[1]);S=R/'src'
def sub(name,pairs):
 f=S/name if (S/name).exists() else R/name
 s=f.read_text(encoding='utf8')
 for a,b in pairs:
  assert s.count(a)==1,(name,s.count(a),a[:90]);s=s.replace(a,b)
 f.write_text(s,encoding='utf8')
def between(name,a,z,new):
 f=S/name;s=f.read_text(encoding='utf8')
 assert s.count(a)==1 and s.count(z)>=1,(name,a[:60]);i=s.index(a);j=s.index(z,i)
 f.write_text(s[:i]+new+s[j:],encoding='utf8')

# ---- Welcome hero: markup
between('front.py','<div class="atlas">\n<div class="atlasCopy">','<div class="atlasBar">','''<div class="atlas" id="atlas">
<canvas id="atlasStars" aria-hidden="true"></canvas>
<div class="atlasCopy">
<p class="atlasLabel">A free library of interactive lessons</p>
<h1 aria-label="Look closer."><span class="atWord" aria-hidden="true">Look</span> <span class="atWord atGrow" aria-hidden="true">{''.join(f'<i style="--i:{i}">{x}</i>' for i,x in enumerate('closer'))}<b>.</b></span></h1>
<p class="atlasLead">Travel from the Moon to a molecule. Every stop asks a question, and a lesson helps you answer it.</p>
{asks(pages)}
<div class="startActions"><a href="#zoom">Start the zoom <span aria-hidden="true">↓</span></a><a href="#directory">Browse {len(c['lessons'])} lessons <span aria-hidden="true">→</span></a></div>
<a id="resumeRecent" hidden></a>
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
''')
sub('front.py',[('\ndef zoom(pages,total):','''
# One short question for each stop of the opening, in the order of ZOOM. Each links to the same section as its row there.
ASKS=['How do you land a ship on the Moon?','Which coasts once touched?','What holds an airplane up?','How long is a coastline?','Why does light bend in a drop of water?','How does a cell capture energy?','How do you take the salt out of the sea?']

def asks(pages):
 # Without a script the first question stays. zoom.js shows the one that belongs to the picture in the lens.
 assert len(ASKS)==len(ZOOM),'The opening needs one question for each picture in ZOOM'
 rows=''.join(f"""<a class="atAsk{'' if i else ' on'}" href="{pages[row[3]]['url']}#{row[4]}"><strong>{ask}</strong><span>{row[5]} <span aria-hidden="true">→</span></span></a>""" for i,(ask,row) in enumerate(zip(ASKS,ZOOM)))
 return f'<div class="atlasAsk" id="atlasAsk">{rows}<i class="atWait" id="atlasWait" aria-hidden="true"></i></div>'

def zoom(pages,total):''')])

# ---- Welcome hero: script
f=S/'zoom.js';s=f.read_text(encoding='utf8');i=s.index('// Reuse the story artwork at a fixed scale.')
assert s.rstrip().endswith("bindPreview(zmSteps)")
f.write_text(s[:i]+(Path(__file__).parent/'hero.js').read_text(encoding='utf8'),encoding='utf8')

# ---- Welcome hero: look
between('poster.css','/* The preview and the scrolling lens share','body{--water','/* The opening and the scrolling lens share the same seven drawings. */\n')
between('poster.css','.atlas{display:grid','.atlasBar{border-top',(Path(__file__).parent/'hero.css').read_text(encoding='utf8'))
sub('poster.css',[('''@media(prefers-reduced-motion:no-preference){
 body:not(.lessMotion) .atlasCopy{animation:cpArrive .5s ease-out}
}
''',(Path(__file__).parent/'motion.css').read_text(encoding='utf8')),
(' .atlas{grid-template-columns:minmax(0,1fr);text-align:center;padding:2rem var(--side) 1.5rem}\n',' .atlas{grid-template-columns:minmax(0,1fr);text-align:center;min-height:0;padding:1.8rem var(--side) 1.5rem}\n .atlasAsk{margin-inline:auto}\n .atAsk{padding:0}\n .atlasAsk:before{content:none}\n .atWait{left:25%;top:auto;bottom:-.7rem;width:50%;height:3px;transform-origin:0 0;transform:scaleX(var(--wait,0))}\n'),
(' .atlasScope{width:min(100%,26rem);margin:1rem auto 0}\n',' .atlasScope{width:min(100%,27rem);margin:1.2rem auto 0}\n .atlasDial:not([hidden]){flex-wrap:wrap}\n .atlasDial>div{order:-1;width:100%;max-width:22rem;flex:0 0 100%;margin:auto}\n'),
('.largeText .atlasScope{max-width:34rem;margin:auto}','.largeText .atlasScope{max-width:34rem;margin:1.5rem auto 0}'),
('@media print{.atlasScope,.atlasBar,','@media print{.atlasScope,#atlasStars,.atlasAsk,.atlasBar,')])

# ---- Tests of the hero
between('verify.cjs',"// The dial links into the actual story, from the Moon through the molecule.","let before=-1\nfor(let p=0;p<zoomScenes.length",(Path(__file__).parent/'hero.test.js').read_text(encoding='utf8'))

# ---- Version
(R/'VERSION.txt').write_text((Path(__file__).parent/'VERSION.txt').read_text(encoding='utf8'),encoding='utf8')
f=S/'catalog.json';s=f.read_text(encoding='utf8');s,n=re.subn(r'  "version": "0\.0\.6",\n  "versionDay": "[\d-]+",\n','',s);assert n==1;f.write_text(s,encoding='utf8')
sub('edition.py',[('\ndef prepare(catalog):\n','''
def release():
 """The version of the site. VERSION.txt, beside src, is the only place that says it. Every page takes the number, the day and the summary from there."""
 lines=(Path(__file__).resolve().parent.parent/'VERSION.txt').read_text(encoding='utf8').splitlines()
 found=dict((part.strip() for part in line.split(':',1)) for line in lines if ':' in line and line[0]!='#')
 number,day,summary=(found.get(k,'') for k in ('version','released','summary'))
 assert re.fullmatch(r'\\d+\\.\\d+\\.\\d+',number),'VERSION.txt needs a line such as version: 0.1.0'
 assert re.fullmatch(r'\\d{4}-\\d\\d-\\d\\d',day) and date.fromisoformat(day),'VERSION.txt needs a line such as released: 2026-12-29'
 assert summary,'VERSION.txt needs a line that begins with summary: and says what is new'
 anchor='v'+number.replace('.','-')
 notes=(Path(__file__).resolve().parent/'releases.txt').read_text(encoding='utf8')
 assert 'id="'+anchor+'"' in notes,'Version '+number+' has no entry in src/releases.txt. Copy the newest relVersion there and give it the id '+anchor
 return {'version':number,'versionDay':day,'versionAnchor':anchor,'versionSummary':html.escape(summary,quote=False)}

def prepare(catalog):
 catalog.update(release())
'''),(".replace('{{versionDay}}',when(catalog['versionDay']))",".replace('{{versionDay}}',when(catalog['versionDay'])).replace('{{versionAnchor}}',catalog['versionAnchor']).replace('{{versionSummary}}',catalog['versionSummary'])")])
sub('build.py',[("replace('ANCHOR',catalog['version'].replace('.','-'))","replace('vANCHOR',catalog['versionAnchor'])")])
s=(S/'check.py').read_text(encoding='utf8')
sub('check.py',[("catalog=json.loads((root/'catalog.json').read_text())\n","catalog=json.loads((root/'catalog.json').read_text())\ncatalog.update(edition.release())\n"),("release='v'+catalog['version'].replace('.','-')\n","release=catalog['versionAnchor']\n")])
sub('releases.txt',[('<a href="#v0-0-6"><small>Newest version','<a href="#{{versionAnchor}}"><small>Newest version'),
('<span>A new Welcome page and a BSD 3-Clause license for Conscipendium.</span>','<span>{{versionSummary}}</span>'),
('# updates|Updates to the site\n','# updates|Updates to the site\n'+(Path(__file__).parent/'notes.html').read_text(encoding='utf8').strip()+'\n')])

# ---- Guides
sub('DESIGN.md',[('The opening previews the zoom with a scale slider. Its SVG reuses the seven lesson scenes in `zoom.js`. Keep the IDs separate from the scrolling and still drawings, and link each preview to its `scale-` anchor. Keep the water drop blue in both stories and on the About progress marker.','Keep the water drop blue in both stories and on the About progress marker.\n- **The opening** is a lens that travels through the seven pictures of the zoom by itself. `bindPreview` in `zoom.js` runs it. It rests about six seconds at each stop, and `ASKS` in `front.py` gives the question beside the lens, in the order of `ZOOM`. `heroViews` frames each picture and `heroGlows` colors the light behind it, so a new step in the zoom needs a row in all three. The slider, the arrows and a click on the lens end the tour at the chosen stop. The last button stops all movement in the opening, and it has to stay, because the tour repeats. The opening also rests when it is out of view. With less motion the pictures change without a journey. Keep the ids apart from those of the scrolling and still drawings, and link each stop to its `scale-` anchor.'),
])
s=(S/'DESIGN.md').read_text(encoding='utf8')
s,n=re.subn(r'\*\*The version\.\*\* .*','**The version.** `VERSION.txt`, beside `src`, is the only place that says which version this is. It holds the number, the day and one sentence on what is new. The foot of every page, About and the box at the top of Releases take them from there. Only the project owner decides when the number changes. To change it:\n\n1. Edit the three lines in `VERSION.txt`.\n2. Copy the newest `relVersion` in `src/releases.txt`, describe the changes and give it the new number, day and id. The id is the number with hyphens, such as `v0-1-0`. Leave the older entries as they are, because they record the past.\n3. Run `python3 -B src/build.py`. It stops and says what is missing if the two files disagree.\n\n`{{version}}`, `{{versionDay}}`, `{{versionAnchor}}` and `{{versionSummary}}` stand for the values on About and Releases. Never type the current number anywhere else. `hundredth` in `catalog.json` names the hundredth lesson.',s);assert n==1
a='- *The two boxes at the top* name the newest paper and the newest version. Update them with the lists, then stamp the page.';assert s.count(a)==1
s=s.replace(a,'- *The two boxes at the top* name the newest paper and the newest version. Update the first with its list, then stamp the page. The second fills itself from `VERSION.txt`.')
(S/'DESIGN.md').write_text(s,encoding='utf8')
sub('STYLE.md',[('| Welcome | An interactive scale preview,','| Welcome | A lens that travels from the Moon to a molecule by itself,'),
('| Welcome and About, and the poster of Lesson Paths | Scenes tied to scrolling, and a short arrival that ends by itself | The reader’s scrolling, or the first view of a block |','| The opening of Welcome | A tour through seven scales, an orbit and a field of stars | It starts by itself. One button stops all of it. |\n| The rest of Welcome, About, and the poster of Lesson Paths | Scenes tied to scrolling, and a short arrival that ends by itself | The reader’s scrolling, or the first view of a block |'),
('On the display pages the reader’s scrolling moves the pictures, forward and backward. Nothing there loops, flashes or makes a sound.','On the display pages the reader’s scrolling moves the pictures, forward and backward. Nothing there flashes or makes a sound, and nothing loops except the opening of Welcome. That opening rests when it is out of view, holds still while the reader points at its question, and always shows its pause button.')])
