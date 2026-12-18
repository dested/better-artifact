# Pitch

Selling one idea on one page, built like a product's landing page: an app to a friend or a possible co-founder, a project to a client, a feature to the team. A slim sticky bar (logo, section links, the ask), a hero with the promise as the `<h1>` beside the product standing in a slab of the brand colour, then how it works, what it does, the product shown, proof, and the ask on the hero colour. Start one with `better-artifact new <page.tsx> --format pitch`; `examples/pitch.tsx` uses every part.

Type carries it: Sora (`font-pitch`) for the promise, section headings, figures and buttons, Geist for reading. The brand colour is used boldly in one place, the hero slab, and for the one way in (the buttons); the hero colour marks features and steps and carries the ask.

## The page

```tsx
import { Pitch, PitchHow, PitchStep, PitchFeatures, PitchFeature, PitchProof, PitchAsk, PitchPhone } from "better-artifact";

export default function Page() {
  return (
    <Pitch name="Bench" promise="Every repair booked, on the stand and ready on time" summary="One or two sentences."
      status="Live in two stores from April 7" cta="Book a demo" date="February 9, 2026"
      visual={<PitchPhone src="data:image/png;base64,…" alt="The booking screen" />} sources={["…"]}>
      <PitchHow id="how" nav="How it works" title="Three taps from booking to pickup">
        <PitchStep title="The rider picks a slot" visual={<PitchPhone>…mock screen…</PitchPhone>}>One line.</PitchStep>
      </PitchHow>
      <PitchFeatures id="features" nav="Features" title="Built for a workshop" tone="tint">
        <PitchFeature icon={Wrench} title="Parts on the job">A line or two.</PitchFeature>
      </PitchFeatures>
      <PitchProof id="proof" nav="Proof" title="Six weeks in one store" quote={{ text: "…", by: "Dana Ortiz", role: "Service lead" }} figures={[{ value: "212", label: "Services booked" }]} />
      <PitchAsk title="Put Bench in your workshop by April" button="Email me" href="mailto:…" message="We'd like Bench. When can we start?" />
    </Pitch>
  );
}
```

- **The hero** is drawn from the `Pitch` props: the promise (what it does for the reader, one sentence), the summary, two buttons (`cta` jumps to the ask; the second jumps to the first section with a `nav` name), `status`, and `visual` on the brand slab. One or two `PitchPhone` (the second stands behind, turned), or one `PitchBrowser`. Without `visual` the hero centres.
- **Sections** each take `title` (the heading, stating the point), `id` (the `#hash`; defaults to the title slugged) and `nav` (the short name in the bar; leave it out to keep a section out of the bar). The bar lights the section being read; links scroll and update the hash; without JS they are plain anchors.
- **Frames** size to their container. `PitchPhone src` takes a screenshot (a data URI keeps the page one file); set `bar` to the colour at the top of the screen and `barInk="light"` on a dark one. Children instead are a mock screen in Tailwind: size its type and spacing in `cqw` (1cqw is 1% of the phone's width) so it scales in the hero, a step tile and the showcase alike.

## Parts

| Part | Props | For |
| --- | --- | --- |
| `Pitch` | `name promise summary date status visual cta sources` | The root: bar, hero, sections, footer. `name` is the product, beside the logo |
| `PitchHow` + `PitchStep` | `title visual` | How it works: three (or four) steps in order, each with an optional product shot cropped in a tile |
| `PitchFeatures` + `PitchFeature` | `icon title` | What it does: three to six features in a ruled grid (two or four make two columns) |
| `PitchVisual` | children | The product shown: a row of `PitchPhone label="…"` (three, the middle one raised) or one `PitchBrowser` on a brand-lit stage; swipes sideways on a phone |
| `PitchProof` | `quote figures audience` children | Why to believe it: a quote set large, two to four figures, who it's for as pills, and a short story as children |
| `PitchSection` | `tone` children | Any kit blocks under a pitch heading: `Points`, `DataTable` for pricing, `Steps`, `Callout` |
| `PitchAsk` | `button href message command steps` children | The close, on the hero colour. `href` (mailto:, sms:, https:) makes the button a link; `message` shows a reply to send back with a copy button (the button itself when there's no `href`); `command` shows commands to run, one a line, in mono with a copy button. `steps` is the road the reader joins: `{ title, when, done }` |
| `PitchPhone` | `src alt label bar barInk` children | A phone around a screenshot or a mock screen |
| `PitchBrowser` | `url src alt` children | A browser window around a screenshot or a mock page |

Every section takes `id`, `title` and `nav`; `PitchFeatures`, `PitchHow`, `PitchProof` and `PitchSection` also take `tone="tint"`, a wash of the brand colour to break up a long page. Types: `PitchProps`, `PitchSectionProps`, `PitchFeatureProps`, `PitchStepProps`, `PitchProofProps`, `PitchFigure`, `PitchQuote`, `PitchAskProps`, `PitchAskStep`, `PitchPhoneProps`, `PitchBrowserProps`.

## Rules

- The promise is the reader's outcome, not the product's category: "Make one person's day, every day", not "A daily kindness app".
- One way in: the ask. Every button on the page leads to it or does it; don't add a second call to action.
- Show the product. A real screenshot beats a mock; a mock in Tailwind beats no visual. Use the same frames throughout.
- Order: how it works, what it does, the product shown, proof, anything else (`PitchSection`), the ask last. Five or six sections; trim, don't cram.
- No eyebrows or taglines over or under section headings; the heading states the point. Alternate `tone="tint"` so two tinted sections don't touch.
- Prints as one long page: the bar hides, the colours print, the showcase row wraps.
