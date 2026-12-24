"""Private hybrid profile. Synthetic figures only, no approval receipts."""
from pathlib import Path
from importlib.machinery import SourceFileLoader
from tempfile import TemporaryDirectory
import hashlib
import fitz

root = Path(__file__).resolve().parents[1]
gate = SourceFileLoader('template_v3', str(root / 'tools/pdf-template-v3.py')).load_module()
image = fitz.Pixmap(fitz.csRGB, fitz.IRect(0, 0, 80, 80), False)
image.clear_with(120)
with TemporaryDirectory() as tmp:
    pdf = Path(tmp) / 'test.pdf'
    with fitz.open() as doc:
        page = doc.new_page()
        page.insert_text((60, 260), 'Figure A')
        page.insert_text((60, 310), 'Information accessible en dehors du dessin.')
        ref = page.insert_image(fitz.Rect(60, 90, 200, 230), stream=image.tobytes())
        doc.save(pdf)
    with fitz.open(pdf) as doc:
        digest = hashlib.sha256(doc.extract_image(ref)['image']).hexdigest()
    fig = dict(page=1, caption='Figure A', sha256=digest)
    inventory = dict(profile='hybrid_v1', figures=[fig])
    assert gate.V2.hybrid_errors(fitz.open(pdf), 'revision', inventory) == []
    def errors(role='sheet', manifest=inventory, technical=True):
        return gate.validate(pdf, role, review={'illustrations':manifest}, require_review=not technical)['errors']
    assert 'p1:RASTER_IMAGE_PRESENT' in errors(manifest=None)
    assert 'HYBRID_SHEET_ONLY' in errors('qcm')
    assert 'HYBRID_PROFILE' in errors(manifest={})
    assert 'HYBRID_INVENTORY' in errors(manifest=dict(inventory, figures=[fig,fig]))
    for changes, code in [({'caption':'absent'},'CAPTION'),({'page':True},'INVENTORY'),
                          ({'sha256':'0'*64},'IMAGE_SHA'),({'page':2},'INVENTORY')]:
        assert 'p1:HYBRID_'+code in errors(manifest=dict(inventory, figures=[dict(fig,**changes)]))
    assert 'p1:MODEL_FONT' in errors() and 'p1:RASTER_IMAGE_PRESENT' not in errors()
    assert 'REVIEW_CHECK:FIGURE_SOURCE_AND_RIGHTS' in errors(technical=False)
    assert 'REVIEW_STATUS' in errors(technical=False)
    for coords, code in [((0,0,180,180),'BOUNDS'),((50,180,200,330),'OVERLAP')]:
        with fitz.open(pdf) as doc:
            doc[0].insert_image(fitz.Rect(*coords), xref=ref)
            assert 'p1:HYBRID_'+code in gate.V2.hybrid_errors(doc,'revision',dict(inventory, figures=[fig,fig]))
print('OK hybrid_v1 — images, position, caption, role, metadata and human review')
