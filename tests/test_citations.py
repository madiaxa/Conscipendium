"""Check the numbered citations without building the site: python3 -B tests/test_citations.py"""
import sys
from pathlib import Path
import unittest
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'src/content/pages'))
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'src/build'))
import edition

def page(text,name='page'):
    p={'id':name,'kind':'lesson'}
    return edition.cite('\n'.join('<p>'+t+'</p>' if not t.startswith('<') else t for t in edition.references(text.splitlines()) if t),p)

SOURCES='\n~ first|First work\n~ second|Second <a href="https://example.org">work</a>, "2"'

class Citations(unittest.TestCase):
    def test_numbers_follow_the_text(self):
        s=page('A.[^second] B.[^first, p. 3] C.[^second]'+SOURCES)
        self.assertIn('href="#source-second" title="Second work, &quot;2&quot;" aria-label="Source 1">[1]</a>',s)
        self.assertIn('[2, p. 3]</a>',s)
        self.assertLess(s.index('id="source-second"'),s.index('id="source-first"'))
        for target in ('cited-second-1','cited-second-2','cited-first-1'):
            self.assertEqual(s.count('id="'+target+'"'),1)
            self.assertEqual(s.count('href="#'+target+'"'),1)

    def test_numbers_are_not_words(self):
        s=edition.uncited(page('A.[^second] B.[^first]'+SOURCES))
        self.assertIn('<p>A. B.</p>',s)
        self.assertNotIn('↑',s)

    def test_code_stays_as_typed(self):
        self.assertIn('<code>[^a-z]</code>',page('<p><code>[^a-z]</code></p>'))

    def test_mistakes_stop_the_build(self):
        for text in ('A.[^third]','A.[^first]'+SOURCES,'<h2>A[^first]</h2>\nB.[^second]'+SOURCES,'A.[^first][^second]'+SOURCES+'\n~ first|Again','A.[^first][^second]'+SOURCES+'\nText\n~ third|Third'):
            with self.assertRaises(AssertionError):page(text)

if __name__=='__main__':unittest.main()
