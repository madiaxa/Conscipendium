"""Idea 2: merge stored keys and values at surprising tokens (event boundaries).
A small character-level transformer is trained on Tiny Shakespeare. At test time the
keys and values of the first P=384 tokens are merged into m entries, and the loss of
the last 128 tokens is measured. Boundaries: fixed blocks, random, or at the most
surprising characters. The rule surprise_capped has an error: the trimming step
removes the added cuts first, so it equals surprise. It is kept so that the published
numbers can be reproduced. Usage: optnet_kvmerge.py SEED (NT=threads, default 4)."""
import torch, torch.nn as nn, torch.nn.functional as F, json, sys, math, time
from optnet_common import OUT, shakespeare
import os; torch.set_num_threads(int(os.environ.get("NT", 4)))
seed = int(sys.argv[1]); torch.manual_seed(seed)
data, V = shakespeare(); n = int(.9*len(data)); tr, va = data[:n], data[n:]
T, D, H, L, P = 512, 128, 4, 4, 384
class Block(nn.Module):
    def __init__(s):
        super().__init__(); s.n1 = nn.LayerNorm(D); s.qkv = nn.Linear(D, 3*D); s.o = nn.Linear(D, D)
        s.n2 = nn.LayerNorm(D); s.ff = nn.Sequential(nn.Linear(D, 4*D), nn.GELU(), nn.Linear(4*D, D))
    def forward(s, x, seg=None):
        B, t, _ = x.shape
        q, k, v = s.qkv(s.n1(x)).view(B, t, 3, H, D//H).permute(2, 0, 3, 1, 4)
        if seg is None:
            a = F.scaled_dot_product_attention(q, k, v, is_causal=True)
        else:  # seg: (m, P) averaging matrix for prefix, counts (m,)
            A, cnt = seg
            a1 = F.scaled_dot_product_attention(q[:, :, :P], k[:, :, :P], v[:, :, :P], is_causal=True)
            km, vm = A @ k[:, :, :P], A @ v[:, :, :P]          # merged entries
            qs = q[:, :, P:]; m = km.shape[2]
            kk = torch.cat([km, k[:, :, P:]], 2); vv = torch.cat([vm, v[:, :, P:]], 2)
            bias = torch.full((t-P, m + t-P), float('-inf'))
            bias[:, :m] = torch.log(cnt)
            bias[:, m:] = torch.triu(torch.full((t-P, t-P), float('-inf')), 1)
            a2 = F.scaled_dot_product_attention(qs, kk, vv, attn_mask=bias)
            a = torch.cat([a1, a2], 2)
        x = x + s.o(a.transpose(1, 2).reshape(B, t, D))
        return x + s.ff(s.n2(x))
class LM(nn.Module):
    def __init__(s):
        super().__init__(); s.e = nn.Embedding(V, D); s.p = nn.Embedding(T, D)
        s.b = nn.ModuleList(Block() for _ in range(L)); s.n = nn.LayerNorm(D); s.h = nn.Linear(D, V)
    def forward(s, x, seg=None):
        h = s.e(x) + s.p(torch.arange(x.shape[1]))
        for b in s.b: h = b(h, seg)
        return s.h(s.n(h))
m = LM(); opt = torch.optim.AdamW(m.parameters(), 1e-3, weight_decay=.1)
g = torch.Generator().manual_seed(seed); steps = 2000; t0 = time.time()
for i in range(steps):
    for pg in opt.param_groups: pg['lr'] = 1e-3 * min(1, (i+1)/100) * (.1 + .9*(1+math.cos(math.pi*i/steps))/2)
    ix = torch.randint(len(tr)-T-1, (24,), generator=g)
    x = torch.stack([tr[j:j+T] for j in ix]); y = torch.stack([tr[j+1:j+T+1] for j in ix])
    loss = F.cross_entropy(m(x).reshape(-1, V), y.reshape(-1)); opt.zero_grad(); loss.backward()
    nn.utils.clip_grad_norm_(m.parameters(), 1.); opt.step()
    if i % 250 == 0: print(i, round(loss.item(), 3), round(time.time()-t0), flush=True)
m.eval(); torch.save(m.state_dict(), OUT/f'optnet-kv-model{seed}.pt')
def segs(starts):
    starts = sorted(set([0] + list(starts))); ends = starts[1:] + [P]
    A = torch.zeros(len(starts), P)
    for r, (a, b) in enumerate(zip(starts, ends)): A[r, a:b] = 1/(b-a)
    return A, torch.tensor([b-a for a, b in zip(starts, ends)], dtype=torch.float)
gen = torch.Generator().manual_seed(1000+seed)
ev = torch.arange(0, len(va)-T-1, (len(va)-T-1)//300)[:300]
res = {}
with torch.no_grad():
    for j in ev.tolist():
        x = va[j:j+T][None]; y = va[j+1:j+T+1]
        lg = m(x); full = F.cross_entropy(lg[0, P:], y[P:]).item()
        res.setdefault('full', []).append(full)
        sur = -F.log_softmax(lg[0, :P-1], -1).gather(1, x[0, 1:P, None])[:, 0]  # surprise of token 1..P-1
        for r in [4, 8, 16]:
            k = P//r
            opts = {'fixed': range(0, P, r),
                    'random': (torch.randperm(P-1, generator=gen)[:k-1]+1).tolist(),
                    'surprise': (sur.topk(k-1).indices+1).tolist()}
            # surprise with a cap: no segment longer than 2r (split long segments evenly)
            st = sorted(set([0]+opts['surprise'])); capped = []
            for a, b in zip(st, st[1:]+[P]):
                capped += list(range(a, b, 2*r))
            # trim to k entries by dropping the least surprising extra boundaries
            while len(capped) > k:
                cand = [c for c in capped if c > 0]; s = {c: sur[c-1].item() for c in cand}
                capped.remove(min(cand, key=s.get))
            opts['surprise_capped'] = capped
            for name, st in opts.items():
                A, cnt = segs(st)
                l = F.cross_entropy(m(x, (A, cnt))[0, P:], y[P:]).item()
                res.setdefault(f'{name}_{r}', []).append(l)
        A = torch.zeros(1, P); A[0, 0] = 1
        res.setdefault('no_prefix', []).append(F.cross_entropy(m(x, (A, torch.tensor([1e-30])))[0, P:], y[P:]).item())
out = {k: sum(v)/len(v) for k, v in res.items()}; print(json.dumps(out, indent=1))
json.dump(res, open(OUT/f'optnet-kv{seed}.json', 'w'))
