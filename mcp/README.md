# Azoth MCP server

Hosted at `https://mcp.alchemy.consulting/mcp` (streamable HTTP, no sign-in). Add that address to any client that supports remote MCP servers.

Read-only, stateless, no database. It bundles `dist/azoth.json`, so build the data first.

```sh
python ../scripts/build.py
npm ci
npm test       # starts the Worker locally and calls every tool
npm run dev    # http://localhost:8787/mcp
```

Tools: `list_controls`, `get_control`, `list_frameworks`, `map_from_requirement`, `get_evidence`, `find_verification_tools`.

Search is in English. `list_controls` matches control wording plus the common terms in `data/keywords.yaml`.

Every response carries the dataset version.
