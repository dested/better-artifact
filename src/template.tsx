// A better-artifact page. Build: better-artifact build <this file>   (better-artifact --help)
// The brand (colour, logo, name) comes from the repo this file sits in. One file: keep data inline.
// Every block is exported from the skill's src/kit/index.ts; examples/launch.tsx shows them all.
import { Rocket } from "lucide-react";
import { Callout, DataTable, Decision, Decisions, Point, Points, Report, Section, Step, Steps, Tab, Tabs } from "better-artifact";

export default function Page() {
  return (
    <Report
      title="The finding, stated as the title"
      summary="One or two sentences: what's true, and what the reader does about it."
      date="December 1, 2026"
      stats={[
        { value: "Jan 4", label: "Launch" },
        { value: "$4,650", label: "Budget" },
        { value: "3", label: "Open calls" },
        { value: "92%", label: "Ready" },
      ]}
      sources={["W:\\code\\repo\\plans\\2026-12-01-plan.md"]}
    >
      <Tabs>
        <Tab id="decide" label="Decide" count={2}>
          <Section title="Two calls are yours">
            <Decisions>
              <Decision owner="Sal" title="The decision, as a short line" due="Fri, Dec 5" pick="The answer I'd pick">
                Why it matters, in a sentence or two.
              </Decision>
              <Decision owner="Brett" title="The second decision" pick="Yes">
                What it unblocks.
              </Decision>
            </Decisions>
          </Section>
          <Section title="One risk to watch">
            <Callout tone="warn" title="What could go wrong">
              What it would cost and who owns it.
            </Callout>
          </Section>
        </Tab>

        <Tab id="plan" label="Plan">
          <Section title="Three steps to ship">
            <Steps>
              <Step title="First step" owners={["Sal"]} status="done">Done when this is true.</Step>
              <Step title="Second step" owners={["Brennan", "Sarah"]} status="now">Done when this is true.</Step>
              <Step title="Third step">Done when this is true.</Step>
            </Steps>
          </Section>
        </Tab>

        <Tab id="detail" label="Detail">
          <Section title="Each heading states its point">
            <DataTable columns={["Thing", "What changes"]} rows={[["Row name", "The change, one line."]]} />
          </Section>
          <Section title="Points read as a grid">
            <Points>
              <Point icon={Rocket} title="A point">A line or two.</Point>
              <Point title="Another point">A line or two.</Point>
            </Points>
          </Section>
        </Tab>
      </Tabs>
    </Report>
  );
}
