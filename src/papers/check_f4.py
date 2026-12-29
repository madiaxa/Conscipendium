"""Independent checks of the explicit tiling in the paper. Contact tests use exact integers even for b = 2. See the review for the correction to Section 7.
Matrices act on z by b^k (z + m) and on w by A_{k,m}(w + n), where A_{k,m} = D^k N^m and D = diag(c, 1/c), c^2 = b."""
from fractions import Fraction as F
from math import floor
import random, itertools
random.seed(4)
def mul(A,B): return tuple(tuple(sum(A[i][l]*B[l][j] for l in range(2)) for j in range(2)) for i in range(2))
def app(A,w): return tuple(A[i][0]*w[0]+A[i][1]*w[1] for i in range(2))
def inv(A): return ((A[1][1],-A[0][1]),(-A[1][0],A[0][0]))
def mat(c,k,m):
    s=F(c)**k; return ((s,s*m),(F(0),1/s))
def moebius(A,x,y):            # upper triangular, determinant 1
    a,b,d=A[0][0],A[0][1],A[1][1]; return (a*x+b)/d, a*y/d
def inside(c,k,m,n,p,strict):
    A=inv(mat(c,k,m)); x,y=moebius(A,p[0],p[1]); w=app(A,p[2]); w=(w[0]-n[0],w[1]-n[1])
    t=[(x,0,1),(y,1,c*c),(w[0],0,1),(w[1],0,1)]
    return all(a<v<b if strict else a<=v<=b for v,a,b in t)
# 1. Each random point lies in one tile, searched among a block of candidate tiles around the computed one.
for c in (2,3):
    for _ in range(400):
        p=(F(random.randint(-10**6,10**6),9973),F(random.randint(1,10**6),random.randint(1,10**6)),(F(random.randint(-10**6,10**6),9967),F(random.randint(-10**6,10**6),9949)))
        k=0
        while F(c*c)**k>p[1]: k-=1
        while F(c*c)**(k+1)<=p[1]: k+=1
        hits=0
        for kk in (k-1,k,k+1):
            m0=floor(p[0]/F(c*c)**kk)
            for m in range(m0-2,m0+3):
                w=app(inv(mat(c,kk,m)),p[2])
                for n in itertools.product(range(floor(w[0])-2,floor(w[0])+3),range(floor(w[1])-2,floor(w[1])+3)):
                    hits+=inside(c,kk,m,n,p,True)
        w=app(inv(mat(c,k,floor(p[0]/F(c*c)**k))),p[2]); assert inside(c,k,floor(p[0]/F(c*c)**k),(floor(w[0]),floor(w[1])),p,False)
        assert hits==1
print('covering and no overlap: 800 random points, each in the interior of exactly one tile')
# 2. The metric is invariant.
def norm(x,y,w): return ((w[0]-x*w[1])**2+(y*w[1])**2)/y
for _ in range(200):
    a,b,c0=[F(random.randint(1,50),random.randint(1,50)) for _ in range(3)]
    A=((a,b),(c0,(1+b*c0)/a)); x,y=F(random.randint(-50,50),7),F(random.randint(1,50),7); w=(F(random.randint(-9,9)),F(random.randint(-9,9)))
    q=(A[1][0]*x+A[1][1])**2+(A[1][0]*y)**2
    X=((A[0][0]*x+A[0][1])*(A[1][0]*x+A[1][1])+A[0][0]*A[1][0]*y*y)/q; assert norm(X,y/q,app(A,w))==norm(x,y,w)
print('fiber metric invariant under 200 random matrices of determinant 1')
# 3. Count offsets for a fixed lower box j in 0,...,b-1. Touching includes edges.
# For c=sqrt(b) use integer comparisons even if c is irrational.
def offsets(b,j,N):
    from math import isqrt
    c=isqrt(b)
    def down(k): # floor(k/sqrt(b)), including negative k
        a=isqrt(k*k//b)
        return a if k>=0 else (-a if b*a*a==k*k else -a-1)
    def up(k):return -down(-k)
    result=set()
    for x,y in itertools.product(range(N),repeat=2):
        # Lower square (a,d)+[0,1]^2 maps to ((u+j*v)/sqrt(b), sqrt(b)*v).
        # For contact with (x,y)+[0,1]^2 the available v interval is
        # [max(d,y/sqrt(b)), min(d+1,(y+1)/sqrt(b))].
        for d in range(up(y)-1,down(y+1)+1):
            lo=max(up(b*x)-1-j*(d+1),up(b*x-j*(y+1))-1)
            hi=min(down(b*(x+1))-j*d,down(b*(x+1)-j*y))
            for a in range(lo,hi+1):
                # If sqrt(b) is irrational each pair of integer coefficients is unique.
                key=(a+j*d-c*x,c*d-y) if c*c==b else (a+j*d,x,d,y)
                result.add(key)
    return result


for b, expected in [(4,[68]*3),(9,[249]*3),(2,[151,603,2366,5173])]:
    sizes=(4,8,16,24)[:len(expected)]
    counts=[sum(len(offsets(b,j,N)) for j in range(b)) for N in sizes]
    assert counts==expected, (b,counts)
    print('b =',b,'exact offsets below, for windows',sizes,counts)
square=[(0,0),(1,0),(1,1),(0,1)]
# 4. Symmetries of the tiling, tested on tiles with b = 4: corner sets of tiles must go to corner sets of tiles.
def corners(c,k,m,n,L=((1,0),(0,1)),sx=1):  # image under L; sx = -1 reflects the box
    A=mat(c,k,m); s=F(c*c)**k; xs=sorted((sx*s*m,sx*s*(m+1)))
    return (tuple(xs),s,frozenset(app(L,app(A,(n[0]+u,n[1]+v))) for u,v in square))
good=bad=0
for k,m,n1,n2 in itertools.product(range(-2,3),range(-3,3),range(-2,3),range(-2,3)):
    assert corners(2,k,m,(n1,n2),((-1,0),(0,-1)))==corners(2,k,m,(-n1-1,-n2-1))
    D=((F(2),0),(0,F(1,2))); A=corners(2,k,m,(n1,n2)); up=corners(2,k+1,m,(n1,n2))
    assert frozenset(app(D,w) for w in A[2])==up[2] and tuple(4*x for x in A[0])==up[0]
    E=corners(2,k,m,(n1,n2),((-1,0),(0,1)),-1); hit=any(E==corners(2,k,-m-1,(a,b2)) for a in range(-9,10) for b2 in range(-3,4)); bad+=hit; good+=1
assert good==750 and bad==0
print('sigma and -I carry',good,'tested tiles to tiles; E carries',bad,'of them to tiles')
