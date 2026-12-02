// Every block, on sample data for a made-up company. Build: bun src/cli.ts build examples/launch.tsx --project demo
import { Bell, Globe, Lock, Zap } from "lucide-react";
import {
  BarList, Callout, Checklist, DataTable, Decision, Decisions, Details, Grid, Message, People, Person, PhoneFrame,
  Point, Points, Report, Section, Split, Stats, Step, Steps, Tab, Tabs,
} from "better-artifact";

function WelcomeScreen() {
  return (
    <PhoneFrame>
      <div className="text-[13px] font-medium text-zinc-500">Good morning, Ana</div>
      <div className="mt-1 text-[22px] leading-tight font-semibold tracking-tight">Your week at a glance</div>
      <div className="mt-5 rounded-2xl bg-brand-600 p-4 text-white">
        <div className="text-[12px] opacity-80">Focus time booked</div>
        <div className="mt-1 text-[30px] leading-none font-semibold tabular-nums">11h 40m</div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/25">
          <div className="h-full w-[72%] rounded-full bg-white" />
        </div>
      </div>
      <div className="mt-4 space-y-2">
        {[
          ["Design review", "10:00"],
          ["Ship 2.4 to beta", "13:30"],
          ["1:1 with Sam", "16:00"],
        ].map(([t, at]) => (
          <div key={t} className="flex items-center justify-between rounded-xl bg-zinc-50 px-3.5 py-3 ring-1 ring-zinc-200/70">
            <span className="text-[14px] font-medium">{t}</span>
            <span className="text-[13px] text-zinc-500 tabular-nums">{at}</span>
          </div>
        ))}
      </div>
    </PhoneFrame>
  );
}

export default function Page() {
  return (
    <Report
      title="Version 2.4 is ready for the March 3 launch, pending two calls"
      summary="Beta retention beat the goal and crash-free sessions hold at 99.6%. Pricing and the Android rollout date are the only things left open."
      date="February 18, 2026"
      stats={[
        { value: "Mar 3", label: "Launch" },
        { value: "41%", label: "Week-4 retention" },
        { value: "99.6%", label: "Crash-free" },
        { value: "2", label: "Open calls" },
      ]}
      sources={["Sample data for a made-up company"]}
    >
      <Tabs>
        <Tab id="decide" label="Decide" count={2}>
          <Section title="Two calls before launch">
            <Decisions>
              <Decision owner="Ana Ruiz" title="Price the Pro plan" due="Fri, Feb 20" pick="$8 a month, $72 a year">
                Beta users who saw $8 converted at 6.1%; at $10 it fell to 3.9%.
              </Decision>
              <Decision owner="Sam Okafor" title="Android on launch day or a week later" pick="A week later, March 10">
                Two crash bugs on older Samsung phones are fixed but not yet through review.
              </Decision>
              <Decision owner="Ana Ruiz" title="Launch day press list" done>
                Twelve outlets confirmed for the embargo.
              </Decision>
            </Decisions>
          </Section>
          <Section title="One risk">
            <Callout tone="warn" title="App Review takes longer in launch week">
              Submit by February 24 to keep a three-day buffer.
            </Callout>
          </Section>
        </Tab>

        <Tab id="numbers" label="Numbers">
          <Section title="Beta beat every goal but referrals">
            <Stats
              items={[
                { label: "Beta users", value: "4,812", delta: "+18% this month", trend: "up" },
                { label: "Week-4 retention", value: "41%", delta: "goal 35%", trend: "up" },
                { label: "Crash-free sessions", value: "99.6%", delta: "goal 99.5%", trend: "up" },
                { label: "Referrals per user", value: "0.22", delta: "goal 0.30", trend: "down" },
              ]}
            />
          </Section>
          <Grid>
            <Section title="Where beta users came from">
              <BarList
                items={[
                  { label: "Newsletter", value: 1904 },
                  { label: "Product Hunt", value: 1270 },
                  { label: "Friend invite", value: 1058 },
                  { label: "Search", value: 580 },
                ]}
              />
            </Section>
            <Section title="Launch checklist">
              <Checklist
                items={[
                  { label: "Store screenshots in five languages", done: true },
                  { label: "Pricing page live behind a flag", done: true },
                  { label: "Support macros for billing questions" },
                  { label: "Status page linked from the app" },
                ]}
              />
            </Section>
          </Grid>
        </Tab>

        <Tab id="plan" label="Plan">
          <Split aside={<WelcomeScreen />}>
            <Section title="Five steps to March 3">
              <Steps>
                <Step title="Freeze 2.4" owners={["Sam Okafor"]} status="done">Release branch cut February 14.</Step>
                <Step title="Submit to App Review" owners={["Sam Okafor", "Lee Park"]} status="now">Done when both stores accept the build.</Step>
                <Step title="Pricing goes live" owners={["Ana Ruiz"]}>Flag flipped for 10% of new sign-ups first.</Step>
                <Step title="Press embargo lifts" owners={["Ana Ruiz"]}>9:00 Eastern, March 3.</Step>
                <Step title="Android rollout">Staged 10%, 50%, 100% over three days.</Step>
              </Steps>
            </Section>
            <Section title="What 2.4 adds">
              <Points>
                <Point icon={Zap} title="Instant sync">Edits land on every device in under a second.</Point>
                <Point icon={Bell} title="Quiet hours">Notifications wait until focus time ends.</Point>
                <Point icon={Lock} title="Passkeys">Sign in without a password on iOS and Android.</Point>
                <Point icon={Globe} title="Five languages">Spanish, French, German, Portuguese and Japanese.</Point>
              </Points>
            </Section>
          </Split>
        </Tab>

        <Tab id="team" label="Team">
          <Section title="Who owns what on launch day">
            <DataTable
              columns={["Area", "Owner", "Backup"]}
              rows={[
                ["App Review and releases", "Sam Okafor", "Lee Park"],
                ["Pricing and billing", "Ana Ruiz", "Sam Okafor"],
                ["Press and social", "Ana Ruiz", "Mia Chen"],
                ["Support inbox", "Mia Chen", "Lee Park"],
              ]}
            />
          </Section>
          <Section title="Four people, one channel">
            <People>
              <Person name="Ana Ruiz" role="Product">Pricing, press, the go call at 8:30</Person>
              <Person name="Sam Okafor" role="Engineering">Builds, App Review, rollback if crash-free drops under 99%</Person>
              <Person name="Lee Park" role="Mobile">Android staged rollout</Person>
              <Person name="Mia Chen" role="Support">Inbox and status page</Person>
            </People>
          </Section>
        </Tab>

        <Tab id="note" label="Beta note">
          <Section title="The note to beta users, ready to send">
            <Message to={["Beta users"]} from="Ana Ruiz">
              <p>Hi everyone,</p>
              <p>Version 2.4 launches on March 3, and you shaped most of it. Instant sync, quiet hours and passkeys all came from your notes.</p>
              <p>As a thank-you, every beta account keeps Pro free for a year. Nothing to do: it's already on your account.</p>
              <p>
                Thanks,
                <br />
                Ana
              </p>
            </Message>
          </Section>
          <Details title="Why a year of Pro, not a discount">
            Beta users who were offered a discount converted at the same rate as everyone else; a free year kept 30% more of them active through month three.
          </Details>
        </Tab>
      </Tabs>
    </Report>
  );
}

