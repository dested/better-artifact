# better-artifact

A Claude Code skill and CLI: one `.tsx` page in, one self-contained, branded HTML file out.

## Run

- `bun install`, then `bun src/cli.ts --help` (or `better-artifact --help` after `bun link`).
- `bun run typecheck` keeps `tsc` green. `bun run example` builds `examples/launch.html` with the demo brand.

## Map

- `SKILL.md`: what Claude reads; the page API in one table.
- `src/cli.ts`: `new`, `build`, `brand ls|show|add`. Exit 0 ok, 1 error, 2 usage.
- `src/build.ts`: copies the page into `.out/<hash>/` (so `better-artifact`, React and lucide resolve from here), server-renders it, bundles a hydrating client with `Bun.build`, compiles Tailwind v4 over `src/kit` and the page, typechecks the page (warnings only), inlines Geist and writes one HTML file.
- `src/brand.ts`: brand lookup (repo `.claude/brand.json`, `$BETTER_ARTIFACT_BRANDS`, `~/.claude/brands`, `brands/demo.json`), `brand add` (sharp resizes raster logos to 256px).
- `src/styles.css`: Tailwind entry and tokens; `--brand` and `--hero` are appended per build, `brand-50…900` mix from `--brand`.
- `src/kit/`: the components. `report.tsx` (Report, hero, Tabs, footer), `blocks.tsx` (content blocks), `ui.tsx` (shadcn-style primitives), `brand-context.tsx`, `lib.ts`, `index.ts` (the public API).
- `src/template.tsx`: what `new` copies. `examples/launch.tsx`: every block on sample data. `docs/`: README screenshots.

## Rules

- One theme, light. No dark mode, no `dark:` classes.
- Pages are one file: no relative imports (the build warns).
- Inactive tab panels are rendered (`forceMount`) and hidden, so the HTML carries every tab's content.
