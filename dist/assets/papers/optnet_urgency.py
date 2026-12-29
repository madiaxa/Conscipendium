"""Idea 3: a bound that falls with time (urgency) for repeated attempts with a vote.
Simulated questions: the chance of a right attempt p comes from a mix of easy, middle
and hard questions; wrong attempts spread over 4 wrong answers with Dirichlet weights.
At most 16 attempts. fixed n: vote over n. lead c: stop when the leading answer is c
votes ahead (as in Adaptive-Consistency style rules). urgency: stop when the lead is
at least c - k*n. 200,000 questions per setting, seed 0, and seed 1 as a repeat."""
import numpy as np, json, sys
from optnet_common import OUT
def questions(rng, N):
    kind = rng.choice(3, N, p=[.5, .3, .2])
    p = np.where(kind == 0, rng.beta(18, 2, N), np.where(kind == 1, rng.beta(6, 4, N), rng.beta(3, 7, N)))
    wrong = rng.dirichlet([.5]*4, N)
    probs = np.concatenate([p[:, None], (1-p)[:, None]*wrong], 1)
    cum = probs.cumsum(1); u = rng.random((N, 16, 1))
    return (u > cum[:, None, :]).sum(2)      # answer index per attempt, 0 = right
def play(A, rule):
    N = len(A); counts = np.zeros((N, 5), int); done = np.zeros(N, bool); used = np.zeros(N, int); ans = np.zeros(N, int)
    for n in range(1, 17):
        live = ~done
        counts[live, A[live, n-1]] += 1
        srt = np.sort(counts, 1); lead = srt[:, -1] - srt[:, -2]
        stop = live & (rule(n, lead) | (n == 16))
        ans[stop] = counts[stop].argmax(1); used[stop] = n; done |= stop
    return (ans == 0).mean(), used.mean()
out = {}
for seed in [0, 1]:
    A = questions(np.random.default_rng(seed), 200000)
    rows = []
    for n in [1, 3, 5, 7, 9, 11, 13, 16]:
        rows.append(('fixed', n, *play(A, lambda m, l, n=n: m == n)))
    for c in [2, 3, 4, 5, 6, 7, 8]:
        rows.append(('lead', c, *play(A, lambda m, l, c=c: l >= c)))
    for c in [3, 4, 5, 6, 7, 8, 9, 10]:
        for k in [0.1, 0.2, 0.3, 0.4, 0.5]:
            rows.append(('urgency', (c, k), *play(A, lambda m, l, c=c, k=k: l >= c - k*m)))
    out[seed] = rows
    for r in rows: print(seed, *r, flush=True)
json.dump(out, open(OUT/'optnet-urgency.json', 'w'))
