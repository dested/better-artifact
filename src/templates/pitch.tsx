// A better-artifact page in the Pitch format. Build: better-artifact build <this file>   (better-artifact --help)
// Selling one idea on one page, like a product's landing page: the promise, how it works, what it does,
// proof, and one ask. docs/pitch.md has every part; examples/pitch.tsx uses them all.
// The brand (colour, logo, name) comes from the repo this file sits in. One file: keep data inline.
import { Sparkles, Timer, Users } from "lucide-react";
import { Pitch, PitchAsk, PitchFeature, PitchFeatures, PitchHow, PitchPhone, PitchProof, PitchStep } from "better-artifact";

/** A mock screen in Tailwind. Or pass a screenshot: <PitchPhone src="data:image/png;base64,…" />. */
function Screen() {
  return (
    <div className="flex flex-1 flex-col gap-[4cqw] px-[7cqw] pt-[6cqw]">
      <div className="text-[8cqw] font-semibold tracking-tight">Today</div>
      <div className="rounded-[4cqw] bg-brand-50 p-[5cqw] text-[4.4cqw] ring-1 ring-brand-100">The one thing it does for you</div>
      <div className="rounded-[4cqw] bg-zinc-50 p-[5cqw] text-[4.4cqw] ring-1 ring-zinc-200">What comes next</div>
    </div>
  );
}

export default function Page() {
  return (
    <Pitch
      name="Product name"
      promise="What it does for the reader, as one sentence"
      summary="One or two sentences: how it keeps that promise, in the reader's words."
      status="Where it stands, short: in beta, launching March 3"
      date="December 1, 2026"
      cta="Let's talk"
      visual={
        <PitchPhone>
          <Screen />
        </PitchPhone>
      }
      sources={["W:\\code\\repo\\plans\\the-plan.md"]}
    >
      <PitchHow id="how" nav="How it works" title="Three steps, said as the result">
        <PitchStep title="The first thing that happens">One line on what the reader does or gets.</PitchStep>
        <PitchStep title="The second">One line.</PitchStep>
        <PitchStep title="The payoff">One line.</PitchStep>
      </PitchHow>

      <PitchFeatures id="features" nav="Features" title="What it does, stated as the point" tone="tint">
        <PitchFeature icon={Sparkles} title="A feature, short">A line or two in plain words.</PitchFeature>
        <PitchFeature icon={Timer} title="Another">A line or two.</PitchFeature>
        <PitchFeature icon={Users} title="A third">A line or two.</PitchFeature>
      </PitchFeatures>

      <PitchProof
        id="proof"
        nav="Proof"
        title="Why to believe it"
        quote={{ text: "Someone's words about it.", by: "Their name", role: "Who they are" }}
        figures={[
          { value: "3", label: "A figure that backs the promise" },
          { value: "50%", label: "Another" },
        ]}
      />

      <PitchAsk title="What you want from the reader" button="Copy my reply" message="The reply they'd send you." steps={[{ title: "What happens next", when: "This week" }]}>
        One or two sentences: the ask and what they get. Give `href` (a mailto:) for a button that writes to you.
      </PitchAsk>
    </Pitch>
  );
}
