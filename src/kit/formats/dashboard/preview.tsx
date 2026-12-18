// The Dashboard's picker preview (contract: ../preview.tsx): the slim top bar with the real title and date, the
// summary as the brand note tile, then tiles as structure: figure blocks, sparklines, meters, an area chart, a
// status list. Drawn at about 1.4 times the live size so the bar's title still reads on a small card.
import type { ReactNode } from "react";
import { useBrand } from "../../brand-context";
import { cn } from "../../lib";
import { Logo } from "../../report";
import { PREVIEW_H, PREVIEW_W, PreviewBar, type PreviewProps } from "../preview";

const TILE = "rounded-[18px] bg-white ring-1 ring-[var(--dash-line)]";

/** A stand-in for a big number: a dark block at figure height. */
function Figure({ w, className }: { w: number; className?: string }) {
  return <span aria-hidden className={cn("block h-[40px] rounded-[9px] bg-zinc-700", className)} style={{ width: w }} />;
}

/** A sparkline shape: grey run, brand last step and point. */
function Spark({ d, end }: { d: string; end: [number, number] }) {
  return (
    <svg aria-hidden viewBox="0 0 120 40" className="h-[40px] w-[120px] overflow-visible">
      <path d={`${d} L120,40 L0,40 Z`} className="fill-brand-500" fillOpacity={0.08} />
      <path d={d} fill="none" className="stroke-zinc-400" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={end[0]} cy={end[1]} r={4.5} className="fill-brand-600 stroke-white" strokeWidth={2.5} />
    </svg>
  );
}

function Kpi({ label, fig, children }: { label: number; fig: number; children?: ReactNode }) {
  return (
    <div className={cn(TILE, "flex h-full flex-col p-6")}>
      <PreviewBar w={label} className="h-[11px]" />
      <Figure w={fig} className="mt-6" />
      <div className="mt-auto">{children}</div>
    </div>
  );
}

const SPARKS: { d: string; end: [number, number] }[] = [
  { d: "M0,30 L15,28 L30,31 L45,24 L60,25 L75,19 L90,20 L105,12 L120,6", end: [120, 6] },
  { d: "M0,10 L15,14 L30,12 L45,18 L60,17 L75,22 L90,21 L105,27 L120,30", end: [120, 30] },
];

const STATUS: { tone: string; w: number; s: number }[] = [
  { tone: "bg-[var(--dash-good)]", w: 170, s: 64 },
  { tone: "bg-[var(--dash-good)]", w: 132, s: 52 },
  { tone: "bg-[var(--dash-warn)]", w: 150, s: 76 },
  { tone: "bg-zinc-300", w: 118, s: 60 },
  { tone: "bg-[var(--dash-risk)]", w: 144, s: 56 },
];

export function Preview({ title, summary, date }: PreviewProps) {
  const brand = useBrand();
  return (
    <div data-art-format="dashboard" className="flex flex-col overflow-hidden" style={{ width: PREVIEW_W, height: PREVIEW_H }}>
      <div className="flex h-[76px] shrink-0 items-center gap-5 border-b border-[var(--dash-line)] bg-white px-9">
        <Logo />
        <span className="shrink-0 text-[20px] font-medium text-zinc-500">{brand.name}</span>
        <span aria-hidden className="text-[26px] font-light text-zinc-300">/</span>
        <span className="min-w-0 flex-1 truncate text-[27px] leading-tight font-semibold tracking-[-0.02em] text-zinc-950">{title}</span>
        <span aria-hidden className="flex h-9 shrink-0 items-center gap-2 rounded-full bg-white px-4 ring-1 ring-[var(--dash-line)]">
          <span className="size-2.5 rounded-full bg-[var(--dash-good)]" />
          <PreviewBar w={70} className="h-2.5" />
        </span>
        {date ? <span className="shrink-0 font-dash-mono text-[17px] text-zinc-500">{date}</span> : null}
      </div>

      <div className="grid flex-1 grid-cols-12 grid-rows-[208px_170px_minmax(0,1fr)] gap-4 p-7">
        <div className="col-span-6 flex items-center rounded-[18px] bg-hero p-9 text-hero-ink">
          {summary ? (
            <p className="line-clamp-4 text-[31px] leading-[1.24] font-medium tracking-[-0.02em] text-balance">{summary}</p>
          ) : (
            <div aria-hidden className="space-y-4">
              <PreviewBar w={440} tone="light" className="h-5" />
              <PreviewBar w={360} tone="light" className="h-5" />
            </div>
          )}
        </div>
        <div className="col-span-3">
          <Kpi label={96} fig={190}>
            <PreviewBar w={150} className="h-[10px] bg-zinc-200/80" />
          </Kpi>
        </div>
        <div className="col-span-3">
          <Kpi label={118} fig={130}>
            <PreviewBar w={160} className="h-[10px] bg-zinc-200/80" />
          </Kpi>
        </div>

        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="col-span-3">
            <Kpi label={[104, 88, 120, 96][i] ?? 100} fig={[150, 96, 120, 84][i] ?? 100}>
              {i < 2 ? (
                <div className="flex items-end justify-between">
                  <PreviewBar w={84} className={cn("h-[10px]", i === 0 ? "bg-emerald-200" : "bg-red-200")} />
                  <Spark {...(SPARKS[i] ?? { d: "", end: [0, 0] })} />
                </div>
              ) : (
                <div className={cn("h-3 overflow-hidden rounded-full", i === 2 ? "bg-brand-100" : "bg-emerald-100")}>
                  <div className={cn("h-full rounded-full", i === 2 ? "w-[38%] bg-brand-500" : "w-[86%] bg-[var(--dash-good)]")} />
                </div>
              )}
            </Kpi>
          </div>
        ))}

        <div className={cn(TILE, "col-span-8 flex flex-col p-6")}>
          <div className="flex items-center justify-between">
            <PreviewBar w={130} className="h-[11px]" />
            <span className="flex gap-5">
              <span className="h-1 w-6 self-center rounded-full bg-brand-600" />
              <span className="w-6 self-center border-t-[3px] border-dashed border-zinc-300" />
            </span>
          </div>
          <div className="relative mt-5 flex-1">
            {[0, 50, 100].map((t) => (
              <span key={t} aria-hidden className="absolute inset-x-0 border-t border-zinc-100" style={{ top: `${t}%` }} />
            ))}
            <svg aria-hidden viewBox="0 0 1000 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
              <path
                d="M0,84 L80,80 L160,82 L240,72 L320,70 L400,62 L480,64 L560,52 L640,48 L720,40 L800,42 L880,28 L1000,18 L1000,100 L0,100 Z"
                className="fill-brand-500"
                fillOpacity={0.1}
              />
              <path d="M0,86 L1000,36" fill="none" className="stroke-zinc-300" strokeWidth={2} strokeDasharray="7 6" vectorEffect="non-scaling-stroke" />
              <path
                d="M0,84 L80,80 L160,82 L240,72 L320,70 L400,62 L480,64 L560,52 L640,48 L720,40 L800,42 L880,28 L1000,18"
                fill="none"
                className="stroke-brand-600"
                strokeWidth={3}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <span aria-hidden className="absolute right-0 size-3.5 translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-600 ring-[3px] ring-white" style={{ top: "18%" }} />
          </div>
        </div>
        <div className={cn(TILE, "col-span-4 flex flex-col p-6")}>
          <div className="flex items-center justify-between">
            <PreviewBar w={110} className="h-[11px]" />
            <span className="flex gap-2">
              {["bg-[var(--dash-good)]", "bg-[var(--dash-warn)]", "bg-[var(--dash-risk)]"].map((c) => (
                <span key={c} className={cn("size-2 rounded-full", c)} />
              ))}
            </span>
          </div>
          <ul aria-hidden className="mt-3 flex-1 divide-y divide-zinc-100">
            {STATUS.map((r, i) => (
              <li key={i} className="flex items-center gap-3.5 py-[15px]">
                <span className={cn("size-3 shrink-0 rounded-full", r.tone)} />
                <PreviewBar w={r.w} className="h-[11px]" />
                <PreviewBar w={r.s} className="ml-auto h-[10px] bg-zinc-200/80" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
