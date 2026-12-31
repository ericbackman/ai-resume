// All resume content, in one place. Every number here was pulled from the
// workspace it describes (commit logs, config files, operations registries,
// and the data files themselves — never READMEs, which drift). First pulled
// 2026-08-10; workspace, session, channel and project figures re-counted 2026-12-30
// (memory files and scheduled jobs were last counted 2026-12-20).
// Update this file, redeploy, done.

export const PROFILE = {
  name: "Eric Backman",
  title: "Data Scientist, AI Agents and Automation",
  location: "Toronto, ON, Canada",
  email: "ericbackman81@gmail.com",
  github: "https://github.com/ericbackman",
  linkedin: "https://www.linkedin.com/in/eric-backman-376731126",
  website: "https://ericbackman.com",
  booking: "https://calendar.app.google/YUR2Cv6ayZyb8wXC8",
  summary:
    "An engineering grad in Toronto who likes to build things, working as a data scientist on AI agents and the automation underneath them. At BMO he built the daily Python pipeline, the web app and the conversational AI agent behind FRTB regulatory capital investigations. At home he runs an agentic workspace where Claude Code operates with real responsibility behind engineered guardrails: memory, review gates, playbooks, and a session-level trust score. This server is itself one of his projects.",
};

// The live channel, in one place. The landing page's video section and the
// content-studio project entry both read from here so the handle can't drift
// again — it was renamed from @backmandiving to @scubasessions in August 2026
// and the landing page kept the dead handle hardcoded.
export const CHANNEL = {
  handle: "@scubasessions",
  url: "https://youtube.com/@scubasessions",
  videosPublic: 247,
  views: 211675,
};

export interface Part {
  name: string;
  note: string;
  url?: string;
}

export interface Project {
  slug: string;
  name: string;
  oneLiner: string;
  description: string;
  status: string;
  tech: string[];
  numbers: string[];
  tags: string[];
  url?: string;
  /** Subprojects / components, shown on the landing map and in get_project. */
  parts?: Part[];
  /** A picture on the landing card. The caption says what is really in it. */
  image?: { src: string; width: number; height: number; alt: string; caption: string };
  /** Extra depth for get_project beyond the description. */
  detail?: string[];
}

export type LoopActor = "check" | "agent" | "me" | "output";

export interface LoopStep {
  verb: string;
  title: string;
  note: string;
  actor: LoopActor;
}

export interface LoopPanel {
  title: string;
  items: Array<{ title: string; note: string }>;
}

/** The Scuba Sessions Sunday review, drawn as a diagram beside the content-studio card. */
export const REVIEW_LOOP: {
  slug: string;
  title: string;
  intro: string;
  steps: LoopStep[];
  repeat: string;
  panels: LoopPanel[];
} = {
  slug: "content-studio",
  title: "Scuba Sessions: the Sunday review loop",
  intro:
    "Every Sunday a team of Claude agents reviews my dive channel and proposes the next batch of videos. No new Shorts join the queue until I say yes.",
  steps: [
    { verb: "Check", title: "Did last week run?", note: "Confirms the scheduled jobs ran and the publish queue is clean before anything else.", actor: "check" },
    { verb: "Measure", title: "Analytics agent", note: "Pulls the week's views, retention and watch hours. Changes nothing on YouTube.", actor: "agent" },
    { verb: "Diagnose", title: "Manager agent", note: "Stronger model. Works out which videos held viewers, which lost them, and why.", actor: "agent" },
    { verb: "Propose", title: "YouTube ops agent", note: "If fewer than 30 days are booked, drafts the next batch of clips.", actor: "agent" },
    { verb: "Decide", title: "One message to me", note: "One decision, with the full report behind it. I approve or change the batch.", actor: "me" },
    {
      verb: "Publish",
      title: "YouTube",
      note: `Approved clips join the queue and post one a day. ${CHANNEL.videosPublic} videos, ${CHANNEL.views.toLocaleString("en-US")} views so far.`,
      actor: "output",
    },
  ],
  repeat: "Next Sunday it starts again, and the new videos' numbers feed step 2.",
  panels: [
    {
      title: "What the agents cannot do",
      items: [
        // Scoped to the two helpers on purpose: the manager's own tool list is not restricted this way.
        { title: "Publish (helper agents)", note: "The analytics and YouTube ops agents have no publish or delete tool in their tool lists." },
        { title: "Guess", note: "A decision the playbook does not cover goes to the manager, then to me." },
        { title: "Fail quietly", note: "Every run is logged, and a failed run posts an alert to my Discord." },
      ],
    },
    {
      title: "What I do",
      items: [
        { title: "Dive and film", note: "All the footage is mine, in 4K." },
        { title: "Approve", note: "About once a month, a month of Shorts at a time." },
      ],
    },
  ],
};

// Curated to the systems with the most to show, each carrying its honest status,
// verified against their own data files.
// Tag "agentic-ai" marks projects where AI agents do the operating, not just
// the authoring. Access-gated personal tools are deliberately not listed.
export const PROJECTS: Project[] = [
  {
    slug: "ai-resume",
    name: "AI-native resume",
    oneLiner: "This site is also a server that AI assistants can ask about Eric directly.",
    description:
      "A dependency-free Model Context Protocol server on a Cloudflare Worker. Serves Eric's resume as structured tools any AI assistant can call, plus a human landing page and llms.txt. The narrative resume it serves was written by Claude from inside Eric's workspace. It is the 4th MCP server he has built (after YouTube operations, the sports data platform, and his personal data platform).",
    status: "Live at ai.ericbackman.com",
    tech: ["TypeScript", "Cloudflare Workers", "MCP (Streamable HTTP)"],
    numbers: ["0 runtime dependencies", "11 tools", "one of them shows you dolphins"],
    tags: ["agentic-ai", "live"],
    url: "https://github.com/ericbackman/ai-resume",
  },
  {
    slug: "content-studio",
    name: "Scuba Sessions studio (YouTube)",
    oneLiner: "Tools that let Claude turn a pile of raw dive footage into a running YouTube channel.",
    description:
      "Claude takes Eric's raw 4K scuba footage and does the rest: reviews the clip library, defines each cut, color-corrects and reframes to a 9:16 Short in one ffmpeg pass, writes the title, uploads as private, and schedules the publish drip. Daily jobs keep the queue moving. Every Sunday a manager agent reviews the week and proposes the next batch. Eric dives and ratifies each Shorts refill. Hour-long ambient dive videos ship through the same tools on the same schedule.",
    status: `Live channel (${CHANNEL.handle}), 8 scheduled jobs`,
    tech: ["Python (stdlib render pipeline)", "ffmpeg", "YouTube Data + Analytics APIs", "Claude subagents"],
    numbers: [
      `${CHANNEL.videosPublic} videos public`,
      `${CHANNEL.views.toLocaleString("en-US")} channel views`,
      "693 source clips catalogued",
      "490-entry publish queue",
    ],
    tags: ["agentic-ai", "automated", "live"],
    url: CHANNEL.url,
    parts: [
      { name: "footage intake", note: "catalogues the 4K clip library (693 clips) and defines each Short's cut" },
      { name: "editor", note: "trim, underwater color correction, 9:16 reframe, text overlays, one ffmpeg pass" },
      { name: "upload & schedule", note: "uploads as private, then drips publishes on a schedule" },
      { name: "analytics monitor", note: "daily velocity and playlist checks, flags feed misses" },
      { name: "social manager", note: "weekly review loop: an Opus manager diagnoses and decides, Sonnet legs do the grunt work, Eric gets one decision" },
    ],
    detail: [
      "The manager is an org chart, not a prompt: an Opus agent owns the plan and hands the deterministic legs (analytics, YouTube ops) to Sonnet agents whose tool lists omit every publish and delete call.",
      "Formats are greenlit on data: a 64-minute sleep-video pilot earned 19.6 watch-hours against 5.6 and 1.3 for its comparables, so the format shipped and hour-long ambient dives are now a regular slot.",
      "Scheduled jobs post on a daily drip, unattended, so the checks run before a post goes out. Since September Eric ratifies each monthly Shorts refill, and long-form waits for his review by default.",
    ],
  },
  {
    slug: "agent-audit",
    name: "Agent reliability dashboard",
    oneLiner: "Logs every Claude Code session and trust-scores the rated ones on how far they ran unattended.",
    description:
      "A global Stop hook logs every session; the dashboard turns the generation-to-verification loop into a 0-to-100 trust score. A needed human correction hard-caps a session at 60, because stepping in at all proves it wasn't safe to run alone. After a silent 8-day deploy freeze, the page gained a staleness guard so a frozen dashboard flags its own age instead of failing quietly. It now also reads each session's transcript to attribute work to the model that did it, and compares models only within a complexity band.",
    status: "Live at loop.ericbackman.com, private behind Cloudflare Access, refreshed weekly by a scheduled job",
    tech: ["Python (stdlib, tested)", "Cloudflare Workers", "Cloudflare Access", "hand-rolled SVG charts"],
    numbers: [
      "1,324 logged sessions across 104 projects",
      "160,337 tool calls and 34,537 files changed measured",
      "157 rated sessions: average trust 81/100, correction rate 0.21",
    ],
    tags: ["agentic-ai", "live", "automated"],
    detail: [
      "Data source is a deterministic global Stop hook that appends one JSON line per session; the dashboard is a tested stdlib-Python build over that log.",
      "The rubric is versioned (v1-hardcap) so scores stay comparable as it evolves.",
      "Model comparison is stratified by task complexity, because the harder work is routed to the stronger model and a raw average would punish it for that.",
      "Built explicitly to speed up the generation-to-verification loop, the slowest axis of running agents with real responsibility.",
    ],
  },
  {
    slug: "killfeed-clipper",
    name: "Killfeed Clipper",
    oneLiner: "Records Valorant and cuts your multikills and clutches into clips, by reading the kill feed.",
    description:
      "Open the game and recording starts; close it and the best moments are saved as clips. Python and OpenCV read the kill feed and the score from the video, twice a second. It uses no game login, no API key and no AI service, and it uploads nothing. Free, unofficial and not endorsed by Riot Games.",
    status: "Public on GitHub (MIT), tested on one PC so far",
    tech: ["Python", "OpenCV", "OBS Studio", "PowerShell"],
    numbers: ["36 of 36 kills found across the two matches it was built on", "a 32-minute session processed in about 3 minutes"],
    tags: ["computer-vision"],
    url: "https://github.com/ericbackman/killfeed-clipper",
    detail: [
      "It finds the player by the yellow outline the game draws around their own kills, so it needs no name and no text recognition, and kills watched while spectating don't count.",
      "The 36 of 36 is on the matches used to develop it, after fixing two misses, so it does not show how it does on a match it has never seen.",
    ],
  },
  {
    slug: "local-search",
    name: "Local photo and video search",
    oneLiner: "Plain-English search over a photo archive and dive footage, at no cost per search.",
    description:
      "A CLIP model on a home GPU turns each photo and video frame into a vector once. After that, every question is a matrix multiply on the same machine, so asking something new costs nothing and nothing leaves the house.",
    status: "Running on the home server, private",
    tech: ["Python", "CLIP", "local GPU"],
    numbers: ["43,667 photos and 4,041 dive video frames indexed", "about 0.4 seconds per search"],
    tags: ["computer-vision", "data"],
    detail: [
      "Checked against 41,653 labels from a paid vision API: for \"a dog\", 98.7% of the top 1,000 results were right.",
      "It cannot judge photo quality. That test came out as a coin flip, and the project says so.",
    ],
  },
  {
    slug: "home-server-mcp",
    name: "Home server MCP",
    oneLiner: "Lets Claude search dive footage and query four sports databases, read-only.",
    description:
      "An MCP server that answers questions about an always-on home server: which clip shows a manta ray and at what second, what the NBA, NFL, NHL and MLB databases say, and whether the machine is healthy. Nothing is installed on the server, no port is opened, and family photos are out of reach by design.",
    status: "Built December 2026, in personal use",
    tech: ["Python", "MCP", "SQLite", "SSH"],
    numbers: ["4 read-only tools"],
    tags: ["agentic-ai", "data"],
    detail: [
      "SQL is checked twice: a text check allows a single SELECT, and a SQLite authorizer on the server refuses every action except reading.",
    ],
  },
  {
    slug: "ai-lab",
    name: "Local-model agent sandbox",
    oneLiner: "A boundary that makes it safe to let an agent run unattended on hardware you already own.",
    description:
      "Two decoupled halves on a home Ubuntu server: an open-weight MoE model served by llama.cpp at zero cost per token, and a hardened sandbox that is the actual point. The runner is treated as a security boundary, not ordinary code, so an agent inside it cannot reach the family NAS, a live Discord bot token, the LAN, or the internet. The sandbox holds no credentials at all, because the network boundary is the access control. It is model-agnostic: pointed at the local model today, at Claude tomorrow.",
    status: "Built and measured, deliberately never scheduled",
    tech: ["Python (stdlib, tested)", "llama.cpp", "Docker", "Tailscale"],
    numbers: ["639x faster prefill with prompt caching", "8.6 tokens/sec on CPU with no usable GPU", "0 credentials inside the sandbox"],
    tags: ["agentic-ai"],
    detail: [
      "Every performance number was measured on the actual box rather than estimated, and one widely-repeated claim about MoE prefill collapsing on CPU did not survive the measurement.",
      "The architecture choice falls out of the hardware: token generation is memory-bandwidth-bound, so a mixture-of-experts model reads only its active experts and runs roughly as fast as a model a fifth its size.",
      "Every change to the boundary needs a matching test, and the deploy script refuses to ship with failing tests. A containment check runs after anything touches mounts or networking.",
      "It has no cron, no timer, and no scheduled task on purpose. Nothing here fires unattended without Eric saying so first.",
    ],
  },
  {
    slug: "ucp-probe",
    name: "Agentic-commerce conformance prober",
    oneLiner: "Checks whether a store's machine-readable storefront is actually valid, before a shopping agent trips over it.",
    description:
      "UCP is the emerging standard for telling AI shopping agents what a store sells and how to buy it. This tool fetches a shop's published profile, validates it against the official schemas, probes the MCP endpoint that profile declares, and prints a conformance report. Point it at a list of domains and it emits a dataset instead. The transport probe is read-only by construction: it sends a tool listing and nothing else, never builds a cart, never touches checkout.",
    status: "v0.2, with a live health monitor on a 15-minute cron",
    tech: ["Python (tested)", "JSON Schema", "MCP", "Cloudflare Workers"],
    numbers: ["246 tests", "19 storefronts surveyed in August 2026, 14 serving a valid profile", "all 14 still on an endpoint due to be switched off that month"],
    tags: ["agentic-ai", "data", "live"],
    parts: [
      { name: "profile validator", note: "checks both business and agent profiles against the official schemas, vendored and dated" },
      { name: "transport probe", note: "read-only MCP check: lists tools, never calls one" },
      { name: "migration diff", note: "compares the legacy endpoint against the new one to show exactly what the cutover breaks" },
      { name: "agent-profile monitor", note: "Worker cron every 15 minutes; alerts if the published profile stops being valid JSON" },
    ],
    detail: [
      "The survey produced a finding worth the build: on 2026-08-08, every conformant store checked was still serving a legacy endpoint due to be switched off on 2026-08-31, and one of its tools had no equivalent in the new protocol at all.",
      "The monitor exists because merchants re-fetch that profile on roughly every tool call, so a malformed profile fails the whole shopping session rather than degrading gracefully.",
      "The prober claims no agent identity on the wire. A call that acts on a store has to name its calling agent, so it only lists tools and never makes one.",
    ],
  },
  {
    slug: "data-explorer",
    name: "Sports data platform",
    oneLiner: "Local multi-sport SQLite databases built to answer any sports question in plain English.",
    description:
      "Normalized databases for the NBA, NFL, NHL, and PGA, with a generated schema map and a read-only analyst agent that turns a plain-English question into validated SQL and checks the answer against a known fact. A separate daily ingestion service on a home server writes the canonical NBA, NFL, NHL and MLB databases; this repo queries them and keeps scrapers for local builds.",
    status: "Complete and in daily use",
    tech: ["Python", "SQLite", "Claude Code subagent", "nba_api", "nflverse"],
    numbers: ["7M-row golf holes table", "NBA box scores 1946-present", "NFL 1999-present", "NHL 1997-present"],
    tags: ["data", "agentic-ai"],
    parts: [
      { name: "NBA", note: "box scores 1946-present via nba_api" },
      { name: "NFL", note: "1999-present via nflverse" },
      { name: "NHL", note: "game index 1997-present from the NHL web API" },
      { name: "Golf", note: "every PGA Tour event 2005-2026, majors to 1960, 7M-row holes table" },
      { name: "sports-analyst agent", note: "reads the schema map, opens each database read-only, and validates against a known fact before it answers" },
      { name: "sports-crons", note: "the write path: daily containerized ingestion on the home server, the only writer to the canonical NBA, NFL, NHL and MLB DBs" },
      { name: "podcasts", note: "RSS to transcript to SQLite full-text search, so spoken-word sources are queryable the same way" },
      { name: "Data Lab", note: "the public read surface at datalab.ericbackman.com" },
    ],
    detail: [
      "The canonical databases have one writer on purpose: the ingestion container writes the daily leagues, and everything else queries them read-only.",
      "Answers are validated against a known fact before they're trusted; the convention is documented per sport.",
    ],
  },
  {
    slug: "job-hunt",
    name: "Job-hunt operating system",
    oneLiner: "The job search itself, run as an agentic system.",
    description:
      "A watcher checks the career boards of 6 target companies every Monday and Thursday, diffing postings by ATS id, with an independent liveness watchdog that alerts if the watcher goes stale. It swept 33 boards and 6 aggregators daily until December 2026, when the search was narrowed. A reconciler agent reads Gmail and keeps the application tracker honest. A fresh-context reviewer agent audits every resume against a checklist distilled from a post-mortem of 4 fast rejections.",
    status: "Live, twice-weekly scheduled check plus watchdog",
    tech: ["Node.js", "Claude subagents", "ATS JSON APIs", "Gmail"],
    numbers: ["6 target companies checked twice a week", "4 purpose-built subagents"],
    tags: ["agentic-ai", "automated"],
    parts: [
      { name: "role-scout", note: "sources roles and live-verifies each posting against the ATS JSON API" },
      { name: "tracker-reconciler", note: "reads Gmail, classifies confirmations and rejections, keeps the tracker honest" },
      { name: "resume-tailor", note: "re-angles bullets to what a role actually screens for" },
      { name: "voice-ats-reviewer", note: "fresh-context gate: voice + ATS check before any PDF renders" },
      { name: "jobs watch", note: "Monday and Thursday check of 6 company boards, diffing on stable ATS posting ids" },
      { name: "liveness watchdog", note: "independent daily check that alerts if the watcher goes stale" },
    ],
    detail: [
      "The watchdog exists because the watcher exits 0 whether it found nothing or died, so a dead sweep and a quiet job market look identical in git history. It keys off a freshness marker instead, and runs on a different scheduler than the thing it watches.",
    ],
  },
  {
    slug: "newsletter",
    name: "Self-writing engineering newsletter",
    oneLiner: "A weekly newsletter that reads his AI's work logs and writes itself.",
    description:
      "Reads the week's Claude Code session transcripts and git history across the workspace, ranks projects with a weighted score, generates charts, and writes a 'here's what I built' issue. Transcript parsing is pure Python, and in the scheduled run the model sees a digest rather than the transcripts.",
    status: "Weekly scheduled job",
    tech: ["Python", "Anthropic API"],
    numbers: ["10 to 140 KB digest per run"],
    tags: ["agentic-ai", "automated"],
    detail: [
      "An intervention by Eric counts for more than a commit in the ranking, and the file count is capped so one churny session can't dominate.",
      "In the scheduled run a shared redaction module scrubs secrets and PII from the digest.",
    ],
  },
  {
    slug: "frm-study",
    name: "FRM Level 1 study system",
    oneLiner: "A zero-inference personal tutor for the FRM Part I exam.",
    description:
      "Fully static exam-prep platform built on evidence-based learning: retrieval practice, FSRS-4.5 spaced repetition per question, interleaving, adaptive sampling by exam weight and per-book weakness, and blueprint-weighted timed mocks. Content was AI-authored under a validating build script; the served site makes zero API calls.",
    status: "Live at frm.ericbackman.com, private behind Cloudflare Access (it is his own study tool)",
    tech: ["Python build", "static HTML/JS", "vendored KaTeX", "Cloudflare Pages"],
    numbers: ["501 questions across 12 banks", "60 textbook-chapter note sets"],
    tags: ["web", "live"],
  },
  {
    slug: "dive-map",
    name: "Interactive dive map",
    oneLiner: "A world map of every scuba dive Eric has logged.",
    description:
      "Interactive map with pins, dive metadata (depth, date, type, highlights, rating), trip grouping, and video embeds, all rendered from a structured JSON schema with no build step.",
    status: "Live at dives.ericbackman.com and GitHub Pages",
    tech: ["Leaflet.js", "JavaScript", "JSON", "GitHub Actions"],
    numbers: ["147 dives across 20 trips (counted from the data file)"],
    tags: ["web", "live"],
    url: "https://dives.ericbackman.com",
  },
  {
    slug: "trip-videos",
    name: "Trip videos with maps",
    oneLiner: "Turns a folder of family trip photos into a video for the TV, with the route drawing itself across a map.",
    description:
      "The date and location saved in each photo set the route. Each stop opens into its photos, with where and when beside them. A second script joins every trip into one looping world map video. It only reads the photos and makes no AI calls. The real videos are family only, so the picture here is a made-up trip.",
    status: "In use at home, private",
    tech: ["Python", "OpenCV", "Pillow", "ffmpeg", "Natural Earth"],
    numbers: ["up to 4K", "no AI calls"],
    tags: ["tool", "media"],
    image: {
      src: "/trip-map.jpg",
      width: 1120,
      height: 630,
      alt: "A dark map with a glowing route from Toronto to Percé, a drawn picture at each of six stops, and a line of dates along the bottom.",
      caption: "A made-up trip with drawn photos. Map data: Natural Earth and Tilezen.",
    },
  },
  {
    slug: "gauntlet",
    name: "Browser games",
    oneLiner: "The $15 Gauntlet, where you build a $15 team and go 16-0, and Merge Tiles, a tile game with swappable rules.",
    description:
      "The $15 Gauntlet: assemble an NBA team from a 5x5 price-tier grid with $15, then survive four boss teams. The win model is shown transparently in-game, and the difficulty contract is enforced by tests over 500 simulated grids. The template spawned MLB and NHL variants with a byte-identical RNG core. Merge Tiles is a sliding-tile game where the merge rule can be swapped, so one engine teaches different number sets.",
    status: "Live at 15.ericbackman.com (plus MLB and NHL variants) and 2048.ericbackman.com",
    tech: ["TypeScript", "React", "vitest"],
    numbers: ["500-grid simulated difficulty contract", "3 sport variants from 1 template", "3 merge rules in one engine"],
    tags: ["web", "live"],
    url: "https://15.ericbackman.com",
    parts: [
      { name: "NBA", note: "the original: 4 boss teams, transparent win model shown in-game", url: "https://15.ericbackman.com" },
      { name: "MLB", note: "Perfect October variant", url: "https://october.ericbackman.com" },
      { name: "NHL", note: "Perfect Spring variant", url: "https://cup.ericbackman.com" },
      { name: "Merge Tiles", note: "combine tiles by adding, multiplying or Fibonacci neighbours", url: "https://2048.ericbackman.com" },
    ],
  },
  {
    slug: "discord-bots",
    name: "Discord bot fleet",
    oneLiner: "A canonical Worker bot template cloned into picks and clan bots.",
    description:
      "Serverless Discord bots on Cloudflare Workers: a daily sports picks league (NBA/NHL/MLB/NFL), a sumo variant, and an OSRS clan tracker (public repo). One canonical template; fixes land there first and sweep the clones, each carrying a birthmark comment naming its source. Ed25519-verified interactions, D1 storage, idempotent scheduled runs.",
    status: "Live bots, scheduled crons",
    tech: ["TypeScript", "Cloudflare Workers + D1", "Discord interactions", "vitest"],
    numbers: ["3 live bots from 1 canonical template (checked 2026-10-30)"],
    tags: ["web", "live", "automated"],
    url: "https://github.com/ericbackman/osrs-clan-bot",
    parts: [
      { name: "picks-worker", note: "the canonical template: daily NBA/NHL/MLB/NFL picks league with tap-to-pick buttons" },
      { name: "sumo-picks", note: "honbasho league; picks lock at 15:45 JST, upsets score extra" },
      { name: "osrs-clan-bot", note: "clan XP/boss/drop race tracker, public repo", url: "https://github.com/ericbackman/osrs-clan-bot" },
    ],
    detail: [
      "The reuse discipline is the point: a fix to the shared REST layer landed at the canonical home and was swept to every clone in one audited pass, catching two bots whose error handling had silently drifted.",
    ],
  },
  {
    slug: "life-tracker",
    name: "Life Tracker, MCP server + personal data platform",
    oneLiner: "Personal data platform with an MCP server exposing read-only query tools to Claude.",
    description:
      "Food, diary, tasks, health, and media land in one flexible table, served by a Cloudflare Worker with a SQLite-backed Durable Object as the system of record and sensitive entries encrypted at rest. A read-only FastMCP server gives Claude 5 query tools over the live tracker through the Worker's export API, with a server-side gate excluding sensitive entries by default.",
    status: "Complete, in personal use",
    tech: ["Cloudflare Workers", "Durable Objects", "SQLite", "FastMCP"],
    numbers: ["5 read-only MCP query tools"],
    tags: ["agentic-ai", "data"],
  },
];

export const WORKSPACE = {
  headline:
    "An agentic workspace where Claude Code operates with real responsibility behind engineered guardrails.",
  stats: [
    "73 repositories with substantial history (10+ commits), 61 of them active in the last 30 days. 107 sit on disk in total; the rest are experiments and dead ends, counted honestly.",
    "4,186 commits across the workspace so far in 2026",
    "54 hostnames under ericbackman.com: 15 public, 38 closed behind Cloudflare Access, 1 redirect",
    "1,324 logged agent sessions across 104 projects: 160,337 tool calls and 34,537 files changed, with the 157 rated sessions trust-scored",
    "44 custom subagents across the workspace (19 global, 25 project-level), each with a narrow job and scoped tools",
    "363 memory files across 24 projects, carrying corrections between sessions (counted 2026-12-20)",
    "59 operational playbooks, one per live or scheduled system",
    "37 scheduled Windows jobs, every one through the same retry/log/alert wrapper, plus 16 timers on an always-on home server (counted 2026-12-20)",
    "5 MCP servers built: YouTube operations, sports databases (since retired), personal data platform, this resume, and the home server",
  ],
  principles: [
    "Silent wrong behavior is the enemy: a missing credential stops the run on the spot, every external call gets a timeout and retry, no bare exception handlers, no fallback defaults that hide the real error.",
    "Model tiering as org design: Sonnet executes playbooks, Opus changes playbooks, Eric decides what may go public.",
    "Fresh-context review before anything ships, because an author is blind to its own tells.",
    "Rule of two: the second time a pattern is built in a different repo, it is promoted to one canonical home with a tracked consumer list. Clones carry a birthmark comment naming their source.",
    "Auto-commit hooks stage tracked files only, so a stray secret can never land in git. A leak scanner runs before every commit.",
    "Trust is measured, not assumed: a dashboard scores each rated session 0-100 on how far it ran unattended, and a needed human correction caps it at 60.",
    "Numbers come from data files, not READMEs: READMEs drift, data doesn't.",
  ],
};

export const BMO_WORK = {
  role: "Senior Analyst, Market Risk (Data Scientist), Aug 2025 to present",
  headline:
    "Built the daily Python pipeline, the web app and the conversational AI agent behind FRTB (Fundamental Review of the Trading Book) regulatory capital investigations. Risk analysts now get answers in under 15 minutes that used to take 2 days, and the daily analytics run the trading desks depend on went from 5.5 hours to 1.5 hours, so the desks get forecasting numbers early enough to act on them.",
  detail: [
    "Built the Python pipeline that pulls the raw risk data and runs the regulatory capital calculations every working day, once the upstream taxonomy job finishes.",
    "Built the web app analysts use to monitor each run. It serves the results through APIs and is becoming their primary view.",
    "Built a conversational AI agent on top that 5+ analysts use instead of building spreadsheets. It calls the web app's APIs, a read-only file fetcher, SQL and a Jupyter notebook toolset, and keeps memory across turns.",
    "Every agent answer is graded automatically against a custom rubric: correctness, clarity, brevity, timing and cost. An orchestrator agent hands each answer to evaluation agents as the final step, and every run and grade is logged.",
    "A failed answer is escalated to a more expensive model when that is likely to fix it, and otherwise handed to the analyst with an explanation. The blocking checks run early in the pipeline, so a bad run stops before it wastes time.",
    "The agents run on GPT and Claude Opus models, driven through GitHub Copilot in VS Code.",
    "Cut the daily analytics run the trading desks depend on from 5.5 hours to 1.5 hours by rewriting slow legacy code.",
    "Partners directly with risk analysts, turning manual Excel and data-cleaning processes into automated workflows.",
  ],
  context:
    "This is agentic AI inside a regulated bank: every answer is graded, and a human analyst is the fallback when the agent fails.",
};

export interface ExperienceEntry {
  org: string;
  role: string;
  period: string;
  // Omitted when the location has not been confirmed.
  where?: string;
  note: string;
}

export const EXPERIENCE: ExperienceEntry[] = [
  {
    org: "BMO (Bank of Montreal)",
    role: "Senior Analyst, Market Risk (Data Scientist)",
    period: "Aug 2025 to present",
    where: "Toronto",
    note: "Daily Python pipeline, web app and conversational AI agent for FRTB SA regulatory capital investigations. Cut analyst investigation time from 2 days to under 15 minutes, and the daily analytics run the trading desks depend on from 5.5 hours to 1.5 hours. Ask the get_bmo_work tool for detail.",
  },
  {
    org: "Mathnasium",
    role: "Mathematics Instructor",
    period: "Nov 2024 to Jul 2025",
    note: "Tutored students in grades 1 to 11.",
  },
  {
    org: "Ecobee",
    role: "Data Scientist",
    period: "May 2021 to Jul 2022",
    where: "Toronto",
    note: "Validated the air-quality sensor for the next-generation smart thermostat, ran field trials of a Model Predictive Control thermal controller, and retrained the smart security model, improving accuracy by 6%.",
  },
  {
    org: "Smile CDR",
    role: "Junior Backend Developer",
    period: "Nov 2020 to May 2021",
    where: "Toronto",
    note: "Built FHIR-compliant healthcare data mapping APIs in Java and Spring Boot.",
  },
  {
    org: "Ecobee",
    role: "Data Science and Embedded QA internships",
    period: "2018 to 2019",
    where: "Toronto",
    note: "15-month professional internship. Helped build an experimentation platform deploying C++ A/B tests to thermostats in the field, cutting the firmware release cycle to every 2 weeks.",
  },
  {
    org: "TD (Toronto-Dominion Bank)",
    role: "Summer Intern, EasyWeb",
    period: "May to Aug 2016 and May to Aug 2017",
    note: "Worked two summers on the product team for EasyWeb, the consumer web banking platform.",
  },
];

export const EDUCATION = {
  school: "Queen's University",
  degree: "B.A.Sc. in Applied Mathematics and Computer Engineering",
  period: "2015 to 2020",
  notes: ["Graduated with Honours, 3.77 GPA", "Bilingual: English and French"],
};

export const SKILLS = {
  languages: ["Python (primary)", "SQL", "TypeScript/JavaScript", "Java", "Bash", "PowerShell"],
  ai: [
    "Claude Code: custom skills, hooks, subagents, worktree workflows",
    "Claude API and SDK: LLM pipelines, prompt design, evaluation",
    "MCP: server design and tool interfaces (FastMCP, and this hand-rolled server)",
    "Multi-agent orchestration with human-review gates",
    "Conversational agents with tool use and memory; automatic rubric-graded evals, model escalation and human handoff",
    "GPT and Claude Opus models; GitHub Copilot agents in VS Code",
  ],
  data: ["BigQuery", "Apache Beam / Dataflow", "Airflow", "PostgreSQL", "SQLite", "DuckDB", "Docker", "pandas"],
  cloud: ["GCP (Cloud Functions, Pub/Sub, Cloud Storage)", "Cloudflare (Workers, Pages, Access, D1, Durable Objects)"],
  domain: ["FRTB SA, VaR, CCR, Basel III / OSFI CAR", "FHIR healthcare interoperability", "IoT sensor validation"],
};

export const GAPS = [
  "His cloud is GCP and Cloudflare, not AWS or Azure.",
  "His agent stack is Claude Code and MCP, not LangGraph or LangChain.",
  "He hasn't run Spark.",
  "He hasn't fine-tuned large language models; his work with them is orchestration, evaluation, and productionizing.",
  "Full-time industry tenure: 6 months backend at Smile CDR, 14 months data science at Ecobee, and BMO since Aug 2025, plus a 15-month Ecobee internship and two summer internships at TD before those.",
];

// The timeline, one track per question. Dates are git first-commits (verified 2026-07-29;
// August events verified against commit logs 2026-08-19; games, vision, drone and
// December events 2026-12-30);
// layout hints (row/anchor) are hand-placed to avoid label collisions in the
// landing-page SVG. get_timeline serves the same data as text.
export interface TimelineEvent {
  date: string;
  label: string;
  row: "above" | "below" | "below2";
  anchor?: "end";
}

export interface TimelineTrack {
  key: string;
  name: string;
  question: string;
  events: TimelineEvent[];
}

export const TIMELINE: TimelineTrack[] = [
  {
    key: "sports",
    name: "Sports data",
    question: "Can Claude answer a sports question from a real database?",
    events: [
      { date: "2026-02-23", label: "Sports DBs", row: "above" },
      { date: "2026-09-14", label: "Four leagues, updated daily", row: "below" },
    ],
  },
  {
    key: "dive",
    name: "Dive and drone footage",
    question: "Can Claude edit dive and drone footage? Find the good clips? Caption them? Post them?",
    events: [
      { date: "2026-05-22", label: "Dive map", row: "above" },
      { date: "2026-06-05", label: "Shorts channel live", row: "below" },
      { date: "2026-07-14", label: "Sleep format greenlit", row: "above" },
      { date: "2026-09-02", label: "Drone archive", row: "below" },
      { date: "2026-11-30", label: "Drone footage map", row: "above" },
    ],
  },
  {
    key: "bots",
    name: "Discord bots",
    question: "Can Claude resurrect a dead Discord music bot?",
    events: [
      { date: "2026-06-10", label: "Groovy reborn", row: "above" },
      { date: "2026-06-12", label: "Picks league, first Worker", row: "below" },
      { date: "2026-07-18", label: "Bot fleet", row: "above" },
      { date: "2026-08-13", label: "Picks hub", row: "below" },
      { date: "2026-10-21", label: "Family picks site", row: "above" },
      { date: "2026-10-30", label: "Picks bot released", row: "below" },
    ],
  },
  {
    key: "cloudflare",
    name: "Cloudflare",
    question: "How much of the stack can move to the edge?",
    events: [
      { date: "2026-05-31", label: "First Pages sites", row: "above" },
      { date: "2026-06-12", label: "First Worker + D1", row: "below" },
      { date: "2026-06-28", label: "Durable Objects + Access", row: "below2" },
      { date: "2026-07-28", label: "Worker apex", row: "above" },
      { date: "2026-08-19", label: "Live draft rooms", row: "below" },
    ],
  },
  {
    key: "photos",
    name: "Family photos",
    question: "Can Gemini vision clean up 10 years of photo backups?",
    events: [
      { date: "2026-05-24", label: "Travels site", row: "above" },
      { date: "2026-07-01", label: "Deduped library", row: "below" },
      { date: "2026-07-02", label: "Photo map", row: "above" },
      { date: "2026-08-14", label: "Trip galleries", row: "below2" },
      { date: "2026-12-26", label: "Trip videos with maps", row: "above" },
    ],
  },
  {
    key: "games",
    name: "Games",
    question: "Can Claude build a game people want to replay?",
    events: [
      { date: "2026-06-10", label: "$15 Gauntlet", row: "above" },
      { date: "2026-06-26", label: "Merge Tiles", row: "below" },
      { date: "2026-07-05", label: "Dice Trays", row: "above" },
      { date: "2026-08-25", label: "Downhill crash game", row: "below" },
      { date: "2026-10-25", label: "Farm game", row: "above" },
    ],
  },
  {
    key: "vision",
    name: "Computer vision",
    question: "Can it find the right moment in hours of video, with no paid API?",
    events: [
      { date: "2026-07-01", label: "Soccer player tracking", row: "above" },
      { date: "2026-07-28", label: "Clip Scout", row: "below" },
      { date: "2026-08-29", label: "Local photo search", row: "above" },
      { date: "2026-12-28", label: "Killfeed Clipper", row: "above" },
    ],
  },
  {
    key: "agents",
    name: "Agents & meta",
    question: "Can I trust what Claude does unattended?",
    events: [
      { date: "2026-05-15", label: "Session logger", row: "above" },
      { date: "2026-06-02", label: "Newsletter", row: "below" },
      { date: "2026-07-01", label: "Trust dashboard", row: "above" },
      { date: "2026-08-03", label: "Local-model lab", row: "below" },
      { date: "2026-09-11", label: "Standing ops agent", row: "above" },
      { date: "2026-10-25", label: "Legal review gate", row: "below" },
      { date: "2026-12-21", label: "Home server MCP", row: "above" },
    ],
  },
  {
    key: "jobhunt",
    name: "Job hunt",
    question: "Can the job search run as a system too?",
    events: [
      { date: "2026-05-08", label: "Job-hunt ops", row: "above" },
      { date: "2026-06-27", label: "Rejection audit", row: "below" },
      { date: "2026-07-28", label: "MCP resume live", row: "above" },
      { date: "2026-08-16", label: "Workday watch", row: "below" },
    ],
  },
];

const COUNT_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];

/** The number of tracks as a word, computed so the heading cannot drift. */
export const TIMELINE_COUNT = COUNT_WORDS[TIMELINE.length] ?? String(TIMELINE.length);

/** Days from the first event on the timeline to the last, computed so it cannot drift. */
export const TIMELINE_DAYS = (() => {
  const all = TIMELINE.flatMap((t) => t.events.map((e) => Date.parse(e.date)));
  return Math.round((Math.max(...all) - Math.min(...all)) / 86400000);
})();

export const TIMELINE_INTRO =
  "Outside a portfolio page from 2017 and one archived stats folder, every repository in the workspace has a first commit on or after 2026-02-23. First sports database to this server: 155 days. First commit to the latest event on this timeline: " + String(TIMELINE_DAYS) + " days.";

// Featured on the landing page. All shot by Eric, all cut/uploaded/scheduled
// by the studio pipeline. Thumbnails come from i.ytimg.com; tiles link out
// (embedding is currently disabled channel-wide on upload).
export const FEATURED_VIDEOS: Array<{ id: string; title: string; kind: "short" | "video" }> = [
  { id: "H4rfOjeriYw", title: "A reef shark on patrol", kind: "short" },
  { id: "rQEQ_G0qAZs", title: "The pod just kept coming", kind: "short" },
  { id: "TeZknVfAYkw", title: "Gliding with a manta ray", kind: "short" },
  { id: "Y-ruH0Ox7-k", title: "A wall of barracuda", kind: "short" },
  { id: "6OzOIoT4ewA", title: "Swimming with dolphins in 4K", kind: "video" },
];

export const META = {
  what: "This server is Eric's resume, published as a Model Context Protocol server so AI assistants can query it directly.",
  why: "A resume can claim anything. This one is built as evidence: it is served by an MCP server Eric built, its narrative was written by the AI he works with every day, and every number in it was pulled from the workspace it describes.",
  how: "Hand-rolled JSON-RPC over Streamable HTTP on a Cloudflare Worker. No runtime dependencies. Stateless. The content lives in one typed data module.",
  written: "2026-12-30",
};
