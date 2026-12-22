"""Contrôle des deux éditions locales du cours cardiovasculaire existant."""
from pathlib import Path
import json
import runpy

gate = runpy.run_path("tools/pdf-template-v3.py")
receipt = json.loads(Path("docs/cardio-8516-conformance.json").read_text())
assert receipt["contract"] == gate["policy"]()["contract"]
assert not gate["reference_errors"](gate["policy"]())
for role in ("sheet", "qcm"):
    review = receipt["artifacts"][role]
    result = gate["validate"](Path(review["path"]), role, review=review)
    assert result["status"] == "PASS", result["errors"]
    print(role, result["pageCount"], result["status"])
