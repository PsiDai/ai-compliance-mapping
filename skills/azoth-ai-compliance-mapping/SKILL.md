---
name: azoth-ai-compliance-mapping
description: Map an AI governance requirement (EU AI Act, NIST AI RMF, ISO/IEC 42001, Singapore Model AI Governance Framework, EU Product Liability Directive) to controls, audit evidence and verification tools using the Azoth MCP server. Use when someone asks what proves compliance with a requirement, or how frameworks overlap.
---

# Azoth AI compliance mapping

Azoth is a free, read-only MCP server (https://mcp.alchemy.consulting/mcp, no sign-in). Data is CC BY 4.0, code Apache-2.0.

## Workflow
1. If the user names a framework, call `list_frameworks` to confirm it is covered.
2. Start from the user's wording: call `map_from_requirement` with the requirement text to find matching controls.
3. For each control that matters, call `get_control` for detail and its cross-framework mappings.
4. Call `get_evidence` to list the artefacts an auditor would expect to see.
5. Call `find_verification_tools` to suggest tools that can produce or check that evidence.
6. Use `list_controls` only to browse the full set.

## Answering
- Lead with the evidence an auditor would ask for, then the controls and framework mappings behind it.
- Name the framework and clause for every mapping you quote.
- Say clearly that this is a mapping aid, not legal advice or certification.
- If nothing matches, say so. Do not invent a mapping.
