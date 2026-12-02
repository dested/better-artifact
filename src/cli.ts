#!/usr/bin/env bun
// better-artifact: build a branded, single-file report page from one .tsx file.
import { basename, dirname, join, resolve } from "node:path";
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { addBrand, findBrand, KIT_ROOT, listBrands, registryDir, repoRoot, resolveBrand, slugOf } from "./brand";

const HELP = `better-artifact: branded one-file report pages (React + Tailwind + shadcn)

  better-artifact new <page.tsx>             start a page from the template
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
Exit codes: 0 ok, 1 build or validation error, 2 usage.`;

function usage(msg: string): never {
  console.error(`better-artifact: ${msg}\n\n${HELP}`);
  process.exit(2);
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

  if (cmd === "new") {
    const target = args[1] ?? usage("new needs a path, e.g. plans/artifacts/launch.tsx");
    const abs = resolve(target);
    if (existsSync(abs)) usage(`${abs} already exists`);
    mkdirSync(dirname(abs), { recursive: true });
    copyFileSync(join(KIT_ROOT, "src", "template.tsx"), abs);
    console.log(`wrote ${abs}\nnext: edit it, then better-artifact build ${target}`);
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
    console.log(`built ${res.out} (${(res.bytes / 1024).toFixed(0)} KB, brand ${res.brand}${res.brandFrom ? "" : `, not registered: better-artifact brand add ${res.brand} --name … --color … --logo …`})`);
    for (const w of res.warnings) console.log(`warning: ${w}`);
    return;
  }

  usage(`unknown command: ${cmd}`);
}

main().catch((e: unknown) => {
  console.error(`better-artifact: ${e instanceof Error ? e.message : String(e)}`);
  process.exit(1);
});
