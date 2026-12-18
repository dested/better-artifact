// A better-artifact Timeline page: what happens when, as lanes of bars and milestones with a today line.
// Build: better-artifact build <this file>   (better-artifact --help). Reference: docs/timeline.md
// The brand (colour, logo, name) comes from the repo this file sits in. One file: keep data inline.
import { Callout, Checklist, Section, Timeline, TimelineBar, TimelineEvent, TimelineLane, TimelineMilestone } from "better-artifact";

export default function Page() {
  return (
    <Timeline
      title="The finding about the plan, stated as the title"
      summary="One or two sentences: what's on track, what's late, and what the reader does about it."
      date="December 1, 2026"
      // Dates are ISO. `today` places the today line (never the clock); start and end are optional.
      today="2026-12-01"
      // No dates, only an order? Pass stages={[{ id: "build", label: "Build" }, …]} and use stage ids
      // wherever a date goes below (today="build" too). Never invent dates to fill an axis.
      sources={["docs/plan.md"]}
    >
      {/* Dated notes for the whole timeline (a holiday, a freeze) sit on their own strip. */}
      <TimelineEvent date="2026-12-24" end="2026-12-26" label="Holiday" />

      {/* A lane per workstream, team or person. state: done, now, next (default) or risk. */}
      <TimelineLane label="Build">
        <TimelineBar id="core" start="2026-11-16" end="2026-11-27" label="The first piece" state="done" owner="Ana Ruiz">
          <p>What was done. The body is the detail panel: any blocks.</p>
        </TimelineBar>
        <TimelineBar id="next-piece" start="2026-11-30" end="2026-12-18" label="The piece in flight" state="now" owner={["Ana Ruiz", "Sam Okafor"]} after={["core"]}>
          <Checklist items={[{ label: "Done part", done: true }, { label: "Open part" }]} />
        </TimelineBar>
        {/* A milestone is a diamond; `after` draws a connector from what it waits on. */}
        <TimelineMilestone id="freeze" date="2026-12-18" label="Code freeze" owner="Ana Ruiz" after={["next-piece"]}>
          <p>What the date means and who calls it.</p>
        </TimelineMilestone>
      </TimelineLane>

      <TimelineLane label="Launch">
        <TimelineBar id="risky" start="2026-12-07" end="2026-12-23" label="The piece that might slip" state="risk" owner="Lee Park">
          <Callout tone="warn" title="Why it's at risk">The one thing that would fix it.</Callout>
        </TimelineBar>
        <TimelineMilestone id="ship" date="2027-01-05" label="Ships" owner="Ana Ruiz" after={["freeze", "risky"]} />
      </TimelineLane>

      {/* Anything that isn't a lane or an event renders under the chart. */}
      <Section title="The call this needs">
        <p>Your decision, with a recommendation.</p>
      </Section>
    </Timeline>
  );
}
