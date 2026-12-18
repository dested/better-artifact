// The compare format: the verdict as the title, a verdict card saying why, then the options side by side as
// columns with the recommended one set apart as a coloured spine, criteria as grouped rows, the best value in
// each row marked, and a "differences only" switch. On a phone, two options side by side, the pick first.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Link2, Scale, Sparkles } from "lucide-react";
import { useBrand } from "../../brand-context";
import { cn } from "../../lib";
import { Logo } from "../../report";
import { Path } from "../../ui";
import { Cell } from "./cells";
import { CompareContext } from "./context";
import { isSame, parse, winners, type CompareOptionProps } from "./model";

export type CompareProps = {
  /** The verdict as a sentence: "Tracewell covers every app for less than Beacon". */
  title: string;
  /** One or two sentences: the trade-off in plain words. */
  summary?: ReactNode;
  /** As-of date, written out: "December 16, 2026". */
  date?: string;
  /** The id of the option the page recommends. */
  recommend: string;
  /** Two to four reasons for the pick, each one line. Shown in the verdict card. */
  why?: ReactNode[];
  /** Where the pick loses, said plainly. Shown at the foot of the verdict card. */
  but?: ReactNode;
  /** Footer: full Windows paths or URLs of the sources, or plain lines. */
  sources?: (string | ReactNode)[];
  /** CompareOption elements, then CompareGroup elements; anything else is shown after the table. */
  children: ReactNode;
};

function OptionHead({ o, rec, compact }: { o: CompareOptionProps; rec: boolean; compact?: boolean }) {
  return (
    <div className={cn("flex flex-col items-center text-center", compact ? "px-2 pt-3 pb-2.5" : "px-3 pt-4 pb-4")}>
      <div className="flex max-w-full items-center justify-center gap-2">
        {o.us && !compact ? <Logo size="sm" /> : null}
        <span className={cn("cmp-display truncate font-bold tracking-[-0.015em]", compact ? "text-[14.5px]" : "text-[16.5px]", rec ? "text-hero-ink" : "text-zinc-950")}>{o.name}</span>
        {rec ? <span className="sr-only">(recommended)</span> : null}
      </div>
      {o.figure ? (
        <div className={cn("cmp-display mt-1 leading-tight font-extrabold tracking-[-0.025em] tabular-nums", compact ? "text-[16px]" : "text-[23px]", rec ? "text-hero-ink" : "text-zinc-950")}>
          {o.figure}
        </div>
      ) : null}
      {o.per ? <div className={cn("mt-0.5 leading-snug", compact ? "text-[11.5px]" : "text-[12.5px]", rec ? "text-hero-ink-muted" : "text-zinc-500")}>{o.per}</div> : null}
    </div>
  );
}

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className="group/sw inline-flex cursor-pointer items-center gap-2.5 rounded-full py-1 pr-1 text-[13.5px] font-semibold text-zinc-700 hover:text-zinc-950"
    >
      <span className={cn("relative h-[22px] w-[38px] shrink-0 rounded-full transition-colors", on ? "bg-hero" : "bg-zinc-200 group-hover/sw:bg-zinc-300")}>
        <span className={cn("absolute top-[3px] left-[3px] size-4 rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.25)] transition-transform", on && "translate-x-4")} />
      </span>
      {label}
    </button>
  );
}

export function Compare({ title, summary, date, recommend, why, but, sources, children }: CompareProps) {
  const brand = useBrand();
  const { options, groups, rest } = parse(children);
  const ids = options.map((o) => o.id);
  const rec = options.find((o) => o.id === recommend);
  const others = options.filter((o) => o.id !== recommend);
  const [diff, setDiff] = useState(false);
  const [withId, setWithId] = useState(others[0]?.id ?? "");
  const root = useRef<HTMLDivElement>(null);
  const table = useRef<HTMLTableElement>(null);

  const rows = groups.flatMap((g) => g.rows);
  const sameCount = rows.filter((r) => isSame(r, ids)).length;
  const chooser = others.length > 1;
  // The two options a phone shows side by side; "differences only" there hides rows where those two match.
  const pair = chooser ? [recommend, withId] : ids;
  const off = (id: string) => chooser && id !== recommend && id !== withId;
  const colClass = (id: string) => cn(id === recommend && "cmp-rec", off(id) && "cmp-off");
  const bestFor = options.some((o) => o.bestFor);

  // Mark the page hydrated (JS-only controls show), and the header row stuck (it gains a shadow).
  useEffect(() => {
    const el = root.current;
    el?.setAttribute("data-ready", "");
    const t = table.current;
    const head = t?.querySelector("thead");
    if (!t || !head) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const top = t.getBoundingClientRect().top;
      t.toggleAttribute("data-stuck", top < 0 && t.getBoundingClientRect().bottom > head.offsetHeight + 40);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // In-page links scroll smoothly and update the hash where the sandbox allows.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
      if (!a) return;
      const id = decodeURIComponent((a.getAttribute("href") ?? "").slice(1));
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      e.preventDefault();
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      try {
        history.replaceState(null, "", `#${id}`);
      } catch {
        /* sandboxed: the page still scrolls */
      }
    };
    el.addEventListener("click", onClick);
    return () => el.removeEventListener("click", onClick);
  }, []);

  const pairSameCount = rows.filter((r) => isSame(r, pair)).length;
  const diffSwitch = sameCount > 0 ? <Switch on={diff} onChange={setDiff} label="Differences only" /> : null;
  const phoneSwitch = pairSameCount > 0 ? <Switch on={diff} onChange={setDiff} label="Differences only" /> : null;
  const hiddenNote =
    diff && sameCount > 0 ? (
      <span className="text-[12.5px] text-zinc-500 tabular-nums">
        {sameCount} alike {sameCount === 1 ? "row" : "rows"} hidden
      </span>
    ) : null;

  return (
    <CompareContext.Provider value={{ options, recommend }}>
      <div ref={root} data-art-format="compare" data-diff={diff ? "" : undefined} className="cmp-root flex min-h-screen flex-col bg-white">
        <header className="cmp-hero gutter" style={{ marginTop: "calc(-1 * env(safe-area-inset-top, 0px))", paddingTop: "env(safe-area-inset-top, 0px)" }}>
          <div className="wrap">
            <div className="flex items-center justify-between gap-4 pt-6">
              <div className="flex items-center gap-3">
                <Logo />
                <span className="cmp-display text-[15px] font-bold tracking-[-0.01em] text-zinc-950">{brand.name}</span>
              </div>
              {date ? <span className="text-[13.5px] font-medium text-zinc-500">{date}</span> : null}
            </div>

            <div className={cn("grid gap-9 pt-10 pb-12 md:pt-12 md:pb-14", why?.length ? "lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center lg:gap-16" : "")}>
              <div>
                <h1 className="cmp-display max-w-[21ch] text-[clamp(32px,4vw,52px)] leading-[1.04] font-extrabold tracking-[-0.035em] text-balance text-zinc-950">{title}</h1>
                {summary ? <p className="mt-6 max-w-[58ch] text-[16.5px] leading-relaxed text-pretty text-zinc-600 md:text-[17.5px]">{summary}</p> : null}
              </div>

              {why?.length && rec ? (
                <aside aria-label={`Why ${rec.name}`} className="cmp-verdict overflow-clip rounded-[22px] bg-white shadow-[0_1px_2px_rgba(16,16,20,0.05),0_24px_48px_-28px_rgba(16,16,20,0.28)] ring-1 ring-zinc-200/80">
                  <div className="cmp-verdict-head flex items-center gap-3.5 bg-hero px-6 py-5 text-hero-ink">
                    {rec.us ? <Logo /> : (
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-hero-glass ring-1 ring-hero-line">
                        <Sparkles aria-hidden className="size-5" />
                      </span>
                    )}
                    <h2 className="cmp-display min-w-0 flex-1 text-[22px] leading-tight font-extrabold tracking-[-0.02em]">Why {rec.name}</h2>
                    {rec.figure ? <span className="cmp-display shrink-0 text-right text-[17px] font-bold tracking-[-0.01em] tabular-nums">{rec.figure}</span> : null}
                  </div>
                  <ul className="space-y-3.5 px-6 py-5">
                    {why.map((w, i) => (
                      <li key={i} className="flex gap-3 text-[15px] leading-snug text-zinc-800">
                        <span className="mt-[1px] grid size-5 shrink-0 place-items-center rounded-full bg-brand-100 text-brand-700">
                          <Check aria-hidden className="size-3" strokeWidth={3.25} />
                        </span>
                        <span>{w}</span>
                      </li>
                    ))}
                  </ul>
                  {but ? (
                    <div className="flex gap-3 border-t border-zinc-100 bg-zinc-50/80 px-6 py-4 text-[14px] leading-snug text-zinc-600">
                      <Scale aria-hidden className="mt-[1px] size-[18px] shrink-0 text-zinc-400" />
                      <span>{but}</span>
                    </div>
                  ) : null}
                </aside>
              ) : null}
            </div>
          </div>
        </header>

        <main className="gutter flex-1">
          <div className="wrap pb-20">
            {groups.length ? (
              <>
                {chooser || phoneSwitch ? (
                  <div data-cmp-js className="cmp-phonebar mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 sm:hidden">
                    {chooser && rec ? (
                      <div role="radiogroup" aria-label={`Compare ${rec.name} with`} className="flex flex-wrap items-center gap-1.5">
                        <span className="mr-1 text-[13px] font-semibold text-zinc-500">{rec.name} vs</span>
                        {others.map((o) => (
                          <button
                            key={o.id}
                            type="button"
                            role="radio"
                            aria-checked={o.id === withId}
                            onClick={() => setWithId(o.id)}
                            className={cn(
                              "h-8 cursor-pointer rounded-full px-3 text-[13px] font-semibold transition-colors",
                              o.id === withId ? "bg-zinc-900 text-white" : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200",
                            )}
                          >
                            {o.name}
                          </button>
                        ))}
                      </div>
                    ) : null}
                    {phoneSwitch}
                  </div>
                ) : null}

                <table ref={table} className="cmp-table" data-n={options.length}>
                  <colgroup>
                    <col className="cmp-col-label" />
                    {options.map((o) => (
                      <col key={o.id} />
                    ))}
                  </colgroup>
                  <thead>
                    <tr className="cmp-head-row">
                      <td className="cmp-corner">
                        <div data-cmp-js className="flex flex-col items-start gap-1.5 pb-4">
                          {diffSwitch}
                          {hiddenNote}
                        </div>
                      </td>
                      {options.map((o) => (
                        <th key={o.id} scope="col" className={cn("cmp-head", colClass(o.id))}>
                          <span className="max-sm:hidden">
                            <OptionHead o={o} rec={o.id === recommend} />
                          </span>
                          <span className="sm:hidden">
                            <OptionHead o={o} rec={o.id === recommend} compact />
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  {groups.map((g) => {
                    const allSame = g.rows.every((r) => isSame(r, ids));
                    const pairSame = g.rows.every((r) => isSame(r, pair));
                    return (
                      <tbody key={g.id} className="cmp-group" data-same={allSame ? "" : undefined} data-pair-same={pairSame ? "" : undefined}>
                        <tr className="cmp-group-row">
                          <th scope="rowgroup" className="cmp-group-title">
                            <h2 id={g.id} className="cmp-display group/h flex items-center gap-2 text-[17px] leading-snug font-bold tracking-[-0.015em] text-zinc-950">
                              {g.title}
                              <a href={`#${g.id}`} aria-label={`Link to ${g.title}`} className="cmp-anchor rounded-md p-0.5 text-zinc-300 opacity-0 transition-opacity group-hover/h:opacity-100 hover:text-brand-600 focus-visible:opacity-100">
                                <Link2 className="size-4" />
                              </a>
                            </h2>
                          </th>
                          {options.map((o) => (
                            <td key={o.id} aria-hidden className={cn("cmp-spacer", colClass(o.id))} />
                          ))}
                        </tr>
                        {g.rows.map((r, i) => {
                          const win = winners(r, ids);
                          return (
                            <tr key={`${r.label}-${i}`} className="cmp-row" data-same={isSame(r, ids) ? "" : undefined} data-pair-same={isSame(r, pair) ? "" : undefined}>
                              <th scope="row" className="cmp-label">
                                <span className="text-[14.5px] leading-snug font-semibold text-zinc-900">{r.label}</span>
                                {r.detail ? <span className="ml-2 text-[13.5px] font-medium text-zinc-400 tabular-nums">{r.detail}</span> : null}
                              </th>
                              {options.map((o) => (
                                <td key={o.id} className={cn("cmp-cell", colClass(o.id))}>
                                  <Cell cell={r.values[o.id]} best={win.has(o.id)} format={r.format} />
                                </td>
                              ))}
                            </tr>
                          );
                        })}
                      </tbody>
                    );
                  })}
                  {bestFor ? (
                    <tfoot>
                      <tr className="cmp-row cmp-foot-row">
                        <th scope="row" className="cmp-label">
                          <span className="cmp-display text-[15px] font-bold text-zinc-950">Best for</span>
                        </th>
                        {options.map((o) => (
                          <td key={o.id} className={cn("cmp-cell", colClass(o.id))}>
                            {o.bestFor ? <span className={cn("text-[14px] leading-snug font-semibold", o.id === recommend ? "text-brand-800" : "text-zinc-700")}>{o.bestFor}</span> : null}
                          </td>
                        ))}
                      </tr>
                    </tfoot>
                  ) : null}
                </table>
              </>
            ) : null}

            {rest.length ? <div className="cmp-after mt-16 md:mt-20">{rest}</div> : null}
          </div>
        </main>

        <footer className="gutter border-t border-zinc-200 bg-zinc-50/70">
          <div className="wrap flex flex-col gap-4 py-8 text-sm text-zinc-500 md:flex-row md:items-start md:justify-between">
            <div className="flex items-center gap-2.5">
              <Logo size="sm" />
              <span className="font-medium text-zinc-700">{brand.name}</span>
              {date ? <span>{date}</span> : null}
            </div>
            {sources?.length ? (
              <ul className="flex flex-col gap-1 md:max-w-[62%] md:items-end md:text-right">
                {sources.map((s, i) => (
                  <li key={i}>{typeof s === "string" && /^([A-Za-z]:\\|\/|https?:\/\/)/.test(s) ? <Path>{s}</Path> : s}</li>
                ))}
              </ul>
            ) : null}
          </div>
        </footer>
      </div>
    </CompareContext.Provider>
  );
}
