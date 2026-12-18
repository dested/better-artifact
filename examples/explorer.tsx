// The Explorer format on sample data: every component, and blocks inside items.
// Build: bun src/cli.ts build examples/explorer.tsx --project demo
import { CalendarCheck, Users } from "lucide-react";
import {
  BarList, Callout, Checklist, Code, DataTable, Decision, Decisions, Details, Explorer, ExplorerPage, Item, Message, People, Person, PhoneFrame,
  Point, Points, Section, Stats, Step, Steps,
} from "better-artifact";

export default function Page() {
  return (
    <Explorer
      title="Twelve bugs stand between Fernway 3.2 and the App Store, and two of them lose rides"
      summary="Two blockers charge riders for rides that never unlocked; fix those and the release can go to review on Friday. The rest can ship in 3.2.1."
      date="March 3, 2026"
      noun="bug"
      tagLabel="Platform"
      groups={[
        { id: "blocker", label: "Blockers", tone: "risk" },
        { id: "major", label: "Major", tone: "warn" },
        { id: "minor", label: "Minor", tone: "neutral" },
      ]}
      statusTones={{ Open: "warn", "In review": "info", Fixed: "good" }}
      sources={["Sample data: Fernway is a made-up company", "https://example.com/fernway/issues?milestone=3.2"]}
    >
      <ExplorerPage id="plan" label="Release plan" title="Ship 3.2 on Friday with both blockers fixed" icon={CalendarCheck} count={2}>
        <Decisions>
          <Decision owner="Ana Ruiz" title="Hold the release for the unlock fix?" due="Wed, Mar 4" pick="Yes: a charged ride that never started costs more than a week">
            Riders on 3.1 hit it about 40 times a day; every one is a refund and a support ticket.
          </Decision>
          <Decision owner="Sam Okafor" title="Turn on the new map for everyone?" pick="Only on iOS for 3.2; Android after the tile fix">
            The Android tile cache bug is in 3.2.1.
          </Decision>
        </Decisions>
        <Section title="Four steps to review">
          <Steps>
            <Step title="Fix the two blockers" owners={["Lee Park", "Mia Chen"]} status="now">Both have a patch; one is in review.</Step>
            <Step title="Regression pass on three devices" owners={["Priya Nair"]}>iPhone 15, Pixel 8, a three-year-old Android.</Step>
            <Step title="Submit for review" owners={["Ana Ruiz"]}>Friday morning.</Step>
            <Step title="Staged rollout" owners={["Sam Okafor"]}>10%, then everyone after two clean days.</Step>
          </Steps>
        </Section>
      </ExplorerPage>

      <ExplorerPage id="team" label="Team" title="Who owns what in 3.2" icon={Users}>
        <People>
          <Person name="Ana Ruiz" role="Release lead">Submits Friday; calls the hold.</Person>
          <Person name="Lee Park" role="iOS">The unlock retry and the map.</Person>
          <Person name="Mia Chen" role="Payments">The double charge.</Person>
          <Person name="Priya Nair" role="QA">The regression pass.</Person>
        </People>
      </ExplorerPage>

      <Item id="unlock-timeout" code="FW-412" group="blocker" status="In review" tags={["iOS", "Android"]} title="A ride is charged when the lock never opens" summary="Unlock times out after 8 s; the ride starts anyway" meta={{ Owner: "Lee Park", Reported: "Feb 24", Build: "3.1.4 (812)" }}>
        <p>When the lock doesn't answer within eight seconds, the app shows "Unlock failed" but the server has already started the ride, so the rider pays the unlock fee and the first minute.</p>
        <Stats items={[{ label: "Riders hit per day", value: "41", delta: "+9 this week", trend: "down" }, { label: "Refunds in February", value: "$1,180" }, { label: "Share of unlocks", value: "0.6%" }]} />
        <Section title="Steps to reproduce">
          <Steps>
            <Step title="Put a test lock in airplane mode" status="done" />
            <Step title="Scan it and tap Unlock" status="done" />
            <Step title="Wait for the timeout" status="now">The ride timer starts on the server; the app says it failed.</Step>
          </Steps>
        </Section>
        <Callout tone="good" title="The fix is in review">The server waits for the lock's own confirmation before starting the ride; see <Code>rides/start.ts</Code>.</Callout>
      </Item>

      <Item id="double-charge" code="FW-415" group="blocker" status="Open" tags={["Android"]} title="Ending a ride twice charges twice" summary="A second tap on End during the spinner" meta={{ Owner: "Mia Chen", Reported: "Feb 27", Build: "3.2.0 beta 3" }}>
        <p>On a slow connection the End button stays live while the request is in flight. A second tap sends a second end, and both are billed.</p>
        <DataTable columns={["Device", "Network", "Charged twice"]} rows={[["Pixel 8", "3G throttled", "4 of 10"], ["Galaxy A14", "Wi-Fi", "0 of 10"], ["Galaxy A14", "3G throttled", "7 of 10"]]} />
        <Checklist items={[{ label: "Disable End while the request runs", done: true }, { label: "Make end-ride idempotent on the server" }, { label: "Refund the 23 double charges since February 1" }]} />
      </Item>

      <Item id="map-tiles" code="FW-398" group="major" status="Open" tags={["Android"]} title="The new map shows blank tiles after a day offline" summary="Tile cache never expires" meta={{ Owner: "Lee Park", Reported: "Feb 12" }}>
        <p>Tiles cached before a long offline stretch come back empty and are never refetched.</p>
        <BarList items={[{ label: "Pixel 8", value: 12 }, { label: "Galaxy A14", value: 31 }, { label: "Moto G", value: 18 }]} />
      </Item>

      <Item id="receipt-email" code="FW-401" group="major" status="In review" tags={["Web"]} title="Receipt emails show the wrong city's tax" summary="Uses the account's home city, not the ride's" meta={{ Owner: "Mia Chen", Reported: "Feb 15" }}>
        <p>A rider from Portland riding in Seattle gets Portland's tax line on the receipt. The charge itself is right; only the email is wrong.</p>
        <Message to={["Support"]} from="Mia Chen" subject="Receipts: wrong city on the tax line">
          <p>If a rider asks about the tax line on a receipt: the amount charged is correct, only the city shown is wrong. A fix ships in 3.2.</p>
        </Message>
      </Item>

      <Item id="onboarding-skip" code="FW-388" group="major" status="Fixed" tags={["iOS"]} title="New riders can skip the helmet screen" summary="Swipe-down dismisses it" meta={{ Owner: "Lee Park", Reported: "Feb 3", Fixed: "3.2.0 beta 2" }}>
        <p>The helmet notice was a sheet; a swipe dismissed it without the confirmation the city requires.</p>
        <PhoneFrame>
          <div className="pt-16 text-center">
            <div className="text-[22px] font-semibold tracking-tight">Wear a helmet</div>
            <p className="mt-2 text-sm text-zinc-500">Seattle requires one on every ride.</p>
            <div className="mt-10 rounded-xl bg-zinc-900 py-3 text-sm font-semibold text-white">I have a helmet</div>
          </div>
        </PhoneFrame>
      </Item>

      <Item id="price-contrast" code="FW-420" group="minor" status="Open" tags={["iOS"]} title="Low-contrast price on the ride summary" summary="Grey on grey under bright sun" meta={{ Owner: "Priya Nair", Reported: "Mar 1" }}>
        <p>The price is light grey on a lighter grey card; it fails contrast at 3.1:1.</p>
      </Item>
      <Item id="share-link" code="FW-405" group="minor" status="Open" tags={["Web", "Android"]} title="Shared ride links open the store, not the app" summary="Android app links aren't verified" meta={{ Owner: "Sam Okafor", Reported: "Feb 19" }}>
        <p>The <Code>assetlinks.json</Code> file lists the debug signing key only.</p>
      </Item>
      <Item id="locale-dates" code="FW-407" group="minor" status="Fixed" tags={["Web"]} title="Ride history dates ignore the rider's locale" summary="Always month-first" meta={{ Owner: "Sam Okafor", Reported: "Feb 20" }}>
        <p>Dates were formatted with a fixed pattern; they now use the rider's locale.</p>
      </Item>
      <Item id="battery-icon" code="FW-409" group="minor" status="Open" tags={["iOS", "Android"]} title="Bike battery icon rounds 9% up to 10%" summary="Riders pick bikes that die mid-ride" meta={{ Owner: "Priya Nair", Reported: "Feb 22" }}>
        <p>The icon buckets by tens and rounds up; a bike at 9% shows the same as one at 14%.</p>
      </Item>
      <Item id="support-chat" code="FW-410" group="minor" status="In review" tags={["Web"]} title="Support chat loses the draft on reload" summary="Draft isn't saved" meta={{ Owner: "Mia Chen", Reported: "Feb 23" }}>
        <p>A rider writing a long message loses it if the page reloads.</p>
      </Item>
      <Item id="haptics" code="FW-411" group="minor" status="Open" tags={["iOS"]} title="No haptic on a successful unlock" summary="Only the failure buzzes" meta={{ Owner: "Lee Park", Reported: "Feb 24" }}>
        <Points>
          <Point title="Today">A buzz on failure, silence on success.</Point>
          <Point title="Proposed">A light tap on success, the same buzz on failure.</Point>
        </Points>
      </Item>
      <Item id="tos-link" code="FW-414" group="minor" status="Fixed" tags={["Web"]} title="Terms link in the footer 404s" summary="Old path after the site move" meta={{ Owner: "Sam Okafor", Reported: "Feb 26" }}>
        <p>Pointed at <Code>/legal/terms</Code>; the page moved to <Code>/terms</Code>.</p>
        <Details title="Other links checked">Privacy, accessibility and the city permit pages all resolve.</Details>
      </Item>
    </Explorer>
  );
}
