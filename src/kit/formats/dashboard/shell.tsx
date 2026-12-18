// The dashboard's frame: the slim top bar, the 12-column grid, sections, the plain tile and the note tile.
import { Children, createContext, isValidElement, useContext, useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { AlertTriangle, CheckCircle2, OctagonAlert } from "lucide-react";
import { useBrand } from "../../brand-context";
import { cn } from "../../lib";
import { Logo } from "../../report";
import { Path } from "../../ui";
import { DashboardStatus, spanClass, type TileSpan, type TileTone } from "./parts";

export type DashboardProps = {
  /** What the board is about: "Launch week", "Ad spend, November". */
  title: string;
  /** As of when, written out: "December 6, 2026, 6:00 PM". */
  date?: string;
  /** One overall state for the top bar. */
  status?: { tone: TileTone; label: string };
  /** Footer: full Windows paths or URLs of the sources. */
  sources?: (string | ReactNode)[];
  children: ReactNode;
};

const GRID = "grid grid-cols-2 gap-2.5 md:grid-cols-6 lg:grid-cols-12 lg:gap-3";
const Level = createContext<2 | 3>(2);

function jump(e: MouseEvent<HTMLAnchorElement>, id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  e.preventDefault();
  el.scrollIntoView({ behavior: "smooth", block: "start" });
  try {
    history.replaceState(null, "", `#${id}`);
  } catch {
    /* sandboxed: the page still scrolls */
  }
}

export function Dashboard({ title, date, status, sources, children }: DashboardProps) {
  const brand = useBrand();
  const sections = Children.toArray(children).flatMap((c) =>
    isValidElement<DashboardSectionProps>(c) && c.type === DashboardSection ? [{ id: c.props.id, title: c.props.title }] : [],
  );
  const [active, setActive] = useState(sections[0]?.id ?? "");
  const ids = sections.map((s) => s.id).join("|");

  // Mark the section in view in the bar.
  useEffect(() => {
    if (!ids) return;
    const els = ids.split("|").flatMap((id) => {
      const el = document.getElementById(id);
      return el ? [el] : [];
    });
    const io = new IntersectionObserver(
      (entries) => {
        const seen = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (seen) setActive(seen.target.id);
      },
      { rootMargin: "-80px 0px -55% 0px" },
    );
    for (const el of els) io.observe(el);
    return () => io.disconnect();
  }, [ids]);

  const links = sections.length ? (
    <nav aria-label="Sections" data-dash-jump className="no-scrollbar flex gap-1 overflow-x-auto">
      {sections.map((s) => (
        <a
          key={s.id}
          href={`#${s.id}`}
          onClick={(e) => jump(e, s.id)}
          aria-current={active === s.id ? "true" : undefined}
          className="flex h-8 shrink-0 items-center rounded-lg px-3 text-[13.5px] font-medium text-zinc-500 no-underline transition-colors hover:bg-zinc-100 hover:text-zinc-900 aria-[current]:bg-zinc-900 aria-[current]:text-white"
        >
          {s.title}
        </a>
      ))}
    </nav>
  ) : null;

  return (
    <div data-art-format="dashboard" className="flex min-h-screen flex-col">
      <header
        data-dash-bar
        className="sticky top-0 z-30 border-b border-[var(--dash-line)] bg-white/92 backdrop-blur-md"
        style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
      >
        <div className="mx-auto flex max-w-[1480px] flex-wrap items-center gap-x-5 gap-y-2 px-3 py-2.5 sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <Logo size="sm" />
            <span className="hidden shrink-0 text-[14px] font-medium text-zinc-500 sm:inline">{brand.name}</span>
            <span aria-hidden className="hidden text-[18px] font-light text-zinc-300 sm:inline">/</span>
            <h1 className="min-w-0 text-[16px] max-sm:line-clamp-2 sm:truncate leading-tight font-semibold tracking-[-0.015em] text-zinc-950 sm:text-[17px]">{title}</h1>
            {links ? <div className="ml-3 hidden xl:block">{links}</div> : null}
          </div>
          <div className="flex shrink-0 items-center gap-3">
            {status ? <DashboardStatus tone={status.tone}>{status.label}</DashboardStatus> : null}
            {date ? <span className="dash-num hidden font-dash-mono text-[12px] text-zinc-500 sm:inline">{date}</span> : null}
          </div>
          {links ? <div className="-mx-1 w-full xl:hidden">{links}</div> : null}
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1480px] flex-1 px-3 pt-3 pb-8 sm:px-6 sm:pt-5">
        {date ? <div className="dash-num mb-2.5 font-dash-mono text-[12px] text-zinc-500 sm:hidden">{date}</div> : null}
        {sections.length ? <div className="space-y-7">{children}</div> : <div className={GRID}>{children}</div>}
      </main>

      <footer className="border-t border-[var(--dash-line)]">
        <div className="mx-auto flex max-w-[1480px] flex-col gap-3 px-3 py-5 text-[12.5px] text-zinc-500 sm:px-6 md:flex-row md:items-start md:justify-between">
          <div className="flex items-center gap-2.5">
            <Logo size="sm" />
            <span className="font-medium text-zinc-700">{brand.name}</span>
            {date ? <span className="dash-num font-dash-mono text-[12px]">{date}</span> : null}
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
  );
}

export type DashboardSectionProps = { id: string; title: string; children: ReactNode };

/** A heading and its own row of tiles. Its id is the #hash the top bar links to. */
export function DashboardSection({ id, title, children }: DashboardSectionProps) {
  return (
    <section id={id} data-dash-section aria-labelledby={`${id}-h`}>
      <div className="mb-2.5 flex items-center gap-3">
        <h2 id={`${id}-h`} className="shrink-0 text-[15px] font-semibold tracking-[-0.01em] text-zinc-900">
          {title}
        </h2>
        <span aria-hidden className="h-px flex-1 bg-[var(--dash-line)]" />
      </div>
      <Level.Provider value={3}>
        <div className={GRID}>{children}</div>
      </Level.Provider>
    </section>
  );
}

export type TileProps = {
  /** The one label the tile needs, sentence case: "Ad spend", "On staging". */
  title?: string;
  /** Desktop columns of 12. */
  span?: TileSpan;
  /** Phone columns of 2: KPI tiles default to 1 (two-up), the rest to 2. */
  phone?: 1 | 2;
  /** Makes the tile linkable as #id. */
  id?: string;
  /** A state for the tile's header. */
  status?: { tone: TileTone; label: string };
  /** A short value at the top right: a date, a count, a total. */
  meta?: ReactNode;
  className?: string;
  children?: ReactNode;
};

/** A plain tile: a title, then any block (Checklist, DataTable, Meter…) or markup. */
export function Tile({ title, span = 4, phone = 2, id, status, meta, className, children }: TileProps) {
  const level = useContext(Level);
  const H = level === 3 ? "h3" : "h2";
  return (
    <section id={id} data-dash-tile className={cn("@container flex flex-col rounded-[14px] bg-white p-4 ring-1 ring-[var(--dash-line)] lg:p-[18px]", spanClass(span, phone), className)}>
      {title || status || meta ? (
        <div className="mb-3 flex min-h-6 flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
          {title ? <H className="min-w-[7.5rem] flex-1 pt-0.5 text-[13.5px] leading-snug font-medium text-zinc-600">{title}</H> : <span />}
          {status || meta ? (
            <div className="flex shrink-0 items-center gap-2">
              {meta ? <span className="dash-num pt-0.5 font-dash-mono text-[11.5px] text-zinc-400">{meta}</span> : null}
              {status ? <DashboardStatus tone={status.tone}>{status.label}</DashboardStatus> : null}
            </div>
          ) : null}
        </div>
      ) : null}
      <div className="flex flex-1 flex-col">{children}</div>
    </section>
  );
}

const NOTE: Record<"brand" | "warn" | "risk" | "good" | "plain", string> = {
  brand: "bg-hero text-hero-ink",
  warn: "bg-amber-50 text-amber-950 ring-1 ring-amber-200/80 ring-inset",
  risk: "bg-red-50 text-red-950 ring-1 ring-red-200/80 ring-inset",
  good: "bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200/80 ring-inset",
  plain: "bg-white text-zinc-950 ring-1 ring-[var(--dash-line)] ring-inset",
};

/** The one or two sentences that matter most, set large. Brand tone is the board's one dark accent: use it once. */
export function TileNote({ tone = "brand", span = 6, phone = 2, id, children }: { tone?: keyof typeof NOTE; span?: TileSpan; phone?: 1 | 2; id?: string; children: ReactNode }) {
  const Icon = tone === "warn" ? AlertTriangle : tone === "risk" ? OctagonAlert : tone === "good" ? CheckCircle2 : null;
  return (
    <section id={id} data-dash-tile data-dash-print-color className={cn("@container flex rounded-[14px] p-5 lg:p-6", NOTE[tone], spanClass(span, phone))}>
      <div className="flex gap-3.5 self-center">
        {Icon ? (
          <Icon
            aria-hidden
            className={cn("mt-1 size-5 shrink-0 @lg:size-6", tone === "warn" ? "text-amber-600" : tone === "risk" ? "text-red-600" : "text-emerald-600")}
          />
        ) : null}
        <p className="text-[18px] leading-[1.28] font-medium tracking-[-0.02em] text-balance @lg:text-[21px] @xl:text-[25px] @3xl:text-[29px] [&_b]:font-semibold [&_strong]:font-semibold">
          {children}
        </p>
      </div>
    </section>
  );
}
