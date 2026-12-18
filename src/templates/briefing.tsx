// A better-artifact briefing: catch someone up on a day, a week or a stretch away. Build: better-artifact build <this file>
// The brand (colour, logo, name) comes from the repo this file sits in. One file: keep data inline.
// docs/briefing.md lists every part; examples/briefing.tsx uses them all.
import { Briefing, BriefingAsk, BriefingAsks, BriefingItem, BriefingLead, BriefingRail, BriefingSection } from "better-artifact";

export default function Page() {
  return (
    <Briefing
      // The title is the lead story's headline: what happened, as a sentence.
      title="The one thing that happened, as the headline"
      date="Friday, December 4, 2026"
      sources={["docs/notes.md"]}
    >
      {/* Two or three sentences under the headline, and a few numbers that tell the story. */}
      <BriefingLead
        figures={[
          { value: "12", label: "things shipped" },
          { value: "2", label: "need you" },
        ]}
      >
        What happened, what it means, and what the reader does about it.
      </BriefingLead>

      {/* The rail: beside the lead on a desktop, after it on a phone. Put what needs the reader here. */}
      <BriefingRail>
        <BriefingAsks title="Needs you">
          <BriefingAsk title="The call to make" pick="The answer you recommend">
            Why it matters, in a line.
          </BriefingAsk>
        </BriefingAsks>
        <BriefingAsks title="Coming up" tone="plain">
          <BriefingAsk when="Mon 9 AM" title="The next thing on the calendar" />
        </BriefingAsks>
      </BriefingRail>

      {/* One section per project or person. Each item: a bold first line, a line or three of detail. */}
      <BriefingSection id="project" title="Project" headline="where it landed, in a line">
        <BriefingItem time="9:56a" tone="good" title="What shipped" links={[{ label: "#1066", href: "https://example.com/1066" }]}>
          The detail that makes it make sense.
        </BriefingItem>
        <BriefingItem time="2:14p" tone="warn" title="What to watch">
          Why, and what happens next.
        </BriefingItem>
      </BriefingSection>
    </Briefing>
  );
}
