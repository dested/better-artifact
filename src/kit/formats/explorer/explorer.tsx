// The Explorer root: a header with the set's counts and a strip of every item, a searchable, filterable
// list on the left, the picked item's detail on the right. On a phone: the list, then each detail full-screen.
// Without JS, the rows are links and every item's detail reads in order.
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";
import { Check, ChevronDown, ChevronLeft, ChevronUp, Search, X } from "lucide-react";
import { useBrand } from "../../brand-context";
import { cn } from "../../lib";
import { Logo } from "../../report";
import { Path } from "../../ui";
import {
  TONE, collect, matches, nouns, ordered, resolveGroups, tally,
  type Entry, type ExplorerGroup, type ExplorerTone, type Filters,
} from "./model";

export type ExplorerProps = {
  /** The finding, not the topic; the page's <h1>. */
  title: string;
  /** One or two sentences under the title. */
  summary?: ReactNode;
  /** As-of date, written out: "December 2, 2026". */
  date?: string;
  /** Group order, labels and tones; the header's counts and the list's sections follow it. */
  groups?: ExplorerGroup[];
  /** A tone per status value, e.g. { Open: "warn", Fixed: "good" }. Unlisted statuses are neutral. */
  statusTones?: Record<string, ExplorerTone>;
  /** What the items' tags are, e.g. "Books" or "Platforms"; labels the filter and the detail field. */
  tagLabel?: string;
  /** What one item is called: "finding", or ["person", "people"]. */
  noun?: string | [string, string];
  /** Footer: full Windows paths or URLs of the sources. */
  sources?: (string | ReactNode)[];
  children: ReactNode;
};

const PHONE = "(max-width: 767.98px)";
const isPhone = () => typeof window !== "undefined" && window.matchMedia(PHONE).matches;

function setHash(id: string, push: boolean) {
  try {
    if (push) history.pushState({ explorer: id }, "", `#${id}`);
    else history.replaceState(history.state, "", `#${id}`);
  } catch {
    /* sandboxed: the view still changes */
  }
}

function isTyping(t: EventTarget | null): boolean {
  return t instanceof HTMLElement && (t.isContentEditable || t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT");
}

const plainClick = (e: ReactMouseEvent) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

export function Explorer({ title, summary, date, groups: declared, statusTones, tagLabel = "Tags", noun, sources, children }: ExplorerProps) {
  const brand = useBrand();
  const { items: raw, pages } = useMemo(() => collect(children), [children]);
  const groups = useMemo(() => resolveGroups(raw, declared), [raw, declared]);
  const items = useMemo(() => ordered(raw, groups), [raw, groups]);
  const statuses = useMemo(() => tally(items.flatMap((i) => (i.status ? [i.status] : []))), [items]);
  const tags = useMemo(() => tally(items.flatMap((i) => i.tags ?? [])), [items]);
  const [one, many] = nouns(noun);
  const groupOf = (id: string | undefined) => groups.find((g) => g.id === id);
  const toneOf = (id: string | undefined): ExplorerTone => groupOf(id)?.tone ?? "neutral";

  const firstId = items[0]?.id ?? pages[0]?.id ?? "";
  const [selected, setSelected] = useState(firstId);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [groupsOn, setGroupsOn] = useState<string[]>([]);
  const [statusOn, setStatusOn] = useState<string[]>([]);
  const [tagsOn, setTagsOn] = useState<string[]>([]);
  const [bodyText, setBodyText] = useState<Record<string, string>>({});

  const root = useRef<HTMLDivElement>(null);
  const detail = useRef<HTMLDivElement>(null);
  const listScroll = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const pushed = useRef(false);
  const pane = useRef<"list" | "detail">("list");
  const focusRow = useRef(false);
  const returnFocus = useRef<string | null>(null);

  const filters: Filters = { query, groups: groupsOn, statuses: statusOn, tags: tagsOn };
  const filtered = groupsOn.length > 0 || statusOn.length > 0 || tagsOn.length > 0 || query.trim() !== "";
  const visible = items.filter((it) => matches(it, filters, bodyText[it.id]));
  const visibleIds = new Set(visible.map((v) => v.id));
  const ids = useMemo(() => new Set([...items.map((i) => i.id), ...pages.map((p) => p.id)]), [items, pages]);
  const tabStop = visibleIds.has(selected) ? selected : (visible[0]?.id ?? "");

  // Pick a view. On a phone, opening one is a history entry, so the system back gesture returns to the list.
  const pick = (id: string, how: { openOnPhone?: boolean } = {}) => {
    setSelected(id);
    const phone = isPhone();
    if (phone && how.openOnPhone && !open) {
      returnFocus.current = id;
      setOpen(true);
      setHash(id, true);
      pushed.current = true;
    } else setHash(id, false);
  };

  const close = () => {
    if (pushed.current) {
      pushed.current = false;
      try {
        history.back();
        return;
      } catch {
        /* fall through */
      }
    }
    setOpen(false);
  };

  const move = (delta: 1 | -1) => {
    const list = visible;
    if (!list.length) return;
    const i = list.findIndex((it) => it.id === selected);
    const next = i === -1 ? (delta > 0 ? list[0] : list[list.length - 1]) : list[Math.min(list.length - 1, Math.max(0, i + delta))];
    if (next && next.id !== selected) pick(next.id);
  };

  // Mount: read the hash, index every body's text for search, then switch from "all in order" to one view.
  useEffect(() => {
    const fromHash = () => decodeURIComponent(window.location.hash.slice(1));
    const h = fromHash();
    if (ids.has(h)) {
      setSelected(h);
      if (isPhone()) {
        setOpen(true);
        window.scrollTo(0, 0);
      }
    }
    const text: Record<string, string> = {};
    detail.current?.querySelectorAll<HTMLElement>("[data-ex-view]").forEach((el) => {
      const id = el.dataset.exView;
      if (id) text[id] = (el.querySelector("[data-ex-body]")?.textContent ?? "").toLowerCase();
    });
    setBodyText(text);
    setReady(true);
    // The browser jumped to the hashed view before JS ran; undo that, the shell lays it out instead.
    if (detail.current) detail.current.scrollTop = 0;
    if (root.current) root.current.scrollTop = 0;
    if (!isPhone()) window.scrollTo(0, 0);

    // Back from an opened view closes it and keeps the pick; the hashchange that follows it is ignored.
    let popping = false;
    const onHash = () => {
      const v = fromHash();
      if (!popping && ids.has(v)) setSelected(v);
      popping = false;
    };
    const onPop = () => {
      pushed.current = false;
      popping = true;
      setTimeout(() => (popping = false), 0);
      setOpen(false);
    };
    window.addEventListener("hashchange", onHash);
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("popstate", onPop);
    };
  }, [ids]);

  // A new view starts at its top; on a desktop the picked row stays in sight, and keeps focus if it had it.
  useEffect(() => {
    if (!ready) return;
    if (detail.current) detail.current.scrollTop = 0;
    const row = root.current?.querySelector<HTMLElement>(`[data-ex-row="${CSS.escape(selected)}"]`);
    if (row && !isPhone()) row.scrollIntoView({ block: "nearest" });
    if (row && focusRow.current) row.focus({ preventScroll: true });
    focusRow.current = false;
  }, [selected, ready]);

  // Phone: focus moves into the opened view and back to its row on close.
  useEffect(() => {
    if (!ready) return;
    if (open && returnFocus.current) detail.current?.querySelector<HTMLElement>(`[data-ex-view="${CSS.escape(selected)}"] [data-ex-back]`)?.focus({ preventScroll: true });
    else if (returnFocus.current) {
      root.current?.querySelector<HTMLElement>(`[data-ex-row="${CSS.escape(selected)}"]`)?.focus({ preventScroll: true });
      returnFocus.current = null;
    }
  }, [open, ready]);

  // Keys: ↑ ↓ and j k move, / searches, Esc clears the search or closes the open view.
  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  keys.current = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
    const typing = isTyping(e.target);
    const inSearch = e.target === search.current;
    if (e.key === "/" && !typing) {
      e.preventDefault();
      if (open) setOpen(false);
      search.current?.focus();
      return;
    }
    if (e.key === "Escape") {
      if (open) return close();
      if (inSearch) {
        if (query) setQuery("");
        else search.current?.blur();
      }
      return;
    }
    const arrow = e.key === "ArrowDown" || e.key === "ArrowUp";
    const letter = (e.key === "j" || e.key === "k") && !typing;
    if (!arrow && !letter) return;
    if (typing && !inSearch) return;
    // Arrows scroll the detail when that's where the reader last clicked; j and k always move.
    if (arrow && !inSearch && !open && pane.current === "detail" && !(document.activeElement instanceof HTMLElement && document.activeElement.dataset.exRow)) return;
    e.preventDefault();
    focusRow.current = document.activeElement instanceof HTMLElement && document.activeElement.dataset.exRow !== undefined;
    move(e.key === "ArrowDown" || e.key === "j" ? 1 : -1);
  };
  useEffect(() => {
    const h = (e: KeyboardEvent) => keys.current(e);
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, []);

  const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const clearAll = () => {
    setQuery("");
    setGroupsOn([]);
    setStatusOn([]);
    setTagsOn([]);
  };
  const posOf = new Map(visible.map((v, i) => [v.id, i]));

  const onRowClick = (id: string) => (e: ReactMouseEvent) => {
    if (!plainClick(e)) return;
    e.preventDefault();
    pick(id, { openOnPhone: true });
  };
  const onRowKey = (id: string) => (e: ReactKeyboardEvent) => {
    if (e.key === " ") {
      e.preventDefault();
      pick(id, { openOnPhone: true });
    }
  };

  return (
    <div
      ref={root}
      data-art-format="explorer"
      data-ready={ready ? "" : undefined}
      className="flex min-h-dvh flex-col bg-white text-zinc-950 md:h-dvh md:overflow-hidden"
    >
      {/* ── Header: who, the finding, the counts, and one tick per item ── */}
      <header data-ex-header className="gutter shrink-0 border-b border-zinc-200 bg-white pt-4 pb-0 md:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Logo size="sm" />
            <span className="text-[13.5px] font-semibold tracking-[-0.01em] text-zinc-800">{brand.name}</span>
          </div>
          {date ? <span className="text-[13px] text-zinc-500 tabular-nums">{date}</span> : null}
        </div>
        <div className="grid gap-5 pt-4 pb-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-10">
          <div className="max-w-[880px]">
            <h1 className="ex-display text-balance text-[clamp(23px,2.35vw,31px)] leading-[1.12] font-semibold tracking-[-0.025em] text-zinc-950">{title}</h1>
            {summary ? <p className="mt-2.5 max-w-[78ch] text-pretty text-[14.5px] leading-relaxed text-zinc-600">{summary}</p> : null}
          </div>
          {groups.length ? (
            <div role="group" aria-label={`Filter ${many} by group`} className="grid auto-cols-fr grid-flow-col gap-2 lg:auto-cols-[minmax(112px,auto)]">
              {groups.map((g) => {
                const on = groupsOn.includes(g.id);
                const dim = groupsOn.length > 0 && !on;
                return (
                  <button
                    key={g.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setGroupsOn((l) => toggle(l, g.id))}
                    className={cn(
                      "group flex cursor-pointer flex-col items-start rounded-xl px-3.5 pt-2.5 pb-2.5 text-left ring-1 transition-colors ring-inset",
                      on ? "bg-zinc-950 text-white ring-zinc-950" : "bg-zinc-50 ring-zinc-200 hover:bg-white hover:ring-zinc-300",
                      dim && "opacity-55",
                    )}
                  >
                    <span className="ex-display text-[26px] leading-none font-semibold tracking-[-0.03em] tabular-nums">{g.count}</span>
                    <span className={cn("mt-1.5 flex items-center gap-1.5 text-[12.5px] leading-tight font-medium whitespace-nowrap", on ? "text-white/85" : "text-zinc-600")}>
                      <span aria-hidden className={cn("size-2 shrink-0 rounded-[2px]", TONE[g.tone ?? "neutral"].mark)} />
                      {g.label}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
        {/* The strip: every item in list order, coloured by group; the picked one stands tall. */}
        <div aria-hidden className="ex-strip -mx-px flex h-6 items-end gap-[2px] pb-2 max-md:pointer-events-none">
          {items.map((it) => {
            const on = it.id === selected;
            return (
              <button
                key={it.id}
                type="button"
                tabIndex={-1}
                title={[it.code, it.title].filter(Boolean).join("  ")}
                onClick={() => pick(it.id)}
                className={cn(
                  "h-full min-w-px flex-1 cursor-pointer rounded-[1.5px] transition-[height,opacity] duration-150",
                  on ? "h-full bg-zinc-950" : cn("h-[45%] hover:h-full", TONE[toneOf(it.group)].tick),
                  ready && !visibleIds.has(it.id) && !on && "opacity-25",
                )}
              />
            );
          })}
        </div>
      </header>

      {/* ── Workspace ── */}
      <div className="flex-1 md:grid md:min-h-0 md:grid-cols-[clamp(300px,31vw,430px)_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)]">
        {/* List */}
        <div data-ex-list className="flex flex-col border-zinc-200 bg-[#f6f6f7] md:min-h-0 md:overflow-hidden md:border-r [&>*]:shrink-0" onPointerDown={() => (pane.current = "list")}>
          {pages.length ? (
            <nav aria-label="Pinned" className="gutter border-b border-zinc-200 py-2 md:px-3">
              <ul className="flex flex-wrap gap-1">
                {pages.map((p) => {
                  const on = p.id === selected;
                  const Icon = p.icon;
                  return (
                    <li key={p.id}>
                      <a
                        href={`#${p.id}`}
                        data-ex-row={p.id}
                        aria-current={on ? "true" : undefined}
                        onClick={onRowClick(p.id)}
                        onKeyDown={onRowKey(p.id)}
                        className={cn(
                          "flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium whitespace-nowrap text-zinc-700 no-underline ring-1 ring-transparent transition-colors outline-none ring-inset hover:bg-white hover:text-zinc-950 focus-visible:ring-2 focus-visible:ring-brand-500",
                          on && ready && "bg-white text-zinc-950 shadow-[0_1px_2px_rgba(16,16,20,0.06)] ring-zinc-200",
                        )}
                      >
                        {Icon ? <Icon aria-hidden className={cn("size-[15px] shrink-0", on && ready ? "text-brand-600" : "text-zinc-400")} /> : null}
                        {p.label ?? p.title}
                        {p.count !== undefined ? <span className="text-[12px] font-semibold text-zinc-400 tabular-nums">{p.count}</span> : null}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          ) : null}

          <div data-ex-js className="gutter z-20 flex flex-col gap-2 bg-[#f6f6f7]/95 pt-3 pb-2.5 backdrop-blur max-md:sticky max-md:top-0 md:px-3">
            <label className="relative block">
              <span className="sr-only">Search {many}</span>
              <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400" />
              <input
                ref={search}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${items.length} ${items.length === 1 ? one : many}`}
                className="h-9 w-full rounded-lg bg-white pr-9 pl-9 text-[14px] text-zinc-950 shadow-[0_1px_2px_rgba(16,16,20,0.05)] ring-1 ring-zinc-200 outline-none placeholder:text-zinc-400 focus:ring-2 focus:ring-brand-500 max-md:text-[16px] [&::-webkit-search-cancel-button]:hidden"
              />
              {query ? (
                <button type="button" aria-label="Clear search" onClick={() => setQuery("")} className="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-zinc-500 hover:bg-zinc-100">
                  <X className="size-3.5" />
                </button>
              ) : (
                <kbd aria-hidden className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 rounded border border-zinc-200 bg-zinc-50 px-1.5 font-mono text-[11px] leading-[18px] text-zinc-500 max-md:hidden">/</kbd>
              )}
            </label>
            {statuses.length > 1 || tags.length > 1 || filtered ? (
              <div className="flex items-center gap-1.5">
                {statuses.length > 1 ? (
                  <FilterMenu
                    label="Status"
                    options={statuses.map((s) => ({ ...s, tone: statusTones?.[s.value] ?? "neutral" }))}
                    selected={statusOn}
                    onChange={setStatusOn}
                  />
                ) : null}
                {tags.length > 1 ? <FilterMenu label={tagLabel} options={tags} selected={tagsOn} onChange={setTagsOn} /> : null}
                {filtered ? (
                  <span className="ml-auto flex items-center gap-2 text-[12.5px] whitespace-nowrap text-zinc-500">
                    <span className="tabular-nums" aria-live="polite">
                      {visible.length} of {items.length}
                    </span>
                    <button type="button" onClick={clearAll} className="cursor-pointer font-medium text-brand-700 hover:text-brand-800">
                      Clear
                    </button>
                  </span>
                ) : null}
              </div>
            ) : null}
          </div>

          <div ref={listScroll} className="border-t border-zinc-200 md:min-h-0 md:flex-1 md:overflow-y-auto md:overscroll-contain">
            <nav aria-label={many.charAt(0).toUpperCase() + many.slice(1)}>
              {groups.length ? (
                groups.map((g) => {
                  const rows = items.filter((it) => it.group === g.id && (!ready || visibleIds.has(it.id)));
                  if (!rows.length) return null;
                  return (
                    <section key={g.id} aria-label={g.label}>
                      <div className="gutter sticky top-0 z-10 flex items-center gap-2 border-b border-zinc-200 bg-[#f6f6f7]/95 py-1.5 text-[12px] font-semibold text-zinc-600 backdrop-blur max-md:static md:px-4">
                        <span aria-hidden className={cn("size-2 rounded-[2px]", TONE[g.tone ?? "neutral"].mark)} />
                        <span className="flex-1">{g.label}</span>
                        <span className="tabular-nums text-zinc-400">{rows.length}</span>
                      </div>
                      {rowList(rows)}
                    </section>
                  );
                })
              ) : null}
              {rowList(items.filter((it) => (it.group === undefined || !groupOf(it.group)) && (!ready || visibleIds.has(it.id))))}
            </nav>
            {ready && !visible.length ? (
              <div className="gutter py-12 text-center md:px-6">
                <p className="text-[14px] font-medium text-zinc-800">No {many} match</p>
                <button type="button" onClick={clearAll} className="mt-2 cursor-pointer text-[13.5px] font-medium text-brand-700 hover:text-brand-800">
                  Clear filters
                </button>
              </div>
            ) : null}
            <footer className="gutter border-t border-zinc-200 py-5 text-[12.5px] leading-relaxed text-zinc-500 md:px-4">
              <div className="flex items-center gap-2">
                <Logo size="sm" />
                <span className="font-medium text-zinc-700">{brand.name}</span>
                {date ? <span>{date}</span> : null}
              </div>
              {sources?.length ? (
                <ul className="mt-3 space-y-1.5">
                  {sources.map((s, i) => (
                    <li key={i}>{typeof s === "string" && /^([A-Za-z]:\\|\/|https?:\/\/)/.test(s) ? <Path>{s}</Path> : s}</li>
                  ))}
                </ul>
              ) : null}
            </footer>
          </div>
        </div>

        {/* Detail */}
        <div
          ref={detail}
          data-ex-detail
          data-open={open ? "" : undefined}
          role={open ? "dialog" : undefined}
          aria-modal={open ? true : undefined}
          aria-label={open ? "Detail" : undefined}
          onPointerDown={() => (pane.current = "detail")}
          className="bg-white max-md:border-t max-md:border-zinc-200 md:min-h-0 md:overflow-y-auto"
        >
          {items.map((it) => {
            const g = groupOf(it.group);
            const pos = posOf.get(it.id) ?? -1;
            return (
              <View
                key={it.id}
                id={it.id}
                active={it.id === selected}
                onBack={close}
                bar={
                  <>
                    <span className="flex min-w-0 items-center gap-2 text-[12.5px] font-medium text-zinc-600">
                      {g ? <span aria-hidden className={cn("size-2 shrink-0 rounded-[2px]", TONE[g.tone ?? "neutral"].mark)} /> : null}
                      {g ? <span className="truncate">{g.label}</span> : null}
                      {it.code ? <span className="font-mono text-[12px] text-zinc-500">{it.code}</span> : null}
                    </span>
                    <span data-ex-js className="ml-auto flex shrink-0 items-center gap-1">
                      {pos !== -1 ? (
                        <span className="mr-1.5 text-[12.5px] text-zinc-500 tabular-nums">
                          {pos + 1} of {visible.length}
                        </span>
                      ) : null}
                      <IconButton label={`Previous ${one}`} disabled={pos <= 0 && pos !== -1} onClick={() => move(-1)}>
                        <ChevronUp />
                      </IconButton>
                      <IconButton label={`Next ${one}`} disabled={pos === visible.length - 1} onClick={() => move(1)}>
                        <ChevronDown />
                      </IconButton>
                    </span>
                  </>
                }
              >
                <h2 className="ex-display max-w-[40ch] text-balance text-[clamp(22px,2.2vw,28px)] leading-[1.15] font-semibold tracking-[-0.022em] text-zinc-950">{it.title}</h2>
                <Meta item={it} tagLabel={tagLabel} statusTone={it.status ? (statusTones?.[it.status] ?? "neutral") : "neutral"} />
                {it.children ? (
                  <div data-ex-body className="ex-body mt-7">
                    {it.children}
                  </div>
                ) : null}
                {it.id === selected && pos !== -1 && visible[pos + 1] ? (
                  <button
                    type="button"
                    data-ex-js
                    onClick={() => move(1)}
                    className="group mt-14 flex w-full max-w-[560px] cursor-pointer items-center gap-4 rounded-xl px-4 py-3.5 text-left ring-1 ring-zinc-200 transition-colors ring-inset hover:bg-zinc-50 hover:ring-zinc-300"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-[12px] font-medium text-zinc-500">Next</span>
                      <span className="mt-0.5 block truncate text-[14px] font-medium text-zinc-900">{visible[pos + 1]?.title}</span>
                    </span>
                    <ChevronDown aria-hidden className="size-4 shrink-0 text-zinc-400 group-hover:text-zinc-700" />
                  </button>
                ) : null}
              </View>
            );
          })}
          {pages.map((p) => (
            <View key={p.id} id={p.id} active={p.id === selected} onBack={close}>
              <h2 className="ex-display flex items-center gap-3 text-[clamp(22px,2.2vw,28px)] leading-[1.15] font-semibold tracking-[-0.022em] text-zinc-950">
                {p.icon ? <p.icon aria-hidden className="size-6 shrink-0 text-brand-600" /> : null}
                {p.title}
              </h2>
              <div data-ex-body className="ex-body mt-7">
                {p.children}
              </div>
            </View>
          ))}
        </div>
      </div>
    </div>
  );

  function rowList(rows: Entry[]) {
    if (!rows.length) return null;
    return (
      <ul className="divide-y divide-zinc-200/80">
        {rows.map((it) => {
          const on = it.id === selected;
          return (
            <li key={it.id} className="relative">
              <a
                href={`#${it.id}`}
                data-ex-row={it.id}
                aria-current={on ? "true" : undefined}
                tabIndex={ready && it.id !== tabStop ? -1 : undefined}
                onClick={onRowClick(it.id)}
                onKeyDown={onRowKey(it.id)}
                className={cn(
                  "gutter relative block scroll-mt-9 py-3 text-inherit no-underline transition-colors outline-none hover:bg-white focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-inset md:px-4",
                  on && ready && "bg-white shadow-[0_1px_3px_rgba(16,16,20,0.07)] md:before:absolute md:before:inset-y-0 md:before:left-0 md:before:w-[3px] md:before:bg-brand-500",
                )}
              >
                <span className="flex items-start gap-3">
                  <span className="min-w-0 flex-1">
                    {it.code ? <span className="block font-mono text-[11.5px] leading-4 text-zinc-500">{it.code}</span> : null}
                    <span className={cn("line-clamp-2 block text-[14px] leading-snug font-medium text-zinc-900", it.code && "mt-1")}>{it.title}</span>
                    {it.summary ? <span className="mt-0.5 block truncate text-[13px] text-zinc-500">{it.summary}</span> : null}
                  </span>
                  {it.status ? <StatusBadge tone={statusTones?.[it.status] ?? "neutral"} className="mt-px shrink-0">{it.status}</StatusBadge> : null}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    );
  }
}

/** One view in the detail pane: a sticky bar (back on a phone, then the bar's content), then the body. */
function View({ id, active, onBack, bar, children }: { id: string; active: boolean; onBack: () => void; bar?: ReactNode; children: ReactNode }) {
  return (
    <article id={id} data-ex-view={id} data-active={active ? "" : undefined} className="ex-view border-b border-zinc-200 last:border-b-0">
      <div className={cn("ex-bar sticky top-0 z-10 flex h-12 items-center gap-2 border-b border-zinc-200/80 bg-white/95 px-4 backdrop-blur md:px-8 lg:px-10", !bar && "md:hidden")}>
        <button
          type="button"
          data-ex-back
          data-ex-js
          onClick={onBack}
          className="-ml-2 flex h-8 cursor-pointer items-center gap-0.5 rounded-lg pr-2.5 pl-1 text-[14px] font-medium text-brand-700 hover:bg-zinc-100 md:hidden"
        >
          <ChevronLeft className="size-5" />
          Back
        </button>
        {bar}
      </div>
      <div className="px-4 pt-6 pb-16 md:px-8 md:pt-8 lg:px-10">
        <div className="max-w-[780px]">{children}</div>
      </div>
    </article>
  );
}

function Meta({ item, tagLabel, statusTone }: { item: Entry; tagLabel: string; statusTone: ExplorerTone }) {
  const rows: [string, ReactNode][] = [];
  if (item.status) rows.push(["Status", <StatusBadge tone={statusTone}>{item.status}</StatusBadge>]);
  if (item.tags?.length)
    rows.push([
      tagLabel,
      <span className="flex flex-wrap gap-1">
        {item.tags.map((t) => (
          <span key={t} className="rounded-md bg-zinc-100 px-1.5 py-px text-[12.5px] font-medium text-zinc-700">
            {t}
          </span>
        ))}
      </span>,
    ]);
  for (const [k, v] of Object.entries(item.meta ?? {})) rows.push([k, v]);
  if (!rows.length) return null;
  return (
    <dl className="mt-5 grid grid-cols-[minmax(84px,max-content)_minmax(0,1fr)] gap-x-6 border-y border-zinc-200 py-1 text-[13.5px] sm:grid-cols-[132px_minmax(0,1fr)]">
      {rows.map(([k, v]) => (
        <div key={k} className="col-span-2 grid grid-cols-subgrid items-baseline border-b border-zinc-100 py-2 last:border-b-0">
          <dt className="text-zinc-500">{k}</dt>
          <dd className="leading-relaxed text-zinc-900">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function StatusBadge({ tone, className, children }: { tone: ExplorerTone; className?: string; children: ReactNode }) {
  return <span className={cn("inline-flex items-center rounded-md px-1.5 py-px text-[11.5px] leading-[18px] font-medium whitespace-nowrap ring-1 ring-inset", TONE[tone].badge, className)}>{children}</span>;
}

/** A filter as a menu button: pick any of its values; the button shows what's picked. */
function FilterMenu({ label, options, selected, onChange }: { label: string; options: { value: string; count: number; tone?: ExplorerTone }[]; selected: string[]; onChange: (v: string[]) => void }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const menuId = useId();
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (e.target instanceof Node && !box.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);
  const shown = selected.length === 0 ? null : selected.length === 1 ? selected[0] : `${selected.length}`;
  return (
    <div
      ref={box}
      className="relative"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.preventDefault();
          setOpen(false);
          box.current?.querySelector<HTMLElement>("[data-ex-menu-button]")?.focus();
        }
      }}
    >
      <button
        type="button"
        data-ex-menu-button
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "flex h-7 max-w-[190px] cursor-pointer items-center gap-1 rounded-md pr-1.5 pl-2.5 text-[12.5px] font-medium whitespace-nowrap ring-1 transition-colors ring-inset",
          shown ? "bg-zinc-950 text-white ring-zinc-950" : "bg-white text-zinc-700 ring-zinc-200 hover:ring-zinc-300",
        )}
      >
        {label}
        {shown ? <span className="truncate font-normal text-white/75">{shown}</span> : null}
        <ChevronDown aria-hidden className={cn("size-3.5 shrink-0 transition-transform", open && "rotate-180", shown ? "text-white/70" : "text-zinc-400")} />
      </button>
      {open ? (
        <div id={menuId} role="group" aria-label={label} className="absolute top-full left-0 z-40 mt-1.5 max-h-[min(340px,60vh)] w-60 overflow-y-auto rounded-xl bg-white p-1 shadow-[0_12px_32px_-8px_rgba(16,16,20,0.22),0_2px_6px_rgba(16,16,20,0.06)] ring-1 ring-zinc-200">
          {options.map((o) => {
            const on = selected.includes(o.value);
            return (
              <button
                key={o.value}
                type="button"
                role="checkbox"
                aria-checked={on}
                onClick={() => onChange(on ? selected.filter((x) => x !== o.value) : [...selected, o.value])}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-[13px] text-zinc-800 hover:bg-zinc-100 focus-visible:bg-zinc-100"
              >
                <span aria-hidden className={cn("grid size-4 shrink-0 place-items-center rounded-[4px] ring-1 ring-inset", on ? "bg-zinc-950 text-white ring-zinc-950" : "bg-white ring-zinc-300")}>
                  {on ? <Check className="size-3" strokeWidth={3} /> : null}
                </span>
                {o.tone ? <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", TONE[o.tone].mark)} /> : null}
                <span className="flex-1 truncate">{o.value}</span>
                <span className="text-[12px] text-zinc-400 tabular-nums">{o.count}</span>
              </button>
            );
          })}
          {selected.length ? (
            <button type="button" onClick={() => onChange([])} className="mt-1 w-full cursor-pointer rounded-lg border-t border-zinc-100 px-2.5 py-1.5 text-left text-[12.5px] font-medium text-brand-700 hover:bg-zinc-50">
              Clear {label.toLowerCase()}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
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

