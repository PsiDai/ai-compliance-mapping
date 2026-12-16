// Azoth MCP server: read-only, stateless, streamable HTTP. Data is bundled at build time.
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";
import data from "../../dist/azoth.json";

const { controls, evidence, frameworks, tools, about, keywords } = data;
const NOTE = "Draft mapping aid, not legal advice. CC BY 4.0, Alchemy Consulting.";
const FW = ["eu_ai_act", "nist_ai_rmf", "iso_42001", "singapore", "eu_pld"];

const reply = (body) => ({
  content: [{ type: "text", text: JSON.stringify({ dataset_version: about.version, note: NOTE, ...body }, null, 1) }],
});
const fail = (message) => ({ content: [{ type: "text", text: message }], isError: true });
const norm = (s) => s.toLowerCase().replace(/^(article|art\.?)\s*/, "").replace(/\s+/g, " ").trim();
const domainOf = (c) => frameworks.domains[c.id[4]];
const summary = (c) => ({ id: c.id, domain: domainOf(c), name: c.name, statement: c.statement });
// "13" matches 13 only; "GOVERN 1" matches GOVERN 1.x; "A.6" matches A.6.x
const refMatches = (have, want) => norm(have) === want || norm(have).startsWith(want + ".");
// Every word of the query must appear somewhere in the control text or its search terms, in any order.
const words = (q) => q.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1);
const hay = (c) => `${c.name} ${c.statement} ${(keywords[c.id] || []).join(" ")}`.toLowerCase();
const matchesAll = (text, q) => words(q).every((w) => text.includes(w));
const refsOf = (c, framework) => (Array.isArray(c[framework]) ? c[framework] : c[framework].refs);

function buildServer() {
  const server = new McpServer({ name: "azoth", version: about.version });
  const annotations = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

  server.registerTool(
    "list_controls",
    {
      title: "List AI controls",
      description: "Browse or search the Azoth control catalogue: see which controls exist, optionally filtered by MASTER-AI domain letter (M, A, S, T, E, R) or a keyword. Search in English plain language: it matches control names, statements and common terms (for example bias, human in the loop, hallucination, GDPR), and every word you give must match. Returns control IDs, names and statements only. To start from a framework requirement use map_from_requirement; for full detail on one control use get_control.",
      inputSchema: { domain: z.enum(["M", "A", "S", "T", "E", "R"]).optional().describe("MASTER-AI domain letter: M Model Lifecycle, A Algorithm Explainability, S Supply Chain, T Trusted Data, E Engaged Humans, R Risk Management"), query: z.string().max(100).optional().describe("English words, e.g. 'bias' or 'human oversight'") },
      annotations: { ...annotations, title: "List AI controls" },
    },
    ({ domain, query }) => {
      const found = controls.filter((c) => (!domain || c.id[4] === domain) && (!query || matchesAll(hay(c), query)));
      return reply({ count: found.length, controls: found.map(summary) });
    },
  );

  server.registerTool(
    "get_control",
    {
      title: "Get control details",
      description: "Get one control in full: statement, how to verify it, and its mappings to every framework with fit ratings. It includes the control's evidence artefacts and verification tools as a summary (names, what an auditor looks for, links); to search across all evidence use get_evidence, and to search tools use find_verification_tools.",
      inputSchema: { id: z.string().max(20).describe("e.g. ACM-M1") },
      annotations: { ...annotations, title: "Get control details" },
    },
    ({ id }) => {
      const c = controls.find((x) => x.id === id.trim().toUpperCase());
      if (!c) return fail(`No control ${id}. Use list_controls to see valid IDs.`);
      return reply({
        control: { ...c, domain: domainOf(c), evidence: evidence.filter((e) => c.evidence.includes(e.id)) },
        verification_tools: tools.filter((t) => t.controls.includes(c.id)).map((t) => ({ tool: t.tool, link: t.link })),
      });
    },
  );

  server.registerTool(
    "list_frameworks",
    {
      title: "List frameworks",
      description: "List the frameworks Azoth maps to (EU AI Act, NIST AI RMF, ISO/IEC 42001, Singapore, EU Product Liability Directive): version, type, how references are written, examples and how many controls map to each. Give a framework to also get every reference that has a mapped control. Use this first to find the framework value and reference format that map_from_requirement expects.",
      inputSchema: { framework: z.enum(FW).optional().describe("Framework key, e.g. eu_ai_act. Omit to list all frameworks; give one to also list every reference that has a mapped control") },
      annotations: { ...annotations, title: "List frameworks" },
    },
    ({ framework }) => {
      const info = (k) => ({
        framework: k,
        ...frameworks.catalogue[k],
        controls_mapped: controls.filter((c) => refsOf(c, k).length > 0).length,
      });
      if (!framework) return reply({ count: FW.length, frameworks: FW.map(info) });
      const titles = { eu_ai_act: frameworks.eu_ai_act_titles, eu_pld: frameworks.eu_pld_titles };
      const refs = [...new Set(controls.flatMap((c) => refsOf(c, framework)))].sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
      const title = (r) => titles[framework]?.[r] ?? (framework === "singapore" ? `${frameworks.singapore[r]?.framework}: ${frameworks.singapore[r]?.area}` : undefined);
      return reply({ ...info(framework), mapped_references: refs.map((r) => ({ reference: r, ...(title(r) ? { title: title(r) } : {}) })) });
    },
  );

  server.registerTool(
    "map_from_requirement",
    {
      title: "Map a requirement to controls",
      description:
        "Use this when you hold a specific framework requirement and need the Azoth controls that address it. Give a framework and reference, e.g. eu_ai_act '14'; nist_ai_rmf 'MEASURE 2.11' or 'GOVERN 1'; iso_42001 'A.6'; eu_pld '10'. Returns the mapped controls. To browse controls without a requirement use list_controls; for full detail on a control use get_control.",
      inputSchema: { framework: z.enum(FW).describe("Framework key: eu_ai_act, nist_ai_rmf, iso_42001, singapore or eu_pld"), reference: z.string().min(1).max(40).describe("Requirement reference in that framework's format, e.g. '14', 'MEASURE 2.11', 'A.6', 'K1'. Use list_frameworks for the format") },
      annotations: { ...annotations, title: "Map a requirement to controls" },
    },
    ({ framework, reference }) => {
      const want = norm(reference);
      const found = controls.filter((c) => refsOf(c, framework).some((r) => refMatches(r, want)));
      return reply({
        framework,
        reference,
        count: found.length,
        controls: found.map((c) => ({ ...summary(c), fit: c[framework].fit })),
        ...(found.length ? {} : { gap: "No Azoth control is mapped to this reference. That does not mean there is no obligation." }),
      });
    },
  );

  server.registerTool(
    "get_evidence",
    {
      title: "Get audit evidence",
      description: "Get evidence artefacts and what an auditor would look for. Give a control ID, an evidence ID, a keyword query (for example 'register', 'test report', 'consent'), or none for all. Filters combine.",
      inputSchema: { control_id: z.string().max(20).optional().describe("Control ID, e.g. ACM-M1, to list that control's evidence"), evidence_id: z.string().max(20).optional().describe("Evidence artefact ID to fetch one artefact"), query: z.string().max(100).optional().describe("English words matched against the artefact name and what an auditor looks for") },
      annotations: { ...annotations, title: "Get audit evidence" },
    },
    ({ control_id, evidence_id, query }) => {
      let found = evidence;
      if (control_id) {
        const c = controls.find((x) => x.id === control_id.trim().toUpperCase());
        if (!c) return fail(`No control ${control_id}.`);
        found = found.filter((e) => c.evidence.includes(e.id));
      }
      if (evidence_id) found = found.filter((e) => e.id === evidence_id.trim().toUpperCase());
      if (query) found = found.filter((e) => matchesAll(`${e.artefact} ${e.auditor_looks_for}`.toLowerCase(), query));
      return reply({ count: found.length, evidence: found });
    },
  );

  server.registerTool(
    "find_verification_tools",
    {
      title: "Find verification tools",
      description: "Find third-party tools that can help verify a control, or search all listed tools by keyword. Give a control_id for tools tied to that control, or a query to search. For how to verify the control itself, or its mappings and evidence, use get_control. A listing is not a test or endorsement.",
      inputSchema: { control_id: z.string().max(20).optional().describe("Control ID, e.g. ACM-M1, to list tools tied to that control"), query: z.string().max(100).optional().describe("English words matched against tool names and descriptions, e.g. 'bias' or 'logging'") },
      annotations: { ...annotations, title: "Find verification tools" },
    },
    ({ control_id, query }) => {
      const id = control_id?.trim().toUpperCase();
      const q = query?.toLowerCase();
      const found = tools.filter(
        (t) => (!id || t.controls.includes(id)) && (!q || Object.values(t).join(" ").toLowerCase().includes(q)),
      );
      return reply({ count: found.length, tools: found });
    },
  );

  return server;
}

// Open CORS: the server is public, read-only and uses no cookies or credentials, so browser-based MCP clients may call it.
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Protocol-Version, Mcp-Session-Id, Last-Event-ID",
  "Access-Control-Expose-Headers": "Mcp-Session-Id",
  "Access-Control-Max-Age": "86400",
};
const withCors = (res) => {
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(CORS)) out.headers.set(k, v);
  return out;
};

// The Azoth icon, served at the usual favicon paths so services that look up this host
// pick it up instead of falling back to the main site favicon.
const ICON_URL = "https://alchemy.consulting/assets/azoth-icon.png";
const ICON_PATHS = new Set(["/favicon.ico", "/favicon.png", "/apple-touch-icon.png", "/apple-touch-icon-precomposed.png"]);

const SITE = "https://alchemy.consulting";
const SERVER_CARD = () => ({
  $schema: "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json",
  name: "io.github.PsiDai/azoth",
  title: "Azoth AI Compliance Mapping",
  version: about.version,
  description: "Read-only AI governance crosswalk: EU AI Act, NIST AI RMF and ISO 42001 mapped to 35 controls.",
  websiteUrl: SITE + "/ai-compliance-mapping",
  repository: { url: "https://github.com/PsiDai/ai-compliance-mapping", source: "github" },
  icons: [{ src: SITE + "/assets/azoth-icon.png", mimeType: "image/png", sizes: ["512x512"] }],
  remotes: [{ type: "streamable-http", url: "https://mcp.alchemy.consulting/mcp" }],
});
const AI_CATALOG = () => ({
  specVersion: "1.0",
  host: { displayName: "Alchemy Consulting Services Limited", documentationUrl: SITE + "/ai-compliance-mapping", logoUrl: SITE + "/assets/azoth-icon.png" },
  entries: [{
    identifier: "urn:air:alchemy.consulting:mcp:azoth",
    displayName: "Azoth AI Compliance Mapping",
    type: "application/mcp-server-card+json",
    description: "Read-only AI governance crosswalk MCP server.",
    tags: ["ai-governance", "compliance", "eu-ai-act", "nist-ai-rmf", "iso-42001"],
    url: "https://mcp.alchemy.consulting/mcp/server-card",
  }],
});

async function handle(request) {
    const url = new URL(request.url);
  if (ICON_PATHS.has(url.pathname)) {
    const icon = await fetch(ICON_URL, { cf: { cacheTtl: 86400, cacheEverything: true } });
    if (!icon.ok) return new Response("Icon unavailable", { status: 502 });
    return new Response(icon.body, { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=86400" } });
  }
  if (url.pathname === "/mcp/server-card" || url.pathname === "/.well-known/ai-catalog.json" || url.pathname === "/.well-known/ard.json") {
    if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", { status: 405, headers: { Allow: "GET, HEAD, OPTIONS" } });
    const isCard = url.pathname === "/mcp/server-card";
    const doc = isCard ? SERVER_CARD() : AI_CATALOG();
    return new Response(request.method === "HEAD" ? null : JSON.stringify(doc, null, 2), {
      headers: {
        "Content-Type": isCard ? "application/mcp-server-card+json" : "application/ai-catalog+json",
        "Cache-Control": "public, max-age=3600",
      },
    });
  }
  if (url.pathname === "/") {
    const page = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Azoth MCP server</title><link rel="icon" type="image/png" href="/favicon.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png"></head><body><p>Azoth MCP server ' + about.version + '. Connect your client to /mcp</p></body></html>';
    return new Response(page, { headers: { "Content-Type": "text/html; charset=utf-8" } });
  }
  if (url.pathname !== "/mcp") {
      return new Response(`Azoth MCP server ${about.version}. Connect your client to /mcp\n`, { status: url.pathname === "/" ? 200 : 404 });
    }
    if (request.method !== "POST") return new Response("Method not allowed", { status: 405, headers: { Allow: "POST" } });
    const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    await buildServer().connect(transport);
    return transport.handleRequest(request);
}

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    return withCors(await handle(request));
  },
};
