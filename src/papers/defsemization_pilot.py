"""Two small pilot studies for the Exploration of the lesson Defsemization.

Run:  python3 -B defsemization_pilot.py > defsemization-pilot.json
Python 3.11 or newer, standard library only. Fixed seeds. About half a minute.

Study 1 compares adaptive subdivision with a uniform grid. Both must certify
the same gap. Study 2 takes eight rules that a language model proposed for a
small grid game, looks for counterexamples, and measures the survivors. Four
more rules were written after the first results. Two repair bounds that failed
and two close a gap in the test: a bump into a wall is a wait by another name.
"""
import heapq
import json
import math
import random
from collections import deque


# ----- Study 1: adaptive tessellation ---------------------------------------

def cones(rng, n, pieces=6):
    """The least of several cones. Lipschitz constant 1 in the maximum norm."""
    parts = [([rng.random() for _ in range(n)], rng.uniform(0, 0.4)) for _ in range(pieces)]
    best = min(height for _, height in parts)
    return (lambda x: min(h + max(abs(a - b) for a, b in zip(x, c)) for c, h in parts)), best


def waves(rng, n):
    """A mean of cosines with its slope scaled to at most 1."""
    terms = [(rng.uniform(2, 9), rng.uniform(0, 6.28)) for _ in range(n)]
    total = sum(w for w, _ in terms)
    f = lambda x: sum(math.cos(w * a + p) for (w, p), a in zip(terms, x)) / total
    low = 0
    for w, p in terms:
        # The least cosine on the interval from p to p + w, in closed form.
        k = math.ceil((p - math.pi) / (2 * math.pi))
        low += -1 if math.pi + 2 * math.pi * k <= p + w else min(math.cos(p), math.cos(p + w))
    return f, low / total


def flat(rng, n):
    """A constant. Every cell looks equally promising."""
    level = rng.random()
    return (lambda x: level), level


def uniform(f, n, gap):
    """Cell centres. Each point of a cell lies within half a side of its centre."""
    m = math.ceil(1 / (2 * gap) - 1e-9)
    best = math.inf
    for code in range(m ** n):
        x = []
        for _ in range(n):
            code, k = divmod(code, m)
            x.append((k + 0.5) / m)
        best = min(best, f(x))
    return best, m ** n


def adaptive(f, n, gap):
    """Split the cell with the least lower bound into thirds along its longest side."""
    centre = tuple([0.5] * n)
    value = f(centre)
    best, count = value, 1
    cells = [(value - 0.5, 0, centre, tuple([1.0] * n), value)]
    while best - cells[0][0] > gap + 1e-12:
        _, _, c, sides, value = heapq.heappop(cells)
        k = max(range(n), key=lambda i: sides[i])
        third = sides[k] / 3
        smaller = sides[:k] + (third,) + sides[k + 1:]
        for shift in (-third, 0, third):
            p = c[:k] + (c[k] + shift,) + c[k + 1:]
            v = value if shift == 0 else f(p)
            count += shift != 0
            best = min(best, v)
            heapq.heappush(cells, (v - max(smaller) / 2, count * 3 + (shift > 0), p, smaller, v))
    return best, count


def study_one():
    rows = []
    for name, family in (("cones", cones), ("waves", waves), ("flat", flat)):
        for n, gap in ((1, 0.005), (2, 0.01), (3, 0.025)):
            rng = random.Random(f"{name}-{n}")
            fewer, ratios, broken, runs = 0, [], 0, 20
            for _ in range(runs):
                f, truth = family(rng, n)
                grid, a = uniform(f, n, gap)
                split, b = adaptive(f, n, gap)
                broken += grid - truth > gap + 1e-9 or split - truth > gap + 1e-9
                fewer += b < a
                ratios.append(b / a)
            ratios.sort()
            rows.append(dict(family=name, dimension=n, gap=gap, runs=runs, grid_evaluations=a,
                             adaptive_fewer=fewer, median_ratio=round((ratios[9] + ratios[10]) / 2, 3),
                             least_ratio=round(ratios[0], 3), greatest_ratio=round(ratios[-1], 3), broken_guarantees=broken))
    return rows


# ----- Study 2: proposed rules for a grid game --------------------------------

MOVES = ((-1, 0), (1, 0), (0, -1), (0, 1), (0, 0))
WAIT = 4


class Game:
    """Fetch the key K, pass the door D, reach G. A spike ~ kills when the clock is 0."""

    def __init__(self, rng, rows, cols):
        self.rows, self.cols = rows, cols
        cells = rng.choices(".#~", (6, 3, 2), k=rows * cols)
        cells[0] = "S"
        for mark, place in zip("GKD", rng.sample(range(1, rows * cols), 3)):
            cells[place] = mark
        self.cell = {(i // cols, i % cols): c for i, c in enumerate(cells) if c != "#"}
        self.goal = next(p for p, c in self.cell.items() if c == "G")
        self.key = next(p for p, c in self.cell.items() if c == "K")
        self.start = (0, 0, False, 0)

    def step(self, s, a):
        r, c, held, t = s
        p = (r + MOVES[a][0], c + MOVES[a][1])
        t = (t + 1) % 3
        if p not in self.cell or self.cell[p] == "D" and not held:
            p = (r, c)
        if self.cell[p] == "~" and t == 0:
            return None
        return (*p, held or p == self.key, t)

    def near(self, r, c):
        return [(r + d, c + e) for d, e in MOVES[:4] if (r + d, c + e) in self.cell]

    def flood(self, source, door=True):
        """Distances with harmless spikes and the door open or shut. Also counts its steps."""
        far, queue, work = {source: 0}, deque([source]), 0
        while queue:
            p = queue.popleft()
            for q in self.near(*p):
                work += 1
                if q not in far and (door or self.cell[q] != "D"):
                    far[q] = far[p] + 1
                    queue.append(q)
        return far, work


def solve(game, skip=None, merge=None, guess=None):
    """Best-first search. Returns the least number of moves, or None, and the steps simulated."""
    name = merge or (lambda s: s)
    guess = guess or (lambda s: 0)
    best, queue, work, order = {name(game.start): 0}, [(guess(game.start), 0, 0, game.start, None)], 0, 0
    while queue:
        f, _, g, s, last = heapq.heappop(queue)
        if f == math.inf:
            break
        if g > best[name(s)]:
            continue
        if s[:2] == game.goal:
            return g, work
        for a in range(5):
            if skip and skip(s, a, last):
                continue
            t = game.step(s, a)
            work += 1
            if t is None or g + 1 >= best.get(name(t), math.inf):
                continue
            best[name(t)] = g + 1
            order += 1
            heapq.heappush(queue, (g + 1 + guess(t), -order, g + 1, t, "idle" if a != WAIT and t[:2] == s[:2] else a))
    return None, work


def rules(game):
    """Eight rules proposed before any was tried, then four written after the results."""
    def far(p, q):
        return abs(p[0] - q[0]) + abs(p[1] - q[1])
    goal, goal_work = game.flood(game.goal)
    key, key_work = game.flood(game.key)
    shut, shut_work = game.flood(game.goal, door=False)
    spikes = {p for p, c in game.cell.items() if c == "~"}
    def quiet(s):
        return game.cell[s[:2]] != "~" and not any(q in spikes for q in game.near(*s[:2]))
    dead = {p for p, c in game.cell.items() if c in ".~" and len(game.near(*p)) == 1}
    def wall(s, a):
        return a != WAIT and game.step((s[0], s[1], s[2], 0), a) is not None and \
            (s[0] + MOVES[a][0], s[1] + MOVES[a][1]) not in game.cell
    def idle(s, a):
        return a == WAIT or wall(s, a)
    def remaining(s):
        if s[2]:
            return goal.get(s[:2], math.inf)
        return min(shut.get(s[:2], math.inf), key.get(s[:2], math.inf) + goal.get(game.key, math.inf))
    return {
        "straight": (dict(guess=lambda s: far(s, game.goal) if s[2] else far(s, game.key) + far(game.key, game.goal)), 0),
        "relaxed": (dict(guess=lambda s: goal.get(s[:2], math.inf) if s[2]
                         else key.get(s[:2], math.inf) + goal.get(game.key, math.inf)), goal_work + key_work),
        "walls": (dict(skip=lambda s, a, last: wall(s, a)), 0),
        "quiet waits": (dict(skip=lambda s, a, last: a == WAIT and quiet(s)), 0),
        "single waits": (dict(skip=lambda s, a, last: a == WAIT and last == WAIT), 0),
        "no clock": (dict(merge=lambda s: s[:3]), 0),
        "dead ends": (dict(skip=lambda s, a, last: (s[0] + MOVES[a][0], s[1] + MOVES[a][1]) in dead and a != WAIT), 0),
        "no waits with key": (dict(skip=lambda s, a, last: a == WAIT and s[2]), 0),
        "straight, repaired": (dict(guess=lambda s: far(s, game.goal)), 0),
        "relaxed, repaired": (dict(guess=remaining), goal_work + key_work + shut_work),
        "single idle steps": (dict(skip=lambda s, a, last: last is not None and idle(s, a) and last in ("idle", WAIT)), 0),
        "no idle steps with key": (dict(skip=lambda s, a, last: s[2] and idle(s, a)), 0),
    }


def study_two():
    rng = random.Random("counterexamples")
    wrong, solvable, games = {}, 0, 0
    while solvable < 2000:
        game = Game(rng, 5, 7)
        games += 1
        truth, _ = solve(game)
        if truth is None:
            continue
        solvable += 1
        for name, (options, _) in rules(game).items():
            found, _ = solve(game, **options)
            entry = wrong.setdefault(name, dict(longer=0, lost=0))
            entry["lost"] += found is None
            entry["longer"] += found is not None and found != truth
    rng = random.Random("savings")
    totals, count, mismatches = {}, 0, 0
    while count < 200:
        game = Game(rng, 15, 25)
        truth, plain = solve(game)
        if truth is None:
            continue
        count += 1
        every = rules(game)
        totals["none"] = totals.get("none", 0) + plain
        for name in ("straight, repaired", "relaxed, repaired", "walls", "quiet waits"):
            options, extra = every[name]
            found, work = solve(game, **options)
            mismatches += found != truth
            totals[name] = totals.get(name, 0) + work + extra
        def both(s, a, last):
            return every["walls"][0]["skip"](s, a, last) or every["quiet waits"][0]["skip"](s, a, last)
        found, work = solve(game, skip=both, guess=every["relaxed, repaired"][0]["guess"])
        mismatches += found != truth
        totals["three together"] = totals.get("three together", 0) + work + every["relaxed, repaired"][1]
    return dict(small_games=games, solvable=solvable, disagreements=wrong, large_games=count,
                steps=totals, share={k: round(v / totals["none"], 3) for k, v in totals.items()}, mismatches=mismatches)


if __name__ == "__main__":
    print(json.dumps(dict(adaptive=study_one(), rules=study_two()), indent=2))
