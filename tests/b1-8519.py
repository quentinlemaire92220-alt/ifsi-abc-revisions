"""Contrôler les PDF B1, les sommaires et les 70 questions dans le lot prioritaire."""
from pathlib import Path
import json, re, runpy
import fitz

gate = runpy.run_path('tools/pdf-template-v3.py')
assert not gate['reference_errors'](gate['policy']())
bank = json.loads(Path('qextra-62.txt').read_text())
assert len(bank) == len({row['id'] for row in bank}) == 70
assert "'./qextra-62.txt'" in Path('sw.js').read_text().split('const OVERRIDE_EXTRA_NAMES=')[1].split(']')[0]
def compact(s):
    return ''.join(s.split())

for cid, count in [('arthrose', 40), ('chirurgie_orthopedique', 30)]:
    receipt = json.loads(Path(f'docs/{cid}-8519-conformance.json').read_text())
    rows = [q for q in bank if q['courseId'] == cid]
    assert len(rows) == count
    for role, review in receipt['artifacts'].items():
        result = gate['validate'](Path(review['path']), role, review=review)
        assert result['status'] == 'PASS', result['errors']
        print(cid, role, result['pageCount'], result['status'])
    with fitz.open(receipt['artifacts']['sheet']['path']) as doc:
        assert len(doc) == 15
        assert [x['page'] for x in doc[0].get_links()] == list(range(1,15))
        assert all(p.get_links()[0]['page']==0 for p in list(doc)[1:])
        body = compact(''.join(p.get_text() for p in doc))
        for term in (['Lequesne','Zohlen','POGO','21 G','Heberden'] if cid=='arthrose' else ['C5','C6','J0','laminectomie','Redon']):
            assert compact(term) in body
    with fitz.open(receipt['artifacts']['qcm']['path']) as doc:
        start = next(p.number for p in doc if 'Corrigés argumentés' in p.get_text())
        for correction in (False, True):
            text = '\n'.join(p.get_text() for p in doc if (p.number >= start) == correction)
            parts = re.split(r'(?m)^Q(\d\d)\n', text)
            assert len(parts) == count*2 + 1
            for i, q in enumerate(rows,1):
                assert int(parts[2*i-1]) == q['number'] == i
                level = {'easy': 'Facile', 'medium': 'Moyen', 'hard': 'Difficile'}[q['difficulty']]
                assert level in parts[2*i].splitlines(), (cid, i, level)
                raw = compact(parts[2*i])
                # Q40 circule aussi hors du cours. Les deux intitulés restent contrôlés.
                if q['id'] == 'v820_arthrose_040':
                    assert q['question'] == 'Quels principes guident le diagnostic et la prise en charge médicale de l’arthrose ?'
                    assert compact('Quelles propositions résument la démarche du cours médical sur l’arthrose ?') in raw
                else:
                    assert compact(q['question']) in raw
                if correction:
                    key = '·'.join('ABCDE'[j] for j in q['answers'])
                    assert key+'Àécarter' in raw and compact(q['explanation']) in raw
                else:
                    assert len(set(q['choices'])) == 5
                    for j, choice in enumerate(q['choices']):
                        assert compact('ABCDE'[j]+'.'+choice) in raw
