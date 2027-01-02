"""Two further pilot studies for the Exploration of the lesson Defsemization.

Run:  python3 -B defsemization_changes_pilot.py > defsemization-changes-pilot.json
Python 3.11 or newer, standard library only. Fixed seeds. About half a minute.
It uses the grid game of defsemization_pilot.py, which must lie beside it.

Study 3 applies several rules at the same time. Each rule is sound alone. It counts
how often the joint removal loses every best build, with and without one ranking
that all rules share.

Study 4 changes one cell of a solved map. It asks whether the old route still wins,
whether the old certificate still passes every local check, and how many of its
numbers would have to change.
"""
import json
import random
from collections import deque

from defsemization_pilot import Game

BUILDS = 12


def rule(rng, value, ranked):
    """Remove up to four builds. Each has a match that is no worse and that this rule keeps."""
    removed = set(rng.sample(range(BUILDS), 4))
    sound = set()
    for x in removed:
        matches = [y for y in range(BUILDS) if y not in removed and value[y] <= value[x]
                   and (not ranked or (value[y], y) < (value[x], x))]
        if matches:
            sound.add(x)
    return sound


def study_three():
    rows = []
    for levels in (2, 4, 12):
        for count in (2, 4, 8):
            lost = {}
            for ranked in (False, True):
                rng = random.Random(f"{levels}-{count}-{ranked}")
                lost[ranked] = 0
                for _ in range(20000):
                    value = [rng.randrange(levels) for _ in range(BUILDS)]
                    gone = set().union(*(rule(rng, value, ranked) for _ in range(count)))
                    left = [value[x] for x in range(BUILDS) if x not in gone]
                    lost[ranked] += not left or min(left) > min(value)
            rows.append(dict(different_values=levels, rules=count, runs=20000,
                             lost_without_ranking=lost[False], lost_with_ranking=lost[True]))
    return rows


def states(game):
    return [(*p, held, t) for p in game.cell for held in (False, True) for t in range(3)]


def distances(game):
    """The least number of steps to the exit from every state. Missing means no way."""
    before = {}
    for s in states(game):
        for a in range(5):
            t = game.step(s, a)
            if t is not None:
                before.setdefault(t, []).append(s)
    far = {s: 0 for s in states(game) if s[:2] == game.goal}
    queue = deque(far)
    while queue:
        t = queue.popleft()
        for s in before.get(t, ()):
            if s not in far:
                far[s] = far[t] + 1
                queue.append(s)
    return far


def route(game, far):
    """One shortest run from the start, as a list of inputs."""
    s, moves = game.start, []
    while far[s]:
        a = next(a for a in range(5) if (t := game.step(s, a)) is not None and far.get(t) == far[s] - 1)
        moves.append(a)
        s = game.step(s, a)
    return moves


def still_wins(game, moves):
    s = game.start
    for a in moves:
        s = game.step(s, a)
        if s is None:
            return False
    return s[:2] == game.goal


def study_four():
    rows = []
    for name, old, new in (("floor becomes wall", ".", "#"), ("floor becomes spike", ".", "~"),
                           ("spike becomes floor", "~", "."), ("wall becomes floor", "#", ".")):
        rng = random.Random(name)
        runs = route_ok = bound_true = checks_pass = failed = checks = altered = total = 0
        while runs < 1000:
            game = Game(rng, 5, 7)
            far = distances(game)
            if game.start not in far:
                continue
            every = [(i, j) for i in range(5) for j in range(7)]
            places = [p for p in every if game.cell.get(p, "#") == old]
            if not places:
                continue
            runs += 1
            moves, least = route(game, far), far[game.start]
            # States without a way to the exit get the largest number in the map plus one.
            top = max(far.values()) + 1
            number = {s: far.get(s, top) for s in states(game)}
            place = rng.choice(places)
            if new == "#":
                del game.cell[place]
            else:
                game.cell[place] = new
            route_ok += still_wins(game, moves)
            after = distances(game)
            bound_true += after.get(game.start, 10 ** 9) >= least
            # A new cell has no numbers yet. Zero is always allowed for it and claims nothing.
            bad = 0
            for s in states(game):
                for a in range(5):
                    t = game.step(s, a)
                    if t is not None:
                        checks += 1
                        bad += number.get(s, 0) > number.get(t, 0) + 1
            failed += bad
            checks_pass += bad == 0
            for s in states(game):
                if s in number:
                    total += 1
                    altered += min(after.get(s, top), top) != number[s]
        rows.append(dict(change=name, maps=runs, old_route_still_wins=route_ok,
                         old_bound_still_true=bound_true, old_certificate_still_passes=checks_pass,
                         share_of_checks_failed=round(failed / checks, 4),
                         share_of_exact_numbers_changed=round(altered / total, 4)))
    return rows


if __name__ == "__main__":
    print(json.dumps(dict(
        note="Artificial problems with fixed seeds. Nobody has reviewed this program or its results.",
        joint_removal=study_three(),
        changed_maps=study_four()), indent=2))
