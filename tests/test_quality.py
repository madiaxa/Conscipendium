"""Check the quality bar without building the site: python3 -B tests/test_quality.py"""
import sys
from pathlib import Path
import unittest
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'src/content/pages'))
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'src/build'))
from unittest.mock import patch
from contextlib import redirect_stdout
from io import StringIO

import edition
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

    def test_missing_scope_and_duplicate_comparisons(self):
        page = case({part: 400 for part in self.parts})
        self.assertEqual(faults(page, None), {'scope'})
        self.record['compared'] = 'One; TWO; two'
        self.assertEqual(faults(page, self.record), {'compared'})

    def test_manual_selection_only(self):
        for kind in edition.REVIEW_KINDS:
            entry = {'kind': kind, 'id': 'example', 'words': 90000}
            with self.assertRaises(ValueError):
                edition.validate_status(entry)
            for status in ('preprint', 'attested', 'verified'):
                entry['reviewStatus'] = status
                edition.validate_status(entry)
                self.assertEqual(entry['reviewStatus'], status)
                self.assertIn('>' + status.title() + '<', edition.review_badge(status))
            for invalid in ('published', None, ['preprint']):
                with self.assertRaises(ValueError):
                    edition.validate_status({**entry, 'reviewStatus': invalid})
        with self.assertRaises(ValueError):
            edition.validate_status({'kind': 'term', 'id': 'example', 'reviewStatus': 'preprint'})

    def test_repairs_do_not_excuse_promotions(self):
        selected = {'one': 'preprint', 'two': 'attested', 'three': 'verified'}
        faults = {key: [('words', 'too short')] for key in selected}
        with patch.object(quality, 'selected_statuses', return_value=selected), \
             patch.object(quality, 'repair_list', return_value=list(selected)), \
             redirect_stdout(StringIO()):
            self.assertEqual(set(quality.summarize(faults)), {'two', 'three'})

    def test_publication_minimums(self):
        page = case({'example': 100})
        page.titles = {}
        for kind in edition.REVIEW_KINDS:
            bar = {name: row[kind] for name, row in quality.limits().items()}
            for status, minimum in [('preprint', 3000), ('attested', 5000), ('verified', 7200)]:
                page.kind, page.status = kind, status
                page.words = minimum - 1
                self.assertIn('words', dict(quality.text_faults(page, bar, 0)))
                page.words = minimum
                self.assertNotIn('words', dict(quality.text_faults(page, bar, 0)))
                self.assertIn('words', dict(quality.text_faults(page, bar, 10000)))

    def test_no_credit_for_a_menu_disguised_as_a_question(self):
        page = case({'one': 10})
        page.sections['one'] = '<details><summary>Choices</summary>Other links</details>' * 10
        self.assertIn('checkpoints', dict(quality.activity_faults(page, BAR)))
        page.sections['one'] = '<details><summary><span>Why?</span></summary><p>Because.</p></details>' * 5
        self.assertNotIn('checkpoints', dict(quality.activity_faults(page, BAR)))

    def test_every_skill_needs_reasoning_and_full_coverage(self):
        page = case({'one': 10})
        skills = {'skills': [['a'], ['b'], ['c']],
                  'questions': {i: [i % 3, 1, 'recall'] for i in range(15)}}
        self.assertEqual(set(dict(quality.assessment_faults(page, skills, BAR))), {'beyond-recall'})
        for i in range(6):
            skills['questions'][i][2] = 'apply'
        self.assertEqual(list(quality.assessment_faults(page, skills, BAR)), [])
        del skills['questions'][0], skills['questions'][3]
        self.assertEqual(set(dict(quality.assessment_faults(page, skills, BAR))),
                         {'skill-coverage', 'per-skill', 'beyond-recall'})

    def test_words_leave_out_code_and_citations(self):
        text = '<p>Two words<sup class="cited" id="cited-a-1"><a>[1]</a></sup></p><pre>not these</pre>'
        self.assertEqual(quality.words(text), 2)

    def test_publishers_behind_a_doi(self):
        self.assertEqual(quality.publisher('https://doi.org/10.1175/abc'), '10.1175')
        self.assertEqual(quality.publisher('https://www.weather.gov/pah'), 'weather.gov')


if __name__ == '__main__':
    unittest.main()
