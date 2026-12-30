// Human-facing landing page + llms.txt. All page HTML is generated at module
// scope from the same typed data the MCP tools serve, so page and tools can't
// drift. Client JS builds DOM via createElement/textContent only — no
// innerHTML with dynamic content, matching the workspace house rule.
//
// The look is taken from Eric's diving: his own footage opens the page, the water
// gets deeper as you scroll, and the one accent is dive-flag red. See PLAYBOOK.md.

import {
  PROFILE, META, PROJECTS, WORKSPACE, FEATURED_VIDEOS, TIMELINE, TIMELINE_COUNT, TIMELINE_DAYS,
  CHANNEL, REVIEW_LOOP, BMO_WORK, EXPERIENCE, EDUCATION, type LoopActor, type Project,
} from "./resume-data";
import { buildServerSpec, HIGHLIGHT_SLUGS, shortDate } from "./tools";

const MCP_URL = "https://ai.ericbackman.com/mcp";
const SPEC = buildServerSpec("0.0.0");

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ---- server-rendered fragments -------------------------------------------

// Verified against the workspace on 2026-12-30, same pass as resume-data.ts.
// Keep these in step with WORKSPACE.stats — they are the short form of it.
const STATS: Array<{ value: string; label: string }> = [
  { value: "4,186", label: "commits in 2026" },
  { value: "1,324", label: "agent sessions logged" },
  { value: "59", label: "playbooks" },
  { value: "5", label: "MCP servers built" },
];

const statsHtml = STATS.map(
  (s) => `<div><dt>${escapeHtml(s.label)}</dt><dd>${escapeHtml(s.value)}</dd></div>`,
).join("\n");

const bmoHtml = BMO_WORK.detail
  .map((d) => `<li>${escapeHtml(d)}</li>`)
  .join("\n");

const [CURRENT_JOB, ...EARLIER_JOBS] = EXPERIENCE;
if (!CURRENT_JOB) throw new Error("EXPERIENCE is empty");

const jobsHtml = [
  ...EARLIER_JOBS.map((e) => ({ title: e.org, sub: e.role, period: e.period })),
  { title: EDUCATION.school, sub: EDUCATION.degree, period: EDUCATION.period },
]
  .map(
    (j) => `<li><span class="when">${escapeHtml(j.period)}</span>
  <h3>${escapeHtml(j.title)}</h3><p>${escapeHtml(j.sub)}</p></li>`,
  )
  .join("\n");

type StatusKind = "live" | "scheduled" | "complete";

function statusKind(p: Project): StatusKind {
  if (p.tags.includes("live")) return "live";
  if (p.tags.includes("automated")) return "scheduled";
  return "complete";
}

const STATUS_LABEL: Record<StatusKind, string> = {
  live: "Live",
  scheduled: "Runs on a schedule",
  complete: "Complete",
};

function pictureHtml(p: Project): string {
  if (p.image === undefined) return "";
  const { src, width, height, alt, caption } = p.image;
  return `<figure class="shot"><img src="${escapeHtml(src)}" width="${String(width)}" height="${String(height)}" alt="${escapeHtml(alt)}" loading="lazy"><figcaption>${escapeHtml(caption)}</figcaption></figure>`;
}

function projectHtml(p: Project): string {
  const kind = statusKind(p);
  const parts = (p.parts ?? [])
    .map((part) => `<li><strong>${escapeHtml(part.name)}</strong> ${escapeHtml(part.note)}</li>`)
    .join("");
  const link =
    p.url !== undefined
      ? `<a href="${escapeHtml(p.url)}" target="_blank" rel="noopener" aria-label="Open ${escapeHtml(p.name)}">Open it</a>`
      : "";
  return `<article class="card" data-slug="${escapeHtml(p.slug)}">
  <div class="card-name"><h3>${escapeHtml(p.name)}</h3><p class="status status-${kind}">${STATUS_LABEL[kind]}</p></div>
  <div class="card-body">
    <p class="one">${escapeHtml(p.oneLiner)}</p>
    ${pictureHtml(p)}
    <details><summary>More</summary>
      <p>${escapeHtml(p.description)}</p>
      ${parts === "" ? "" : `<ul>${parts}</ul>`}
      <p><strong>${escapeHtml(p.numbers.join(", "))}</strong></p>
      <p class="tech">${escapeHtml(p.tech.join(", "))}</p>
    </details>
  </div>
  ${link}
</article>`;
}

// The diagram is real text in an ordered list, so a screen reader or a crawler
// gets the same six steps in order. Only the arrows are drawn in CSS.
const LOOP_ACTOR_LABEL: Record<LoopActor, string> = {
  check: "safety check",
  agent: "Claude agent",
  me: "me",
  output: "",
};

function reviewLoopHtml(): string {
  const steps = REVIEW_LOOP.steps
    .map((s, i) => {
      const actor = LOOP_ACTOR_LABEL[s.actor];
      const who = actor === "" ? "" : `<span class="loop-who">${escapeHtml(actor)}</span>`;
      return `<li class="loop-step loop-${s.actor}">
      <div class="loop-top"><span>${i + 1} · ${escapeHtml(s.verb)}</span>${who}</div>
      <strong>${escapeHtml(s.title)}</strong>
    </li>`;
    })
    .join("\n    ");
  // The diagram shows titles only; the detail is folded underneath it.
  const stepNotes = { title: "Each step", items: REVIEW_LOOP.steps };
  const panels = [stepNotes, ...REVIEW_LOOP.panels]
    .map((panel) => {
      const items = panel.items
        .map((it) => `<li><strong>${escapeHtml(it.title)}</strong><p>${escapeHtml(it.note)}</p></li>`)
        .join("");
      return `<div class="loop-panel"><h4>${escapeHtml(panel.title)}</h4><ul>${items}</ul></div>`;
    })
    .join("\n    ");
  return `<figure class="loop" id="sunday-loop" aria-labelledby="loop-title">
  <figcaption>
    <h3 id="loop-title">${escapeHtml(REVIEW_LOOP.title)}</h3>
  </figcaption>
  <ol class="loop-steps" role="list">
    ${steps}
  </ol>
  <details><summary>How the loop works</summary>
  <p>${escapeHtml(REVIEW_LOOP.intro)} ${escapeHtml(REVIEW_LOOP.repeat)}</p>
  <div class="loop-panels">
    ${panels}
  </div>
  </details>
</figure>`;
}

function projectRows(list: Project[]): string {
  return list
    .map((p) => (p.slug === REVIEW_LOOP.slug ? `${projectHtml(p)}\n${reviewLoopHtml()}` : projectHtml(p)))
    .join("\n");
}

// The same highlights the server's own brief leads with, in Eric's order; the rest are folded.
const FEATURED = HIGHLIGHT_SLUGS.map((slug) => {
  const project = PROJECTS.find((p) => p.slug === slug);
  if (project === undefined) throw new Error(`landing: no project with slug ${slug}`);
  return project;
});
const OTHERS = PROJECTS.filter((p) => !HIGHLIGHT_SLUGS.includes(p.slug));

// A few of the server's tools, phrased as the question a person would ask. The
// first one is open when the panel scrolls into view.
const TOOL_QUESTIONS: Record<string, string> = {
  show_dive_footage: "Can I see the dolphins?",
  get_bmo_work: "What does he do at BMO?",
  get_skills_and_gaps: "What hasn't he done?",
  list_projects: "What has he built?",
  get_contact: "How do I reach him?",
};

const questionsHtml = Object.entries(TOOL_QUESTIONS)
  .map(([name, question], i) => {
    if (!SPEC.tools.some((t) => t.name === name)) throw new Error(`landing: unknown tool ${name}`);
    return `<button type="button" data-tool="${escapeHtml(name)}" aria-pressed="${i === 0 ? "true" : "false"}">${escapeHtml(question)}</button>`;
  })
  .join("\n");

// ---- timeline: an SVG chart when there is room, a list on a phone ----------

const TL_W = 1240;
const TL_X0 = 330;
const TL_X1 = 1200;
const TL_EPOCH = Date.UTC(2026, 1, 1); // Feb 1, 2026
const TL_SPAN_DAYS = 334; // Feb 1 2026 -> Jan 1 2027
const TL_CHAR_PX = 7.4; // Archivo at 14px, measured wide on purpose

function tlX(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  const days = (Date.UTC(y ?? 2026, (m ?? 1) - 1, d ?? 1) - TL_EPOCH) / 86400000;
  return Math.round(TL_X0 + (days * (TL_X1 - TL_X0)) / TL_SPAN_DAYS);
}

/** Greedy word wrap, for SVG text, which has none of its own. */
function wrap(text: string, max: number): string[] {
  const lines: string[] = [];
  for (const word of text.split(" ")) {
    const last = lines[lines.length - 1];
    if (last !== undefined && last.length + 1 + word.length <= max) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

function buildTimelineSvg(): string {
  const laneTop = 84;
  const pitch = 112;
  const bottom = laneTop + (TIMELINE.length - 1) * pitch + 50;
  const parts: string[] = [
    `<svg viewBox="0 0 ${TL_W} ${bottom + 6}" role="img" aria-label="Timeline of ${TIMELINE_COUNT} questions, February to December 2026">`,
  ];
  ["Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].forEach((label, m) => {
    const x = tlX(`2026-${String(m + 2).padStart(2, "0")}-01`);
    parts.push(
      `<line class="tl-month" x1="${x}" y1="28" x2="${x}" y2="${bottom}"/>`,
      `<text class="tl-dim" x="${x}" y="16" text-anchor="middle">${label}</text>`,
    );
  });
  TIMELINE.forEach((track, i) => {
    const y = laneTop + i * pitch;
    parts.push(`<text class="tl-name" x="0" y="${y - 12}">${escapeHtml(track.name)}</text>`);
    wrap(track.question, 38).forEach((line, n) => {
      parts.push(`<text class="tl-dim" x="0" y="${y + 9 + n * 18}">${escapeHtml(line)}</text>`);
    });
    parts.push(`<line class="tl-lane" x1="${TL_X0}" y1="${y}" x2="${TL_W}" y2="${y}"/>`);
    // Labels are placed by measurement, not by hand: each goes on the first row
    // where it overlaps nothing already placed on this track.
    const rows: Array<{ dy: number; taken: Array<[number, number]> }> = [
      { dy: -15, taken: [] }, { dy: 25, taken: [] }, { dy: 43, taken: [] }, { dy: -33, taken: [] },
    ];
    const marks: string[] = []; // painted last, so no leader line crosses a label
    for (const e of [...track.events].sort((a, b) => a.date.localeCompare(b.date))) {
      const x = tlX(e.date);
      const half = (`${e.label} ${shortDate(e.date)}`.length * TL_CHAR_PX) / 2 + 8;
      const cx = Math.min(Math.max(x, TL_X0 + half), TL_W - half);
      const row = rows.find((r) => r.taken.every(([a, b]) => cx + half < a || cx - half > b));
      if (!row) throw new Error(`timeline: no free label row for "${e.label}" on track ${track.key}`);
      row.taken.push([cx - half, cx + half]);
      const labelY = y + row.dy;
      if (Math.abs(row.dy) > 30) {
        parts.push(`<line class="tl-lead" x1="${x}" y1="${y}" x2="${x}" y2="${row.dy > 0 ? labelY - 13 : labelY + 4}"/>`);
      }
      marks.push(
        `<circle cx="${x}" cy="${y}" r="6"/>`,
        `<text x="${cx}" y="${labelY}" text-anchor="middle">${escapeHtml(e.label)} <tspan class="tl-dim">${escapeHtml(shortDate(e.date))}</tspan></text>`,
      );
    }
    parts.push(...marks);
  });
  parts.push("</svg>");
  return parts.join("\n");
}

const timelineListHtml = TIMELINE.map(
  (t) => `<li><details><summary>${escapeHtml(t.name)}</summary><p>${escapeHtml(t.question)}</p><ul>${t.events
    .map((e) => `<li><span>${escapeHtml(shortDate(e.date))}</span> ${escapeHtml(e.label)}</li>`)
    .join("")}</ul></details></li>`,
).join("\n");

// The one wide video is already the first-screen photo, so the wall is Shorts only.
const HERO_VIDEO = FEATURED_VIDEOS.find((v) => v.kind === "video");
if (!HERO_VIDEO) throw new Error("landing: the first-screen photo needs its source video in FEATURED_VIDEOS");

const videosHtml = FEATURED_VIDEOS.filter((v) => v.kind === "short")
  .map(
    (v) => `<a href="https://www.youtube.com/shorts/${escapeHtml(v.id)}" target="_blank" rel="noopener">
  <img src="https://i.ytimg.com/vi/${escapeHtml(v.id)}/maxresdefault.jpg" alt="" loading="lazy" width="1280" height="720">
  <span>${escapeHtml(v.title)}</span>
</a>`,
  )
  .join("\n");

// ---- the page -------------------------------------------------------------

export const LANDING_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(PROFILE.name)}, ${escapeHtml(PROFILE.title)}</title>
<meta name="description" content="${escapeHtml(META.what)}">
<meta name="theme-color" content="#4a9bc4">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="apple-mobile-web-app-title" content="Eric Backman">
<link rel="preload" as="image" href="/hero.jpg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..800&display=swap" rel="stylesheet">
<style>
  /* One palette, sampled from the footage. Water gets deeper down the page. */
  :root {
    color-scheme:light;
    --shallow:#4a9bc4; --foam:#e3f0f6; --mid:#0d5680; --deep:#07334f; --abyss:#041f31;
    --ink:#04202f; --soft:#42606f; --flag:#c5201b; --white:#fff; --rule:#b9d0dc;
    --gutter:max(5vw, 18px, calc((100vw - 1240px) / 2));
  }
  * { box-sizing:border-box; min-width:0; }
  html { scroll-behavior:smooth; scroll-padding-top:20px; }
  body { margin:0; background:var(--white); color:var(--ink); font:400 17px/1.55 Archivo, "Helvetica Neue", Arial, sans-serif; overflow-x:clip; }
  h1, h2, h3, h4, p, ul, ol, dl, dd, figure { margin:0; padding:0; }
  ul, ol { list-style:none; }
  a { color:inherit; text-underline-offset:.2em; text-decoration-thickness:1px; }
  a:hover { text-decoration-thickness:3px; }
  :focus-visible { outline:3px solid currentColor; outline-offset:3px; }
  h1, h2, .stats dd { font-stretch:125%; font-weight:800; letter-spacing:-.025em; }
  h2 { font-size:clamp(29px, 4.2vw, 54px); line-height:1.04; max-width:19ch; text-wrap:balance; }
  h3 { font-size:21px; line-height:1.2; font-weight:700; }
  .lead { max-width:62ch; margin-top:18px; }
  button { font:inherit; color:inherit; cursor:pointer; }
  .band { padding:clamp(60px, 8vw, 116px) var(--gutter); }

  /* first screen */
  .hero { position:relative; min-height:min(56.25vw, 100svh); display:flex; flex-direction:column; color:var(--ink);
    background:var(--shallow) url(/hero.jpg) left 40% / cover no-repeat; padding:0 var(--gutter); }
  .top { display:flex; justify-content:flex-end; flex-wrap:wrap; gap:4px 28px; padding:20px 0; font-weight:600; }
  .top a { padding:8px 0; text-decoration:none; }
  .top a:hover { text-decoration:underline; text-decoration-thickness:3px; }
  .hero-text { margin:auto 0 auto auto; width:47%; padding:16px 0 64px; }
  h1 { font-size:clamp(50px, 7.2vw, 116px); line-height:.88; margin-left:-.04em; }
  .hero .title { font-size:clamp(19px, 1.75vw, 28px); font-weight:700; line-height:1.25; margin-top:.9em; }
  .hero .sum { margin-top:.7em; max-width:46ch; font-weight:500; }
  .acts { display:flex; flex-wrap:wrap; gap:12px 20px; align-items:center; margin-top:26px; font-weight:700; }
  .btn { background:var(--flag); color:var(--white); padding:13px 22px; text-decoration:none; }
  .btn:hover { background:var(--ink); }
  .credit { position:absolute; right:var(--gutter); width:calc(47% - var(--gutter) * .94); bottom:16px; font-size:14px; font-weight:500; }

  /* the day job, on dive-flag red */
  .bmo { position:relative; background:var(--flag); color:var(--white); overflow:hidden; }
  .bmo .what { font-size:clamp(20px, 2vw, 26px); font-weight:600; line-height:1.3; max-width:34ch; margin-top:14px; }
  .bmo .what + p { margin-top:10px; }
  .cuts { display:grid; grid-template-columns:repeat(2, minmax(0,1fr)); gap:44px 64px; margin-top:clamp(40px, 5vw, 72px); }
  .cuts > div { display:flex; flex-direction:column-reverse; justify-content:flex-end; border-top:4px solid var(--white); padding-top:20px; }
  .cuts dt { font-weight:600; margin-top:14px; }
  .cuts dd { font-stretch:125%; font-weight:800; font-size:clamp(40px, 6.2vw, 92px); line-height:.95; letter-spacing:-.035em; }
  .bmo details { margin-top:36px; }
  .bmo details li { max-width:75ch; }

  /* earlier work */
  .jobs { margin-top:40px; }
  .jobs > li { display:grid; grid-template-columns:minmax(0,4fr) minmax(0,4fr) minmax(0,5fr); gap:2px 32px; align-items:baseline; padding:16px 0; border-top:1px solid var(--rule); }
  .jobs p { color:var(--soft); }
  .when { font-weight:600; }

  /* projects */
  .work { background:var(--foam); }
  .grid { margin-top:36px; }
  .others > summary { font-size:19px; padding:22px 0; }
  .others[open] > summary { padding-bottom:26px; }
  .card { display:grid; grid-template-columns:minmax(0,5fr) minmax(0,6fr) 5em; gap:8px 40px; padding:24px 0; border-top:1px solid #9dbccb; }
  .card h3 { font-size:clamp(22px, 2.1vw, 28px); font-weight:800; line-height:1.1; text-wrap:balance; }
  .status { margin-top:10px; font-size:15px; font-weight:600; color:var(--soft); }
  .status::before { content:""; display:inline-block; width:18px; height:13px; margin-right:9px; vertical-align:-1px; border:2px solid var(--soft); }
  /* a live project flies the dive flag */
  .status-live { color:var(--ink); }
  .status-live::before { border:0; background:linear-gradient(to top right, var(--flag) 40%, var(--white) 40% 60%, var(--flag) 60%); }
  .status-scheduled::before { background:var(--soft); }
  .one { font-size:19px; line-height:1.4; }
  .shot { margin:16px 0 8px; }
  .shot img { display:block; width:100%; height:auto; }
  .shot figcaption { margin-top:6px; font-size:14px; color:var(--soft); }
  .card > a { justify-self:end; align-self:start; padding:2px 0; font-weight:700; }
  summary { cursor:pointer; padding:10px 0; font-weight:700; width:fit-content; }
  details p, details ul { margin:4px 0 14px; }
  details li { margin-top:8px; }
  .tech { color:var(--soft); }

  /* Sunday review loop. Two rows on a wide screen, the second running right to
     left so step 6 lands under step 1 and the loop closes. One column otherwise. */
  .loop { background:var(--mid); color:var(--white); padding:clamp(22px, 3.4vw, 46px); margin:6px 0 44px; }
  .loop h3 { font-size:clamp(23px, 2.5vw, 34px); font-weight:800; font-stretch:112%; line-height:1.1; }
  .loop details > p { max-width:66ch; }
  .loop strong { display:block; font-size:18px; line-height:1.3; }
  .loop-steps { display:grid; grid-template-columns:minmax(0,1fr); gap:34px; margin:28px 0 18px; }
  .loop-step { position:relative; padding:16px 18px 20px; background:var(--foam); color:var(--ink); }
  .loop-panel p { font-size:15px; line-height:1.45; margin-top:4px; }
  .loop-check { background:var(--white); }
  .loop-me { background:var(--flag); color:var(--white); }
  .loop-output { background:var(--abyss); color:var(--white); }
  .loop-top { display:flex; flex-wrap:wrap; justify-content:space-between; gap:0 10px; margin-bottom:10px; font-size:14px; font-weight:600; }
  .loop-step::after {
    content:"↓"; content:"↓" / ""; position:absolute; top:100%; left:0; right:0; height:34px;
    display:flex; align-items:center; justify-content:center; color:var(--white); font-size:20px; line-height:1;
  }
  .loop-step:last-child::after { display:none; }
  .loop-panels { display:grid; grid-template-columns:minmax(0,1fr); gap:26px; margin-top:28px; padding-top:26px; border-top:1px solid #ffffff66; }
  .loop h4 { margin:0 0 12px; font-size:18px; }
  .loop-panel ul { display:grid; gap:14px 24px; }
  .loop-panel strong { font-size:16px; }
  @media (min-width:860px) {
    .loop-steps { grid-template-columns:repeat(3, minmax(0,1fr)); gap:40px; }
    .loop-step:nth-child(4) { grid-area:2 / 3; }
    .loop-step:nth-child(5) { grid-area:2 / 2; }
    .loop-step:nth-child(6) { grid-area:2 / 1; }
    .loop-step::after { height:40px; }
    .loop-step:nth-child(1)::after, .loop-step:nth-child(2)::after {
      content:"→"; content:"→" / ""; top:0; bottom:0; left:100%; right:auto; width:40px; height:auto;
    }
    .loop-step:nth-child(4)::after, .loop-step:nth-child(5)::after {
      content:"←"; content:"←" / ""; top:0; bottom:0; left:auto; right:100%; width:40px; height:auto;
    }
    .loop-step:nth-child(6)::after { content:"↑"; content:"↑" / ""; display:flex; top:auto; bottom:100%; }
    .loop-panel ul { grid-template-columns:repeat(3, minmax(0,1fr)); }
  }

  /* timeline */
  .time { background:var(--mid); color:var(--white); }
  .tl-chart { margin-top:48px; }
  .tl-chart svg { display:block; width:100%; height:auto; font-size:14px; fill:var(--white); overflow:visible; }
  .tl-chart line { stroke:var(--white); }
  .tl-chart text { paint-order:stroke; stroke:var(--mid); stroke-width:5px; stroke-linejoin:round; }
  .tl-month { opacity:.16; }
  .tl-lane { opacity:.7; stroke-width:2; }
  .tl-lead { opacity:.5; }
  .tl-name { font-size:19px; font-weight:700; }
  .tl-dim { fill:#c5e0ee; }
  .tl-list { display:none; margin-top:34px; }
  .tl-list > li { padding:6px 0; border-top:1px solid #ffffff55; }
  .tl-list p { color:#c5e0ee; margin:4px 0 12px; }
  .tl-list li li { display:grid; grid-template-columns:4.6em minmax(0,1fr); padding:3px 0; }
  .tl-list span { color:#c5e0ee; }
  .stats { display:grid; grid-template-columns:repeat(4, minmax(0,auto)); justify-content:space-between; gap:28px 32px; margin-top:60px; padding-top:32px; border-top:2px solid var(--white); }
  .stats div { display:flex; flex-direction:column-reverse; justify-content:flex-end; }
  .stats dt { font-size:15px; line-height:1.35; max-width:18ch; margin-top:8px; }
  .stats dd { font-size:clamp(34px, 4.6vw, 64px); line-height:1; }
  .checked { margin-top:28px; font-size:15px; color:#c5e0ee; }

  /* videos */
  .watch { background:var(--deep); color:var(--white); }
  .vids { display:grid; grid-template-columns:repeat(4, minmax(0,1fr)); gap:18px; margin-top:44px; align-items:start; }
  .vids a { text-decoration:none; font-weight:600; }
  .vids img { display:block; width:100%; height:auto; aspect-ratio:9/16; object-fit:cover; }
  .vids span { display:block; margin-top:12px; }
  .vids a:hover span { text-decoration:underline; text-decoration-thickness:3px; }
  .more { margin-top:32px; }

  /* ask the server */
  .ask-grid { display:grid; grid-template-columns:minmax(0,4fr) minmax(0,8fr); gap:28px 48px; margin-top:44px; }
  .ask-q { display:flex; flex-direction:column; align-items:stretch; }
  .ask-q button { text-align:left; background:none; border:0; border-top:1px solid var(--rule); padding:11px 12px; font-weight:600; }
  .ask-q button:hover { background:var(--foam); }
  .ask-q button[aria-pressed="true"] { background:var(--ink); color:var(--white); }
  .ask-a { background:var(--foam); display:flex; flex-direction:column; height:520px; }
  .wire { padding:14px 24px; font-size:14px; color:var(--soft); overflow-wrap:anywhere; border-bottom:1px solid var(--rule); }
  .out { flex:1; padding:20px 24px 28px; overflow-y:auto; font-size:16px; overflow-wrap:anywhere; }
  .out img { display:block; width:100%; max-width:520px; height:auto; margin-bottom:12px; }
  .t-h1 { font-size:23px; font-weight:800; line-height:1.2; margin-bottom:10px; }
  .t-h2 { font-size:18px; font-weight:700; margin-top:18px; }
  .t-li { position:relative; padding-left:18px; margin-top:7px; }
  .t-li::before { content:""; position:absolute; left:0; top:.62em; width:8px; height:3px; background:var(--flag); }
  .t-p { margin-top:7px; }
  .t-err { color:var(--flag); font-weight:600; }

  /* connect */
  .connect { background:var(--abyss); color:var(--white); padding-bottom:44px; }
  pre { max-width:760px; margin:18px 0 0; padding:16px 18px; overflow-x:auto; background:#0b3a55; font:14px/1.6 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
  .connect code { overflow-wrap:anywhere; font-family:ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size:.9em; }
  .connect pre code { font-size:1em; overflow-wrap:normal; }
  .connect details { margin:22px 0 14px; }
  footer { margin-top:64px; padding-top:28px; border-top:1px solid #ffffff55; display:flex; flex-wrap:wrap; gap:8px 28px; font-weight:600; }
  footer a, footer span { padding:6px 0; }
  footer span { margin-right:auto; }

  @media (max-width:860px) {
    .hero { min-height:0; background-size:auto 74vw; background-position:14% 0; }
    .top { justify-content:flex-start; gap:0 20px; padding:10px 0; font-size:16px; }
    .hero::before { content:""; position:absolute; inset:calc(74vw - 90px) 0 auto; height:92px; background:linear-gradient(#4a9bc400, var(--shallow)); }
    .hero-text { position:relative; width:100%; margin:0; padding:calc(74vw - 62px) 0 34px; }
    h1 { font-size:clamp(50px, 14.6vw, 120px); }
    .acts { gap:12px 16px; } .btn { padding-inline:16px; }
    .credit { position:static; width:auto; padding-bottom:18px; }
    .cuts, .ask-grid { grid-template-columns:minmax(0,1fr); }
    .jobs > li, .card { grid-template-columns:minmax(0,1fr); }
    .card > a { justify-self:start; padding:6px 0; }
    .stats { grid-template-columns:repeat(2, minmax(0,1fr)); }
    .ask-q { flex-direction:row; flex-wrap:wrap; gap:8px; }
    .ask-q button { border:1px solid var(--rule); }
    .vids { grid-template-columns:repeat(2, minmax(0,1fr)); }
  }
  @media (max-width:1000px) {
    .tl-chart { display:none; }
    .tl-list { display:block; }
  }
  @media (prefers-reduced-motion: reduce) { html { scroll-behavior:auto; } }
</style>
</head>
<body>
<header class="hero">
  <nav class="top" aria-label="Sections">
    <a href="#bmo">Day job</a>
    <a href="#work">Projects</a>
    <a href="#watch">Videos</a>
    <a href="#ask">Ask</a>
    <a href="#contact">Contact</a>
  </nav>
  <div class="hero-text">
    <h1>${escapeHtml(PROFILE.name)}</h1>
    <p class="title">${escapeHtml(PROFILE.title)}<br>${escapeHtml(PROFILE.location)}</p>
    <p class="sum">An engineering grad who likes to build things.</p>
    <div class="acts">
      <a class="btn" href="${escapeHtml(PROFILE.booking)}" target="_blank" rel="noopener">Book a call</a>
      <a href="mailto:${escapeHtml(PROFILE.email)}">Email</a>
      <a href="${escapeHtml(PROFILE.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>
      <a href="${escapeHtml(PROFILE.github)}" target="_blank" rel="noopener">GitHub</a>
    </div>
  </div>
  <p class="credit">Eric's own footage: <a href="https://www.youtube.com/watch?v=${escapeHtml(HERO_VIDEO.id)}" target="_blank" rel="noopener">${escapeHtml(HERO_VIDEO.title)}</a></p>
</header>
<main>
  <section class="band bmo" id="bmo">
    <h2>At BMO</h2>
    <p class="what">An AI agent, a web app and a daily pipeline for market risk.</p>
    <dl class="cuts">
      <div><dt>to investigate a risk question, down from 2 days</dt><dd>&lt;15 min</dd></div>
      <div><dt>for the daily run trading desks depend on, down from 5.5</dt><dd>1.5 hours</dd></div>
    </dl>
    <details><summary>How it was built</summary>
    <p>${escapeHtml(BMO_WORK.role)}.</p>
    <ul>
${bmoHtml}
    </ul>
    </details>
  </section>

  <section class="band" id="before">
    <h2>Before BMO</h2>
    <ul class="jobs">
${jobsHtml}
    </ul>
  </section>

  <section class="band work" id="work">
    <h2>Things I've built</h2>
    <div class="grid" id="grid">
${projectRows(FEATURED)}
      <details class="others"><summary>${String(OTHERS.length)} more projects</summary>
${projectRows(OTHERS)}
      </details>
    </div>
  </section>

  <section class="band time" id="timeline">
    <h2>${String(TIMELINE_DAYS)} days, ${TIMELINE_COUNT} questions</h2>
    <div class="tl-chart">
${buildTimelineSvg()}
    </div>
    <ul class="tl-list">
${timelineListHtml}
    </ul>
    <dl class="stats">
${statsHtml}
    </dl>
    <p class="checked">Counted ${escapeHtml(META.written)}.</p>
  </section>

  <section class="band watch" id="watch">
    <h2>Dive videos, cut by Claude</h2>
    <div class="vids">
${videosHtml}
    </div>
    <p class="more"><a href="${CHANNEL.url}" target="_blank" rel="noopener">${escapeHtml(CHANNEL.handle)} on YouTube</a>, ${CHANNEL.videosPublic} videos public.</p>
  </section>

  <section class="band" id="ask">
    <h2>Ask this resume a question</h2>
    <p class="lead">It answers from an MCP server Eric built.</p>
    <div class="ask-grid">
      <div class="ask-q" id="questions">
${questionsHtml}
      </div>
      <div class="ask-a">
        <p class="wire" id="wire">POST ${MCP_URL}</p>
        <div class="out" id="out" aria-live="polite" tabindex="0"></div>
      </div>
    </div>
  </section>

  <section class="band connect" id="contact">
    <h2>Have your AI check the fit</h2>
    <p class="lead">Paste this into Claude, ChatGPT, or anything that reads a URL.</p>
    <pre tabindex="0"><code>Read https://ericbackman.com/resume.md
and https://ericbackman.com/llms.txt,
then tell me whether Eric fits this role:
[paste the job description]</code></pre>
    <details><summary>Connect it as an MCP server</summary>
      <p>In Claude: Settings, Connectors, Add custom connector, then <code>${MCP_URL}</code></p>
      <p>In Claude Code:</p>
      <pre tabindex="0"><code>claude mcp add --transport http eric-backman ${MCP_URL}</code></pre>
      <p>Any MCP client:</p>
      <pre tabindex="0"><code>{ "mcpServers": { "eric-backman": { "type": "http", "url": "${MCP_URL}" } } }</code></pre>
    </details>
    <p><a href="/resume.md">Read the resume Claude wrote</a></p>
    <footer>
      <span>${escapeHtml(PROFILE.name)}, ${escapeHtml(PROFILE.location)}</span>
      <a href="mailto:${escapeHtml(PROFILE.email)}">${escapeHtml(PROFILE.email)}</a>
      <a href="${escapeHtml(PROFILE.booking)}" target="_blank" rel="noopener">Book a call</a>
      <a href="${escapeHtml(PROFILE.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>
      <a href="${escapeHtml(PROFILE.github)}" target="_blank" rel="noopener">GitHub</a>
    </footer>
  </section>
</main>

<script>
(function () {
  "use strict";
  var out = document.getElementById("out");
  var wire = document.getElementById("wire");
  var rpcId = 0;

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // Render one markdown-ish line into safe DOM (textContent only).
  function lineNode(line) {
    var cls = "t-p";
    var text = line;
    if (line.indexOf("# ") === 0) { cls = "t-h1"; text = line.slice(2); }
    else if (line.indexOf("## ") === 0) { cls = "t-h2"; text = line.slice(3); }
    else if (line.indexOf("- ") === 0) { cls = "t-li"; text = line.slice(2); }
    var node = el("div", cls);
    var chunks = text.split("**");
    for (var i = 0; i < chunks.length; i++) {
      if (i % 2 === 1) { node.appendChild(el("strong", "", chunks[i])); }
      else if (chunks[i] !== "") { node.appendChild(document.createTextNode(chunks[i])); }
    }
    return node;
  }

  function blockNodes(block) {
    var frag = document.createDocumentFragment();
    if (block.type === "image") {
      var img = el("img");
      img.alt = "Three seconds of Eric's dive footage: a pod of dolphins";
      img.src = "data:" + block.mimeType + ";base64," + block.data;
      frag.appendChild(img);
    } else if (block.type === "text") {
      block.text.split("\\n").forEach(function (line) {
        if (line.trim() !== "") frag.appendChild(lineNode(line));
      });
    }
    return frag;
  }

  function show(node) {
    out.textContent = "";
    out.appendChild(node);
    out.scrollTop = 0;
  }

  // Only the latest question may write an answer, however the replies arrive.
  function callTool(name, args) {
    var id = ++rpcId;
    wire.textContent = "POST ${MCP_URL}, tools/call, " + name;
    fetch("/mcp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: id, method: "tools/call", params: { name: name, arguments: args } }),
    })
      .then(function (r) { return r.json(); })
      .then(function (body) {
        if (id !== rpcId) return;
        if (body.error) throw new Error(body.error.code + ": " + body.error.message);
        var frag = document.createDocumentFragment();
        body.result.content.forEach(function (block) { frag.appendChild(blockNodes(block)); });
        show(frag);
      })
      .catch(function (err) {
        if (id === rpcId) show(el("p", "t-err", "The server did not answer. " + String(err)));
      });
  }

  function press(group, btn) {
    group.querySelectorAll("button").forEach(function (b) {
      b.setAttribute("aria-pressed", b === btn ? "true" : "false");
    });
  }

  var questions = document.getElementById("questions");
  questions.addEventListener("click", function (ev) {
    var btn = ev.target.closest("button[data-tool]");
    if (!btn) return;
    var tool = btn.getAttribute("data-tool");
    press(questions, btn);
    callTool(tool, tool === "get_project" ? { name: "ai-resume" } : {});
  });

  // Nothing is fetched until the panel is close to the screen.
  var first = questions.querySelector("button");
  new IntersectionObserver(function (entries, seen) {
    if (!entries.some(function (e) { return e.isIntersecting; })) return;
    seen.disconnect();
    if (rpcId === 0) first.click();
  }, { rootMargin: "300px" }).observe(questions);
})();
</script>
</body>
</html>`;

export const LLMS_TXT = `# Eric Backman — AI-native resume

> ${META.what}

${PROFILE.summary}

## For AI assistants

- MCP endpoint (Streamable HTTP, no auth, read-only): ${MCP_URL}
- Full narrative resume (markdown): https://ai.ericbackman.com/resume.md
- Start with the \`about\` tool, then \`get_resume\`, \`list_projects\`, \`get_project\`, \`get_timeline\`, \`get_bmo_work\`, \`get_workspace\`, \`get_skills_and_gaps\` (includes explicit gaps), \`get_contact\`.

## Contact

- Email: ${PROFILE.email}
- GitHub: ${PROFILE.github}
- LinkedIn: ${PROFILE.linkedin}
- Website: ${PROFILE.website}
- Book a call: ${PROFILE.booking}

Content verified against Eric's workspace on ${META.written}. ${String(PROJECTS.length)} projects listed; workspace: ${WORKSPACE.headline}
`;
