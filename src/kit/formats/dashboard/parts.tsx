// Shared pieces of the dashboard format: spans, tones, the status dot and pill, dates written from ISO strings.
import type { ReactNode } from "react";
import { cn } from "../../lib";

/** How many of the 12 desktop columns a tile takes. */
export type TileSpan = 3 | 4 | 6 | 8 | 12;
/** A state's colour: good (green), warn (amber), risk (red), neutral (grey), brand (the project's colour). */
export type TileTone = "good" | "warn" | "risk" | "neutral" | "brand";

// Literal class strings so Tailwind sees them. Phone: 2 columns. Tablet: 6. Desktop: 12.
const SPAN: Record<TileSpan, string> = {
  3: "md:col-span-3 lg:col-span-3",
  4: "md:col-span-3 lg:col-span-4",
  6: "md:col-span-6 lg:col-span-6",
  8: "md:col-span-6 lg:col-span-8",
  12: "md:col-span-6 lg:col-span-12",
};

export function spanClass(span: TileSpan, phone: 1 | 2): string {
  return cn(phone === 1 ? "col-span-1" : "col-span-2", SPAN[span]);
}

export const DOT: Record<TileTone, string> = {
  good: "bg-[var(--dash-good)]",
  warn: "bg-[var(--dash-warn)]",
  risk: "bg-[var(--dash-risk)]",
  neutral: "bg-zinc-300",
  brand: "bg-brand-500",
};

/** A status dot. Always beside a word: colour never carries the state alone. */
export function DashboardDot({ tone, className }: { tone: TileTone; className?: string }) {
  return <span aria-hidden data-dash-print-color className={cn("inline-block size-2 shrink-0 rounded-full", DOT[tone], className)} />;
}

/** A state as a pill: dot and word. Use it in table cells and tile headers. */
export function DashboardStatus({ tone, children, className }: { tone: TileTone; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex h-6 items-center gap-1.5 rounded-full bg-white px-2.5 text-[12.5px] font-medium whitespace-nowrap text-zinc-800 ring-1 ring-[var(--dash-line)] ring-inset", className)}>
      <DashboardDot tone={tone} />
      {children}
    </span>
  );
}

// ── Dates, written from ISO strings without the clock or the time zone, so server and client agree ──

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

export type WallTime = { y: number; mo: number; d: number; h: number; mi: number; hasTime: boolean };

/** "2026-12-07" or "2026-12-07T09:00": the wall-clock parts, or null. */
export function parseWall(iso: string): WallTime | null {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/);
  if (!m) return null;
  return { y: Number(m[1]), mo: Number(m[2]), d: Number(m[3]), h: Number(m[4] ?? 0), mi: Number(m[5] ?? 0), hasTime: m[4] !== undefined };
}

/** Minutes since the epoch, treating the wall clock as UTC: only differences between two of these mean anything. */
export const wallMinutes = (w: WallTime): number => Date.UTC(w.y, w.mo - 1, w.d, w.h, w.mi) / 60000;
export const wallDays = (w: WallTime): number => Date.UTC(w.y, w.mo - 1, w.d) / 86400000;

export function clock(w: WallTime): string {
  const h12 = w.h % 12 === 0 ? 12 : w.h % 12;
  return `${h12}:${String(w.mi).padStart(2, "0")} ${w.h < 12 ? "AM" : "PM"}`;
}

/** "Mon, Dec 7, 9:00 AM" (the time only when the string has one). */
export function longDate(w: WallTime): string {
  const day = DAYS[new Date(Date.UTC(w.y, w.mo - 1, w.d)).getUTCDay()] ?? "";
  const date = `${day}, ${MONTHS[w.mo - 1] ?? ""} ${w.d}`;
  return w.hasTime ? `${date}, ${clock(w)}` : date;
}

/** A span of minutes, short: "2d 4h", "15h 20m", "42m". */
export function spanText(minutes: number): string {
  const m = Math.max(0, Math.round(minutes));
  const d = Math.floor(m / 1440);
  const h = Math.floor((m % 1440) / 60);
  const mi = m % 60;
  if (d >= 2) return h ? `${d}d ${h}h` : `${d}d`;
  if (d === 1 || h > 0) return `${d * 24 + h}h ${String(mi).padStart(2, "0")}m`;
  return `${mi}m`;
}

export const fmtNumber = (n: number): string => n.toLocaleString("en-US", { maximumFractionDigits: 1 });

/** A clean top for a value axis: 1, 2, 2.5 or 5 times a power of ten. */
export function niceMax(v: number): number {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  const n = v / p;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return step * p;
}
