// The compare format on sample data for a made-up company: every part of it in one page.
// Build: bun src/cli.ts build examples/compare.tsx --project demo
import { Callout, Compare, CompareCurve, CompareGroup, CompareOption, CompareRow, Section } from "better-artifact";

// What each option costs a year at e million events a month.
const beacon = (e: number) => 9600 + 1600 * e;
const tracewell = (e: number) => 12000 + 400 * e;
const faultline = (e: number) => 6000 + 1800 * e;
const inHouse = (e: number) => 38000 + 300 * e;
const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const k = (n: number) => `$${Math.round(n / 1000)}k`;

export default function Page() {
  return (
    <Compare
      title="Tracewell is cheapest once we pass 4M events, and covers what Beacon doesn't"
      summary="Faultline costs less at today's 3M events a month, but we expect 9M by next autumn, where Tracewell is $6,600 a year cheaper and the only one with session replay. Moving takes two weeks."
      date="March 3, 2026"
      recommend="tracewell"
      why={[
        <>
          <strong className="font-bold text-zinc-950">{usd(tracewell(9))}</strong> a year at 9M events, against {usd(faultline(9))} on Faultline
        </>,
        "Session replay and on-call routing in the base plan",
        "Unlimited seats, so support and design can look too",
        "Data stays in the EU region",
      ]}
      but="At today's 3M events Faultline is $1,800 a year cheaper. It stops being cheaper at about 4.3M, which we expect to pass in June."
      sources={["Sample data: Example Co and these vendors are made up", "Prices: each vendor's public calculator, annual billing, March 2"]}
    >
      <CompareOption id="beacon" name="Beacon" figure={usd(beacon(3))} per="a year, what we pay now" bestFor="Staying put" />
      <CompareOption id="tracewell" name="Tracewell" figure={usd(tracewell(3))} per="a year at 3M events" bestFor="Growing past 4M events" />
      <CompareOption id="faultline" name="Faultline" figure={usd(faultline(3))} per="a year at 3M events" bestFor="Staying small" />
      <CompareOption id="inhouse" name="Build it" figure={usd(inHouse(3))} per="a year, mostly engineer time" bestFor="Nothing yet" />

      <CompareGroup id="cost" title="What it costs a year">
        <CompareRow label="Today" detail="3M events" best="low" format={usd} values={{ beacon: beacon(3), tracewell: tracewell(3), faultline: faultline(3), inhouse: inHouse(3) }} />
        <CompareRow label="Next autumn" detail="9M events" best="low" format={usd} values={{ beacon: beacon(9), tracewell: tracewell(9), faultline: faultline(9), inhouse: inHouse(9) }} />
        <CompareRow label="Seats" best={["tracewell", "inhouse"]} values={{ beacon: 25, tracewell: "Unlimited", faultline: 10, inhouse: "Unlimited" }} />
        <CompareRow label="Contract" values={{ beacon: "Annual", tracewell: "Annual", faultline: "Annual", inhouse: null }} />
      </CompareGroup>

      <CompareGroup id="coverage" title="What it catches">
        <CompareRow label="iOS and Android crashes" values={{ beacon: true, tracewell: true, faultline: true, inhouse: { mark: "partial", note: "Android only" } }} />
        <CompareRow label="Web errors" values={{ beacon: true, tracewell: true, faultline: true, inhouse: true }} />
        <CompareRow label="Session replay" values={{ beacon: false, tracewell: true, faultline: { mark: "partial", note: "Web only" }, inhouse: false }} />
        <CompareRow label="Source maps from CI" values={{ beacon: true, tracewell: true, faultline: true, inhouse: true }} />
        <CompareRow label="Routes alerts to on-call" values={{ beacon: true, tracewell: true, faultline: false, inhouse: { mark: "partial", note: "Slack only" } }} />
      </CompareGroup>

      <CompareGroup id="fit" title="How it fits the team">
        <CompareRow label="Setup" values={{ beacon: { rating: 5, note: "Done" }, tracewell: { rating: 4, note: "Two weeks" }, faultline: { rating: 3, note: "Three weeks" }, inhouse: { rating: 1, note: "A quarter" } }} />
        <CompareRow label="Search and triage" best="high" values={{ beacon: { rating: 3 }, tracewell: { rating: 5 }, faultline: { rating: 4 }, inhouse: { rating: 2 } }} />
        <CompareRow label="Keeps data" best={["inhouse"]} values={{ beacon: "30 days", tracewell: "90 days", faultline: "90 days", inhouse: "As long as we like" }} />
        <CompareRow label="EU data region" values={{ beacon: true, tracewell: true, faultline: false, inhouse: true }} />
      </CompareGroup>

      <Section title="Faultline is cheaper until about 4.3M events a month">
        <CompareCurve
          from={1}
          to={12}
          xTicks={[1, 3, 6, 9, 12]}
          x={(n) => `${Math.round(n * 10) / 10}M`}
          y={k}
          series={[
            { label: "Beacon", option: "beacon", y: beacon },
            { label: "Tracewell", option: "tracewell", y: tracewell },
            { label: "Faultline", option: "faultline", y: faultline },
          ]}
        />
      </Section>

      <Section title="One thing to settle before we sign">
        <Callout tone="warn" title="Beacon's contract renews on April 30">
          Give notice by March 31 or we pay for another year. Lee Park owns the notice.
        </Callout>
      </Section>
    </Compare>
  );
}
