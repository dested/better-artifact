// The figures: Sparkline, Meter, and the KPI, trend and bar tiles. Charts are inline SVG for the marks and
// HTML for every label, so text stays crisp at any width and readable without JS.
import { useId, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "../../lib";
import { Tile, type TileProps } from "./shell";
import { fmtNumber, niceMax, type TileTone } from "./parts";

// ── Sparkline ───────────────────────────────────────────────────────────────

/** A small trend line: the run in a quiet grey, the latest step and point in the brand colour. */
export function Sparkline({ values, label, className }: { values: number[]; label?: string; className?: string }) {
  const n = values.length;
  if (n < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const y = (v: number) => 8 + (1 - (v - min) / range) * 84;
  const x = (i: number) => (i / (n - 1)) * 100;
  const pts = values.map((v, i) => `${x(i).toFixed(2)},${y(v).toFixed(2)}`);
  const last = values[n - 1] ?? 0;
  const first = values[0] ?? 0;
  return (
    <div role="img" aria-label={label ?? `Trend from ${fmtNumber(first)} to ${fmtNumber(last)}`} className={cn("relative h-8 w-full pr-1", className)}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-y-0 left-0 h-full w-[calc(100%-4px)] overflow-visible" aria-hidden>
        <path d={`M0,100 L${pts.join(" L")} L100,100 Z`} className="fill-brand-500" fillOpacity={0.08} />
        <polyline points={pts.slice(0, -1).join(" ")} fill="none" className="stroke-zinc-400" strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        <polyline points={pts.slice(-2).join(" ")} fill="none" className="stroke-brand-600" strokeWidth={2} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <span
        aria-hidden
        data-dash-print-color
        className="absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-600 ring-2 ring-white"
        style={{ left: "calc(100% - 4px)", top: `${y(last)}%` }}
      />
    </div>
  );
}

// ── Meter ───────────────────────────────────────────────────────────────────

const METER: Record<TileTone, { track: string; fill: string }> = {
  brand: { track: "bg-brand-100", fill: "bg-brand-500" },
  good: { track: "bg-emerald-100", fill: "bg-[var(--dash-good)]" },
  warn: { track: "bg-amber-100", fill: "bg-[var(--dash-warn)]" },
  risk: { track: "bg-red-100", fill: "bg-[var(--dash-risk)]" },
  neutral: { track: "bg-zinc-100", fill: "bg-zinc-400" },
};

export type MeterProps = {
  label?: ReactNode;
  value: number;
  max?: number;
  /** What to print at the right: "12 of 13", "$3,140". Defaults to the percentage. */
  display?: string;
  tone?: TileTone;
  className?: string;
};

/** Progress against a whole. The track is a lighter step of the fill's own colour. */
export function Meter({ label, value, max = 100, display, tone = "brand", className }: MeterProps) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  const t = METER[tone];
  const shown = display ?? `${Math.round(pct)}%`;
  return (
    <div className={cn("w-full", className)}>
      {label ? (
        <div className="mb-1.5 flex items-baseline justify-between gap-3 text-[13px]">
          <span className="min-w-0 text-zinc-700">{label}</span>
          <span className="dash-num shrink-0 font-dash-mono text-[12px] font-medium text-zinc-900">{shown}</span>
        </div>
      ) : null}
      <div
        role="meter"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={shown}
        aria-label={typeof label === "string" ? label : undefined}
        data-dash-print-color
        className={cn("h-2 overflow-hidden rounded-full", t.track)}
      >
        <div className={cn("h-full rounded-full", t.fill)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

// ── Delta ───────────────────────────────────────────────────────────────────

export type TileDelta = {
  /** Signed, against a named period: "+12% vs Nov", "−$140 vs last week". */
  delta?: string;
  trend?: "up" | "down" | "flat";
  /** Whether this move is good. Defaults to up being good. */
  good?: boolean;
};

function Delta({ delta, trend = "flat", good }: TileDelta) {
  if (!delta) return null;
  const isGood = good ?? trend === "up";
  const Icon = trend === "up" ? ArrowUpRight : trend === "down" ? ArrowDownRight : ArrowRight;
  const tone = trend === "flat" ? "text-zinc-500" : isGood ? "text-emerald-700" : "text-red-700";
  return (
    <span className={cn("inline-flex items-center gap-0.5 text-[13px] font-medium whitespace-nowrap", tone)}>
      <Icon aria-hidden className="size-3.5" />
      {delta}
    </span>
  );
}

// ── KPI ─────────────────────────────────────────────────────────────────────

export type TileKpiProps = Omit<TileProps, "children" | "title"> &
  TileDelta & {
    /** The label, sentence case: "Installs", "Spend this month". */
    title: string;
    /** The number, formatted: "57,420", "$3.1K", "12". */
    value: string;
    /** After the number, smaller: "/ 13", "days", "%". */
    unit?: string;
    /** Twelve or so points for a sparkline; the last is the current period. */
    spark?: number[];
    /** Progress toward a whole, drawn as a meter under the number. */
    progress?: { value: number; max: number; label?: string; tone?: TileTone };
  };

/** One number with its label, and optionally a delta, a sparkline or a meter. */
export function TileKpi({ title, value, unit, delta, trend, good, spark, progress, span = 3, phone = 1, ...tile }: TileKpiProps) {
  return (
    <Tile title={title} span={span} phone={phone} {...tile}>
      <div className="flex items-baseline gap-1.5">
        <span className="text-[34px] leading-none font-semibold tracking-[-0.04em] text-zinc-950 @min-[15rem]:text-[44px] @min-[19rem]:text-[54px]">{value}</span>
        {unit ? <span className="text-[15px] font-medium text-zinc-400 @min-[15rem]:text-[17px]">{unit}</span> : null}
      </div>
      {delta || spark || progress ? (
        <div className="mt-auto flex flex-col gap-2.5 pt-3.5">
          {delta || spark ? (
            <div className="flex items-end justify-between gap-3">
              <Delta delta={delta} trend={trend} good={good} />
              {spark ? <Sparkline values={spark} className="max-w-28 flex-1" /> : null}
            </div>
          ) : null}
          {progress ? (
            <Meter
              value={progress.value}
              max={progress.max}
              tone={progress.tone}
              label={progress.label}
              display={`${fmtNumber(progress.value)} of ${fmtNumber(progress.max)}`}
            />
          ) : null}
        </div>
      ) : null}
    </Tile>
  );
}

// ── Trend ───────────────────────────────────────────────────────────────────

export type TileTrendSeries = { name: string; values: number[] };

export type TileTrendProps = Omit<TileProps, "children" | "title"> &
  TileDelta & {
    title: string;
    /** One label per point, in order: "Nov 1", "W48", "Mon". */
    labels: string[];
    /** One or two series. The first is the brand colour; a second reads as the comparison (last period, plan), dashed grey. */
    series: [TileTrendSeries] | [TileTrendSeries, TileTrendSeries];
    /** The headline figure beside the title, usually the latest value. */
    value?: string;
    /** "area" (default) or "line". */
    kind?: "area" | "line";
    /** A target or limit, drawn as a dashed reference line with its name. */
    target?: { value: number; label: string };
    format?: (n: number) => string;
  };

/** A change over time: an area or line chart with a crosshair and a readout of every series at the pointer. */
export function TileTrend({ title, labels, series, value, kind = "area", target, format = fmtNumber, delta, trend, good, span = 6, phone = 2, ...tile }: TileTrendProps) {
  const uid = useId();
  const [at, setAt] = useState<number | null>(null);
  const n = labels.length;
  const all = series.flatMap((s) => s.values);
  const top = niceMax(Math.max(target?.value ?? 0, ...all));
  const xPct = (i: number) => (n > 1 ? (i / (n - 1)) * 100 : 50);
  const yPct = (v: number) => 6 + (1 - v / top) * 94;
  const path = (vals: number[]) => vals.map((v, i) => `${i ? "L" : "M"}${(xPct(i) * 10).toFixed(1)},${yPct(v).toFixed(2)}`).join(" ");
  const [main, comp] = series;
  const lastMain = main.values[main.values.length - 1];
  const step = Math.max(1, Math.ceil((n - 1) / 5));
  const ticks = labels.map((l, i) => ({ l, i })).filter(({ i }) => i % step === 0 || i === n - 1).filter(({ i }, k, arr) => !(i !== n - 1 && arr[k + 1]?.i === n - 1 && n - 1 - i < step * 0.6));

  // A narrow tile keeps the first, middle and last ticks.
  const mid = ticks.reduce((b, t) => (Math.abs(t.i - (n - 1) / 2) < Math.abs(b - (n - 1) / 2) ? t.i : b), 0);

  const move = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const f = (e.clientX - r.left) / r.width;
    setAt(Math.min(n - 1, Math.max(0, Math.round(f * (n - 1)))));
  };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      setAt((p) => Math.min(n - 1, Math.max(0, (p ?? n - 1) + (e.key === "ArrowRight" ? 1 : -1))));
    } else if (e.key === "Escape") setAt(null);
  };

  return (
    <Tile title={title} span={span} phone={phone} {...tile}>
      {value || delta || comp ? (
        <div className="-mt-1 mb-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-1.5">
          <div className="flex items-baseline gap-2.5">
            {value ? <span className="text-[28px] leading-none font-semibold tracking-[-0.03em] text-zinc-950">{value}</span> : null}
            <Delta delta={delta} trend={trend} good={good} />
          </div>
          {comp ? (
            <ul className="flex gap-3.5 text-[12.5px] text-zinc-600">
              <li className="flex items-center gap-1.5">
                <span aria-hidden data-dash-print-color className="h-0.5 w-3.5 rounded-full bg-brand-600" />
                {main.name}
              </li>
              <li className="flex items-center gap-1.5">
                <span aria-hidden className="w-3.5 border-t-2 border-dashed border-zinc-400" />
                {comp.name}
              </li>
            </ul>
          ) : null}
        </div>
      ) : null}

      <div className="relative mt-auto h-[150px] @min-[30rem]:h-[180px]">
        {/* gridlines and their values */}
        {[0, 0.5, 1].map((f) => (
          <div key={f} aria-hidden className="pointer-events-none absolute inset-x-0 border-t border-zinc-100" style={{ top: `${yPct(top * f)}%` }}>
            <span className="dash-num absolute -top-[17px] left-0 font-dash-mono text-[10.5px] text-zinc-400">{format(top * f)}</span>
          </div>
        ))}
        {target ? (
          <div aria-hidden className="pointer-events-none absolute inset-x-0 border-t-[1.5px] border-dashed border-zinc-500" style={{ top: `${yPct(target.value)}%` }}>
            <span className="absolute left-14 -top-[19px] rounded bg-white/85 px-1 text-[11.5px] font-medium text-zinc-600">
              {target.label} <span className="dash-num font-dash-mono">{format(target.value)}</span>
            </span>
          </div>
        ) : null}

        <svg viewBox="0 0 1000 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden>
          {kind === "area" ? <path d={`${path(main.values)} L1000,100 L0,100 Z`} className="fill-brand-500" fillOpacity={0.1} /> : null}
          {comp ? <path d={path(comp.values)} fill="none" className="stroke-zinc-400" strokeWidth={1.75} strokeDasharray="5 4" vectorEffect="non-scaling-stroke" /> : null}
          <path d={path(main.values)} fill="none" className="stroke-brand-600" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>

        {lastMain !== undefined && at === null ? (
          <span
            aria-hidden
            data-dash-print-color
            className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-600 ring-2 ring-white"
            style={{ left: "100%", top: `${yPct(lastMain)}%` }}
          />
        ) : null}

        {at !== null ? (
          <>
            <span aria-hidden className="pointer-events-none absolute inset-y-0 w-px -translate-x-1/2 bg-zinc-300" style={{ left: `${xPct(at)}%` }} />
            {series.map((s, si) => {
              const v = s.values[at];
              return v === undefined ? null : (
                <span
                  key={s.name}
                  aria-hidden
                  className={cn("pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white", si === 0 ? "bg-brand-600" : "bg-zinc-400")}
                  style={{ left: `${xPct(at)}%`, top: `${yPct(v)}%` }}
                />
              );
            })}
            <div
              role="status"
              className={cn(
                "pointer-events-none absolute top-1 z-10 min-w-32 rounded-lg bg-white px-3 py-2 shadow-[0_6px_20px_-6px_rgba(16,18,24,0.25)] ring-1 ring-[var(--dash-line)]",
                xPct(at) > 55 ? "-translate-x-[calc(100%+10px)]" : "translate-x-[10px]",
              )}
              style={{ left: `${xPct(at)}%` }}
            >
              <div className="text-[11.5px] text-zinc-500">{labels[at]}</div>
              {series.map((s, si) => (
                <div key={s.name} className="mt-1 flex items-center gap-2 text-[12.5px]">
                  <span aria-hidden className={cn("w-3", si === 0 ? "h-0.5 rounded-full bg-brand-600" : "border-t-2 border-dashed border-zinc-400")} />
                  <span className="dash-num font-dash-mono font-semibold text-zinc-950">{format(s.values[at] ?? 0)}</span>
                  <span className="text-zinc-500">{s.name}</span>
                </div>
              ))}
            </div>
          </>
        ) : null}

        <div
          tabIndex={0}
          aria-label={`${title}: use the arrow keys to read each point`}
          aria-describedby={`${uid}-data`}
          className="absolute inset-0 cursor-crosshair rounded-md outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-4"
          onPointerMove={move}
          onPointerDown={move}
          onPointerLeave={() => setAt(null)}
          onFocus={() => setAt((p) => p ?? n - 1)}
          onBlur={() => setAt(null)}
          onKeyDown={key}
        />
      </div>

      <div aria-hidden className="relative mt-2 h-4">
        {ticks.map(({ l, i }) => (
          <span
            key={i}
            className={cn(
              "dash-num absolute font-dash-mono text-[10.5px] whitespace-nowrap text-zinc-400",
              i === 0 ? "" : i === n - 1 ? "-translate-x-full" : "-translate-x-1/2",
              i !== 0 && i !== n - 1 && i !== mid && "hidden @min-[30rem]:inline",
            )}
            style={{ left: `${xPct(i)}%` }}
          >
            {l}
          </span>
        ))}
      </div>

      <table id={`${uid}-data`} className="sr-only">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th scope="col">Point</th>
            {series.map((s) => (
              <th key={s.name} scope="col">{s.name}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {labels.map((l, i) => (
            <tr key={i}>
              <th scope="row">{l}</th>
              {series.map((s) => (
                <td key={s.name}>{format(s.values[i] ?? 0)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Tile>
  );
}

// ── Bars ────────────────────────────────────────────────────────────────────

export type TileBarItem = { label: string; value: number; display?: string };

export type TileBarsProps = Omit<TileProps, "children" | "title"> & {
  title: string;
  items: TileBarItem[];
  /** "rank" (default): horizontal bars, label, bar, value. "columns": vertical, for an order like days or months. */
  layout?: "rank" | "columns";
  /** One item's label to accent; the rest go grey. Without it every bar is the brand colour. */
  highlight?: string;
  format?: (n: number) => string;
};

/** A ranked list or a row of columns. Items keep the order given. */
export function TileBars({ title, items, layout = "rank", highlight, format = fmtNumber, span = 4, phone = 2, ...tile }: TileBarsProps) {
  const max = Math.max(1, ...items.map((i) => i.value));
  const fill = (label: string) => (highlight === undefined ? "bg-brand-500" : label === highlight ? "bg-brand-600" : "bg-zinc-300");
  const peak = items.reduce((b, it, i) => (it.value > (items[b]?.value ?? -Infinity) ? i : b), 0);

  if (layout === "columns") {
    const every = Math.max(1, Math.ceil(items.length / 8));
    return (
      <Tile title={title} span={span} phone={phone} {...tile}>
        <ul className="mt-auto flex h-[150px] items-end gap-[2px] border-b border-zinc-200 pt-6">
          {items.map((it, i) => {
            const shown = it.display ?? format(it.value);
            const labelled = it.label === highlight || i === peak || i === items.length - 1;
            return (
              <li key={it.label} tabIndex={0} aria-label={`${it.label}: ${shown}`} className="group relative flex h-full flex-1 flex-col items-center justify-end outline-none">
                <span
                  className={cn(
                    "dash-num mb-1 font-dash-mono text-[11px] font-medium whitespace-nowrap text-zinc-700",
                    labelled ? "" : "pointer-events-none absolute -translate-y-full opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
                  )}
                  style={labelled ? undefined : { bottom: `${(it.value / max) * 100}%` }}
                >
                  {shown}
                </span>
                <span
                  data-dash-print-color
                  className={cn("w-full max-w-6 rounded-t-[4px] transition-[filter] group-hover:brightness-110 group-focus-visible:ring-2 group-focus-visible:ring-brand-500", fill(it.label))}
                  style={{ height: `${(it.value / max) * 100}%` }}
                />
              </li>
            );
          })}
        </ul>
        <div aria-hidden className="mt-1.5 flex gap-[2px]">
          {items.map((it, i) => (
            <span key={it.label} className="flex-1 truncate text-center font-dash-mono text-[10.5px] text-zinc-400">
              {i % every === 0 || i === items.length - 1 ? it.label : ""}
            </span>
          ))}
        </div>
      </Tile>
    );
  }

  return (
    <Tile title={title} span={span} phone={phone} {...tile}>
      <ul className="space-y-2.5">
        {items.map((it) => (
          <li key={it.label} className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)_auto] items-center gap-3 text-[13.5px]">
            <span className={cn("truncate", it.label === highlight ? "font-semibold text-zinc-950" : "text-zinc-700")} title={it.label}>
              {it.label}
            </span>
            <span className="h-2.5">
              <span data-dash-print-color className={cn("block h-full rounded-r-[4px]", fill(it.label))} style={{ width: `${Math.max(1.5, (it.value / max) * 100)}%` }} />
            </span>
            <span className="dash-num min-w-10 text-right font-dash-mono text-[12.5px] font-medium text-zinc-900">{it.display ?? format(it.value)}</span>
          </li>
        ))}
      </ul>
    </Tile>
  );
}
