// The briefing format: a digest that catches someone up. A masthead, the lead story (the title as the
// headline, a standfirst, a few figures), then short items grouped by project or person, with a rail of
// what needs the reader beside it on a desktop and after the lead on a phone. Exported through src/kit/index.ts.
import { isValidElement, useEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import { useBrand } from "../../brand-context";
import { cn } from "../../lib";
import { Logo } from "../../report";
import { Path } from "../../ui";
import { BriefingLead, BriefingRail, BriefingSection, countItems, flatten, markLetters, walk, type BriefingSectionProps } from "./parts";

export {
  BriefingAsk,
  BriefingAsks,
  BriefingItem,
  BriefingLead,
  BriefingRail,
  BriefingSection,
  type BriefingAskProps,
  type BriefingAsksProps,
  type BriefingFigure,
  type BriefingItemProps,
  type BriefingLeadProps,
  type BriefingLink,
  type BriefingSectionProps,
  type BriefingTone,
} from "./parts";

export type BriefingProps = {
  /** The lead story's headline, and the page's title: what happened, as a sentence. */
  title: string;
  /** The nameplate in the masthead. Defaults to the brand's name. */
  name?: string;
  /** The day or period it covers, written out: "Friday, December 4, 2026", "Week of Nov 30". */
  date?: string;
  /** Extra masthead facts after the date and item count: "15 projects". */
  meta?: string[];
  /** Show the section index; on by default with three or more sections. */
  index?: boolean;
  /** Footer: full Windows paths or URLs of the sources. */
  sources?: (string | ReactNode)[];
  /** One BriefingLead, an optional BriefingRail, then BriefingSections. */
  children: ReactNode;
};

type IndexEntry = { id: string; label: string; count: number; mark: ReactNode };

const isSection = (el: ReactElement): el is ReactElement<BriefingSectionProps> => el.type === BriefingSection;

function indexOf(body: ReactNode): IndexEntry[] {
  const out: IndexEntry[] = [];
  walk(body, (el) => {
    if (!isSection(el)) return false;
    out.push({ id: el.props.id, label: el.props.title, count: el.props.count ?? countItems(el.props.children), mark: markLetters(el.props.title, el.props.mark) ?? el.props.mark });
    return true;
  });
  return out;
}

export function Briefing({ title, name, date, meta, index, sources, children }: BriefingProps) {
  const brand = useBrand();
  const parts = flatten(children);
  const lead = parts.filter((c) => isValidElement(c) && c.type === BriefingLead);
  const rail = parts.filter((c) => isValidElement(c) && c.type === BriefingRail);
  const body = parts.filter((c) => !(isValidElement(c) && (c.type === BriefingLead || c.type === BriefingRail)));
  const sections = indexOf(body);
  const items = countItems(body);
  const showIndex = index ?? sections.length >= 3;
  const hasRail = rail.length > 0;

  const root = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState("");
  const idKey = sections.map((s) => s.id).join("|");

  // Scroll-spy for the index. Reads layout only after hydration, so server and client markup match.
  useEffect(() => {
    const ids = idKey ? idKey.split("|") : [];
    if (!ids.length) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const offset = 140;
      let cur = "";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= offset) cur = id;
        else break;
      }
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (cur && max > 0 && window.scrollY >= max - 4) cur = ids[ids.length - 1] ?? cur;
      setActive(cur);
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
  }, [idKey]);

  // Keep the active index entry in view when the strip scrolls sideways.
  useEffect(() => {
    const el = strip.current;
    const on = el?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!el || !on) return;
    const left = on.offsetLeft - 32;
    const right = on.offsetLeft + on.offsetWidth + 32 - el.clientWidth;
    if (el.scrollLeft > left) el.scrollTo({ left: Math.max(0, left) });
    else if (el.scrollLeft < right) el.scrollTo({ left: right });
  }, [active]);

  // In-page links scroll smoothly and update the hash where the sandbox allows.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const t = e.target;
      if (!(t instanceof Element)) return;
      const a = t.closest<HTMLAnchorElement>('a[href^="#"]');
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

  const facts = [date, items > 0 ? (items === 1 ? "1 item" : `${items} items`) : undefined, ...(meta ?? [])].filter((f): f is string => Boolean(f));

  return (
    <div ref={root} data-art-format="briefing" className="bf-page flex min-h-screen flex-col">
      <header className="gutter">
        <div className={cn("wrap", !hasRail && "bf-narrow")}>
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2 pt-7 pb-3.5 sm:pt-9">
            <div className="flex items-center gap-3">
              <Logo />
              <span className="bf-display text-[clamp(25px,2.6vw,32px)] leading-none font-[640] tracking-[-0.025em] text-zinc-950">{name ?? brand.name}</span>
            </div>
            {facts.length ? (
              <p className="bf-meta flex flex-wrap items-center gap-x-2.5 text-[14px] text-zinc-600">
                {facts.map((f, i) => (
                  <span key={f} className={cn("flex items-center gap-2.5", i === 0 && "font-medium text-zinc-900")}>
                    {i > 0 ? <span aria-hidden className="size-1 rounded-full bg-zinc-300" /> : null}
                    {f}
                  </span>
                ))}
              </p>
            ) : null}
          </div>
          <div aria-hidden className="bf-rule" />
        </div>
      </header>

      <main className="gutter flex-1">
        <div className={cn("wrap bf-grid pt-9 pb-16 sm:pt-12 md:pb-24", hasRail ? "bf-has-rail" : "bf-narrow")}>
          <div className="bf-lead-area">
            <h1 className="bf-display bf-headline text-balance text-zinc-950">{title}</h1>
            {lead.length ? <div className="mt-5 sm:mt-6">{lead}</div> : null}
          </div>

          {hasRail ? (
            <aside className="bf-rail" aria-label="For you">
              <div className="bf-rail-boxes">{rail}</div>
              {showIndex && sections.length ? (
                <nav data-bf-index aria-label="Sections" className="bf-rail-index">
                  <ol>
                    {sections.map((s) => {
                      const on = s.id === active;
                      return (
                        <li key={s.id}>
                          <a href={`#${s.id}`} aria-current={on ? "location" : undefined} className={cn("bf-rail-link", on && "bf-on")}>
                            <span aria-hidden className="bf-mark bf-mark-sm">
                              {s.mark}
                            </span>
                            <span className="min-w-0 flex-1 truncate">{s.label}</span>
                            {s.count > 0 ? <span className="bf-rail-count">{s.count}</span> : null}
                          </a>
                        </li>
                      );
                    })}
                  </ol>
                </nav>
              ) : null}
            </aside>
          ) : null}

          <div className="bf-body-area">
            {showIndex && sections.length ? (
              <nav data-bf-index aria-label="Sections" className="bf-index">
                <div ref={strip} className="no-scrollbar flex gap-1 overflow-x-auto py-2.5 [mask-image:linear-gradient(to_right,black_88%,transparent)]">
                  {sections.map((s) => {
                    const on = s.id === active;
                    return (
                      <a
                        key={s.id}
                        href={`#${s.id}`}
                        aria-current={on ? "location" : undefined}
                        className={cn(
                          "flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-[13.5px] font-medium whitespace-nowrap no-underline transition-colors",
                          on ? "bg-zinc-950 text-white hover:text-white" : "text-zinc-600 hover:bg-zinc-900/5 hover:text-zinc-950",
                        )}
                      >
                        {s.label}
                        {s.count > 0 ? <span className={cn("tabular-nums", on ? "text-white/60" : "text-zinc-400")}>{s.count}</span> : null}
                      </a>
                    );
                  })}
                </div>
              </nav>
            ) : null}
            <div className="bf-sections">{body}</div>
          </div>
        </div>
      </main>

      <footer className="gutter">
        <div className={cn("wrap", !hasRail && "bf-narrow")}>
          <div aria-hidden className="bf-rule" />
          <div className="flex flex-col gap-4 py-8 text-sm text-zinc-500 md:flex-row md:items-start md:justify-between">
            <div className="flex items-center gap-2.5">
              <Logo size="sm" />
              <span className="font-medium text-zinc-700">{brand.name}</span>
              {date ? <span>{date}</span> : null}
            </div>
            {sources?.length ? (
              <ul className="flex flex-col gap-1 md:items-end md:text-right">
                {sources.map((s, i) => (
                  <li key={i}>{typeof s === "string" && /^([A-Za-z]:\\|\\\\|\/|https?:\/\/)/.test(s) ? <Path>{s}</Path> : s}</li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </footer>
    </div>
  );
}
