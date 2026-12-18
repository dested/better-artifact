// The Board root: a header with the title, the count in every column and the owner and tag filters, then
// the columns side by side (scrolling sideways when there are many), crossed by swimlanes when the page
// declares them. A card opens its detail in a side sheet (full-screen on a phone); its id is the #hash.
// On a phone one column shows at a time, picked from a sticky switcher or by swiping.
// Without JS the columns stack, the cards are links, and every card's detail reads in order below the board.
import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent, type ReactNode, type TouchEvent as ReactTouchEvent } from "react";
import { CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useBrand } from "../../brand-context";
import { cn } from "../../lib";
import { Logo } from "../../report";
import { Avatar, Owners, Path } from "../../ui";
import { TONE, collect, firstName, matches, tally, type CardEntry, type ColumnEntry, type Filters, type LaneEntry } from "./model";

export type BoardProps = {
  /** The finding, not the topic; the page's <h1>. */
  title: string;
  /** One or two sentences under the title. */
  summary?: ReactNode;
  /** As-of date, written out: "December 4, 2026". */
  date?: string;
  /** What one card is called: "task", or ["person", "people"]. Default "card". */
  noun?: string | [string, string];
  /** Names the tag filter and the sheet's tag field: "Books", "Areas". Default "Tags". */
  tagLabel?: string;
  /** Footer: full Windows paths or URLs of the sources. */
  sources?: (string | ReactNode)[];
  children: ReactNode;
};

const PHONE = "(max-width: 767.98px)";
const isPhone = () => typeof window !== "undefined" && window.matchMedia(PHONE).matches;
const COL_MIN = 258;
const COL_GAP = 14;
const PAD = 24;

function nouns(noun: BoardProps["noun"]): [string, string] {
  if (Array.isArray(noun)) return noun;
  const one = noun ?? "card";
  return [one, `${one}s`];
}

function setHash(id: string | null, push: boolean) {
  try {
    const url = id ? `#${id}` : `${location.pathname}${location.search}`;
    if (push) history.pushState({ board: id }, "", url);
    else history.replaceState(history.state, "", url);
  } catch {
    /* sandboxed: the view still changes */
  }
}

function isTyping(t: EventTarget | null): boolean {
  return t instanceof HTMLElement && (t.isContentEditable || t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT");
}

const plainClick = (e: ReactMouseEvent) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

export function Board({ title, summary, date, noun, tagLabel = "Tags", sources, children }: BoardProps) {
  const brand = useBrand();
  const { columns, lanes, cards } = useMemo(() => collect(children), [children]);
  const owners = useMemo(() => tally(cards.flatMap((c) => c.owners ?? [])), [cards]);
  const tags = useMemo(() => tally(cards.flatMap((c) => c.tags ?? [])), [cards]);
  const [one, many] = nouns(noun);

  const [ready, setReady] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [col, setCol] = useState(columns.find((c) => c.current)?.id ?? columns[0]?.id ?? "");
  const [dir, setDir] = useState<"next" | "prev" | null>(null);
  const [ownersOn, setOwnersOn] = useState<string[]>([]);
  const [tagsOn, setTagsOn] = useState<string[]>([]);
  const [lanesShut, setLanesShut] = useState<string[]>([]);

  const root = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const pushed = useRef(false);
  const returnFocus = useRef<string | null>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);

  const filters: Filters = { owners: ownersOn, tags: tagsOn };
  const filtered = ownersOn.length > 0 || tagsOn.length > 0;
  const shown = (c: CardEntry) => !ready || matches(c, filters);
  const visible = cards.filter(shown);
  const countOf = (c: ColumnEntry) => c.cards.filter(shown).length;
  const cardIds = useMemo(() => new Set(cards.map((c) => c.id)), [cards]);
  const colIds = useMemo(() => new Set(columns.map((c) => c.id)), [columns]);
  const colOf = (id: string) => columns.find((c) => c.id === id);
  const laneOf = (id: string) => lanes.find((l) => l.id === id);

  const scrollToColumn = (id: string, smooth: boolean) => {
    const el = root.current?.querySelector<HTMLElement>(`[data-bd-col="${CSS.escape(id)}"]`);
    const box = scroller.current;
    if (!el || !box || isPhone()) return;
    const left = el.offsetLeft - PAD;
    if (left < box.scrollLeft || el.offsetLeft + el.offsetWidth > box.scrollLeft + box.clientWidth) box.scrollTo({ left, behavior: smooth ? "smooth" : "auto" });
  };

  const switchTo = (id: string, how: { hash?: boolean } = {}) => {
    if (id === col) return;
    const from = columns.findIndex((c) => c.id === col);
    const to = columns.findIndex((c) => c.id === id);
    setDir(to > from ? "next" : "prev");
    setCol(id);
    if (how.hash) setHash(id, false);
    if (isPhone()) {
      const bar = root.current?.querySelector<HTMLElement>("[data-bd-switch]");
      if (bar) {
        const top = bar.getBoundingClientRect().top + window.scrollY - 0;
        if (window.scrollY > top) window.scrollTo({ top });
      }
    }
  };

  const open = (id: string) => {
    const c = cards.find((x) => x.id === id);
    if (!c) return;
    if (!openId) returnFocus.current = id;
    setOpenId(id);
    if (c.column !== col) {
      setDir(null);
      setCol(c.column);
    }
    if (isPhone() && !openId) {
      setHash(id, true);
      pushed.current = true;
    } else setHash(id, false);
  };

  const close = () => {
    if (openId) returnFocus.current = openId;
    if (pushed.current) {
      pushed.current = false;
      try {
        history.back();
        return;
      } catch {
        /* fall through */
      }
    }
    setOpenId(null);
    setHash(null, false);
  };

  const step = (delta: 1 | -1) => {
    if (!openId || !visible.length) return;
    const i = visible.findIndex((c) => c.id === openId);
    const next = i === -1 ? visible[0] : visible[i + delta];
    if (next) open(next.id);
  };

  // Mount: read the hash, then switch from "everything in order" to the board.
  useEffect(() => {
    const fromHash = () => decodeURIComponent(window.location.hash.slice(1));
    const h = fromHash();
    const card = cards.find((c) => c.id === h);
    if (card) {
      setOpenId(card.id);
      setCol(card.column);
      returnFocus.current = card.id;
    } else if (colIds.has(h)) setCol(h);
    setReady(true);
    // The browser jumped to the hashed element before JS ran; undo that, the shell lays it out instead.
    window.scrollTo(0, 0);
    if (!card && colIds.has(h)) requestAnimationFrame(() => scrollToColumn(h, false));

    let popping = false;
    const onHash = () => {
      const v = fromHash();
      if (popping) return;
      if (cardIds.has(v)) {
        setOpenId(v);
        const c = cards.find((x) => x.id === v);
        if (c) setCol(c.column);
      } else if (colIds.has(v)) {
        setOpenId(null);
        setCol(v);
        scrollToColumn(v, true);
      } else setOpenId(null);
    };
    const onPop = () => {
      pushed.current = false;
      popping = true;
      setTimeout(() => (popping = false), 0);
      setOpenId(null);
    };
    window.addEventListener("hashchange", onHash);
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("popstate", onPop);
    };
    // Mount only: the board's cards don't change after the first render.
  }, []);

  // The sheet: focus goes in when it opens, back to the card when it closes; a new card starts at its top.
  useEffect(() => {
    if (!ready) return;
    if (openId) {
      if (sheet.current) sheet.current.scrollTop = 0;
      sheet.current?.focus({ preventScroll: true });
      const el = root.current?.querySelector<HTMLElement>(`[data-bd-card="${CSS.escape(openId)}"]`);
      if (el && !isPhone()) el.scrollIntoView({ block: "nearest", inline: "nearest" });
    } else if (returnFocus.current) {
      root.current?.querySelector<HTMLElement>(`[data-bd-card="${CSS.escape(returnFocus.current)}"]`)?.focus({ preventScroll: true });
      returnFocus.current = null;
    }
  }, [openId, ready]);

  // Phone: the picked column's segment stays in view in the switcher.
  useEffect(() => {
    if (!ready) return;
    const strip = root.current?.querySelector<HTMLElement>("[data-bd-switch] [data-bd-strip]");
    const on = strip?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!strip || !on) return;
    const left = on.offsetLeft - 16;
    const right = on.offsetLeft + on.offsetWidth + 16 - strip.clientWidth;
    if (strip.scrollLeft > left) strip.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
    else if (strip.scrollLeft < right) strip.scrollTo({ left: right, behavior: "smooth" });
  }, [col, ready]);

  // Keys: Esc closes the sheet; ← → and j k step through the visible cards while it's open.
  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  keys.current = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented || !openId) return;
    if (e.key === "Escape") {
      e.preventDefault();
      close();
      return;
    }
    if (isTyping(e.target)) return;
    if (e.key === "ArrowRight" || e.key === "j") {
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

  // Phone: swipe sideways on the board to move between columns.
  const onTouchStart = (e: ReactTouchEvent) => {
    const t = e.touches[0];
    touch.current = t && e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
  };
  const onTouchEnd = (e: ReactTouchEvent) => {
    const start = touch.current;
    touch.current = null;
    const t = e.changedTouches[0];
    if (!start || !t || !isPhone()) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
    const i = columns.findIndex((c) => c.id === col);
    const next = columns[i + (dx < 0 ? 1 : -1)];
    if (next) switchTo(next.id, { hash: true });
  };

  const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const toggleLane = (id: string) => setLanesShut((l) => toggle(l, id));
  const clearAll = () => {
    setOwnersOn([]);
    setTagsOn([]);
  };

  const onCardClick = (id: string) => (e: ReactMouseEvent) => {
    if (!plainClick(e)) return;
    e.preventDefault();
    open(id);
  };

  const n = columns.length;
  const hasLanes = lanes.length > 0;
  const laneRows = hasLanes ? lanes : [null];
  const rows = ["auto", ...laneRows.flatMap((_, i) => (hasLanes ? ["auto", i === laneRows.length - 1 ? "1fr" : "auto"] : ["1fr"]))];
  const gridStyle: CSSProperties & Record<"--bd-cols" | "--bd-rows" | "--bd-min", string> = {
    "--bd-cols": `repeat(${n}, minmax(${COL_MIN}px, 1fr))`,
    "--bd-rows": rows.join(" "),
    "--bd-min": `${n * COL_MIN + (n - 1) * COL_GAP + 2 * PAD}px`,
  };
  const pos = openId ? visible.findIndex((c) => c.id === openId) : -1;

  return (
    <div ref={root} data-art-format="board" data-ready={ready ? "" : undefined} className="bd-root flex min-h-dvh flex-col bg-white text-zinc-950">
      {/* ── Header: who, the finding, the count in every column, the filters ── */}
      <header className="gutter shrink-0 border-b border-zinc-200 bg-white md:px-6">
        <div className="flex items-center justify-between gap-4 pt-4">
          <div className="flex items-center gap-2.5">
            <Logo size="sm" />
            <span className="text-[14px] font-semibold tracking-[-0.01em] text-zinc-800">{brand.name}</span>
          </div>
          {date ? <span className="text-[13px] text-zinc-500 tabular-nums">{date}</span> : null}
        </div>
        <div className="grid gap-2.5 pt-4 pb-4 md:pt-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:items-end xl:gap-12">
          <h1 className="bd-display max-w-[30ch] text-balance text-[clamp(23px,2.5vw,34px)] leading-[1.08] font-bold tracking-[-0.032em] text-zinc-950">{title}</h1>
          {summary ? <p className="max-w-[80ch] text-pretty text-[14.5px] leading-relaxed text-zinc-600 xl:pb-0.5">{summary}</p> : null}
        </div>
        <div className="flex flex-col gap-3 border-t border-zinc-100 py-3 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          {/* The count in every column: on a desktop each jumps to its column. */}
          <nav aria-label="Columns" className="max-md:hidden">
            <ol className="flex flex-wrap items-center gap-x-1 gap-y-1">
              {columns.map((c, i) => (
                <li key={c.id} className="flex items-center gap-1">
                  {i > 0 ? <ChevronRight aria-hidden className="size-3.5 text-zinc-300" /> : null}
                  <a
                    href={`#${c.id}`}
                    onClick={(e) => {
                      if (!plainClick(e) || !ready) return;
                      e.preventDefault();
                      setHash(c.id, false);
                      scrollToColumn(c.id, true);
                    }}
                    className={cn(
                      "flex h-8 items-center gap-2 rounded-lg px-2 text-[13.5px] font-medium whitespace-nowrap text-zinc-700 no-underline transition-colors hover:bg-zinc-100 hover:text-zinc-950",
                      c.current && "text-brand-800 hover:text-brand-900",
                    )}
                  >
                    <span className={cn("bd-display min-w-[1.6em] rounded-md px-1.5 text-center text-[15px] leading-6 font-bold tabular-nums", c.current ? "bg-brand-600 text-white" : "bg-zinc-100 text-zinc-900")}>
                      {countOf(c)}
                    </span>
                    {c.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <Filter
            owners={owners}
            tags={tags}
            tagLabel={tagLabel}
            ownersOn={ownersOn}
            tagsOn={tagsOn}
            onOwner={(o) => setOwnersOn((l) => toggle(l, o))}
            onTags={setTagsOn}
            filtered={filtered}
            visible={visible.length}
            total={cards.length}
            many={many}
            onClear={clearAll}
          />
        </div>
      </header>

      {/* ── Phone: one column at a time ── */}
      <div data-bd-js data-bd-switch className="sticky top-0 z-30 border-b border-zinc-200 bg-white/95 py-2.5 backdrop-blur md:hidden">
        <div data-bd-strip className="no-scrollbar relative overflow-x-auto px-4">
          <div role="tablist" aria-label="Columns" className="flex w-max min-w-full gap-1 rounded-xl bg-zinc-100 p-1">
            {columns.map((c) => {
              const on = c.id === col;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => switchTo(c.id, { hash: true })}
                  className={cn(
                    "flex h-9 flex-1 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 text-[13.5px] font-semibold whitespace-nowrap transition-colors",
                    on ? "bg-white text-zinc-950 shadow-[0_1px_2px_rgba(16,16,20,0.08),0_1px_6px_-2px_rgba(16,16,20,0.1)]" : "text-zinc-600",
                  )}
                >
                  {c.title}
                  <span className={cn("shrink-0 rounded-md px-1.5 text-[12px] leading-5 font-bold tabular-nums", on ? (c.current ? "bg-brand-600 text-white" : "bg-zinc-900 text-white") : "bg-zinc-200 text-zinc-600")}>
                    {countOf(c)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── The board ── */}
      <div ref={scroller} data-bd-scroll className="bd-scroll flex flex-col" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <div className="bd-grid" style={gridStyle}>
          {columns.map((c, ci) => {
            const on = c.id === col;
            return (
              <section
                key={c.id}
                id={c.id}
                data-bd-col={c.id}
                data-on={on ? "" : undefined}
                data-dir={on && dir ? dir : undefined}
                aria-labelledby={`${c.id}--title`}
                style={{ gridColumn: ci + 1 }}
                className={cn("bd-col relative rounded-2xl", c.current ? "bg-brand-50 ring-1 ring-brand-200/70 ring-inset" : "bg-zinc-100")}
              >
                <div className={cn("bd-colhead flex items-start gap-3 rounded-t-2xl px-4 pt-3.5 pb-3", c.current ? "bg-brand-50" : "bg-zinc-100")}>
                  <span className={cn("bd-colcount bd-display text-[26px] leading-none font-bold tracking-[-0.03em] tabular-nums", c.current ? "text-brand-700" : "text-zinc-900")}>{countOf(c)}</span>
                  <span className="min-w-0 flex-1 pt-px">
                    <h2 id={`${c.id}--title`} className={cn("bd-display text-[15px] leading-tight font-bold tracking-[-0.01em]", c.current ? "text-brand-900" : "text-zinc-950")}>
                      {c.title}
                    </h2>
                    {c.when ? <span className={cn("mt-0.5 block text-[12.5px] leading-tight", c.current ? "text-brand-800/75" : "text-zinc-500")}>{c.when}</span> : null}
                  </span>
                </div>
                {laneRows.map((lane, li) => {
                  const here = c.cards.filter((x) => (lane ? x.laneId === lane.id : true));
                  const vis = here.filter(shown);
                  const shut = lane !== null && lanesShut.includes(lane.id);
                  return (
                    <Fragment key={lane?.id ?? li}>
                      {lane ? (
                        <div className="bd-lanehead px-2 pt-2 pb-1">
                          <button
                            type="button"
                            aria-expanded={!shut}
                            onClick={() => toggleLane(lane.id)}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-left text-[12.5px] font-semibold text-zinc-600"
                          >
                            <span className="flex-1">{lane.title}</span>
                            <span className="tabular-nums text-zinc-400">{vis.length}</span>
                            <ChevronDown data-bd-js aria-hidden className={cn("size-3.5 text-zinc-400 transition-transform", shut && "-rotate-90")} />
                          </button>
                        </div>
                      ) : null}
                      <div className="bd-cell flex flex-col gap-2.5 px-2.5 pb-3" hidden={shut || undefined}>
                        {here.map((card) => (
                          <CardFace key={card.id} card={card} hidden={!shown(card)} active={card.id === openId} onClick={onCardClick(card.id)} />
                        ))}
                        {!vis.length ? <div aria-hidden className="bd-empty h-14 rounded-xl border border-dashed border-zinc-300/80" /> : null}
                      </div>
                    </Fragment>
                  );
                })}
              </section>
            );
          })}
          {/* Swimlanes cross every column; the label stays in view when the board scrolls sideways. */}
          {hasLanes
            ? lanes.map((lane, li) => {
                const count = visible.filter((x) => x.laneId === lane.id).length;
                return (
                  <div key={lane.id} className="bd-lane pointer-events-none relative z-[4] flex items-center" style={{ gridColumn: "1 / -1", gridRow: 2 + 2 * li }}>
                    <span aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-zinc-300/70" />
                    <button
                      type="button"
                      aria-expanded={!lanesShut.includes(lane.id)}
                      title={lanesShut.includes(lane.id) ? "Show this lane" : "Fold this lane"}
                      onClick={() => toggleLane(lane.id)}
                      className="pointer-events-auto sticky left-6 flex cursor-pointer items-center gap-2 rounded-full bg-white py-1 pr-2 pl-1.5 text-[13px] font-semibold text-zinc-800 shadow-[0_1px_2px_rgba(16,16,20,0.06)] ring-1 ring-zinc-200 transition-colors hover:ring-zinc-300"
                    >
                      {lane.owners?.length ? (
                        <span className="flex -space-x-1">
                          {lane.owners.map((o) => (
                            <Avatar key={o} name={o} size="sm" className="size-5 text-[9px]" />
                          ))}
                        </span>
                      ) : (
                        <span className="ml-1 size-2 rounded-full bg-zinc-400" />
                      )}
                      {lane.title}
                      <span className="font-medium text-zinc-400 tabular-nums">{count}</span>
                      <ChevronDown data-bd-js aria-hidden className={cn("size-3.5 text-zinc-400 transition-transform", lanesShut.includes(lane.id) && "-rotate-90")} />
                    </button>
                  </div>
                );
              })
            : null}
        </div>

        {ready && filtered && !visible.length ? (
          <div className="px-6 pb-6 text-center">
            <p className="text-[14px] font-medium text-zinc-800">No {many} match</p>
            <button type="button" onClick={clearAll} className="mt-1 cursor-pointer text-[13.5px] font-medium text-brand-700 hover:text-brand-800">
              Clear filters
            </button>
          </div>
        ) : null}

        {/* ── Every card's detail: in order without JS, the side sheet with it ── */}
        {ready && openId ? <button type="button" data-bd-scrim aria-label="Close" tabIndex={-1} onClick={close} className="bd-scrim" /> : null}
        <div
          ref={sheet}
          data-bd-sheet
          data-open={openId ? "" : undefined}
          role={ready && openId ? "dialog" : undefined}
          aria-modal={ready && openId ? true : undefined}
          aria-label={ready && openId ? (cards.find((c) => c.id === openId)?.title ?? "Card") : undefined}
          tabIndex={ready && openId ? -1 : undefined}
          className="bd-sheet bg-white outline-none"
        >
          {cards.map((card) => (
            <Sheet
              key={card.id}
              card={card}
              column={colOf(card.column)}
              lane={hasLanes ? laneOf(card.laneId) : undefined}
              active={card.id === openId}
              tagLabel={tagLabel}
              pos={card.id === openId ? pos : -1}
              total={visible.length}
              one={one}
              onClose={close}
              onStep={step}
            />
          ))}
        </div>

        <footer className="bd-foot mt-auto px-4 pt-2 pb-6 text-[12.5px] leading-relaxed text-zinc-500 md:px-6">
          <div className="flex flex-col gap-3 border-t border-zinc-200 pt-4 md:flex-row md:items-start md:justify-between">
            <div className="flex items-center gap-2">
              <Logo size="sm" />
              <span className="font-medium text-zinc-700">{brand.name}</span>
              {date ? <span>{date}</span> : null}
            </div>
            {sources?.length ? (
              <ul className="space-y-1 md:text-right">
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

/** A card on the board: state and due date, the title, a line of detail, tags and owners. */
function CardFace({ card, hidden, active, onClick }: { card: CardEntry; hidden: boolean; active: boolean; onClick: (e: ReactMouseEvent) => void }) {
  const tone = TONE[card.tone ?? "neutral"];
  const edge = card.tone && card.tone !== "neutral";
  return (
    <a
      href={`#${card.id}`}
      data-bd-card={card.id}
      aria-current={active ? "true" : undefined}
      hidden={hidden || undefined}
      onClick={onClick}
      className={cn(
        "bd-card group relative block overflow-hidden rounded-xl bg-white px-3.5 pt-3 pb-3 text-inherit no-underline ring-1 ring-zinc-200/90 transition-[box-shadow,transform] duration-150 outline-none ring-inset hover:-translate-y-px hover:shadow-[0_2px_4px_rgba(16,16,20,0.05),0_10px_24px_-10px_rgba(16,16,20,0.22)] focus-visible:ring-2 focus-visible:ring-brand-500",
        "shadow-[0_1px_2px_rgba(16,16,20,0.05),0_1px_1px_rgba(16,16,20,0.02)]",
        edge && cn("before:absolute before:inset-y-0 before:left-0 before:w-[3px]", tone.edge),
        active && "ring-2 ring-brand-500",
      )}
    >
      {card.state || card.due ? (
        <span className="flex items-center justify-between gap-3 text-[12px] leading-5">
          {card.state ? (
            <span className={cn("flex min-w-0 items-center gap-1.5 font-semibold", tone.text)}>
              <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", tone.dot)} />
              <span className="truncate">{card.state}</span>
            </span>
          ) : (
            <span />
          )}
          {card.due ? (
            <span className="flex shrink-0 items-center gap-1 font-medium whitespace-nowrap text-zinc-500 tabular-nums">
              <CalendarDays aria-hidden className="size-3.5 text-zinc-400" />
              {card.due}
            </span>
          ) : null}
        </span>
      ) : null}
      <span className={cn("bd-display block text-[14.5px] leading-[1.3] font-semibold tracking-[-0.01em] text-pretty text-zinc-950", (card.state || card.due) && "mt-1.5")}>{card.title}</span>
      {card.detail ? <span className="mt-1 line-clamp-3 text-[13px] leading-snug text-zinc-500">{card.detail}</span> : null}
      {card.tags?.length || card.owners?.length ? (
        <span className="mt-3 flex items-end justify-between gap-3">
          <span className="flex min-w-0 flex-wrap gap-1">
            {card.tags?.map((t) => (
              <span key={t} className="rounded-md bg-zinc-100 px-1.5 text-[11.5px] leading-5 font-medium whitespace-nowrap text-zinc-600">
                {t}
              </span>
            ))}
          </span>
          {card.owners?.length ? (
            <span className="flex shrink-0 -space-x-1" title={card.owners.join(", ")}>
              {card.owners.slice(0, 4).map((o) => (
                <Avatar key={o} name={o} size="sm" />
              ))}
              {card.owners.length > 4 ? <span className="z-10 grid size-6 place-items-center rounded-full bg-zinc-100 text-[10px] font-semibold text-zinc-600 ring-2 ring-white">+{card.owners.length - 4}</span> : null}
              <span className="sr-only">{card.owners.join(", ")}</span>
            </span>
          ) : null}
        </span>
      ) : null}
    </a>
  );
}

/** A card's detail: in the side sheet with JS, in order below the board without it. */
function Sheet({
  card, column, lane, active, tagLabel, pos, total, one, onClose, onStep,
}: {
  card: CardEntry;
  column: ColumnEntry | undefined;
  lane: LaneEntry | undefined;
  active: boolean;
  tagLabel: string;
  pos: number;
  total: number;
  one: string;
  onClose: () => void;
  onStep: (d: 1 | -1) => void;
}) {
  const tone = TONE[card.tone ?? "neutral"];
  const rows: [string, ReactNode][] = [];
  if (card.state)
    rows.push([
      "State",
      <span className={cn("inline-flex items-center gap-1.5 rounded-md px-1.5 text-[12.5px] leading-[22px] font-semibold ring-1 ring-inset", tone.chip)}>
        <span aria-hidden className={cn("size-1.5 rounded-full", tone.dot)} />
        {card.state}
      </span>,
    ]);
  if (card.owners?.length) rows.push([card.owners.length === 1 ? "Owner" : "Owners", <Owners names={card.owners} />]);
  if (card.due) rows.push(["Due", <span className="tabular-nums">{card.due}</span>]);
  if (card.tags?.length)
    rows.push([
      tagLabel,
      <span className="flex flex-wrap gap-1">
        {card.tags.map((t) => (
          <span key={t} className="rounded-md bg-zinc-100 px-1.5 text-[12.5px] leading-[22px] font-medium text-zinc-700">
            {t}
          </span>
        ))}
      </span>,
    ]);
  for (const [k, v] of Object.entries(card.fields ?? {})) rows.push([k, v]);

  return (
    <article id={card.id} data-bd-article={card.id} data-active={active ? "" : undefined} className="bd-article">
      <div className="bd-bar sticky top-0 z-10 flex h-14 items-center gap-2 border-b border-zinc-200/80 bg-white/95 px-4 backdrop-blur md:px-7">
        <button
          type="button"
          data-bd-js
          onClick={onClose}
          className="-ml-2 flex h-9 cursor-pointer items-center gap-0.5 rounded-lg pr-2.5 pl-1 text-[15px] font-semibold text-brand-700 hover:bg-zinc-100 md:hidden"
        >
          <ChevronLeft className="size-5" />
          Back
        </button>
        <span className="bd-crumb flex min-w-0 flex-1 items-center gap-2 text-[13px] font-medium text-zinc-600">
          <span aria-hidden className={cn("size-2 shrink-0 rounded-[3px]", column?.current ? "bg-brand-500" : "bg-zinc-400")} />
          <span className="truncate">
            {column?.title}
            {lane ? <span className="text-zinc-400"> · {lane.title}</span> : null}
          </span>
        </span>
        <span data-bd-js className="ml-auto flex shrink-0 items-center gap-1">
          {pos !== -1 ? (
            <span className="mr-1.5 text-[12.5px] text-zinc-500 tabular-nums max-sm:hidden">
              {pos + 1} of {total}
            </span>
          ) : null}
          <IconButton label={`Previous ${one}`} disabled={pos <= 0} onClick={() => onStep(-1)}>
            <ChevronLeft />
          </IconButton>
          <IconButton label={`Next ${one}`} disabled={pos === -1 || pos >= total - 1} onClick={() => onStep(1)}>
            <ChevronRight />
          </IconButton>
          <span aria-hidden className="mx-1.5 h-5 w-px bg-zinc-200 max-md:hidden" />
          <button
            type="button"
            aria-label="Close"
            title="Close (Esc)"
            onClick={onClose}
            className="grid size-8 cursor-pointer place-items-center rounded-lg text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 max-md:hidden [&_svg]:size-[18px]"
          >
            <X />
          </button>
        </span>
      </div>
      <div className="px-4 pt-6 pb-14 md:px-7 md:pt-7">
        <h2 className="bd-display text-balance text-[clamp(22px,2.1vw,27px)] leading-[1.15] font-bold tracking-[-0.025em] text-zinc-950">{card.title}</h2>
        {card.detail ? <p className="mt-2 text-pretty text-[15px] leading-relaxed text-zinc-600">{card.detail}</p> : null}
        {rows.length ? (
          <dl className="mt-5 grid grid-cols-[minmax(76px,max-content)_minmax(0,1fr)] gap-x-6 border-y border-zinc-200 py-1 text-[13.5px] sm:grid-cols-[112px_minmax(0,1fr)]">
            {rows.map(([k, v]) => (
              <div key={k} className="col-span-2 grid grid-cols-subgrid items-center border-b border-zinc-100 py-2 last:border-b-0">
                <dt className="text-zinc-500">{k}</dt>
                <dd className="leading-relaxed text-zinc-900">{v}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        {card.children ? <div className="bd-body mt-7">{card.children}</div> : null}
      </div>
    </article>
  );
}

function IconButton({ label, disabled, onClick, children }: { label: string; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-8 cursor-pointer place-items-center rounded-lg text-zinc-600 ring-1 ring-zinc-200 transition-colors ring-inset hover:bg-zinc-50 hover:text-zinc-950 disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent [&_svg]:size-4"
    >
      {children}
    </button>
  );
}

/** Owner chips (avatars) and a tag menu; counts on the board follow them. */
function Filter({
  owners, tags, tagLabel, ownersOn, tagsOn, onOwner, onTags, filtered, visible, total, many, onClear,
}: {
  owners: { value: string; count: number }[];
  tags: { value: string; count: number }[];
  tagLabel: string;
  ownersOn: string[];
  tagsOn: string[];
  onOwner: (o: string) => void;
  onTags: (t: string[]) => void;
  filtered: boolean;
  visible: number;
  total: number;
  many: string;
  onClear: () => void;
}) {
  if (owners.length < 2 && tags.length < 2) return null;
  return (
    <div data-bd-js className="no-scrollbar -mx-4 flex items-center gap-3 overflow-x-auto px-4 md:mx-0 md:overflow-visible md:px-0">
      {owners.length > 1 ? (
        <div role="group" aria-label="Filter by owner" className="flex shrink-0 items-center">
          {owners.map((o) => {
            const on = ownersOn.includes(o.value);
            const dim = ownersOn.length > 0 && !on;
            return (
              <button
                key={o.value}
                type="button"
                aria-pressed={on}
                title={`${o.value} · ${o.count}`}
                onClick={() => onOwner(o.value)}
                className={cn(
                  "group -ml-1 flex cursor-pointer items-center rounded-full transition-[opacity,background-color] first:ml-0 focus-visible:z-10",
                  on && "z-[1] mr-1 ml-0 bg-zinc-900 py-0.5 pr-2.5 pl-0.5 text-white first:ml-0",
                  dim && "opacity-45 hover:opacity-100",
                )}
              >
                <Avatar name={o.value} size="md" className={cn("size-7 text-[11px] transition-transform group-hover:-translate-y-0.5", on && "ring-zinc-900 group-hover:translate-y-0")} />
                <span className="sr-only">{o.value}</span>
                {on ? <span aria-hidden className="ml-1.5 text-[12.5px] font-semibold whitespace-nowrap">{firstName(o.value)}</span> : null}
              </button>
            );
          })}
        </div>
      ) : null}
      {tags.length > 1 ? <TagMenu label={tagLabel} options={tags} selected={tagsOn} onChange={onTags} /> : null}
      {filtered ? (
        <span className="flex shrink-0 items-center gap-2 text-[12.5px] whitespace-nowrap text-zinc-500">
          <span className="tabular-nums" aria-live="polite">
            {visible} of {total} {many}
          </span>
          <button type="button" onClick={onClear} className="cursor-pointer font-semibold text-brand-700 hover:text-brand-800">
            Clear
          </button>
        </span>
      ) : null}
    </div>
  );
}

function TagMenu({ label, options, selected, onChange }: { label: string; options: { value: string; count: number }[]; selected: string[]; onChange: (v: string[]) => void }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const menuId = `bd-tags-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (e.target instanceof Node && !box.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);
  const shownLabel = selected.length === 0 ? null : selected.length === 1 ? selected[0] : `${selected.length}`;
  return (
    <div
      ref={box}
      className="relative shrink-0"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.preventDefault();
          e.stopPropagation();
          setOpen(false);
          box.current?.querySelector<HTMLElement>("[data-bd-menu-button]")?.focus();
        }
      }}
    >
      <button
        type="button"
        data-bd-menu-button
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "flex h-8 max-w-[200px] cursor-pointer items-center gap-1.5 rounded-lg pr-2 pl-3 text-[13px] font-semibold whitespace-nowrap ring-1 transition-colors ring-inset",
          shownLabel ? "bg-zinc-900 text-white ring-zinc-900" : "bg-white text-zinc-700 ring-zinc-200 hover:ring-zinc-300",
        )}
      >
        {label}
        {shownLabel ? <span className="truncate font-medium text-white/75">{shownLabel}</span> : null}
        <ChevronDown aria-hidden className={cn("size-3.5 shrink-0 transition-transform", open && "rotate-180", shownLabel ? "text-white/70" : "text-zinc-400")} />
      </button>
      {open ? (
        <div id={menuId} role="group" aria-label={label} className="absolute top-full right-0 z-40 mt-1.5 max-h-[min(360px,60vh)] w-60 overflow-y-auto rounded-xl bg-white p-1 shadow-[0_12px_32px_-8px_rgba(16,16,20,0.22),0_2px_6px_rgba(16,16,20,0.06)] ring-1 ring-zinc-200 max-md:fixed max-md:top-auto max-md:right-4 max-md:left-4 max-md:w-auto">
          {options.map((o) => {
            const on = selected.includes(o.value);
            return (
              <button
                key={o.value}
                type="button"
                role="checkbox"
                aria-checked={on}
                onClick={() => onChange(on ? selected.filter((x) => x !== o.value) : [...selected, o.value])}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-[13.5px] text-zinc-800 hover:bg-zinc-100 focus-visible:bg-zinc-100"
              >
                <span aria-hidden className={cn("grid size-4 shrink-0 place-items-center rounded-[4px] ring-1 ring-inset", on ? "bg-zinc-900 text-white ring-zinc-900" : "bg-white ring-zinc-300")}>
                  {on ? <Check className="size-3" strokeWidth={3} /> : null}
                </span>
                <span className="flex-1 truncate">{o.value}</span>
                <span className="text-[12px] text-zinc-400 tabular-nums">{o.count}</span>
              </button>
            );
          })}
          {selected.length ? (
            <button type="button" onClick={() => onChange([])} className="mt-1 w-full cursor-pointer rounded-lg border-t border-zinc-100 px-2.5 py-1.5 text-left text-[12.5px] font-semibold text-brand-700 hover:bg-zinc-50">
              Clear {label.toLowerCase()}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
