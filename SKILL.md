---
name: better-artifact
description: Build a polished, branded page as one self-contained HTML file (React, Tailwind and shadcn-style components, the project's own colour and logo) in one of twelve formats - report, deck, dashboard, doc, explorer, board, timeline, compare, briefing, runbook, diagram or pitch - after opening a picker that draws the page's title in every format with one recommended. Ready to open, send, or publish as a claude.ai artifact. Use whenever a session makes a report, status page, plan, brief, analysis, decision page, research write-up, slide deck, presentation, pitch, landing page, dashboard, runbook, checklist, roadmap, timeline, kanban, comparison, digest, architecture diagram, call notes, spec, audit, catalog or any HTML page for a person to read, and when asked for a "better artifact", "a page I can send", "make it look good", "brand it", "make a deck" or "use the project's colours".
---

# better-artifact

One `.tsx` file in, one `.html` file out. The page is server-rendered (readable without JavaScript, and by the next agent that reads it), then hydrated so tabs, slides, filters and copy buttons work. Fonts, logo, CSS and JS are all inline, so the file works anywhere: a claude.ai artifact, an email attachment, a local file.

The CLI is `bun <this skill's folder>/src/cli.ts` (or `better-artifact` after `bun link` in this folder). On first use, run `bun install` in this folder.

## The formats

| Format | Shape | Suits | Reference |
| --- | --- | --- | --- |
| `report` | A hero band with headline figures, then two to five tabs of blocks | A finding with decisions, a plan and figures | `docs/report.md` |
| `deck` | Full-screen slides, one idea each, arrow keys and swipe, one slide per printed page | Something to present: a meeting update, a pitch, a talk | `docs/deck.md` |
| `dashboard` | One screen of dense tiles under a slim top bar | Numbers to glance at: where things stand, costs, results | `docs/dashboard.md` |
| `doc` | One readable column with a sticky table of contents | Read top to bottom: a runbook, call notes, a write-up, a spec | `docs/doc.md` |
| `explorer` | A searchable, filterable list beside the picked item's detail | Many items of one kind: findings, a best-of list, a catalog | `docs/explorer.md` |
| `board` | Kanban columns of cards with owners, states and dates | Who is on what: a game plan, a sprint, open asks | `docs/board.md` |
| `timeline` | A time axis with lanes, bars, milestones and a today line | What happens when: a launch path, waves, a roadmap | `docs/timeline.md` |
| `compare` | Options as columns, criteria as rows, the pick marked | Choosing between options: vendors, plans, approaches | `docs/compare.md` |
| `briefing` | A digest: the lead story, then short items by project or person | Catching someone up: a day, a week, while you were away | `docs/briefing.md` |
| `runbook` | Steps ticked off as you go, with commands, progress kept | Doing something in order: a launch day, a cutover, a setup | `docs/runbook.md` |
| `diagram` | Boxes and arrows: click a box for its detail, pan and zoom | How a system fits together: architecture, data flow, devices | `docs/diagram.md` |
| `pitch` | A one-page product pitch: promise, what it does, proof, the ask | Selling an idea: an app to a friend, a project to a client | `docs/pitch.md` |

`better-artifact formats` prints the same list (`--json` for a script).

## Make a page

1. **Let the user pick the format**, unless they named one ("make a deck"). Open the picker: it draws this page's title in every format, your recommendation first and large, and prints the format they click.
   ```sh
   better-artifact pick --title "<the page's title>" --summary "<its summary>" --date "<date>" \
     --recommend <format> --why "<one line: why this one>" \
     --pitch deck="<what this page would be as a deck: '12 slides: the week's wins, then the two calls'>" \
     --pitch doc="…"   # a --pitch for every format: a card without one shows only its generic shape
   ```
   Run it in the background (it waits for the click, up to `--timeout` minutes, default 30) and tell the user the picker is open. When it exits 0, its output is the format id: build that one. Exit 3 means no pick: ask in the chat. If they answer in the chat first, stop the picker and use their answer. `--spec -` takes the same fields as JSON on stdin; `--project` and `--at` pick the brand as `build` does. Where no browser can open (a remote session), ask with AskUserQuestion instead: the four best formats, your pick first with "(Recommended)". When no one is there to answer (an unattended run, a subagent), pick and say which.
2. `better-artifact new <repo>/plans/artifacts/<slug>.tsx --format <format>` copies that format's template.
3. Read the format's reference (`docs/<format>.md`), then write the page. Data goes inline: the page is one file.
4. `better-artifact build <repo>/plans/artifacts/<slug>.tsx` writes `<slug>.html` beside it. Fix any `warning: type:` lines it prints.
5. Look at it before you send it: open the HTML in a browser at desktop width and at 390px, every view (each tab, slide, section or item is `#<id>` in the URL).
6. Publish or send the `.html` and keep the `.tsx` next to it, so the next edit is a rebuild, not a rewrite.

## The brand

Each page takes its project's colour, name and logo, looked up from the repo the page sits in (the folder name, lowercased, is the slug):

1. `<repo>/.claude/brand.json`, the project's own (logo path relative to that file)
2. `$BETTER_ARTIFACT_BRANDS/<slug>.json`
3. `~/.claude/brands/<slug>.json`
4. the demo brand

`better-artifact brand show <slug>` says which one it found. When the build says `not registered`, add the brand before you send anything: find the project's real primary colour (its Tailwind theme, CSS variables, app.json, design notes) and its square mark or app icon, then run `better-artifact brand add <slug> --name "<Product>" --color "#rrggbb" --logo <file>`, adding `--here` to store it in the repo. If the colour is too light to carry white text, also pass `--hero` with a deeper shade. Never invent a logo; without one the page shows a monogram. `--project <slug>` builds with another project's brand.

## Blocks

The blocks work inside every format. All are in `src/kit/index.ts`; `examples/report.tsx` uses every one.

| Block | For |
| --- | --- |
| `Decisions` + `Decision owner title pick due done` | Calls someone has to make, each with your recommendation |
| `Stats items` | Figures with a delta and trend |
| `BarList items` | A ranked quantity, horizontal bars |
| `DataTable columns rows` | A real table; it stacks on a phone |
| `Steps` + `Step title owners status` | A sequence, with who owns each step and which can start now |
| `Checklist items` | Done and not done |
| `Callout tone title` | A risk (`warn`, `risk`), good news (`good`) or a note (`brand`) |
| `Points` + `Point icon title` | Short facts in a grid; icons from `lucide-react` |
| `People` + `Person name role` | Who does what |
| `Message to from` | An email or message ready to send, with a copy button |
| `PhoneFrame` | A phone around a mock screen; write the screen in Tailwind inside it |
| `Grid cols`, `Split aside` | Two or three columns; a sticky side panel beside the main column |
| `Details title` | Reference material folded away |
| `Card`, `Badge`, `Button`, `Avatar`, `Owners`, `Code`, `Path`, `Kbd`, `Table` parts | Building blocks for anything custom |

Custom markup uses Tailwind classes, with `brand-50` … `brand-900` for the project colour and `zinc` for neutrals. Don't write a `<style>` block or new colours: the look comes from the kit, so every page matches.

## Style

- Light, one theme. No dark mode, no theme toggle.
- No eyebrow labels above headings, no taglines under titles, no helper text under sections. If a section needs a caption to make sense, rename or regroup it.
- No full stop at the end of a heading.
- The title states the finding ("Version 2.4 is ready for March 3"), never the topic ("Launch status"), in every format.
- Short: the first screen (the hero and first tab, the first slides, the top row of tiles, the lead, the counts and first item) is what most readers will see. Put long registers in a later tab or a `Details`.
- Real numbers and names only. Mark sample data as sample, once, in `sources`.
