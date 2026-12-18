#!/usr/bin/env bun
// better-artifact: build a branded, single-file page (report, deck, dashboard, doc or explorer) from one .tsx file.
import { basename, dirname, join, resolve } from "node:path";
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { addBrand, findBrand, KIT_ROOT, listBrands, registryDir, repoRoot, resolveBrand, slugOf } from "./brand";
import { examplePath, FORMAT_IDS, FORMATS, isFormatId, templatePath } from "./formats";
import { PICK_PORT, PickSpec } from "./pick-spec";

const HELP = `better-artifact: branded one-file pages (React + Tailwind + shadcn) in ${FORMAT_IDS.length} formats

  better-artifact formats [--json]           the formats, what each is for, and its template
  better-artifact new <page.tsx> [--format <${FORMAT_IDS.join("|")}>]
                                             start a page from that format's template (default report)
  better-artifact pick --title "<page title>" --recommend <format> [--why "<one line>"]
                     [--pitch <format>="<what this page would be in it>"]... [--summary "…"] [--date "…"]
                     [--only <format,format,…>] [--spec <file.json|->] [--project <slug>] [--at <path>]
                     [--port ${PICK_PORT}] [--timeout <minutes, default 30>] [--no-open] [--out <file.html> [--links <url with {id}>]] [--json]
                                             open a page that draws the title in every format, recommended
                                             first; prints the format the reader clicks (exit 0), or exits 3
                                             with no pick by the timeout. Run it in the background.
                                             --out writes the picker without serving it; --links makes each
                                             card a link (a showcase), e.g. --links "examples/{id}.html".
  better-artifact build <page.tsx> [--project <slug>] [--out <file.html>] [--json]
                                             build one self-contained HTML file next to the page;
                                             the brand is the repo the page sits in (or --project)
  better-artifact brand ls [--json]          every brand it can see
  better-artifact brand show <slug> [--json] one brand, and where it came from
  better-artifact brand add <slug> --name "<Name>" --color "#rrggbb" [--hero "#rrggbb"] [--logo <file>]
                     [--color-source "<where>"] [--here]
                                             save a brand to the registry (${registryDir()}),
                                             or with --here into this repo's .claude/brand.json;
                                             a raster logo is resized to 256px

Brands are looked up in <repo>/.claude/brand.json, $BETTER_ARTIFACT_BRANDS, ~/.claude/brands, then the
demo brand. Components: ${join(KIT_ROOT, "src", "kit", "index.ts")}
Kit development: better-artifact examples [--json] builds examples/<format>.tsx with the demo brand.
Exit codes: 0 ok, 1 build or validation error, 2 usage, 3 no pick.`;

function usage(msg: string): never {
  console.error(`better-artifact: ${msg}\n\n${HELP}`);
  process.exit(2);
}

function flags(args: string[], name: string): string[] {
  const out: string[] = [];
  args.forEach((a, i) => {
    if (a !== name) return;
    const v = args[i + 1];
    if (v === undefined || v.startsWith("--")) usage(`${name} needs a value`);
    out.push(v);
  });
  return out;
}

function flag(args: string[], name: string): string | undefined {
  const i = args.indexOf(name);
  if (i === -1) return undefined;
  const v = args[i + 1];
  if (v === undefined || v.startsWith("--")) usage(`${name} needs a value`);
  return v;
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const cmd = args[0];
  const json = args.includes("--json");

  if (!cmd || cmd === "--help" || cmd === "-h" || cmd === "help") return void console.log(HELP);

  if (cmd === "brand") {
    const sub = args[1];
    if (sub === "ls") {
      const all = listBrands();
      if (json) return void console.log(JSON.stringify(all, null, 2));
      if (!all.length) return void console.log(`no brands yet; add one with: better-artifact brand add <slug> --name … --color …`);
      for (const b of all) console.log(`${b.slug.padEnd(22)} ${b.color}  ${b.logo ? "logo" : "    "}  ${b.name}`);
      return;
    }
    if (sub === "show") {
      const slug = args[2] ?? usage("brand show needs a slug");
      const hit = findBrand(slug, join(process.cwd(), "x"));
      const { brand } = resolveBrand(slug, join(process.cwd(), "x"));
      const out = { found: hit?.from ?? null, file: hit?.file ?? null, resolved: { ...brand, logo: brand.logo ? `${brand.logo.slice(0, 32)}…` : null } };
      if (json) return void console.log(JSON.stringify(out, null, 2));
      console.log(hit ? `${hit.from}\n${JSON.stringify(hit.file, null, 2)}` : `no brand for ${slug}: pages fall back to ${brand.color} and a monogram`);
      return;
    }
    if (sub === "add") {
      const slug = args[2] ?? usage("brand add needs a slug (the repo folder name, lowercased)");
      const name = flag(args, "--name") ?? usage("brand add needs --name");
      const color = flag(args, "--color") ?? usage("brand add needs --color");
      let into: { dir: string; asProject: boolean } | undefined;
      if (args.includes("--here")) {
        const root = repoRoot(join(process.cwd(), "x"));
        if (!root) usage("--here needs to run inside a git repo");
        into = { dir: join(root, ".claude"), asProject: true };
      }
      const res = await addBrand({ slug, name, color, hero: flag(args, "--hero"), logo: flag(args, "--logo"), colorSource: flag(args, "--color-source"), into });
      console.log(json ? JSON.stringify(res, null, 2) : `saved ${res.path}${res.file.logo ? ` and ${join(dirname(res.path), res.file.logo)}` : ""}`);
      return;
    }
    usage(`unknown brand command: ${sub ?? "(none)"}`);
  }

  if (cmd === "formats") {
    const all = FORMAT_IDS.map((id) => ({ ...FORMATS[id], fonts: FORMATS[id].fonts.map((f) => f.family), template: templatePath(KIT_ROOT, id), example: examplePath(KIT_ROOT, id) }));
    if (json) return void console.log(JSON.stringify(all, null, 2));
    for (const f of all) console.log(`${f.id.padEnd(10)} <${f.root}>  ${f.shape}\n${"".padEnd(10)} for: ${f.for}\n`);
    return;
  }

  if (cmd === "new") {
    const target = args[1];
    if (!target || target.startsWith("--")) usage("new needs a path, e.g. plans/artifacts/q3-update.tsx");
    const format = flag(args, "--format") ?? "report";
    if (!isFormatId(format)) usage(`unknown format: ${format} (${FORMAT_IDS.join(", ")})`);
    const abs = resolve(target);
    if (existsSync(abs)) usage(`${abs} already exists`);
    const template = templatePath(KIT_ROOT, format);
    if (!existsSync(template)) throw new Error(`the ${format} template is missing: ${template}`);
    mkdirSync(dirname(abs), { recursive: true });
    copyFileSync(template, abs);
    const note = args.includes("--format") ? "" : ` by default; --format ${FORMAT_IDS.filter((f) => f !== "report").join("|")} picks another`;
    console.log(`wrote ${abs} (${FORMATS[format].label}${note})\nnext: edit it, then better-artifact build ${target}`);
    return;
  }

  if (cmd === "pick") {
    let base: Partial<PickSpec> = {};
    const specPath = flag(args, "--spec");
    if (specPath) {
      const text = specPath === "-" ? await Bun.stdin.text() : await Bun.file(resolve(specPath)).text();
      const parsed = PickSpec.partial().safeParse(JSON.parse(text));
      if (!parsed.success) usage(`--spec: ${parsed.error.issues.map((i) => `${i.path.join(".") || "spec"}: ${i.message}`).join("; ")}`);
      base = parsed.data;
    }
    const pitches: Record<string, string> = { ...(base.pitches ?? {}) };
    for (const p of flags(args, "--pitch")) {
      const eq = p.indexOf("=");
      const id = p.slice(0, eq);
      if (eq < 1 || !isFormatId(id)) usage(`--pitch takes <format>="<line>"; formats: ${FORMAT_IDS.join(", ")}`);
      pitches[id] = p.slice(eq + 1);
    }
    const only = flag(args, "--only");
    const merged = {
      ...base,
      ...(flag(args, "--title") !== undefined ? { title: flag(args, "--title") } : {}),
      ...(flag(args, "--summary") !== undefined ? { summary: flag(args, "--summary") } : {}),
      ...(flag(args, "--date") !== undefined ? { date: flag(args, "--date") } : {}),
      ...(flag(args, "--recommend") !== undefined ? { recommend: flag(args, "--recommend") } : {}),
      ...(flag(args, "--why") !== undefined ? { why: flag(args, "--why") } : {}),
      ...(only !== undefined ? { only: only.split(",").map((x) => x.trim()).filter(Boolean) } : {}),
      pitches,
    };
    const spec = PickSpec.safeParse(merged);
    if (!spec.success) usage(`pick: ${spec.error.issues.map((i) => `${i.path.join(".") || "spec"}: ${i.message}`).join("; ")}`);
    const timeout = Number(flag(args, "--timeout") ?? "30");
    const port = Number(flag(args, "--port") ?? String(PICK_PORT));
    if (!Number.isFinite(timeout) || timeout <= 0) usage("--timeout takes minutes, e.g. 30");
    if (!Number.isInteger(port) || port < 0 || port > 65535) usage("--port takes a port number");
    const at = resolve(flag(args, "--at") ?? join(process.cwd(), "x"));
    const outFlag = flag(args, "--out");
    const links = flag(args, "--links");
    if (links && !outFlag) usage("--links needs --out: a showcase picker is a file, not a server");
    const { pick } = await import("./pick");
    const code = await pick({
      spec: spec.data,
      project: flag(args, "--project") ?? slugOf(at),
      at,
      port,
      timeoutMin: timeout,
      open: !args.includes("--no-open"),
      out: outFlag ? resolve(outFlag) : undefined,
      links,
      json,
    });
    process.exit(code);
  }

  if (cmd === "examples") {
    const { build } = await import("./build");
    const results = [];
    for (const id of FORMAT_IDS) {
      const page = examplePath(KIT_ROOT, id);
      if (!existsSync(page)) continue;
      results.push(await build({ page, project: "demo", out: page.replace(/\.tsx$/, ".html") }));
    }
    if (json) return void console.log(JSON.stringify(results, null, 2));
    for (const r of results) {
      console.log(`built ${r.out} (${(r.bytes / 1024).toFixed(0)} KB, ${r.format ?? "no format"})`);
      for (const w of r.warnings) console.log(`warning: ${w}`);
    }
    return;
  }

  if (cmd === "build") {
    const page = args[1] ?? usage("build needs a page.tsx");
    const abs = resolve(page);
    if (!existsSync(abs)) usage(`${abs} not found`);
    const project = flag(args, "--project") ?? slugOf(abs);
    const out = resolve(flag(args, "--out") ?? join(dirname(abs), basename(abs).replace(/\.tsx$/, "") + ".html"));
    const { build } = await import("./build");
    const res = await build({ page: abs, project, out });
    if (json) return void console.log(JSON.stringify(res, null, 2));
    console.log(`built ${res.out} (${(res.bytes / 1024).toFixed(0)} KB, ${res.format ?? "no format"}, brand ${res.brand}${res.brandFrom ? "" : `, not registered: better-artifact brand add ${res.brand} --name … --color … --logo …`})`);
    for (const w of res.warnings) console.log(`warning: ${w}`);
    return;
  }

  usage(`unknown command: ${cmd}`);
}

main().catch((e: unknown) => {
  console.error(`better-artifact: ${e instanceof Error ? e.message : String(e)}`);
  process.exit(1);
});
