# Compare

Options side by side as columns, criteria as grouped rows, the recommended option set apart as a coloured spine down the table, and a verdict card that says why. For choosing between options: vendors, plans, prices, approaches, us against a competitor. Start one with `better-artifact new <page.tsx> --format compare`; `examples/compare.tsx` uses every part.

Plus Jakarta Sans throughout. The brand colour marks the pick: its column head, its spine and the verdict card's header. Green marks the best value in each row, whichever column it's in.

## The page

```tsx
import { Compare, CompareOption, CompareGroup, CompareRow, CompareCurve, Section } from "better-artifact";

export default function Page() {
  return (
    <Compare title="Tracewell is cheapest once we pass 4M events" summary="The trade-off in a sentence or two."
      date="March 3, 2026" recommend="tracewell" why={["$15,600 a year at 9M events", "Session replay included"]}
      but="At today's 3M events Faultline is $1,800 cheaper." sources={["docs/pricing.md"]}>
      <CompareOption id="beacon" name="Beacon" figure="$14,400" per="a year, what we pay now" bestFor="Staying put" />
      <CompareOption id="tracewell" name="Tracewell" figure="$13,200" per="a year" bestFor="Growing" />
      <CompareGroup id="cost" title="What it costs a year">
        <CompareRow label="Today" detail="3M events" best="low" format={usd} values={{ beacon: 14400, tracewell: 13200 }} />
        <CompareRow label="Session replay" values={{ beacon: false, tracewell: true }} />
      </CompareGroup>
      <Section title="Faultline is cheaper until about 4.3M events">
        <CompareCurve from={1} to={12} series={[{ label: "Beacon", option: "beacon", y: beacon }, …]} />
      </Section>
    </Compare>
  );
}
```

- **Compare**: the title is the `<h1>` and states the verdict. Beside it, the verdict card: `Why <pick>`, the `why` reasons and the `but` line. Then the table, then anything else you put after the groups (sections, callouts, a curve), then the footer with `sources`.
- **CompareOption**: one column. `figure` is the headline number under the name (a price, a fee), `per` its unit or condition, `us` puts the brand's logo on your own product, `bestFor` fills the table's last row.
- **CompareGroup**: a heading row and its rows. Its `id` is the `#hash` that links to it.
- **CompareRow**: one criterion, one value per option in `values`, keyed by option id (a missing id shows a dash).

## Values

| Value | Shows |
| --- | --- |
| `true` / `false` | A green tick / a grey cross |
| `{ mark: "partial", note }` | An amber half mark (`"yes"` and `"no"` too), with a note under it |
| `1500` | A number, written by the row's `format` (default en-US grouping) |
| `{ value, display, note }` | `display` (ranked by `value`), the note beside it, under it on a phone |
| `"Annual"` or `{ text, note }` | Short text |
| `{ rating: 4, of: 5, note }` | A row of bars |
| `null` | A dash: no data |

`best` on a row: `"low"` or `"high"` picks the winning number or rating; an option id (or ids) marks a text or mark row's winner. The winner gets a green pill. A tie across every option marks nothing.

## Parts

| Part | Props | For |
| --- | --- | --- |
| `Compare` | `title summary date recommend why but sources` | The root: header, verdict card, table, footer |
| `CompareOption` | `id name figure per us bestFor` | A column |
| `CompareGroup` | `id title` | A group of rows under a heading |
| `CompareRow` | `label detail values best format` | A criterion; `detail` is a short value beside the label ("$40") |
| `CompareCurve` | `from to series better x y xTicks yMax` | How the options trade places as one quantity grows: lines per option, the stretches where the pick wins tinted, every crossing marked. `series` is `{ label, option, y: (x) => number, dashed }[]` |

Kit blocks work after the table: `Section`, `Callout` for a risk, `Points` for where each one wins, `DataTable`, `Details` for the long register.

## Rules

- The title is the verdict ("Tracewell is cheapest once we pass 4M events"), never the topic ("Monitoring vendors").
- Two to five options. With more than two, a phone shows the pick beside one other and a chooser switches the other.
- Say where the pick loses, in `but`. A comparison that hides it isn't trusted.
- "Differences only" appears when some rows are the same for every option, and hides them; on a phone it hides rows where the two options on screen match.
- Row labels name the criterion; group titles say what the rows compare. No captions or helper lines: if a row needs one, rename it or put the fact in a `note`.
- Without JS the whole table is in the HTML; the switch and the phone chooser appear once the page hydrates. Print shows every row and column.
