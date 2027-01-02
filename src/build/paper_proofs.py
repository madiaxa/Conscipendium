"""Validate the public paper index. Pass --lean for actual type checking.

Files that import Mathlib also need --mathlib with the folder of a built copy."""
from pathlib import Path
from decimal import Decimal
import argparse
import csv
import html
import json
import re
import subprocess

ROOT = Path(__file__).resolve().parent.parent / 'papers'
ROW = re.compile(
    r'^\| \[([\w-]+\.pdf)\]\(\1\) \| \[([\w-]+\.lean)\]\(\2\) '
    r'\| `(\w+)` \| ([^|]+) \|$', re.M)


def inventory(root=ROOT):
    result = {}
    for pdf, source, theorem, scope in ROW.findall((root/'README.md').read_text(encoding='utf-8')):
        if pdf in result:
            raise ValueError(f'Duplicate Lean entry for {pdf}')
        code = (root/source).read_text(encoding='utf-8')
        if not re.search(r'^theorem\s+' + re.escape(theorem) + r'\b', code, re.M):
            raise ValueError(f'{pdf} needs theorem {theorem} in {source}')
        if re.search(r'\b(sorry|admit|native_decide|axiom)\b', code):
            raise ValueError(f'Check for unproved steps in {source}')
        result[pdf] = (source, scope)
    delta = set(result) ^ {p.name for p in root.iterdir() if p.suffix.lower() == '.pdf'}
    if delta or not result:
        raise ValueError(f'Update the Lean companions in papers/README.md for {sorted(delta)}')
    return result


def release_links(page, proofs):
    """Keep the source and its scope in the filtered entry next to the PDF."""
    linked = set()
    def add(m):
        pdf = m[1]
        source, scope = proofs[pdf]
        linked.add(pdf)
        original = pdf.removesuffix('-v2.pdf') + '.pdf'
        earlier = ''
        if original != pdf and original in proofs:
            earlier = f' · <a href="assets/papers/{original}">First edition</a>'
            if proofs[original] == proofs[pdf]:
                linked.add(original)
        return (m[0] + f' <small class="proofLink"><a href="assets/papers/{source}" '
                f'download>{source}</a>{earlier} · {html.escape(scope)}</small>')
    page = re.sub(r'<a href="assets/papers/([\w-]+\.pdf)">[^<]+</a>(?:</h4>)?', add, page)
    if set(proofs) != linked:
        raise ValueError(f'Missing Releases entry for {sorted(set(proofs) - linked)}')
    return page


def study_samples(root):
    """Use decimal parsing so binary floats cannot move a rounding boundary."""
    def read(stem):
        return json.loads((root/f'optnet-{stem}.json').read_text(encoding='utf-8'), parse_float=Decimal)
    review = read('review')
    archive = review['archive']
    for name, field in [
        ('Dendrites','branches minus sparse (pp)'),
        ('SleepReplay','features_frozen minus buffer'),
        ('SlowWeights','visit 3 step 26 fastslow minus plain'),
        ('SteadySurprise','0.4 steady minus small_loss'),
    ]:
        yield name, field, archive[field]['values']
    yield 'UrgencyVotes', 'falling minus matched cost (pp)', review['fall_minus_cost_matched_pp']['values']
    yield 'ExpertFatigue', 'proportional minus fatigue (raw loss)', [
        x-y for x,y in zip(archive['bias_prop (0.01,) loss']['values'],
                           archive['fatigue (0.2, 0.8) loss']['values'],strict=True)]
    transfer = read('transfer')
    for name, key in [('Separation','1'), ('Gate','24/0'), ('Ranking','4'), ('Shortcut','0.05')]:
        runs = transfer[name.lower()]['runs']
        yield name, f'{key}, first minus second arm (pp)', [r[key][0]-r[key][1] for r in runs]
    # Review counts alone would miss a stale archive. Recheck all windows.
    changes = []
    for ratio in ('4','8','16'):
        for seed in range(5):
            run = read('kv'+str(seed))
            pairs = list(zip(run['surprise_'+ratio],run['surprise_capped_'+ratio],strict=True))
            if len(pairs) != 300:
                raise ValueError('Unexpected number of windows')
            changes.append(sum(x != y for x,y in pairs))
    yield 'EventMerging', 'changed losses per 300 windows, ratio then seed', changes


def check_samples(root=ROOT):
    for name, label, values in study_samples(root):
        scale = 1 if name == 'EventMerging' else 1000000
        data = [round(x*scale) for x in values]
        code = (root/(name+'.lean')).read_text(encoding='utf-8')
        if f'def observations : List Int := {data}' not in code:
            raise ValueError(f'{name}.lean disagrees with {label}')
        result = f'observations.length = {len(data)} ∧ positives = {sum(x>0 for x in data)} ∧ observations.sum = {sum(data)}'
        if result not in code:
            raise ValueError(f'Incorrect total or sign count in {name}.lean')


def check_trials(root=ROOT):
    """Compare the exact Lean numerals to the CSV in seed order."""
    with (root/'optnet-trials.csv').open(encoding='utf-8') as stream:
        rows = list(csv.DictReader(stream))
    for name, study, condition, a, b in [
        ('Spread', 'spread', 'both', 'spread', 'local'),
        ('Writes', 'writes', 'mid', 'best', 'last'),
        ('Joint', 'joint', 'reversed', 'combined', 'linear'),
    ]:
        def column(arm):
            values = sorted((int(r['seed']), Decimal(r['accuracy_pct'])*10**9)
                            for r in rows if (r['study'],r['condition'],r['arm']) ==
                            (study,condition,arm))
            if [i for i,_ in values] != list(range(1000,1012)):
                raise ValueError(f'Unexpected seeds for {study} {arm}')
            return [v for _,v in values]
        code = (root/(name+'.lean')).read_text(encoding='utf-8').split('def trials :',1)[1].split(']',1)[0]
        pairs = [(int(x),int(y)) for x,y in re.findall(r'\((\d+), (\d+)\)', code)]
        if pairs != list(zip(column(a),column(b))):
            raise ValueError(f'{name}.lean disagrees with optnet-trials.csv')
        wins = sum(x > y for x,y in pairs)
        total = sum(x-y for x,y in pairs)
        screen = '' if wins >= 9 and total >= 24*10**9 else '¬ '
        result = (f'trials.length = 12 ∧ wins = {wins} ∧ total = {total} ∧ '
                  f'{screen}(wins ≥ 9 ∧ total ≥ 12*2*1000000000)')
        if result not in ' '.join((root/(name+'.lean')).read_text(encoding='utf-8').split()):
            raise ValueError(f'Incorrect paired outcome in {name}.lean')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--lean', action='store_true')
    parser.add_argument('--mathlib', type=Path, help='folder of a built Mathlib v4.37.1')
    args = parser.parse_args()
    proofs = inventory()
    check_trials()
    check_samples()
    # In-article results and the short first companions have no row in the PDF table.
    article_files = {'RelatorPeeling.lean', 'CosetSlices.lean', 'QuarticAction.lean', 'Obviation.lean',
                     'SharedRanking.lean', 'RunCertificates.lean', 'ErrorBudgets.lean',
                     'ChangedSpecifications.lean', 'CosetPrimes.lean', 'AbelianGalois.lean',
                     'QuarticFields.lean', 'Nagata.lean', 'F4Tiling.lean', 'AperiodicModels.lean',
                     'FiniteContacts.lean', 'CompactStacks.lean', 'FourChildren.lean'}
    for name in article_files:
        source = (ROOT / name).read_text(encoding='utf-8')
        if re.search(r'\b(sorry|admit|native_decide|axiom)\b', source):
            raise ValueError(f'Check for unproved steps in {name}')
    files = sorted({name for name, _ in proofs.values()} | article_files)
    print(f'{len(proofs)} PDFs, {len(files)} companions. Index and trial inputs agree.')
    if args.lean:
        try:
            subprocess.run(['lean','--version'], check=True)
        except FileNotFoundError:
            parser.error('Lean 4 is required for --lean. No proofs were compiled.')
        library = [name for name in files
                   if (ROOT/name).read_text(encoding='utf-8').startswith('import Mathlib')]
        failed = [name for name in files if name not in library and subprocess.run(
            ['lean','-DwarningAsError=true',name], cwd=ROOT).returncode]
        if args.mathlib:
            failed += [name for name in library if subprocess.run(
                ['lake','env','lean','-DwarningAsError=true',str(ROOT/name)], cwd=args.mathlib).returncode]
        else:
            print('Not compiled, because they need --mathlib: ' + ', '.join(library))
        if failed:
            raise SystemExit('Lean failed for ' + ', '.join(failed))
    else:
        print('No Lean compiler run. Use --lean to type-check the proofs.')
