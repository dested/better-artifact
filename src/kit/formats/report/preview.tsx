// The Report's picker preview (contract: ../preview.tsx): the hero band with the real title, summary and
// date, the tab strip, and the first tab's cards as structure.
import { useBrand } from "../../brand-context";
import { Logo } from "../../report";
import { PREVIEW_H, PREVIEW_W, PreviewBar, type PreviewProps } from "../preview";

export function Preview({ title, summary, date }: PreviewProps) {
  const brand = useBrand();
  return (
    <div data-art-format="report" className="flex flex-col overflow-hidden bg-white" style={{ width: PREVIEW_W, height: PREVIEW_H }}>
      <div className="relative shrink-0 overflow-hidden bg-hero px-16 text-hero-ink">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: "radial-gradient(110% 140% at 0% 0%, rgb(255 255 255 / 0.13), transparent 58%), linear-gradient(160deg, transparent 35%, var(--color-hero-deep))" }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: "linear-gradient(var(--hero-grid) 1px, transparent 1px), linear-gradient(90deg, var(--hero-grid) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage: "radial-gradient(75% 95% at 88% 0%, black 10%, transparent 72%)",
            WebkitMaskImage: "radial-gradient(75% 95% at 88% 0%, black 10%, transparent 72%)",
          }}
        />
        <div className="relative flex items-center justify-between pt-8">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="text-[18px] font-semibold tracking-tight">{brand.name}</span>
          </div>
          {date ? <span className="text-[17px] text-hero-ink-muted">{date}</span> : null}
        </div>
        <div className="relative grid grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] items-end gap-14 pt-14 pb-14">
          <div>
            <div className="max-w-[20ch] text-[54px] leading-[1.05] font-semibold tracking-[-0.028em] text-balance">{title}</div>
            {summary ? <p className="mt-6 line-clamp-3 max-w-[56ch] text-[20px] leading-relaxed text-hero-ink-muted">{summary}</p> : null}
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="rounded-2xl bg-hero-glass px-5 py-5 ring-1 ring-hero-line">
                <PreviewBar w={i % 2 ? 72 : 96} tone="light" className="h-6" />
                <PreviewBar w={i % 2 ? 110 : 84} tone="light" className="mt-4 h-2.5 opacity-70" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="shrink-0 border-b border-zinc-200 px-16 py-4">
        <div className="flex w-max gap-1.5 rounded-2xl bg-zinc-100 p-1.5 ring-1 ring-zinc-200/80 ring-inset">
          <span className="flex h-11 items-center rounded-xl bg-hero px-6">
            <PreviewBar w={64} tone="light" className="bg-white/70" />
          </span>
          {[72, 56, 80].map((w) => (
            <span key={w} className="flex h-11 items-center px-6">
              <PreviewBar w={w} />
            </span>
          ))}
        </div>
      </div>
      <div className="grid flex-1 grid-cols-2 gap-5 px-16 pt-10">
        {[0, 1].map((i) => (
          <div key={i} className="rounded-2xl border border-zinc-200/80 p-6">
            <div className="flex items-center gap-2.5">
              <span className="size-7 rounded-full bg-zinc-200" />
              <PreviewBar w={90} />
            </div>
            <PreviewBar w={i ? 300 : 360} className="mt-5 h-4 bg-zinc-300" />
            <PreviewBar w={i ? 400 : 330} className="mt-3" />
            <div className="mt-6 rounded-xl bg-brand-50 px-4 py-4 ring-1 ring-brand-200/70 ring-inset">
              <PreviewBar w={180} tone="brand" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
