// better-artifact's own site, built with its Pitch format. Build: bun run build (site/build.ts) → dist/.
// Copy lives in site/copy.md first and passes `humanize check` before it lands here.
import { Braces, FileCode2, Palette, ScanText, Smartphone, SquareStack } from "lucide-react";
import { Pitch, PitchAsk, PitchBrowser, PitchFeature, PitchFeatures, PitchHow, PitchSection, PitchStep } from "better-artifact";

const REPO = "https://github.com/dested/better-artifact";
const INSTALL = "git clone https://github.com/dested/better-artifact ~/.claude/skills/better-artifact\ncd ~/.claude/skills/better-artifact && bun install && bun link";

const FORMATS: { id: string; name: string; line: string }[] = [
  { id: "report", name: "Report", line: "A finding, the calls to make, and the numbers behind them" },
  { id: "deck", name: "Deck", line: "Slides for the meeting, with arrow keys and print" },
  { id: "dashboard", name: "Dashboard", line: "Numbers and states on one screen" },
  { id: "doc", name: "Doc", line: "A long read with a contents rail" },
  { id: "explorer", name: "Explorer", line: "Dozens of items to search, filter and open" },
  { id: "board", name: "Board", line: "Who's on what, in columns" },
  { id: "timeline", name: "Timeline", line: "What happens when, with a today line" },
  { id: "compare", name: "Compare", line: "Options side by side, the pick marked" },
  { id: "briefing", name: "Briefing", line: "A catch-up you read in two minutes" },
  { id: "runbook", name: "Runbook", line: "Steps you tick off as you go" },
  { id: "diagram", name: "Diagram", line: "Boxes and arrows you can click" },
  { id: "pitch", name: "Pitch", line: "One page that sells an idea, like this one" },
];

/** Claude Code taking the ask, as a terminal. */
function Ask() {
  return (
    <div className="flex aspect-[16/10] flex-col justify-center bg-zinc-950 px-5 font-mono text-[11.5px] leading-[1.75] text-zinc-300">
      <div>
        <span className="text-zinc-500">&gt;</span> <span className="text-white">make me a page on where the 2.4 launch stands</span>
      </div>
      <div className="mt-3 text-zinc-400">⏺ Opening the format picker, Report recommended</div>
      <div className="mt-3 text-zinc-400">⏺ You picked Deck. Building 9 slides</div>
      <div className="text-emerald-400">&nbsp;&nbsp;built launch.html</div>
    </div>
  );
}

export default function Page() {
  return (
    <Pitch
      name="better-artifact"
      promise="Pages from Claude you'd actually send"
      summary="Ask Claude Code for a report, a plan or a catch-up. It draws your title in twelve formats, tells you which one it would pick, and builds the one you click: one HTML file in your project's own colours."
      status="Free and open source. Runs in Claude Code."
      cta="Install it"
      date="December 2026"
      visual={<PitchBrowser url="localhost:7461" src="shots/picker.webp" alt="The format picker: one title drawn in twelve formats, the recommended one first" />}
      sources={[REPO]}
    >
      <PitchHow id="how" nav="How it works" title="Three steps from ask to send">
        <PitchStep title="Ask for a page" visual={<PitchBrowser url="Claude Code"><Ask /></PitchBrowser>}>
          Say what you need: a status page, a plan, slides for Monday.
        </PitchStep>
        <PitchStep title="Pick how it looks" visual={<PitchBrowser url="localhost:7461" src="shots/picker.webp" alt="The picker" />}>
          A picker opens with your real title drawn twelve ways. Claude marks the one it would choose and says why.
        </PitchStep>
        <PitchStep title="Send one file" visual={<PitchBrowser url="launch.html" src="shots/report.webp" alt="A built page" />}>
          You get a single HTML file. It opens anywhere: offline, as an email attachment, or as a claude.ai artifact.
        </PitchStep>
      </PitchHow>

      <PitchSection id="formats" nav="Formats" title="Twelve formats, each built for one job" tone="tint">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FORMATS.map((f) => (
            <a
              key={f.id}
              href={`examples/${f.id}.html`}
              className="group flex flex-col overflow-hidden rounded-2xl bg-white no-underline ring-1 ring-zinc-200 transition hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-20px_rgba(16,16,20,0.35)] hover:ring-2 hover:ring-brand-400"
            >
              <span className="block aspect-[16/10] overflow-hidden border-b border-zinc-200 bg-zinc-50">
                <img src={`shots/${f.id}.webp`} alt={`The ${f.name} format`} className="size-full object-cover object-top transition duration-300 group-hover:scale-[1.02]" />
              </span>
              <span className="flex flex-col px-5 pt-4 pb-5">
                <span className="font-pitch text-[19px] font-semibold tracking-[-0.02em] text-zinc-950">{f.name}</span>
                <span className="mt-1 text-[14.5px] leading-snug text-zinc-600">{f.line}</span>
              </span>
            </a>
          ))}
        </div>
        <p className="mt-10 text-center text-[16px]">
          <a href="picker.html" className="font-semibold">
            Open the picker with all twelve
          </a>
        </p>
      </PitchSection>

      <PitchFeatures id="features" nav="Features" title="What every page gets">
        <PitchFeature icon={FileCode2} title="One file">
          Fonts, styles, logo and code are all inside. Nothing loads from the internet.
        </PitchFeature>
        <PitchFeature icon={Palette} title="Your colours and logo">
          They come from the repo the page is about, so a page for each project looks like that project.
        </PitchFeature>
        <PitchFeature icon={ScanText} title="Reads without JavaScript">
          Pages are rendered ahead of time. They read fine with scripts off, and the next agent can read them as plain text.
        </PitchFeature>
        <PitchFeature icon={Smartphone} title="Checked at phone width">
          Tables stack, slides scroll, boards switch columns. Every format is built for a phone too.
        </PitchFeature>
        <PitchFeature icon={SquareStack} title="Real blocks">
          Decisions with a recommended answer, stats, steps with owners, tables, checklists, a message with a copy button.
        </PitchFeature>
        <PitchFeature icon={Braces} title="Built for agents">
          Strict TypeScript checked on every build, a CLI with JSON output and real exit codes, and a picker that prints your click.
        </PitchFeature>
      </PitchFeatures>

      <PitchAsk
        title="Add it to Claude Code"
        button="View on GitHub"
        href={REPO}
        command={INSTALL}
      >
        Clone it into your skills folder and install it with Bun. The next time you ask for a page, the picker opens.
      </PitchAsk>
    </Pitch>
  );
}
