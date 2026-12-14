# Installing Azoth in Cline

Azoth is a hosted, read-only MCP server. There is nothing to clone, build or run, and no API key or sign-in.

Add this entry under `mcpServers` in `cline_mcp_settings.json` (in the IDE: MCP Servers, Configure, Configure MCP Servers):

```json
{
  "mcpServers": {
    "azoth": {
      "type": "streamableHttp",
      "url": "https://mcp.alchemy.consulting/mcp",
      "disabled": false,
      "autoApprove": []
    }
  }
}
```

Keep any servers already listed. Set `type` to `streamableHttp`: without it Cline falls back to SSE.

With the Cline CLI:

```sh
cline mcp add azoth https://mcp.alchemy.consulting/mcp --transport http --yes
```

To check it works, ask: "Using Azoth, list the frameworks it maps to."
