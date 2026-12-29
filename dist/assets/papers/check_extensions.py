"""Exact finite examples for the two follow-up papers. Python 3, standard library.
Run without -O. These checks do not construct the hyperbolic subshift or prove rigidity.
"""
from fractions import Fraction as F
from itertools import product
from math import comb, gcd, lcm
from pathlib import Path
import runpy


def multiply(a,b):
    return tuple(tuple(sum(x*y for x,y in zip(row,col)) for col in zip(*b)) for row in a)


def sym(a,d):
    """Columns are the coefficients of (a00 X + a10 Y)^(d-j) (a01 X + a11 Y)^j."""
    ((p,q),(r,s))=a
    rows=[[0]*(d+1) for _ in range(d+1)]
    for j in range(d+1):
        for u,v in product(range(d-j+1),range(j+1)):
            rows[u+v][j]+=comb(d-j,u)*p**(d-j-u)*r**u*comb(j,v)*q**(j-v)*s**v
    return tuple(map(tuple,rows))


def reflection(x,r):
    return ((x/r,(r*r-x*x)/r),(1/r,-x/r))


def polygon():
    arcs=[(F(0),F(4)),(F(5),F(3)),(F(10),F(4)),(F(105,4),F(63,4)),(F(0),F(21))]
    pts=[(0,16)]
    for (a,r),(b,s) in zip(arcs,arcs[1:]):
        assert (b-a)**2==r*r+s*s
        x=a+r*r/(b-a)
        pts.append((x,r*r-(x-a)**2))
    pts.append((0,441))
    for x,y2 in pts:
        assert x>=0 and y2>0
        signs=[(x-a)**2+y2-r*r for a,r in arcs]
        assert min(signs[:-1])>=0 and signs[-1]<=0
        assert signs.count(0)+(x==0)==2
    print('Vertices (x, y squared):',[(str(x),str(y)) for x,y in pts])
    mirrors=[((F(-1),F(0)),(F(0),F(1)))]+[reflection(*a) for a in arcs]
    identity=((1,0),(0,1))
    for i,m in enumerate(mirrors):
        assert multiply(m,m)==identity and m[0][0]*m[1][1]-m[0][1]*m[1][0]==-1
        pair=multiply(m,mirrors[i-1])
        assert multiply(pair,pair)==((-1,0),(0,-1))
    a=multiply(mirrors[2],mirrors[0])
    a=tuple(tuple(-x for x in row) for row in a)
    assert a==((F(5,3),F(16,3)),(F(1,3),F(5,3)))
    basis=((4,-4),(1,1))
    assert multiply(a,basis)==multiply(basis,((3,0),(0,F(1,3))))
    h=mirrors[3]
    for d in range(1,9):
        v=sym(basis,d)
        assert multiply(sym(a,d),v)==tuple(tuple(k*F(3)**(d-2*j) for j,k in enumerate(row)) for row in v)
        assert sym(multiply(h,a),d)==multiply(sym(h,d),sym(a,d))
        if d%2==0:
            u=[row[d//2] for row in v]
            w=[row[d//2] for row in multiply(sym(h,d),v)]
            assert any(x*w[0]!=y*u[0] for x,y in zip(u,w))
    print('Six mirrors, all corners and symmetric powers through degree 8 passed.')
    # For a single reflection the offsets lie in (1/D) Z² inside Q - M Q.
    m=mirrors[2]
    D=lcm(*(z.denominator for row in m for z in row))
    bounds=[(sum(max(0,z) for z in row),1-sum(min(0,z) for z in row)) for row in m]
    assert D==3 and bounds==[(F(5,3),F(19,3)),(F(1,3),F(8,3))]
    # In units of thirds the lattice sum is generated modulo 3 by (2,1).
    residues={(5*i-16*j, i-5*j) for i,j in product(range(3),repeat=2)}
    assert {(a%3,b%3) for a,b in residues}=={(0,0),(2,1),(1,2)}
    pairs=[(a,b) for a,b in product(range(-5,20),range(-1,9)) if (a-2*b)%3==0]
    hits={(a,b) for a,b in pairs if -15<=16*b-5*a<=57 and -3<=5*b-a<=24}
    assert len(pairs)==84 and len(hits)==38
    # Independent projection test at the four edge normals in units of thirds.
    square=[(3*i,3*j) for i,j in product(range(2),repeat=2)]
    image=[(5*i-16*j,i-5*j) for i,j in product(range(2),repeat=2)]
    def overlap(a,b):
        for x,y in [(1,0),(0,1),(1,-5),(5,-16)]:
            first=[x*u+y*v for u,v in square]
            other=[x*(u+a)+y*(v+b) for u,v in image]
            if max(first)<min(other) or max(other)<min(first):return False
        return True
    assert hits=={(a,b) for a,b in pairs if overlap(a,b)}
    print('Thirds grid: 250 candidates, 84 lattice shifts, 38 actual contacts for this lift.')


def stacks():
    for p,q,t in [(3,2,1),(3,2,4),(5,3,6),(1,1,7)]:
        # Pointer height p/q. One frame has height 1. Turn order is t.
        n=p*t//gcd(q,t)
        found=next(i for i in range(1,n+1) if (i*q)%(p*t)==0)
        assert found==n
        print('Height',F(p,q),'and turn order',t,'give first common height',n)
    for n,m in product(range(1,101),repeat=2):
        assert n*n!=2*m*m
    # In the basis 1,sqrt(2), m(1-beta)+n beta=1 for beta=sqrt(2)/4.
    assert [(m,n) for m,n in product(range(20),repeat=2) if (m,n-m)==(1,0)]==[(1,1)]


def compare_contacts():
    """A second count via the four separating axes of a square and parallelogram."""
    offsets=runpy.run_path(str(Path(__file__).with_name('check_f4.py')))['offsets']
    def le(m,n): # m <= n sqrt(2)
        if m<0 and n<0:return m*m>=2*n*n
        if m<0:return True
        return n>=0 and m*m<=2*n*n
    for N in (4,8,16,24):
        totals=[]
        for j in (0,1):
            exact=set()
            for x,y in product(range(N),repeat=2):
                for d in range(-1,N+1):
                    if not (le(y,d+1) and le(-1-y,-d)): continue
                    for a in range(-N-3,2*N+1):
                        if (le(a+j*d,x+1) and le(-a-1-j*(d+1),-x)
                            and le(2*x-j*(y+1),a+1) and le(j*y-2*(x+1),-a)):
                            exact.add((a+j*d,x,d,y))
            assert exact==offsets(2,j,N)
            totals.append(len(exact))
        print('Window',N,'exact separating-axis counts',totals,'total',sum(totals))


if __name__=='__main__':
    polygon()
    stacks()
    compare_contacts()
