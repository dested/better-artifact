// Product shots for a pitch: a phone and a browser window, each around a screenshot or a mock screen
// written in Tailwind. Both size to their container's width, so the same frame works in the hero, a step
// tile and the showcase row.
import type { ReactNode } from "react";
import { BatteryFull, Lock, Signal, Wifi } from "lucide-react";
import { cn } from "../../lib";

export type PitchPhoneProps = {
  /** A screenshot (a URL or data: URI), shown edge to edge under the status bar. */
  src?: string;
  /** What the screenshot shows, for screen readers. */
  alt?: string;
  /** The screen's name, set under the phone (in a PitchVisual row). */
  label?: string;
  /** The colour behind the status bar: match the top of the screen. */
  bar?: string;
  /** Status bar text: dark (default) on a light screen, light on a dark one. */
  barInk?: "dark" | "light";
  /** A mock screen in Tailwind, when there is no screenshot. */
  children?: ReactNode;
  className?: string;
};

function StatusBar({ bg, ink }: { bg: string; ink: "dark" | "light" }) {
  return (
    <div aria-hidden className={cn("relative flex h-[11cqw] shrink-0 items-center justify-between px-[10cqw] pt-[1cqw] text-[4.4cqw] font-semibold", ink === "light" ? "text-white" : "text-zinc-900")} style={{ background: bg }}>
      <span className="tabular-nums">9:41</span>
      <span className="absolute top-[2.6cqw] left-1/2 h-[7cqw] w-[30cqw] -translate-x-1/2 rounded-full bg-zinc-950" />
      <span className="flex items-center gap-[1cqw] [&_svg]:size-[4.4cqw]">
        <Signal />
        <Wifi />
        <BatteryFull className="size-[5.6cqw]!" />
      </span>
    </div>
  );
}

/** A phone around a screenshot (`src`) or a mock screen (children). Takes its container's width. */
export function PitchPhone({ src, alt, label, bar = "#ffffff", barInk = "dark", children, className }: PitchPhoneProps) {
  const phone = (
    <div data-pitch-phone className="rounded-[15cqw] bg-zinc-950 p-[3cqw] shadow-[0_40px_80px_-30px_rgba(20,10,30,0.55),0_0_0_1px_rgba(0,0,0,0.6),inset_0_0_0_1.5px_rgba(255,255,255,0.1)]">
      <div className="flex flex-col overflow-hidden rounded-[12.4cqw] bg-white">
        <StatusBar bg={bar} ink={barInk} />
        {src ? (
          <img src={src} alt={alt ?? label ?? ""} className="block w-full" />
        ) : (
          <div className="flex aspect-[9/18.4] flex-col text-zinc-950" style={{ background: bar }}>
            {children}
          </div>
        )}
      </div>
    </div>
  );
  if (!label) return <div className={cn("@container w-[280px] max-w-full", className)}>{phone}</div>;
  return (
    <figure className={cn("@container w-[280px] max-w-full", className)}>
      {phone}
      <figcaption className="font-pitch mt-5 text-center text-[15px] font-medium tracking-[-0.01em] text-zinc-700">{label}</figcaption>
    </figure>
  );
}

export type PitchBrowserProps = {
  /** The address shown in the bar, without https://. */
  url?: string;
  /** A screenshot, shown edge to edge. */
  src?: string;
  alt?: string;
  /** A mock page in Tailwind, when there is no screenshot. */
  children?: ReactNode;
  className?: string;
};

/** A browser window around a screenshot or a mock page. Takes its container's width. */
export function PitchBrowser({ url, src, alt, children, className }: PitchBrowserProps) {
  return (
    <div data-pitch-browser className={cn("w-full overflow-hidden rounded-[14px] bg-white shadow-[0_40px_80px_-30px_rgba(20,10,30,0.45),0_0_0_1px_rgba(0,0,0,0.08)]", className)}>
      <div aria-hidden className="flex h-10 items-center gap-3 border-b border-zinc-200/80 bg-zinc-100/90 px-4">
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-zinc-300" />
          <span className="size-2.5 rounded-full bg-zinc-300" />
          <span className="size-2.5 rounded-full bg-zinc-300" />
        </span>
        {url ? (
          <span className="mx-auto flex h-6 max-w-[60%] min-w-0 items-center gap-1.5 rounded-md bg-white px-3 text-[12px] text-zinc-500 ring-1 ring-zinc-200">
            <Lock className="size-3 shrink-0" />
            <span className="truncate">{url}</span>
          </span>
        ) : null}
        <span className="w-[42px]" />
      </div>
      {src ? <img src={src} alt={alt ?? url ?? ""} className="block w-full" /> : <div className="text-zinc-950">{children}</div>}
    </div>
  );
}
