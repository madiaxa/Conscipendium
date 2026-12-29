"""Draw the figures of the seven papers from the JSON results.
Usage: optnet_figures.py OUTDIR RESULTSDIR. Needs matplotlib. optnet-kv.json is the
summary written by optnet_kv_check.py --summary."""
import json, sys, statistics as st, numpy as np, matplotlib
matplotlib.use('Agg'); import matplotlib.pyplot as plt
from pathlib import Path
out, res = Path(sys.argv[1]), Path(sys.argv[2])
TEAL, RED, OCHRE, GRAY, INK, MUTED = '#00897B', '#B23F2E', '#C48A12', '#8A8F94', '#182C39', '#475D67'
plt.rcParams.update({'font.family': 'DejaVu Sans', 'font.size': 9, 'axes.edgecolor': '#B6CBC9', 'axes.labelcolor': INK,
    'xtick.color': MUTED, 'ytick.color': MUTED, 'axes.grid': True, 'grid.color': '#E3EBEA', 'grid.linewidth': .6,
    'axes.spines.top': False, 'axes.spines.right': False, 'legend.frameon': False, 'lines.linewidth': 2, 'lines.markersize': 6})
def fig(): return plt.subplots(figsize=(6.4, 2.9), dpi=200)
def save(f, name): f.tight_layout(); f.savefig(out/name); plt.close(f)
def have(n): return (res/n).exists()
if have('optnet-fatigue.json'):
    d = {k: np.array(v).mean(0) for k, v in json.load(open(res/'optnet-fatigue.json')).items()}
    f, a = fig()
    for key, col, lab in [('bias (', GRAY, 'Bias (Wang and others)'), ('bias_prop', OCHRE, 'Bias in proportion'), ('fatigue', TEAL, 'Fatigue')]:
        pts = sorted([v for k, v in d.items() if k.startswith(key)], key=lambda v: -v[0])
        x, y = [p[0] for p in pts], [p[1] for p in pts]
        if key == 'fatigue': a.plot(x, y, 'o', color=col, label=lab, markeredgecolor='white', markeredgewidth=1)
        else: a.plot(x, y, '-o', color=col, label=lab, markeredgecolor='white', markeredgewidth=1)
    a.plot(*d['none (0,)'][:2], 'o', color=INK, label='No correction')
    a.set_xlabel('Peak load (busiest expert ÷ even share)'); a.set_ylabel('Router score lost'); a.legend(loc='upper right')
    a.set_title('Lower and further left is better. Mean of ten seeds.', fontsize=8.5, color=MUTED, loc='left')
    save(f, 'fatigue.png')
if have('optnet-urgency.json'):
    rows = json.load(open(res/'optnet-urgency.json'))['0']; f, a = fig()
    for kind, col, lab, sty in [('fixed', GRAY, 'Fixed number of attempts', '-o'), ('lead', TEAL, 'Constant lead', '-o'), ('urgency', RED, 'Falling lead (urgency)', 'o')]:
        pts = sorted([(r[3], r[2]*100) for r in rows if r[0] == kind])
        a.plot(*zip(*pts), sty, color=col, label=lab, markersize=4 if kind == 'urgency' else 6, markeredgecolor='white', markeredgewidth=.8)
    a.set_ylim(78, 83.3); a.set_xlabel('Mean attempts per question'); a.set_ylabel('Right answers (%)'); a.legend(loc='lower right')
    a.set_title('Simulated questions, seed 0. Answers below 78% are cut off.', fontsize=8.5, color=MUTED, loc='left')
    save(f, 'urgency.png')
if have('optnet-noisylabels.json'):
    n = json.load(open(res/'optnet-noisylabels.json')); f, a = fig()
    rows = [('Plain, last epoch', [x[0] for x in n['plain_0.4']]), ('Plain, best epoch', [max(x[2]) for x in n['plain_0.4']]),
            ('Spread (Chang and others)', [x[0] for x in n['spread_0.4']]), ('Small loss, told the rate', [x[0] for x in n['small_loss_0.4']]),
            ('Steady surprise', [x[0] for x in n['steady_0.4']])]
    for i, (lab, v) in enumerate(rows):
        col = TEAL if lab == 'Steady surprise' else GRAY
        a.plot([x*100 for x in v], [i]*len(v), 'o', color=col, markeredgecolor='white', markeredgewidth=1, markersize=7)
        a.plot([st.mean(v)*100]*2, [i-.28, i+.28], color=INK, linewidth=1.5)
    a.set_yticks(range(len(rows)), [r[0] for r in rows]); a.grid(axis='y', visible=False)
    a.set_xlabel('Test accuracy with 40% wrong labels (%)')
    a.set_title('One dot per seed; the bar marks the mean.', fontsize=8.5, color=MUTED, loc='left')
    save(f, 'steady.png')
if have('optnet-sleep.json'):
    s = json.load(open(res/'optnet-sleep.json')); f, a = fig()
    for k, col, lab in [('finetune', GRAY, 'No protection'), ('buffer', OCHRE, '20 pictures per digit'), ('features', RED, 'Summaries, slow first layer'), ('features_frozen', TEAL, 'Summaries, frozen first layer')]:
        m = [st.mean(r[i] for r in s[k])*100 for i in range(5)]
        a.plot(range(1, 6), m, '-o', color=col, label=lab, markeredgecolor='white', markeredgewidth=1)
    a.set_xticks(range(1, 6)); a.set_xlabel('After task (two new digits each)'); a.set_ylabel('Accuracy on digits seen (%)')
    a.legend(loc='center right'); a.set_ylim(0, 102)
    a.set_title('Mean of five seeds. The slow-layer line lies on the no-protection line.', fontsize=8.5, color=MUTED, loc='left')
    save(f, 'sleep.png')
if have('optnet-slowweights.json'):
    s = json.load(open(res/'optnet-slowweights.json')); f, a = fig()
    for k, col, lab in [('plain', GRAY, 'Plain'), ('plain_lowlr', OCHRE, 'Plain, quarter rate'), ('fastslow', TEAL, 'Slow partner')]:
        m = [st.mean(r[i]['curve'][2] for r in s[k])*100 for i in range(6)]
        a.plot(range(1, 7), m, '-o', color=col, label=lab, markeredgecolor='white', markeredgewidth=1)
    a.set_xticks(range(1, 7), ['1 A', '2 B', '3 A', '4 B', '5 A', '6 B']); a.set_xlabel('Visit and task')
    a.set_ylabel('Accuracy after 25 steps (%)'); a.legend(loc='upper left'); a.set_ylim(0, 70)
    a.set_title('Mean of five seeds.', fontsize=8.5, color=MUTED, loc='left')
    save(f, 'slowweights.png')
if have('optnet-dendrites.json'):
    d = json.load(open(res/'optnet-dendrites.json')); f, a = fig(); f.set_size_inches(6.4, 2.2)
    for i, (k, lab) in enumerate([('dense', 'Dense, 25,450'), ('sparse', 'Sparse wiring, 25,690'), ('dendritic', 'Branches, 25,738')]):
        col = GRAY if k == 'dense' else (TEAL if k == 'sparse' else OCHRE)
        a.plot([x*100 for x in d[k]], [i]*5, 'o', color=col, markeredgecolor='white', markeredgewidth=1, markersize=7)
        a.plot([st.mean(d[k])*100]*2, [i-.28, i+.28], color=INK, linewidth=1.5)
    a.set_yticks(range(3), ['Dense, 25,450', 'Sparse wiring, 25,690', 'Branches, 25,738']); a.grid(axis='y', visible=False)
    a.set_xlabel('Fashion-MNIST test accuracy (%); labels give the parameters')
    a.set_title('One dot per seed; the bar marks the mean.', fontsize=8.5, color=MUTED, loc='left')
    save(f, 'dendrites.png')
if have('optnet-kv0.json'):
    f, a = fig()
    for j, (name, col, lab) in enumerate([('random', OCHRE, 'Random cuts'), ('surprise', TEAL, 'Surprise cuts')]):
        for i, r in enumerate([4, 8, 16]):
            ds = []
            for s in range(5):
                d = json.load(open(res/f'optnet-kv{s}.json'))
                ds.append(np.mean(np.array(d[f'{name}_{r}']) - np.array(d[f'fixed_{r}'])))
            x = i + (j - .5)*.3
            a.plot([x]*5, ds, 'o', color=col, markeredgecolor='white', markeredgewidth=1, markersize=7, label=lab if i == 0 else None)
            a.plot([x-.1, x+.1], [np.mean(ds)]*2, color=INK, linewidth=1.5)
    a.axhline(0, color=GRAY, linewidth=1); a.set_xticks(range(3), ['4', '8', '16']); a.set_xlabel('Characters per stored entry')
    a.set_ylabel('Loss minus fixed blocks (nats)'); a.legend(loc='upper left')
    a.set_title('One dot per model; the bar marks the mean. Below zero beats fixed blocks.', fontsize=8.5, color=MUTED, loc='left')
    save(f, 'kv.png')
