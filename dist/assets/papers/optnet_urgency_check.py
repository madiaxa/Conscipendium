"""Compare each urgency setting with the constant-lead rule at the same mean number of
attempts (linear interpolation between neighbouring lead settings)."""
import json, numpy as np
from optnet_common import OUT
d = json.load(open(OUT/'optnet-urgency.json'))
for seed, rows in d.items():
    lead = sorted([(r[3], r[2]) for r in rows if r[0] == 'lead'])
    xs, ys = zip(*lead); diffs = []
    for r in rows:
        if r[0] != 'urgency' or not (xs[0] <= r[3] <= xs[-1]): continue
        diffs.append((r[2] - np.interp(r[3], xs, ys), r[1], r[3]))
    diffs.sort()
    print('seed', seed, 'best', [(round(a*100, 2), b, round(c, 2)) for a, b, c in diffs[-3:]], 'worst', [(round(a*100, 2), b) for a, b, _ in diffs[:2]], 'n', len(diffs))
