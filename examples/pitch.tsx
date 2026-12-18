// The Pitch format on sample data: every section, both frames (a browser and phones, with mock screens in
// Tailwind), and blocks hosted in a PitchSection.
// Build: bun src/cli.ts build examples/pitch.tsx --project demo
import { Bell, Bike, CalendarCheck, Clock, MessageSquare, Wrench } from "lucide-react";
import {
  Callout, DataTable, Pitch, PitchAsk, PitchBrowser, PitchFeature, PitchFeatures, PitchHow, PitchPhone, PitchProof, PitchSection,
  PitchStep, PitchVisual,
} from "better-artifact";

const BOOKINGS = [
  { who: "Priya N.", bike: "Gravel, full tune", at: "9:00", state: "On the stand", tone: "bg-brand-100 text-brand-800" },
  { who: "Tom W.", bike: "Commuter, brakes", at: "10:30", state: "Parts in", tone: "bg-emerald-100 text-emerald-800" },
  { who: "Ana R.", bike: "Kids' bike, flat", at: "11:15", state: "Booked", tone: "bg-zinc-100 text-zinc-700" },
  { who: "Leo K.", bike: "E-bike, gears", at: "1:00", state: "Booked", tone: "bg-zinc-100 text-zinc-700" },
  { who: "Mia S.", bike: "Road, wheel true", at: "2:30", state: "Ready", tone: "bg-sky-100 text-sky-800" },
];

/** The bench view: today's bookings in order, with where each one stands. */
function Bench() {
  return (
    <div className="grid grid-cols-[132px_minmax(0,1fr)] text-[12px] max-sm:grid-cols-1">
      <div className="space-y-1 border-r border-zinc-100 bg-zinc-50 p-3 max-sm:hidden">
        {["Today", "This week", "Parts", "Riders"].map((l, i) => (
          <div key={l} className={i === 0 ? "rounded-md bg-white px-2.5 py-1.5 font-semibold shadow-sm ring-1 ring-zinc-200" : "px-2.5 py-1.5 text-zinc-500"}>
            {l}
          </div>
        ))}
      </div>
      <div className="p-4">
        <div className="flex items-baseline justify-between">
          <div className="text-[15px] font-semibold">Tuesday</div>
          <div className="text-zinc-500">5 bikes · 2 mechanics</div>
        </div>
        <div className="mt-3 divide-y divide-zinc-100 rounded-lg ring-1 ring-zinc-200">
          {BOOKINGS.map((b) => (
            <div key={b.who} className="flex items-center gap-3 px-3 py-2.5">
              <span className="w-10 text-zinc-500 tabular-nums">{b.at}</span>
              <span className="min-w-0 flex-1 truncate">
                <span className="font-medium">{b.who}</span> <span className="text-zinc-500">{b.bike}</span>
              </span>
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${b.tone}`}>{b.state}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** The rider's booking screen: pick a slot. */
function BookSlot() {
  return (
    <div className="flex flex-1 flex-col px-[7cqw] pt-[6cqw] text-[4.4cqw]">
      <div className="text-[8cqw] leading-tight font-semibold tracking-tight">Book a service</div>
      <div className="mt-[2cqw] text-zinc-500">Gravel bike · full tune</div>
      <div className="mt-[6cqw] grid grid-cols-3 gap-[2.5cqw]">
        {["9:00", "10:30", "11:15", "1:00", "2:30", "4:00"].map((t, i) => (
          <span key={t} className={`rounded-[3cqw] py-[3cqw] text-center font-medium ${i === 1 ? "bg-brand-600 text-white" : "bg-zinc-100 text-zinc-700"}`}>
            {t}
          </span>
        ))}
      </div>
      <div className="mt-[8cqw] rounded-[4cqw] bg-zinc-50 p-[4cqw] ring-1 ring-zinc-200">
        <div className="font-medium">Ready by 4pm</div>
        <div className="text-zinc-500">We text you when it is</div>
      </div>
      <div className="mt-[6cqw] rounded-full bg-zinc-900 py-[3.5cqw] text-center font-semibold text-white">Book 10:30</div>
    </div>
  );
}

/** The text a rider gets when the bike is ready. */
function ReadyText() {
  return (
    <div className="flex flex-1 flex-col bg-zinc-50 px-[6cqw] pt-[8cqw] text-[4.2cqw]">
      <div className="text-center text-zinc-500">Example Co</div>
      <div className="mt-[6cqw] max-w-[85%] rounded-[5cqw] rounded-bl-[1.5cqw] bg-white px-[4cqw] py-[3cqw] leading-snug shadow-sm ring-1 ring-zinc-200">
        Booked: full tune, Tuesday 10:30. Reply here with any questions.
      </div>
      <div className="mt-[3cqw] ml-auto max-w-[70%] rounded-[5cqw] rounded-br-[1.5cqw] bg-brand-600 px-[4cqw] py-[3cqw] text-white">Can you check the rear brake too?</div>
      <div className="mt-[3cqw] max-w-[60%] rounded-[5cqw] rounded-bl-[1.5cqw] bg-white px-[4cqw] py-[3cqw] leading-snug shadow-sm ring-1 ring-zinc-200">Added to the job.</div>
      <div className="mt-[8cqw] text-center text-[3.6cqw] text-zinc-400">Tuesday 3:52 PM</div>
      <div className="mt-[3cqw] max-w-[85%] rounded-[5cqw] rounded-bl-[1.5cqw] bg-white px-[4cqw] py-[3cqw] leading-snug shadow-sm ring-1 ring-zinc-200">
        Your gravel bike is ready. New chain and brake pads, $84. Open till 7.
      </div>
      <div className="mt-[3cqw] ml-auto max-w-[60%] rounded-[5cqw] rounded-br-[1.5cqw] bg-brand-600 px-[4cqw] py-[3cqw] text-white">On my way</div>
    </div>
  );
}

/** A rider's service history. */
function History() {
  return (
    <div className="flex flex-1 flex-col px-[7cqw] pt-[6cqw] text-[4.2cqw]">
      <div className="text-[8cqw] font-semibold tracking-tight">Your bike</div>
      <div className="mt-[5cqw] space-y-[3cqw]">
        {[
          ["Full tune", "Nov 4"],
          ["Brake pads", "Aug 19"],
          ["New tyres", "May 2"],
          ["Fitting", "Mar 11"],
        ].map(([what, when]) => (
          <div key={what} className="flex justify-between rounded-[3cqw] bg-zinc-50 px-[4cqw] py-[3.5cqw] ring-1 ring-zinc-200">
            <span className="font-medium">{what}</span>
            <span className="text-zinc-500">{when}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Pitch
      name="Bench"
      promise="Every repair booked, on the stand and ready on time"
      summary="Riders book a service slot from their phone, the workshop sees the day in order, and a text goes out the moment a bike is ready. No more paper tags or missed pickups."
      status="Live in two stores from April 7"
      date="February 9, 2026"
      cta="Book a demo"
      visual={
        <PitchBrowser url="bench.example.com/today">
          <Bench />
        </PitchBrowser>
      }
      sources={["Sample data: Example Co is a made-up company"]}
    >
      <PitchHow id="how" nav="How it works" title="Three taps from booking to pickup">
        <PitchStep
          title="The rider picks a slot"
          visual={
            <PitchPhone>
              <BookSlot />
            </PitchPhone>
          }
        >
          From the shop's site or a QR code on the counter, with the job and a ready-by time.
        </PitchStep>
        <PitchStep
          title="The bench sees the day in order"
          visual={
            <PitchBrowser url="bench.example.com">
              <Bench />
            </PitchBrowser>
          }
        >
          Every bike on one list, with its parts and where it stands, so nothing waits on a tag.
        </PitchStep>
        <PitchStep
          title="A text when it's ready"
          visual={
            <PitchPhone bar="#fafafa">
              <ReadyText />
            </PitchPhone>
          }
        >
          With the price and the closing time. Riders reply, and the reply lands on the bench.
        </PitchStep>
      </PitchHow>

      <PitchFeatures id="features" nav="Features" title="Built for a workshop, not a front desk" tone="tint">
        <PitchFeature icon={CalendarCheck} title="Slots that match the bench">
          Bookings close when the mechanics are full, so a Saturday never takes twelve tune-ups.
        </PitchFeature>
        <PitchFeature icon={Wrench} title="Parts on the job">
          Order a part from the booking and see the bike move to "Parts in" when it arrives.
        </PitchFeature>
        <PitchFeature icon={MessageSquare} title="Two-way texts">
          Riders answer the shop's number; no app for them to install.
        </PitchFeature>
        <PitchFeature icon={Bell} title="Pickup nudges">
          A second text after two days, and a note on the bench after five.
        </PitchFeature>
      </PitchFeatures>

      <PitchVisual id="screens" nav="Screens" title="What riders see">
        <PitchPhone label="Booking">
          <BookSlot />
        </PitchPhone>
        <PitchPhone label="Ready" bar="#fafafa">
          <ReadyText />
        </PitchPhone>
        <PitchPhone label="History">
          <History />
        </PitchPhone>
      </PitchVisual>

      <PitchProof
        id="proof"
        nav="Proof"
        title="Six weeks in the Harbor Street store"
        quote={{ text: "I stopped spending Saturday mornings on the phone. The bench just knows what's next.", by: "Dana Ortiz", role: "Service lead, Harbor Street" }}
        figures={[
          { value: "212", label: "Services booked online" },
          { value: "−64%", label: "Missed pickups" },
          { value: "3.1 days", label: "Average turnaround, from 5.4" },
          { value: "4.9", label: "Rider rating out of 5" },
        ]}
        audience={["Bike shops with a workshop", "One to six mechanics", "Stores that book by phone today"]}
      >
        <p>
          Harbor Street ran Bench beside its paper tags from December. By January the tags were gone, and the
          phone line was back to <strong>questions, not bookings</strong>.
        </p>
      </PitchProof>

      <PitchSection id="cost" nav="Cost" title="What it costs a store">
        <DataTable
          columns={["Plan", "Per month", "What's in it"]}
          rows={[
            ["Workshop", "$49", "Bookings, the bench and texts, for one store"],
            ["Multi-store", "$39 a store", "Everything, with one view across stores"],
            ["Texts", "Included", "Up to 1,000 a month a store"],
          ]}
        />
        <div className="mt-5">
          <Callout tone="brand" title="The first two stores are free until summer">
            In return, one call a month about what to build next.
          </Callout>
        </div>
      </PitchSection>

      <PitchAsk
        title="Put Bench in your workshop by April"
        button="Email me"
        href="mailto:hello@example.com?subject=Bench%20for%20our%20workshop"
        message="We'd like Bench in our workshop. When can we start?"
        steps={[
          { title: "Pilot in Harbor Street", when: "Dec", done: true },
          { title: "A demo with your service lead", when: "This month" },
          { title: "Your bookings moved over", when: "March" },
          { title: "Live in your store", when: "April 7" },
        ]}
      >
        Two stores get it free until summer. A 20-minute demo with your service lead is all it takes to start.
      </PitchAsk>
    </Pitch>
  );
}
