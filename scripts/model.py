"""Loads data/*.yaml. Shared by the validator and the builders."""
from pathlib import Path
import yaml

ROOT = Path(__file__).resolve().parent.parent

def load():
    return {n: yaml.safe_load((ROOT / "data" / f"{n}.yaml").read_text(encoding="utf-8"))
            for n in ("controls", "evidence", "frameworks", "tools", "about", "requirements", "assessment", "keywords")}

def coverage(d):
    """For each required reference, the controls that answer it."""
    refs = lambda c, k: c[k]["refs"] if isinstance(c[k], dict) else c[k]
    return {k: {r: [c["id"] for c in d["controls"] if r in refs(c, k)] for r in req}
            for k, req in d["requirements"].items()}

FRAMEWORKS = {"eu_ai_act": "EU AI Act", "nist_ai_rmf": "NIST AI RMF 1.0", "iso_42001": "ISO/IEC 42001:2023"}
