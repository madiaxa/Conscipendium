"""Check the lesson's complete examples. With pdfLaTeX installed, run two passes per file."""
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
import unittest

SOURCE = (Path(__file__).resolve().parent.parent / 'src/content/lessons/latex/latex.txt').read_text(encoding='utf8')
FILES = re.findall(r'^```file\|Complete file: (\w+\.tex)\n(.*?)\n```$', SOURCE, re.M | re.S)


class LatexExamples(unittest.TestCase):
    def test_documents(self):
        names = ['first', 'derivation', 'structures', 'proof', 'references', 'table', 'notation']
        self.assertEqual([name for name, _ in FILES], [name + '.tex' for name in names])
        for name, code in FILES:
            with self.subTest(name=name):
                self.assertTrue(code.startswith(r'\documentclass'))
                self.assertEqual(code.count(r'\begin{document}'), 1)
                self.assertTrue(code.endswith(r'\end{document}'))
                stack = []
                for event, env in re.findall(r'\\(begin|end)\{([^}]+)\}', code):
                    if event == 'begin':
                        stack.append(env)
                    else:
                        self.assertEqual(stack.pop(), env)
                self.assertFalse(stack)
                depth = 0
                for brace in re.findall(r'(?<!\\)[{}]', code):
                    depth += 1 if brace == '{' else -1
                    self.assertGreaterEqual(depth, 0)
                self.assertEqual(depth, 0)
                labels = re.findall(r'\\label\{([^}]+)\}', code)
                self.assertEqual(len(labels), len(set(labels)))
                for ref in re.findall(r'\\(?:eq)?ref\{([^}]+)\}', code):
                    self.assertIn(ref, labels)

    @unittest.skipUnless(shutil.which('pdflatex'), 'pdfLaTeX unavailable')
    def test_typeset(self):
        for name, code in FILES:
            with self.subTest(name=name), tempfile.TemporaryDirectory() as folder:
                source = Path(folder) / name
                source.write_text(code + '\n', encoding='utf8')
                for _ in range(2):
                    run = subprocess.run(
                        ['pdflatex', '-no-shell-escape', '-halt-on-error',
                         '-interaction=nonstopmode', name],
                        cwd=folder, timeout=60, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                        text=True, errors='replace')
                    self.assertEqual(run.returncode, 0, run.stdout[-1500:])
                self.assertNotIn('undefined references', run.stdout)
                self.assertNotIn('multiply defined', run.stdout)
                self.assertGreater(source.with_suffix('.pdf').stat().st_size, 0)


if __name__ == '__main__':
    unittest.main()
