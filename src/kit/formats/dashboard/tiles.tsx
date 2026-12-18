// The state tiles: a status list, a compact table, a countdown and a timeline.
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "../../lib";
import { Tile, type TileProps } from "./shell";
import { DashboardDot, longDate, parseWall, spanText, wallDays, wallMinutes, type TileTone } from "./parts";

// ── Status list ─────────────────────────────────────────────────────────────

export type TileStatusRow = {
  label: ReactNode;
  /** The state in a word or three: "On staging", "Blocked", "Done". */
  state: string;
  tone: TileTone;
  /** A date or owner, small, at the end of the row. */
  meta?: string;
};

const TALLY: TileTone[] = ["good", "warn", "risk", "brand", "neutral"];
const TONE_WORD: Record<TileTone, string> = { good: "good", warn: "needs attention", risk: "at risk", brand: "in progress", neutral: "not started" };

/** Rows with a coloured dot and a state. The header tallies the rows by tone unless `meta` is given. */
export function TileStatus({ title, rows, meta, span = 6, phone = 2, ...tile }: Omit<TileProps, "children" | "title"> & { title: string; rows: TileStatusRow[] }) {
  const counts = TALLY.map((t) => ({ t, n: rows.filter((r) => r.tone === t).length })).filter((c) => c.n > 0);
  const tally =
    counts.length > 1 ? (
      <span className="flex items-center gap-2.5" aria-label={counts.map((c) => `${c.n} ${TONE_WORD[c.t]}`).join(", ")}>
        {counts.map((c) => (
          <span key={c.t} className="flex items-center gap-1 text-zinc-500">
            <DashboardDot tone={c.t} className="size-1.5" />
            {c.n}
          </span>
        ))}
      </span>
    ) : (
      String(rows.length)
    );
  return (
    <Tile title={title} span={span} phone={phone} meta={meta ?? tally} {...tile}>
      <ul className="-my-1.5 divide-y divide-zinc-100">
        {rows.map((r, i) => (
          <li key={i} className="grid grid-cols-[8px_minmax(0,1fr)_auto] items-baseline gap-x-3 py-2 text-[13.5px] leading-snug">
            <DashboardDot tone={r.tone} className="relative -top-px" />
            <span className="text-zinc-800">{r.label}</span>
            <span className="flex items-baseline gap-2.5 text-right">
              <span className="text-[12.5px] font-medium whitespace-nowrap text-zinc-600">{r.state}</span>
              {r.meta ? <span className="dash-num hidden w-12 font-dash-mono text-[11.5px] whitespace-nowrap text-zinc-400 @min-[26rem]:inline">{r.meta}</span> : null}
            </span>
          </li>
        ))}
      </ul>
    </Tile>
  );
}

// ── Table ───────────────────────────────────────────────────────────────────

/** A compact table. The first column names the row; numbers align right. In a narrow tile each row stacks. */
export function TileTable({
  title,
  columns,
  rows,
  align,
  span = 6,
  phone = 2,
  ...tile
}: Omit<TileProps, "children" | "title"> & { title: string; columns: string[]; rows: ReactNode[][]; align?: ("left" | "right")[] }) {
  const right = (j: number) => align?.[j] === "right";
  return (
    <Tile title={title} span={span} phone={phone} {...tile}>
      <div className="-mx-1 overflow-x-auto">
        <table className="w-full border-collapse text-[13.5px] @max-md:block">
          <thead className="@max-md:hidden">
            <tr>
              {columns.map((c, j) => (
                <th key={c} scope="col" className={cn("px-1 pb-2 text-[12px] font-medium whitespace-nowrap text-zinc-400", right(j) ? "text-right" : "text-left")}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="@max-md:block">
            {rows.map((r, i) => (
              <tr key={i} className="border-t border-zinc-100 align-top @max-md:block @max-md:py-2">
                {r.map((cell, j) => (
                  <td
                    key={j}
                    className={cn(
                      "px-1 py-2 leading-snug @max-md:block @max-md:py-0.5",
                      j === 0 ? "font-medium text-zinc-950" : "text-zinc-700",
                      right(j) && "dash-num text-right font-dash-mono text-[12.5px] @max-md:text-left",
                    )}
                  >
                    {j > 0 ? <span className="mr-1.5 text-[12px] text-zinc-400 @md:hidden">{columns[j]}</span> : null}
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Tile>
  );
}

// ── Countdown ───────────────────────────────────────────────────────────────

export type TileCountdownProps = Omit<TileProps, "children" | "title"> & {
  /** The event: "Board call", "Launch". */
  title: string;
  /** When, as an ISO wall-clock string: "2026-12-07T09:00" or "2026-12-07". */
  at: string;
  /** As of when, the same way. A date alone counts in days ("Tomorrow"); a time counts in hours and minutes. */
  from?: string;
  /** Tick from the reader's clock once the page loads, instead of the as-of time. */
  live?: boolean;
};

function untilText(at: string, from: string | undefined): { big: string; past: boolean } | null {
  const a = parseWall(at);
  const f = from ? parseWall(from) : null;
  if (!a || !f) return null;
  if (!f.hasTime || !a.hasTime) {
    const days = wallDays(a) - wallDays(f);
    if (days < 0) return { big: days === -1 ? "Yesterday" : `${-days} days ago`, past: true };
    return { big: days === 0 ? "Today" : days === 1 ? "Tomorrow" : `${days} days`, past: false };
  }
  const mins = wallMinutes(a) - wallMinutes(f);
  return mins < 0 ? { big: `${spanText(-mins)} ago`, past: true } : { big: spanText(mins), past: false };
}

/** Time to one event, set large, with its date and time under it. */
export function TileCountdown({ title, at, from, live, span = 3, phone = 1, ...tile }: TileCountdownProps) {
  const wall = parseWall(at);
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    if (!live) return;
    const tick = () => {
      const d = new Date();
      const p = (n: number) => String(n).padStart(2, "0");
      setNow(`${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`);
    };
    tick();
    const t = setInterval(tick, 30000);
    return () => clearInterval(t);
  }, [live]);
  const until = untilText(at, now ?? from);
  return (
    <Tile title={title} span={span} phone={phone} {...tile}>
      <div className={cn("text-[30px] leading-none font-semibold tracking-[-0.04em] @min-[15rem]:text-[40px] @min-[19rem]:text-[48px]", until?.past ? "text-zinc-400" : "text-zinc-950")}>
        {until ? until.big : wall ? longDate(wall) : at}
      </div>
      {until && wall ? <div className="dash-num mt-auto pt-3 font-dash-mono text-[12px] text-zinc-500">{longDate(wall)}</div> : null}
    </Tile>
  );
}

// ── Timeline ────────────────────────────────────────────────────────────────

export type TileTimelineEvent = {
  /** Written short: "Dec 3", "Mon 9 AM". */
  when: string;
  label: ReactNode;
  /** done (past), now (the current one, accented), next (to come). */
  state?: "done" | "now" | "next";
};

/** Dated events along a rail: across in a wide tile, down in a narrow one. */
export function TileTimeline({ title, events, span = 8, phone = 2, ...tile }: Omit<TileProps, "children" | "title"> & { title: string; events: TileTimelineEvent[] }) {
  return (
    <Tile title={title} span={span} phone={phone} {...tile}>
      <ol className="grid gap-y-3.5 @min-[34rem]:mt-1 @min-[34rem]:auto-cols-fr @min-[34rem]:grid-flow-col">
        {events.map((ev, i) => {
          const state = ev.state ?? "next";
          const nextState = events[i + 1]?.state ?? "next";
          const last = i === events.length - 1;
          const railOn = state === "done" && nextState !== "next";
          return (
            <li key={i} className="relative grid grid-cols-[12px_4.75rem_minmax(0,1fr)] items-baseline gap-x-3 @min-[34rem]:flex @min-[34rem]:flex-col @min-[34rem]:gap-0 @min-[34rem]:pr-4">
              {/* the rail: down between rows when narrow */}
              {!last ? (
                <span aria-hidden className={cn("absolute top-[18px] -bottom-[14px] left-[5.5px] w-px @min-[34rem]:hidden", railOn ? "bg-brand-300" : "bg-zinc-200")} />
              ) : null}
              <span className={cn("dash-num font-dash-mono text-[11.5px] whitespace-nowrap", state === "now" ? "font-semibold text-brand-700" : "text-zinc-500")}>{ev.when}</span>
              <span aria-hidden className="relative -order-1 mt-[3px] flex h-3 items-center self-start @min-[34rem]:order-none @min-[34rem]:my-2.5 @min-[34rem]:self-stretch">
                {!last ? <span className={cn("absolute top-1/2 right-0 left-3 hidden h-px @min-[34rem]:block", railOn ? "bg-brand-300" : "bg-zinc-200")} /> : null}
                <span
                  data-dash-print-color
                  className={cn(
                    "relative size-3 shrink-0 rounded-full",
                    state === "done" && "bg-brand-600",
                    state === "now" && "bg-white ring-[3px] ring-brand-600 ring-inset",
                    state === "next" && "bg-white ring-[1.5px] ring-zinc-300 ring-inset",
                  )}
                />
              </span>
              <span className={cn("text-[13.5px] leading-snug", state === "now" ? "font-semibold text-zinc-950" : state === "done" ? "text-zinc-600" : "text-zinc-800")}>{ev.label}</span>
            </li>
          );
        })}
      </ol>
    </Tile>
  );
}
