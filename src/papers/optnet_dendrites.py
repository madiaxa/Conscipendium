"""Idea 7: dendritic branches. Equal-parameter comparison on Fashion-MNIST.
dense: 784-H-10. sparse: each hidden unit sees r random inputs (no branches).
dendritic: each hidden unit has b branches; each branch sees r random inputs and
applies its own ReLU before the soma sums them. Seeds 0-4."""
import torch, torch.nn as nn, json, sys, time
from optnet_common import OUT, fashion
torch.set_num_threads(4)
X, Y, Xt, Yt = fashion()
class Masked(nn.Module):
    def __init__(s, units, branches, r, g):
        super().__init__()
        s.u, s.b = units, branches
        m = torch.zeros(units*branches, 784)
        for i in range(units*branches): m[i, torch.randperm(784, generator=g)[:r]] = 1
        s.register_buffer('m', m)
        s.w = nn.Parameter(torch.randn(units*branches, 784, generator=g) * m * (2/r)**.5)
        s.bias = nn.Parameter(torch.zeros(units*branches))
        s.soma = nn.Parameter(torch.ones(units, branches)) if branches > 1 else None
        s.out = nn.Linear(units, 10)
    def forward(s, x):
        h = x @ (s.w*s.m).t() + s.bias
        if s.soma is not None:
            h = (torch.relu(h).view(-1, s.u, s.b) * s.soma).sum(-1)
        return s.out(torch.relu(h))
    def params(s): return int(s.m.sum()) + s.bias.numel() + (s.soma.numel() if s.soma is not None else 0) + sum(p.numel() for p in s.out.parameters())
def dense(h): return nn.Sequential(nn.Linear(784, h), nn.ReLU(), nn.Linear(h, 10))
def run(model, seed, epochs=8):
    g = torch.Generator().manual_seed(seed)
    opt = torch.optim.Adam(model.parameters(), 2e-3)
    for e in range(epochs):
        p = torch.randperm(len(X), generator=g)
        for i in range(0, len(X), 128):
            j = p[i:i+128]; opt.zero_grad()
            nn.functional.cross_entropy(model(X[j]), Y[j]).backward(); opt.step()
    with torch.no_grad(): return (model(Xt).argmax(1) == Yt).float().mean().item()
res = {}
for seed in range(5):
    for name in ['dense', 'sparse', 'dendritic']:
        torch.manual_seed(seed); g = torch.Generator().manual_seed(100+seed)
        if name == 'dense': m = dense(32); n = sum(p.numel() for p in m.parameters())
        elif name == 'sparse': m = Masked(240, 1, 96, g); n = m.params()
        else: m = Masked(64, 4, 96, g); n = m.params()
        a = run(m, seed); res.setdefault(name, []).append(a)
        print(name, seed, n, round(a, 4), flush=True)
json.dump(res, open(OUT/'optnet-dendrites.json', 'w'))
