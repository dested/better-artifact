# Updates

- 2026-12-01: first version. Kit (Report, Tabs, 15 blocks, shadcn-style primitives), one-file build with SSR and hydration, brand registry with per-repo `.claude/brand.json`, demo brand and example, skill file.
- 2026-12-01: tabs are a segmented track with the active tab as a solid pill in the brand's hero colour; on phones the active tab scrolls into view and the strip fades at the edge.
- 2026-12-17: four new formats beside the Report: Deck, Dashboard, Doc, Explorer (`src/kit/formats/`), each with its own fonts, template, example and `docs/<format>.md`. `formats` and `examples` commands, `new --format`; the skill asks the user which format before building.
- 2026-12-17: seven more formats (Board, Timeline, Compare, Briefing, Runbook, Diagram, Pitch), twelve in all, each with a picker preview; `better-artifact pick` opens a page that draws the title in every format with one recommended and prints the reader's click. Eight more fonts in the menu.
- 2026-12-17: the site, better-artifact.dested.com: a landing page built with the Pitch format, every format's example live, the picker as a showcase. README leads with the picker and a clickable grid of the twelve. `pick --links` (showcase cards link instead of reporting a click), `PitchAsk command` (commands to run, with a copy button), `build` writes a favicon and takes extra `head` tags.
