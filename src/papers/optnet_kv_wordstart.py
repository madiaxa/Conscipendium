"""Side check for the merging paper: what share of the surprise cuts of model 0 fall on
the first letter of a word, against all characters? Uses the first 60 of the 300
windows and r = 4. Needs optnet-kv-model0.pt from optnet_kvmerge.py 0 in the working
folder. The published run printed 0.404 and 0.189."""
import sys, re, torch, torch.nn.functional as F
from pathlib import Path
sys.argv = ['optnet_kvmerge.py', '0']
src = (Path(__file__).resolve().parent/'optnet_kvmerge.py').read_text()
exec(src.split('m = LM()')[0])
from optnet_common import DATA
m = LM(); m.load_state_dict(torch.load(OUT/'optnet-kv-model0.pt')); m.eval(); torch.set_num_threads(1)
chars = sorted(set((DATA/'shake.txt').read_text())); space, nl = chars.index(' '), chars.index('\n')
ev = torch.arange(0, len(va)-T-1, (len(va)-T-1)//300)[:300][:60]
hit = tot = base = 0
with torch.no_grad():
    for j in ev.tolist():
        x = va[j:j+T][None]; lg = m(x)
        sur = -F.log_softmax(lg[0, :P-1], -1).gather(1, x[0, 1:P, None])[:, 0]
        idx = sur.topk(P//4-1).indices+1; prev = x[0, idx-1]
        hit += ((prev == space) | (prev == nl)).float().sum().item(); tot += len(idx)
        allprev = x[0, :P-1]; base += ((allprev == space) | (allprev == nl)).float().mean().item()
print('share of surprise cuts at word starts', round(hit/tot, 3), 'share of all characters', round(base/len(ev), 3))
