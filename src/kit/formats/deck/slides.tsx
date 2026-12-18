// The slide layouts. Each one draws two ways from the same markup: plain classes for the flow (a phone, no JS),
// `deck:` classes for the 1280×720 canvas (the stage, the overview and print).
import type { CSSProperties, ReactNode } from "react";
import { Logo } from "../../report";
import { useBrand } from "../../brand-context";
import { cn } from "../../lib";

/** A figure on a `numbers` slide. */
export type DeckFigure = { value: string; label: string };

/** A point on a `list` slide: a short line, or a title with a sentence under it. */
export type DeckPoint = string | { title: string; body?: ReactNode };

type SlideBase = {
  /** The slide's #hash; defaults to its title, slugged. `#3` also works. */
  id?: string;
  /** What the slide says. On a statement it is the statement, on a quote the quote. */
  title: string;
  /** Speaker notes, shown with N while presenting. */
  notes?: ReactNode;
};

export type SlideProps = SlideBase &
  (
    | { layout?: "content"; children: ReactNode }
    | { layout: "title"; by?: string; children?: never }
    | { layout: "section"; children?: never }
    | { layout: "statement"; children?: ReactNode }
    | { layout: "numbers"; figures: DeckFigure[]; children?: never }
    | { layout: "list"; points: DeckPoint[]; children?: never }
    | { layout: "split"; visual: ReactNode; flip?: boolean; children?: ReactNode }
    | { layout: "quote"; by: string; role?: string; children?: never }
  );

/** One slide of a <Deck>. Its `layout` picks the look; see docs/deck.md. */
export function Slide(_props: SlideProps): ReactNode {
  return null;
}

export type SlideCtx = {
  n: number;
  total: number;
  id: string;
  /** The deck's section titles, and which one this slide sits in (-1 before the first). */
  sections: string[];
  section: number;
};

/** Long titles step down a size on the canvas so they keep to three lines. */
function sized(text: string, steps: [number, string][], last: string): string {
  for (const [max, cls] of steps) if (text.length <= max) return cls;
  return last;
}

const TITLE = "font-deck text-balance font-semibold tracking-[-0.032em] text-zinc-950";

function Foot({ ctx, onHero }: { ctx: SlideCtx; onHero?: boolean }) {
  const brand = useBrand();
  return (
    <div data-deck-foot aria-hidden className={cn("pointer-events-none absolute inset-x-[72px] bottom-[34px] items-center justify-between text-[15px]", onHero ? "text-hero-ink-muted" : "text-zinc-500")}>
      <span className="flex items-center gap-2.5">
        <Logo size="sm" />
        <span className="font-medium">{brand.name}</span>
      </span>
      <span className="tabular-nums">
        {ctx.n} / {ctx.total}
      </span>
    </div>
  );
}

function Agenda({ sections, current }: { sections: string[]; current: number }) {
  if (!sections.length) return null;
  return (
    <ol className="grid gap-0 text-[15px] deck:text-[19px]">
      {sections.map((s, i) => (
        <li
          key={s}
          aria-current={i === current ? "step" : undefined}
          className={cn(
            "grid grid-cols-[1.75em_minmax(0,1fr)] border-t border-hero-line py-2.5 leading-snug deck:py-3.5",
            current === -1 ? "text-hero-ink" : i === current ? "font-semibold text-hero-ink" : "text-hero-ink-muted",
          )}
        >
          <span className="tabular-nums opacity-70">{i + 1}</span>
          <span>{s}</span>
        </li>
      ))}
    </ol>
  );
}

function HeroBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0"
      style={{ background: "linear-gradient(155deg, rgb(255 255 255 / 0.09), transparent 42%), linear-gradient(200deg, transparent 50%, var(--color-hero-deep))" }}
    />
  );
}

/** The cover the <Deck> draws from its own props, and `layout="title"` for a closing slide. */
export function DeckCover({ title, date, by, ctx, heading }: { title: string; date?: string; by?: string; ctx: SlideCtx; heading: "h1" | "h2" }) {
  const brand = useBrand();
  const H = heading;
  return (
    <div className="bg-hero text-hero-ink deck:h-full">
      <HeroBackdrop />
      <div data-deck-inner className="relative flex flex-col pt-6 pb-12 deck:px-[72px] deck:pt-[52px] deck:pb-[60px]">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-3">
            <Logo />
            <span className="text-[16px] font-semibold tracking-tight deck:text-[19px]">{brand.name}</span>
          </span>
          {date ? <span className="text-[14px] text-hero-ink-muted tabular-nums deck:text-[18px]">{date}</span> : null}
        </div>
        <div
          className={cn(
            "mt-16 grid gap-10 deck:mt-0 deck:flex-1 deck:items-end",
            heading === "h1" && ctx.sections.length ? "deck:grid-cols-[minmax(0,1fr)_340px] deck:gap-20" : "",
          )}
        >
          <div>
            <H
              className={cn(
                "font-deck max-w-[16ch] text-[42px] leading-[0.98] font-semibold tracking-[-0.038em] text-balance sm:text-[60px] deck:leading-[0.95]",
                sized(title, [[28, "deck:text-[108px]"], [52, "deck:text-[92px]"]], "deck:max-w-[18ch] deck:text-[76px]"),
              )}
            >
              {title}
            </H>
            {by ? <p className="mt-6 text-[17px] text-hero-ink-muted deck:mt-8 deck:text-[23px]">{by}</p> : null}
          </div>
          {heading === "h1" ? <Agenda sections={ctx.sections} current={-1} /> : null}
        </div>
      </div>
    </div>
  );
}

function Section({ title, ctx }: { title: string; ctx: SlideCtx }) {
  const brand = useBrand();
  return (
    <div className="bg-hero text-hero-ink deck:h-full">
      <HeroBackdrop />
      <div data-deck-inner className="relative grid gap-10 py-12 deck:grid-cols-[minmax(0,1fr)_340px] deck:items-end deck:gap-20 deck:px-[72px] deck:pt-[52px] deck:pb-[60px]">
        <div className="flex flex-col deck:h-full">
          <span className="hidden items-center gap-2.5 text-[15px] font-medium text-hero-ink-muted deck:flex">
            <Logo size="sm" />
            {brand.name}
          </span>
          <h2
            className={cn(
              "font-deck mt-auto max-w-[13ch] text-[40px] leading-[0.98] font-semibold tracking-[-0.038em] text-balance sm:text-[54px] deck:leading-[0.94]",
              sized(title, [[24, "deck:text-[108px]"], [40, "deck:text-[92px]"]], "deck:max-w-[16ch] deck:text-[74px]"),
            )}
          >
            {title}
          </h2>
        </div>
        <div className="hidden deck:block">
          <Agenda sections={ctx.sections} current={ctx.section} />
        </div>
      </div>
    </div>
  );
}

function Statement({ title, children, ctx }: { title: string; children?: ReactNode; ctx: SlideCtx }) {
  return (
    <div className="bg-brand-50 deck:h-full">
      <div data-deck-inner className="flex flex-col justify-center py-14 deck:px-[96px] deck:pb-[80px]">
        <h2
          className={cn(
            "font-deck max-w-[21ch] text-[32px] leading-[1.04] font-semibold tracking-[-0.03em] text-balance text-brand-900 sm:text-[44px] deck:leading-[1.02]",
            sized(title, [[64, "deck:text-[72px]"], [100, "deck:text-[62px]"]], "deck:max-w-[26ch] deck:text-[52px]"),
          )}
        >
          {title}
        </h2>
        {children ? <div className="mt-6 max-w-[52ch] text-[17px] leading-relaxed text-zinc-700 deck:mt-10 deck:text-[25px] deck:leading-snug">{children}</div> : null}
      </div>
      <Foot ctx={ctx} />
    </div>
  );
}

function Header({ title }: { title: string }) {
  return (
    <h2 className={cn(TITLE, "max-w-[26ch] text-[28px] leading-[1.06] sm:text-[36px] deck:leading-[1.02]", sized(title, [[44, "deck:text-[56px]"], [72, "deck:text-[50px]"]], "deck:text-[44px]"))}>
      {title}
    </h2>
  );
}

/** Figures share one size: the largest at which the longest value still fits its column on the canvas. */
function figureSize(figures: DeckFigure[]): number {
  const n = Math.max(2, Math.min(4, figures.length));
  const col = (1136 - (n - 1) * 40) / n;
  const longest = Math.max(1, ...figures.map((f) => f.value.length));
  return Math.max(48, Math.min(112, Math.floor(col / (longest * 0.56))));
}

function Numbers({ title, figures, ctx }: { title: string; figures: DeckFigure[]; ctx: SlideCtx }) {
  const cols = figures.length >= 4 ? "md:grid-cols-4" : figures.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2";
  const longest = Math.max(1, ...figures.map((f) => f.value.length));
  const vars: CSSProperties & Record<`--${string}`, string> = { "--deck-fig": `${figureSize(figures)}px` };
  return (
    <div className="bg-white deck:h-full">
      <div data-deck-inner className="flex flex-col py-12 deck:px-[72px] deck:pt-[64px] deck:pb-[120px]">
        <Header title={title} />
        <dl style={vars} className={cn("mt-8 grid grid-cols-2 gap-x-5 gap-y-8 deck:mt-auto deck:gap-x-10", cols)}>
          {figures.map((f) => (
            <div key={f.label} className="flex flex-col border-t-[3px] border-brand-500 pt-4 deck:pt-6">
              <dd
                className={cn(
                  "font-deck order-1 leading-none font-semibold tracking-[-0.04em] whitespace-nowrap text-zinc-950 tabular-nums deck:text-[length:var(--deck-fig)]",
                  longest > 5 ? "text-[34px] sm:text-[48px]" : "text-[44px] sm:text-[56px]",
                )}
              >
                {f.value}
              </dd>
              <dt className="order-2 mt-2.5 max-w-[18ch] text-[15px] leading-snug text-zinc-600 deck:mt-5 deck:text-[21px]">{f.label}</dt>
            </div>
          ))}
        </dl>
      </div>
      <Foot ctx={ctx} />
    </div>
  );
}

function List({ title, points, ctx }: { title: string; points: DeckPoint[]; ctx: SlideCtx }) {
  return (
    <div className="bg-white deck:h-full">
      <div data-deck-inner className="grid gap-6 py-12 deck:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] deck:gap-16 deck:px-[72px] deck:pt-[64px] deck:pb-[96px]">
        <Header title={title} />
        <ul className="divide-y divide-zinc-200 border-y border-zinc-200 deck:self-center">
          {points.map((p, i) => {
            const t = typeof p === "string" ? p : p.title;
            const body = typeof p === "string" ? null : p.body;
            return (
              <li key={i} className="grid grid-cols-[14px_minmax(0,1fr)] gap-4 py-4 deck:gap-6 deck:py-[18px]">
                <span aria-hidden className="mt-[0.5em] size-2.5 rounded-[3px] bg-brand-500 deck:mt-[13px] deck:size-3.5" />
                <div>
                  <div className="text-[17px] leading-snug font-semibold tracking-[-0.01em] text-zinc-950 deck:text-[26px] deck:leading-tight">{t}</div>
                  {body ? <div className="mt-1 text-[15px] leading-relaxed text-zinc-600 deck:mt-1.5 deck:text-[19px] deck:leading-snug">{body}</div> : null}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      <Foot ctx={ctx} />
    </div>
  );
}

function Split({ title, visual, flip, children, ctx }: { title: string; visual: ReactNode; flip?: boolean; children?: ReactNode; ctx: SlideCtx }) {
  return (
    <div className="bg-white deck:h-full">
      <div data-deck-inner className="grid gap-8 py-12 deck:grid-cols-2 deck:gap-0 deck:py-0">
        <div className={cn("flex flex-col justify-center deck:px-[72px] deck:pt-[56px] deck:pb-[96px]", flip && "deck:order-2")}>
          <Header title={title} />
          {children ? (
            <div className="mt-5 space-y-3 text-[16px] leading-relaxed text-zinc-700 deck:mt-8 deck:space-y-4 deck:text-[22px] deck:leading-snug [&_strong]:font-semibold [&_strong]:text-zinc-950">
              {children}
            </div>
          ) : null}
        </div>
        <div className={cn("rounded-2xl bg-brand-50 p-5 deck:flex deck:min-h-0 deck:rounded-none deck:p-[56px]", flip && "deck:order-1")}>
          <div data-deck-body className="w-full deck:flex deck:min-h-0 deck:flex-1 deck:flex-col deck:justify-center deck:overflow-hidden">
            <div data-deck-fit>{visual}</div>
          </div>
        </div>
      </div>
      <Foot ctx={ctx} />
    </div>
  );
}

function Quote({ title, by, role, ctx }: { title: string; by: string; role?: string; ctx: SlideCtx }) {
  return (
    <div className="bg-white deck:h-full">
      <figure data-deck-inner className="relative flex flex-col justify-center py-14 deck:px-[120px] deck:pb-[84px]">
        <span aria-hidden className="font-deck block h-[0.5em] text-[120px] leading-[0.9] font-semibold text-brand-300 deck:h-[0.42em] deck:text-[260px]">
          “
        </span>
        <blockquote className="font-deck max-w-[26ch] text-[28px] leading-[1.12] font-medium tracking-[-0.022em] text-balance text-zinc-950 sm:text-[36px] deck:text-[58px] deck:leading-[1.08]">
          {title}
        </blockquote>
        <figcaption className="mt-6 flex flex-wrap items-baseline gap-x-3 text-[16px] deck:mt-10 deck:text-[22px]">
          <span className="font-semibold text-zinc-950">{by}</span>
          {role ? <span className="text-zinc-500">{role}</span> : null}
        </figcaption>
      </figure>
      <Foot ctx={ctx} />
    </div>
  );
}

function Content({ title, children, ctx }: { title: string; children: ReactNode; ctx: SlideCtx }) {
  return (
    <div className="bg-white deck:h-full">
      <div data-deck-inner className="flex flex-col py-12 deck:px-[72px] deck:pt-[60px] deck:pb-[84px]">
        <Header title={title} />
        <div data-deck-body className="mt-6 deck:mt-8 deck:min-h-0 deck:flex-1 deck:overflow-hidden">
          <div data-deck-fit>{children}</div>
        </div>
      </div>
      <Foot ctx={ctx} />
    </div>
  );
}

/** Draws one slide's layout from its props. */
export function DeckLayout({ props, ctx }: { props: SlideProps; ctx: SlideCtx }) {
  switch (props.layout) {
    case "title":
      return <DeckCover title={props.title} by={props.by} ctx={ctx} heading="h2" />;
    case "section":
      return <Section title={props.title} ctx={ctx} />;
    case "statement":
      return <Statement title={props.title} ctx={ctx}>{props.children}</Statement>;
    case "numbers":
      return <Numbers title={props.title} figures={props.figures} ctx={ctx} />;
    case "list":
      return <List title={props.title} points={props.points} ctx={ctx} />;
    case "split":
      return (
        <Split title={props.title} visual={props.visual} flip={props.flip} ctx={ctx}>
          {props.children}
        </Split>
      );
    case "quote":
      return <Quote title={props.title} by={props.by} role={props.role} ctx={ctx} />;
    default:
      return (
        <Content title={props.title} ctx={ctx}>
          {props.children}
        </Content>
      );
  }
}

/** A slide's #hash: its id, or its title slugged. */
export function slideSlug(s: string): string {
  return (
    s
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48)
      .replace(/-+$/, "") || "slide"
  );
}
