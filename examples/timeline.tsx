// The Timeline format on sample data for a made-up company: every component and prop, with blocks inside items.
// Build: bun src/cli.ts build examples/timeline.tsx --project demo
import { Callout, Checklist, DataTable, Decision, Decisions, Section, Stats, Step, Steps, Timeline, TimelineBar, TimelineEvent, TimelineLane, TimelineMilestone } from "better-artifact";

export default function Page() {
  return (
    <Timeline
      title="Larkspur 2.0 ships March 3 if the new checkout lands by February 13"
      summary="Design and the API are done. The iOS checkout is the long pole: it runs eight days behind, and the review buffer is the only slack left. Android and the launch work can absorb a slip; checkout can't."
      date="January 28, 2026"
      start="2026-01-05"
      end="2026-03-22"
      today="2026-01-28"
      sources={["Sample data: Larkspur is a made-up app", "https://example.com/larkspur/roadmap"]}
    >
      <TimelineEvent id="offsite" date="2026-02-09" end="2026-02-11" label="Team offsite">
        <p>Everyone is in Lisbon; nobody merges. Planned in November.</p>
      </TimelineEvent>
      <TimelineEvent id="presidents-day" date="2026-02-16" label="Presidents' Day">
        <p>US holiday. App Review runs, support is on the weekend rota.</p>
      </TimelineEvent>

      <TimelineLane label="Design">
        <TimelineBar id="flows" start="2026-01-05" end="2026-01-16" label="Checkout flows" state="done" owner="Mina Cho">
          <p>Twelve screens, two prototypes tested with eight customers. The one-page checkout won on every task.</p>
          <Stats
            items={[
              { label: "Tasks finished", value: "94%", delta: "+21 pts", trend: "up" },
              { label: "Median time to pay", value: "41 s", delta: "−38 s", trend: "down" },
            ]}
          />
        </TimelineBar>
        <TimelineBar id="polish" start="2026-01-19" end="2026-02-06" label="Visual polish and motion" state="now" owner="Mina Cho">
          <Checklist
            items={[
              { label: "Card entry and wallet buttons", done: true },
              { label: "Receipt screen", done: true },
              { label: "Error states for declined cards", done: false },
              { label: "Motion spec for the pay button", done: false },
            ]}
          />
        </TimelineBar>
      </TimelineLane>

      <TimelineLane label="API">
        <TimelineBar id="payments-api" start="2026-01-05" end="2026-01-23" label="Payments API" state="done" owner={["Ravi Patel", "Jo Lind"]}>
          <p>Live behind a flag since January 23; 3,400 sandbox charges with no mismatches against the ledger.</p>
        </TimelineBar>
        <TimelineMilestone id="api-frozen" date="2026-01-23" label="API frozen" state="done" owner="Ravi Patel" after={["payments-api"]}>
          <p>No breaking changes after this date; additions only.</p>
        </TimelineMilestone>
        <TimelineBar id="webhooks" start="2026-01-26" end="2026-02-06" label="Refund webhooks" owner="Jo Lind" after={["api-frozen"]}>
          <p>Refunds post back to the order within a minute. Needed before support can take checkout tickets.</p>
        </TimelineBar>
      </TimelineLane>

      <TimelineLane label="iOS">
        <TimelineBar id="ios-checkout" start="2026-01-19" end="2026-02-13" label="New checkout on iOS" state="risk" owner={["Sam Okafor", "Lee Park"]} after={["api-frozen"]}>
          <p>Eight days behind: Apple Pay sheets fail on iOS 18.2 when the cart changes after the sheet opens.</p>
          <Callout tone="warn" title="What closes the gap">
            Lee moves from Android to iOS for two weeks. Android loses a week and still lands before code freeze.
          </Callout>
          <Steps>
            <Step title="Fix the sheet refresh" owners={["Sam Okafor"]} status="now">Rebuild the payment request when the cart changes.</Step>
            <Step title="Wallet edge cases" owners={["Lee Park"]}>Expired cards, no cards, two wallets.</Step>
            <Step title="TestFlight to 200 customers" owners={["Sam Okafor"]}>Two days of real payments before freeze.</Step>
          </Steps>
        </TimelineBar>
        <TimelineMilestone id="code-freeze" date="2026-02-13" label="Code freeze" owner="Ana Ruiz" after={["ios-checkout", "polish"]}>
          <p>Only crash and payment fixes after this. The build that goes to review is cut on this day.</p>
        </TimelineMilestone>
        <TimelineBar id="review" start="2026-02-16" end="2026-02-24" label="App Review buffer" owner="Ana Ruiz" after={["code-freeze"]}>
          <p>Nine days for two review rounds. Last year's 1.8 took six days from submit to approval.</p>
        </TimelineBar>
      </TimelineLane>

      <TimelineLane label="Android">
        <TimelineBar id="android-checkout" start="2026-01-26" end="2026-02-13" label="New checkout on Android" owner="Lee Park" after={["api-frozen"]}>
          <p>Google Pay and cards. A week behind once Lee helps on iOS; still inside the freeze.</p>
        </TimelineBar>
        <TimelineBar id="staged" start="2026-02-25" end="2026-03-06" label="Staged rollout, 10% to 100%" owner="Lee Park" after={["android-checkout"]}>
          <DataTable
            columns={["Day", "Share", "Hold if"]}
            rows={[
              ["Feb 25", "10%", "Payment errors over 0.5%"],
              ["Feb 27", "50%", "Crash-free under 99.5%"],
              ["Mar 2", "100%", "Refund rate over plan"],
            ]}
          />
        </TimelineBar>
      </TimelineLane>

      <TimelineLane label="Launch">
        <TimelineBar id="press" start="2026-02-16" end="2026-03-02" label="Press kit and store page" owner="Dana Wu">
          <p>New screenshots from the polished build, a 30-second video and the store words.</p>
        </TimelineBar>
        <TimelineMilestone id="ship" date="2026-03-03" label="Larkspur 2.0 ships" owner="Ana Ruiz" after={["review", "press"]}>
          <p>Release on both stores at 9:00 Pacific, then the email to 48,000 customers.</p>
        </TimelineMilestone>
        <TimelineBar id="campaign" start="2026-03-04" end="2026-03-20" label="Launch campaign" owner="Dana Wu" after={["ship"]}>
          <p>Paid social in the US and Canada, $12,000 over two weeks.</p>
        </TimelineBar>
      </TimelineLane>

      <Section title="Two calls before Friday">
        <Decisions>
          <Decision owner="Ana Ruiz" title="Move Lee to iOS for two weeks" pick="Yes, from Monday" due="Fri, Jan 30">
            Closes most of the iOS gap; Android still makes the freeze.
          </Decision>
          <Decision owner="Dana Wu" title="Hold the campaign until the 100% rollout" pick="No: start March 4 on iOS">
            Most paying customers are on iPhone; Android catches up on March 6.
          </Decision>
        </Decisions>
      </Section>
    </Timeline>
  );
}
