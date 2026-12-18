// The Board format's picker preview (contract: ../preview.tsx): the page's header with the real title, then
// kanban columns of cards (state dot, title bars, tags, owner avatars), one column in the brand colour, a lane across.
import { useBrand } from "../../brand-context";
import { cn } from "../../lib";
import { Logo } from "../../report";
import { PREVIEW_H, PREVIEW_W, PreviewBar, type PreviewProps } from "../preview";

type Tone = "risk" | "warn" | "good" | "info" | "brand" | "none";
type Face = { tone: Tone; lines: number[]; detail?: number; tags?: number[]; owners?: number };

const EDGE: Record<Tone, string> = { risk: "bg-red-500", warn: "bg-amber-400", good: "bg-emerald-500", info: "bg-sky-500", brand: "bg-brand-500", none: "" };
const DOT: Record<Tone, string> = { risk: "bg-red-500", warn: "bg-amber-400", good: "bg-emerald-500", info: "bg-sky-500", brand: "bg-brand-500", none: "bg-zinc-300" };
const AVATAR = ["bg-sky-200", "bg-violet-200", "bg-amber-200", "bg-emerald-200", "bg-rose-200"];

// Columns: the lane above the line, then the lane below. Shapes only; the title is the one real text.
const COLUMNS: { current?: boolean; top: Face[]; bottom: Face[] }[] = [
  { top: [{ tone: "risk", lines: [190, 120], tags: [44], owners: 1 }], bottom: [{ tone: "good", lines: [170], detail: 190, tags: [52], owners: 1 }] },
  { current: true, top: [{ tone: "warn", lines: [180], detail: 150, tags: [40], owners: 1 }], bottom: [{ tone: "brand", lines: [196, 90], tags: [60], owners: 2 }, { tone: "brand", lines: [160], detail: 120, owners: 1 }] },
  { top: [{ tone: "warn", lines: [186, 70], tags: [48], owners: 1 }], bottom: [{ tone: "info", lines: [176, 110], tags: [62, 40], owners: 1 }, { tone: "none", lines: [150], detail: 180, owners: 1 }] },
  { top: [{ tone: "warn", lines: [170, 96], tags: [50], owners: 2 }], bottom: [{ tone: "info", lines: [150], detail: 186, tags: [46], owners: 3 }] },
  { top: [], bottom: [{ tone: "none", lines: [184], detail: 140, owners: 0 }, { tone: "none", lines: [120], tags: [58], owners: 1 }] },
];

function FaceCard({ f }: { f: Face }) {
  return (
    <div className="relative overflow-hidden rounded-[14px] bg-white px-4 pt-3.5 pb-3.5 shadow-[0_1px_2px_rgba(16,16,20,0.06)] ring-1 ring-zinc-200 ring-inset">
      {f.tone !== "none" ? <span className={cn("absolute inset-y-0 left-0 w-1", EDGE[f.tone])} /> : null}
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5">
          <span className={cn("size-2 rounded-full", DOT[f.tone])} />
          <PreviewBar w={46} className="h-2.5" />
        </span>
        <PreviewBar w={40} className="h-2.5" />
      </div>
      <div className="mt-3 space-y-2">
        {f.lines.map((w, i) => (
          <span key={i} className="block h-3.5 rounded-full bg-zinc-800" style={{ width: w }} />
        ))}
      </div>
      {f.detail ? <PreviewBar w={f.detail} className="mt-2.5 h-2.5 bg-zinc-200" /> : null}
      {f.tags?.length || f.owners ? (
        <div className="mt-4 flex items-end justify-between">
          <span className="flex gap-1.5">
            {f.tags?.map((w, i) => <span key={i} className="block h-5 rounded-md bg-zinc-100" style={{ width: w }} />)}
          </span>
          <span className="flex -space-x-1.5">
            {Array.from({ length: f.owners ?? 0 }, (_, i) => (
              <span key={i} className={cn("size-6 rounded-full ring-2 ring-white", AVATAR[(i + f.lines[0]!) % AVATAR.length])} />
            ))}
          </span>
        </div>
      ) : null}
    </div>
  );
}

export function Preview({ title, summary, date }: PreviewProps) {
  const brand = useBrand();
  return (
    <div data-art-format="board" className="relative flex flex-col overflow-hidden bg-white" style={{ width: PREVIEW_W, height: PREVIEW_H, fontFamily: "Figtree, var(--font-sans)" }}>
      <div className="shrink-0 border-b border-zinc-200 px-12 pt-9">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="text-[22px] font-semibold tracking-[-0.01em] text-zinc-800">{brand.name}</span>
          </div>
          {date ? <span className="text-[19px] text-zinc-500">{date}</span> : null}
        </div>
        <div className="mt-6 grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] items-end gap-12">
          <div className="line-clamp-3 text-[48px] leading-[1.04] font-bold tracking-[-0.035em] text-balance text-zinc-950">{title}</div>
          {summary ? <p className="line-clamp-4 text-[19px] leading-snug text-zinc-500">{summary}</p> : <span />}
        </div>
        <div className="mt-6 flex items-center gap-3 border-t border-zinc-100 py-3.5">
          {COLUMNS.map((c, i) => (
            <span key={i} className="flex items-center gap-2.5">
              <span className={cn("h-7 w-8 rounded-lg", c.current ? "bg-brand-600" : "bg-zinc-200")} />
              <PreviewBar w={[74, 44, 54, 62, 80][i] ?? 60} tone={c.current ? "brand" : "zinc"} />
              {i < COLUMNS.length - 1 ? <span className="ml-2 text-[20px] leading-none text-zinc-300">›</span> : null}
            </span>
          ))}
          <span className="ml-auto flex -space-x-2">
            {AVATAR.map((a) => (
              <span key={a} className={cn("size-8 rounded-full ring-2 ring-white", a)} />
            ))}
          </span>
        </div>
      </div>
      <div className="relative grid min-h-0 flex-1 grid-cols-5 gap-4 px-8 pt-5">
        {COLUMNS.map((c, i) => (
          <div key={i} className={cn("flex flex-col rounded-t-[20px] px-3", c.current ? "bg-brand-50 ring-1 ring-brand-200 ring-inset" : "bg-zinc-100")}>
            <div className="flex h-16 items-center gap-3 px-1.5">
              <span className={cn("h-8 w-6 rounded-md", c.current ? "bg-brand-500" : "bg-zinc-800")} />
              <span className="space-y-1.5">
                <span className={cn("block h-3.5 rounded-full", c.current ? "bg-brand-700" : "bg-zinc-700")} style={{ width: [90, 54, 62, 70, 96][i] }} />
                <PreviewBar w={[70, 60, 84, 80, 110][i] ?? 70} className="h-2.5" tone={c.current ? "brand" : "zinc"} />
              </span>
            </div>
            <div className="mt-12 flex h-[150px] flex-col gap-2.5">
              {c.top.length ? c.top.map((f, j) => <FaceCard key={j} f={f} />) : <div className="h-16 rounded-[14px] border-2 border-dashed border-zinc-300/80" />}
            </div>
            <div className="mt-12 flex flex-col gap-2.5">
              {c.bottom.map((f, j) => (
                <FaceCard key={j} f={f} />
              ))}
            </div>
          </div>
        ))}
        {/* Two swimlanes across every column. */}
        {[
          { top: 20 + 64 + 24, avatar: "bg-violet-200", w: 150 },
          { top: 20 + 64 + 48 + 150 + 24, avatar: "bg-rose-200", w: 110 },
        ].map((l) => (
          <div key={l.top} className="pointer-events-none absolute inset-x-0 flex items-center" style={{ top: l.top }}>
            <span className="absolute inset-x-0 h-px bg-zinc-300" />
            <span className="relative ml-6 flex -translate-y-0 items-center gap-2 rounded-full bg-white py-1.5 pr-4 pl-2 shadow-sm ring-1 ring-zinc-200" style={{ marginTop: 0 }}>
              <span className={cn("size-5 rounded-full", l.avatar)} />
              <PreviewBar w={l.w} />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
