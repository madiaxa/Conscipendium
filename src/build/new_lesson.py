"""Create one entry in the private Conscipendium edition."""
import argparse,json,re,sys
from pathlib import Path
src=Path(__file__).resolve().parent.parent
meta=src/'meta'
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('slug')
p.add_argument('title')
p.add_argument('category')
p.add_argument('--dry-run',action='store_true',help='validate the request and preview the entry without writing files')
p.add_argument('--tutorial',action='store_true',help='create a step-by-step tutorial in place of a lesson')
p.add_argument('--case',nargs='+',metavar='LESSON#SECTION',help='create a case study that uses these sections of lessons')
p.add_argument('--after',metavar='PAGE',help='put the new page on a Lesson Path, directly after this page id')
p.add_argument('--branch',metavar='NAME',help='with --after, start a new branch there under this name')
p.add_argument('--why',help='with --branch, one sentence that tells a reader why to take the branch')
import edition,paths
now=edition.now()
args=p.parse_args()
file=meta/'catalog.json'
cat=json.loads(file.read_text(encoding='utf8'))
slug=args.slug
if not re.fullmatch('[a-z][a-z0-9-]*',slug) or slug in ('index','lessons','tests','offline','build','shared','new-lesson','check','paths','saved','series','tutorials','cases','glossary','mixed','missed','diagnostic','practice','examination','review','results','answers','search','catalog'):
 p.error('Use an unused lower-case slug beginning with a letter.')
if slug in cat['categories'] or slug in cat['movedCategories'] or slug in cat.get('mergedLessons',{}) or slug+'.html' in cat['movedPages'] or slug in {m['id'] for m in cat['paths']}:p.error('That address is already in use.')
if any(not x.isprintable() for x in (args.title,args.branch or 'ok',args.why or 'ok')):p.error('Use a single line of text.')
if not args.title.strip() or any(c in args.title for c in '<>"&\n'):
 p.error('Use a plain title.')
if args.category not in cat['categories']:p.error('Choose from '+', '.join(cat['categories']))
if any(slug in (o['id'],o['key'],o['url'][:-5]) or args.title==o['name'] for o in cat['lessons']+cat['tutorials']+cat['cases']+cat['pages']+cat['glossary']):
 p.error('Slug or title already exists.')
if args.after is not None and args.after not in paths.index(cat):p.error('No map has the page '+args.after)
if (args.branch or args.why) and not args.after:p.error('Use --after to say where the branch leaves.')
if args.why and not args.branch:p.error('Use --branch to name the new branch.')
if any(c in (args.branch or '')+(args.why or '') for c in '<>"&\n'):p.error('Use plain text for the branch.')
if args.branch is not None and not re.match('[A-Za-z]',args.branch):p.error('Begin the name of a branch with a letter.')
if args.case:
 if args.tutorial or args.after or args.branch:p.error('A case study is not a tutorial and does not go on a Lesson Path.')
 for ref in args.case:
  lesson,_,section=ref.partition('#')
  source=src/'content/lessons'/lesson/(lesson+'.txt')
  if lesson not in {o['id'] for o in cat['lessons']} or not section or not re.search(r'(?m)^# '+re.escape(section)+r'\||<section id="'+re.escape(section)+'"',source.read_text(encoding='utf8')):p.error('No lesson has the section '+ref)
files={
 'txt':"""<p class="lead">How far will a two-meter post cast its shadow?</p>
<p class="note">You need division and a right angle. You will predict a shadow on level ground. The dimensions are invented.</p>
# geometry|The shadow triangle|First principles
Stand a post upright on level ground. Trace the edge of its shadow from the foot of the post to the tip. Imagine a straight ray from the top of the post to that tip. The post and the ground meet at a square corner, making a right triangle with the ray.
The angle between the ground and the ray at the shadow tip is the Sun’s elevation α. For any one angle, the ratio of the height h to the shadow length L stays the same. We call that ratio the tangent of α, written tan α. So tan α = h/L. Multiplying by L and dividing by tan α gives the length.
= L = h / tan α
<div class="lab pad"><h3>Predict the length at 45°</h3><div id="SLUGAngle"></div><div class="valueBox" id="SLUGRead" role="status"></div></div>
? Why does the result equal the height at 45°?|At 45° the two shorter sides are equal. Their ratio is 1. A two-meter post casts a two-meter shadow.
# transfer|Try a different post
? What shadow would a three-meter post cast at the same 45° angle?|Three meters. At fixed elevation the tangent stays constant, so the shadow scales with the height.
# references|Source and assumptions
This example follows from the definition of tangent. A nearby lamp would require a different ray model.
""",
 'js':""";(function(){
 sliders('#SLUGAngle',[['Elevation (°)',5,85,1,30]],a=>{
  $('#SLUGRead').textContent=round(2/Math.tan(a*Math.PI/180),2)+' m'
 })
})();
""",
 'svg':'<path d="M70 180V40L330 180Z" fill="var(--tint)" stroke="var(--red)" stroke-width="3"/><path d="M70 162H88V180" stroke="var(--ink)" stroke-width="2"/>'
}
if args.tutorial:files['txt']="""<p class="lead">How high is the Sun right now? A stick, a tape measure and one calculation will tell you.</p>
# measure|Measure the shadow|Outside
+ plant-stick|Stand the stick upright
Push the stick into level ground. Measure the part above the ground and write down {{height}} centimeters if yours matches this example.
> The stick looks upright from the front and from the side.
+ mark-tip|Mark the end of the shadow
Put a stone at the tip of the shadow at once. The tip moves as you watch. Measure from the foot of the stick to the stone.
! Never look at the Sun to check its height.
# calculate|Turn two lengths into an angle|At the table
+ find-angle|Find the angle
Divide the height by the shadow length. The angle is the inverse tangent of the answer.
```sh|In a terminal, with a shadow of 173 cm
python3 -c "from math import *; print(round(degrees(atan({{height}}/173)),1))"
```
```out|What it prints
30.0
```
# sources|Sources
The angle follows from the definition of tangent.
""";files['js']=";(function(){\n})();\n"
if args.case:
 files['txt']='''<p class="lead">At noon on the longest day of the year, the Sun shone straight down a well in Syene. In Alexandria, far to the north, a post cast a shadow at the same moment. How can that shadow show the size of the whole Earth?</p>
<p class="note">You need angles and division. The angle and the distance are the ones that ancient writers reported. Nobody knows exactly how long a stadion was, so the result in kilometers is an estimate.</p>
# situation|A librarian with a puzzle
Eratosthenes directed the library in Alexandria. He had read about the well, and he knew from travelers how far away it was. He wanted the length of a journey that nobody had made.
# timeline|From the library to the textbook
@ About 276 BC|Eratosthenes is born in Cyrene, in modern Libya.
@ About 245 BC|He is called to Alexandria and later directs the library.
@ About 240 BC|He compares the shadow in Alexandria with the well in Syene.
@ About 194 BC|He dies in Alexandria. His own account of the measurement is lost.[^eratosthenes]
@ Centuries later|The writer Cleomedes describes the method, which is how we know it.[^cleomedes]
# angle|From a shadow to a share of a circle
Sunlight reaches both cities in nearly parallel rays. The angle of the shadow is therefore the angle between the two cities as seen from the center of the Earth. It was 7.2°. A full turn is 360°, and 360 / 7.2 = 50. The road between the cities is one fiftieth of the way around.[^circumference]
= 50 × 5,000 stadia = 250,000 stadia
<div class="lab pad"><h3>Measure the Earth again</h3><p class="guide">Suppose the angle had been measured one degree too small. Would the Earth come out too large or too small? Decide, then move the slider.</p><div id="SLUGAngle"></div><div class="valueBox" id="SLUGRead" role="status"></div></div>
# doubt|Open questions about the measurement
The two cities do not lie exactly on one line from north to south, and the distance was probably rounded. A good result may owe something to errors that canceled.
# lesson|A shadow as a measuring instrument
The case shows that an angle and one distance are enough to size something too large to walk around. It works because the Sun is so far away that its rays are nearly parallel.
? Would the method work with a street lamp in place of the Sun?|No. The rays of a nearby lamp spread out, so two posts cast different shadows even on flat ground. The angle would measure the distance to the lamp.
# sources|Sources and further reading
~ eratosthenes|Replace this with your own work, primary sources first. <a href="https://en.wikipedia.org/wiki/Eratosthenes">Eratosthenes</a>, for the life and the dates.
~ circumference|Replace this too. <a href="https://en.wikipedia.org/wiki/Earth%27s_circumference">The circumference of the Earth</a>, for the angle and the distance.
~ cleomedes|Replace this too. <a href="https://en.wikipedia.org/wiki/Cleomedes">Cleomedes</a>, for the later description.
'''
 files['js']=''';(function(){
 sliders('#SLUGAngle',[['Shadow angle (°)',5,10,.1,7.2]],a=>{
  $('#SLUGRead').textContent='The Earth measures '+Math.round(360/a*5000).toLocaleString('en-US')+' stadia around.'
 })
})();
'''
# The scope file comes first, because it says what the page has to cover. DESIGN.md explains its lines.
scope_file=src/'scope'/(slug+'.txt')
scope_text="""# Fill in every line before you write the page. DESIGN.md explains them under "The scope file".
# Add one line for each required part of the subject, such as mechanism: section-id, other-section-id
subject: Say in one full sentence what the title of this page means.
kind: """+('natural-event, failure, language, artifact, study, result or social-event' if args.case else 'lesson')+"\n"
page_kind='tutorials' if args.tutorial else 'casestudies' if args.case else 'lessons'
page_folder=src/'content'/page_kind/slug
if any((page_folder/(slug+'.'+ext)).exists() for ext in files) or scope_file.exists():p.error('A source file already exists.')
entry=dict(id=slug,reviewStatus='preprint',key=slug,url=slug+'.html',name=args.title,topic='Worked example',description='Predict the shadow of a post and test the result with a slider.',cats=[args.category],aliases='shadow sunlight angle',related=['contribute'],created=now[:10],updated=now)
if args.tutorial:entry.update(topic='Worked example',result='A measured shadow and a prediction to compare it with.',time='About 20 minutes',fills={'height':'100'},needs=['A straight stick','A tape measure','Sunshine'],description='Measure the shadow of a stick and work out how high the Sun is.')
if args.case:
 entry.update(topic='Worked example',description='A librarian measures the size of the Earth with a shadow and a well.',aliases='Eratosthenes circumference Earth shadow',related=[],question='How can a shadow in one city show the size of the whole Earth?',when='About 240 BC',where='Alexandria and Syene, Egypt',ideas=[[ref,'Say what the case shows about this section'] for ref in args.case])
cat['cases' if args.case else 'tutorials' if args.tutorial else 'lessons'].append(entry)
if args.after:
 try:paths.place(cat,slug,args.after,args.branch,args.why)
 except ValueError as e:p.error(str(e))
if args.dry_run:
 print(json.dumps(entry,indent=2,ensure_ascii=False))
 print('Placement:',args.after or 'unassigned','/ branch:',args.branch or 'existing')
 print('Preview only. No files changed.')
 sys.exit(0)
page_folder.mkdir(parents=True)
for ext,body in files.items():
 with (page_folder/(slug+'.'+ext)).open('x',encoding='utf8') as f:f.write(body.replace('SLUG',slug))
if not args.tutorial:
 scope_file.parent.mkdir(exist_ok=True)
 with scope_file.open('x',encoding='utf8') as f:f.write(scope_text)
temp=file.with_suffix('.json.tmp')
temp.write_text(json.dumps(cat,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
temp.replace(file)
if not args.after and not args.case:print('This page is not on a Lesson Path yet. Add it to a branch under "paths" in src/meta/catalog.json. DESIGN.md explains how.')
if not args.tutorial:print('Fill in src/scope/'+slug+'.txt first. It lists what the page has to cover.')
print('Created',slug,'in src. Edit its text, script, illustration and catalog metadata before sharing.')
