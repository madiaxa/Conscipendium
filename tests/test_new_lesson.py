"""Exercise the real source generator without modifying the project or rendering any pages."""
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'src/content/pages'))
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'src/build'))

import edition
import paths


class Starter(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.src = Path(temp.name) / 'src'
        self.src.mkdir()
        self.build = self.src / 'build'
        self.build.mkdir()
        (self.src / 'content/lessons').mkdir(parents=True)
        source = Path(__file__).resolve().parent.parent / 'src/build'
        root = source.parent
        for name in ('catalog.json',):
            (self.src / 'meta').mkdir(exist_ok=True)
            shutil.copyfile(root / 'meta' / name, self.src / 'meta' / name)
        for name in ('new_lesson.py', 'edition.py', 'stamp.py'):
            shutil.copyfile(source / name, self.build / name)
        (self.src / 'content/pages').mkdir()
        shutil.copyfile(root / 'content/pages/paths.py', self.src / 'content/pages/paths.py')
        self.example = ['shadow-length', 'How Shadows Change', 'atmosphere', '--after', 'optics']

    def generate(self, args, valid=True):
        result = subprocess.run([sys.executable, '-B', 'src/build/new_lesson.py', *args],
                                cwd=self.src.parent, capture_output=True, text=True)
        self.assertEqual(result.returncode, 0 if valid else 2, result.stderr)
        return result.stdout

    def catalog(self):
        return json.loads((self.src / 'meta/catalog.json').read_text(encoding='utf8'))

    def test_shadow(self):
        original = self.catalog()
        self.assertIn('Preview only', self.generate(self.example + ['--dry-run']))
        self.assertEqual(original, self.catalog())
        self.assertFalse(list(self.src.glob('shadow-length.*')))
        self.generate(self.example)
        catalog = self.catalog()
        p = catalog['lessons'][-1]
        self.assertEqual(p['id'], 'shadow-length')
        self.assertEqual(p['reviewStatus'], 'preprint')
        edition.validate_update(p)
        before = paths.index(original)['optics'][1]['pages']
        _, branch, i = paths.index(catalog)[p['id']]
        self.assertEqual(branch['pages'][i-1], 'optics')
        self.assertEqual(before, branch['pages'][:i] + branch['pages'][i+1:])
        self.assertTrue((self.src/'content/lessons/shadow-length/shadow-length.svg').stat().st_size)
        article = (self.src/'content/lessons/shadow-length/shadow-length.txt').read_text(encoding='utf8')
        for key in ('geometry', 'transfer', 'references'):
            self.assertIn('# '+key+'|', article)
        for key in ('Angle','Read'):
            self.assertIn('id="shadow-length'+key+'"', article)
        subprocess.run(['node', '-e', """
const assert=require('node:assert/strict')
const result={}
global.$=id=>{assert.equal(id,'#shadow-lengthRead');return result}
global.round=(v,n)=>v.toFixed(n)
global.sliders=(id,rows,draw)=>{
 assert.equal(id,'#shadow-lengthAngle')
 assert.deepEqual(rows[0].slice(1),[5,85,1,30])
 for (const [angle,want] of [[5,'22.86 m'],[30,'3.46 m'],[45,'2.00 m'],[85,'0.17 m']]){
  draw(angle);assert.equal(result.textContent,want)
 }
}
require('./content/lessons/shadow-length/shadow-length.js')
"""], cwd=self.src, check=True)
        self.generate(self.example, False)
        self.assertEqual(catalog, self.catalog())

    def test_all_starters_are_preprints(self):
        (self.src / 'content/lessons/optics').mkdir(parents=True)
        (self.src / 'content/lessons/optics/optics.txt').write_text('# signal|Light as radiation', encoding='utf8')
        for args in (['--tutorial'], ['--case', 'optics#signal']):
            preview = self.generate([*self.example[:3], *args, '--dry-run'])
            self.assertIn('"reviewStatus": "preprint"', preview)

    def test_conflicts(self):
        original = self.catalog()
        for slug in ('paths','life-and-earth','../escape','optics','the-immune-system'):
            self.generate([slug,*self.example[1:]], False)
        self.generate(self.example[:-1]+['no-such-page'], False)
        self.assertEqual(original, self.catalog())

    def test_branch(self):
        self.generate(self.example+['--branch','Shadow measurements'])
        _, branch, i = paths.index(self.catalog())['shadow-length']
        self.assertEqual((branch['after'],i),('optics',0))


if __name__ == '__main__':
    unittest.main()
