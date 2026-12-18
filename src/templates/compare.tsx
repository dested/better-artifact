// A better-artifact Compare page. Build: better-artifact build <this file>   (better-artifact --help)
// The brand (colour, logo, name) comes from the repo this file sits in. One file: keep data inline.
// Reference: docs/compare.md. examples/compare.tsx uses every part.
import { Callout, Compare, CompareGroup, CompareOption, CompareRow, Section } from "better-artifact";

export default function Page() {
  return (
    <Compare
      // The verdict, as a sentence. It's the page's <h1>.
      title="Option B is the better buy for the next two years"
      summary="One or two sentences: the trade-off in plain words, and where the pick loses."
      date="December 1, 2026"
      // The id of the option you recommend: its column becomes the coloured spine.
      recommend="b"
      // Two to four reasons, one line each, and where the pick loses.
      why={["The first reason, with its number", "The second reason", "The third reason"]}
      but="Where another option wins, said plainly."
      sources={["docs/pricing.md"]}
    >
      {/* Columns, in the order you want them read. `us` puts the brand's logo on your own product. */}
      <CompareOption id="a" name="Option A" figure="$1,200" per="a year" bestFor="Staying small" />
      <CompareOption id="b" name="Option B" figure="$1,500" per="a year" bestFor="Growing" />

      {/* Rows, grouped. A value can be true/false (a mark), { mark: "partial" }, a number, text,
          { rating: 4 }, { value, display, note } or null (no data). `best` marks the winner. */}
      <CompareGroup id="cost" title="What it costs">
        <CompareRow label="A year at today's size" best="low" format={(n) => `$${n.toLocaleString("en-US")}`} values={{ a: 1200, b: 1500 }} />
        <CompareRow label="A year at twice the size" best="low" format={(n) => `$${n.toLocaleString("en-US")}`} values={{ a: 2400, b: 1900 }} />
      </CompareGroup>
      <CompareGroup id="features" title="What you get">
        <CompareRow label="The feature that matters" values={{ a: false, b: true }} />
        <CompareRow label="A feature both have" values={{ a: true, b: true }} />
        <CompareRow label="Support" best="b" values={{ a: "Email", b: { text: "Phone", note: "Within an hour" } }} />
      </CompareGroup>

      {/* Anything else goes after the table: a CompareCurve, a Callout, Points. */}
      <Section title="One thing to settle first">
        <Callout tone="warn" title="The risk, as a line">What it would cost and who owns it.</Callout>
      </Section>
    </Compare>
  );
}
