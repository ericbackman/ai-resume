import { describe, expect, it } from "vitest";
import { handleMessage, parseErrorResult, type McpServerSpec } from "../src/mcp";
import worker from "../src/index";
import { LANDING_HTML } from "../src/landing";
import { BMO_WORK, PROJECTS, REVIEW_LOOP } from "../src/resume-data";
import { buildServerSpec, HIGHLIGHT_SLUGS } from "../src/tools";

const spec: McpServerSpec = buildServerSpec("test");

function call(method: string, params?: unknown, id: number | string | null = 1) {
  return handleMessage(spec, { jsonrpc: "2.0", id, method, params });
}

function resultOf(res: ReturnType<typeof handleMessage>): Record<string, unknown> {
  expect(res.status).toBe(200);
  const body = res.body as Record<string, unknown>;
  expect(body["error"]).toBeUndefined();
  return body["result"] as Record<string, unknown>;
}

describe("protocol", () => {
  it("initialize echoes a supported protocol version", () => {
    const result = resultOf(call("initialize", { protocolVersion: "2025-03-26" }));
    expect(result["protocolVersion"]).toBe("2025-03-26");
    expect((result["serverInfo"] as Record<string, unknown>)["name"]).toBe("eric-backman-resume");
  });

  it("initialize falls back to latest for unknown versions", () => {
    const result = resultOf(call("initialize", { protocolVersion: "1999-01-01" }));
    expect(result["protocolVersion"]).toBe("2025-06-18");
  });

  it("acknowledges notifications with 202 and no body", () => {
    const res = handleMessage(spec, { jsonrpc: "2.0", method: "notifications/initialized" });
    expect(res).toEqual({ status: 202, body: null });
  });

  it("answers ping", () => {
    expect(resultOf(call("ping"))).toEqual({});
  });

  it("rejects unknown methods with -32601", () => {
    const res = call("resources/list");
    const error = (res.body as Record<string, unknown>)["error"] as Record<string, unknown>;
    expect(error["code"]).toBe(-32601);
  });

  it("rejects non-JSON-RPC bodies with -32600", () => {
    const res = handleMessage(spec, { hello: "world" });
    const error = (res.body as Record<string, unknown>)["error"] as Record<string, unknown>;
    expect(error["code"]).toBe(-32600);
  });

  it("has a parse error result with -32700", () => {
    const error = (parseErrorResult().body as Record<string, unknown>)["error"] as Record<string, unknown>;
    expect(error["code"]).toBe(-32700);
  });
});

describe("tools", () => {
  it("lists all tools with schemas and no handlers", () => {
    const result = resultOf(call("tools/list"));
    const tools = result["tools"] as Array<Record<string, unknown>>;
    expect(tools.length).toBe(spec.tools.length);
    for (const tool of tools) {
      expect(typeof tool["name"]).toBe("string");
      expect(typeof tool["description"]).toBe("string");
      expect(tool["inputSchema"]).toBeDefined();
      expect(tool["handler"]).toBeUndefined();
    }
  });

  it("every tool runs with empty args and returns non-empty content", () => {
    for (const tool of spec.tools) {
      const args = tool.name === "get_project" ? { name: "dive-map" } : {};
      const result = resultOf(call("tools/call", { name: tool.name, arguments: args }, tool.name));
      const content = result["content"] as Array<Record<string, unknown>>;
      expect(result["isError"]).toBe(false);
      expect(content.length).toBeGreaterThan(0);
      const first = content[0]!;
      if (first["type"] === "text") {
        expect((first["text"] as string).length).toBeGreaterThan(20);
      } else {
        expect(first["type"]).toBe("image");
        expect((first["data"] as string).length).toBeGreaterThan(1000);
      }
    }
  });

  it("show_dive_footage returns a GIF image block plus attribution text", () => {
    const result = resultOf(call("tools/call", { name: "show_dive_footage" }));
    const content = result["content"] as Array<Record<string, unknown>>;
    expect(content[0]!["type"]).toBe("image");
    expect(content[0]!["mimeType"]).toBe("image/gif");
    const b64 = content[0]!["data"] as string;
    expect(b64.length).toBeGreaterThan(100000);
    expect(b64.startsWith("R0lGOD")).toBe(true); // "GIF89a" magic, base64
    expect(content[1]!["type"]).toBe("text");
    expect(content[1]!["text"]).toContain("GoPro");
  });

  it("every tool is annotated read-only", () => {
    for (const tool of spec.tools) {
      expect(tool.annotations).toMatchObject({ readOnlyHint: true, destructiveHint: false });
    }
  });

  it("rejects unknown tool names with -32602", () => {
    const res = call("tools/call", { name: "rm_rf" });
    const error = (res.body as Record<string, unknown>)["error"] as Record<string, unknown>;
    expect(error["code"]).toBe(-32602);
  });

  it("surfaces handler failures as isError results, not protocol errors", () => {
    const result = resultOf(call("tools/call", { name: "get_project", arguments: { name: "   " } }));
    expect(result["isError"]).toBe(true);
  });

  it("get_project fuzzy-matches names", () => {
    const result = resultOf(call("tools/call", { name: "get_project", arguments: { name: "dive map" } }));
    const content = result["content"] as Array<Record<string, unknown>>;
    expect(content[0]!["text"]).toContain("147 dives");
  });

  it("list_projects filters by tag", () => {
    const result = resultOf(call("tools/call", { name: "list_projects", arguments: { focus: "agentic-ai" } }));
    const content = result["content"] as Array<Record<string, unknown>>;
    expect(content[0]!["text"]).toContain("agentic-ai");
  });

  it("about's project count matches list_projects", () => {
    const about = resultOf(call("tools/call", { name: "about" }));
    const list = resultOf(call("tools/call", { name: "list_projects" }));
    const aboutText = (about["content"] as Array<Record<string, unknown>>)[0]!["text"] as string;
    const listText = (list["content"] as Array<Record<string, unknown>>)[0]!["text"] as string;
    const listed = /# Projects \((\d+)\)/.exec(listText)?.[1];
    expect(listed).toBeDefined();
    expect(aboutText).toContain(`list_projects (all ${listed})`);
  });

  // Every workspace repo has a first commit on or after 2026-02-23, so any
  // experience entry dated earlier must not claim agentic work.
  it("no experience entry before 2025 claims agentic work", () => {
    const result = resultOf(call("tools/call", { name: "get_experience" }));
    const text = (result["content"] as Array<Record<string, unknown>>)[0]!["text"] as string;
    for (const line of text.split("\n").filter((l) => l.startsWith("- **"))) {
      const years = [...line.matchAll(/\b(20\d\d)\b/g)].map((m) => Number(m[1]));
      if (years.length > 0 && Math.min(...years) < 2025) {
        expect(line).not.toMatch(/agentic|Claude|MCP|LLM/i);
      }
    }
  });

  it("the TD internships read the same in get_experience and get_resume", () => {
    const line =
      "- **TD (Toronto-Dominion Bank), Summer Intern, EasyWeb** (May to Aug 2016 and May to Aug 2017). " +
      "Worked two summers on the product team for EasyWeb, the consumer web banking platform.";
    for (const name of ["get_experience", "get_resume"]) {
      const result = resultOf(call("tools/call", { name }));
      const text = (result["content"] as Array<Record<string, unknown>>)[0]!["text"] as string;
      expect(text.split("\n"), name).toContain(line);
    }
  });

  it("gaps are actually served", () => {
    const result = resultOf(call("tools/call", { name: "get_skills_and_gaps" }));
    const content = result["content"] as Array<Record<string, unknown>>;
    expect(content[0]!["text"]).toContain("hasn't");
    expect(content[0]!["text"]).toContain("Spark");
  });
});

describe("the about brief", () => {
  it("names every highlighted project", () => {
    const result = resultOf(call("tools/call", { name: "about", arguments: {} }));
    const about = (result["content"] as Array<Record<string, unknown>>)[0]?.["text"] as string;
    for (const slug of HIGHLIGHT_SLUGS) {
      const project = PROJECTS.find((p) => p.slug === slug);
      expect(project, slug).toBeDefined();
      expect(about).toContain(project?.name);
    }
  });
});

describe("the landing page's projects", () => {
  it("shows the highlights above the fold, in order", () => {
    const fold = LANDING_HTML.indexOf('<details class="others">');
    const at = HIGHLIGHT_SLUGS.map((slug) => LANDING_HTML.indexOf(`data-slug="${slug}"`));
    expect(at.every((pos, i) => pos > (at[i - 1] ?? 0) && pos < fold)).toBe(true);
  });
});

describe("the Sunday review loop diagram", () => {
  const figure = /<figure class="loop"[\s\S]*?<\/figure>/.exec(LANDING_HTML)?.[0] ?? "";

  it("sits right after its own project card", () => {
    const card = LANDING_HTML.indexOf(`<article class="card" data-slug="${REVIEW_LOOP.slug}"`);
    const cardEnd = LANDING_HTML.indexOf("</article>", card);
    expect(card).toBeGreaterThan(-1);
    expect(LANDING_HTML.slice(cardEnd + "</article>".length).trimStart().startsWith('<figure class="loop"')).toBe(true);
  });

  it("carries every step as text, in order", () => {
    const at = REVIEW_LOOP.steps.map((s, i) => figure.indexOf(`${i + 1} · ${s.verb}`));
    expect(at).toHaveLength(6);
    expect(at.every((pos, i) => pos > (at[i - 1] ?? 0))).toBe(true);
  });

  // The manager's tool list is not restricted the way the helpers' are, so the
  // page must not claim that no agent can publish.
  it("limits the no-publish claim to the helper agents", () => {
    expect(figure).toContain("The analytics and YouTube ops agents have no publish or delete tool");
    expect(figure).not.toMatch(/(no|every|any) agent('s)?\b/i);
  });
});

describe("the landing page", () => {
  it("serves the first-screen photo it points at", async () => {
    expect(LANDING_HTML).toContain("url(/hero.jpg)");
    const res = await worker.fetch(new Request("https://ericbackman.com/hero.jpg"));
    expect(res.headers.get("content-type")).toBe("image/jpeg");
    const bytes = new Uint8Array(await res.arrayBuffer());
    expect([...bytes.slice(0, 3)]).toEqual([0xff, 0xd8, 0xff]);
  });

  it("serves the trip map picture and says the trip is made up", async () => {
    expect(LANDING_HTML).toContain('src="/trip-map.jpg"');
    expect(LANDING_HTML).toContain("A made-up trip with drawn photos.");
    const res = await worker.fetch(new Request("https://ericbackman.com/trip-map.jpg"));
    expect(res.headers.get("content-type")).toBe("image/jpeg");
    const bytes = new Uint8Array(await res.arrayBuffer());
    expect([...bytes.slice(0, 3)]).toEqual([0xff, 0xd8, 0xff]);
  });

  // The day-job figures are typeset by hand, so tie them to the source.
  it("states only BMO figures that are in the resume data", () => {
    expect(BMO_WORK.headline).toContain("under 15 minutes that used to take 2 days");
    expect(BMO_WORK.headline).toContain("from 5.5 hours to 1.5 hours");
    expect(LANDING_HTML).toContain("down from 2 days</dt><dd>&lt;15 min</dd>");
    expect(LANDING_HTML).toContain("down from 5.5</dt><dd>1.5 hours</dd>");
  });

  it("shows every project", () => {
    for (const p of PROJECTS) expect(LANDING_HTML, p.slug).toContain(`data-slug="${p.slug}"`);
  });
});
