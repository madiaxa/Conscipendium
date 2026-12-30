"""Check the quality bar without building the site: python3 -B src/test_quality.py"""
import unittest

import quality

BAR = {name: numbers['case'] for name, numbers in quality.limits().items()}
PARTS = quality.required_parts()


def case(sections):
    """A small case study in memory. Each section is a name and a number of words."""
    page = quality.Page.__new__(quality.Page)
    page.id, page.kind, page.article, page.questions = 'example', 'case', '<img><img>', 15
    page.sections = {key: '<p>' + 'word ' * size + '</p>' for key, size in sections.items()}
    page.sizes = {key: quality.words(body) for key, body in page.sections.items()}
    page.words = sum(page.sizes.values())
    page.sources = {key: '' for key in 'abcde'}
    return page


def faults(page, record):
    return {rule for rule, _ in quality.scope_faults(page, BAR, record, PARTS)}


class QualityBar(unittest.TestCase):
    def setUp(self):
        self.parts = PARTS['natural-event']
        self.record = {
            'subject': 'An invented storm with its weather, its course, its damage and its study.',
            'kind': 'natural-event', 'primary': 'a, b, c, d, e', 'compared': 'One; Two; Three',
            'reviewed': '2026-12-31 | A reader | Ten claims opened',
            **{part: part for part in self.parts},
        }

    def test_complete_page_passes(self):
        self.assertEqual(faults(case({part: 400 for part in self.parts}), self.record), set())

    def test_page_about_warnings_fails(self):
        """The first tornado case study: long, sourced and about the wrong thing."""
        page = case({'forecast': 3000, 'chronology': 300, 'harm': 300})
        self.assertLessEqual({'missing-part', 'one-sided'}, faults(page, self.record))

    def test_mention_is_not_coverage(self):
        page = case({part: 60 if part == 'mechanism' else 400 for part in self.parts})
        self.assertEqual(faults(page, self.record), {'thin-part'})

    def test_words_outside_the_subject(self):
        page = case({**{part: 300 for part in self.parts}, 'angle': 3000})
        self.assertEqual(faults(page, self.record), {'off-subject'})

    def test_one_section_cannot_stand_for_everything(self):
        page = case({part: 400 for part in self.parts})
        self.assertIn('stretched', faults(page, {**self.record, 'setting': 'harm', 'places': 'harm'}))

    def test_missing_scope_and_reviewer(self):
        page = case({part: 400 for part in self.parts})
        self.assertEqual(faults(page, None), {'scope'})
        del self.record['reviewed']
        self.assertEqual(faults(page, self.record), {'reviewed'})

    def test_words_leave_out_code_and_citations(self):
        text = '<p>Two words<sup class="cited" id="cited-a-1"><a>[1]</a></sup></p><pre>not these</pre>'
        self.assertEqual(quality.words(text), 2)

    def test_publishers_behind_a_doi(self):
        self.assertEqual(quality.publisher('https://doi.org/10.1175/abc'), '10.1175')
        self.assertEqual(quality.publisher('https://www.weather.gov/pah'), 'weather.gov')


if __name__ == '__main__':
    unittest.main()
