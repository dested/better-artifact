# Timeline

What happens when: a launch path, a build in waves, a roadmap, the history of a project. A header with the title and the next milestone or two (with a countdown when the axis has dates), then a chart: lanes of bars on a time axis, diamond milestones, a today line and thin connectors for what waits on what. Click any bar, milestone or event and its detail opens in a panel on the right; the page makes room for it rather than covering the chart. On a phone the same items read as a vertical timeline grouped by month (or stage), and an item opens full-screen.

Use it when the reader's question is "when" and "what's in the way". For a plan with no timing, use the Report's Steps; for who holds what right now, the Board.

## Skeleton

```tsx
import { Timeline, TimelineLane, TimelineBar, TimelineMilestone, TimelineEvent, Callout, Section } from "better-artifact";

export default function Page() {
  return (
    <Timeline title="Larkspur 2.0 ships March 3 if checkout lands by February 13" summary="…" date="January 28, 2026"
      today="2026-01-28" sources={["…"]}>
      <TimelineEvent date="2026-02-09" end="2026-02-11" label="Team offsite" />
      <TimelineLane label="iOS">
        <TimelineBar id="checkout" start="2026-01-19" end="2026-02-13" label="New checkout" state="risk"
          owner={["Sam Okafor", "Lee Park"]} after={["api-frozen"]}>
          <p>Why it's late.</p>
          <Callout tone="warn" title="What closes the gap">…</Callout>
        </TimelineBar>
        <TimelineMilestone id="freeze" date="2026-02-13" label="Code freeze" owner="Ana Ruiz" after={["checkout"]} />
      </TimelineLane>
      <Section title="Two calls before Friday">…</Section>
    </Timeline>
  );
}
```

No dates, only an order? Give the root `stages` and name stage ids wherever a date goes:

```tsx
<Timeline stages={[{ id: "build", label: "Build" }, { id: "beta", label: "Beta", when: "Dec 19 – Jan 4" }, { id: "ship", label: "Ship" }]} today="build" …>
  <TimelineLane label="Store"><TimelineBar start="build" end="beta" label="The packet" /><TimelineMilestone date="beta" label="Submit" /></TimelineLane>
</Timeline>
```

`better-artifact new <path> --format timeline` copies a starting page; `examples/timeline.tsx` uses every prop with blocks inside items.

## Components

| Component | Props | Notes |
| --- | --- | --- |
| `Timeline` | `title` `summary` `date` `today` `start` `end` `stages` `eventsLabel` `sources` | The root. `title` is the `<h1>`. `today` (ISO date, or a stage id) places the today line: it never reads the clock. `start`/`end` (ISO) pin the axis; by default it fits the items, padded to the unit |
| `stages` | `{ id, label, when? }[]` | An ordered axis instead of dates. `when` is dates in words the stage is known to hold, shown under its label and never used to place anything. `today` then names the current stage, which is tinted |
| `TimelineLane` | `label` `children` | A row: a workstream, a team, a person. Items that overlap stack into sub-rows on their own |
| `TimelineBar` | `id` `start` `end` `label` `state` `owner` `when` `after` `children` | A span, `end` inclusive. `state`: `done`, `now`, `next` (default), `risk`. `owner` a name or a list (initials show on wide bars). `when` replaces the computed dates in words. `after` lists ids it waits on; each draws a connector. `children` is the detail: any blocks |
| `TimelineMilestone` | `id` `date` `label` `state` `owner` `when` `after` `edge` `children` | A diamond. Upcoming ones (not `done`, on or after today) fill the header's Next card, two at most. `edge` (stage axes only): `start`, `middle` or `end` (default: a gate that closes the stage) |
| `TimelineEvent` | `id` `date` `end` `label` `when` `children` | A dated note for the whole plan (a holiday, a review slowdown) on its own strip above the lanes. With `end` it also shades its days across every lane. Root-level only |
| anything else | | Rendered under the chart: `Section`, `Decisions`, `DataTable`… |

`id` defaults to a slug of the label; set it when something links to it (`after`, a `#hash`). Every block works inside a bar, milestone or event; plain `<p>` and lists get a reading rhythm.

## The axis

- Dates: days for a range up to five weeks, weeks (Monday ticks under month names) up to about six months, months beyond. The today line and its pill sit on the `today` day.
- Stages: equal columns in the order given, numbered. A bar spans `start` to `end` stages; a milestone sits on its stage's edge.

## What the reader gets

- Click or tap any item: the panel shows its dates, lane, owners, state, what it waits on and what waits on it (both links), then its body. The item and its connectors stay sharp; the rest fades.
- The picked item is in the hash (`#freeze`), so any item can be linked; opening a link scrolls the chart to it. Esc closes, ← → (or k j) step through items in time order.
- Without JS, every bar is a link and every item's detail reads in order under the chart. Printing gives the chart, then every detail.

## Rules

- Never invent dates to fill an axis. If the source has an order and a few dates, use `stages` and put the known dates in `when`.
- `today` is the page's as-of date, so the page reads the same next week.
- Labels short: they sit inside a bar. The detail carries the rest.
- `risk` for what threatens a date, not for everything open; one or two per page. `now` for what's in flight today.
- `after` only for real waits. Three or four connectors carry the plan's logic; twenty are noise.
- Five to eight lanes. More than that is two pages, or an Explorer.
- Sample data marked once in `sources`.
