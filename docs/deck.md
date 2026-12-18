# Deck

Full-screen 16:9 slides, one idea each, for presenting: a meeting update for a client, a pitch, a talk, a walk-through with the CEO. Slides are drawn on a 1280×720 canvas scaled to the window (sharp at any size) with a slim progress bar under them; on a phone, a small window or with JS off they reflow into a scroll of full-width slides; printed, they come out one slide per 16:9 page. Start one with `better-artifact new <page.tsx> --format deck`; `examples/deck.tsx` uses every layout.

## The page

```tsx
import { Deck, Slide, Decisions, Decision } from "better-artifact";

export default function Page() {
  return (
    <Deck title="Spring launch is on track for March 3" date="February 9, 2026" by="Maya, for the leadership team" sources={["W:\\code\\app\\plans\\launch.md"]}>
      <Slide layout="numbers" title="Ready to ship, and ahead of last spring" figures={[{ value: "Mar 3", label: "Launch" }, { value: "92%", label: "Checklist done" }]} />
      <Slide layout="section" title="What's left" />
      <Slide layout="statement" title="Every store opens with the new bikes on the floor" notes="Say the date twice." />
      <Slide title="Two calls for this meeting">
        <Decisions>…</Decisions>
      </Slide>
    </Deck>
  );
}
```

- **The cover** is drawn from the `Deck` props: logo, name, date, the title in the hero colour, `by`, and the list of section titles. Don't add a title slide at the start.
- **Sections** split a talk of more than about eight slides. Each section slide shows the agenda with the current part in bold; the progress bar leaves a gap between sections.
- **Present**: ← → Space PageUp PageDown Home End; click or tap the left third of a slide to go back, the rest to go forward; swipe. `G` or `Esc` shows every slide as a thumbnail, `N` shows the notes. `#<slide id>` or `#<n>` opens a slide; moving updates the hash.

## Parts

| Part | Props | For |
| --- | --- | --- |
| `Deck` | `title date by notes sources` | The root. `title` is the point of the talk, as a sentence; it is the cover and the page title. `sources` print after the last slide when scrolling and under the overview |
| `Slide` | `id title notes layout` | One slide. `id` defaults to the title, slugged. `notes` are speaker notes (N) |
| `layout="content"` (default) | `children` | Any blocks: DataTable, Steps, Decisions, BarList, Callout, Points, Checklist… They are zoomed to the largest size that fits (up to 1.8×), so keep them short |
| `layout="numbers"` | `figures: { value, label }[]` | Two to four big figures. Values share one size, sized to the longest |
| `layout="list"` | `points: (string \| { title, body })[]` | Three to five points beside the title |
| `layout="statement"` | `children?` | One big sentence on a brand tint. Children: one short line that backs it, at most |
| `layout="split"` | `visual flip? children` | Words beside a visual on a brand tint: a `PhoneFrame` mock, a `BarList`, a `Checklist` in a card. `flip` puts the visual on the left |
| `layout="quote"` | `by role?` | A customer or stakeholder's words; `title` is the quote |
| `layout="section"` | | A part of the talk, in the hero colour, with the agenda |
| `layout="title"` | `by?` | A closing slide in the hero colour ("See you on March 3") |

Types: `DeckProps`, `SlideProps`, `DeckFigure`, `DeckPoint`.

## Rules

- One idea per slide, and the title says it: "Pre-orders are up 38%", not "Pre-orders". No period at the end.
- Trim, don't cram: a content slide that needs more than a table of seven rows or four steps is two slides. A block shrunk below 1× is the sign.
- No eyebrows, subtitles or captions on a slide; the slide number and logo in its corner are the only chrome.
- Notes are for the presenter; everything the audience must read is on the slide.
- Type: Bricolage Grotesque (`font-deck`) for titles and figures, Geist for everything else. Custom markup inside a slide uses the `deck:` variant for canvas-only styles (stage, overview, print), and plain classes for the scroll layout.
- No `window`, `document` or `Date.now()` during render; the deck reads the window size and hash after it loads.
