// The Deck root: a cover from its own props, then its <Slide> children. On a big enough window the slides are
// presented one at a time on a scaled 1280×720 canvas; otherwise (a phone, no JS) they reflow into a scroll.
import {
  Children, Fragment, isValidElement, useCallback, useEffect, useLayoutEffect, useRef, useState,
  type CSSProperties, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type ReactElement, type ReactNode,
} from "react";
import { ChevronLeft, ChevronRight, LayoutGrid, NotebookPen } from "lucide-react";
import { Logo } from "../../report";
import { useBrand } from "../../brand-context";
import { Path } from "../../ui";
import { cn } from "../../lib";
import { DeckCover, DeckLayout, Slide, slideSlug, type SlideCtx, type SlideProps } from "./slides";

export type DeckProps = {
  /** The point of the talk, as a sentence; it is the cover's title and the page title. */
  title: string;
  /** Written out: "December 4, 2026". */
  date?: string;
  /** Who presents, or who it's for: "Maya, for the leadership team". */
  by?: string;
  /** Speaker notes for the cover. */
  notes?: ReactNode;
  /** Full Windows paths or URLs of the sources; listed after the last slide when scrolling, and under the overview. */
  sources?: (string | ReactNode)[];
  /** <Slide> elements. */
  children: ReactNode;
};

type Mode = "pending" | "flow" | "stage";
type CSSVars = CSSProperties & Record<`--${string}`, string | number>;

const CANVAS_W = 1280;
const CANVAS_H = 720;
const BAR_H = 56;
/** Below this scale a slide's body text is too small to read: reflow instead. */
const MIN_SCALE = 0.6;
const PAD = 24;
/** A content slide's blocks are zoomed to the largest size that fits, within these bounds. */
const MAX_ZOOM = 1.8;
const MIN_ZOOM = 0.7;

/** The canvas scale this window allows. */
function windowScale(): number {
  return Math.min((window.innerWidth - PAD * 2) / CANVAS_W, (window.innerHeight - BAR_H - PAD * 1.5) / CANVAS_H);
}

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

type Entry = { id: string; title: string; notes?: ReactNode; props: SlideProps | null; sectionStart: boolean };

const isFragment = (c: ReactNode): c is ReactElement<{ children?: ReactNode }> => isValidElement(c) && c.type === Fragment;
const isSlide = (c: ReactNode): c is ReactElement<SlideProps> => isValidElement(c) && c.type === Slide;

function collect(title: string, notes: ReactNode, children: ReactNode): Entry[] {
  const out: Entry[] = [{ id: "cover", title, notes, props: null, sectionStart: false }];
  const seen = new Set<string>(["cover"]);
  const visit = (nodes: ReactNode) => {
    for (const c of Children.toArray(nodes)) {
      if (isFragment(c)) {
        visit(c.props.children);
        continue;
      }
      if (!isSlide(c)) continue;
      const p = c.props;
      let id = p.id ?? slideSlug(p.title);
      for (let k = 2; seen.has(id); k++) id = `${p.id ?? slideSlug(p.title)}-${k}`;
      seen.add(id);
      out.push({ id, title: p.title, notes: p.notes, props: p, sectionStart: p.layout === "section" });
    }
  };
  visit(children);
  return out;
}

function isEditable(t: EventTarget | null): boolean {
  if (!(t instanceof HTMLElement)) return false;
  return t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
}

export function Deck({ title, date, by, notes, sources, children }: DeckProps) {
  const brand = useBrand();
  const slides = collect(title, notes, children);
  const total = slides.length;
  const sections = slides.filter((s) => s.sectionStart).map((s) => s.title);
  const sectionOf: number[] = [];
  let sec = -1;
  for (const s of slides) {
    if (s.sectionStart) sec++;
    sectionOf.push(sec);
  }
  const idKey = slides.map((s) => s.id).join("|");

  const [mode, setMode] = useState<Mode>("pending");
  const [index, setIndex] = useState(0);
  const [scale, setScale] = useState(1);
  const [thumb, setThumb] = useState(0.2);
  const [overview, setOverview] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef(0);
  indexRef.current = index;
  const hasNotes = slides.some((s) => s.notes !== undefined && s.notes !== null);

  const go = useCallback(
    (i: number) => {
      const ids = idKey.split("|");
      const next = Math.max(0, Math.min(ids.length - 1, i));
      setIndex(next);
      try {
        history.replaceState(null, "", `#${ids[next] ?? ""}`);
      } catch {
        /* sandboxed: the slide still changes */
      }
    },
    [idKey],
  );

  // Stage or flow, and the scale, from the window size.
  useIsoLayoutEffect(() => {
    const measure = () => {
      const s = windowScale();
      setScale(s);
      setMode(s >= MIN_SCALE ? "stage" : "flow");
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // #id or #n picks the slide.
  useEffect(() => {
    const ids = idKey.split("|");
    const sync = () => {
      const h = decodeURIComponent(window.location.hash.slice(1));
      if (!h) return;
      const byId = ids.indexOf(h);
      const n = /^\d+$/.test(h) ? Number(h) - 1 : -1;
      const i = byId >= 0 ? byId : n >= 0 && n < ids.length ? n : -1;
      if (i >= 0) {
        setIndex(i);
        if (byId < 0 && windowScale() < MIN_SCALE) document.getElementById(ids[i] ?? "")?.scrollIntoView();
      }
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [idKey]);

  // Leaving the stage for the flow keeps your place.
  const prevMode = useRef<Mode>("pending");
  useEffect(() => {
    if (prevMode.current === "stage" && mode === "flow") {
      document.getElementById(idKey.split("|")[indexRef.current] ?? "")?.scrollIntoView();
      setOverview(false);
    }
    prevMode.current = mode;
  }, [mode, idKey]);

  // Shrink a content slide's blocks until they fit the canvas.
  useEffect(() => {
    if (mode !== "stage") return;
    const root = rootRef.current;
    if (!root) return;
    const fit = () => {
      for (const body of root.querySelectorAll<HTMLElement>("[data-deck-body]")) {
        const inner = body.firstElementChild;
        if (!(inner instanceof HTMLElement)) continue;
        // Largest zoom that fits, from MAX_ZOOM down to MIN_ZOOM.
        const room = body.getBoundingClientRect().height + 1;
        let z = MAX_ZOOM;
        inner.style.zoom = String(z);
        while (z > MIN_ZOOM && inner.getBoundingClientRect().height > room) {
          z = Math.round((z - 0.05) * 100) / 100;
          inner.style.zoom = String(z);
        }
      }
    };
    fit();
    void document.fonts.ready.then(fit);
  }, [mode]);

  // The overview's thumbnail scale follows the grid's column width.
  useEffect(() => {
    if (!overview) return;
    const first = trackRef.current?.querySelector<HTMLElement>("[data-deck-frame]");
    if (!first) return;
    const ro = new ResizeObserver(() => setThumb(first.clientWidth / CANVAS_W));
    ro.observe(first);
    trackRef.current?.querySelector<HTMLElement>("[data-deck-frame][data-active]")?.scrollIntoView({ block: "nearest" });
    return () => ro.disconnect();
  }, [overview]);

  // Keys.
  useEffect(() => {
    if (mode !== "stage") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || isEditable(e.target)) return;
      const onButton = e.target instanceof HTMLElement && e.target.closest("button, a, summary") !== null;
      const i = indexRef.current;
      let cols = 1;
      if (overview && trackRef.current) cols = getComputedStyle(trackRef.current).gridTemplateColumns.split(" ").length;
      switch (e.key) {
        case "ArrowRight":
        case "PageDown":
          go(i + 1);
          break;
        case "ArrowLeft":
        case "PageUp":
          go(i - 1);
          break;
        case "ArrowDown":
          go(i + cols);
          break;
        case "ArrowUp":
          go(i - cols);
          break;
        case " ":
          if (onButton) return;
          go(e.shiftKey ? i - 1 : i + 1);
          break;
        case "Enter":
          if (onButton || !overview) return;
          setOverview(false);
          break;
        case "Home":
          go(0);
          break;
        case "End":
          go(Number.MAX_SAFE_INTEGER);
          break;
        case "g":
        case "G":
          setOverview((o) => !o);
          break;
        case "Escape":
          setOverview((o) => !o);
          break;
        case "n":
        case "N":
          if (!hasNotes) return;
          setShowNotes((v) => !v);
          break;
        default:
          return;
      }
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, overview, go, hasNotes]);

  // Click or tap the left third for back, the rest for forward; swipe either way.
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const onTrackClick = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (mode !== "stage" || overview) return;
    if (e.target instanceof Element && e.target.closest("a, button, input, textarea, select, summary, details, label, [role=button]")) return;
    if (window.getSelection()?.toString()) return;
    const canvas = trackRef.current?.querySelector<HTMLElement>("[data-deck-frame][data-active] [data-deck-canvas]");
    const r = canvas?.getBoundingClientRect();
    if (!r) return;
    go(e.clientX < r.left + r.width / 3 ? indexRef.current - 1 : indexRef.current + 1);
  };
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    swipe.current = e.pointerType === "mouse" ? null : { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s || mode !== "stage" || overview) return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(e.clientY - s.y) * 1.4) go(indexRef.current + (dx < 0 ? 1 : -1));
  };

  const shownMode = mode === "stage" && overview ? "overview" : mode;
  const style: CSSVars = { "--deck-scale": scale, "--deck-thumb": thumb };
  const active = slides[index];

  return (
    <div ref={rootRef} data-art-format="deck" data-deck-mode={shownMode} style={style} className="bg-white text-zinc-950">
      <div
        ref={trackRef}
        data-deck-track
        role={mode === "stage" ? "region" : undefined}
        aria-roledescription={mode === "stage" ? "slide deck" : undefined}
        aria-label={mode === "stage" ? title : undefined}
        onClick={onTrackClick}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      >
        {slides.map((s, i) => {
          const ctx: SlideCtx = { n: i + 1, total, id: s.id, sections, section: sectionOf[i] ?? -1 };
          const on = i === index;
          return (
            <section
              key={s.id}
              data-deck-frame
              data-active={on && mode === "stage" ? "" : undefined}
              aria-hidden={mode === "stage" && !overview && !on ? true : undefined}
            >
              <div
                data-deck-canvas
                id={s.id}
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${total}`}
                className="bg-white"
              >
                {s.props === null ? <DeckCover title={title} date={date} by={by} ctx={ctx} heading="h1" /> : <DeckLayout props={s.props} ctx={ctx} />}
                {s.notes !== undefined && s.notes !== null ? (
                  <aside data-deck-notes hidden>
                    {s.notes}
                  </aside>
                ) : null}
              </div>
              {overview && mode === "stage" ? (
                <button
                  type="button"
                  data-deck-pick
                  aria-label={`Slide ${i + 1}: ${s.title}`}
                  className="absolute inset-0 z-10 cursor-pointer rounded-[8px] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-500"
                  onClick={() => {
                    go(i);
                    setOverview(false);
                  }}
                >
                  <span className="absolute right-2 bottom-2 rounded-md bg-white/90 px-1.5 py-0.5 text-[12px] font-semibold text-zinc-700 tabular-nums shadow-sm">{i + 1}</span>
                </button>
              ) : null}
            </section>
          );
        })}
        <footer data-deck-end className="border-t border-zinc-200 bg-zinc-50/70">
          <div className="mx-auto flex max-w-[1080px] flex-col gap-4 px-[max(20px,5vw)] py-8 text-sm text-zinc-500 md:flex-row md:items-start md:justify-between">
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

      {mode === "stage" && showNotes && !overview && active ? (
        <div data-deck-notes-panel className="pointer-events-none absolute inset-x-0 bottom-[64px] z-20 flex justify-center px-6">
          <div role="note" aria-label="Speaker notes" className="pointer-events-auto max-h-[32vh] w-full max-w-[860px] overflow-y-auto rounded-2xl bg-white/96 px-6 py-5 text-[16px] leading-relaxed text-zinc-800 shadow-[0_20px_50px_-20px_rgba(16,16,20,0.45)] ring-1 ring-zinc-200 backdrop-blur">
            <div className="mb-1.5 text-[13px] font-semibold text-zinc-500">Notes</div>
            {active.notes ?? <span className="text-zinc-500">No notes on this slide.</span>}
          </div>
        </div>
      ) : null}

      {mode === "stage" ? (
        <nav data-deck-bar aria-label="Slides" className="relative z-30 flex h-[56px] shrink-0 items-center gap-5 px-6">
          <span className="flex w-[22%] min-w-0 items-center gap-2.5 max-md:hidden">
            <Logo size="sm" />
            <span className="truncate text-[13px] font-medium text-zinc-600">{title}</span>
          </span>
          <ol className="flex h-6 flex-1 items-center gap-[3px]">
            {slides.map((s, i) => (
              <li key={s.id} className={cn("flex h-full min-w-0 flex-1", s.sectionStart && i > 0 && "ml-2")}>
                <button
                  type="button"
                  aria-label={`Slide ${i + 1}: ${s.title}`}
                  aria-current={i === index ? "step" : undefined}
                  title={s.title}
                  onClick={() => go(i)}
                  className="group flex h-full w-full cursor-pointer items-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-1"
                >
                  <span
                    className={cn(
                      "h-[4px] w-full rounded-full transition-colors",
                      i === index ? "bg-brand-500" : i < index ? "bg-zinc-500 group-hover:bg-zinc-700" : "bg-zinc-400/45 group-hover:bg-zinc-500",
                    )}
                  />
                </button>
              </li>
            ))}
          </ol>
          <span className="flex items-center gap-1">
            <span className="mr-2 min-w-[4.5ch] text-right text-[13px] font-medium text-zinc-600 tabular-nums" aria-live="polite">
              {index + 1} / {total}
            </span>
            <BarButton label="Previous slide (←)" onClick={() => go(index - 1)} disabled={index === 0}>
              <ChevronLeft className="size-4" />
            </BarButton>
            <BarButton label="Next slide (→)" onClick={() => go(index + 1)} disabled={index === total - 1}>
              <ChevronRight className="size-4" />
            </BarButton>
            <BarButton label="All slides (G)" onClick={() => setOverview((o) => !o)} pressed={overview}>
              <LayoutGrid className="size-4" />
            </BarButton>
            {hasNotes ? (
              <BarButton label="Speaker notes (N)" onClick={() => setShowNotes((v) => !v)} pressed={showNotes}>
                <NotebookPen className="size-4" />
              </BarButton>
            ) : null}
          </span>
        </nav>
      ) : null}
    </div>
  );
}

function BarButton({ label, onClick, disabled, pressed, children }: { label: string; onClick: () => void; disabled?: boolean; pressed?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "grid size-8 cursor-pointer place-items-center rounded-lg text-zinc-600 transition-colors hover:bg-white hover:text-zinc-950 disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent",
        pressed && "bg-white text-zinc-950 shadow-sm",
      )}
    >
      {children}
    </button>
  );
}
