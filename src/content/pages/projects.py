"""Independent briefs and comparative readings. References resolve against the same pages as path stops."""
from pathlib import Path
from typing import NamedTuple

class Brief(NamedTuple):
 id:str
 name:str
 time:str
 references:str
 sim:str
 goal:str
 limits:str
 success:str
 hint:str
 criteria:tuple
 example:str
 further:str

briefs=[
 Brief('three-seasons','Three seasons or an illusion?', '45–60 min','logisticmap#windows chaos#evidence numerical#floats','period-window',
 'A field notebook seems to repeat every three years. Write a one-page verdict on whether a model with r near 3.83 can sustain that rhythm.',
 'Use the linked map and a table. Try two starting fractions away from 0, ½ and 1. Keep at least six decimals. Include a nearby rate where the diagnosis fails.',
 'A second reader can reproduce the recurrence and distinguish it from slow motion near a fixed point.',
 'Compare steps n and n + 3, then n and n + 1. Increase the discarded interval.',
 ('Two seeds and two discard lengths are recorded.','Three distinct levels recur within a stated tolerance.','A counterexample and a limit on the field claim are included.'),
 'At 3.83 the late values cycle near 0.15615, 0.50467 and 0.95742. At 3.828, short stretches can resemble this pattern before a burst. A fit to three observations alone identifies neither a unique rate nor a population law.',
 'Find the narrowest interval in which you can place the birth of the cycle. State how long you waited.'),
 Brief('forecast-contract','A forecast with an expiry date','30–45 min','chaos#horizon forecast#uncertainty dynamics#state','forecast-gap',
 'Design a label telling a user how long to trust a numerical forecast. Supply a graph and a rule for withdrawing the label.',
 'Use the paired trajectories, a calculator and three initial gaps. Fix a tolerance of 0.1 before observing any run. Keep the starting point and rate fixed.',
 'Another reader can tell exactly when your rule stops a forecast, even when the two trajectories come close again.',
 'Estimate the first crossing with repeated doubling. Compare with the measured first crossing.',
 ('All three initial errors and first crossings are listed.','A prediction made before running is compared with a measurement.','The label distinguishes this model from a real weather forecast.'),
 'At a growth rate of ln 2 per step, a gap of 0.000001 needs about 17 doublings to reach 0.1. Stop at the first actual crossing. A fold can delay that event or bring the two values back together later.',
 'Replace the single start with ten. Report a range and explain how you treated runs with no crossing.'),
 Brief('hidden-shortcut','A classifier that learned a shortcut','60–90 min','dataset#split rustnet#judge cleverhans#signal','train-a-network',
 'Prepare an audit of a drawing classifier that might recognize the artist instead of the object. Deliver the split table and a recommendation.',
 'Use paper or your own drawings. Give each of four artists two labels and three examples per label. Keep names out of the data. A simple hand rule is acceptable.',
 'A reviewer can reproduce the held-out score and tell what kind of future drawing it describes.',
 'Compare withholding a drawing with withholding an artist. Try to predict from stroke width alone.',
 ('Training and evaluation rows are identifiable.','No artist overlaps in the second split.','Errors and an alternative explanation accompany the recommendation.'),
 'Reserve artist D and train on 18 drawings by A through C. Report correct predictions out of six. Rotate the held-out artist. A fall relative to random splitting is evidence of a transfer problem, though drawing difficulty could vary too.',
 'Balance stroke widths within each class and repeat the comparison.'),
 Brief('lost-frames','A bounce in twelve drawings','30–50 min','flipbook#space dynamics#state','flipbook',
 'Produce two twelve-frame loops of the same ball. Let the viewer decide which movement resembles gravity.',
 'Use the flipbook or paper. Keep playback speed, endpoints and apex fixed. Change only spacing.',
 'A viewer can identify the intended loop and point to evidence in consecutive frames.',
 'Plot height against frame number before drawing. Compare a triangle with a parabola.',
 ('Both loops use twelve frames and identical timing.','A table of frame gaps supports the acceleration claim.','One source of visual ambiguity is tested.'),
 'With frame i from 0 through 11, try heights i(12 − i) and 6 min(i,12 − i). Both reach 36 at frame 6 and return to zero at the next frame 0. Only the first has constant second differences between impacts.',
 'Remove every other frame. Test which distinction survives at half the sampling rate.'),
 Brief('paper-gauge','A gauge made of paper','25–40 min','paperstack#calculate paperstack#repeat','fit-a-line',
 'Make a calibration card for estimating the number of sheets in an unseen stack.',
 'Use a ruler, similar sheets and a pencil. Use three known stack sizes and keep a fourth count hidden until after your prediction. Do not compress one stack more than another.',
 'Give a prediction interval in sheets and report whether it includes the actual count.',
 'Plot height against count. A nonzero intercept can signal an offset from a cover or a ruler edge.',
 ('The original heights and units are shown.','The card accounts for reading uncertainty.','A blind prediction is checked and any miss is explained.'),
 'If 20 sheets read 3 mm and 80 read 9 mm, the slope is 0.1 mm per sheet with a 1 mm offset. A 6 mm stack suggests 50 sheets. A half-millimeter reading error alone spans five sheets on either side.',
 'Change paper stock and decide whether the calibration travels.'),
 Brief('evidence-hearing','A hearing on the evidence','35–60 min','argument#test cleverhans#rivals pepperedmoth#test','argument-tester',
 'Write a two-column exhibit showing how an experiment can discriminate between two explanations for an observation.',
 'Use both linked cases. In each, name a rival account and predict a result before reading the test. Limit the exhibit to 300 words.',
 'A reader can tell which observation would reverse each verdict and why.',
 'Distinguish what the subject could see from what the observer knew.',
 ('Each rival makes a distinct prediction.','Both results are traced to specific evidence.','Neither verdict extends beyond the comparison.'),
 'Hide the questioner from the horse while preserving the question. For the moths, ask whether survival differs with visibility under comparable field conditions. The first manipulation concerns available cues and the second concerns selection. Neither can settle every explanation in the other case.',
 'Propose a control for an observer who already knows the expected result.')
]

# Each comparison has two passages, a common question, separate evidence and an inferential limit.
pairs=[
 ('warning-time','The minutes before impact','tornado2021#minutes','tornado2025#minute',
 'When does useful warning time begin?',
 'In the US outbreak, distinguish the issue time of a warning from the time a person in its path could receive it. Overnight delivery matters even with a storm already tracked.',
 'In Brazil, an earlier indication of severe weather and the brief visible approach of a rain-wrapped tornado describe different intervals. The regional forecast covered many places outside the eventual track.',
 'Draw two timelines ending at local impact. Label forecast, warning and receipt separately. Leave an unknown receipt time blank. Which comparison survives without assuming immediate delivery?'),
 ('cue-control','An answer without the expected mechanism','cleverhans#signal','pepperedmoth#test',
 'What happens when the observer changes what can be seen?',
 'Hans could stop tapping at a cue from someone who knew the answer. Blocking sight or withholding the answer changes the information available to the horse while the arithmetic stays the same.',
 'A bird can see one moth more readily against a particular background. The choice of resting places in a field experiment can therefore change the measured advantage of camouflage.',
 'In each study draw an arrow from what is visible to the recorded outcome. Decide when removing a cue eliminates a confound and when it eliminates the mechanism being studied. Propose a control that preserves ordinary resting behavior.'),
 ('machine-score','What a machine’s score establishes','deepblue#tree','gpt1#transfer',
 'What would count as evidence that a skill carries to another task?',
 'Deep Blue searched continuations from a chess position and evaluated leaves. A match tests decisions against an opponent under a particular time budget. An unseen position can still use the same rules and objective.',
 'GPT-1 first learned to predict text. Researchers then adapted the model to tasks with labeled examples. Test scores reflect both the earlier training and the task-specific adaptation.',
 'Give each system one familiar test and one changed task. Hold the computational allowance fixed within each comparison. Explain why a match result and an accuracy percentage cannot rank general intelligence. Identify the comparison needed to isolate pretraining.')
]
extensions={}
for line in (Path(__file__).resolve().parent.parent/'lessons/extensions.txt').read_text(encoding='utf8').splitlines():
 k,task,check=line.split('|')
 assert k not in extensions and task and check,k
 extensions[k]=(task,check)

def related(k):
 return [b for b in briefs if any(r.startswith(k+'#') for r in b.references.split())]

def index(pages):
 for b in briefs:
  refs=[pages[r.split('#')[0]] for r in b.references.split()]
  yield dict(kind='project',name=b.name,url='projects.html#'+b.id,length=b.time,cats=list(dict.fromkeys(c for p in refs for c in p['cats'])),aliases=b.goal+' '+' '.join(p['name'] for p in refs))

def beside(p,s):
 k=p['id']
 blocks=''
 if p['kind']=='tutorial':
  task,check=extensions[k]
  blocks=f'<aside class="fieldwork" id="extension"><h3>Extension challenge</h3><p>{task}</p><p><b>Check your work</b> {check}</p></aside>'
 for slug,title,a,b,*_ in pairs:
  if k in [x.split('#')[0] for x in (a,b)]:
   blocks+=f'<p class="fieldwork"><a href="projects.html#{slug}">Compare cases · {title}</a></p>'
 if p["kind"]=="case":
  for b in related(k):
   blocks+=f'<p class="fieldwork"><a href="projects.html#{b.id}">Independent project · {b.name}</a></p>'
 return s.replace('</article>',blocks+'</article>',1)

def page(header,footer,tabs,pages,rows):
 def cite(ref):
  k,a=ref.split('#')
  p=pages[k]
  title=next(t for x,t,_ in p['parts'] if x==a)
  return f'<a href="{p["url"]}#{a}">{p["name"]} · {title}</a>'
 labs={s['id']:s['name'] for t in rows for s in t['sims']}
 assert set(extensions)=={p['id'] for p in pages.values() if p['kind']=='tutorial'}
 tabs=tabs.split('<div id="lessonList">')[0].replace(' aria-current="page"','')
 out=header.replace('Find a hands-on lesson by subject or by the time you have available.','Independent projects with worked examples, review criteria and comparative case studies.').replace('Lesson library','Projects').replace('Skip to lessons','Skip to projects')+'<main class="home" id="overview"><h1>Projects</h1><p class="intro">Choose a problem, make something and test it. Each brief leaves the method up to you. For a shorter exercise, <a href="#compare">compare two cases</a>.</p>'+tabs
 out += """
 <div class="briefTools" hidden>
   <label>Find a project <input type="search" id="briefSearch" placeholder="Title or task"></label>
   <label>Show <select id="briefStatus">
     <option value="all">All projects</option>
     <option value="started">In progress</option>
     <option value="complete">Reviewed</option>
     <option value="new">Unstarted</option>
   </select></label>
   <output id="briefCount" role="status"></output>
   <button type="button" class="secondary" id="clearBriefs">Reset</button>
 </div>
 <nav class="briefGrid" aria-label="Project briefs">"""
 for number, brief in enumerate(briefs, 1):
  out += f"""
  <a href="#{brief.id}">
    <small>Project {number:02} · {brief.time}</small>
    <strong>{brief.name}</strong>
    <p>{brief.goal}</p>
    <span data-score="{brief.id}"></span>
    <progress hidden aria-label="Review of {brief.name}" max="{len(brief.criteria)}"></progress>
  </a>"""
 out += '</nav>'
 for b in briefs:
  refs=''.join('<li>'+cite(r)+'</li>' for r in b.references.split())
  checks=''.join(f'<label><input type="checkbox"> {c}</label>' for c in b.criteria)
  out+=f"""<section class="projectBrief" id="{b.id}"><small>Independent project · {b.time}</small><h2>{b.name}</h2><p>{b.goal}</p>
<h3>Knowledge and tools</h3><ul>{refs}<li><a href="topics.html#{b.sim}">Laboratory · {labs[b.sim]}</a></li></ul>
<p>{b.limits}</p><p><b>Success</b> {b.success}</p><details><summary>Hint</summary><p>{b.hint}</p></details>
<fieldset hidden><legend>Review your work</legend>{checks}<output></output></fieldset><noscript><ul>{''.join('<li>'+c+'</li>' for c in b.criteria)}</ul></noscript>
<details><summary>One possible approach</summary><p>{b.example}</p></details><p><b>Investigate further</b> {b.further}</p><a href="#overview">All projects ↑</a></section>"""
 out+='<section class="projectBrief" id="compare"><h2>Comparative case studies</h2>'+''.join(f'<p><a href="#{a}">{t}</a></p>' for a,t,*_ in pairs)+'</section>'
 for slug,title,a,b,q,u,v,test in pairs:
  out+=f'<section class="projectBrief" id="{slug}"><h2>{title}</h2><p>{q}</p><div class="briefGrid"><div>{cite(a)}<p>{u}</p></div><div>{cite(b)}<p>{v}</p></div></div><p><b>Test the comparison</b> {test}</p><a href="#compare">More comparisons ↑</a></section>'
 return out+'</main>'+footer
