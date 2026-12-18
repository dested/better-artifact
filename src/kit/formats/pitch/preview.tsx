// The Pitch format's picker preview (contract: ../preview.tsx): the landing page's first screen. The slim
// bar with the logo, section links and the ask; the promise in Sora with the summary and two buttons; and
// two phones standing in a slab of the brand colour that bleeds off the right edge. Static markup only.
import { useBrand } from "../../brand-context";
import { cn } from "../../lib";
import { Logo } from "../../report";
import { PREVIEW_H, PREVIEW_W, type PreviewProps } from "../preview";
import { PitchPhone } from "./frames";

function titleSize(title: string): string {
  if (title.length <= 30) return "text-[84px]";
  if (title.length <= 52) return "text-[70px]";
  if (title.length <= 80) return "text-[56px]";
  return "text-[46px]";
}

/** A phone screen as structure: a lit top, a heading bar, three circles, a dark lower band. */
function Screen({ variant }: { variant: "people" | "rise" }) {
  return (
    <div className="flex flex-1 flex-col" style={{ background: "linear-gradient(180deg, color-mix(in oklab, var(--brand) 10%, white), color-mix(in oklab, var(--brand) 22%, white))" }}>
      <div className="px-[8cqw] pt-[10cqw]">
        <span className="block h-[5.5cqw] w-[62cqw] rounded-full bg-zinc-900/75" />
        <span className="mt-[3cqw] block h-[5.5cqw] w-[44cqw] rounded-full bg-zinc-900/75" />
      </div>
      {variant === "people" ? (
        <div className="mt-[10cqw] flex justify-between px-[8cqw]">
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-[20cqw] rounded-full bg-brand-500 shadow-[0_6px_14px_-6px_var(--brand)]" style={{ opacity: 1 - i * 0.22 }} />
          ))}
        </div>
      ) : (
        <div className="relative mt-[16cqw] flex justify-center">
          <span className="size-[56cqw] rounded-full" style={{ background: "radial-gradient(circle at 50% 40%, color-mix(in oklab, var(--brand) 55%, white), var(--brand))" }} />
        </div>
      )}
      <div className="mt-auto h-[58cqw] rounded-t-[10cqw] bg-hero px-[8cqw] pt-[9cqw]">
        <span className="block h-[9cqw] w-[16cqw] rounded-[2cqw] bg-brand-400" />
        <span className="mt-[5cqw] block h-[3.5cqw] w-[48cqw] rounded-full bg-white/30" />
        <span className="mt-[6cqw] block h-[2cqw] w-full rounded-full bg-white/15" />
      </div>
    </div>
  );
}

export function Preview({ title, summary }: PreviewProps) {
  const brand = useBrand();
  return (
    <div data-art-format="pitch" className="relative overflow-hidden bg-white text-zinc-950" style={{ width: PREVIEW_W, height: PREVIEW_H }}>
      <div className="flex h-[84px] items-center justify-between px-[72px]">
        <span className="flex items-center gap-3">
          <Logo />
          <span className="font-pitch text-[22px] font-semibold tracking-[-0.02em]">{brand.name}</span>
        </span>
        <span aria-hidden className="flex items-center gap-9">
          {[78, 64, 70, 46].map((w, i) => (
            <span key={i} className="block h-3 rounded-full bg-zinc-200" style={{ width: w }} />
          ))}
        </span>
        <span aria-hidden className="pitch-button h-[50px] w-[150px]">
          <span className="block h-3 w-[78px] rounded-full bg-white/70" />
        </span>
      </div>

      <div className="absolute top-[150px] left-[72px] w-[600px]">
        <div className={cn("font-pitch max-w-[14ch] font-semibold tracking-[-0.045em] text-balance", titleSize(title), "leading-[0.98]")}>{title}</div>
        {summary ? <p className="mt-7 line-clamp-3 max-w-[30ch] text-[25px] leading-[1.45] text-zinc-600">{summary}</p> : null}
        <div aria-hidden className="mt-10 flex gap-4">
          <span className="pitch-button h-[66px] w-[200px]">
            <span className="block h-3.5 w-[100px] rounded-full bg-white/70" />
          </span>
          <span className="pitch-button-quiet h-[66px] w-[200px]">
            <span className="block h-3.5 w-[110px] rounded-full bg-zinc-300" />
          </span>
        </div>
      </div>

      <div
        aria-hidden
        className="absolute top-[124px] right-0 bottom-[56px] left-[720px] overflow-hidden rounded-l-[44px]"
        style={{
          background:
            "radial-gradient(90% 70% at 18% 8%, rgb(255 255 255 / 0.34), transparent 60%), radial-gradient(80% 60% at 90% 110%, color-mix(in oklab, var(--hero) 40%, transparent), transparent 70%), linear-gradient(165deg, var(--color-brand-400), var(--color-brand-500) 45%, var(--color-brand-600))",
        }}
      >
        <div className="absolute top-[66px] left-[48px] w-[262px] -rotate-[5deg]">
          <PitchPhone className="w-full" bar="color-mix(in oklab, var(--brand) 10%, white)">
            <Screen variant="rise" />
          </PitchPhone>
        </div>
        <div className="absolute top-[96px] left-[262px] w-[262px]">
          <PitchPhone className="w-full" bar="color-mix(in oklab, var(--brand) 10%, white)">
            <Screen variant="people" />
          </PitchPhone>
        </div>
      </div>
    </div>
  );
}
