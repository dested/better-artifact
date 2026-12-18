// What every format's `preview.tsx` exports: `Preview`, a still picture of the format's first screen
// for one page, shown in the format picker (`better-artifact pick`) beside the other formats.
//
// The contract:
// - Draw a fixed 1280×800 box (PREVIEW_W × PREVIEW_H). The picker scales it down to a card.
// - Static: it is rendered once with renderToStaticMarkup and never hydrated, so no effects, no state, no
//   event handlers, no window, no viewport units (vh, vw, svh), no position: fixed, no sticky.
// - Show the page's real title (and summary and date when given) in the format's own type, colour and
//   composition, with the brand's logo and name where the format puts them. Everything else is structure
//   that says what the format is: neutral bars, blocks, tiles, columns, never invented words or numbers.
// - Reuse the format's own components and classes where they render correctly as static markup.
import type { ReactNode } from "react";
import { useBrand } from "../brand-context";
import { Logo } from "../report";

export const PREVIEW_W = 1280;
export const PREVIEW_H = 800;

export type PreviewProps = {
  /** The page's title, the finding as a sentence. */
  title: string;
  /** One or two sentences, when the page has them. */
  summary?: string;
  /** As-of date, written out. */
  date?: string;
};

/** A neutral placeholder bar for text the preview doesn't show. `w` is a width in px. */
export function PreviewBar({ w, tone = "zinc", className }: { w: number; tone?: "zinc" | "brand" | "light"; className?: string }) {
  const bg = tone === "brand" ? "bg-brand-200" : tone === "light" ? "bg-white/30" : "bg-zinc-200";
  return <span aria-hidden className={`block h-3 rounded-full ${bg} ${className ?? ""}`} style={{ width: w }} />;
}

/** The stand-in a format shows until it has its own preview. */
export function PlaceholderPreview({ title, summary, label }: PreviewProps & { label: string }): ReactNode {
  const brand = useBrand();
  return (
    <div className="flex flex-col justify-between bg-zinc-50 p-16" style={{ width: PREVIEW_W, height: PREVIEW_H }}>
      <div className="flex items-center gap-3">
        <Logo />
        <span className="text-xl font-semibold text-zinc-800">{brand.name}</span>
      </div>
      <div>
        <div className="max-w-[22ch] text-[64px] leading-[1.05] font-semibold tracking-tight text-zinc-950">{title}</div>
        {summary ? <p className="mt-6 max-w-[60ch] text-2xl leading-snug text-zinc-500">{summary}</p> : null}
      </div>
      <div className="text-2xl font-semibold text-brand-700">{label}</div>
    </div>
  );
}
