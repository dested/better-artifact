// A better-artifact deck. Build: better-artifact build <this file>   (docs/deck.md has every layout)
// One idea per slide. Present it full screen: arrows or space to move, G for all slides, N for notes.
// The brand (colour, logo, name) comes from the repo this file sits in. One file: keep data inline.
import { Decision, Decisions, Deck, Slide } from "better-artifact";

export default function Page() {
  return (
    <Deck
      title="The point of the talk, as a sentence"
      date="December 1, 2026"
      by="Who presents, for whom"
      sources={["docs/plan.md"]}
    >
      {/* Figures first: two to four, each with a short label. */}
      <Slide
        layout="numbers"
        title="The headline, stated as a finding"
        figures={[
          { value: "Jan 4", label: "Launch" },
          { value: "92%", label: "Ready" },
          { value: "3", label: "Open calls" },
        ]}
      />

      {/* A section opens a part of the talk; the cover lists them all. */}
      <Slide layout="section" title="What we need from you" />

      {/* One sentence the room should remember. */}
      <Slide layout="statement" title="The one thing to remember, as a full sentence" notes="What to say while it's up." />

      {/* Three to five short points. */}
      <Slide layout="list" title="What changed" points={[{ title: "A point", body: "A line under it" }, "A shorter point", "A third"]} />

      {/* Any block, sized to read from the back of the room. */}
      <Slide title="Two calls for this meeting">
        <Decisions>
          <Decision owner="Ana Ruiz" title="The decision, as a short line" pick="The answer I'd pick" />
          <Decision owner="Sam Okafor" title="The second decision" pick="Yes" />
        </Decisions>
      </Slide>

      {/* Words beside a visual: a PhoneFrame, a chart, a checklist. */}
      <Slide layout="split" title="Words on one side" visual={<div className="rounded-2xl bg-white p-8 text-center">A visual</div>}>
        <p>A sentence or two.</p>
      </Slide>

      <Slide layout="title" title="Thank you" />
    </Deck>
  );
}
