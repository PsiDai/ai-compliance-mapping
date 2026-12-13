"""Fails if the data is inconsistent. Run before every build."""
import re, sys
from model import load, ROOT, FRAMEWORKS, coverage

def main():
    d, errors = load(), []
    fw = d["frameworks"]
    ids = [c["id"] for c in d["controls"]]
    ev = [e["id"] for e in d["evidence"]]
    for label, seq in (("control", ids), ("evidence", ev)):
        errors += [f"duplicate {label} ID {x}" for x in sorted({x for x in seq if seq.count(x) > 1})]
    used = set()
    for c in d["controls"]:
        i = c["id"]
        if not re.fullmatch(r"ACM-[MASTER]\d+", i):
            errors.append(f"bad control ID {i}")
        for f in ("name", "statement", "how_to_verify", "evidence", "applies_to"):
            if not c.get(f):
                errors.append(f"{i}: missing {f}")
        for e in c["evidence"]:
            used.add(e)
            if e not in ev:
                errors.append(f"{i}: unknown evidence {e}")
        for k in FRAMEWORKS:
            fit, refs = c[k]["fit"], c[k]["refs"]
            if fit not in ("Full", "Partial", "None"):
                errors.append(f"{i}: bad fit {fit} for {k}")
            if (fit == "None") != (not refs):
                errors.append(f"{i}: {k} fit '{fit}' does not match its references")
        errors += [f"{i}: no title for EU AI Act Article {a}" for a in c["eu_ai_act"]["refs"] if a not in fw["eu_ai_act_titles"]]
        errors += [f"{i}: unknown Singapore code {s}" for s in c["singapore"] if s not in fw["singapore"]]
        errors += [f"{i}: unknown PLD article {a}" for a in c["eu_pld"] if a not in fw["eu_pld_titles"]]
    kw = d["keywords"]
    errors += [f"keywords: unknown control {x}" for x in kw if x not in ids]
    errors += [f"keywords: no search terms for {x}" for x in ids if not kw.get(x)]
    errors += [f"frameworks: catalogue missing {k}" for k in ("eu_ai_act", "nist_ai_rmf", "iso_42001", "singapore", "eu_pld") if k not in fw["catalogue"]]
    errors += [f"{k}: no control for {r}" for k, req in coverage(d).items() for r, ids_ in req.items() if not ids_]
    errors += [f"assessment: {r} is not a listed requirement" for k, notes in d["assessment"].items() for r in notes if r not in d["requirements"][k]]
    errors += [f"evidence not used by any control: {e}" for e in ev if e not in used]
    for t in d["tools"]:
        errors += [f"tool {t['tool']}: unknown control {x}" for x in t["controls"] if x not in ids]
    for p in (ROOT / "data").glob("*.yaml"):
        if "—" in p.read_text(encoding="utf-8"):
            errors.append(f"{p.name}: contains an em-dash")
    if errors:
        sys.exit("\n".join(errors))
    print(f"OK: {len(ids)} controls, {len(ev)} evidence artefacts, {len(d['tools'])} tools")

if __name__ == "__main__":
    main()
