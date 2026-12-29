"""Summarize paired outcomes in optnet-trials.csv with Python 3.9+."""
import csv
from pathlib import Path
from statistics import mean, stdev

groups = {}
with Path(__file__).with_name('optnet-trials.csv').open() as f:
    for row in csv.DictReader(f):
        arms = groups.setdefault((row['study'], row['condition']), {})
        data = arms.setdefault(row['arm'], {})
        seed = int(row['seed'])
        assert seed not in data
        data[seed] = float(row['accuracy_pct']), float(row['mean_rate'])

for (study, condition), arms in groups.items():
    base = dict(spread='spread', writes='best', joint='combined')[study]
    print(study, condition, 'arm, mean %, SD,', base, 'minus arm (pp), SD, wins, ties, rate')
    for name, data in arms.items():
        assert set(data) == set(range(1000, 1012))
        y, rates = zip(*data.values())
        delta = [arms[base][s][0] - data[s][0] for s in data]
        print(f'{name:10} {mean(y):5.2f} {stdev(y):5.2f} {mean(delta):+6.2f} '
              f'{stdev(delta):5.2f} {sum(d>0 for d in delta):2} {delta.count(0):2} {mean(rates):.3f}')
