"""Exact checks for the Conscipendium paper. Python 3.10+, standard library only.
Run python3 algebraiccurves_nagata.py. No data files or random choices.
"""
from collections import Counter
from fractions import Fraction as Q
from math import comb, isqrt


def slices(d, s):
    """Return the actual vertical fibres of the half-open lattice support."""
    assert s > 3 and d > 0
    fibres = {}
    for j in range(d // 3 + 1):
        k = d - 3*j
        end = -((-s*k) // 1)
        for ell in range(end-3*k, end) if k else [0]:
            assert k == 0 or (s-3)*k <= ell < s*k
            fibres.setdefault(ell, []).append(j)
    assert sum(map(len, fibres.values())) == comb(d+2, 2)
    for col in fibres.values():
        assert col == list(range(col[0], col[-1]+1))
    return fibres


def profiles(d, s, orders):
    counts = Counter(map(len, slices(d, s).values()))
    depth = max(max(counts), max(orders))
    support = [sum(n for length,n in counts.items() if length > a) for a in range(depth)]
    demand = [sum(max(m-a,0) for m in orders) for a in range(depth)]
    return support, demand


def exact_rank(rows):
    """Fraction-free elimination over the integers, with row pivoting."""
    a = [list(row) for row in rows]
    rank, previous = 0, 1
    for j in range(len(a[0])):
        pivot = next((i for i in range(rank,len(a)) if a[i][j]), None)
        if pivot is None:
            continue
        a[rank], a[pivot] = a[pivot], a[rank]
        for i in range(rank+1,len(a)):
            for k in range(j+1,len(a[i])):
                a[i][k], remainder = divmod(a[i][k]*a[rank][j] - a[i][j]*a[rank][k], previous)
                assert not remainder
            a[i][j] = 0
        previous = a[rank][j]
        rank += 1
        if rank == len(a):
            break
    return rank


def matrix(d, orders, points):
    """Rows are Taylor coefficients at the specified integer points."""
    columns = [(i,j) for i in range(d+1) for j in range(d+1-i)]
    assert len(points) == len(set(points)) == len(orders)
    return [[comb(i,a)*comb(j,b)*x**(i-a)*y**(j-b) if i>=a and j>=b else 0
             for i,j in columns]
            for (x,y),m in zip(points,orders) for a in range(m) for b in range(m-a)]


if __name__ == '__main__':
    points = [(i, (i**5+7*i**3+11*i+3) % 47) for i in range(13)]
    for d,s,orders,expected in [
        (9,Q(10,3),[3]*10,55),
        (10,Q(18,5),[3]*9+[2]*4,66),
        (10,Q(18,5),[3]*9+[2]*3+[1],64),
        (4,Q(7,2),[2]*5,14),
    ]:
        support,demand = profiles(d,s,orders)
        rows = matrix(d, orders, points[:len(orders)])
        rank = exact_rank(rows)
        print(f'd={d}, s={s}: {support} against {demand}, rank {rank} of {len(rows)} by {len(rows[0])}')
        assert rank == expected
    count = 0
    for r in range(10,41):
        for m in range(1,13):
            for d in range(1,isqrt(r*m*m)+1):
                support,demand = profiles(d,Q(r*m,d),[m]*r)
                assert all(x<=y for x,y in zip(support,demand))
                count += 1
    print(count, 'equal-order profiles verified at or below the Nagata boundary.')
