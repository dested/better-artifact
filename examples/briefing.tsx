// The briefing format on sample data for a made-up company: a week's catch-up for someone back from leave.
// Build: bun src/cli.ts build examples/briefing.tsx --project demo
import { BarList, Briefing, BriefingAsk, BriefingAsks, BriefingItem, BriefingLead, BriefingRail, BriefingSection, Callout } from "better-artifact";

const pr = (n: number) => ({ label: `PR ${n}`, href: `https://example.com/pulls/${n}` });

export default function Page() {
  return (
    <Briefing
      title="While you were away: 2.4 shipped on time and churn fell to 3.1%"
      name="Fernhill Weekly"
      date="Week of March 2, 2026"
      meta={["5 teams"]}
      sources={["Sample data for a made-up company", "https://example.com/standups", "https://example.com/metrics/weekly"]}
    >
      <BriefingLead
        figures={[
          { value: "2.4", label: "shipped Tuesday" },
          { value: "3.1%", label: "monthly churn, from 3.8%" },
          { value: "41%", label: "week-4 retention" },
          { value: "1", label: "offer out" },
        ]}
      >
        <p>
          Version 2.4 went to both stores on Tuesday with no rollback, and the new onboarding pulled churn down for the first time since October. Two things wait on you: the pricing test and the
          staff engineer offer, which expires <strong>Friday</strong>.
        </p>
      </BriefingLead>

      <BriefingRail>
        <BriefingAsks title="Needs you">
          <BriefingAsk title="Approve the annual-plan price test" pick="Run it at $79 for 10% of sign-ups">
            Growth wants two weeks of data before the board meeting.
          </BriefingAsk>
          <BriefingAsk title="Sign the staff engineer offer" pick="Sign it as drafted" href="https://example.com/offers/214">
            Theo accepted verbally; the written offer lapses Friday at noon.
          </BriefingAsk>
          <BriefingAsk title="Pick a date for the Q2 planning offsite">Ana is holding March 23 and March 30 at the lake house.</BriefingAsk>
        </BriefingAsks>
        <BriefingAsks title="Coming up" tone="plain">
          <BriefingAsk when="Mon 9 AM" title="Leadership sync">
            First one back; Ana runs it.
          </BriefingAsk>
          <BriefingAsk when="Wed 2 PM" title="Android 2.4 reaches 100%" />
          <BriefingAsk when="Fri 12 PM" title="Staff engineer offer expires" />
        </BriefingAsks>
      </BriefingRail>

      <BriefingSection id="mobile" title="Mobile" headline="2.4 is out on both stores">
        <BriefingItem time="Tue" tone="good" title="2.4 approved and released on iOS" links={[pr(1182)]}>
          Instant sync, quiet hours and passkeys. Crash-free sessions held at 99.6% through Thursday.
        </BriefingItem>
        <BriefingItem time="Wed" tone="brand" title="Android staged rollout started at 10%">
          50% on Monday, 100% Wednesday if crash-free stays above 99.5%.
        </BriefingItem>
        <BriefingItem time="Thu" tone="warn" title="Passkey sign-in fails on two older Samsung models" links={[pr(1190), pr(1191)]}>
          About 0.4% of Android sign-ins. A fallback to email codes ships with 2.4.1.
        </BriefingItem>
      </BriefingSection>

      <BriefingSection id="growth" title="Growth" headline="new onboarding is working">
        <BriefingItem time="Mon" tone="good" title="Monthly churn down to 3.1% from 3.8%">
          The three-step onboarding went to everyone on February 24. Most of the gain is in week one.
        </BriefingItem>
        <BarList
          items={[
            { label: "Finished onboarding", value: 78, display: "78%" },
            { label: "Week-1 active", value: 61, display: "61%" },
            { label: "Week-4 active", value: 41, display: "41%" },
          ]}
        />
        <BriefingItem time="Fri" title="Annual-plan price test is ready to run" href="https://example.com/experiments/annual-79">
          Waiting on your approval; it's first in Needs you.
        </BriefingItem>
      </BriefingSection>

      <BriefingSection id="support" title="Support" headline="queue back under a day">
        <BriefingItem time="Mon" tone="risk" title="Sync outage for 38 minutes on Monday morning">
          A bad cache config after the 2.4 server deploy. Rolled back by 9:52; 212 tickets came in.
        </BriefingItem>
        <BriefingItem time="Thu" tone="good" title="Median first reply back to 6 hours">
          Every outage ticket answered by Wednesday night.
        </BriefingItem>
      </BriefingSection>

      <BriefingSection id="hiring" title="Hiring" headline="one offer out, two roles open">
        <BriefingItem time="Wed" tag="Staff engineer" title="Theo Achebe said yes on the phone" id="theo">
          Written offer drafted at the band you approved in January.
        </BriefingItem>
        <BriefingItem time="Thu" tag="Designer" title="Four finalists after portfolio reviews" />
        <BriefingItem time="Fri" tag="Support lead" title="Role posted; 31 applicants in two days" />
      </BriefingSection>

      <BriefingSection id="infra" title="Infrastructure" headline="Postgres 17 move booked for March 8">
        <BriefingItem time="Tue" title="Staging rehearsal finished in 17 minutes">
          Write latency at p99 drops from 410 ms to under 40 ms on the new cluster.
        </BriefingItem>
        <BriefingItem time="Fri" tone="brand" title="Cutover set for Sunday at 06:00 UTC">
          A 20-minute write freeze. Rollback is the same DNS switch in reverse.
        </BriefingItem>
      </BriefingSection>

      <BriefingSection id="later" title="Later" mark="…">
        <BriefingItem title="The design-system audit moves to April" />
        <BriefingItem title="Quarterly security review booked with the auditors for April 14" />
        <Callout tone="good" title="Nothing else is blocked on you">
          Everything not listed here is moving on its own.
        </Callout>
      </BriefingSection>
    </Briefing>
  );
}
