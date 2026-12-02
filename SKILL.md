---
name: better-artifact
description: Build a polished, branded report page as one self-contained HTML file (React, Tailwind and shadcn-style components, tabs, the project's own colour and logo), ready to publish as a claude.ai artifact or send to someone. Use whenever a session makes a report, status page, plan, brief, analysis, decision page, research write-up or any HTML page for a person to read, and when asked for a "better artifact", "a page I can send", "make it look good", "brand it" or "use the project's colours".
---

# better-artifact

One `.tsx` file in, one `.html` file out. The page is server-rendered (readable without JavaScript, and by the next agent that reads it), then hydrated so tabs and copy buttons work. Fonts, logo, CSS and JS are all inline, so the file works anywhere: a claude.ai artifact, an email attachment, a local file.

The CLI is `bun <this skill's folder>/src/cli.ts` (or `better-artifact` after `bun link` in this folder). On first use, run `bun install` in this folder.

## Make a page

1. `better-artifact new <repo>/plans/artifacts/<slug>.tsx` copies the template.
2. Write the page (below). Data goes inline: the page is one file.
3. `better-artifact build <repo>/plans/artifacts/<slug>.tsx` writes `<slug>.html` beside it. Fix any `warning: type:` lines it prints.
4. Look at it before you send it: open the HTML in a browser at desktop width and at 390px, every tab (each tab is `#<id>` in the URL).
5. Publish the `.html` (for example with the Artifact tool) and keep the `.tsx` next to it, so the next edit is a rebuild, not a rewrite.

## The brand

Each page takes its project's colour, name and logo, looked up from the repo the page sits in (the folder name, lowercased, is the slug):

1. `<repo>/.claude/brand.json`, the project's own (logo path relative to that file)
2. `$BETTER_ARTIFACT_BRANDS/<slug>.json`
3. `~/.claude/brands/<slug>.json`
4. the demo brand

`better-artifact brand show <slug>` says which one it found. When the build says `not registered`, add the brand before you send anything: find the project's real primary colour (its Tailwind theme, CSS variables, app.json, design notes) and its square mark or app icon, then run `better-artifact brand add <slug> --name "<Product>" --color "#rrggbb" --logo <file>`, adding `--here` to store it in the repo. If the colour is too light to carry white text, also pass `--hero` with a deeper shade. Never invent a logo; without one the page shows a monogram. `--project <slug>` builds with another project's brand.

## The page

```tsx
import { Report, Tabs, Tab, Section, Decisions, Decision } from "better-artifact";

export default function Page() {
  return (
    <Report title="The finding, as a sentence" summary="What's true and what the reader does about it." date="March 3, 2026"
      stats={[{ value: "Mar 3", label: "Launch" }, { value: "41%", label: "Retention" }]} sources={["W:\\code\\repo\\plans\\plan.md"]}>
      <Tabs>
        <Tab id="decide" label="Decide" count={2}>…</Tab>
        <Tab id="plan" label="Plan">…</Tab>
      </Tabs>
    </Report>
  );
}
```

- **Report**: the hero band in the brand colour with the logo, title, summary and two to four headline figures, then the body, then a footer with the date and sources. The title states the finding ("Version 2.4 is ready for March 3"), never the topic ("Launch status").
- **Tabs**: two to five, named for what the reader does there (Decide, Numbers, Plan, Team, Sources). The first tab holds what needs the reader. A short page can skip tabs and put Sections straight in the Report.
- **Section**: a heading that states its point, then blocks.

Blocks (all in `src/kit/index.ts`; `examples/launch.tsx` uses every one):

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
- Short: the title, summary and first tab are what most readers will see. Put long registers in a later tab or a `Details`.
- Real numbers and names only. Mark sample data as sample, once, in `sources`.
