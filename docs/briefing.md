# Briefing

A digest that catches someone up, read in two minutes: a masthead, the lead story, then short items grouped by project or person, with a rail of what needs the reader. For a day, a week, "while you were away", call notes across projects. Start one with `better-artifact new <page.tsx> --format briefing`; `examples/briefing.tsx` uses every part.

The look is a morning paper on warm stock: a Fraunces nameplate over a double ink rule, the title as a big Fraunces headline, sections that open on an ink rule with a lettered mark, and one box in the brand's colour for what needs the reader. Everything read is Onest. On a desktop the rail sits beside the lead and, below its boxes, a sticky index of the sections; on a phone it's one column (lead, rail, a sticky strip of sections, the sections).

## The page

```tsx
import { Briefing, BriefingLead, BriefingRail, BriefingAsks, BriefingAsk, BriefingSection, BriefingItem } from "better-artifact";

export default function Page() {
  return (
    <Briefing title="Friday: 33 sessions, 15 repos, three new tools by night" name="Your Friday" date="December 4, 2026" sources={["…"]}>
      <BriefingLead figures={[{ value: "150", label: "messages from you" }]}>Two or three sentences.</BriefingLead>
      <BriefingRail>
        <BriefingAsks title="Needs you">
          <BriefingAsk title="Send Priya the pricing note" pick="Before Thursday's release">Why, in a line.</BriefingAsk>
        </BriefingAsks>
        <BriefingAsks title="Coming up" tone="plain">
          <BriefingAsk when="Mon 8 AM" title="Send the client the update page" />
        </BriefingAsks>
      </BriefingRail>
      <BriefingSection id="mobile" title="Mobile" headline="2.4 is live on both stores">
        <BriefingItem time="1:55p" tone="good" title="Staged rollout reached 100%" links={[{ label: "PR 412", href: "…" }]}>Detail.</BriefingItem>
      </BriefingSection>
    </Briefing>
  );
}
```

- **Briefing**: `title` is the lead story's headline and the page's `<h1>`: what happened, as a sentence. The masthead shows `name` (the nameplate; the brand's name by default), the `date` or period, the item count (counted for you) and any `meta`.
- **BriefingLead**: the standfirst under the headline (a string, or one or two `<p>`) and up to four `figures`, set inline. Place it first.
- **BriefingRail**: whatever is inside goes to the rail. Leave it out and the page is one centred column with the section strip on top.
- **BriefingSection**: `title` is the project or person, short: it names the section in the index and gives the mark its letters. `headline` says what happened there and is set after it on the same line, lighter. Its `id` is the `#hash`.
- **BriefingItem**: a bold first line that says what happened, then one to three lines of detail. `time` holds a column on a desktop and leads the first line on a phone; a section with no times drops the column.

## Parts

| Part | Props | For |
| --- | --- | --- |
| `Briefing` | `title name date meta index sources` | The root: masthead, lead, rail, sections, footer. `index` forces the section index on or off (on from three sections) |
| `BriefingLead` | `figures children` | The standfirst and the numbers that tell the story |
| `BriefingRail` | `children` | The rail beside the lead (after it on a phone) |
| `BriefingAsks` | `title tone id count` | A box of asks. `tone="hero"` (default) is the brand colour, for the one box that matters; `"plain"` is white |
| `BriefingAsk` | `title when pick href children` | One thing for the reader: `pick` is the recommended answer; `when` ("Mon 8 AM") is set as a small calendar stub |
| `BriefingSection` | `id title headline mark count` | A group of items. `mark` overrides the letters (one to three) or takes an `<img>` logo |
| `BriefingItem` | `title time tag tone href links id` | One item. `tone`: `good` (done), `warn` (watch), `risk` (broken) are dots, `brand` (new) a ring. `tag` labels a sub-project or person; `links` are small links after the detail (tasks, commits, PRs) |

Kit blocks work inside a section between items: `Callout` for a note or "leave this alone", `BarList` or `Stats` for a figure that needs more than a line, `DataTable`, `Details` for anything long.

## Rules

- The title is the news, not the topic: "2.4 shipped and churn fell to 3.1%", never "Weekly update".
- Short. An item is one bold line and at most three lines of detail; trim rather than cram. Put numbers inline.
- Order sections by what the reader cares about most, items by time inside a section. Put "Also" and "Still running" last.
- Asks go in the rail, worded as the call or the action, with your pick where there is one. Only one `hero` box.
- No eyebrows, taglines or captions; the section's `headline` sits on the title's line, never above or under it. No period at the end of a heading.
- Fraunces is for the nameplate, the headline, figures and marks only; body text stays sans.
- Print: white paper, no index, the rail after the lead, items never split across pages, link URLs printed after task links.
