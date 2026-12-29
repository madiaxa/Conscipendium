"""Idea 4: two kinds of surprise (expected and unexpected uncertainty).
MNIST, 20,000 training images, 0% or 40% of labels replaced by a random other class.
plain: every example counts alike.
steady: an example whose loss has stayed high and steady (high mean, low spread over
its history) is treated as expected uncertainty and counts less.
spread: the reverse rule of Chang et al. (2017): high spread counts more.
small_loss: the familiar rule of Han et al. (2018) that drops the share of each batch with
the largest loss, rising over 5 epochs to the true noise rate (it is told the rate).
Test accuracy is also recorded after every epoch, so that plain training can be
compared at its best epoch (early stopping with an oracle).
Seeds 0-4."""
import torch, torch.nn as nn, torch.nn.functional as F, json, statistics as st
from optnet_common import OUT, mnist
torch.set_num_threads(1)
X, Y, Xt, Yt = mnist(); X, Y = X[:20000], Y[:20000]
def run(kind, noise, seed, epochs=12):
    torch.manual_seed(seed); g = torch.Generator().manual_seed(seed)
    y = Y.clone(); flip = torch.rand(len(y), generator=g) < noise
    y[flip] = (y[flip] + torch.randint(1, 10, (int(flip.sum()),), generator=g)) % 10
    m = nn.Sequential(nn.Linear(784, 256), nn.ReLU(), nn.Linear(256, 10))
    opt = torch.optim.SGD(m.parameters(), 0.05, momentum=0.9)
    mean = torch.zeros(len(y)); var = torch.zeros(len(y)); seen = torch.zeros(len(y))
    curve = []
    for e in range(epochs):
        p = torch.randperm(len(y), generator=g)
        for i in range(0, len(y), 128):
            j = p[i:i+128]; l = F.cross_entropy(m(X[j]), y[j], reduction='none')
            ld = l.detach(); d = ld - mean[j]
            mean[j] += 0.3*d; var[j] = 0.7*(var[j] + 0.3*d*d); seen[j] += 1
            w = torch.ones_like(ld)
            if e >= 2:
                if kind == 'steady':   # high mean loss with low spread -> expected uncertainty
                    z = mean[j] / (var[j].sqrt() + 0.1)
                    w = torch.sigmoid(3.0 - z)
                elif kind == 'spread':
                    w = var[j].sqrt() + 0.05
                elif kind == 'small_loss':
                    w = (ld <= ld.quantile(1 - noise*min(1, e/5))).float() if noise else w
                w = w / w.mean()
            opt.zero_grad(); (w*l).mean().backward(); opt.step()
        with torch.no_grad(): curve.append((m(Xt).argmax(1) == Yt).float().mean().item())
    with torch.no_grad():
        a = (m(Xt).argmax(1) == Yt).float().mean().item()
        z = (mean/(var.sqrt()+0.1))
        sep = (z[flip].mean().item(), z[~flip].mean().item()) if noise else None
    return a, sep, curve
res = {}
for noise in [0.0, 0.4]:
    for kind in ['plain', 'steady', 'spread', 'small_loss']:
        r = [run(kind, noise, s) for s in range(5)]
        res[f'{kind}_{noise}'] = r
        a = [x[0] for x in r]
        print(noise, kind, round(st.mean(a), 4), round(st.stdev(a), 4), 'best epoch', round(st.mean(max(x[2]) for x in r), 4), r[0][1], flush=True)
json.dump(res, open(OUT/'optnet-noisylabels.json', 'w'))
