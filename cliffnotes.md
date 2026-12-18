# better-artifact

A Claude Code skill and CLI: one `.tsx` page in, one self-contained, branded HTML file out, in one of twelve formats (report, deck, dashboard, doc, explorer, board, timeline, compare, briefing, runbook, diagram, pitch), and a picker that lets the reader choose.

## Run

- `bun install`, then `bun src/cli.ts --help` (or `better-artifact --help` after `bun link`).
- `bun run typecheck` keeps `tsc` green. `bun run examples` builds every `examples/<format>.html` with the demo brand. `bun run build` builds the site into `dist/`.

## Map

- `site/`: the public site, https://better-artifact.dested.com, deployed by Drydock on every push to `main` (static: `bun run build` writes `dist/`). `site/index.tsx` is the landing page in the Pitch format on the repo's own brand (`.claude/brand.json`, `site/logo.svg`); `site/build.ts` adds every `examples/<id>.tsx` on the demo brand at `/examples/<id>.html`, the picker as a showcase (`pick --out --links`, cards open the examples) at `/picker.html`, the screenshots in `site/shots/` and the share card `site/og.png`. Copy is drafted in `site/copy.md` and passes `humanize check` first. Drydock owns the root `Dockerfile`, `drydock.yaml` and `.github/workflows/drydock.yml`.

- `SKILL.md`: what Claude reads; the page API in one table.
- `src/cli.ts`: `formats`, `pick`, `new --format`, `build`, `examples`, `brand ls|show|add`. Exit 0 ok, 1 error, 2 usage, 3 no pick.
- `src/pick.ts` + `src/pick-spec.ts` (the zod spec, kept light so the CLI loads it without React): renders every format's `Preview` to static HTML with the page's brand, builds the picker page (`src/kit/picker.tsx`, `FormatPicker`) with every format's fonts, serves it on `127.0.0.1:7461` (port 0 if busy), opens it (`winopen`, `wslview`, `cmd.exe start`, `open`, `xdg-open`), prints the clicked id on `POST /pick` and exits 0; exit 3 at `--timeout`. `--out` writes the page without serving.
- `src/formats.ts`: the format registry (id, label, root, shape, what it suits, its fonts) and `formatOfMarkup`: a format's root stamps `data-art-format="<id>"`, the build reads it back.
- `src/build.ts`: copies the page into `.out/<hash>/` (so `better-artifact`, React and lucide resolve from here), server-renders it, bundles a hydrating client with `Bun.build`, compiles Tailwind v4 over `src/kit` and the page, typechecks the page (warnings only), inlines Geist, Geist Mono and the page's format fonts, and writes one HTML file.
- `src/brand.ts`: brand lookup (repo `.claude/brand.json`, `$BETTER_ARTIFACT_BRANDS`, `~/.claude/brands`, `brands/demo.json`), `brand add` (sharp resizes raster logos to 256px).
- `src/styles.css`: Tailwind entry and tokens; `--brand` and `--hero` are appended per build, `brand-50…900` mix from `--brand`.
- `src/kit/`: the components. `report.tsx` (the Report format: hero, Tabs, footer), `blocks.tsx` (content blocks, shared by every format), `ui.tsx` (shadcn-style primitives), `brand-context.tsx`, `lib.ts`, `index.ts` (the public API).
- `src/kit/formats/<id>/`: one folder per format: `index.tsx` (its exports), its components, `fonts.ts` (picked from `FONT_MENU` in `formats/font.ts`, installed as `@fontsource-variable/*`), `format.css` (imported by `styles.css`, scoped under `[data-art-format]`), `preview.tsx` (its picker card). The Report's components live in `kit/report.tsx`; its folder holds only the preview.
- `src/kit/formats/preview.tsx`: the preview contract (static, 1280×800, real title, neutral structure) and the placeholder; `formats/previews.ts`: every preview by id.
- `src/templates/<format>.tsx`: what `new --format` copies. `examples/<format>.tsx`: each format on sample data for a made-up company. `docs/<format>.md`: each format's reference, linked from SKILL.md. `docs/*.png`: README screenshots.

## Rules

- One theme, light. No dark mode, no `dark:` classes.
- Pages are one file: no relative imports (the build warns).
- Every view is in the HTML: inactive tabs, slides, sections and items are rendered and hidden, so a page reads without JS and as text.
- Views link by `#id`; switching uses `history.replaceState` in try/catch (sandboxed iframes refuse).
- A new format needs: an id in `FORMAT_IDS` and `FORMATS`, a folder under `src/kit/formats/` with a `preview.tsx`, an entry in `formats/previews.ts`, an `export *` in `kit/index.ts`, an `@import` in `styles.css`, a template, an example, a `docs/<id>.md` and a row in SKILL.md.
- Exports never collide across formats: each format's names start with its root (`BoardCard`, `TimelineBar`); never export `Map`, `Card` or another global or kit name.
- Port: the picker listens on 7461.
- The repo is public: examples use made-up companies; real-content demos live outside it.
