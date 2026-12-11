"""Builds the workbook, CSVs and JSON from data/. Output goes to dist/ and is never edited by hand."""
import csv, json
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter
from model import load, ROOT, FRAMEWORKS, coverage

REPO = "https://github.com/PsiDai/ai-compliance-mapping"
HOME = "https://alchemy.consulting/ai-compliance-mapping"
LICENCE = "CC BY 4.0 https://creativecommons.org/licenses/by/4.0/"

def sheet(ws, head, data, widths, freeze="D2"):
    ws.append(head)
    for r in data:
        ws.append(r)
    thin = Side(style="thin", color="D0D0D0")
    for i, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(i)].width = w
    for row in ws.iter_rows():
        for c in row:
            c.font = Font(name="Arial", size=10)
            c.alignment = Alignment(wrap_text=True, vertical="top")
            c.border = Border(bottom=thin)
    for c in ws[1]:
        c.font = Font(name="Arial", size=10, bold=True, color="FFFFFF")
        c.fill = PatternFill("solid", fgColor="120D1E")
    ws.freeze_panes = freeze
    ws.auto_filter.ref = ws.dimensions

def main():
    d = load()
    fw, about = d["frameworks"], d["about"]
    ctr, maps, links = [], [], []
    for c in d["controls"]:
        i = c["id"]
        eu, nist, iso = c["eu_ai_act"], c["nist_ai_rmf"], c["iso_42001"]
        sg = [fw["singapore"][s] for s in c["singapore"]]
        ctr.append([fw["domains"][i[4]], i, c["name"], c["statement"], c["how_to_verify"], ", ".join(c["evidence"]),
                    "; ".join(fw["mit_risk_domains"][m] for m in c["mit_domains"]), c["applies_to"],
                    ", ".join("Art. " + a for a in eu["refs"]) or "No direct article", eu["fit"],
                    ", ".join(nist["refs"]) or "No equivalent", nist["fit"],
                    ", ".join(iso["refs"]) or "No equivalent", iso["fit"],
                    "; ".join(f"{s['framework']}: {s['area']}" for s in sg) or "No equivalent",
                    ", ".join("Art. " + a for a in c["eu_pld"]) or "-"])
        for a in eu["refs"]:
            status = "Article number and title from OJ text"
            if a in fw["eu_ai_act_amended"]:
                status += "; amended by Reg. 2026/1744, checked against the amending text"
            maps.append([i, "EU AI Act", "Article " + a, fw["eu_ai_act_titles"][a], eu["fit"], status])
        maps += [[i, FRAMEWORKS["nist_ai_rmf"], r, "", nist["fit"], "ID and subject checked against NIST AIRC core"] for r in nist["refs"]]
        maps += [[i, FRAMEWORKS["iso_42001"], r, "", iso["fit"], "ID from secondary sources; check against a licensed copy"] for r in iso["refs"]]
        maps += [[i, "Singapore " + s["framework"], code, s["area"], "Partial", "Area or dimension level, from secondary sources"]
                 for code, s in zip(c["singapore"], sg)]
        maps += [[i, "EU Product Liability Directive 2024/2853", "Article " + a, fw["eu_pld_titles"][a], "Relevant evidence",
                  "Checked against the Official Journal text"] for a in c["eu_pld"]]
        links += [[i, e] for e in c["evidence"]]
    n, nl = len(ctr) + 1, len(links) + 1
    evr = [[e["id"], e["artefact"], e["auditor_looks_for"], f"=COUNTIF(Links!$B$2:$B${nl},A{k})"]
           for k, e in enumerate(d["evidence"], 2)]
    tools = [[", ".join(v) if isinstance(v, list) else v for v in t.values()] for t in d["tools"]]
    heads = ["MASTER-AI domain", "Control ID", "Control", "Control statement", "How to verify", "Evidence",
             "MIT AI risk domain(s)", "Applies to", "EU AI Act", "EU fit", "NIST AI RMF", "NIST fit",
             "ISO/IEC 42001", "ISO fit", "Singapore", "EU Product Liability"]
    wb = Workbook()
    ws = wb.active
    ws.title = "Controls"
    sheet(ws, heads, ctr, [18, 11, 28, 55, 52, 22, 28, 11, 20, 9, 26, 9, 24, 9, 40, 18])
    sheet(wb.create_sheet("Evidence"), ["Evidence ID", "Artefact", "What an auditor would look for", "Controls served"], evr, [13, 42, 75, 15])
    sheet(wb.create_sheet("Test report format"), ["Field", "What goes in it"],
          [[r["field"], r["content"]] for r in about["report_format"]], [28, 110], "B2")
    sheet(wb.create_sheet("Verification tools"), ["Tool", "Maker", "What it helps verify", "Type and licence", "What it does",
          "Controls served", "When used", "Check status", "Link", "Azoth listing"], tools, [34, 26, 26, 28, 55, 24, 15, 34, 50, 13], "B2")
    sheet(wb.create_sheet("Mappings"), ["Control ID", "Framework", "Reference", "Title or area", "Fit of control to framework", "Check status"],
          maps, [11, 38, 14, 52, 18, 62], "B2")
    sheet(wb.create_sheet("Links"), ["Control ID", "Evidence ID"], links, [11, 13], "B2")
    names = {**FRAMEWORKS, "eu_pld": "EU Product Liability Directive", "singapore": "Singapore frameworks"}
    def rating(k, r):
        if k == "singapore":
            return ["Not rated", "Mapped at area level from secondary sources."]
        note = d["assessment"].get(k, {}).get(r)
        met = "Part" if note else "Met"
        return [met + (" (provisional)" if k == "iso_42001" else ""), note or ""]
    cov = [[names[k], r, ", ".join(v), *rating(k, r)] for k, req in coverage(d).items() for r, v in req.items()]
    sheet(wb.create_sheet("Coverage"), ["Framework", "Requirement", "Controls that answer it", "Rating", "What is missing"], cov, [24, 16, 36, 18, 90], "C2")
    summ = [["Controls", f"=COUNTA(Controls!B2:B{n})"], ["Evidence artefacts", f"=COUNTA(Evidence!A2:A{len(evr)+1})"],
            ["Verification tools", f"=COUNTA('Verification tools'!A2:A{len(tools)+1})"]]
    for col, label in (("J", "EU AI Act"), ("L", "NIST AI RMF"), ("N", "ISO/IEC 42001")):
        summ += [[f"{label} fit: {v}", f'=COUNTIF(Controls!{col}2:{col}{n},"{v}")'] for v in ("Full", "Partial", "None")]
    sheet(wb.create_sheet("Summary", 0), ["Measure", "Count"], summ, [34, 10], "B2")
    src = [["Version", f"Azoth {about['version']}, {about['date']}. {about['status']}. Not legal advice."],
           ["Licence", f"{LICENCE}"],
           ["How to cite", f"Azoth: AI Compliance Mapping, version {about['version']}, Alchemy Consulting. {HOME}"]]
    src += [[r["item"], r["detail"]] for r in about["sources_and_checks"]]
    sheet(wb.create_sheet("Sources and checks"), ["Item", "Detail"], src, [28, 125], "B2")
    for s in wb:
        s.page_setup.orientation = "landscape"
        s.sheet_properties.pageSetUpPr.fitToPage = True
        s.page_setup.fitToHeight = 0
    dist = ROOT / "dist"
    dist.mkdir(exist_ok=True)
    wb.save(dist / "Azoth-ACM.xlsx")
    for name, head, data in (("controls", heads, ctr), ("mappings", ["Control ID", "Framework", "Reference", "Title or area", "Fit", "Check status"], maps)):
        with open(dist / f"Azoth-ACM-{name}.csv", "w", newline="", encoding="utf-8-sig") as f:
            csv.writer(f).writerows([head] + data)
    (dist / "azoth.json").write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Built {len(ctr)} controls, {len(maps)} mappings, {len(evr)} evidence, {len(links)} links, {len(tools)} tools")

if __name__ == "__main__":
    main()
