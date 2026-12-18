// The Pitch root: a slim sticky bar (logo, section links, the ask), the hero (the promise as the <h1>, the
// summary, one way in, and the product shot on a slab of the brand colour), the sections, and a footer.
import { Children, isValidElement, useEffect, useState, type ReactNode } from "react";
import { ArrowDown, CalendarDays } from "lucide-react";
import { useBrand } from "../../brand-context";
import { cn } from "../../lib";
import { Logo } from "../../report";
import { Path } from "../../ui";
import { pitchJump, pitchSlug } from "./model";
import { PitchAsk } from "./sections";

type Linkable = { id?: unknown; title?: unknown; nav?: unknown };
type NavItem = { id: string; label: string };

function navOf(children: ReactNode): NavItem[] {
  const out: NavItem[] = [];
  for (const c of Children.toArray(children)) {
    if (!isValidElement<Linkable>(c)) continue;
    const { id, title, nav } = c.props;
    if (typeof nav !== "string" || typeof title !== "string") continue;
    out.push({ id: typeof id === "string" ? id : pitchSlug(title), label: nav });
  }
  return out;
}

function askIdOf(children: ReactNode): string {
  for (const c of Children.toArray(children)) {
    if (isValidElement<Linkable>(c) && c.type === PitchAsk) return typeof c.props.id === "string" ? c.props.id : "ask";
  }
  return "ask";
}

export type PitchProps = {
  /** The product's name, in the bar beside the logo. */
  name: string;
  /** What it does for the reader, as one sentence: the page's <h1> and title. */
  promise: string;
  /** One or two sentences under the promise: how it keeps it. */
  summary?: ReactNode;
  /** As-of date, written out: "December 3, 2026". Shown in the footer. */
  date?: string;
  /** Where it stands, short, beside the buttons: "On the App Store December 19". */
  status?: string;
  /** The product shot on the brand slab: one or two PitchPhone, or a PitchBrowser. */
  visual?: ReactNode;
  /** The button in the bar and the hero that jumps to the ask. */
  cta?: string;
  /** Footer: full Windows paths or URLs of the sources. */
  sources?: (string | ReactNode)[];
  children: ReactNode;
};

export function Pitch({ name, promise, summary, date, status, visual, cta = "Let's talk", sources, children }: PitchProps) {
  const brand = useBrand();
  const nav = navOf(children);
  const askId = askIdOf(children);
  const first = nav[0];
  const [active, setActive] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  // The ask is tracked too, so no link stays lit once the reader reaches it.
  const navKey = [...nav.map((n) => n.id), askId].join("|");

  useEffect(() => {
    const ids = navKey.split("|").filter(Boolean);
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => el !== null);
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
      const line = window.innerHeight * 0.35;
      let current: string | null = null;
      for (const el of els) if (el.getBoundingClientRect().top <= line) current = el.id;
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [navKey]);

  return (
    <div data-art-format="pitch" className="flex min-h-screen flex-col bg-white text-zinc-950">
      <header
        data-pitch-bar
        className={cn(
          "gutter sticky top-0 z-40 border-b bg-white/85 backdrop-blur-lg transition-[border-color,box-shadow]",
          scrolled ? "border-zinc-200/80 shadow-[0_10px_30px_-20px_rgba(20,10,30,0.35)]" : "border-transparent",
        )}
        style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
      >
        <div className="wrap flex h-16 items-center justify-between gap-6">
          <a href="#top" onClick={(e) => pitchJump(e, "top")} className="flex shrink-0 items-center gap-2.5 text-zinc-950 no-underline hover:text-zinc-950">
            <Logo size="sm" />
            <span className="font-pitch text-[16px] font-semibold tracking-[-0.02em]">{name}</span>
          </a>
          {nav.length ? (
            <nav aria-label="Sections" className="hidden items-center gap-1 md:flex">
              {nav.map((n) => (
                <a
                  key={n.id}
                  href={`#${n.id}`}
                  onClick={(e) => pitchJump(e, n.id)}
                  aria-current={active === n.id ? "true" : undefined}
                  className="rounded-full px-3.5 py-1.5 text-[14px] font-medium text-zinc-600 no-underline transition-colors hover:bg-zinc-100 hover:text-zinc-950 aria-[current]:bg-zinc-100 aria-[current]:text-zinc-950"
                >
                  {n.label}
                </a>
              ))}
            </nav>
          ) : null}
          <a href={`#${askId}`} onClick={(e) => pitchJump(e, askId)} className="pitch-button h-10 px-5 text-[14px]">
            {cta}
          </a>
        </div>
      </header>

      <section id="top" data-pitch-hero className="gutter relative scroll-mt-16 overflow-hidden">
        <div className={cn("wrap grid items-center gap-12 pt-10 md:pt-14", visual ? "pb-0 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] lg:gap-10 lg:pb-10" : "pb-16 md:pb-24")}>
          <div className={cn(!visual && "mx-auto max-w-4xl text-center")}>
            <h1 className={cn("font-pitch text-balance text-[clamp(40px,6.4vw,82px)] leading-[0.98] font-semibold tracking-[-0.045em]", visual ? "max-w-[13ch]" : "mx-auto max-w-[16ch]")}>
              {promise}
            </h1>
            {summary ? (
              <p className={cn("mt-7 max-w-[46ch] text-pretty text-[17.5px] leading-[1.6] text-zinc-600 md:text-[19px]", !visual && "mx-auto")}>{summary}</p>
            ) : null}
            <div className={cn("mt-9 flex flex-wrap items-center gap-3", !visual && "justify-center")}>
              <a href={`#${askId}`} onClick={(e) => pitchJump(e, askId)} className="pitch-button h-[52px] px-7 text-[16px]">
                {cta}
              </a>
              {first ? (
                <a href={`#${first.id}`} onClick={(e) => pitchJump(e, first.id)} className="pitch-button-quiet h-[52px] px-6 text-[16px]">
                  {first.label}
                  <ArrowDown className="size-4" />
                </a>
              ) : null}
            </div>
            {status ? (
              <div className={cn("mt-8 flex items-center gap-2.5 text-[14.5px] font-medium text-zinc-700", !visual && "justify-center")}>
                <span className="grid size-7 place-items-center rounded-full bg-brand-50 text-brand-700 ring-1 ring-brand-100 ring-inset">
                  <CalendarDays className="size-3.5" />
                </span>
                {status}
              </div>
            ) : null}
          </div>
          {visual ? (
            <div data-pitch-slab className="relative">
              <div data-pitch-stage className="relative flex items-end justify-center">
                {visual}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <main className="flex-1">{children}</main>

      <footer className="gutter border-t border-zinc-200 bg-white">
        <div className="wrap flex flex-col gap-4 py-9 text-sm text-zinc-500 md:flex-row md:items-start md:justify-between">
          <div className="flex items-center gap-2.5">
            <Logo size="sm" />
            <span className="font-pitch font-semibold tracking-[-0.01em] text-zinc-800">{name}</span>
            {brand.name !== name ? <span>{brand.name}</span> : null}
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
  );
}
