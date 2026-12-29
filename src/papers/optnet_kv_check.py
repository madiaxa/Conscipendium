"""Usage: optnet_kv_check.py [FOLDER] [SEEDS...]. Paired comparison of merging rules over the evaluation sequences, per seed and pooled."""
import json, sys, numpy as np
from pathlib import Path
res = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.cwd()
seeds = [int(s) for s in sys.argv[2:]] or [0, 1, 2, 3, 4]
out = {}
for r in [4, 8, 16]:
    for a, b in [('surprise', 'fixed'), ('surprise', 'random'), ('random', 'fixed')]:
        per = []
        for s in seeds:
            d = json.load(open(res/f'optnet-kv{s}.json'))
            diff = np.array(d[f'{a}_{r}']) - np.array(d[f'{b}_{r}'])
            per.append((diff.mean(), diff.std(ddof=1)/np.sqrt(len(diff))))
        m = [p[0] for p in per]
        print(f'r={r:2d} {a}-{b}: per seed', ' '.join(f'{x:+.4f}±{e:.4f}' for x, e in per), f' mean {np.mean(m):+.4f} sd {np.std(m, ddof=1) if len(m)>1 else 0:.4f}')
for s in seeds:
    d = json.load(open(res/f'optnet-kv{s}.json'))
    print(s, {k: round(float(np.mean(v)), 4) for k, v in d.items() if 'capped' not in k})
summary = {k: [float(np.mean([np.mean(json.load(open(res/f'optnet-kv{s}.json'))[k]) for s in seeds]))] for k in json.load(open(res/f'optnet-kv{seeds[0]}.json')) if 'capped' not in k}
summary['note'] = f'Mean of {len(seeds)} models, 300 windows each.'
json.dump(summary, open(res/'optnet-kv.json', 'w'))
