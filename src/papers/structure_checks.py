"""Deterministic witnesses for Algebraic Structures. Run with Python 3."""
from collections import deque
from itertools import product
from math import gcd


def multiply(*words):
    reduced = []
    for letter in ''.join(words):
        if reduced and reduced[-1] == letter.swapcase():
            reduced.pop()
        else:
            reduced.append(letter)
    return ''.join(reduced)


def inverse(word):
    return word[::-1].swapcase()


def conjugate(word, by):
    return multiply(by, word, inverse(by))


def undo_relators():
    donor = 'xyy'
    target = multiply('y', conjugate(donor, 'x'), conjugate(donor, 'Y'))
    for by in ['Y', 'x']:
        temporary = conjugate(inverse(donor), by)
        target = multiply(target, temporary)
        assert inverse(conjugate(temporary, inverse(by))) == donor
    assert target == 'y'
    assert multiply(donor, inverse(target), inverse(target)) == 'x'


def count_slices():
    pieces = [{0, 2, 4, 6}, {1, 5}, {3}, {7}]
    assert sorted(n for part in pieces for n in part) == list(range(8))
    singles = []
    for first in range(4):
        pair = {first, first + 4}
        singles.append(sum(len(pair & part) == 1 for part in pieces))
    assert singles == [0, 0, 0, 2]


def check_actions():
    motions = list(product(range(4), [-1, 1]))
    images = {tuple((k + e*j) % 4 for j in range(4)) for k, e in motions}
    assert len(images) == 8
    for (k, e), (offset, sign) in product(motions, repeat=2):
        composite = ((k + e*offset) % 4, e*sign)
        assert composite in motions
        for j in range(4):
            assert (k + e*(offset + sign*j)) % 4 == (composite[0] + composite[1]*j) % 4
    subgroup = [image for image in images if image[0] % 2 == 0]
    assert len(subgroup) == 4
    for a, b in product(subgroup, repeat=2):
        assert all(a[b[j]] == b[a[j]] for j in range(4))


def moves(first, second):
    """Every allowed change of a pair of relators by one letter or one factor."""
    yield multiply(first, second), second
    yield multiply(first, inverse(second)), second
    yield first, multiply(second, first)
    yield first, multiply(second, inverse(first))
    for letter in 'xXyY':
        yield conjugate(first, letter), second
        yield first, conjugate(second, letter)


def search(pair, longest):
    """Breadth-first search over pairs of total length at most `longest`.

    Returns the number of moves to a pair of single letters, or None when the
    search ran out of pairs, and the number of pairs seen.
    """
    steps = {pair: 0}
    queue = deque([pair])
    while queue:
        current = queue.popleft()
        if len(current[0]) + len(current[1]) == 2:
            return steps[current], len(steps)
        for following in moves(*current):
            if sum(map(len, following)) <= longest and following not in steps:
                steps[following] = steps[current] + 1
                queue.append(following)
    return None, len(steps)


def check_searches():
    braid = 'xyxYXY'
    assert search(('xxYYY', braid), 12) == (None, 335)
    assert search(('xxYYY', braid), 13)[0] == 19
    assert search(('xxxYYYY', braid), 16) == (None, 10280)


def index_list(order):
    """Different divisors of `order` above two that pairwise share a factor and
    have reciprocals with sum one. Returns None when no such list exists."""
    divisors = [d for d in range(3, order + 1) if order % d == 0]

    def extend(start, left, chosen):
        if left == 0:
            return chosen
        usable = [d for d in divisors[start:] if all(gcd(d, c) > 1 for c in chosen)]
        for place, divisor in enumerate(usable):
            if sum(order // d for d in usable[place:]) < left:
                return None
            if order // divisor <= left:
                found = extend(divisors.index(divisor) + 1, left - order // divisor, chosen + [divisor])
                if found:
                    return found
        return None
    return extend(0, order, [])


def check_index_lists():
    assert not any(index_list(order) for order in range(2, 240))
    assert index_list(240)


if __name__ == '__main__':
    undo_relators()
    count_slices()
    check_actions()
    check_searches()
    check_index_lists()
    print('Two suffixes, four slices, 256 composition checks and four surviving motions passed.')
    print('Three relator searches and the index lists for orders up to 240 passed.')
