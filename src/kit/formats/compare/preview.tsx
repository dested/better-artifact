// The Compare format's picker preview (contract: ../preview.tsx): the verdict title beside the verdict card,
// and below them the table's head and first rows, the recommended column as the brand-coloured spine.
import { Check, X } from "lucide-react";
import { useBrand } from "../../brand-context";
import { cn } from "../../lib";
import { Logo } from "../../report";
import { PREVIEW_H, PREVIEW_W, PreviewBar, type PreviewProps } from "../preview";

type Mark = "yes" | "no" | "best" | "num" | "dash";
// Three options; the middle one is the pick. Each row is a label width and one mark per option.
const ROWS: { label: number; cells: [Mark, Mark, Mark] }[] = [
  { label: 150, cells: ["num", "best", "num"] },
  { label: 190, cells: ["yes", "yes", "no"] },
  { label: 120, cells: ["no", "yes", "dash"] },
  { label: 170, cells: ["best", "num", "num"] },
  { label: 140, cells: ["num", "best", "num"] },
];

function PreviewMark({ m }: { m: Mark }) {
  if (m === "yes")
    return (
      <span className="grid size-9 place-items-center rounded-full bg-emerald-600 text-white">
        <Check className="size-5" strokeWidth={3} />
      </span>
    );
  if (m === "no")
    return (
      <span className="grid size-9 place-items-center rounded-full bg-zinc-100 text-zinc-400">
        <X className="size-[18px]" strokeWidth={2.5} />
      </span>
    );
  if (m === "best")
    return (
      <span className="flex h-9 items-center gap-2 rounded-xl bg-emerald-50 px-3.5 ring-1 ring-emerald-200 ring-inset">
        <Check className="size-4 text-emerald-600" strokeWidth={3} />
        <span className="block h-3 w-14 rounded-full bg-emerald-300" />
      </span>
    );
  if (m === "num") return <span className="block h-3 w-16 rounded-full bg-zinc-300" />;
  return <span className="block h-[3px] w-5 rounded-full bg-zinc-200" />;
}

export function Preview({ title, summary, date }: PreviewProps) {
  const brand = useBrand();
  const col = "grid grid-cols-[300px_1fr_1fr_1fr]";
  return (
    <div
      className="cmp-display relative flex flex-col overflow-hidden px-16 pt-12 text-zinc-950"
      style={{
        width: PREVIEW_W,
        height: PREVIEW_H,
        background:
          "radial-gradient(70% 60% at 100% 0%, color-mix(in oklab, var(--brand) 10%, transparent), transparent 70%), linear-gradient(180deg, color-mix(in oklab, var(--brand) 6%, white), white 55%)",
      }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <Logo />
          <span className="text-[21px] font-bold tracking-[-0.01em]">{brand.name}</span>
        </div>
        {date ? <span className="text-[19px] font-medium text-zinc-500">{date}</span> : null}
      </div>

      <div className="mt-12 grid grid-cols-[minmax(0,1fr)_400px] items-start gap-14">
        <div>
          <div className="line-clamp-3 text-[58px] leading-[1.04] font-extrabold tracking-[-0.035em] text-balance">{title}</div>
          {summary ? <p className="mt-6 line-clamp-2 max-w-[44ch] text-[22px] leading-snug text-zinc-500">{summary}</p> : null}
        </div>
        <div className="overflow-hidden rounded-[26px] bg-white shadow-[0_24px_48px_-28px_rgba(16,16,20,0.35)] ring-1 ring-zinc-200">
          <div className="flex items-center gap-4 bg-hero px-7 py-6">
            <span className="size-11 shrink-0 rounded-xl bg-hero-glass ring-1 ring-hero-line" />
            <PreviewBar w={150} tone="light" className="h-4" />
          </div>
          <div className="space-y-5 px-7 py-6">
            {[250, 290, 210].map((w) => (
              <div key={w} className="flex items-center gap-3.5">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-100 text-brand-700">
                  <Check className="size-4" strokeWidth={3.25} />
                </span>
                <PreviewBar w={w} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-12">
        <div className={col}>
          <div className="border-b border-transparent" />
          {[0, 1, 2].map((i) =>
            i === 1 ? (
              <div key={i} className="flex flex-col items-center gap-3.5 rounded-t-[24px] bg-hero pt-7 pb-6">
                <PreviewBar w={90} tone="light" className="h-3.5" />
                <span className="block h-6 w-40 rounded-full bg-white/85" />
              </div>
            ) : (
              <div key={i} className="flex flex-col items-center gap-3.5 border-b border-zinc-200 pt-7 pb-6">
                <span className="block h-3.5 w-24 rounded-full bg-zinc-300" />
                <span className="block h-6 w-36 rounded-full bg-zinc-800" />
              </div>
            ),
          )}
        </div>
        {ROWS.map((r, k) => (
          <div key={k} className={cn(col, "h-[74px]")}>
            <div className="flex items-center border-t border-zinc-100">
              <PreviewBar w={r.label} className="bg-zinc-300" />
            </div>
            {r.cells.map((m, i) => (
              <div
                key={i}
                className={cn("flex items-center justify-center border-t", i === 1 ? "border-brand-100" : "border-zinc-100")}
                style={i === 1 ? { background: "color-mix(in oklab, var(--brand) 6%, white)", boxShadow: "inset 1px 0 0 color-mix(in oklab, var(--brand) 22%, white), inset -1px 0 0 color-mix(in oklab, var(--brand) 22%, white)" } : undefined}
              >
                <PreviewMark m={m} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
