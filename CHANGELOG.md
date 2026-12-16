# Changelog

## 0.4.1 (2026-12-16)

Why: so that directories reading the MCP Registry show the Azoth icon, and so that an AI assistant can see what every tool argument means.

- Registry entry (`server.json`): icon added
- MCP server: every tool argument now has a description
- New agent skill `skills/azoth-ai-compliance-mapping/SKILL.md`: how an AI assistant should use the Azoth tools to go from a requirement to evidence. No changes to controls, evidence, mappings or the server.

## 0.4.0 (2026-12-13)

Why: so that an AI assistant using the server finds the right control from plain words, and can discover what the server covers without guessing.

- MCP server: new `list_frameworks` tool, giving each framework's version, type, how references are written and which references have mapped controls
- MCP server: `list_controls` search now matches common terms as well as control wording, and every word of the query must match. For example "bias" now finds Fairness testing and correction, and "human in the loop" finds Human oversight design
- MCP server: `get_evidence` can now be searched by keyword
- MCP server: clearer tool descriptions. `get_control` now says its evidence and tools are a summary and points to `get_evidence` and `find_verification_tools`
- New data file `data/keywords.yaml` holding the search terms for each control
- No changes to controls, evidence or mappings

## 0.3.2 (2026-12-12)

Why: so that anyone opening the download knows where to start and what has changed between releases.

- New Overview tab at the front of the workbook: what Azoth is, where to start, a tab guide and how to cite it
- New Changelog tab, built from this file
- MCP server: server card and AI catalog added, browser access (CORS) enabled, and clearer tool descriptions
- No changes to controls, evidence or mappings

## 0.3.1 (2026-12-11)

Why: to give the release a citable, permanent record.

- Added CITATION.cff with author ORCID and abstract, and archived the release on Zenodo with a DOI
- No changes to controls, evidence or mappings

## 0.3.0 (2026-12-11)

Why: a reverse coverage check, so that every requirement listed in `data/requirements.yaml` has at least one control.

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

Why: first public draft, for comment.

- 35 controls in six MASTER-AI domains, with how to verify each one
- 30 evidence artefacts and a test report format
- 30 verification tools
- Mapped to the EU AI Act, NIST AI RMF, ISO/IEC 42001, Singapore frameworks and the EU Product Liability Directive
- Data in YAML, with scripts that validate it and build the workbook, CSVs and JSON
- Read-only MCP server, hosted at https://mcp.alchemy.consulting/mcp
