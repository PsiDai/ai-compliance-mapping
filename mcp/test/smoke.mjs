// Starts the Worker locally and calls every tool through a real MCP client.
import assert from "node:assert/strict";
import { unstable_dev } from "wrangler";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const worker = await unstable_dev("src/index.js", { config: "wrangler.jsonc", experimental: { disableExperimentalWarning: true } });
try {
  const client = new Client({ name: "smoke", version: "1" });
  await client.connect(new StreamableHTTPClientTransport(new URL(`http://${worker.address}:${worker.port}/mcp`)));
  const call = async (name, args = {}) => {
    const r = await client.callTool({ name, arguments: args });
    return r.isError ? r : JSON.parse(r.content[0].text);
  };
  assert.equal((await client.listTools()).tools.length, 5);
  assert.equal((await call("list_controls")).count, 35);
  assert.equal((await call("get_control", { id: "acm-m1" })).control.id, "ACM-M1");
  assert.equal((await call("get_control", { id: "ACM-Z9" })).isError, true);
  assert.ok((await call("map_from_requirement", { framework: "eu_ai_act", reference: "Article 14" })).count > 0);
  assert.ok((await call("map_from_requirement", { framework: "nist_ai_rmf", reference: "GOVERN 1" })).count > 0);
  assert.equal((await call("map_from_requirement", { framework: "eu_ai_act", reference: "999" })).count, 0);
  assert.equal((await call("get_evidence")).count, 30);
  assert.equal((await call("find_verification_tools")).count, 30);
  await client.close();
  console.log("MCP smoke test passed");
} finally {
  await worker.stop();
}
