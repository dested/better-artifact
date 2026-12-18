// The Explorer's picker preview (contract: ../preview.tsx): the header with the real title, summary, date and
// brand, the group count boxes and the tick strip, then the list pane beside the picked item's detail, all as
// neutral structure. Drawn at about 1.35 times the live size so the title still reads on a small card.
import { ChevronDown, ChevronUp, Search } from "lucide-react";
import { useBrand } from "../../brand-context";
import { cn } from "../../lib";
import { Logo } from "../../report";
import { PREVIEW_H, PREVIEW_W, PreviewBar, type PreviewProps } from "../preview";
import { TONE, type ExplorerTone } from "./model";

const LIST_BG = "bg-[#f6f6f7]";

/** The strip: one tick per item, coloured by group, the first one picked. */
const TICKS: ExplorerTone[] = [
  ...Array.from({ length: 3 }, (): ExplorerTone => "risk"),
  ...Array.from({ length: 14 }, (): ExplorerTone => "warn"),
  ...Array.from({ length: 29 }, (): ExplorerTone => "neutral"),
];

const COUNTS: { tone: ExplorerTone; fig: number; label: number }[] = [
  { tone: "risk", fig: 30, label: 78 },
  { tone: "warn", fig: 50, label: 92 },
  { tone: "neutral", fig: 50, label: 84 },
];

type Row = { code?: number; title: [number, number?]; summary: number; badge?: ExplorerTone; picked?: boolean };
const ROWS: { tone: ExplorerTone; label: number; rows: Row[] }[] = [
  {
    tone: "risk",
    label: 92,
    rows: [
      { title: [290, 120], summary: 210, badge: "risk", picked: true },
      { title: [300, 90], summary: 180, badge: "risk" },
    ],
  },
  { tone: "warn", label: 108, rows: [{ code: 52, title: [270, 150], summary: 230, badge: "warn" }] },
];

function Mark({ tone, className }: { tone: ExplorerTone; className?: string }) {
  return <span aria-hidden className={cn("block shrink-0 rounded-[3px]", TONE[tone].mark, className)} />;
}

function Badge({ tone, w }: { tone: ExplorerTone; w: number }) {
  return <span aria-hidden className={cn("block h-[24px] shrink-0 rounded-[7px] ring-1 ring-inset", TONE[tone].badge)} style={{ width: w }} />;
}

export function Preview({ title, summary, date }: PreviewProps) {
  const brand = useBrand();
  return (
    <div data-art-format="explorer" className="flex flex-col overflow-hidden bg-white text-zinc-950" style={{ width: PREVIEW_W, height: PREVIEW_H }}>
      {/* Header */}
      <div className="shrink-0 border-b border-zinc-200 px-10 pt-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="text-[19px] font-semibold tracking-[-0.01em] text-zinc-800">{brand.name}</span>
          </div>
          {date ? <span className="text-[17px] text-zinc-500 tabular-nums">{date}</span> : null}
        </div>
        <div className="ex-display line-clamp-4 max-w-[1060px] pt-5 text-[52px] leading-[1.06] font-semibold tracking-[-0.03em] text-balance text-zinc-950">{title}</div>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-10 pt-4 pb-6">
          <div>{summary ? <p className="line-clamp-2 max-w-[64ch] text-[20px] leading-[1.45] text-zinc-600">{summary}</p> : null}</div>
          <div className="grid grid-cols-3 gap-3">
            {COUNTS.map((c, i) => (
              <div key={i} className="flex w-[124px] flex-col rounded-[16px] bg-zinc-50 px-4 pt-4 pb-4 ring-1 ring-zinc-200 ring-inset">
                <span aria-hidden className="block h-[26px] rounded-[6px] bg-zinc-700" style={{ width: c.fig }} />
                <span className="mt-3 flex items-center gap-2">
                  <Mark tone={c.tone} className="size-3" />
                  <PreviewBar w={c.label} className="h-[10px]" />
                </span>
              </div>
            ))}
          </div>
        </div>
        <div aria-hidden className="flex h-[40px] items-end gap-[4px] pb-3.5">
          {TICKS.map((t, i) => (
            <span key={i} className={cn("block flex-1 rounded-[2px]", i === 0 ? "h-full bg-zinc-950" : cn("h-[45%]", TONE[t].tick))} />
          ))}
        </div>
      </div>

      {/* Workspace */}
      <div className="grid min-h-0 flex-1 grid-cols-[430px_minmax(0,1fr)]">
        <div className={cn("flex min-h-0 flex-col overflow-hidden border-r border-zinc-200", LIST_BG)}>
          <div className="flex gap-2 border-b border-zinc-200 px-4 py-3">
            {[{ w: 76, n: true, on: true }, { w: 84, n: true }, { w: 56 }].map((p, i) => (
              <span key={i} className={cn("flex h-[38px] items-center gap-2 rounded-[10px] px-3", p.on && "bg-white shadow-[0_1px_2px_rgba(16,16,20,0.06)] ring-1 ring-zinc-200 ring-inset")}>
                <span aria-hidden className={cn("size-4 rounded-[4px] ring-2 ring-inset", p.on ? "ring-brand-500" : "ring-zinc-300")} />
                <PreviewBar w={p.w} className={cn("h-[10px]", p.on && "bg-zinc-300")} />
                {p.n ? <PreviewBar w={12} className="h-[10px]" /> : null}
              </span>
            ))}
          </div>
          <div className="space-y-3 px-4 pt-4 pb-3.5">
            <div className="flex h-[46px] items-center gap-3 rounded-[11px] bg-white px-4 shadow-[0_1px_2px_rgba(16,16,20,0.05)] ring-1 ring-zinc-200 ring-inset">
              <Search aria-hidden className="size-5 text-zinc-400" />
              <PreviewBar w={170} className="h-[10px] bg-zinc-200/80" />
              <span aria-hidden className="ml-auto grid h-[24px] w-[22px] place-items-center rounded-[5px] border border-zinc-200 bg-zinc-50">
                <span className="h-[12px] w-[2px] rotate-[20deg] rounded bg-zinc-400" />
              </span>
            </div>
            <div className="flex gap-2">
              {[58, 66].map((w) => (
                <span key={w} className="flex h-[34px] items-center gap-2 rounded-[8px] bg-white px-3 ring-1 ring-zinc-200 ring-inset">
                  <PreviewBar w={w} className="h-[9px]" />
                  <ChevronDown aria-hidden className="size-4 text-zinc-400" />
                </span>
              ))}
            </div>
          </div>
          <div className="min-h-0 flex-1 border-t border-zinc-200">
            {ROWS.map((g, gi) => (
              <div key={gi}>
                <div className={cn("flex items-center gap-2.5 border-b border-zinc-200 px-5 py-2.5", LIST_BG)}>
                  <Mark tone={g.tone} className="size-3" />
                  <PreviewBar w={g.label} className="h-[10px] bg-zinc-300" />
                  <PreviewBar w={14} className="ml-auto h-[10px]" />
                </div>
                {g.rows.map((r, ri) => (
                  <div key={ri} className={cn("relative flex items-start gap-4 border-b border-zinc-200/80 px-5 py-4", r.picked && "bg-white shadow-[0_1px_3px_rgba(16,16,20,0.07)]")}>
                    {r.picked ? <span aria-hidden className="absolute inset-y-0 left-0 w-[4px] bg-brand-500" /> : null}
                    <div className="min-w-0 flex-1">
                      {r.code ? <span aria-hidden className="mb-2.5 block h-[9px] rounded-[3px] bg-zinc-300" style={{ width: r.code }} /> : null}
                      <PreviewBar w={r.title[0]} className="h-[13px] bg-zinc-400" />
                      {r.title[1] ? <PreviewBar w={r.title[1]} className="mt-2 h-[13px] bg-zinc-400" /> : null}
                      <PreviewBar w={r.summary} className="mt-3 h-[10px]" />
                    </div>
                    {r.badge ? <Badge tone={r.badge} w={44} /> : null}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Detail */}
        <div className="flex min-h-0 flex-col overflow-hidden bg-white">
          <div className="flex h-[62px] shrink-0 items-center gap-3 border-b border-zinc-200/80 px-12">
            <Mark tone="risk" className="size-3" />
            <PreviewBar w={86} className="h-[10px]" />
            <span className="ml-auto flex items-center gap-2">
              <PreviewBar w={54} className="mr-2 h-[10px]" />
              {[ChevronUp, ChevronDown].map((Icon, i) => (
                <span key={i} className="grid size-[38px] place-items-center rounded-[10px] ring-1 ring-zinc-200 ring-inset">
                  <Icon aria-hidden className={cn("size-5", i === 0 ? "text-zinc-300" : "text-zinc-600")} />
                </span>
              ))}
            </span>
          </div>
          <div className="px-12 pt-9">
            <PreviewBar w={500} className="h-[26px] rounded-[8px] bg-zinc-800" />
            <PreviewBar w={330} className="mt-3 h-[26px] rounded-[8px] bg-zinc-800" />
            <div className="mt-7 max-w-[700px] border-y border-zinc-200">
              {[
                { l: 52, v: <Badge tone="risk" w={46} /> },
                { l: 58, v: <span className="flex gap-1.5">{[86, 70].map((w) => <span key={w} aria-hidden className="block h-[24px] rounded-[6px] bg-zinc-100" style={{ width: w }} />)}</span> },
                { l: 46, v: <PreviewBar w={250} className="h-[10px] bg-zinc-300" /> },
              ].map((m, i) => (
                <div key={i} className="grid grid-cols-[170px_minmax(0,1fr)] items-center border-b border-zinc-100 py-3.5 last:border-b-0">
                  <PreviewBar w={m.l} className="h-[10px]" />
                  {m.v}
                </div>
              ))}
            </div>
            <div className="mt-8 max-w-[700px] space-y-3">
              <PreviewBar w={640} className="h-[11px]" />
              <PreviewBar w={560} className="h-[11px]" />
            </div>
            <div className="mt-6 border-l-[4px] border-zinc-200 py-1 pl-5">
              <PreviewBar w={430} className="h-[11px] bg-zinc-300" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
