// The Timeline's picker preview (contract: ../preview.tsx): the real title in Schibsted Grotesk beside the dark
// "next" card, then the chart as structure: an axis, lanes of bars in every state, diamonds, connectors and the
// today line. Drawn a little larger than live so the bars and the title still read on a small card.
import { useBrand } from "../../brand-context";
import { cn } from "../../lib";
import { Logo } from "../../report";
import { PREVIEW_H, PREVIEW_W, type PreviewProps } from "../preview";

/** A neutral stand-in for text the preview doesn't show. */
function Bar({ w, className }: { w: number; className: string }) {
  return <span aria-hidden className={cn("block rounded-full", className)} style={{ width: w }} />;
}

type State = "done" | "now" | "next" | "risk";
type Item = { kind: "bar"; a: number; b: number; s: State; w: number } | { kind: "ms"; at: number; s: State; w: number };

// Positions in thousandths of the plot; `w` is the width of the label stand-in.
const LANES: { label: number; items: Item[] }[] = [
  { label: 92, items: [{ kind: "bar", a: 0, b: 190, s: "done", w: 90 }, { kind: "bar", a: 205, b: 440, s: "now", w: 120 }, { kind: "ms", at: 450, s: "next", w: 80 }] },
  { label: 70, items: [{ kind: "bar", a: 0, b: 330, s: "done", w: 130 }, { kind: "ms", at: 340, s: "done", w: 70 }, { kind: "bar", a: 470, b: 700, s: "next", w: 110 }] },
  { label: 104, items: [{ kind: "bar", a: 190, b: 600, s: "risk", w: 150 }, { kind: "ms", at: 610, s: "next", w: 90 }] },
  { label: 80, items: [{ kind: "bar", a: 330, b: 560, s: "next", w: 100 }, { kind: "bar", a: 640, b: 900, s: "next", w: 120 }] },
  { label: 88, items: [{ kind: "bar", a: 470, b: 790, s: "next", w: 130 }, { kind: "ms", at: 800, s: "next", w: 100 }] },
];
const TODAY = 360;
const BANDS = [0, 250, 500, 750];

const BAR: Record<State, string> = {
  done: "bg-zinc-100 ring-2 ring-inset ring-zinc-200",
  now: "bg-hero",
  next: "bg-brand-50 ring-2 ring-inset ring-brand-200",
  risk: "tl-hatch bg-amber-50 ring-2 ring-inset ring-amber-400",
};
const INK: Record<State, string> = { done: "bg-zinc-300", now: "bg-white/45", next: "bg-brand-300", risk: "bg-amber-400" };

const AXIS_H = 56;
const LANE_H = 62;
const LABEL_W = 176;
const PLOT_W = PREVIEW_W - 112 - LABEL_W;

export function Preview({ title, summary, date }: PreviewProps) {
  const brand = useBrand();
  const x = (u: number) => (u / 1000) * PLOT_W;
  const y = (lane: number) => AXIS_H + lane * LANE_H + LANE_H / 2;
  const plotH = LANES.length * LANE_H;
  return (
    <div data-art-format="timeline" className="flex flex-col bg-white px-14 pt-11" style={{ width: PREVIEW_W, height: PREVIEW_H }}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <Logo />
          <span className="tl-display text-[21px] font-semibold tracking-tight text-zinc-900">{brand.name}</span>
        </div>
        {date ? <span className="font-mono text-[17px] text-zinc-500">{date}</span> : null}
      </div>

      <div className="mt-9 grid grid-cols-[minmax(0,1fr)_330px] items-end gap-12">
        <div>
          <div className="tl-display line-clamp-3 text-[52px] leading-[1.04] font-bold tracking-[-0.035em] text-zinc-950">{title}</div>
          {summary ? <p className="mt-4 line-clamp-2 text-[19px] leading-snug text-zinc-500">{summary}</p> : null}
        </div>
        <div className="rounded-[22px] bg-zinc-950 p-5">
          {[150, 118].map((w, i) => (
            <div key={i} className={cn("flex items-center gap-4 px-2 py-3", i > 0 && "border-t border-white/10")}>
              <span aria-hidden className="size-[17px] shrink-0 rotate-45 rounded-[3px] bg-brand-400" />
              <span className="flex-1">
                <Bar w={w} className="h-[14px] bg-white/85" />
                <Bar w={w * 0.6} className="mt-2.5 h-[9px] bg-white/30" />
              </span>
              <span aria-hidden className="block h-[26px] w-[30px] rounded-md bg-white/85" />
            </div>
          ))}
        </div>
      </div>

      <div className="relative mt-8 overflow-hidden rounded-t-[22px] ring-2 ring-zinc-200" style={{ height: AXIS_H + plotH + 40 }}>
        {/* Lane column */}
        <div className="absolute inset-y-0 left-0 border-r-2 border-zinc-200 bg-white" style={{ width: LABEL_W }}>
          {LANES.map((l, i) => (
            <span key={i} className="absolute left-6" style={{ top: y(i) - 7 }}>
              <Bar w={l.label} className="h-[14px] bg-zinc-300" />
            </span>
          ))}
        </div>
        {/* Plot */}
        <div className="absolute inset-y-0 right-0" style={{ left: LABEL_W }}>
          <div className="absolute inset-x-0 top-0 border-b-2 border-zinc-200" style={{ height: AXIS_H }} />
          {BANDS.map((u, i) => (
            <div key={u}>
              <div className={cn("absolute bottom-0 border-l-2 border-zinc-100", i === 0 && "border-l-0", i === 1 && "bg-brand-50/70")} style={{ left: x(u), width: x(250), top: 0 }} />
              <span className="absolute" style={{ left: x(u) + 18, top: 21 }}>
                <Bar w={[96, 74, 110, 64][i] ?? 80} className="h-[13px] bg-zinc-300" />
              </span>
            </div>
          ))}
          {LANES.map((_, i) => (
            <div key={i} className="absolute inset-x-0 border-b-2 border-zinc-100" style={{ top: AXIS_H + i * LANE_H, height: LANE_H }} />
          ))}
          <svg aria-hidden className="absolute inset-0" width={PLOT_W} height={AXIS_H + plotH + 40}>
            {[
              `M${x(450)} ${y(0) + 10}V${y(1)}H${x(470)}`,
              `M${x(340)} ${y(1) + 10}V${y(3)}H${x(330)}`,
              `M${x(610)} ${y(2) + 10}V${y(3)}H${x(640)}`,
              `M${x(700)} ${y(1)}H${x(715)}V${y(4)}H${x(760)}`,
            ].map((d) => (
              <path key={d} d={d} fill="none" className="stroke-zinc-300" strokeWidth={2} strokeLinejoin="round" />
            ))}
          </svg>
          {LANES.map((l, li) =>
            l.items.map((it, j) =>
              it.kind === "bar" ? (
                <span
                  key={`${li}-${j}`}
                  className={cn("absolute flex items-center rounded-[11px] px-3.5", BAR[it.s])}
                  style={{ left: x(it.a) + 3, width: x(it.b - it.a) - 6, top: y(li) - 17, height: 34 }}
                >
                  <span aria-hidden className={cn("block h-[11px] rounded-full", INK[it.s])} style={{ width: Math.min(it.w, x(it.b - it.a) - 40) }} />
                </span>
              ) : (
                <span key={`${li}-${j}`} className="absolute flex items-center gap-3" style={{ left: x(it.at) - 10, top: y(li) - 10 }}>
                  <span aria-hidden className={cn("size-[20px] rotate-45 rounded-[3px]", it.s === "done" ? "bg-white ring-2 ring-inset ring-zinc-400" : "bg-zinc-950")} />
                  <span aria-hidden className="block h-[11px] rounded-full bg-zinc-400" style={{ width: it.w }} />
                </span>
              ),
            ),
          )}
          <div aria-hidden className="absolute bottom-0 w-[3px] -translate-x-1/2 bg-zinc-950" style={{ left: x(TODAY), top: AXIS_H }} />
          <span aria-hidden className="absolute block h-[26px] w-[88px] -translate-x-1/2 rounded-full bg-zinc-950" style={{ left: x(TODAY), top: AXIS_H - 13 }} />
        </div>
      </div>
    </div>
  );
}
