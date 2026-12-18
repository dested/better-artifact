// The Deck format's picker preview (contract: ../preview.tsx): the cover slide on its letterboxed stage, in the
// hero colour, with the presenter's bar under it. Static markup only; the stage CSS from format.css does the
// canvas geometry, with --deck-scale fixed for the 1280×800 box.
import type { CSSProperties } from "react";
import { ChevronLeft, ChevronRight, LayoutGrid } from "lucide-react";
import { useBrand } from "../../brand-context";
import { cn } from "../../lib";
import { Logo } from "../../report";
import { PREVIEW_H, PREVIEW_W, type PreviewProps } from "../preview";

const CANVAS_W = 1280;
const SIDE = 76;
const BAR_H = 112;
const SCALE = (PREVIEW_W - SIDE * 2) / CANVAS_W;

/** Slides in the progress bar, and where a section starts (a gap before it). */
const SEGMENTS = 11;
const SECTION_STARTS = new Set([2, 5, 8]);
/** Width of each agenda row's bar, in canvas px. */
const AGENDA = [190, 236, 168, 212];

type Vars = CSSProperties & Record<`--${string}`, string | number>;

function titleSize(title: string): string {
  if (title.length <= 28) return "text-[108px]";
  if (title.length <= 52) return "text-[92px]";
  return "max-w-[18ch] text-[76px]";
}

export function Preview({ title, date }: PreviewProps) {
  const brand = useBrand();
  const stage: Vars = {
    width: PREVIEW_W,
    height: PREVIEW_H,
    position: "relative",
    inset: "auto",
    display: "block",
    overflow: "hidden",
    "--deck-scale": SCALE,
  };
  return (
    <div data-deck-mode="stage" style={stage} className="bg-[color-mix(in_oklab,var(--hero)_6%,#e9e9ec)] text-zinc-950">
      <div className="absolute inset-x-0 top-0" style={{ height: PREVIEW_H - BAR_H + 16 }}>
        <div data-deck-canvas className="bg-hero text-hero-ink">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ background: "linear-gradient(155deg, rgb(255 255 255 / 0.09), transparent 42%), linear-gradient(200deg, transparent 50%, var(--color-hero-deep))" }}
          />
          <div className="relative flex h-full flex-col px-[72px] pt-[52px] pb-[60px]">
            <div className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-3">
                <Logo />
                <span className="text-[19px] font-semibold tracking-tight">{brand.name}</span>
              </span>
              {date ? <span className="text-[18px] text-hero-ink-muted tabular-nums">{date}</span> : null}
            </div>
            <div className="grid flex-1 grid-cols-[minmax(0,1fr)_300px] items-end gap-20">
              <div className={cn("font-deck max-w-[16ch] font-semibold tracking-[-0.038em] text-balance", titleSize(title), "leading-[0.95]")}>{title}</div>
              <ol aria-hidden className="grid">
                {AGENDA.map((w, i) => (
                  <li key={i} className="flex items-center gap-4 border-t border-hero-line py-[22px]">
                    <span className="size-2 rounded-full bg-hero-ink opacity-50" />
                    <span className="block h-3.5 rounded-full bg-hero-ink opacity-30" style={{ width: w }} />
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>

      <div aria-hidden className="absolute inset-x-0 bottom-0 flex items-center gap-8 px-[76px] pb-3" style={{ height: BAR_H }}>
        <span className="flex w-[25%] min-w-0 items-center gap-3">
          <Logo size="sm" />
          <span className="truncate text-[17px] font-medium text-zinc-600">{title}</span>
        </span>
        <span className="flex flex-1 items-center gap-[7px]">
          {Array.from({ length: SEGMENTS }, (_, i) => (
            <span key={i} className={cn("h-[9px] flex-1 rounded-full", i === 0 ? "bg-brand-500" : "bg-zinc-400/45", SECTION_STARTS.has(i) && "ml-4")} />
          ))}
        </span>
        <span className="flex items-center gap-2 text-zinc-500">
          <ChevronLeft className="size-6 opacity-40" />
          <ChevronRight className="size-6" />
          <span className="ml-1 grid size-10 place-items-center rounded-xl">
            <LayoutGrid className="size-[22px]" />
          </span>
        </span>
      </div>
    </div>
  );
}
