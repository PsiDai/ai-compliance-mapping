# <img src="assets/azoth-mark.svg" width="28" height="28" alt=""> Azoth: AI Compliance Mapping

[![Azoth AI compliance mapping](https://img.shields.io/badge/Azoth-AI_compliance-c8a84b?labelColor=1a1030&logo=data:image/svg%2Bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIiB3aWR0aD0iMTQiIGhlaWdodD0iMTQiPjxnIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2M4YTg0YiI%2BPGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDQiIHN0cm9rZS13aWR0aD0iMTAiLz48cGF0aCBzdHJva2Utd2lkdGg9IjgiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIGQ9Ik0xNSAzMEg4NUw1MCA5MFoiLz48L2c%2BPGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iOSIgZmlsbD0iI2M4YTg0YiIvPjwvc3ZnPgo%3D)](https://alchemy.consulting/ai-compliance-mapping)

[![Code: Apache 2.0](https://img.shields.io/badge/Code-Apache_2.0-yellowgreen.svg)](LICENSE) [![Data: CC BY 4.0](https://img.shields.io/badge/Data-CC_BY_4.0-lightgrey.svg)](LICENSE-DATA)

[![MCP status](https://mcpi.app/servers/azoth-ai-compliance-mapping/badge.svg)](https://mcpi.app/servers/azoth-ai-compliance-mapping) [![mcptry](https://mcptry.com/badge/io.github.PsiDai/azoth)](https://mcptry.com/servers/io.github.PsiDai/azoth) [![Azoth AI Compliance Mapping MCP connector – tool definition quality and endpoint health on Glama](https://glama.ai/mcp/connectors/io.github.PsiDai/azoth/badges/score.svg)](https://glama.ai/mcp/connectors/io.github.PsiDai/azoth) [![MCP Toplist](https://mcptoplist.com/badge/io.github.PsiDai%2Fazoth.svg)](https://mcptoplist.com/server/io.github.PsiDai%2Fazoth) [<img src="https://aiagentsdirectory.com/featured-badge.svg" alt="Featured on AI Agents Directory" height="22">](https://aiagentsdirectory.com)

One minimum set of AI controls, mapped to the frameworks and regulation that ask for them, with the evidence that proves each one.

**Status:** version 0.4.1, a draft for comment. Not yet reviewed enough to rely on.

Home: <https://alchemy.consulting/ai-compliance-mapping>

## What is in it

- 35 controls in six MASTER-AI domains: Model Lifecycle, Algorithm Explainability, Supply Chain, Trusted Data, Engaged Humans, Risk Management
- 30 evidence artefacts, each with what an auditor would look for
- 30 verification tools (a listing is not a test or an endorsement)
- A test report format

| Mapped to | Depth |
| --- | --- |
| EU AI Act | Article level |
| NIST AI RMF 1.0 | Subcategory level |
| ISO/IEC 42001:2023 | Control ID level, from secondary sources |
| Singapore model AI governance frameworks | Area or dimension level |
| EU Product Liability Directive 2024/2853 | Where the evidence is relevant |

Every mapping carries a fit rating or note and a check status.

## Get it

- **Workbook and CSV files:** from [Releases](https://github.com/PsiDai/ai-compliance-mapping/releases)
- **Data:** the YAML files in [`data/`](data/) are the single source of truth
- **MCP server:** `https://mcp.alchemy.consulting/mcp` (read-only, no sign-in); code in [`mcp/`](mcp/)
- **Agent skill:** [`skills/azoth-ai-compliance-mapping/SKILL.md`](skills/azoth-ai-compliance-mapping/SKILL.md) tells an AI assistant how to go from a requirement to evidence using the server's tools

## Build it yourself

```sh
pip install -r requirements.txt
python scripts/validate.py
python scripts/build.py     # writes the workbook, CSVs and JSON to dist/
```

## Add this badge

If your work uses Azoth, you are welcome to show it:

```markdown
[![Azoth AI compliance mapping](https://img.shields.io/badge/Azoth-AI_compliance-c8a84b?labelColor=1a1030&logo=data:image/svg%2Bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIiB3aWR0aD0iMTQiIGhlaWdodD0iMTQiPjxnIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2M4YTg0YiI%2BPGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDQiIHN0cm9rZS13aWR0aD0iMTAiLz48cGF0aCBzdHJva2Utd2lkdGg9IjgiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIGQ9Ik0xNSAzMEg4NUw1MCA5MFoiLz48L2c%2BPGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iOSIgZmlsbD0iI2M4YTg0YiIvPjwvc3ZnPgo%3D)](https://alchemy.consulting/ai-compliance-mapping)
```

The badge says that you use Azoth. It does not mean certified or compliant, and must not be presented that way. The Azoth name and mark remain with Alchemy Consulting.

## How to cite

> Azoth: AI Compliance Mapping, version 0.4.1, Alchemy Consulting. https://alchemy.consulting/ai-compliance-mapping

## Important

Azoth is a mapping aid. It is not legal advice, and using it does not make a system compliant. Check the source texts.

## Contributing

Ideas and corrections are welcome as [issues](https://github.com/PsiDai/ai-compliance-mapping/issues/new/choose). See [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

- Data and the workbook built from it: [CC BY 4.0](LICENSE-DATA)
- Code: [Apache 2.0](LICENSE)

The Azoth name, mark and badge are not covered by either licence.

## Maintainer

[Alchemy Consulting](https://alchemy.consulting), David Viney.
