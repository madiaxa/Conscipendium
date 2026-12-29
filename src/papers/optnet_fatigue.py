"""Idea 1: expert fatigue (short-term depression) for routing.
A simulated router sends a stream of tokens to 16 experts, top-1, in batches of 256.
The stream changes topic every 20 batches, and each topic prefers a few experts.
none: no correction. bias: the correction of Wang et al. (2024): after each batch an
expert's bias moves by -u*sign(load - mean). fatigue: each expert keeps a trace of its
recent share of tokens, f <- lam*f + (1-lam)*share, and its score is lowered by
beta*(E*f - 1). The trace fades when the expert rests. bias_prop: a control
that moves the bias in proportion to the excess load and never forgets. Seeds 0-9."""
import numpy as np, json
from optnet_common import OUT
E, Dm, B, NB, TOPIC = 16, 32, 256, 600, 20
def stream(rng):
    W = rng.normal(size=(Dm, E)) / np.sqrt(Dm)
    centers = rng.normal(size=(30, Dm)) * 1.5
    topics = rng.integers(0, 30, NB // TOPIC)
    X = [centers[topics[b // TOPIC]] + rng.normal(size=(B, Dm)) for b in range(NB)]
    return W, X
def run(kind, s, rng_seed):
    rng = np.random.default_rng(rng_seed); W, X = stream(rng)
    bias = np.zeros(E); f = np.full(E, 1/E); peak, lost, top = [], [], []
    for x in X:
        sc = x @ W
        adj = sc + (bias if kind.startswith('bias') else 0) - (s[0]*(E*f - 1) if kind == 'fatigue' else 0)
        ch = adj.argmax(1); load = np.bincount(ch, minlength=E)
        peak.append(load.max() / (B/E))
        lost.append((sc.max(1) - sc[np.arange(B), ch]).mean())
        top.append((ch == sc.argmax(1)).mean())
        if kind == 'bias': bias -= s[0]*np.sign(load - B/E)
        if kind == 'bias_prop': bias -= s[0]*(load - B/E)/(B/E)
        if kind == 'fatigue': f = s[1]*f + (1-s[1])*load/B
    return np.mean(peak), np.mean(lost), np.mean(top)
grid = {'none': [(0,)], 'bias': [(u,) for u in [0.001, 0.003, 0.01, 0.03, 0.1]],
        'bias_prop': [(u,) for u in [0.003, 0.01, 0.03, 0.1, 0.3]],
        'fatigue': [(b, l) for b in [0.05, 0.1, 0.2, 0.4, 0.8] for l in [0.5, 0.8, 0.95]]}
res = {}
for k, ss in grid.items():
    for s in ss:
        r = np.array([run(k, s, seed) for seed in range(10)])
        res[f'{k} {s}'] = r.tolist()
        print(f'{k:8s} {str(s):12s} peak/even {r[:,0].mean():.2f}±{r[:,0].std(ddof=1):.2f}  score lost {r[:,1].mean():.3f}  top choice kept {r[:,2].mean():.3f}', flush=True)
json.dump(res, open(OUT/'optnet-fatigue.json', 'w'))
