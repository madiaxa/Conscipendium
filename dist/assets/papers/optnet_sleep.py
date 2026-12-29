"""Idea 5: replay between tasks (sleep) without stored pictures.
Class-incremental split MNIST: five tasks of two digits, 1 epoch each, one shared head.
finetune: nothing is kept. buffer: 20 stored pictures per digit are mixed into later
training (the hippocampus-like store). features: no pictures are kept; after each task
the mean and spread of each digit's hidden activity are stored, and later tasks mix in
samples drawn from them at the head, while the first layer learns 10x more slowly
(a slow cortex). features_frozen: the same with the first layer frozen after task 1.
Seeds 0-4."""
import torch, torch.nn as nn, torch.nn.functional as F, json, statistics as st
from optnet_common import OUT, mnist
torch.set_num_threads(1)
X, Y, Xt, Yt = mnist()
def run(kind, seed):
    torch.manual_seed(seed); g = torch.Generator().manual_seed(seed)
    body = nn.Sequential(nn.Linear(784, 256), nn.ReLU()); head = nn.Linear(256, 10)
    store_x, store_y, stats = [], [], {}
    accs = []
    for t in range(5):
        cls = [2*t, 2*t+1]; idx = torch.nonzero((Y == cls[0]) | (Y == cls[1]))[:, 0]
        slow = 0.1 if kind == 'features' else 1.0
        frozen = kind == 'features_frozen' and t > 0
        opt = torch.optim.SGD([{'params': body.parameters(), 'lr': 0 if frozen else 0.05*(slow if t else 1)},
                               {'params': head.parameters(), 'lr': 0.05}], momentum=0.9)
        p = idx[torch.randperm(len(idx), generator=g)]
        for i in range(0, len(p), 64):
            j = p[i:i+64]; h = body(X[j]); logits = head(h); y = Y[j]
            loss = F.cross_entropy(logits, y)
            if kind == 'buffer' and store_x:
                bx = torch.cat(store_x); by = torch.cat(store_y); k = torch.randint(len(bx), (64,), generator=g)
                loss = loss + F.cross_entropy(head(body(bx[k])), by[k])
            if kind.startswith('features') and stats:
                c = torch.tensor(list(stats))[torch.randint(len(stats), (64,), generator=g)]
                mu = torch.stack([stats[int(a)][0] for a in c]); sd = torch.stack([stats[int(a)][1] for a in c])
                hs = (mu + sd*torch.randn(mu.shape, generator=g)).clamp(min=0)
                loss = loss + F.cross_entropy(head(hs), c)
            opt.zero_grad(); loss.backward(); opt.step()
        with torch.no_grad():
            for c in cls:
                xc = X[Y == c][:2000]
                if kind == 'buffer': store_x.append(xc[:20]); store_y.append(torch.full((20,), c))
                h = body(xc); stats[c] = (h.mean(0), h.std(0))
            seen = Yt < 2*t+2
            accs.append((head(body(Xt[seen])).argmax(1) == Yt[seen]).float().mean().item())
    return accs
res = {}
for kind in ['finetune', 'buffer', 'features', 'features_frozen']:
    r = [run(kind, s) for s in range(5)]; res[kind] = r
    print(kind, [round(st.mean(a[i] for a in r), 3) for i in range(5)], 'final sd', round(st.stdev(a[-1] for a in r), 3), flush=True)
json.dump(res, open(OUT/'optnet-sleep.json', 'w'))
