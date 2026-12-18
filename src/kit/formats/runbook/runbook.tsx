// The Runbook root: a header with the title and a track of every step, a sticky phase rail beside the steps
// (a progress bar with a tick button pinned to the bottom on a phone), keyboard control and ticks kept in
// localStorage. The server render shows nothing ticked; saved progress loads after hydration.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from "react";
import { Check, RotateCcw } from "lucide-react";
import { useBrand } from "../../brand-context";
import { cn } from "../../lib";
import { Logo } from "../../report";
import { Path } from "../../ui";
import {
  RunbookContext,
  loadDone,
  nextUndone,
  outlineOf,
  saveDone,
  storageKey,
  type DoneMap,
  type Outline,
  type RunbookPhaseProps,
  type RunbookState,
  type RunbookStepProps,
  useRunbook,
} from "./model";
import { RunbookPhase, RunbookStep } from "./step";

export type RunbookProps = {
  /** What doing this gets done, as a sentence: "Cut Halden over to the new ledger by Friday". */
  title: string;
  /** One or two sentences: where things stand and what finishing it means. */
  summary?: ReactNode;
  /** Written out: "December 2, 2026". */
  date?: string;
  /** Footer: full Windows paths or URLs of the sources. */
  sources?: (string | ReactNode)[];
  /** RunbookPhase elements; RunbookSection for reference material that isn't a step (after the phases). */
  children: ReactNode;
};

const isPhase = (el: ReactElement): el is ReactElement<RunbookPhaseProps> => el.type === RunbookPhase;
const isStep = (el: ReactElement): el is ReactElement<RunbookStepProps> => el.type === RunbookStep;

/** Where the active step's top sits after a move: under the sticky nothing on a phone, a little lower on desktop. */
function settle(el: HTMLElement) {
  const top = el.getBoundingClientRect().top;
  const wide = window.matchMedia("(min-width: 64rem)").matches;
  const want = wide ? 96 : 20;
  const bottomBar = wide ? 0 : 96;
  const fits = top >= want - 8 && el.getBoundingClientRect().bottom <= window.innerHeight - bottomBar;
  const comfy = top >= want - 8 && top <= window.innerHeight * 0.45;
  if (fits || comfy) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: window.scrollY + top - want, behavior: reduce ? "auto" : "smooth" });
}

function setHash(id: string) {
  try {
    history.replaceState(null, "", `#${id}`);
  } catch {
    /* sandboxed: the step still moves */
  }
}

export function Runbook({ title, summary, date, sources, children }: RunbookProps) {
  const brand = useBrand();
  const outline = useMemo<Outline>(() => outlineOf(children, isPhase, isStep), [children]);
  const ids = outline.steps.map((s) => s.id);
  const idKey = ids.join("|");
  const first = ids[0] ?? "";
  const key = storageKey(title);

  const [done, setDone] = useState<DoneMap>({});
  const [active, setActive] = useState(first);
  const [ready, setReady] = useState(false);
  const [scrollTick, setScrollTick] = useState(0);
  const [trackGone, setTrackGone] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const doneRef = useRef(done);
  doneRef.current = done;
  const activeRef = useRef(active);
  activeRef.current = active;

  // Load saved ticks and the linked step once hydrated; follow other tabs.
  useEffect(() => {
    const known = idKey ? idKey.split("|") : [];
    const saved = loadDone(key, known);
    setDone(saved);
    const h = decodeURIComponent(window.location.hash.slice(1));
    const firstUndone = known.find((id) => saved[id] === undefined) ?? known[0] ?? "";
    setActive(known.includes(h) ? h : firstUndone);
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) setDone(loadDone(key, known));
    };
    const onHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (known.includes(id)) setActive(id);
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("hashchange", onHash);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("hashchange", onHash);
    };
  }, [idKey, key]);

  const activate = useCallback((id: string, opts?: { scroll?: boolean }) => {
    setActive(id);
    setHash(id);
    if (opts?.scroll) setScrollTick((n) => n + 1);
  }, []);

  const toggle = useCallback(
    (id: string) => {
      const next: DoneMap = { ...doneRef.current };
      const ticking = next[id] === undefined;
      if (ticking) next[id] = Date.now();
      else delete next[id];
      setDone(next);
      saveDone(key, next);
      if (ticking && id === activeRef.current) activate(nextUndone(outline.steps, next, id), { scroll: true });
      else if (!ticking) activate(id);
    },
    [activate, key, outline.steps],
  );

  const reset = useCallback(() => {
    setDone({});
    saveDone(key, {});
    activate(first, { scroll: true });
  }, [activate, first, key]);

  // The rail shows the overall count once the header's track has scrolled away.
  useEffect(() => {
    const el = track.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setTrackGone(e ? !e.isIntersecting : false));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Bring the active step into view after a tick or a keyboard move, and give it focus.
  useEffect(() => {
    if (!scrollTick) return;
    const el = document.getElementById(activeRef.current);
    if (!el) return;
    settle(el);
    el.focus({ preventScroll: true });
  }, [scrollTick]);

  // Keyboard: space or x ticks the active step, j/k or the arrows move.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target;
      if (t instanceof HTMLElement && (t.isContentEditable || t.closest("input:not([type=checkbox]), textarea, select"))) return;
      const steps = outline.steps;
      const i = steps.findIndex((s) => s.id === activeRef.current);
      const move = (d: number) => {
        const s = steps[Math.min(steps.length - 1, Math.max(0, i + d))];
        if (s) activate(s.id, { scroll: true });
      };
      const k = e.key;
      if (k === " " || k === "x" || k === "X") {
        // Space on a button, link, checkbox or disclosure does its own thing.
        if (k === " " && t instanceof HTMLElement && t.closest("button, a, input, summary")) return;
        e.preventDefault();
        if (activeRef.current) toggle(activeRef.current);
      } else if (k === "j" || k === "ArrowDown") {
        e.preventDefault();
        move(1);
      } else if (k === "k" || k === "ArrowUp") {
        e.preventDefault();
        move(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activate, outline.steps, toggle]);

  // In-page links scroll smoothly and update the hash where the sandbox allows; a link to a step makes it active.
  useEffect(() => {
    const known = idKey ? idKey.split("|") : [];
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const t = e.target;
      if (!(t instanceof Element)) return;
      const a = t.closest<HTMLAnchorElement>('[data-art-format="runbook"] a[href^="#"]');
      if (!a) return;
      const id = decodeURIComponent((a.getAttribute("href") ?? "").slice(1));
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      e.preventDefault();
      if (known.includes(id)) {
        activate(id, { scroll: true });
        return;
      }
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      setHash(id);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [activate, idKey]);

  // Print every folded Details open, then put them back.
  useEffect(() => {
    let opened: HTMLDetailsElement[] = [];
    const before = () => {
      opened = Array.from(document.querySelectorAll<HTMLDetailsElement>('[data-art-format="runbook"] details:not([open])'));
      for (const d of opened) d.open = true;
    };
    const after = () => {
      for (const d of opened) d.open = false;
      opened = [];
    };
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, []);

  const state: RunbookState = { outline, done, active, ready, toggle, activate };
  const total = outline.steps.length;
  const count = outline.steps.filter((s) => done[s.id] !== undefined).length;
  const allDone = total > 0 && count === total;
  const activeStep = outline.steps.find((s) => s.id === active);

  return (
    <RunbookContext.Provider value={state}>
      <div data-art-format="runbook" id="top" className={cn("rb-root min-h-screen", ready && "max-lg:pb-28")}>
        <header className="gutter">
          <div className="rb-wrap pt-6 pb-10 lg:pt-8 lg:pb-12">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Logo size="sm" />
                <span className="text-[15px] font-semibold tracking-[-0.01em] text-zinc-900">{brand.name}</span>
              </div>
              {date ? <span className="text-[14px] text-zinc-500">{date}</span> : null}
            </div>

            <h1 className="mt-10 max-w-[24ch] text-[clamp(30px,4.2vw,50px)] leading-[1.04] font-[650] tracking-[-0.032em] text-balance text-zinc-950 lg:mt-14">
              {title}
            </h1>
            {summary ? <div className="rb-summary mt-5 max-w-[64ch] text-[16.5px] leading-[1.6] text-pretty text-zinc-600 lg:text-[18px]">{summary}</div> : null}

            <div ref={track}>
              <RunbookTrack count={count} total={total} allDone={allDone} activeTitle={activeStep?.title} activeN={activeStep?.n} />
            </div>
          </div>
        </header>

        <div className="gutter">
          <div className="rb-wrap grid gap-12 pb-20 lg:grid-cols-[236px_minmax(0,1fr)] lg:gap-14 xl:gap-20">
            <aside data-rb-chrome className="hidden lg:block">
              <div className="sticky top-8">
                <RunbookRail showCount={trackGone} />
                <div hidden={!ready} className="mt-8 border-t border-zinc-200 pt-5">
                  <ResetButton count={count} onReset={reset} />
                </div>
              </div>
            </aside>
            <main className="rb-main min-w-0">{children}</main>
          </div>
        </div>

        <footer className="gutter border-t border-zinc-200/80">
          <div className="rb-wrap flex flex-col gap-4 py-8 text-[13px] text-zinc-500 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-center gap-2.5">
              <Logo size="sm" />
              <span className="font-medium text-zinc-700">{brand.name}</span>
              {date ? <span>{date}</span> : null}
            </div>
            {sources?.length ? (
              <ul className="flex flex-col gap-1 sm:max-w-[60%] sm:items-end sm:text-right">
                {sources.map((s, i) => (
                  <li key={i}>{typeof s === "string" && /^([A-Za-z]:\\|\/|https?:\/\/)/.test(s) ? <Path>{s}</Path> : s}</li>
                ))}
              </ul>
            ) : null}
          </div>
          {ready ? (
            <div className="rb-wrap pb-8 lg:hidden">
              <ResetButton count={count} onReset={reset} />
            </div>
          ) : null}
        </footer>

        <PhoneBar count={count} total={total} />
      </div>
    </RunbookContext.Provider>
  );
}

// ── The track: every step as a segment, grouped by phase ─────────────────

function RunbookTrack({ count, total, allDone, activeTitle, activeN }: { count: number; total: number; allDone: boolean; activeTitle?: string; activeN?: number }) {
  const { outline, done, active, ready, activate } = useRunbook();
  return (
    <div className="mt-9 lg:mt-11">
      <div className="rb-nowrow flex items-end justify-between gap-6">
        {allDone ? (
          <span className="flex items-center gap-2 text-[15px] font-semibold text-zinc-950">
            <span className="grid size-6 place-items-center rounded-full bg-brand-600 text-white">
              <Check className="size-3.5" strokeWidth={3} />
            </span>
            Every step is done
          </span>
        ) : activeTitle ? (
          <a href={`#${active}`} className="rb-now group flex min-w-0 items-center gap-2.5 text-[15px] no-underline max-sm:invisible">
            <span aria-hidden className="rb-pulse relative grid size-2.5 shrink-0 place-items-center rounded-full bg-brand-500" />
            <span className="shrink-0 font-semibold text-zinc-950">Now</span>
            <span className="truncate text-zinc-600 group-hover:text-zinc-950">
              <span className="text-zinc-400 tabular-nums">{String(activeN ?? 0).padStart(2, "0")}</span> {activeTitle}
            </span>
          </a>
        ) : (
          <span />
        )}
        <div className="shrink-0 text-right">
          <span className="text-[30px] leading-none font-[650] tracking-[-0.03em] text-zinc-950 tabular-nums lg:text-[36px]">{count}</span>
          <span className="text-[15px] text-zinc-500 tabular-nums"> of {total} done</span>
        </div>
      </div>
      <div aria-hidden className="mt-4 flex gap-2 sm:gap-2.5">
        {outline.phases.map((p) => (
          <div key={p.id} className="min-w-0" style={{ flex: `${p.steps.length} 1 0%` }}>
            <div className="flex gap-[3px]">
              {p.steps.map((id) => (
                <span
                  key={id}
                  onClick={ready ? () => activate(id, { scroll: true }) : undefined}
                  className={cn(
                    "rb-seg h-3 flex-1 rounded-[3px] transition-colors lg:h-3.5",
                    ready && "cursor-pointer",
                    done[id] !== undefined ? "bg-brand-500" : "bg-zinc-200 hover:bg-zinc-300",
                    id === active && done[id] === undefined && "rb-seg-active",
                  )}
                />
              ))}
            </div>
            <div className="mt-2.5 hidden truncate text-[13px] text-zinc-500 sm:block">
              <span className={cn(p.steps.includes(active) && "font-medium text-zinc-900")}>{p.title}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── The rail: phases with their steps as squares ─────────────────────────

function RunbookRail({ showCount }: { showCount: boolean }) {
  const { outline, done, active, ready, activate } = useRunbook();
  const count = outline.steps.filter((s) => done[s.id] !== undefined).length;
  return (
    <nav aria-label="Phases">
      <div aria-hidden={!showCount} className={cn("mb-4 flex items-baseline gap-1.5 px-3 transition-opacity duration-200", !showCount && "opacity-0")}>
        <span className="text-[22px] leading-none font-[650] tracking-[-0.02em] text-zinc-950 tabular-nums">{count}</span>
        <span className="text-[13.5px] text-zinc-500 tabular-nums">of {outline.steps.length} done</span>
      </div>
      <ol className="relative space-y-1">
        {outline.phases.map((p, i) => {
          const n = p.steps.filter((id) => done[id] !== undefined).length;
          const complete = n === p.steps.length && n > 0;
          const here = p.steps.includes(active);
          return (
            <li key={p.id} className={cn("rounded-xl px-3 py-3 transition-colors", here && "bg-white shadow-[0_1px_2px_rgba(16,16,20,0.05)] ring-1 ring-zinc-200/80")}>
              <a href={`#${p.id}`} className="flex items-start gap-3 no-underline">
                <span
                  className={cn(
                    "mt-px grid size-[22px] shrink-0 place-items-center rounded-full text-[11.5px] font-semibold tabular-nums",
                    complete ? "bg-brand-600 text-white" : here ? "bg-white text-brand-700 ring-2 ring-brand-500" : "bg-white text-zinc-500 ring-1 ring-zinc-300",
                  )}
                >
                  {complete ? <Check className="size-3" strokeWidth={3} /> : i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cn("block text-[14.5px] leading-snug font-semibold tracking-[-0.01em]", here || complete ? "text-zinc-950" : "text-zinc-600")}>{p.title}</span>
                  {p.when ? <span className="mt-0.5 block text-[12.5px] text-zinc-500">{p.when}</span> : null}
                </span>
                <span className="mt-0.5 text-[12.5px] text-zinc-400 tabular-nums">
                  {n}/{p.steps.length}
                </span>
              </a>
              <div aria-hidden className="mt-2.5 ml-[34px] flex flex-wrap gap-[3px]">
                {p.steps.map((id) => (
                  <span
                    key={id}
                    onClick={ready ? () => activate(id, { scroll: true }) : undefined}
                    className={cn(
                      "rb-seg h-2 w-4 rounded-[2px]",
                      ready && "cursor-pointer",
                      done[id] !== undefined ? "bg-brand-500" : "bg-zinc-200",
                      id === active && done[id] === undefined && "rb-seg-active",
                    )}
                  />
                ))}
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function ResetButton({ count, onReset, className }: { count: number; onReset: () => void; className?: string }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 3500);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <button
      type="button"
      disabled={count === 0}
      onClick={() => {
        if (armed) {
          setArmed(false);
          onReset();
        } else setArmed(true);
      }}
      className={cn(
        "inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg px-3 text-[13.5px] font-medium transition-colors disabled:cursor-default disabled:opacity-45",
        armed ? "bg-zinc-900 text-white" : "-ml-3 text-zinc-600 hover:bg-zinc-200/60 hover:text-zinc-950",
        className,
      )}
    >
      <RotateCcw className="size-3.5" />
      {armed ? `Clear ${count} ${count === 1 ? "tick" : "ticks"}` : "Reset progress"}
    </button>
  );
}

// ── Phone: progress and the tick button under the thumb ──────────────────

function PhoneBar({ count, total }: { count: number; total: number }) {
  const { outline, done, active, ready, toggle, activate } = useRunbook();
  const step = outline.steps.find((s) => s.id === active);
  const isDone = step ? done[step.id] !== undefined : false;
  return (
    <div
      data-rb-chrome
      hidden={!ready}
      className="rb-phonebar fixed inset-x-0 bottom-0 z-40 border-t border-zinc-200 bg-white/95 backdrop-blur-md lg:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div aria-hidden className="flex h-1 gap-px">
        {outline.steps.map((s) => (
          <span key={s.id} className={cn("flex-1", done[s.id] !== undefined ? "bg-brand-500" : s.id === active ? "bg-brand-200" : "bg-zinc-200")} />
        ))}
      </div>
      <div className="gutter flex items-center gap-3 py-2.5">
        <button
          type="button"
          onClick={() => step && activate(step.id, { scroll: true })}
          className="flex min-h-12 min-w-0 flex-1 cursor-pointer flex-col items-start justify-center text-left"
        >
          <span className="text-[12.5px] text-zinc-500 tabular-nums">
            {count} of {total} done
          </span>
          <span className="w-full truncate text-[15px] font-semibold tracking-[-0.01em] text-zinc-950">
            {step ? (
              <>
                <span className="text-zinc-400 tabular-nums">{String(step.n).padStart(2, "0")}</span> {step.title}
              </>
            ) : null}
          </span>
        </button>
        {step ? (
          <button
            type="button"
            onClick={() => toggle(step.id)}
            aria-label={isDone ? `Untick ${step.title}` : `Tick ${step.title}`}
            className={cn(
              "inline-flex h-12 shrink-0 cursor-pointer items-center gap-2 rounded-xl px-4 text-[15px] font-semibold transition-colors",
              isDone ? "bg-zinc-100 text-zinc-700 ring-1 ring-zinc-200" : "bg-brand-600 text-white shadow-[0_6px_16px_-8px_var(--brand)]",
            )}
          >
            <Check className="size-[18px]" strokeWidth={2.75} />
            {isDone ? "Undo" : "Done"}
          </button>
        ) : null}
      </div>
    </div>
  );
}
