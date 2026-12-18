// The Deck format on sample data: every slide layout, and blocks hosted on content slides.
// Build: bun src/cli.ts build examples/deck.tsx --project demo   (present: arrows, space, G for all slides, N for notes)
import { Bike, MapPin, Timer } from "lucide-react";
import {
  BarList, Callout, DataTable, Decision, Decisions, Deck, PhoneFrame, Point, Points, Slide, Step, Steps,
} from "better-artifact";

export default function Page() {
  return (
    <Deck
      title="Spring launch is on track for March 3, with two calls left to make"
      date="February 9, 2026"
      by="Maya Lindqvist, for the leadership team"
      notes="Open with the date, then the two calls. Everything else is detail."
      sources={["Sample data: Example Co is a made-up company"]}
    >
      <Slide
        layout="numbers"
        title="Ready to ship, and ahead of last spring"
        figures={[
          { value: "Mar 3", label: "Launch, unchanged since December" },
          { value: "92%", label: "Of the launch checklist done" },
          { value: "+38%", label: "Pre-orders against last spring" },
          { value: "$4,650", label: "Left of the launch budget" },
        ]}
      />

      <Slide layout="section" title="Where we are" />

      <Slide layout="statement" title="Every store opens with the new bikes on the floor, the same morning the site goes live">
        Twelve stores, one date, no staggered rollout.
      </Slide>

      <Slide
        layout="list"
        title="What changed since January"
        points={[
          { title: "The frame supplier moved up a week", body: "Stock lands February 20, not 27" },
          { title: "Booking a test ride takes one screen", body: "Down from four; finished bookings rose 31%" },
          { title: "Ads start February 24", body: "Two weeks of build-up, then launch week at full spend" },
          "Store staff training is booked for all twelve stores",
        ]}
      />

      <Slide title="Pre-orders by region" notes="The north is the surprise: two new stores opened in November.">
        <BarList
          items={[
            { label: "North", value: 1840, display: "1,840" },
            { label: "Coast", value: 1310, display: "1,310" },
            { label: "Central", value: 960, display: "960" },
            { label: "South", value: 540, display: "540" },
          ]}
        />
      </Slide>

      <Slide
        layout="split"
        title="Booking a test ride now takes one screen"
        visual={
          <PhoneFrame>
            <div className="text-[13px] text-zinc-500">Test ride</div>
            <div className="mt-1 text-[22px] leading-tight font-semibold">Ride the Fjell 2</div>
            <div className="mt-5 space-y-2.5">
              {[
                { icon: MapPin, label: "Harbor Street store" },
                { icon: Timer, label: "Saturday, 10:30" },
                { icon: Bike, label: "Medium frame" },
              ].map((r) => (
                <div key={r.label} className="flex items-center gap-3 rounded-xl bg-zinc-50 px-3.5 py-3 ring-1 ring-zinc-200">
                  <r.icon className="size-4 text-brand-600" />
                  <span className="text-[14px] font-medium">{r.label}</span>
                </div>
              ))}
            </div>
            <div className="mt-6 rounded-xl bg-brand-600 py-3 text-center text-[15px] font-semibold text-white">Book the ride</div>
          </PhoneFrame>
        }
      >
        <p>Store, time and frame size on one screen, filled in from the last visit.</p>
        <p>
          <strong>Finished bookings rose 31%</strong> in the two weeks since it shipped.
        </p>
      </Slide>

      <Slide layout="quote" title="I booked a ride on the bus and was on the bike twenty minutes later." by="Jonas Berg" role="Customer, Harbor Street" />

      <Slide layout="section" title="What's left" />

      <Slide title="Three steps to launch day">
        <Steps>
          <Step title="Stock lands in every store" owners={["Sam Okafor"]} status="done">
            Counted and shelved by February 22.
          </Step>
          <Step title="Ads go live" owners={["Ana Ruiz", "Lee Park"]} status="now">
            Creative approved; spend starts February 24.
          </Step>
          <Step title="Launch morning" owners={["Maya Lindqvist"]}>
            Site and stores open at 9:00 on March 3.
          </Step>
        </Steps>
      </Slide>

      <Slide title="Two calls for this meeting">
        <Decisions>
          <Decision owner="Ana Ruiz" title="Move $1,200 from print to video ads" due="Fri, Feb 13" pick="Yes: video brought 3× the bookings in January">
            Print hasn't paid back since October.
          </Decision>
          <Decision owner="Sam Okafor" title="Open pre-orders for the kids' range now" pick="Wait until April, after the main launch">
            Stock for it lands in late March.
          </Decision>
        </Decisions>
      </Slide>

      <Slide title="One risk to watch">
        <Callout tone="warn" title="The Coast warehouse is at 94% capacity">
          If the February 20 delivery slips, launch stock for three stores comes from North instead, a day later. Sam owns it.
        </Callout>
      </Slide>

      <Slide title="Budget so far">
        <DataTable
          columns={["Line", "Planned", "Spent", "Left"]}
          rows={[
            ["Video ads", "$6,000", "$2,400", "$3,600"],
            ["Print", "$2,000", "$1,750", "$250"],
            ["Store events", "$3,000", "$2,200", "$800"],
            ["Total", "$11,000", "$6,350", "$4,650"],
          ]}
        />
      </Slide>

      <Slide title="Who to ask">
        <Points cols={3}>
          <Point icon={Bike} title="Stock and stores">Sam Okafor</Point>
          <Point icon={Timer} title="Ads and launch week">Ana Ruiz</Point>
          <Point icon={MapPin} title="The booking flow">Lee Park</Point>
        </Points>
      </Slide>

      <Slide layout="title" title="See you on March 3" by="Maya Lindqvist" />
    </Deck>
  );
}
