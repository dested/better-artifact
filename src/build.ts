// One page.tsx in, one self-contained HTML file out: server-rendered markup (readable without JS and by
// the next agent reading the artifact), hydrated by an inlined React bundle, Tailwind CSS, Geist inlined.
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createElement, type ComponentType } from "react";
import { renderToString } from "react-dom/server";
import { KIT_ROOT, resolveBrand, type Brand } from "./brand";
import { ArtRoot } from "./kit/brand-context";
import { FORMATS, formatOfMarkup, type FormatId } from "./formats";
import type { FontFile } from "./kit/formats/font";

export type BuildResult = { out: string; bytes: number; title: string; format: FormatId | null; brand: string; brandFrom: string | null; warnings: string[] };

const winPath = (p: string): string =>
  p.replace(/^\/w\//, "W:/").replace(/^\/mnt\/([a-z])\//, (_m, d: string) => `${d.toUpperCase()}:/`).replace(/\//g, "\\");

const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function decode(s: string): string {
  return s
    .replace(/<[^>]+>/g, "")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
}

const BASE_FONTS: FontFile[] = [
  { family: "Geist", file: "geist/dist/fonts/geist-sans/Geist-Variable.woff2", weight: "100 900" },
  { family: "Geist Mono", file: "geist/dist/fonts/geist-mono/GeistMono-Variable.woff2", weight: "100 900" },
];

function fontFace(f: FontFile): string {
  const b64 = readFileSync(join(KIT_ROOT, "node_modules", f.file)).toString("base64");
  return `@font-face{font-family:"${f.family}";src:url(data:font/woff2;base64,${b64}) format("woff2");font-weight:${f.weight ?? "100 900"};font-style:${f.style ?? "normal"};font-display:swap}`;
}

function heroVars(brand: Brand): string {
  const dark = brand.heroInk === "dark";
  return `:root{--brand:${brand.color};--hero:${brand.hero};--hero-ink:${dark ? "#0a0a0b" : "#ffffff"};--hero-ink-muted:${dark ? "rgb(10 10 11/.72)" : "rgb(255 255 255/.8)"};--hero-glass:${dark ? "rgb(255 255 255/.4)" : "rgb(255 255 255/.1)"};--hero-line:${dark ? "rgb(10 10 11/.12)" : "rgb(255 255 255/.18)"};--hero-grid:${dark ? "rgb(10 10 11/.06)" : "rgb(255 255 255/.075)"}}`;
}

export type BuildOptions = {
  page: string;
  project: string | null;
  out: string;
  /** "all" inlines every format's fonts (the picker shows them all); default: the page's format's. */
  fonts?: "page" | "all";
  /** Typecheck the page (warnings only). Default true. */
  typecheck?: boolean;
  /** Extra tags for <head>: Open Graph and the like, for a page that is hosted. */
  head?: string;
};

export async function build(opts: BuildOptions): Promise<BuildResult> {
  const warnings: string[] = [];
  const { brand, found } = resolveBrand(opts.project, opts.page);
  const source = readFileSync(opts.page, "utf8");
  if (/from\s+["']\.\.?\//.test(source)) warnings.push("the page imports a relative file; pages are built as one file, so inline that data");

  // Work inside the kit so "better-artifact", react and lucide resolve from here, whatever repo the page lives in.
  const work = join(KIT_ROOT, ".out", Bun.hash(opts.page).toString(36));
  rmSync(work, { recursive: true, force: true });
  mkdirSync(work, { recursive: true });
  const pageCopy = join(work, "page.tsx");
  copyFileSync(opts.page, pageCopy);

  // 1. Server render.
  const mod: unknown = await import(pageCopy);
  const Page = (mod as { default?: unknown }).default;
  if (typeof Page !== "function") throw new Error(`${opts.page} must default-export a component that returns a format root (better-artifact formats lists them)`);
  const markup = renderToString(createElement(ArtRoot, { brand, children: createElement(Page as ComponentType) }));
  const title = decode(markup.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? "") || "Report";
  const format = formatOfMarkup(markup);
  const all = opts.fonts === "all";
  if (!format && !all) warnings.push("the page's root is not a format (better-artifact formats lists them); only the base fonts are inlined");
  const extra = all ? Object.values(FORMATS).flatMap((f) => f.fonts) : format ? FORMATS[format].fonts : [];
  const fonts = [...BASE_FONTS, ...extra.filter((f, i) => extra.findIndex((g) => g.file === f.file) === i)];

  // 2. Client bundle that hydrates the same tree.
  const entry = join(work, "entry.tsx");
  writeFileSync(
    entry,
    `import { hydrateRoot } from "react-dom/client";
import { ArtRoot } from "${join(KIT_ROOT, "src", "kit", "brand-context")}";
import type { Brand } from "${join(KIT_ROOT, "src", "brand")}";
import Page from "./page";
const el = document.getElementById("art-data");
const root = document.getElementById("root");
if (el && root) {
  const data = JSON.parse(el.textContent ?? "{}") as { brand: Brand };
  hydrateRoot(root, <ArtRoot brand={data.brand}><Page /></ArtRoot>);
}
`,
  );
  const bundle = await Bun.build({
    entrypoints: [entry],
    target: "browser",
    format: "iife",
    minify: true,
    define: { "process.env.NODE_ENV": '"production"' },
  });
  if (!bundle.success) throw new Error(`bundle failed:\n${bundle.logs.map((l) => String(l)).join("\n")}`);
  const js = (await bundle.outputs[0]?.text()) ?? "";

  // 3. Tailwind, scanning only the kit and this page.
  const cssIn = join(work, "in.css");
  const cssOut = join(work, "out.css");
  // Only the shared kit and this page's format: another format's classes would ride along in every page.
  const kitSources = all || !format ? [join(KIT_ROOT, "src", "kit")] : [join(KIT_ROOT, "src", "kit", "*.tsx"), join(KIT_ROOT, "src", "kit", "formats", format)];
  writeFileSync(cssIn, `@import "${join(KIT_ROOT, "src", "styles.css")}";\n${kitSources.map((p) => `@source "${p}";\n`).join("")}@source "${pageCopy}";\n`);
  const tw = Bun.spawnSync([join(KIT_ROOT, "node_modules", ".bin", "tailwindcss"), "-i", cssIn, "-o", cssOut, "--minify"], { cwd: KIT_ROOT, stderr: "pipe" });
  if (tw.exitCode !== 0 || !existsSync(cssOut)) throw new Error(`tailwind failed:\n${tw.stderr.toString()}`);
  const css = readFileSync(cssOut, "utf8");

  // 4. Typecheck the page against the kit; problems are warnings, the page still builds.
  if (opts.typecheck !== false) {
    writeFileSync(join(work, "tsconfig.json"), JSON.stringify({ extends: join(KIT_ROOT, "tsconfig.json"), include: ["page.tsx"] }));
    const tsc = Bun.spawnSync([join(KIT_ROOT, "node_modules", ".bin", "tsc"), "-p", join(work, "tsconfig.json")], { cwd: work, stdout: "pipe" });
    if (tsc.exitCode !== 0) {
      const lines = tsc.stdout.toString().split("\n").filter((l) => l.includes("error TS")).slice(0, 8);
      for (const l of lines) warnings.push(`type: ${l.replace(pageCopy, winPath(opts.page)).replace(/^page\.tsx/, winPath(opts.page))}`);
    }
  }

  // 5. One file.
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light">
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="generator" content="better-artifact">
<meta name="better-artifact:source" content="${esc(winPath(opts.page))}">
${format ? `<meta name="better-artifact:format" content="${format}">` : ""}
<title>${esc(title)}</title>
${brand.logo ? `<link rel="icon" href="${esc(brand.logo)}">` : ""}${opts.head ?? ""}
<style>${fonts.map(fontFace).join("")}${css}${heroVars(brand)}</style>
</head>
<body>
<div id="root">${markup}</div>
<script type="application/json" id="art-data">${JSON.stringify({ brand }).replace(/</g, "\\u003c")}</script>
<script>${js.replace(/<\/script/gi, "<\\/script")}</script>
</body>
</html>
`;
  writeFileSync(opts.out, html);
  rmSync(work, { recursive: true, force: true });
  return { out: winPath(opts.out), bytes: statSync(opts.out).size, title, format, brand: brand.slug, brandFrom: found, warnings };
}
