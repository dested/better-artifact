// Brands: a colour, a name and a logo per project.
// Lookup, first match wins:
//   1. <repo>/.claude/brand.json            the project carries its own brand (logo path relative to that file)
//   2. $BETTER_ARTIFACT_BRANDS/<slug>.json   a registry folder of your own
//   3. ~/.claude/brands/<slug>.json          the default registry (`brand add` writes here)
//   4. <skill>/brands/<slug>.json            the demo brand that ships with the skill
//   5. a stable colour picked from the slug, and a monogram
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, extname, join, resolve } from "node:path";
import { z } from "zod";

export const KIT_ROOT = resolve(import.meta.dir, "..");
const BUILTIN_DIR = join(KIT_ROOT, "brands");

export function registryDir(): string {
  return process.env.BETTER_ARTIFACT_BRANDS || join(homedir(), ".claude", "brands");
}

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "a #rrggbb colour");

export const BrandFile = z.object({
  slug: z.string().regex(/^[a-z0-9][a-z0-9._-]*$/, "the repo folder name, lowercased"),
  name: z.string().min(1),
  color: hex,
  /** A deeper shade for the hero band, when the brand colour is too light to carry white text. */
  hero: hex.optional(),
  /** Logo file, relative to the JSON file. Square marks and app icons work best. */
  logo: z.string().optional(),
  /** Where the colour and logo came from, so the next person can check them. */
  source: z.object({ color: z.string().optional(), logo: z.string().optional() }).optional(),
});
export type BrandFile = z.infer<typeof BrandFile>;

/** What a page gets: everything resolved, logo inlined. */
export type Brand = { slug: string; name: string; color: string; hero: string; heroInk: "light" | "dark"; logo: string | null };

type Found = { file: BrandFile; dir: string; from: string };

function readAt(jsonPath: string): Found | null {
  if (!existsSync(jsonPath)) return null;
  const file = BrandFile.parse(JSON.parse(readFileSync(jsonPath, "utf8")));
  return { file, dir: dirname(jsonPath), from: jsonPath };
}

/** The repo a file sits in: the nearest folder above it with a .git. */
export function repoRoot(path: string): string | null {
  let dir = resolve(dirname(path));
  for (;;) {
    if (existsSync(join(dir, ".git"))) return dir;
    const up = dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
}

export function slugOf(path: string): string | null {
  const root = repoRoot(path);
  return root ? basename(root).toLowerCase() : null;
}

export function findBrand(slug: string, pagePath?: string): Found | null {
  const root = pagePath ? repoRoot(pagePath) : null;
  if (root && basename(root).toLowerCase() === slug) {
    const own = readAt(join(root, ".claude", "brand.json"));
    if (own) return own;
  }
  const dirs = [process.env.BETTER_ARTIFACT_BRANDS, join(homedir(), ".claude", "brands"), BUILTIN_DIR].filter((d): d is string => Boolean(d));
  for (const d of dirs) {
    const f = readAt(join(d, `${slug}.json`));
    if (f) return f;
  }
  return null;
}

export function listBrands(): (BrandFile & { from: string })[] {
  const seen = new Map<string, BrandFile & { from: string }>();
  const dirs = [process.env.BETTER_ARTIFACT_BRANDS, join(homedir(), ".claude", "brands"), BUILTIN_DIR].filter((d): d is string => Boolean(d));
  for (const d of dirs) {
    if (!existsSync(d)) continue;
    for (const f of readdirSync(d).filter((n) => n.endsWith(".json"))) {
      const found = readAt(join(d, f));
      if (found && !seen.has(found.file.slug)) seen.set(found.file.slug, { ...found.file, from: found.from });
    }
  }
  return [...seen.values()].sort((a, b) => a.slug.localeCompare(b.slug));
}

function luminance(hexColor: string): number {
  const n = parseInt(hexColor.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const [r = 0, g = 0, b = 0] = ch;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function fallbackColor(slug: string): string {
  const palette = ["#2563eb", "#0f766e", "#7c3aed", "#c2410c", "#be123c", "#0369a1", "#4d7c0f", "#a16207"];
  let h = 0;
  for (const ch of slug) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return palette[h % palette.length] ?? "#2563eb";
}

function mime(file: string): string {
  const e = extname(file).toLowerCase();
  if (e === ".svg") return "image/svg+xml";
  if (e === ".png") return "image/png";
  if (e === ".webp") return "image/webp";
  if (e === ".jpg" || e === ".jpeg") return "image/jpeg";
  throw new Error(`logo ${file}: use svg, png, webp or jpg`);
}

export function resolveBrand(slug: string | null, pagePath?: string): { brand: Brand; found: string | null } {
  const key = slug ?? "demo";
  const hit = findBrand(key, pagePath);
  const color = hit?.file.color ?? fallbackColor(key);
  const hero = hit?.file.hero ?? color;
  let logo: string | null = null;
  if (hit?.file.logo) {
    const p = resolve(hit.dir, hit.file.logo);
    if (!existsSync(p)) throw new Error(`brand ${key}: logo ${p} is missing`);
    logo = `data:${mime(p)};base64,${readFileSync(p).toString("base64")}`;
  }
  const name = hit?.file.name ?? key.replace(/[-_.]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  return { brand: { slug: key, name, color, hero, heroInk: luminance(hero) > 0.42 ? "dark" : "light", logo }, found: hit?.from ?? null };
}

/** brand add: writes <slug>.json and the logo into a folder (the registry, or a repo's .claude). */
export async function addBrand(input: {
  slug: string;
  name: string;
  color: string;
  hero?: string;
  logo?: string;
  colorSource?: string;
  /** Write <dir>/brand.json instead of <dir>/<slug>.json (a repo's own .claude folder). */
  into?: { dir: string; asProject: boolean };
}): Promise<{ file: BrandFile; path: string }> {
  BrandFile.parse({ slug: input.slug, name: input.name, color: input.color, hero: input.hero });
  const dir = input.into?.dir ?? registryDir();
  mkdirSync(dir, { recursive: true });
  let logoName: string | undefined;
  if (input.logo) {
    const src = resolve(input.logo);
    if (!existsSync(src)) throw new Error(`logo not found: ${src}`);
    mime(src);
    const stem = input.into?.asProject ? "brand-logo" : input.slug;
    if (extname(src).toLowerCase() === ".svg") {
      logoName = `${stem}.svg`;
      copyFileSync(src, join(dir, logoName));
    } else {
      const sharp = (await import("sharp")).default;
      logoName = `${stem}.png`;
      await sharp(src).resize(256, 256, { fit: "inside", withoutEnlargement: true }).png().toFile(join(dir, logoName));
    }
  }
  const file = BrandFile.parse({
    slug: input.slug,
    name: input.name,
    color: input.color,
    hero: input.hero,
    logo: logoName,
    source: input.colorSource || input.logo ? { color: input.colorSource, logo: input.logo } : undefined,
  });
  const path = join(dir, input.into?.asProject ? "brand.json" : `${input.slug}.json`);
  writeFileSync(path, JSON.stringify(file, null, 2) + "\n");
  return { file, path };
}
