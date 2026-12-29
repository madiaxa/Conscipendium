"""Idea 6: a visible weight that relaxes toward a hidden slow weight (synaptic
consolidation, after Benna and Fusi 2016, with two variables instead of a chain).
Two tasks on the same MNIST images alternate A,B,A,B,A,B, 300 steps per visit.
A uses the digit as label, B uses (digit+5) mod 10, so the two conflict completely.
plain: ordinary SGD. plain_lowlr: SGD at a quarter of the learning rate.
fastslow: after each SGD step on the visible weight w, w moves a share a=0.02 toward
the slow weight s, and s moves a share b=0.002 toward w. Seeds 0-4."""
import torch, torch.nn as nn, torch.nn.functional as F, json
from optnet_common import OUT, mnist
torch.set_num_threads(1)
X, Y, Xt, Yt = mnist(); X, Y = X[:20000], Y[:20000]; Xt, Yt = Xt[:5000], Yt[:5000]
def net(): return nn.Sequential(nn.Linear(784, 256), nn.ReLU(), nn.Linear(256, 10))
def acc(m, perm):
    with torch.no_grad(): return (m(Xt).argmax(1) == (Yt + perm) % 10).float().mean().item()
def run(kind, seed, lr=0.05):
    torch.manual_seed(seed); g = torch.Generator().manual_seed(seed)
    perms = [0, 5]  # label shift of each task
    m = net(); params = list(m.parameters())
    slow = [p.detach().clone() for p in params]
    rec = []
    for visit in range(6):
        t = visit % 2; perm = perms[t]; curve = []
        for step in range(300):
            j = torch.randint(len(X), (64,), generator=g)
            loss = F.cross_entropy(m(X[j]), (Y[j] + perm) % 10)
            m.zero_grad(); loss.backward()
            with torch.no_grad():
                for p, s in zip(params, slow):
                    p -= (lr if kind != 'plain_lowlr' else lr/4) * p.grad
                    if kind == 'fastslow':
                        d = s - p; p += 0.02*d; s -= 0.002*d
            if step in (0, 10, 25, 50, 100, 299): curve.append(acc(m, perm))
        rec.append({'task': t, 'curve': curve, 'other': acc(m, perms[1-t])})
        if kind == 'fastslow':  # also report the slow weights alone
            saved = [p.detach().clone() for p in params]
            with torch.no_grad():
                for p, s in zip(params, slow): p.copy_(s)
            rec[-1]['slow_only'] = [acc(m, perms[0]), acc(m, perms[1])]
            with torch.no_grad():
                for p, s in zip(params, saved): p.copy_(s)
    return rec
res = {k: [run(k, s) for s in range(5)] for k in ['plain', 'plain_lowlr', 'fastslow']}
json.dump(res, open(OUT/'optnet-slowweights.json', 'w'))
for k, v in res.items():
    import statistics as st
    print(k, 'end-of-visit acc on current task', [round(st.mean(r[i]['curve'][-1] for r in v), 3) for i in range(6)])
    print(k, 'acc on other task after visit  ', [round(st.mean(r[i]['other'] for r in v), 3) for i in range(6)])
    print(k, 'acc after 25 steps (10 steps)   ', [round(st.mean(r[i]['curve'][1] for r in v), 3) for i in range(6)])
    print(k, 'acc after 25 steps             ', [round(st.mean(r[i]['curve'][2] for r in v), 3) for i in range(6)])
