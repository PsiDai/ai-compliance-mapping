# Azoth MCP server

Hosted at `https://mcp.alchemy.consulting/mcp` (streamable HTTP, no sign-in). Add that address to any client that supports remote MCP servers.

Read-only, stateless, no database. It bundles `dist/azoth.json`, so build the data first.

```sh
python ../scripts/build.py
npm ci
npm test       # starts the Worker locally and calls every tool
npm run dev    # http://localhost:8787/mcp
```

Tools: `list_controls`, `get_control`, `map_from_requirement`, `get_evidence`, `find_verification_tools`.

Every response carries the dataset version.
