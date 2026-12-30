# PLAYBOOK: ericbackman.com (AI-native resume)

**System:** Cloudflare Worker `ai-resume`, custom domains **ericbackman.com**
(the apex, this IS Eric's homepage since 2026-07-28), www.ericbackman.com
(301 → apex, handled in the worker), and ai.ericbackman.com (the advertised
MCP connector URL). Stateless, read-only, no bindings, no secrets, no
scheduled jobs. The previous portfolio (Pages project `portfolio`, repo
ericbackman.github.io) was detached from the apex. Its GitHub Pages site and
portfolio-94i.pages.dev now only redirect here; its GitHub Actions deploy still
runs harmlessly.
**Stakes:** public portfolio surface. Wrong facts or downtime is the failure mode;
nothing here can lose data.

## Health check

```bash
curl -s https://ai.ericbackman.com/llms.txt | head -3
curl -s -X POST https://ai.ericbackman.com/mcp -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

Healthy = 200 with a `tools` array of 11 entries. Any 5xx: check
Cloudflare dashboard → Workers → ai-resume → Logs (observability is enabled,
head_sampling_rate 1).

## Update content

1. Edit `src/resume-data.ts` (facts) or sync `src/narrative.ts` from the
   canonical draft in job-hunt `resumes/written-by-claude/resume.md`.
2. Refresh `META.written` if stats were re-verified.
3. `npm run typecheck && npm test`: must pass.
4. Content changes need Eric's OK (public-facing rule). Then `npm run deploy`.

## Styling

Redesigned 2026-12-30. The page no longer uses the backman-design themes or the
theme picker; it has one palette, set as custom properties at the top of the
stylesheet in `src/landing.ts`.

- **The look comes from Eric's diving.** The first screen is a frame of his own
  footage (`src/hero.ts`, served at `/hero.jpg`), and the blues get deeper down the
  page: `--shallow`, `--mid`, `--deep`, `--abyss`.
- **`--flag` (dive-flag red) is the only accent.** It marks the day job, the main
  button, Eric's step in the review loop, and live projects. Don't spend it elsewhere.
- **Type is Archivo**, with its expanded width for the name and section headings.
  Monospace is only for code.
- **The timeline is an SVG above 1000px and a list below it.** Labels are placed by
  measurement; if an event cannot fit, the build throws and names the event.
- **Few words on the surface.** Sections show
  names, numbers and pictures; explanations go inside a `<details>` fold.
- **`TOOL_QUESTIONS` is a short pick of the MCP tools**, not all of them.
- After a visual change, look at the page at 390, 1000, 1280 and 1920 wide.

## Roll back

```bash
npx wrangler rollback        # interactive: pick the previous deployment
# or: git checkout <good-sha> && npm run deploy
```

## Known operating notes

- The worker is stateless: no sessions, no SSE. MCP clients that demand a GET
  SSE stream get a 405; every mainstream client (Claude.ai, Claude Code,
  Inspector) falls back to plain Streamable HTTP correctly.
- `worker-configuration.d.ts` is generated (`npm run types`), gitignored, and
  required by `typecheck`. If tsc complains about missing Env types, run it.
- Custom-domain DNS is managed by the `custom_domain: true` route in
  wrangler.jsonc. Do not hand-create DNS records for `ai` in the zone.
- Cloudflare Bot Fight Mode on the zone 403s Python clients that send the
  stock `Python-urllib/x.y` user-agent (verified 2026-07-28). curl, Node
  (undici — Claude Code's MCP client), and any client with a custom UA pass.
  If a visitor reports their AI can't connect, this is the first suspect.
  Turning BFM off is a zone-level security decision — Eric's call, and it
  affects every other subdomain on the zone.

## Escalation

Model tiering: any tier may run the health check and rollback; content edits and
this playbook are Opus-level changes; Eric approves anything the public sees.
