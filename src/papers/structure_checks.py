"""Deterministic witnesses for Algebraic Structures. Run with Python 3."""
from itertools import product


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


if __name__ == '__main__':
    undo_relators()
    count_slices()
    check_actions()
    print('Two suffixes, four slices, 256 composition checks and four surviving motions passed.')
