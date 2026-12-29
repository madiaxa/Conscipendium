"""Four paired synthetic tests. Python 3.11+, no packages. Redirect stdout to a new JSON file.
Plan fixed before the first run: 10 seeds, mean test accuracy, sample SD and paired
difference in percentage points. Require a positive difference in >=9 seeds and
a mean gain of >=2 points for a positive primary result. No parameter selection.
Primary comparisons:
 separation: top 12 vs dense ReLU, one flipped bit
 gate: cue vs averaging, 24 items, correct cue
 ranking: difference vs concatenation, unseen common shifts
 shortcut: flipped pairs vs repeated pairs, reversed backgrounds
Other rows are controls. All methods within a test get the same examples unless
the intervention explicitly changes training data. No gradients on test data.
"""
import json, math, random, statistics as st
from time import perf_counter

def dot(a,b):
    return sum(x*y for x,y in zip(a,b,strict=True))

def bits(r,n):
    return r.choices([-1,1],k=n)

def train(data,epochs=6):
    # Bias-free sigmoid readout. Training order identical in each pass.
    w=[0.]*len(data[0][0])
    for _ in range(epochs):
        for x,y in data:
            step=.12*y/(1+math.exp(min(500,y*dot(w,x))))
            for i,a in enumerate(x):
                w[i]+=step*a
    return w

def score(w,data):
    margins=[y*dot(w,x) for x,y in data]
    return 100*st.mean(1 if m>0 else .5 if m==0 else 0 for m in margins)

def separation(seed):
    r=random.Random(seed)
    bank=[[r.gauss(0,1) for _ in range(24)] for _ in range(128)]
    def code(x):
        h=[max(0,dot(row,x)) for row in bank]
        rank=sorted(range(128),key=h.__getitem__,reverse=True)
        out=[]
        for k in (12,128,32):
            keep=set(rank[:k])
            z=[v if i in keep else 0 for i,v in enumerate(h)]
            scale=math.sqrt(dot(z,z)) or 1
            out.append([a/scale for a in z])
        return out
    items=[]
    for _ in range(8):
        center=bits(r,24)
        seen=set()
        while len(seen)<8:
            mask=tuple(sorted(r.sample(range(24),3)))
            if mask in seen: continue
            seen.add(mask)
            x=[-a if i in mask else a for i,a in enumerate(center)]
            items.append((x,r.choice([-1,1])))
    stored=[(code(x),y) for x,y in items]
    # Hebbian one-shot storage. The readout is the sum of signed unit codes.
    weights=[[sum(y*h[j][i] for h,y in stored) for i in range(128)] for j in range(3)]
    rows={}
    for noise in (1,0,3):
        probes=[]
        for x,y in items:
            for _ in range(4 if noise else 1):
                flips=r.sample(range(24),noise)
                probes.append((code([-v if i in flips else v for i,v in enumerate(x)]),y))
        rows[str(noise)]=[score(w,[(h[j],y) for h,y in probes]) for j,w in enumerate(weights)]
    return rows

def gate(seed):
    r=random.Random(seed)
    teacher=bits(r,9)
    def stream(n,N,corrupt):
        rows=[]
        for _ in range(N):
            xs=[bits(r,9) for _ in range(n)]
            t=r.randrange(n)
            c=(t+r.randrange(1,n))%n if r.random()<corrupt else t
            avg=[sum(v)/n for v in zip(*xs)]
            soft=[.75*a+.25*b for a,b in zip(xs[c],avg)]
            rows.append(([xs[c],avg,soft,xs[(c+1)%n]],1 if dot(teacher,xs[t])>0 else -1))
        return rows
    return compare(stream(6,480,0),{str(n)+'/'+str(p):stream(n,800,p) for n,p in [(24,0),(6,0),(24,.25),(24,1)]})

def compare(trainset,tests):
    def col(rows,j):return [(x[j],y) for x,y in rows]
    weights=[train(col(trainset,j)) for j in range(len(trainset[0][0]))]
    return {k:[score(w,col(rows,j)) for j,w in enumerate(weights)] for k,rows in tests.items()}

def ranking(seed):
    r=random.Random(seed)
    teacher=bits(r,8)
    def pairs(n,shift):
        rows=[]
        for _ in range(n):
            a,b=([r.uniform(-1,1) for _ in range(8)] for j in range(2))
            bias=[shift*z for z in bits(r,8)]
            diff=[(x-y)/math.sqrt(2) for x,y in zip(a,b)]
            both=[x+u for part in (a,b) for x,u in zip(part,bias)]
            # Antisymmetric projection at inference is equivalent to zeroing the symmetric component.
            centered=[z/math.sqrt(2) for z in diff]+[-z/math.sqrt(2) for z in diff]
            rows.append(([diff,both,centered],1 if dot(teacher,diff)>0 else -1))
        return rows
    fit=pairs(160,0)
    tests={str(s):pairs(800,s) for s in [4,0,1]}
    rows=compare(fit,tests)
    w=train([(x[1],y) for x,y in fit])
    for k,v in tests.items():
        rows[k].append(score(w,[(x[2],y) for x,y in v]))
    return rows

def shortcut(seed):
    r=random.Random(seed)
    def item(p):
        y=r.choice([-1,1])
        x=[r.gauss(.55*y,1) for _ in range(4)]
        return x+[y if r.random()<p else -y],y
    def flip(x):return x[:-1]+[-x[-1]]
    # Frozen layer: positive and negative rectifiers for every input.
    def hidden(x):return [max(0,t*v) for v in x for t in (1,-1)]
    data=[]
    for _ in range(200):
        x,y=item(.95)
        fresh,fy=item(.5)
        data.append(([hidden(x)]*3,y))
        data.append(([hidden(flip(x)),hidden(x),hidden(fresh)],y,fy))
    weights=[train([(xs[j],labels[-1] if j==2 else labels[0]) for xs,*labels in data]) for j in range(3)]
    rows={}
    for p in (.05,.5,.95):
        probe=[(hidden(x),y) for x,y in (item(p) for _ in range(800))]
        rows[str(p)]=[score(w,probe) for w in weights]
    return rows

def run(test):
    start=perf_counter()
    runs=[test(i) for i in range(10)]
    rows={}
    for key in runs[0]:
        columns=list(zip(*(r[key] for r in runs)))
        gap=[x-y for x,y in zip(*columns[:2])]
        rows[key]=dict(mean_sd=[[st.mean(c),st.stdev(c)] for c in columns],
                       gap=[st.mean(gap),st.stdev(gap),sum(v>0 for v in gap)])
    return dict(seconds=perf_counter()-start,rows=rows,runs=runs)
if __name__=='__main__':
    print(json.dumps({f.__name__:run(f) for f in [separation,gate,ranking,shortcut]},indent=2))
