"""Reanalyse the original runs and repeat one urgency comparison with fair ties.
Python 3.11+, standard library. Run from any directory. JSON goes to stdout.
"""
from pathlib import Path
import json, random, statistics as st

def read(name):
    return json.loads(Path(__file__).with_name('optnet-'+name+'.json').read_text())

def report(a):
    a=list(a)
    return dict(mean=st.mean(a),sd=st.stdev(a),positive=sum(x>0 for x in a),values=a)

def archive():
    d=read('dendrites')
    result={'branches minus sparse (pp)':report(100*(a-b) for a,b in zip(d['dendritic'],d['sparse']))}
    f=read('fatigue')
    # Retrospective check. Minimize raw loss under a mean peak cap, separately by family.
    for family in ('bias','bias_prop','fatigue'):
        rows=[k for k in f if k.split()[0]==family and st.mean(x[0] for x in f[k][:5])<=6]
        k=min(rows,key=lambda k:st.mean(x[1] for x in f[k][:5]))
        for col,m in enumerate(['peak','loss']):
            result[k+' '+m]=report(x[col] for x in f[k][5:])
    s=read('sleep')
    for a,b in [('features','finetune'),('features_frozen','buffer'),('features_frozen','features')]:
        result[a+' minus '+b]=report(100*(x[-1]-y[-1]) for x,y in zip(s[a],s[b]))
    w=read('slowweights')
    for i in range(6):
        for j in (2,5):
            result[f'visit {i+1} step {[1,11,26,51,101,300][j]} fastslow minus plain']=report(
                100*(a[i]['curve'][j]-b[i]['curve'][j]) for a,b in zip(w['fastslow'],w['plain']))
    n=read('noisylabels')
    for noise in ('0.4','0.0'):
        for base in ('plain','small_loss'):
            result[noise+' steady minus '+base]=report(100*(a[0]-b[0]) for a,b in zip(n['steady_'+noise],n[base+'_'+noise]))
    kv=[read('kv'+str(i)) for i in range(5)]
    for r in ('4','8','16'):
        for method in ('surprise','surprise_capped','fixed'):
            result[method+' minus random '+r]=report(st.mean(d[method+'_'+r])-st.mean(d['random_'+r]) for d in kv)
        result['cap changed '+r]=[sum(a!=b for a,b in zip(d['surprise_'+r],d['surprise_capped_'+r])) for d in kv]
    u=read('urgency')
    result['old lead 5']=[next(row for row in rows if row[:2]==['lead',5]) for rows in u.values()]
    return result

def urgency(seed,N=20000):
    # As in optnet_urgency.py, using Python's RNG. Conditional on the counts,
    # integrate a uniform tie-break exactly. Stop on lead 4,5,6 or 6 - n/5.
    rng=random.Random(700+seed)
    totals=[[0.,0.,0.] for _ in range(5)]
    for _ in range(N):
        u=rng.random()
        p=rng.betavariate(*( (18,2) if u<.5 else (6,4) if u<.8 else (3,7) ))
        w=[rng.gammavariate(.5,1) for _ in range(4)]
        probs=[p]+[(1-p)*x/sum(w) for x in w]
        votes=[0]*5
        done=[False]*5
        for i,k in enumerate(rng.choices(range(5),probs,k=16),1):
            votes[k]+=1
            top,nextbest=sorted(votes)[-1:-3:-1]
            lead=top-nextbest
            for j,test in enumerate((lead>=4,lead>=5,lead>=6,5*lead>=30-i,False)):
                if not done[j] and (test or i==16):
                    done[j]=True
                    totals[j][0]+=i
                    if votes[0]==top:
                        totals[j][1]+=1/votes.count(top)
                        totals[j][2]+=1
    rows=[[t/N,100*f/N,100*b/N] for t,f,b in totals]
    cost,fair,_=rows[3]
    lo,hi=next((a,b) for a,b in zip(rows[:2],rows[1:3]) if a[0]<=cost<=b[0])
    mix=lo[1]+(hi[1]-lo[1])*(cost-lo[0])/(hi[0]-lo[0])
    return dict(zip(('lead4','lead5','lead6','fall','all'),rows)),fair-mix

if __name__=='__main__':
    runs,gaps=zip(*(urgency(i) for i in range(10)))
    print(json.dumps(dict(archive=archive(),columns=['attempts','fair %','first index %'],
                         urgency=runs,fall_minus_cost_matched_pp=report(gaps)),indent=2))
