# Changelog

## 0.3.0 (2026-12-11)

Reverse coverage check: every requirement listed in `data/requirements.yaml` now has at least one control.

- Controls broadened, including recall practice from automotive: version traceability, an agreed ladder from warning to withdrawal, confirmation that fixes land, and review of affected decisions. No controls added
- The incident register (ACM-EV-24) is now a defect and incident log, used from testing onwards and checked at go-live
- Supplier controls broadened: test reports, certificates, insurance and your own controls per component
- Wording now says build, buy or sell where it helps; ACM-M8 covers the representative who must refuse or withdraw
- Governance: existing forums escalate to AI Governance, decision log, joint AI and cyber reporting, staff use rules in the policy
- Gaps closed in NIST AI RMF, ISO/IEC 42001 clauses 4 to 10 and Annex A, and EU AI Act duty articles
- EU AI Act and Product Liability Directive re-mapped and rated from the Official Journal text, including Reg. 2026/1744. Product liability now covers systems you build for your own use (ACM-R7 applies to both)
- NIST AI RMF ratings checked against the Core wording. The draft SI RMF 2.0 of 9 December 2026 is not yet mapped
- Each requirement is now rated met or part met, with what is missing (`data/assessment.yaml`)
- ISO/IEC 42001 A.6.2.2 moved from ACM-A1 to ACM-M2
- The build now fails if any listed requirement has no control
- New Coverage tab in the workbook

## 0.2.0 (2026-12-10)

First public draft.

- 35 controls in six MASTER-AI domains, with how to verify each one
- 30 evidence artefacts and a test report format
- 30 verification tools
- Mapped to the EU AI Act, NIST AI RMF, ISO/IEC 42001, Singapore frameworks and the EU Product Liability Directive
- Data in YAML, with scripts that validate it and build the workbook, CSVs and JSON
- Read-only MCP server, hosted at https://mcp.alchemy.consulting/mcp
