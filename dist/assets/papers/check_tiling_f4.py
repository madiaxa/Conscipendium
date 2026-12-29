"""Finite checks for Four children per box. Python 3.11+, standard library.
Use --list to print the numbered alphabet in the order used for the offsets.
No floating point, network, or random samples. This is not a proof checker.
"""
from collections import Counter
from fractions import Fraction as F
from itertools import product
import sys


def alphabet(high=5):
    """Eliminate u from five simultaneous strips by comparing all bounds."""
    for k, a, b in [(3, F(4, 3), F(high, 3)), (high, F(1), F(4, 3))]:
        for left, right, digit in product(range(k), range(k), (1, 2)):
            for word in product((1, 2), repeat=4):
                if sum(word) != k*digit + right - left:
                    continue
                # s <= u + m*alpha < s+1. Include the carry at BOTH ends.
                strips = [(F(k*j, 4), left + sum(word[:j])) for j in range(5)]
                lo, hi = a, b
                for (m, s), (n, t) in product(strips, repeat=2):
                    if m > n:
                        lo = max(lo, (s-t-1)/(m-n))
                    if n > m:
                        hi = min(hi, (t+1-s)/(n-m))
                if lo < hi:
                    alpha = (lo+hi)/2
                    u = max(s-m*alpha for m, s in strips)
                    assert all(s <= u+m*alpha < s+1 for m, s in strips)
                    assert (u+k*alpha)//k == digit
                    yield (k, digit, left, right, word)


def step(alpha):
    k = 5 if alpha < F(4, 3) else 3
    return k, alpha*k/4


def patch(states):
    alpha = F(1)
    found = set()
    sample = {}
    for row in range(128):
        k, beta = step(alpha)
        assert 1 <= beta < F(5, 3)
        def digit(slope, j):
            return ((j+1)*slope)//1 - (j*slope)//1
        def carry(i):
            return (4*i*beta)//1 - k*((i*alpha)//1)
        for i in range(-32, 32):
            word = tuple(digit(beta, 4*i+j) for j in range(4))
            s = (k, digit(alpha, i), carry(i), carry(i+1), word)
            assert s in states
            found.add(s)
            sample[row, i] = states.index(s)+1
        alpha = beta
    assert found == set(states)
    for depth, i, parent, children in [(86,-8,1,(64,)*4), (86,-5,1,(65,)*4),
                                       (55,-4,65,(46,20,31,44))]:
        assert sample[depth,i] == parent
        assert tuple(sample[depth+1,4*i+j] for j in range(4)) == children
    assert sample[55,-3] == 65
    print('floor-only obstruction: three parent boxes and the right neighbor verified')
    print('128 x 64 floor records, distinct states:', len(found))


def pairs(states):
    side = [(a,b) for a,b in product(states, repeat=2) if a[0]==b[0] and a[3]==b[2]]
    vertical = [[(a,b) for a,b in product(states, repeat=2) if a[4][j]==b[1]]
                for j in range(4)]
    sizes = [len(side)] + list(map(len, vertical))
    print('right, then four downward slots:', sizes)
    assert sizes == [575, 2252, 2407, 2407, 2252]
    # Obstruction to realizing the entire pair menu by periodic wall profiles.
    a, b, c = (states[i-1] for i in (16,64,65))
    assert (a,a) in side and all((a,a) in v for v in vertical[:3])
    assert (a,a) not in vertical[3] and (b,a) in vertical[3] and (c,a) in vertical[3]
    def code(i):
        return F(1, 32**i)
    assert (code(16)-code(65)) % (code(64)-code(65)) == 0
    print('periodic wall obstruction: states 16, 64, 65 verified')


def triangles():
    # Twice the images of e2. A triangle occurs at a seam or within a parent.
    I, N = (0,2), (2,2)
    def child(j):
        return (j,4)
    cases = [(I,child(j),child(j+1)) for j in range(-1,4)]
    cases += [(I,N,child(j)) for j in (3,4)]
    bound = 0
    for tri in cases:
        for coeff in product((-1,0,1), repeat=3):
            s = tuple(sum(c*v[i] for c,v in zip(coeff,tri)) for i in range(2))
            assert any(s) == any(coeff)
            bound = max(bound, *map(abs,s))
    assert bound == 10
    print('7 triangles x 26 nonzero sign patterns, largest coefficient:',bound)


def contact_bounds():
    # Each frame below is twice a matrix, in row-major order.
    frames = [(2,0,0,2), (2,2,0,2), (2,-2,0,2)]
    for j in range(-1,5):
        frames.extend([(1,j,0,4), (4,-j,0,1)])
    assert len(set(frames)) == 15
    assert all(a*d-b*c == 4 for a,b,c,d in frames)
    norm = max(max(abs(a)+abs(b), abs(c)+abs(d)) for a,b,c,d in frames)/F(2)
    assert norm == 4
    radius = (1+norm)*(1+F(1,10**6))
    eighths = 2*(8*radius//1)+1
    half_grid = (4*radius//1)+1  # at most floor(length / spacing) + 1
    bounds = [65**2 * len(frames) * n**2 for n in (eighths, half_grid)]
    assert bounds == [415803375, 27948375]
    print('loose ordered contact bounds A, B:', *bounds)


def ricci():
    # Koszul connection in the orthonormal frame, indexed here from zero.
    dim = range(4)
    C = Counter()
    for i,j,h,t in [(1,0,0,1),(0,3,2,1),(1,2,2,F(1,2)),(1,3,3,F(-1,2))]:
        C[i,j,h], C[j,i,h] = t,-t
    G = {(i,j,h): F(C[i,j,h]-C[j,h,i]+C[h,i,j],2)
         for i,j,h in product(dim, repeat=3)}
    R = [[sum(G[j,k,h]*G[i,h,i]-G[i,k,h]*G[j,h,i]-C[i,j,h]*G[h,k,i]
              for i,h in product(dim, repeat=2)) for k in dim] for j in dim]
    assert all(R[i][j] == (F(-3,2) if i == j < 2 else 0)
               for i,j in product(dim, repeat=2))
    print('Ricci diagonal:', ', '.join(str(R[i][i]) for i in dim), 'off diagonal: zero')


if __name__ == '__main__':
    if not __debug__:
        sys.exit('Run without -O so checks are enabled.')
    states = list(alphabet())
    assert Counter(a[0] for a in states) == {3:15,5:50}
    assert len(set(states)) == 65 and len(list(alphabet(6))) == 72
    print('strip counts for (3,5) and (3,6): 65 and 72')
    if '--list' in sys.argv:
        for number, state in enumerate(states, 1):
            print(number, *state)
    patch(states)
    pairs(states)
    triangles()
    contact_bounds()
    ricci()
