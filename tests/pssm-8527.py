"""Contrôle du complément au cours audio historique PSSM."""
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path
import fitz

root = Path('assets/b3-8527')
review = Path('docs/pssm-8527.json')
meta = json.loads(review.read_text())
approval = meta['publicationApproval']
assert (approval['status'], approval['authorization'], approval['scope']) == ('approved', 'explicit_go_publication', 'two_td_r2')
assert len(meta['sha256']) == 6
bank = json.loads(Path('questions-4.json').read_text())
terms = json.loads(Path('pssm-vocabulary.js').read_text().split(' = ', 1)[1].strip().removesuffix(';'))
assert len(set(t['id'] for t in terms)) == len(terms) == 40
assert len([q for q in bank if q.get('courseId') == 'pssm']) == 100

def norm(s):
    return ''.join(s.split())

def read(td, role, count):
    path = root / f'B32_TD{td}_{role}.pdf'
    assert hashlib.sha256(path.read_bytes()).hexdigest() == meta['sha256'][path.name]
    if role != 'Flashcards':
        args = ['--review', str(review)] if td == 1 and role == 'Fiche' else []
        check = subprocess.check_output([sys.executable, 'tools/pdf-template-v3.py', str(path),
                                         '--technical-only', '--role', 'sheet' if role == 'Fiche' else 'qcm', *args])
        assert json.loads(check)['status'] == 'PASS'
    with fitz.open(path) as doc:
        assert len(doc) == count
        return '\n'.join(page.get_text() for page in doc)

for td in (1, 2):
    read(td, 'Fiche', 15 if td == 1 else 11)
    text = read(td, 'QCM', 20 + td)
    cards = norm(read(td, 'Flashcards', 10))
    keys = re.findall(r'Bonnes? réponses?\s*:\s*([A-E, ]+)', text)
    assert len(keys) == 50
    for i, key in enumerate(keys, 1):
        qid = f'pssm_p0{td}_q{i:03}'
        q, = [q for q in bank if q['id'] == qid]
        assert q['partId'] == f'p0{td}' and q['subUE'] == 'B3.2'
        assert sorted(ord(c)-65 for c in key if c.isalpha()) == sorted(q['answers'])
        assert all(norm(s) in norm(text) for s in [q['question'], q['explanation'], *q['choices']]), qid
        card, = q['flashcards']
        assert all(norm(s) in cards for s in [card['front'], *card['answers']]), qid
        if i > 30:
            term, = [t for t in terms if t['qcmQuestionId'] == qid]
            assert term['id'] in q['vocabularyTermIds']
print('PASS B3.2 — 6 PDF, 100 QCM et corrigés, 100 cartes, 40 définitions')
