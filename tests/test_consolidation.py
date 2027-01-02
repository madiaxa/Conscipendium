"""Check the source invariants of removed lessons and their chapter redirects."""
import json
import re
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'src'
sys.path[:0] = [str(SRC / 'content/pages'), str(SRC / 'build')]
import paths


class ConsolidatedLessons(unittest.TestCase):
    def setUp(self):
        self.catalog = json.loads((SRC / 'meta/catalog.json').read_text())
        self.merged = self.catalog['mergedLessons']
        self.pages = paths.stops(self.catalog)

    def test_retired_ids_and_section_destinations(self):
        self.assertEqual(len(self.merged), 13)
        for old, row in self.merged.items():
            with self.subTest(old=old):
                self.assertNotIn(old, self.pages)
                self.assertFalse((SRC / 'content/lessons' / old).exists())
                target = self.pages[row['target']]
                article = (SRC / 'content/lessons' / target['id'] / (target['id'] + '.txt')).read_text()
                anchors = set(re.findall(r'^# ([^|]+)\|', article, re.M))
                self.assertEqual(self.catalog['movedPages'][row['url']], target['url'])
                self.assertIn(row['entry'], anchors)
                self.assertLessEqual(set(row['anchors'].values()), anchors)
                self.assertIn('// Merged chapter: ' + old,
                              (SRC / 'content/lessons' / target['id'] / (target['id'] + '.js')).read_text())

    def test_paths_and_assessments(self):
        where = paths.index(self.catalog)
        paths.trails(self.catalog, where)
        self.assertFalse(set(self.merged) & set(where))
        tested = {p for test in self.catalog['tests'] for p in test['parts']}
        self.assertFalse(set(self.merged) & tested)
        self.assertIn('structures', tested)
        for name in ('questions.txt', 'exercises.txt'):
            text = (SRC / 'content/tests' / name).read_text()
            for old in self.merged:
                self.assertNotRegex(text, r'(?m)^' + re.escape(old) + '#')


if __name__ == '__main__':
    unittest.main()
