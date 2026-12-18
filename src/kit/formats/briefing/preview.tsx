// The Briefing's picker preview (contract: ../preview.tsx): the masthead (logo, brand name as the nameplate,
// the date) over its double ink rule, the real title as the Fraunces headline with the summary as its standfirst,
// figures and the first section's items as structure, and the rail's brand-coloured box of asks beside it.
// Drawn at about 1.2 times the live size so the headline still reads on a small card.
import { useBrand } from "../../brand-context";
import { cn } from "../../lib";
import { Logo } from "../../report";
import { PREVIEW_H, PREVIEW_W, PreviewBar, type PreviewProps } from "../preview";

/** A stand-in for a figure: a dark block at numeral height, its label after it. */
function Figure({ w, label }: { w: number; label: number }) {
  return (
    <span className="flex items-end gap-3">
      <span aria-hidden className="block h-[34px] rounded-[7px] bg-zinc-800" style={{ width: w }} />
      <PreviewBar w={label} className="mb-1 h-[11px]" />
    </span>
  );
}

/** One item: a time stub, a bold first line, a line of detail. */
function Item({ title, detail, dot }: { title: number; detail: number; dot?: string }) {
  return (
    <div className="grid grid-cols-[76px_1fr] gap-x-5 border-t border-zinc-300/70 py-[18px] first:border-0">
      <PreviewBar w={50} className="mt-1 h-[11px]" />
      <div>
        <span className="flex items-center gap-2.5">
          {dot ? <span aria-hidden className={cn("size-[10px] rounded-full", dot)} /> : null}
          <span aria-hidden className="block h-[16px] rounded-full bg-zinc-800" style={{ width: title }} />
        </span>
        <PreviewBar w={detail} className="mt-3 h-[11px]" />
      </div>
    </div>
  );
}

/** One ask in the rail box: a light title bar, a muted line, sometimes the recommended answer's pill. */
function Ask({ title, detail, pick }: { title: number; detail: number; pick?: number }) {
  return (
    <div className="border-t border-hero-line py-[18px] first:border-0 first:pt-1">
      <span aria-hidden className="block h-[14px] rounded-full bg-hero-ink" style={{ width: title }} />
      <PreviewBar w={detail} tone="light" className="mt-3 h-[10px]" />
      {pick ? <span aria-hidden className="mt-3.5 block h-[28px] rounded-lg bg-hero-glass ring-1 ring-hero-line" style={{ width: pick }} /> : null}
    </div>
  );
}

export function Preview({ title, summary, date }: PreviewProps) {
  const brand = useBrand();
  return (
    <div
      data-art-format="briefing"
      className="flex flex-col overflow-hidden px-[64px] text-zinc-950"
      style={{ width: PREVIEW_W, height: PREVIEW_H, background: "#f8f7f3", fontFamily: '"Onest", "Geist", ui-sans-serif, sans-serif' }}
    >
      <div className="flex items-end justify-between gap-8 pt-10 pb-4">
        <div className="flex items-center gap-4">
          <Logo />
          <span className="bf-display text-[40px] leading-none font-[640] tracking-[-0.025em]">{brand.name}</span>
        </div>
        {date ? <span className="pb-1 text-[20px] font-medium text-zinc-800">{date}</span> : <PreviewBar w={180} className="mb-2" />}
      </div>
      <div aria-hidden className="h-[8px] border-t-[4px] border-b-[1.5px] border-zinc-950" />

      <div className="grid min-h-0 flex-1 grid-cols-[1fr_360px] gap-x-14 pt-11">
        <div className="min-h-0 overflow-hidden">
          <div
            className="bf-display text-[66px] leading-[1.02] font-semibold tracking-[-0.028em] text-balance"
            style={{ maxWidth: "19ch", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}
          >
            {title}
          </div>
          {summary ? (
            <p
              className="mt-6 max-w-[44ch] text-[22px] leading-[1.45] text-zinc-600"
              style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}
            >
              {summary}
            </p>
          ) : (
            <div className="mt-7 flex flex-col gap-3.5">
              <PreviewBar w={560} />
              <PreviewBar w={420} />
            </div>
          )}
          <div className="mt-8 flex gap-10 border-t border-zinc-300/80 pt-6">
            <Figure w={74} label={110} />
            <Figure w={96} label={70} />
            <Figure w={84} label={90} />
          </div>
          <div className="mt-10 flex items-center gap-4 border-t-[2px] border-zinc-950 pt-5">
            <span aria-hidden className="size-[42px] shrink-0 rounded-[11px] bg-brand-50 ring-1 ring-brand-200 ring-inset" />
            <span aria-hidden className="block h-[18px] w-[90px] rounded-full bg-zinc-900" />
            <PreviewBar w={300} className="h-[14px]" />
          </div>
          <div className="mt-2">
            <Item title={330} detail={520} dot="bg-emerald-500" />
            <Item title={260} detail={460} />
          </div>
        </div>

        <div className="relative h-fit overflow-hidden rounded-[24px] bg-hero px-7 pt-7 pb-3 text-hero-ink shadow-[0_24px_48px_-28px_var(--hero)]">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ background: "radial-gradient(120% 70% at 100% 0%, rgb(255 255 255 / 0.12), transparent 60%), linear-gradient(170deg, transparent 40%, var(--color-hero-deep))" }}
          />
          <div className="relative">
            <div className="flex items-center justify-between">
              <span aria-hidden className="block h-[18px] w-[120px] rounded-full bg-hero-ink" />
              <span aria-hidden className="size-[30px] rounded-full bg-hero-glass ring-1 ring-hero-line" />
            </div>
            <div className="mt-6">
              <Ask title={240} detail={200} pick={190} />
              <Ask title={210} detail={230} pick={120} />
              <Ask title={250} detail={170} />
              <Ask title={190} detail={210} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
