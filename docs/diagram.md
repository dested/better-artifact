# Diagram

How a system fits together: an architecture, a data flow, devices talking to each other, an org, a process. A light header with the title and up to four figures, then the drawing on a dotted canvas beside a side panel. Click a box and its detail opens in the panel, its arrows light up and the rest dims; drag to pan, wheel or pinch to zoom, Fit to reset. An optional walk-through in the panel lights up the drawing one step at a time. On a phone the drawing fits the width (pinch to zoom) and every box follows as a card.

Use it when the reader's question is "how do these pieces connect". For a finding with figures and decisions, use the Report; for many items of one kind, the Explorer; for things in order over time, the Timeline.

## Skeleton

```tsx
import { Diagram, DiagramNode, DiagramEdge, DiagramGroup, DiagramFlow, DiagramStep, Callout, Code } from "better-artifact";

export default function Page() {
  return (
    <Diagram title="Every order reaches the kitchen in under two seconds" summary="…" date="March 3, 2026"
      stats={[{ value: "1.4 s", label: "Order to kitchen" }]} sources={["…"]}>
      <DiagramGroup id="customers" label="Customers" icon={Users}>
        <DiagramNode id="phone" col={0} row={0} kind="phone" label="Phone app" line="Expo, iOS and Android"
          fields={{ Where: <Code>apps/mobile</Code> }}>
          <p>The detail: any blocks.</p>
        </DiagramNode>
      </DiagramGroup>
      <DiagramNode id="api" col={1} row={0} kind="service" label="Orders API" line="Checks and stores each order" />
      <DiagramEdge from="phone" to="api" label="HTTPS" note="One request per order." />
      <DiagramEdge from="api" to="pay" label="charge" both dashed />
      <DiagramFlow title="What happens when someone orders">
        <DiagramStep title="The app sends the basket" focus={["phone", "api"]}>One request.</DiagramStep>
      </DiagramFlow>
      <Callout title="One weak spot">…</Callout>
    </Diagram>
  );
}
```

`better-artifact new <path> --format diagram` copies a starting page; `examples/diagram.tsx` uses every component.

## Components

| Component | Props | Notes |
| --- | --- | --- |
| `Diagram` | `title` `summary` `date` `stats` `sources` `direction` | The root. `title` is the `<h1>`: the point of the drawing. `stats` two to four `{ value, label }`. `direction` (`"right"` or `"down"`) only matters for the automatic layout |
| `DiagramNode` | `id` `label` `line` `kind` `icon` `tone` `col` `row` `fields` `children` | A box. `id` is the `#hash`. `label` two or three words, `line` one short line (two lines at most on the box). `fields` sit at the top of the detail, `children` is its body (any blocks) |
| `DiagramEdge` | `from` `to` `label` `note` `dashed` `both` | An arrow between node ids. `label` short, drawn on the line; `note` longer, shown in both boxes' "Connected to" list. `dashed` for a fallback or occasional path, `both` for two-way |
| `DiagramGroup` | `id` `label` `icon` `children` | A dashed region around the nodes inside it: a device, a team, a network. One level, no nesting |
| `DiagramFlow` | `title` `children` | A walk-through in the panel's overview. Its title states what happens |
| `DiagramStep` | `id` `title` `focus` `children` | One step. `focus` is the node ids it lights up; arrows between them light up too. `id` defaults to `step-1`, `step-2`… |

Kinds (pick the icon): `device` `phone` `desktop` `app` `service` `database` `queue` `storage` `person` `team` `external` `cloud` `network` `module` `file` `bot` `lock`. `icon` takes any lucide icon instead. Tones (the icon tile): `brand` (default) `sky` `violet` `amber` `emerald` `rose` `zinc`.

Anything else placed in the root (Sections, Callouts, Checklists, tables) reads in the panel's overview under the walk-through. Blocks in the panel are one column wide.

## Layout

- Give every node `col` and `row` (from 0; halves like `row={1.5}` sit between rows), or give none and they're laid out in layers from the edges, left to right (`direction="down"` for top to bottom). Mixed is laid out automatically.
- Arrows are routed square with rounded corners, leave and enter on the facing sides, spread along a side so they don't cross at the box, and get their own lane where they share a gap. Labels go on the longest run, clear of boxes and other labels.
- Grid for real systems: put what talks to the outside on the left, storage on the right, and the fallbacks between rows. Keep it to about five columns and five rows; split a bigger system into two pages.

## What the reader gets

- The canvas fits the drawing on load and on resize until the reader pans or zooms. Wheel zooms at the cursor, drag pans (a drag never clicks a box), pinch zooms on touch, `+` `-` `0` and arrows work when the canvas has focus, Esc closes the pick.
- Picking a box or a step puts its id in the hash (`#api`, `#step-2`), so any box or step can be linked; a link from the panel brings the box into view. With a step on, ← → walk the flow.
- Without JS, the drawing scrolls at full size and every box's detail reads in order under the walk-through. Printing gives the drawing scaled to the page, then every detail.

## Rules

- The title is the point the drawing makes, not "Architecture".
- Labels short and plain: "Orders API", not "Order Management Service v2". The line says what it does.
- Label an arrow only when it says what crosses it or how; the note carries the rest.
- The drawing is the page: notes in the root are a few short blocks, not a second report.
- Real names and numbers; sample data marked once in `sources`.
