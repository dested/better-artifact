// The doc format: one readable column under a title and lead, a sticky table of contents built from the
// sections (a "Contents" bar on a phone), no tabs. Typography carries the design. Exported through src/kit/index.ts.
import { Children, isValidElement, useEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import { ChevronDown, Link2 } from "lucide-react";
import { useBrand } from "../../brand-context";
import { cn } from "../../lib";
import { Logo } from "../../report";
import { Owners, Path } from "../../ui";

export { DocCode, DocDefs, DocFigure, DocProcedure, DocStep, DocTable, type DocStepProps } from "./blocks";

export type DocFact = { value: string; label: string };

export type DocProps = {
  /** The point of the document as a sentence, or its name when it's a reference (a runbook, a spec). */
  title: string;
  /** Written out: "December 4, 2026". */
  date?: string;
  /** Who wrote it; shown with the date. */
  authors?: string[];
  /** One short paragraph that states the point. Most readers stop here. */
  lead?: ReactNode;
  /** Two to four key figures under the lead. */
  facts?: DocFact[];
  /** Footer: full Windows paths or URLs of the sources. */
  sources?: (string | ReactNode)[];
  /** DocSection elements (plain blocks before the first section are allowed). */
  children: ReactNode;
};

export type DocSectionProps = {
  /** The #hash that links here. */
  id: string;
  /** A heading that states the section's point. */
  title: string;
  /** A shorter name for the table of contents, when the title is long. */
  toc?: string;
  children: ReactNode;
};

type TocSub = { id: string; label: string };
type TocEntry = { id: string; label: string; subs: TocSub[] };
type WithChildren = { children?: ReactNode };

/** A top-level section: an h2 and its body. Prose written straight inside it (p, ul, ol, h4, blockquote) is styled. */
export function DocSection({ id, title, children }: DocSectionProps) {
  return (
    <section id={id} data-doc-section className="doc-section">
      <DocHeading level={2} id={id} title={title} />
      <div className="doc-body">{children}</div>
    </section>
  );
}

/** A subsection inside a DocSection: an h3, listed under its section in the table of contents. */
export function DocSubsection({ id, title, children }: DocSectionProps) {
  return (
    <section id={id} data-doc-sub className="doc-sub">
      <DocHeading level={3} id={id} title={title} />
      <div className="doc-body">{children}</div>
    </section>
  );
}

function DocHeading({ level, id, title }: { level: 2 | 3; id: string; title: string }) {
  const Tag = level === 2 ? "h2" : "h3";
  return (
    <Tag
      className={cn(
        "group/h relative text-balance text-zinc-950",
        level === 2
          ? "doc-serif text-[clamp(27px,3vw,34px)] leading-[1.14] font-[480] tracking-[-0.012em]"
          : "text-[19px] leading-snug font-semibold tracking-[-0.012em]",
      )}
    >
      <a
        href={`#${id}`}
        aria-label={`Link to ${title}`}
        className={cn(
          "doc-anchor absolute top-1/2 -left-8 hidden -translate-y-1/2 place-items-center rounded-md p-1 text-zinc-300 opacity-0 transition-opacity group-hover/h:opacity-100 hover:text-brand-600 focus-visible:opacity-100 lg:grid",
        )}
      >
        <Link2 className="size-4" />
      </a>
      {title}
    </Tag>
  );
}

const isSection = (el: ReactElement): el is ReactElement<DocSectionProps> => el.type === DocSection;
const isSub = (el: ReactElement): el is ReactElement<DocSectionProps> => el.type === DocSubsection;

/** Walk elements as written in the page (through fragments and wrappers), not their rendered output. */
function walk(node: ReactNode, visit: (el: ReactElement) => boolean): void {
  Children.forEach(node, (c) => {
    if (!isValidElement<WithChildren>(c)) return;
    if (visit(c)) return;
    walk(c.props.children, visit);
  });
}

function tocOf(children: ReactNode): TocEntry[] {
  const out: TocEntry[] = [];
  walk(children, (el) => {
    if (!isSection(el)) return false;
    const subs: TocSub[] = [];
    walk(el.props.children, (s) => {
      if (!isSub(s)) return false;
      subs.push({ id: s.props.id, label: s.props.toc ?? s.props.title });
      return true;
    });
    out.push({ id: el.props.id, label: el.props.toc ?? el.props.title, subs });
    return true;
  });
  return out;
}

export function Doc({ title, date, authors, lead, facts, sources, children }: DocProps) {
  const brand = useBrand();
  const toc = tocOf(children);
  const first = toc[0]?.id ?? "";
  const [active, setActive] = useState(first);
  const [inBody, setInBody] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const phoneNav = useRef<HTMLDetailsElement>(null);
  const order = toc.flatMap((s) => [s.id, ...s.subs.map((x) => x.id)]);
  const orderKey = order.join("|");

  // Scroll-spy and reading progress. Reads layout only after hydration, so server and client markup match.
  useEffect(() => {
    const ids = orderKey ? orderKey.split("|") : [];
    let frame = 0;
    const update = () => {
      frame = 0;
      const offset = Math.min(260, Math.max(120, window.innerHeight * 0.28));
      const max = document.documentElement.scrollHeight - window.innerHeight;
      let cur: string | null = null;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= offset) cur = id;
        else break;
      }
      if (max > 0 && window.scrollY >= max - 4 && ids.length) cur = ids[ids.length - 1] ?? cur;
      setInBody(cur !== null);
      setActive(cur ?? ids[0] ?? "");
      const bar = progress.current;
      if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0})`;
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
  }, [orderKey]);

  // In-page links scroll smoothly, update the hash where the sandbox allows, and close the phone contents.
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
      if (phoneNav.current) phoneNav.current.open = false;
    };
    el.addEventListener("click", onClick);
    return () => el.removeEventListener("click", onClick);
  }, []);

  // Print every folded Details open, then put them back.
  useEffect(() => {
    let opened: HTMLDetailsElement[] = [];
    const before = () => {
      opened = Array.from(root.current?.querySelectorAll<HTMLDetailsElement>("details:not([open])") ?? []);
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

  const activeSection = toc.find((s) => s.id === active || s.subs.some((x) => x.id === active));
  const activeSub = activeSection?.subs.find((x) => x.id === active);
  const phoneLabel = inBody && activeSection ? (activeSub?.label ?? activeSection.label) : "Contents";

  const nav = (where: "rail" | "phone") => (
    <ol className={cn("doc-toc", where === "rail" ? "border-l border-zinc-200" : "")}>
      {toc.map((s) => {
        const on = s.id === activeSection?.id;
        return (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              aria-current={on && !activeSub ? "location" : undefined}
              className={cn(
                "relative block py-[7px] text-[14px] leading-snug no-underline transition-colors",
                where === "rail" ? "-ml-px border-l-2 pl-4" : "rounded-lg px-3",
                on
                  ? cn("font-medium text-zinc-950", where === "rail" ? "border-brand-500" : "bg-brand-50")
                  : cn("text-zinc-500 hover:text-zinc-950", where === "rail" ? "border-transparent" : ""),
              )}
            >
              {s.label}
            </a>
            {s.subs.length ? (
              <ol className={cn("mb-1.5", where === "rail" ? "pl-4" : "pl-3", !on && "hidden")}>
                {s.subs.map((x) => (
                  <li key={x.id}>
                    <a
                      href={`#${x.id}`}
                      aria-current={x.id === active ? "location" : undefined}
                      className={cn(
                        "block py-[5px] text-[13px] leading-snug no-underline transition-colors",
                        where === "rail" ? "pl-3" : "px-3",
                        x.id === active ? "font-medium text-zinc-950" : "text-zinc-500 hover:text-zinc-950",
                      )}
                    >
                      {x.label}
                    </a>
                  </li>
                ))}
              </ol>
            ) : null}
          </li>
        );
      })}
    </ol>
  );

  return (
    <div ref={root} id="top" data-art-format="doc" className="doc-root min-h-screen bg-white">
      <div ref={progress} aria-hidden data-doc-chrome className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left scale-x-0 bg-brand-500" />

      {toc.length ? (
        <details ref={phoneNav} data-doc-chrome className="group/nav sticky top-0 z-40 border-b border-zinc-200 bg-white/95 backdrop-blur-md open:bg-white lg:hidden [&_summary::-webkit-details-marker]:hidden">
          <summary className="gutter flex h-13 cursor-pointer list-none items-center gap-3">
            <Logo size="sm" />
            <span className="min-w-0 flex-1 truncate text-[14px] font-medium text-zinc-900">{phoneLabel}</span>
            <ChevronDown aria-hidden className="size-4 shrink-0 text-zinc-500 transition-transform group-open/nav:rotate-180" />
          </summary>
          <nav aria-label="Contents" className="gutter absolute inset-x-0 top-full max-h-[72vh] overflow-y-auto border-y border-zinc-200 bg-white pt-2 pb-4 shadow-[0_24px_48px_-24px_rgba(16,16,20,0.35)]">
            {nav("phone")}
          </nav>
        </details>
      ) : null}

      <div className="gutter">
        <div className="mx-auto grid w-full max-w-[1200px] lg:grid-cols-[208px_minmax(0,1fr)] lg:gap-16 xl:gap-20">
          {toc.length ? (
            <aside data-doc-chrome className="hidden lg:block">
              <div className="no-scrollbar sticky top-0 max-h-screen overflow-y-auto pt-12 pb-10">
                <a href="#top" className="mb-9 flex items-center gap-2.5 no-underline">
                  <Logo size="sm" />
                  <span className="text-[14px] font-semibold tracking-tight text-zinc-950">{brand.name}</span>
                </a>
                <nav aria-label="Contents">{nav("rail")}</nav>
              </div>
            </aside>
          ) : null}

          <div className="min-w-0 max-w-[880px]">
            <header className="pt-10 pb-2 lg:pt-[72px]">
              <div className={cn("mb-10 items-center gap-2.5", toc.length ? "hidden print:flex" : "flex")}>
                <Logo size="sm" />
                <span className="text-[14px] font-semibold tracking-tight text-zinc-950">{brand.name}</span>
              </div>
              <h1 className="doc-serif max-w-[24ch] text-[clamp(34px,4.6vw,52px)] leading-[1.06] font-[460] tracking-[-0.022em] text-balance text-zinc-950">{title}</h1>
              {date || authors?.length ? (
                <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-[14px] text-zinc-500">
                  {date ? <span>{date}</span> : null}
                  {date && authors?.length ? <span aria-hidden className="h-3.5 w-px bg-zinc-300 max-sm:hidden" /> : null}
                  {authors?.length ? <Owners names={authors} /> : null}
                </div>
              ) : null}
              {lead ? <div className="doc-lead mt-8 max-w-[62ch] text-pretty text-[19px] leading-[1.62] text-zinc-700 max-sm:text-[17.5px]">{lead}</div> : null}
              {facts?.length ? (
                <dl className={cn("mt-10 grid border-y border-zinc-200", facts.length === 3 ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-4")}>
                  {facts.map((f, i) => (
                    <div
                      key={f.label}
                      className={cn(
                        "flex flex-col-reverse justify-end gap-1.5 py-5 pr-4",
                        i > 0 && "sm:border-l sm:border-zinc-200 sm:pl-5",
                        facts.length !== 3 && i % 2 === 1 && "max-sm:border-l max-sm:border-zinc-200 max-sm:pl-4",
                        facts.length !== 3 && i >= 2 && "max-sm:border-t max-sm:border-zinc-200",
                      )}
                    >
                      <dt className="text-[13px] leading-snug text-zinc-500">{f.label}</dt>
                      <dd className="doc-serif text-[clamp(24px,2.6vw,32px)] leading-none font-[460] tracking-[-0.01em] text-zinc-950 tabular-nums">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </header>

            <main className="doc-main pt-14 pb-24 sm:pt-16">{children}</main>

            <footer className="flex flex-col gap-4 border-t border-zinc-200 py-9 text-[13px] text-zinc-500 sm:flex-row sm:items-start sm:justify-between">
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
            </footer>
          </div>
        </div>
      </div>
    </div>
  );
}
