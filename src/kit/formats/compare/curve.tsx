// CompareCurve: how the options trade places as one quantity grows (price against volume, fee against charge).
// Inline SVG for the lines, HTML for every label so type stays crisp at any width. Pure functions of the props,
// so the server and the client draw the same markup.
import { cn } from "../../lib";
import { useCompare } from "./context";

export type CompareCurveSeries = {
  /** The legend label: "Ours, online". */
  label: string;
  /** The option this line belongs to; it takes that option's colour. */
  option: string;
  /** The value at x. */
  y: (x: number) => number;
  /** A second line for the same option. */
  dashed?: boolean;
};

export type CompareCurveProps = {
  /** The x range drawn. */
  from: number;
  to: number;
  series: CompareCurveSeries[];
  /** Which end wins: "low" (a cost, the default) or "high" (a score). */
  better?: "low" | "high";
  /** How x and y values are written: ticks, crossings. */
  x?: (n: number) => string;
  y?: (n: number) => string;
  /** Where to put x ticks. Default: five even steps. */
  xTicks?: number[];
  /** Top of the y axis. Default: a round number above the highest value. */
  yMax?: number;
  className?: string;
};

const W = 1000;
const STEPS = 200;
const plain = (n: number) => n.toLocaleString("en-US");
const fix = (n: number) => n.toFixed(2);

function niceStep(raw: number): number {
  const p = 10 ** Math.floor(Math.log10(raw));
  const m = raw / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
}

/** Neutral line colours for the options that aren't recommended, in option order. */
const OTHER = ["var(--color-zinc-500)", "var(--color-zinc-400)", "var(--color-zinc-300)"];

export function CompareCurve({ from, to, series, better = "low", x: fx = plain, y: fy = plain, xTicks, yMax, className }: CompareCurveProps) {
  const { options, recommend } = useCompare();
  const others = options.filter((o) => o.id !== recommend).map((o) => o.id);
  const colour = (opt: string) => (opt === recommend ? "var(--color-brand-600)" : (OTHER[Math.max(0, others.indexOf(opt)) % OTHER.length] ?? OTHER[0]));
  const nameOf = (opt: string) => options.find((o) => o.id === opt)?.name ?? opt;

  const xs = Array.from({ length: STEPS + 1 }, (_, i) => from + ((to - from) * i) / STEPS);
  const ys = series.map((s) => xs.map((v) => s.y(v)));
  const top = yMax ?? (() => {
    const hi = Math.max(0, ...ys.flat());
    const step = niceStep(hi / 4 || 1);
    return Math.ceil(hi / step) * step;
  })();
  const yStep = niceStep(top / 4);
  const yTicks: number[] = [];
  for (let v = 0; v <= top + yStep / 1000; v += yStep) yTicks.push(Number(v.toFixed(6)));
  const ticksX = xTicks ?? Array.from({ length: 5 }, (_, i) => from + ((to - from) * i) / 4);

  const px = (v: number) => ((v - from) / (to - from)) * W;
  const py = (v: number) => W - (Math.min(v, top) / top) * W;
  const pct = (v: number) => `${((v - from) / (to - from)) * 100}%`;
  const pctY = (v: number) => `${(1 - Math.min(v, top) / top) * 100}%`;

  // Where two options' lines cross, refined by bisection.
  const crossings: { at: number; value: number }[] = [];
  series.forEach((a, i) => {
    series.forEach((b, j) => {
      if (j <= i || a.option === b.option) return;
      for (let k = 0; k < STEPS; k++) {
        const x0 = xs[k] ?? from;
        const x1 = xs[k + 1] ?? to;
        const d0 = a.y(x0) - b.y(x0);
        const d1 = a.y(x1) - b.y(x1);
        if (d0 === 0 || Math.sign(d0) === Math.sign(d1)) continue;
        let lo = x0;
        let hi = x1;
        for (let n = 0; n < 40; n++) {
          const mid = (lo + hi) / 2;
          if (Math.sign(a.y(mid) - b.y(mid)) === Math.sign(d0)) lo = mid;
          else hi = mid;
        }
        const at = (lo + hi) / 2;
        crossings.push({ at, value: a.y(at) });
      }
    });
  });
  crossings.sort((p, q) => p.at - q.at);

  // Which option is best at each x, as runs: the recommended option's runs are tinted.
  const bestAt = (k: number): string => {
    let win = "";
    let val = better === "low" ? Infinity : -Infinity;
    series.forEach((s, i) => {
      const v = ys[i]?.[k] ?? 0;
      if (better === "low" ? v < val : v > val) {
        val = v;
        win = s.option;
      }
    });
    return win;
  };
  const runs: { option: string; a: number; b: number }[] = [];
  xs.forEach((v, k) => {
    const o = bestAt(k);
    const last = runs[runs.length - 1];
    if (last && last.option === o) last.b = v;
    else runs.push({ option: o, a: v, b: v });
  });

  return (
    <figure className={cn("cmp-curve rounded-2xl border border-zinc-200/80 bg-white p-5 sm:p-7", className)}>
      <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[13.5px] font-medium text-zinc-700">
        {series.map((s) => (
          <li key={s.label} className="flex items-center gap-2">
            <svg aria-hidden width="22" height="4" className="shrink-0 overflow-visible">
              <line x1="0" y1="2" x2="22" y2="2" stroke={colour(s.option)} strokeWidth="2.5" strokeLinecap="round" strokeDasharray={s.dashed ? "3 4" : undefined} />
            </svg>
            {s.label}
          </li>
        ))}
      </ul>

      <div className="relative mt-6 pb-8 pl-11 sm:pl-12">
        <div className="relative h-[240px] sm:h-[320px]">
          {runs.map((r) =>
            r.option === recommend ? (
              <div key={`t${r.a}`} aria-hidden className="absolute inset-y-0 bg-brand-50" style={{ left: pct(r.a), width: `calc(${pct(r.b)} - ${pct(r.a)})` }} />
            ) : null,
          )}
          {yTicks.map((t) => (
            <div key={t} className="absolute inset-x-0 border-t border-zinc-200/80" style={{ top: pctY(t) }}>
              <span className="absolute right-[calc(100%+10px)] -translate-y-1/2 text-[12px] whitespace-nowrap text-zinc-400 tabular-nums">{fy(t)}</span>
            </div>
          ))}

          <svg aria-hidden viewBox={`0 0 ${W} ${W}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
            {crossings.map((c) => (
              <line key={`c${c.at}`} x1={fix(px(c.at))} x2={fix(px(c.at))} y1="0" y2={W} stroke="var(--color-zinc-400)" strokeWidth="1" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
            ))}
            {series.map((s, i) => (
              <path
                key={s.label}
                d={(ys[i] ?? []).map((v, k) => `${k ? "L" : "M"}${fix(px(xs[k] ?? from))} ${fix(py(v))}`).join("")}
                fill="none"
                stroke={colour(s.option)}
                strokeWidth={s.option === recommend ? 3 : 2.25}
                strokeLinejoin="round"
                strokeLinecap="round"
                strokeDasharray={s.dashed ? "5 6" : undefined}
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>

          {runs.map((r, k) =>
            (r.b - r.a) / (to - from) > 0.14 ? (
              <span
                key={`l${r.a}`}
                className={cn(
                  "absolute top-3 ml-3 text-[13px] font-semibold whitespace-nowrap",
                  k % 2 === 1 && "max-sm:top-9",
                  r.option === recommend ? "text-brand-700" : "text-zinc-500",
                )}
                style={{ left: pct(r.a) }}
              >
                {nameOf(r.option)} {better === "low" ? "costs less" : "leads"}
              </span>
            ) : null,
          )}

          {crossings.map((c, i) => {
            const prev = crossings[i - 1];
            const close = prev !== undefined && (c.at - prev.at) / (to - from) < 0.12 && i % 2 === 1;
            return (
              <span key={`d${c.at}`}>
                <span aria-hidden className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white ring-2 ring-zinc-700" style={{ left: pct(c.at), top: pctY(c.value) }} />
                <span
                  className={cn("absolute -translate-x-1/2 rounded-md bg-zinc-900 px-1.5 py-0.5 text-[12px] font-semibold whitespace-nowrap text-white tabular-nums", close ? "bottom-9" : "bottom-2")}
                  style={{ left: pct(c.at) }}
                >
                  {fx(c.at)}
                </span>
              </span>
            );
          })}

          {ticksX.map((t, i) => (
            <span
              key={t}
              className={cn(
                "absolute top-[calc(100%+10px)] text-[12px] whitespace-nowrap text-zinc-400 tabular-nums",
                i === 0 ? "translate-x-0" : i === ticksX.length - 1 ? "-translate-x-full" : "-translate-x-1/2",
                ticksX.length > 4 && i % 2 === 1 && i < ticksX.length - 1 && "max-sm:hidden",
              )}
              style={{ left: pct(t) }}
            >
              {fx(t)}
            </span>
          ))}
        </div>
      </div>
    </figure>
  );
}
