// The Timeline root: a header with the next milestones, a chart of lanes on a time (or stage) axis with a
// today line, and a detail panel for the picked bar, milestone or event. On a phone the same items read as a
// vertical timeline. Without JS the bars are links and every item's detail reads in order under the chart.
import { useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";
import { AlertTriangle, Check, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useBrand } from "../../brand-context";
import { cn } from "../../lib";
import { Logo } from "../../report";
import { Avatar, Path } from "../../ui";
import {
  EVENT_ROW_H, PLOT_W, ROW_H, STATE_LABEL, centerY, collect, groupOf, layoutOf, shortDate, sideDate, whenText,
  type Entry, type Layout, type TimelineStage, type TimelineState,
} from "./model";

export type TimelineProps = {
  /** The finding, not the topic; the page's <h1>. */
  title: string;
  /** One or two sentences under the title. */
  summary?: ReactNode;
  /** As-of date, written out: "December 2, 2026". */
  date?: string;
  /** First day on the axis (ISO). Defaults to the earliest item, padded to the axis unit. */
  start?: string;
  /** Last day on the axis (ISO). Defaults to the latest item, padded. */
  end?: string;
  /** Where the today line goes: an ISO date, or a stage id when `stages` is set. Never the clock. */
  today?: string;
  /** An ordered axis for work that has an order but no dates. Items then name stage ids instead of dates. */
  stages?: TimelineStage[];
  /** The label of the strip that holds root-level TimelineEvents. */
  eventsLabel?: string;
  /** Footer: full Windows paths or URLs of the sources. */
  sources?: (string | ReactNode)[];
  /** TimelineLanes (and TimelineEvents) make the chart; anything else renders under it. */
  children: ReactNode;
};

const pct = (u: number, total: number) => `${(u / total) * 100}%`;
const plainClick = (e: ReactMouseEvent) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

function setHash(id: string | null) {
  try {
    history.replaceState(history.state, "", id ? `#${id}` : `${location.pathname}${location.search}`);
  } catch {
    /* sandboxed: the view still changes */
  }
}

// Literal class strings so Tailwind sees them.
const BAR: Record<TimelineState, string> = {
  done: "bg-zinc-100 text-zinc-500 ring-1 ring-inset ring-zinc-200 hover:bg-zinc-200/70",
  now: "bg-hero text-hero-ink shadow-[0_8px_18px_-10px_var(--hero)] hover:brightness-110",
  next: "bg-brand-50 text-brand-900 ring-1 ring-inset ring-brand-200 hover:bg-brand-100",
  risk: "tl-hatch bg-amber-50 text-amber-950 ring-1 ring-inset ring-amber-400 hover:bg-amber-100",
};
const DIAMOND: Record<TimelineState, string> = {
  done: "bg-white ring-[1.5px] ring-inset ring-zinc-400",
  now: "bg-hero",
  next: "bg-zinc-950",
  risk: "bg-amber-500",
};
const SWATCH: Record<TimelineState, string> = {
  done: "bg-zinc-200 ring-1 ring-inset ring-zinc-300",
  now: "bg-hero",
  next: "bg-brand-100 ring-1 ring-inset ring-brand-300",
  risk: "tl-hatch bg-amber-100 ring-1 ring-inset ring-amber-400",
};
const CHIP: Record<TimelineState, string> = {
  done: "bg-zinc-100 text-zinc-600",
  now: "bg-hero text-hero-ink",
  next: "bg-brand-50 text-brand-800 ring-1 ring-inset ring-brand-200",
  risk: "bg-amber-50 text-amber-900 ring-1 ring-inset ring-amber-300",
};

function StateChip({ state, className }: { state: TimelineState; className?: string }) {
  return (
    <span className={cn("inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-semibold whitespace-nowrap", CHIP[state], className)}>
      {state === "done" ? <Check className="size-3.5" /> : state === "risk" ? <AlertTriangle className="size-3.5" /> : <span className={cn("size-1.5 rounded-full", state === "now" ? "bg-hero-ink" : "bg-brand-500")} />}
      {STATE_LABEL[state]}
    </span>
  );
}

function Mark({ e, className }: { e: Entry; className?: string }) {
  if (e.kind === "milestone") return <span aria-hidden className={cn("block size-[11px] rotate-45 rounded-[2px]", DIAMOND[e.state], className)} />;
  if (e.kind === "event") return <span aria-hidden className={cn("block size-[9px] rounded-full bg-white ring-2 ring-inset ring-zinc-400", className)} />;
  return <span aria-hidden className={cn("block h-[9px] w-[15px] rounded-[3px]", SWATCH[e.state], className)} />;
}

export function Timeline({ title, summary, date, start, end, today, stages, eventsLabel = "Calendar", sources, children }: TimelineProps) {
  const brand = useBrand();
  const collected = useMemo(() => collect(children), [children]);
  const layout = useMemo(() => layoutOf({ collected, start, end, today, stages, eventsLabel }), [collected, start, end, today, stages, eventsLabel]);
  const { entries, byId } = layout;
  const idKey = entries.map((e) => e.id).join("|");

  const [selected, setSelected] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<string | null>(null);

  const select = (id: string | null, focus = true) => {
    if (id === null && selected) trigger.current = selected;
    setSelected(id);
    setHash(id);
    if (id && focus) {
      requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(`[data-tl-detail="${CSS.escape(id)}"] [data-tl-heading]`)?.focus({ preventScroll: true }));
    }
  };
  const step = (delta: 1 | -1) => {
    if (!selected) return;
    const i = entries.findIndex((e) => e.id === selected);
    const next = entries[i + delta];
    if (next) select(next.id);
  };

  // Mount: read the hash, then let the shell take over from "every detail in order".
  useEffect(() => {
    const known = new Set(idKey.split("|"));
    const read = () => {
      const h = decodeURIComponent(window.location.hash.slice(1));
      setSelected(known.has(h) ? h : null);
      return known.has(h);
    };
    const hit = read();
    setReady(true);
    // The browser jumped to the item's detail before JS ran; show the item in the chart instead.
    if (hit) {
      window.scrollTo(0, 0);
      const id = decodeURIComponent(window.location.hash.slice(1));
      // After the chart has made room for the panel.
      setTimeout(() => {
        const els = root.current?.querySelectorAll<HTMLElement>(`[data-tl-item="${CSS.escape(id)}"]`) ?? [];
        for (const el of els) {
          if (el.offsetParent === null || el.closest("header")) continue;
          const r = el.getBoundingClientRect();
          if (r.bottom > window.innerHeight - 40) window.scrollTo(0, Math.max(0, r.top + window.scrollY - window.innerHeight / 2));
          break;
        }
      }, 280);
    }
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [idKey]);

  // Closing hands focus back to the item that was open.
  useEffect(() => {
    if (selected !== null || !trigger.current) return;
    const id = trigger.current;
    trigger.current = null;
    const els = root.current?.querySelectorAll<HTMLElement>(`[data-tl-item="${CSS.escape(id)}"]`) ?? [];
    for (const el of els) if (el.offsetParent !== null) return el.focus({ preventScroll: true });
  }, [selected]);

  // Keys: Esc closes the panel, ← → (or k j) step through items in time order.
  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  keys.current = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
    const t = e.target;
    if (t instanceof HTMLElement && (t.isContentEditable || t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT")) return;
    if (!selected) return;
    if (e.key === "Escape") {
      e.preventDefault();
      select(null);
    } else if (e.key === "ArrowRight" || e.key === "j") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowLeft" || e.key === "k") {
      e.preventDefault();
      step(-1);
    }
  };
  useEffect(() => {
    const h = (e: KeyboardEvent) => keys.current(e);
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, []);

  const open = (id: string) => (e: ReactMouseEvent) => {
    if (!plainClick(e)) return;
    e.preventDefault();
    select(selected === id ? null : id);
  };

  // The next milestone or two: not done, on or after today.
  const upcoming = entries.filter((e) => e.kind === "milestone" && e.state !== "done" && (layout.today === undefined || e.u0 >= layout.today - 0.5)).slice(0, 2);
  const counts = (["done", "now", "next", "risk"] as const).map((s) => ({ s, n: entries.filter((e) => e.kind !== "event" && e.state === s).length })).filter((c) => c.n > 0);

  return (
    <div
      ref={root}
      data-art-format="timeline"
      data-ready={ready ? "" : undefined}
      data-open={ready && selected ? "" : undefined}
      className="flex min-h-dvh flex-col bg-white text-zinc-950"
    >
      <div className="flex flex-1 flex-col">
        <header className="gutter">
          <div className="tl-wrap @container">
            <div className="flex items-center justify-between gap-4 pt-6">
              <div className="flex items-center gap-3">
                <Logo />
                <span className="tl-display text-[15px] font-semibold tracking-tight">{brand.name}</span>
              </div>
              {date ? <span className="font-mono text-[12.5px] text-zinc-500">{date}</span> : null}
            </div>
            <div className={cn("grid gap-7 pt-8 pb-8 md:pt-10", upcoming.length ? "@min-[1060px]:grid-cols-[minmax(0,1fr)_minmax(0,380px)] @min-[1060px]:items-end @min-[1060px]:gap-14" : "")}>
              <div>
                <h1 className="tl-display max-w-[24ch] text-balance text-[clamp(30px,3.6cqi,48px)] leading-[1.04] font-bold tracking-[-0.033em]">{title}</h1>
                {summary ? <p className="mt-4 max-w-[66ch] text-pretty text-[16px] leading-relaxed text-zinc-600 md:text-[16.5px]">{summary}</p> : null}
              </div>
              {upcoming.length ? <NextUp layout={layout} items={upcoming} onOpen={open} selected={selected} /> : null}
            </div>
          </div>
        </header>

        <section aria-label="Timeline" className="tl-shift gutter">
          <div className="tl-wrap">
            <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-zinc-600">
              {counts.map(({ s, n }) => (
                <span key={s} className="inline-flex items-center gap-2">
                  <span aria-hidden className={cn("h-[10px] w-[18px] rounded-[3px]", SWATCH[s])} />
                  <span className="font-medium text-zinc-800">{STATE_LABEL[s]}</span>
                  <span className="font-mono text-[12px] text-zinc-500 tabular-nums">{n}</span>
                </span>
              ))}
              {entries.some((e) => e.kind === "milestone") ? (
                <span className="inline-flex items-center gap-2">
                  <span aria-hidden className="block size-[10px] rotate-45 rounded-[2px] bg-zinc-950" />
                  <span className="font-medium text-zinc-800">Milestone</span>
                </span>
              ) : null}
            </div>
            <Chart layout={layout} selected={selected} onOpen={open} />
            <PhoneList layout={layout} selected={selected} onOpen={open} date={date} />
          </div>
        </section>

        {collected.rest.length ? (
          <main className="tl-shift gutter">
            <div className="tl-wrap tl-rest py-12 md:py-16">{collected.rest}</div>
          </main>
        ) : (
          <div className="h-12" />
        )}

        <Sheet layout={layout} selected={selected} onSelect={select} onOpen={open} />

        <footer className="tl-shift gutter mt-auto border-t border-zinc-200 bg-zinc-50/70">
          <div className="tl-wrap flex flex-col gap-4 py-8 text-sm text-zinc-500 md:flex-row md:items-start md:justify-between">
            <div className="flex items-center gap-2.5">
              <Logo size="sm" />
              <span className="font-medium text-zinc-700">{brand.name}</span>
              {date ? <span>{date}</span> : null}
            </div>
            {sources?.length ? (
              <ul className="flex flex-col gap-1 md:items-end md:text-right">
                {sources.map((s, i) => (
                  <li key={i}>{typeof s === "string" && /^([A-Za-z]:\\|\/|https?:\/\/)/.test(s) ? <Path>{s}</Path> : s}</li>
                ))}
              </ul>
            ) : null}
          </div>
        </footer>
      </div>

    </div>
  );
}

// ── Header: the next milestones ──

function NextUp({ layout, items, onOpen, selected }: { layout: Layout; items: Entry[]; onOpen: (id: string) => (e: ReactMouseEvent) => void; selected: string | null }) {
  return (
    <div className="rounded-2xl bg-zinc-950 p-2 text-white shadow-[0_18px_40px_-24px_rgba(0,0,0,0.6)]">
      <div className="px-3 pt-2 pb-1.5 text-[12.5px] font-medium text-white/60">Next</div>
      <ul className="grid gap-1 @min-[620px]:grid-cols-2 @min-[1060px]:grid-cols-1">
        {items.map((e) => {
          const days = layout.mode === "date" && layout.today !== undefined ? Math.round(e.u0 - layout.today) : undefined;
          return (
            <li key={e.id}>
              <a
                href={`#${e.id}`}
                data-tl-item={e.id}
                onClick={onOpen(e.id)}
                aria-current={selected === e.id ? "true" : undefined}
                className="group flex items-center gap-3.5 rounded-xl px-3 py-2.5 text-white no-underline transition-colors hover:bg-white/8 hover:text-white aria-[current]:bg-white/10"
              >
                <span aria-hidden className={cn("size-[13px] shrink-0 rotate-45 rounded-[2px]", e.state === "risk" ? "bg-amber-400" : "bg-brand-400")} />
                <span className="min-w-0 flex-1">
                  <span className="tl-display block truncate text-[17px] leading-tight font-semibold tracking-[-0.01em]">{e.label}</span>
                  <span className="mt-1 block truncate font-mono text-[11.5px] text-white/55">
                    {whenText(layout, e, true)}
                  </span>
                </span>
                {days !== undefined ? (
                  <span className="shrink-0 text-right">
                    <span className="tl-display block text-[22px] leading-none font-bold tabular-nums">{days <= 0 ? "Today" : days}</span>
                    {days > 0 ? <span className="mt-1 block text-[11px] text-white/55">{days === 1 ? "day" : "days"}</span> : null}
                  </span>
                ) : e.state === "risk" ? (
                  <AlertTriangle className="size-4 shrink-0 text-amber-400" />
                ) : null}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// ── The chart (tablet and desktop) ──

const AXIS_H_DATE = 56;
const AXIS_H_STAGE = 70;

function Chart({ layout, selected, onOpen }: { layout: Layout; selected: string | null; onOpen: (id: string) => (e: ReactMouseEvent) => void }) {
  const { total, lanes, entries, height } = layout;
  const stage = layout.mode === "stage";
  const axisH = stage ? AXIS_H_STAGE : AXIS_H_DATE;
  const sel = selected ? layout.byId.get(selected) : undefined;
  const related = new Set<string>(sel ? [sel.id, ...sel.after, ...entries.filter((e) => e.after.includes(sel.id)).map((e) => e.id)] : []);

  return (
    <div data-tl-chart className="tl-chart no-scrollbar overflow-x-auto rounded-2xl bg-white ring-1 ring-zinc-200 max-md:hidden">
      <div className="grid min-w-[880px] grid-cols-[minmax(150px,13%)_minmax(0,1fr)]">
        {/* Axis */}
        <div className="sticky left-0 z-20 border-r border-b border-zinc-200 bg-white" style={{ height: axisH }} />
        <div className="relative border-b border-zinc-200" style={{ height: axisH }}>
          {stage
            ? layout.bands.map((b, i) => {
                const s = layout.stages[i];
                const isToday = layout.todayStage === i;
                return (
                  <div
                    key={i}
                    className={cn("absolute inset-y-0 flex flex-col justify-center gap-1 border-l border-zinc-200 px-3.5 first:border-l-0", isToday && "bg-brand-50/70")}
                    style={{ left: pct(b.u0, total), width: pct(b.u1 - b.u0, total) }}
                  >
                    <span className="flex min-w-0 items-baseline gap-2">
                      <span className="font-mono text-[11px] text-zinc-400 tabular-nums">{i + 1}</span>
                      <span className="tl-display line-clamp-2 text-[14px] leading-[1.15] font-semibold tracking-[-0.01em] text-zinc-900">{b.label}</span>
                    </span>
                    {s?.when ? <span className="truncate pl-[18px] font-mono text-[11px] text-zinc-500">{s.when}</span> : null}
                  </div>
                );
              })
            : (
              <>
                {layout.bands.map((b, i) => (
                  <div key={i} className="absolute top-0 flex h-7 items-end border-l border-zinc-200 px-2 pb-0.5 first:border-l-0" style={{ left: pct(b.u0, total), width: pct(b.u1 - b.u0, total) }}>
                    <span className="tl-display truncate text-[13px] font-semibold text-zinc-900">{b.label}</span>
                  </div>
                ))}
                {layout.ticks.map((t) =>
                  t.label ? (
                    <span
                      key={t.u}
                      className={cn("absolute bottom-2 font-mono text-[11px] tabular-nums", t.strong ? "text-zinc-700" : "text-zinc-400", layout.unit === "day" ? "-translate-x-1/2" : "pl-1.5")}
                      style={{ left: pct(layout.unit === "day" ? t.u + 0.5 : t.u, total) }}
                    >
                      {t.label}
                    </span>
                  ) : null,
                )}
              </>
            )}
          {layout.today !== undefined ? (
            <span
              className="absolute bottom-0 z-10 translate-y-1/2 rounded-full bg-zinc-950 px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-white shadow-sm"
              style={{ left: pct(layout.today, total), transform: stage ? "translate(6px, 50%)" : "translate(-50%, 50%)" }}
            >
              {stage ? "Today" : `Today · ${shortDate(layout.startDay + Math.floor(layout.today))}`}
            </span>
          ) : null}
        </div>

        {/* Lane labels */}
        <div className="sticky left-0 z-20 border-r border-zinc-200 bg-white">
          {lanes.map((l, i) => (
            <div
              key={i}
              className={cn("flex items-start border-b border-zinc-100 px-4 last:border-b-0", l.events ? "bg-zinc-50/80 pt-[11px]" : "pt-[18px]")}
              style={{ height: l.height }}
            >
              <span className={cn("tl-display leading-tight", l.events ? "text-[12.5px] font-medium text-zinc-500" : "text-[14.5px] font-semibold tracking-[-0.01em] text-zinc-900")}>{l.label}</span>
            </div>
          ))}
        </div>

        {/* Plot */}
        <div className="relative" style={{ height }}>
          {/* Lane stripes and grid */}
          {lanes.map((l, i) => (
            <div key={i} aria-hidden className={cn("absolute inset-x-0 border-b border-zinc-100 last:border-b-0", l.events && "bg-zinc-50/80")} style={{ top: l.top, height: l.height }} />
          ))}
          {stage
            ? layout.bands.map((b, i) => (
                <div
                  key={i}
                  aria-hidden
                  className={cn("absolute inset-y-0 border-l border-zinc-200/80 first:border-l-0", layout.todayStage === i ? "bg-brand-50/60" : i % 2 === 1 ? "bg-zinc-50/50" : "")}
                  style={{ left: pct(b.u0, total), width: pct(b.u1 - b.u0, total) }}
                />
              ))
            : (
              <>
                {layout.ticks.map((t) => (
                  <div key={t.u} aria-hidden className={cn("absolute inset-y-0 w-px", t.strong ? "bg-zinc-200" : "bg-zinc-100")} style={{ left: pct(t.u, total) }} />
                ))}
                {layout.bands.slice(1).map((b, i) => (
                  <div key={i} aria-hidden className="absolute inset-y-0 w-px bg-zinc-200" style={{ left: pct(b.u0, total) }} />
                ))}
              </>
            )}

          {/* Dated spans that cover every lane (a holiday week): a faint band behind everything */}
          {entries
            .filter((e) => e.kind === "event" && e.u1 > e.u0)
            .map((e) => (
              <div key={e.id} aria-hidden className="tl-hatch-soft absolute inset-y-0" style={{ left: pct(e.u0, total), width: pct(e.u1 - e.u0, total) }} />
            ))}

          <Connectors layout={layout} related={related} />

          {entries.map((e) => (
            <ChartItem key={e.id} layout={layout} e={e} selected={selected === e.id} dim={sel !== undefined && !related.has(e.id)} onOpen={onOpen} />
          ))}

          {layout.today !== undefined ? <div aria-hidden className="pointer-events-none absolute inset-y-0 z-[3] w-[2px] -translate-x-1/2 bg-zinc-950" style={{ left: pct(layout.today, total) }} /> : null}
        </div>
      </div>
    </div>
  );
}

function ChartItem({ layout, e, selected, dim, onOpen }: { layout: Layout; e: Entry; selected: boolean; dim: boolean; onOpen: (id: string) => (ev: ReactMouseEvent) => void }) {
  const { total } = layout;
  const lane = layout.lanes[e.lane];
  const y = centerY(layout, e);
  const label = `${e.label}, ${whenText(layout, e, true)}${e.kind === "event" ? "" : `, ${STATE_LABEL[e.state]}`}`;
  const common = {
    href: `#${e.id}`,
    "data-tl-item": e.id,
    "aria-label": label,
    "aria-current": selected ? ("true" as const) : undefined,
    onClick: onOpen(e.id),
  };
  const fade = dim ? "opacity-50" : "";

  if (e.kind === "bar") {
    const h = 30;
    const style: CSSProperties = { left: pct(e.u0, total), width: `calc(${pct(e.u1 - e.u0, total)} - 4px)`, top: y - h / 2, height: h, marginLeft: 2 };
    return (
      <a
        {...common}
        className={cn(
          "tl-bar group absolute z-[5] flex items-center gap-1.5 rounded-[9px] px-2.5 no-underline transition-[filter,background-color,opacity,box-shadow] @container",
          BAR[e.state],
          selected && "tl-selected",
          fade,
        )}
        style={style}
      >
        {e.state === "done" ? <Check aria-hidden className="size-3.5 shrink-0 @max-[60px]:hidden" /> : e.state === "risk" ? <AlertTriangle aria-hidden className="size-3.5 shrink-0 text-amber-600 @max-[60px]:hidden" /> : null}
        <span className="tl-display truncate text-[13px] leading-none font-semibold tracking-[-0.005em] @max-[56px]:absolute @max-[56px]:left-[calc(100%+8px)] @max-[56px]:overflow-visible @max-[56px]:text-zinc-800">
          {e.label}
        </span>
        {e.owners.length ? (
          <span aria-hidden className="ml-auto hidden shrink-0 -space-x-1 pl-1 @min-[230px]:flex">
            {e.owners.slice(0, 3).map((o) => (
              <Avatar key={o} name={o} size="sm" className={cn("size-5 text-[8.5px] ring-[1.5px]", e.state === "now" ? "ring-hero" : "ring-white")} />
            ))}
          </span>
        ) : null}
      </a>
    );
  }

  if (e.kind === "event") {
    const span = e.u1 > e.u0;
    if (span) {
      const h = 22;
      return (
        <a
          {...common}
          className={cn("absolute z-[5] flex items-center rounded-md bg-zinc-200/80 px-2 text-zinc-700 no-underline ring-1 ring-inset ring-zinc-300/70 @container hover:bg-zinc-200 hover:text-zinc-950", selected && "tl-selected", fade)}
          style={{ left: pct(e.u0, total), width: `calc(${pct(e.u1 - e.u0, total)} - 2px)`, marginLeft: 1, top: y - h / 2, height: h }}
        >
          <span className="truncate text-[12px] font-medium @max-[56px]:absolute @max-[56px]:left-[calc(100%+8px)] @max-[56px]:overflow-visible">{e.label}</span>
        </a>
      );
    }
    const h = 20;
    return (
      <a
        {...common}
        className={cn("absolute z-[5] flex items-center gap-2 rounded-md text-zinc-600 no-underline hover:text-zinc-950", selected && "tl-selected", fade)}
        style={{ left: pct(e.u0, total), top: y - h / 2, height: h, transform: "translateX(-4.5px)" }}
      >
        <Mark e={e} />
        <span className="text-[12.5px] font-medium whitespace-nowrap">{e.label}</span>
      </a>
    );
  }

  // Milestone: the diamond centred on its point, the label beside it.
  const left = e.labelSide === "left";
  return (
    <a
      {...common}
      className={cn("tl-ms group absolute z-[6] flex items-center gap-2 rounded-md text-zinc-900 no-underline hover:text-zinc-950", left && "flex-row-reverse", fade)}
      style={{ left: pct(e.u0, total), top: y - 11, height: 22, transform: left ? "translateX(calc(-100% + 8px))" : "translateX(-8px)" }}
    >
      <span className="grid size-4 shrink-0 place-items-center">
        <Mark e={e} className={cn("size-[13px] transition-transform group-hover:scale-110", selected && "outline-2 outline-offset-2 outline-zinc-950")} />
      </span>
      <span className={cn("tl-display tl-halo text-[13px] leading-none font-semibold whitespace-nowrap", e.state === "done" && "text-zinc-500", lane?.events && "font-medium")}>{e.label}</span>
      {layout.mode === "date" && !e.when ? <span className="font-mono text-[11px] leading-none text-zinc-500">{shortDate(layout.startDay + Math.floor(e.u0))}</span> : null}
    </a>
  );
}

/** Thin elbow connectors from each item to what waits on it. x is stretched to the plot; y is in px. */
function Connectors({ layout, related }: { layout: Layout; related: Set<string> }) {
  const sx = PLOT_W / layout.total;
  const paths: { key: string; d: string; hot: boolean; x2: number; y2: number }[] = [];
  for (const to of layout.entries) {
    for (const fromId of to.after) {
      const from = layout.byId.get(fromId);
      if (!from) continue;
      const fromPoint = from.u0 === from.u1;
      const toPoint = to.u0 === to.u1;
      const y1 = centerY(layout, from);
      const x2 = to.u0 * sx + (toPoint ? -9 : 2);
      const y2 = centerY(layout, to);
      const rowH = layout.lanes[to.lane]?.events ? EVENT_ROW_H : ROW_H;
      let d: string;
      if (fromPoint) {
        // Out of the diamond's bottom (or top), so the line never runs through its own label.
        const x1 = from.u0 * sx;
        const down = y2 >= y1;
        const yOut = y1 + (down ? 9 : -9);
        if (Math.abs(y1 - y2) < 1) d = `M${x1 + 9} ${y1}H${x2}`;
        else if (x2 - x1 >= -1) d = `M${x1} ${yOut}V${y2}H${x2}`;
        else {
          const ym = down ? y2 - rowH / 2 : y2 + rowH / 2;
          d = `M${x1} ${yOut}V${ym}H${x2 - 10}V${y2}H${x2}`;
        }
      } else {
        const x1 = from.u1 * sx - 2;
        if (Math.abs(y1 - y2) < 1) d = `M${x1} ${y1}H${x2}`;
        else if (x2 - x1 >= 14) {
          const mx = Math.max(x1 + 6, x2 - 10);
          d = `M${x1} ${y1}H${mx}V${y2}H${x2}`;
        } else {
          const ym = y2 > y1 ? y2 - rowH / 2 : y2 + rowH / 2;
          d = `M${x1} ${y1}H${x1 + 8}V${ym}H${x2 - 10}V${y2}H${x2}`;
        }
      }
      paths.push({ key: `${fromId}>${to.id}`, d, hot: related.has(fromId) && related.has(to.id) && related.size > 0, x2, y2 });
    }
  }
  if (!paths.length) return null;
  return (
    <>
      <svg aria-hidden className="pointer-events-none absolute inset-0 z-[4] h-full w-full overflow-visible" viewBox={`0 0 ${PLOT_W} ${layout.height}`} preserveAspectRatio="none">
        {paths.map((p) => (
          <path key={p.key} d={p.d} fill="none" vectorEffect="non-scaling-stroke" className={p.hot ? "stroke-zinc-700" : "stroke-zinc-300"} strokeWidth={p.hot ? 1.5 : 1.25} strokeLinejoin="round" />
        ))}
      </svg>
      {paths.map((p) => (
        <span
          key={p.key}
          aria-hidden
          className={cn("pointer-events-none absolute z-[4] size-[6px] -translate-x-1/2 -translate-y-1/2 rounded-full", p.hot ? "bg-zinc-700" : "bg-zinc-300")}
          style={{ left: `${(p.x2 / PLOT_W) * 100}%`, top: p.y2 }}
        />
      ))}
    </>
  );
}

// ── The phone: the same items as a vertical timeline ──

function PhoneList({ layout, selected, onOpen, date }: { layout: Layout; selected: string | null; onOpen: (id: string) => (e: ReactMouseEvent) => void; date?: string }) {
  const stage = layout.mode === "stage";
  const groups: { key: string; label: string; when?: string; index: number; items: Entry[] }[] = [];
  // Stage mode groups by stage (a gate at a stage's end belongs to that stage); date mode by month.
  const ordered = [...layout.entries].sort((a, b) => groupOf(layout, a).index - groupOf(layout, b).index);
  for (const e of ordered) {
    const g = groupOf(layout, e);
    const last = groups[groups.length - 1];
    if (last && last.key === g.key) last.items.push(e);
    else groups.push({ ...g, items: [e] });
  }
  // Date mode: today sits after the last item that starts before it (or before the first one).
  const before = !stage && layout.today !== undefined ? ordered.filter((e) => e.u0 < (layout.today ?? 0) - 0.5) : [];
  const todayAfter = before[before.length - 1]?.id;
  const todayFirst = !stage && layout.today !== undefined && before.length === 0 ? ordered[0]?.id : undefined;
  const todayText = layout.today !== undefined && !stage ? `Today · ${shortDate(layout.startDay + Math.floor(layout.today))}` : (date ?? "Today");

  return (
    <div data-tl-phone className="md:hidden">
      {groups.map((g) => {
        const isToday = stage && layout.todayStage === g.index;
        return (
          <div key={g.key} className="mt-6 first:mt-2">
            <div className={cn("flex items-baseline gap-2.5 border-b pb-2", isToday ? "border-zinc-950" : "border-zinc-200")}>
              {stage ? <span className="font-mono text-[12px] text-zinc-400 tabular-nums">{g.index + 1}</span> : null}
              <h2 className="tl-display text-[17px] font-semibold tracking-[-0.015em] text-zinc-950">{g.label}</h2>
              {g.when ? <span className="font-mono text-[11.5px] text-zinc-500">{g.when}</span> : null}
              {isToday ? <span className="ml-auto rounded-full bg-zinc-950 px-2 py-0.5 text-[11px] font-semibold text-white">Today</span> : null}
            </div>
            <ol className="relative mt-1">
              <span aria-hidden className={cn("absolute top-2 bottom-2 w-px bg-zinc-200", stage ? "left-[9px]" : "left-[67px]")} />
              {g.items.map((e) => {
                const side = sideDate(layout, e);
                const lane = layout.lanes[e.lane];
                return (
                  <li key={e.id}>
                    {todayFirst === e.id ? (
                      <div className="relative my-1 flex items-center gap-2 pl-[58px]">
                        <span aria-hidden className="h-[2px] flex-1 bg-zinc-950" />
                        <span className="rounded-full bg-zinc-950 px-2 py-0.5 text-[11px] font-semibold text-white">{todayText}</span>
                      </div>
                    ) : null}
                    <a
                      href={`#${e.id}`}
                      data-tl-item={e.id}
                      onClick={onOpen(e.id)}
                      aria-current={selected === e.id ? "true" : undefined}
                      className={cn(
                        "relative grid items-start gap-x-3 rounded-xl py-3 pr-2 text-zinc-950 no-underline active:bg-zinc-50 aria-[current]:bg-brand-50/70",
                        stage ? "grid-cols-[20px_minmax(0,1fr)]" : "grid-cols-[50px_20px_minmax(0,1fr)]",
                      )}
                    >
                      {!stage ? (
                        <span className="pt-[3px] text-right font-mono text-[11.5px] leading-tight text-zinc-500 tabular-nums">
                          {side.top}
                          {side.bottom ? <span className="block text-zinc-400">{side.bottom}</span> : null}
                        </span>
                      ) : null}
                      <span className="relative z-[1] grid h-5 place-items-center bg-white">
                        <Mark e={e} className={e.kind === "bar" ? "h-[12px] w-[12px] rounded-[3px]" : undefined} />
                      </span>
                      <span className="min-w-0">
                        <span className={cn("tl-display block text-[15.5px] leading-snug font-semibold tracking-[-0.01em]", e.state === "done" && e.kind !== "event" && "text-zinc-500")}>{e.label}</span>
                        <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          {e.kind !== "event" && e.state !== "next" ? <StateChip state={e.state} className="h-[22px] px-2 text-[11.5px]" /> : null}
                          {lane ? <span className="inline-flex h-[22px] items-center rounded-full bg-zinc-100 px-2 text-[11.5px] font-medium text-zinc-600">{lane.label}</span> : null}
                          {stage && (e.when || e.sb > e.sa) ? <span className="font-mono text-[11px] text-zinc-500">{whenText(layout, e)}</span> : null}
                          {!stage && e.when ? <span className="font-mono text-[11px] text-zinc-500">{e.when}</span> : null}
                        </span>
                      </span>
                    </a>
                    {todayAfter === e.id ? (
                      <div className="relative my-1 flex items-center gap-2 pl-[58px]">
                        <span aria-hidden className="h-[2px] flex-1 bg-zinc-950" />
                        <span className="rounded-full bg-zinc-950 px-2 py-0.5 text-[11px] font-semibold text-white">{todayText}</span>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          </div>
        );
      })}
    </div>
  );
}

// ── The detail panel (every item's detail is in the HTML; JS turns the list into a panel) ──

function Sheet({ layout, selected, onSelect, onOpen }: { layout: Layout; selected: string | null; onSelect: (id: string | null, focus?: boolean) => void; onOpen: (id: string) => (e: ReactMouseEvent) => void }) {
  const { entries } = layout;
  return (
    <aside data-tl-sheet data-open={selected ? "" : undefined} aria-label="Details" className="gutter tl-sheet border-t border-zinc-200 bg-zinc-50/60">
      <div className="tl-wrap tl-sheet-inner">
        <h2 data-tl-sheet-heading className="tl-display pt-12 pb-2 text-[22px] font-semibold tracking-[-0.02em]">In order</h2>
        {entries.map((e, i) => {
          const prev = entries[i - 1];
          const next = entries[i + 1];
          const lane = layout.lanes[e.lane];
          const waits = e.after.map((id) => layout.byId.get(id)).filter((x): x is Entry => x !== undefined);
          const then = entries.filter((x) => x.after.includes(e.id));
          const meta: { k: string; v: ReactNode }[] = [
            { k: "When", v: <span className={layout.mode === "date" ? "font-mono text-[13px]" : ""}>{whenText(layout, e, true)}</span> },
            ...(lane && !lane.events ? [{ k: "Lane", v: lane.label }] : []),
            ...(e.owners.length ? [{ k: e.owners.length > 1 ? "Owners" : "Owner", v: e.owners.join(", ") }] : []),
            ...(e.kind !== "event" ? [{ k: "State", v: <StateChip state={e.state} /> }] : []),
            ...(waits.length ? [{ k: "Waits on", v: <Links items={waits} onOpen={onOpen} /> }] : []),
            ...(then.length ? [{ k: "Then", v: <Links items={then} onOpen={onOpen} /> }] : []),
          ];
          return (
            <article key={e.id} id={e.id} data-tl-detail={e.id} data-active={selected === e.id ? "" : undefined} className="tl-detail border-b border-zinc-200 py-8 last:border-b-0">
              <div data-tl-js className="tl-sheet-bar flex items-center gap-1">
                <span className={cn("mr-auto h-[5px] w-10 rounded-full", e.kind === "event" ? "bg-zinc-300" : SWATCH[e.state])} aria-hidden />
                <span className="mr-2 font-mono text-[11.5px] text-zinc-500 tabular-nums">
                  {i + 1} of {entries.length}
                </span>
                <button type="button" aria-label={prev ? `Earlier: ${prev.label}` : "Earlier"} disabled={!prev} onClick={() => prev && onSelect(prev.id)} className="tl-icon-btn">
                  <ChevronLeft className="size-4" />
                </button>
                <button type="button" aria-label={next ? `Later: ${next.label}` : "Later"} disabled={!next} onClick={() => next && onSelect(next.id)} className="tl-icon-btn">
                  <ChevronRight className="size-4" />
                </button>
                <button type="button" aria-label="Close" onClick={() => onSelect(null)} className="tl-icon-btn ml-1">
                  <X className="size-4" />
                </button>
              </div>
              <div className="flex items-start gap-3">
                <span className="mt-[11px] grid size-4 shrink-0 place-items-center">
                  <Mark e={e} className={e.kind === "milestone" ? "size-[13px]" : e.kind === "bar" ? "h-[12px] w-[12px] rounded-[3px]" : undefined} />
                </span>
                <h3 data-tl-heading tabIndex={-1} className="tl-display text-[clamp(22px,2.4vw,27px)] leading-[1.15] font-bold tracking-[-0.025em] text-zinc-950 outline-none">
                  {e.label}
                </h3>
              </div>
              <dl className="mt-5 grid grid-cols-[88px_minmax(0,1fr)] gap-x-4 border-t border-zinc-200 text-[14px]">
                {meta.map((m) => (
                  <div key={m.k} className="col-span-2 grid grid-cols-subgrid items-center border-b border-zinc-100 py-2.5">
                    <dt className="text-zinc-500">{m.k}</dt>
                    <dd className="text-zinc-900">{m.v}</dd>
                  </div>
                ))}
              </dl>
              {e.body ? <div className="tl-body mt-6">{e.body}</div> : null}
            </article>
          );
        })}
      </div>
    </aside>
  );
}

function Links({ items, onOpen }: { items: Entry[]; onOpen: (id: string) => (e: ReactMouseEvent) => void }) {
  return (
    <span className="flex flex-wrap gap-1.5">
      {items.map((x) => (
        <a
          key={x.id}
          href={`#${x.id}`}
          onClick={onOpen(x.id)}
          className="inline-flex h-6 items-center gap-1.5 rounded-md bg-white px-2 text-[12.5px] font-medium text-zinc-800 no-underline ring-1 ring-zinc-200 hover:text-zinc-950 hover:ring-zinc-300"
        >
          <Mark e={x} className={x.kind === "milestone" ? "size-[8px]" : x.kind === "bar" ? "h-[7px] w-[11px]" : "size-[7px]"} />
          {x.label}
        </a>
      ))}
    </span>
  );
}
