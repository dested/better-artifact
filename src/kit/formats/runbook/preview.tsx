// The Runbook format's picker preview (contract: ../preview.tsx): the grey work surface with the logo, name and
// date, the real title and summary in DM Sans, the step track (a few ticked, the current one outlined), then the
// steps: two ticked lines, the current step raised as a white card with a command. Drawn about 1.3x live size so it
// reads on a small card. Static markup only.
import { Check } from "lucide-react";
import { useBrand } from "../../brand-context";
import { cn } from "../../lib";
import { Logo } from "../../report";
import { PREVIEW_H, PREVIEW_W, PreviewBar, type PreviewProps } from "../preview";

/** Steps per phase; the first three steps are ticked, the fourth is current. */
const PHASES = [4, 6, 2, 3];
const TICKED = 3;

function titleSize(title: string): string {
  if (title.length <= 36) return "text-[80px] leading-[1.0]";
  if (title.length <= 64) return "text-[68px] leading-[1.03]";
  return "text-[60px] leading-[1.05]";
}

function Box({ state }: { state: "done" | "now" | "todo" }) {
  return (
    <span
      className={cn(
        "grid size-[44px] shrink-0 place-items-center rounded-[12px] border-[3px]",
        state === "done" ? "border-brand-600 bg-brand-600 text-white" : state === "now" ? "border-brand-500 bg-white" : "border-zinc-300 bg-white",
      )}
    >
      {state === "done" ? <Check className="size-7" strokeWidth={3.25} /> : null}
    </span>
  );
}

export function Preview({ title, summary, date }: PreviewProps) {
  const brand = useBrand();
  let n = 0;
  return (
    <div data-art-format="runbook" className="relative overflow-hidden bg-[#f3f4f6] px-[72px] pt-[52px]" style={{ width: PREVIEW_W, height: PREVIEW_H }}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Logo />
          <span className="text-[21px] font-semibold tracking-[-0.01em] text-zinc-900">{brand.name}</span>
        </div>
        {date ? <span className="text-[19px] text-zinc-500">{date}</span> : null}
      </div>

      <div className={cn("mt-9 line-clamp-3 max-w-[23ch] font-[650] tracking-[-0.034em] text-balance text-zinc-950", titleSize(title))}>{title}</div>
      {summary ? <p className="mt-5 line-clamp-2 max-w-[60ch] text-[22px] leading-[1.45] text-pretty text-zinc-600">{summary}</p> : null}

      <div aria-hidden className="mt-9 flex gap-3.5">
        {PHASES.map((count, p) => (
          <div key={p} className="flex min-w-0 gap-[5px]" style={{ flex: `${count} 1 0%` }}>
            {Array.from({ length: count }, () => {
              const i = n++;
              return (
                <span
                  key={i}
                  className={cn(
                    "h-[24px] flex-1 rounded-[5px]",
                    i < TICKED ? "bg-brand-500" : i === TICKED ? "bg-white shadow-[inset_0_0_0_3px_var(--color-brand-500)]" : "bg-zinc-200",
                  )}
                />
              );
            })}
          </div>
        ))}
      </div>

      <div aria-hidden className="mt-8">
        {[300, 380].map((w, i) => (
          <div key={i} className="flex h-[62px] items-center gap-6 border-b border-zinc-200 pl-3">
            <Box state="done" />
            <PreviewBar w={w} className="h-4 bg-zinc-300" />
          </div>
        ))}
        <div className="relative mt-4 -mx-5 rounded-[24px] bg-white py-7 pr-9 pl-8 shadow-[0_0_0_1px_var(--color-zinc-200),0_24px_48px_-26px_rgba(16,16,20,0.35)]">
          <span className="absolute top-7 bottom-7 left-0 w-[6px] rounded-r bg-brand-500" />
          <div className="flex items-center gap-6">
            <Box state="now" />
            <PreviewBar w={520} className="h-6 rounded-md bg-zinc-900" />
          </div>
          <div className="mt-6 ml-[70px] space-y-4">
            <PreviewBar w={700} />
            <div className="flex items-center gap-4 rounded-xl bg-zinc-900 px-6 py-5">
              <span className="font-[family-name:JetBrains_Mono] text-[24px] leading-none text-brand-300">$</span>
              <PreviewBar w={420} className="h-3.5 bg-white/35" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
