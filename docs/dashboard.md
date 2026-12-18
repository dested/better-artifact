# Dashboard

One screen of tiles under a slim top bar (logo, name, title, one status pill, the as-of date), on a cool grey canvas. No hero band. For numbers and states to glance at: where a project stands, costs, ad and App Store results, a launch countdown. Start one with `better-artifact new <page.tsx> --format dashboard`; `examples/dashboard.tsx` uses every tile.

## The page

```tsx
import { Dashboard, TileNote, TileKpi, TileCountdown, TileTrend, TileStatus } from "better-artifact";

export default function Page() {
  return (
    <Dashboard title="Launch week" date="Dec 1, 2026" status={{ tone: "good", label: "On track" }} sources={["W:\\code\\app\\plans\\launch.md"]}>
      <TileNote span={6}>Installs have beaten plan nine days running.</TileNote>
      <TileCountdown title="Version 2.0 goes live" at="2026-12-04T10:00" from="2026-12-01T09:00" />
      <TileKpi title="Installs" value="32,140" delta="+18% vs plan" trend="up" spark={[…]} />
      <TileTrend title="Daily installs" span={8} labels={[…]} series={[{ name: "Installs", values: […] }]} />
      <TileStatus title="Release" span={4} rows={[{ label: "App Review", state: "Approved", tone: "good" }]} />
    </Dashboard>
  );
}
```

- **The grid**: 12 columns on desktop, 6 on a tablet, 2 on a phone. A tile's `span` is 3, 4, 6, 8 or 12 desktop columns. On a phone KPI and countdown tiles go two-up (`phone={1}`), the rest full width (`phone={2}`).
- **The first row carries the point**: the brand note, then the countdowns or the headline KPIs. A typical board fits one 1440×900 screen.
- **Sections**: past about a dozen tiles, group them in `DashboardSection`s. Their titles become jump links in the top bar, and each `#id` links to its section.

## Parts

| Part | Props | For |
| --- | --- | --- |
| `Dashboard` | `title date status sources` | The root: top bar, the grid, a footer with the date and sources |
| `DashboardSection` | `id title` | A heading and its own row of tiles; linkable as `#id` |
| `Tile` | `title span phone id status meta` | A plain tile around any block (Checklist, DataTable, Meter, Steps…) |
| `TileNote` | `tone span` | The one or two sentences that matter, set large. `brand` (default) fills it with the brand colour: once per board. `warn`, `risk`, `good`, `plain` |
| `TileKpi` | `title value unit delta trend good spark progress` | One number. `delta` is signed against a named period; `trend` up/down/flat; `good={false}` when up is bad. `spark` takes ~12 points; `progress` draws a meter |
| `TileCountdown` | `title at from live` | Time to one event. ISO wall-clock strings; a date-only `from` counts in days ("Tomorrow"), a time counts in hours. `live` ticks from the reader's clock |
| `TileTimeline` | `title events` | Dated events on a rail, each `done`, `now` or `next`. Across in a wide tile, down in a narrow one |
| `TileTrend` | `title labels series value delta kind target format` | Change over time: area (default) or line, one series in the brand colour or two (the second dashed grey, for plan or last period). `target` draws a dashed reference line. Crosshair readout on hover and arrow keys |
| `TileBars` | `title items layout highlight format` | `rank`: horizontal bars with values. `columns`: an order like weeks. `highlight` accents one item and greys the rest. Items keep the order given |
| `TileStatus` | `title rows` | Rows of dot, label, state and optional date. The header tallies the tones unless `meta` is set |
| `TileTable` | `title columns rows align` | A compact table; `align` right for numbers. Rows stack in a narrow tile |
| `Sparkline` | `values label` | A small trend line, the latest step in the brand colour |
| `Meter` | `label value max display tone` | Progress against a whole; the track is a lighter step of the fill |
| `DashboardStatus` | `tone` | A dot and a word, as a pill: for table cells and headers |

Tones everywhere: `good` (green), `warn` (amber), `risk` (red), `neutral` (grey), `brand`.

## Rules

- Numbers are the design. A tile's title is its one label, sentence case, no period, never a caption explaining the tile.
- A state is always a dot and a word; colour never carries it alone.
- One brand note per board. A second note is `warn`, `risk` or `good`, and still one sentence.
- Plot only real data. No series means no trend tile: use a KPI, a status list or a timeline.
- Charts are inline SVG with HTML labels; every value is in the markup (trend data sits in a screen-reader table), so the page reads with JS off.
- Dates in `TileCountdown` are wall-clock strings, never `new Date()` in the page: the server and the browser must render the same markup.
- Type: Space Grotesk for figures and labels, JetBrains Mono for dates, ticks and columns of numbers. Use `font-dash` and `font-dash-mono` in a plain tile's markup.
