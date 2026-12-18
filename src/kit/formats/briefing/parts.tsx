// The briefing format's pieces: the lead's standfirst and figures, sections of short items, and the rail's
// boxes of asks. The root (./index.tsx) lays them out; each renders on its own too.
import { Children, Fragment, createContext, isValidElement, useContext, type ReactElement, type ReactNode } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { cn, initials } from "../../lib";

export type BriefingFigure = { value: string; label: string };
export type BriefingLink = { label: string; href: string };
export type BriefingTone = "good" | "warn" | "risk" | "brand";

type WithChildren = { children?: ReactNode };

/** Walk elements as written in the page (through fragments, arrays and wrappers), not their rendered output. */
export function walk(node: ReactNode, visit: (el: ReactElement) => boolean): void {
  Children.forEach(node, (c) => {
    if (!isValidElement<WithChildren>(c)) return;
    if (visit(c)) return;
    walk(c.props.children, visit);
  });
}

/** Top-level children with fragments opened, so a lead or rail inside a fragment is still found. */
export function flatten(node: ReactNode): ReactNode[] {
  const out: ReactNode[] = [];
  Children.forEach(node, (c) => {
    if (isValidElement<WithChildren>(c) && c.type === Fragment) out.push(...flatten(c.props.children));
    else if (c !== null && c !== undefined && typeof c !== "boolean") out.push(c);
  });
  return out;
}

// ── The lead ───────────────────────────────────────────────────────────────

export type BriefingLeadProps = {
  /** Two to four numbers that tell the story, set inline under the standfirst. */
  figures?: BriefingFigure[];
  /** The standfirst: two or three sentences. A string or one or two `<p>`. */
  children?: ReactNode;
};

/** The top story's body: the standfirst and its figures. The headline is the Briefing's `title`, set above it. */
export function BriefingLead({ figures, children }: BriefingLeadProps) {
  return (
    <div className="bf-lead">
      {children ? <div className="bf-standfirst">{typeof children === "string" ? <p>{children}</p> : children}</div> : null}
      {figures?.length ? (
        <dl className="bf-figures mt-7 flex flex-wrap items-baseline gap-x-7 gap-y-3 border-t border-zinc-300/80 pt-5">
          {figures.map((f) => (
            <div key={f.label} className="flex items-baseline gap-2">
              <dd className="bf-display text-[clamp(26px,2.4vw,32px)] leading-none font-[620] tracking-[-0.02em] text-zinc-950 tabular-nums">{f.value}</dd>
              <dt className="text-[14px] leading-tight text-zinc-500">{f.label}</dt>
            </div>
          ))}
        </dl>
      ) : null}
    </div>
  );
}

// ── Sections and items ─────────────────────────────────────────────────────

export type BriefingSectionProps = {
  /** The #hash that links here. */
  id: string;
  /** The project or person, short: it names the section in the index and gives the mark its letters. */
  title: string;
  /** What happened there, in a line, set after the title. */
  headline?: string;
  /** The mark beside the title: one to three letters, or a logo (an <img>). Defaults to the title's initials. */
  mark?: ReactNode;
  /** The item count shown and indexed; counted from the BriefingItems inside when left out. */
  count?: number;
  /** BriefingItems, and any kit block. */
  children: ReactNode;
};

export const countItems = (node: ReactNode): number => {
  let n = 0;
  walk(node, (el) => {
    if (el.type === BriefingItem) {
      n += 1;
      return true;
    }
    return false;
  });
  return n;
};

const hasTimes = (node: ReactNode): boolean => {
  let timed = false;
  walk(node, (el) => {
    if (el.type !== BriefingItem) return false;
    const p = el.props;
    if (typeof p === "object" && p !== null && "time" in p && p.time) timed = true;
    return true;
  });
  return timed;
};

/** The letters a section's mark shows, or null when the mark is a logo. */
export const markLetters = (title: string, mark: ReactNode): string | null =>
  typeof mark === "string" ? mark : mark === undefined || mark === null ? initials(title) : null;

/** A group of items: by project, person or day. */
export function BriefingSection({ id, title, headline, mark, count, children }: BriefingSectionProps) {
  const n = count ?? countItems(children);
  const letters = markLetters(title, mark);
  return (
    <section id={id} data-bf-section className={cn("bf-section", !hasTimes(children) && "bf-untimed")} aria-labelledby={`${id}-h`}>
      <header className="flex items-start gap-3.5 border-t-[1.5px] border-zinc-950 pt-4">
        <span
          aria-hidden
          className={cn(
            "bf-mark grid size-9 shrink-0 place-items-center overflow-hidden rounded-[10px] bg-brand-50 text-brand-800 ring-1 ring-brand-200/70 ring-inset",
            letters !== null && (letters.length > 2 ? "text-[12px]" : "text-[15px]"),
          )}
        >
          {letters ?? mark}
        </span>
        <h2 id={`${id}-h`} className="flex-1 pt-[5px] text-[clamp(18px,1.6vw,21px)] leading-[1.3] tracking-[-0.014em] text-balance text-zinc-950">
          <a href={`#${id}`} className="bf-h-link font-[650] text-zinc-950 no-underline">
            {title}
          </a>
          {headline ? <span className="font-normal text-zinc-500"> {headline}</span> : null}
        </h2>
        {n > 0 ? <span className="bf-count shrink-0 pt-[8px] text-[13px] text-zinc-400 tabular-nums">{n === 1 ? "1 item" : `${n} items`}</span> : null}
      </header>
      <div className="bf-items mt-1.5">{children}</div>
    </section>
  );
}

export type BriefingItemProps = {
  /** The first line, set bold: what happened, as a sentence. */
  title: ReactNode;
  /** When, short: "9:56a", "Tue", "Dec 4". */
  time?: string;
  /** A short label after the title: a sub-project, a person, a status. */
  tag?: string;
  /** A dot before the title: good (done, shipped), warn (watch it), risk (broken), brand (new). */
  tone?: BriefingTone;
  /** Makes the title a link. */
  href?: string;
  /** Small links after the detail: tasks, commits, pages. */
  links?: BriefingLink[];
  /** The #hash that links to this item. */
  id?: string;
  /** One to three lines of detail. */
  children?: ReactNode;
};

const TONE_DOT: Record<BriefingTone, string> = {
  good: "bg-emerald-500",
  warn: "bg-amber-500",
  risk: "bg-red-500",
  brand: "bf-dot-ring",
};
const TONE_NAME: Record<BriefingTone, string> = { good: "Done", warn: "Watch", risk: "Broken", brand: "New" };

/** One short item: a bold first line, a line or three of detail. */
export function BriefingItem({ title, time, tag, tone, href, links, id, children }: BriefingItemProps) {
  return (
    <div id={id} className="bf-item">
      <div className="bf-time">{time ? <time>{time}</time> : null}</div>
      <div className="min-w-0">
        <div className="bf-item-title">
          {tone ? (
            <span className={cn("bf-dot", TONE_DOT[tone])} role="img" aria-label={TONE_NAME[tone]} title={TONE_NAME[tone]} />
          ) : null}
          {href ? (
            <a href={href} className="bf-title-link">
              {title}
              <ArrowUpRight aria-hidden className="ml-0.5 inline size-3.5 align-[-1px] text-zinc-400" />
            </a>
          ) : (
            title
          )}
          {tag ? <span className="bf-tag">{tag}</span> : null}
        </div>
        {children || links?.length ? (
          <div className="bf-detail">
            {children}
            {links?.length ? (
              <span className={cn("bf-links", !children && "bf-links-alone")}>
                {links.map((l) => (
                  <a key={`${l.label}-${l.href}`} href={l.href}>
                    {l.label}
                  </a>
                ))}
              </span>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

// ── The rail: what needs the reader ────────────────────────────────────────

/** Everything inside sits in the rail: beside the lead and sections on a desktop, after the lead on a phone. */
export function BriefingRail({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

type AsksTone = "hero" | "plain";
const AsksToneContext = createContext<AsksTone>("plain");

export type BriefingAsksProps = {
  /** "Needs you", "Coming up", "Waiting on Dana". */
  title: string;
  /** hero: the brand's colour, for the one box that matters most; plain: white. Default hero. */
  tone?: AsksTone;
  /** The #hash that links here. */
  id?: string;
  /** The count after the title; counted from the BriefingAsks inside when left out. */
  count?: number;
  children: ReactNode;
};

const countAsks = (node: ReactNode): number => {
  let n = 0;
  walk(node, (el) => {
    if (el.type === BriefingAsk) {
      n += 1;
      return true;
    }
    return false;
  });
  return n;
};

/** A box of asks: what the reader has to answer, do or show up for. */
export function BriefingAsks({ title, tone = "hero", id, count, children }: BriefingAsksProps) {
  const n = count ?? countAsks(children);
  const hero = tone === "hero";
  return (
    <section
      id={id}
      data-bf-asks={tone}
      className={cn(
        "bf-asks relative overflow-hidden rounded-[20px] px-5 pt-5 pb-2 sm:px-6",
        hero ? "bg-hero text-hero-ink shadow-[0_18px_40px_-24px_var(--hero)]" : "bg-white text-zinc-950 ring-1 ring-zinc-200/90",
      )}
    >
      {hero ? (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: "radial-gradient(120% 70% at 100% 0%, rgb(255 255 255 / 0.12), transparent 60%), linear-gradient(170deg, transparent 40%, var(--color-hero-deep))" }}
        />
      ) : null}
      <div className="relative">
        <h2 className="flex items-center justify-between gap-3 text-[17px] leading-tight font-[650] tracking-[-0.012em]">
          {title}
          {n > 0 ? (
            <span
              className={cn(
                "grid h-6 min-w-6 place-items-center rounded-full px-2 text-[13px] font-semibold tabular-nums",
                hero ? "bg-hero-glass ring-1 ring-hero-line" : "bg-zinc-100 text-zinc-600",
              )}
            >
              {n}
            </span>
          ) : null}
        </h2>
        <div className="mt-3">
          <AsksToneContext.Provider value={tone}>{children}</AsksToneContext.Provider>
        </div>
      </div>
    </section>
  );
}

export type BriefingAskProps = {
  /** The ask, as a short line: "Send Priya the pricing note". */
  title: ReactNode;
  /** When it's due or happens: "Mon 8 AM", "Sun Dec 6". Set in a column before the title. */
  when?: string;
  /** The recommended answer, when there is one. */
  pick?: ReactNode;
  /** Makes the title a link. */
  href?: string;
  /** A line or two of context. */
  children?: ReactNode;
};

/** "Mon 8 AM" set as a small calendar stub: the first word over the rest. */
function AskWhen({ when, hero }: { when: string; hero: boolean }) {
  const cut = when.indexOf(" ");
  const top = cut > 0 ? when.slice(0, cut) : when;
  const rest = cut > 0 ? when.slice(cut + 1) : "";
  return (
    <div className={cn("bf-ask-date", hero ? "text-hero-ink" : "text-zinc-950")}>
      <span className="block">{top}</span>
      {rest ? <span className={cn("block font-medium", hero ? "text-hero-ink-muted" : "text-zinc-500")}>{rest}</span> : null}
    </div>
  );
}

/** One thing that needs the reader. */
export function BriefingAsk({ title, when, pick, href, children }: BriefingAskProps) {
  const tone = useContext(AsksToneContext);
  const hero = tone === "hero";
  return (
    <div className={cn("bf-ask py-3.5", when && "bf-ask-when", hero ? "border-hero-line" : "border-zinc-200/80")}>
      {when ? <AskWhen when={when} hero={hero} /> : null}
      <div className="min-w-0">
        <div className="text-[15px] leading-snug font-semibold tracking-[-0.006em]">
          {href ? (
            <a href={href} className={cn("no-underline hover:underline", hero ? "text-hero-ink hover:text-hero-ink" : "text-zinc-950 hover:text-zinc-950")}>
              {title}
            </a>
          ) : (
            title
          )}
        </div>
        {children ? <div className={cn("mt-1 text-[14px] leading-[1.55]", hero ? "text-hero-ink-muted" : "text-zinc-600")}>{children}</div> : null}
        {pick ? (
          <div
            className={cn(
              "mt-2.5 inline-flex max-w-full items-start gap-1.5 rounded-lg px-2.5 py-1 text-[13px] leading-snug font-medium",
              hero ? "bg-hero-glass ring-1 ring-hero-line" : "bg-brand-50 text-brand-800 ring-1 ring-brand-200/70",
            )}
          >
            <Check aria-hidden className="mt-[2px] size-3.5 shrink-0" />
            <span>
              <span className="sr-only">Recommended: </span>
              {pick}
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
