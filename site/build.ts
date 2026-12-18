// Builds the site into dist/ (Drydock serves it at https://better-artifact.dested.com): the landing page
// (site/index.tsx, in the Pitch format, the repo's own brand), every format's example on the demo brand, the
// picker as a showcase whose cards open those examples, and the screenshots. Run: bun run build
import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { KIT_ROOT } from "../src/brand";
import { build } from "../src/build";
import { examplePath, FORMAT_IDS, FORMATS } from "../src/formats";
import { pick } from "../src/pick";

const SITE = "https://better-artifact.dested.com";
const DESCRIPTION =
  "A Claude Code skill. Ask for a report, a plan or a catch-up: it draws your title in twelve formats, tells you which one it would pick, and builds the one you click as one HTML file in your project's colours.";

const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function share(title: string, path: string): string {
  const url = `${SITE}${path}`;
  return [
    `<meta name="description" content="${esc(DESCRIPTION)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="better-artifact">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(DESCRIPTION)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${SITE}/og.png">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<link rel="canonical" href="${url}">`,
  ].join("\n");
}

const dist = join(KIT_ROOT, "dist");
rmSync(dist, { recursive: true, force: true });
mkdirSync(join(dist, "examples"), { recursive: true });

const results = [];
results.push(await build({ page: join(KIT_ROOT, "site", "index.tsx"), project: "better-artifact", out: join(dist, "index.html"), typecheck: false, head: share("better-artifact: pages from Claude you'd actually send", "/") }));
for (const id of FORMAT_IDS) {
  results.push(
    await build({
      page: examplePath(KIT_ROOT, id),
      project: "demo",
      out: join(dist, "examples", `${id}.html`),
      typecheck: false,
      head: share(`${FORMATS[id].label}: a better-artifact format`, `/examples/${id}.html`),
    }),
  );
}

const picked = await pick({
  spec: {
    title: "Version 2.4 is ready for the March 3 launch, pending two calls",
    summary: "Instant sync, quiet hours and passkeys are done; pricing and Android timing are yours to call.",
    date: "February 16, 2026",
    recommend: "report",
    why: "Two calls, a plan and the numbers behind them: the hero carries the finding, the tabs carry the rest",
    pitches: {
      report: "The finding up top, then Decide, Numbers, Plan and Team tabs",
      deck: "9 slides for Monday's launch review: the two calls first",
      dashboard: "Retention, crash-free and the countdown to March 3 on one screen",
      doc: "The launch plan written out, with the rollout procedure",
      explorer: "Every open launch item, filterable by owner and platform",
      board: "Launch work in columns from Ready to Shipped, by owner",
      timeline: "The six weeks to March 3, with the Android rollout lane",
      compare: "Android on launch day versus a week later, side by side",
      briefing: "What changed this week, then what needs you",
      runbook: "Launch day, hour by hour, ticked off as you go",
      diagram: "How sync, passkeys and push fit together",
      pitch: "A one-page pitch for 2.4 you could send to press",
    },
  },
  project: "demo",
  at: join(KIT_ROOT, "x"),
  port: 0,
  timeoutMin: 1,
  open: false,
  out: join(dist, "picker.html"),
  links: "examples/{id}.html",
  json: false,
});
if (picked !== 0) throw new Error("the picker showcase failed to build");

cpSync(join(KIT_ROOT, "site", "shots"), join(dist, "shots"), { recursive: true });
for (const f of ["og.png", "logo.svg"]) {
  const from = join(KIT_ROOT, "site", f);
  if (existsSync(from)) cpSync(from, join(dist, f));
}

for (const r of results) {
  console.log(`built ${r.out} (${(r.bytes / 1024).toFixed(0)} KB, ${r.format ?? "no format"}, brand ${r.brand})`);
  for (const w of r.warnings) console.log(`warning: ${w}`);
}
