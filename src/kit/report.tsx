// The page shell: a hero band in the project's colour with its logo, sticky tabs, and a footer.
import { Children, isValidElement, useEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import * as RTabs from "@radix-ui/react-tabs";
import { useBrand } from "./brand-context";
import { cn, initials } from "./lib";
import { Path } from "./ui";

export type HeroStat = { label: string; value: string };

export function Logo({ size = "md" }: { size?: "sm" | "md" }) {
  const brand = useBrand();
  const box = size === "sm" ? "size-6 rounded-md" : "size-10 rounded-xl";
  const raster = brand.logo !== null && !brand.logo.startsWith("data:image/svg");
  return (
    <span className={cn("grid shrink-0 place-items-center overflow-hidden bg-white shadow-sm ring-1 ring-black/5", box)}>
      {brand.logo ? (
        <img src={brand.logo} alt={`${brand.name} logo`} className={cn("size-full", raster ? "object-cover" : size === "sm" ? "object-contain p-0.5" : "object-contain p-1.5")} />
      ) : (
        <span className={cn("font-semibold tracking-tight text-brand-700", size === "sm" ? "text-[10px]" : "text-sm")}>{initials(brand.name)}</span>
      )}
    </span>
  );
}

export type ReportProps = {
  /** The finding, not the topic. */
  title: string;
  /** One or two sentences: what's true and what the reader does about it. */
  summary?: ReactNode;
  /** As-of date, written out: "November 30, 2026". */
  date?: string;
  /** Two to four headline figures, shown on the hero beside the title. */
  stats?: HeroStat[];
  /** Footer: full Windows paths or URLs of the sources. */
  sources?: (string | ReactNode)[];
  children: ReactNode;
};

export function Report({ title, summary, date, stats, sources, children }: ReportProps) {
  const brand = useBrand();
  const hasTabs = Children.toArray(children).some((c) => isValidElement(c) && c.type === Tabs);
  const statCols = stats?.length === 3 ? "grid-cols-3" : "grid-cols-2";
  return (
    <div data-art-format="report" className="flex min-h-screen flex-col bg-white">
      <header
        data-art-hero
        className="gutter relative overflow-hidden bg-hero text-hero-ink"
        style={{ marginTop: "calc(-1 * env(safe-area-inset-top, 0px))", paddingTop: "env(safe-area-inset-top, 0px)" }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(110% 140% at 0% 0%, rgb(255 255 255 / 0.13), transparent 58%), linear-gradient(160deg, transparent 35%, var(--color-hero-deep))",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: "linear-gradient(var(--hero-grid) 1px, transparent 1px), linear-gradient(90deg, var(--hero-grid) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            backgroundPosition: "-1px -1px",
            maskImage: "radial-gradient(75% 95% at 88% 0%, black 10%, transparent 72%)",
            WebkitMaskImage: "radial-gradient(75% 95% at 88% 0%, black 10%, transparent 72%)",
          }}
        />
        <div className="wrap relative">
          <div className="flex items-center justify-between gap-4 pt-5 pb-2">
            <div className="flex items-center gap-3">
              <Logo />
              <span className="text-[15px] font-semibold tracking-tight">{brand.name}</span>
            </div>
            {date ? <span className="text-sm text-hero-ink-muted">{date}</span> : null}
          </div>
          <div className={cn("grid gap-8 pt-10 pb-12 md:pt-14 md:pb-14", stats?.length ? "lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-end lg:gap-14" : "")}>
            <div>
              <h1 className="max-w-[22ch] text-balance text-[clamp(30px,4.3vw,50px)] leading-[1.06] font-semibold tracking-[-0.028em]">{title}</h1>
              {summary ? <p className="mt-5 max-w-[62ch] text-pretty text-[16.5px] leading-relaxed text-hero-ink-muted md:text-lg">{summary}</p> : null}
            </div>
            {stats?.length ? (
              <dl className={cn("grid gap-3", statCols)}>
                {stats.map((s) => (
                  <div key={s.label} className="rounded-2xl bg-hero-glass px-4 py-4 ring-1 ring-hero-line backdrop-blur-sm">
                    <dd className="text-[clamp(22px,2.6vw,30px)] leading-none font-semibold tracking-tight tabular-nums">{s.value}</dd>
                    <dt className="mt-2 text-[13px] leading-snug text-hero-ink-muted">{s.label}</dt>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>
        </div>
      </header>

      <div className="flex-1">
        {hasTabs ? (
          children
        ) : (
          <main className="gutter">
            <div className="wrap py-10 md:py-12">{children}</div>
          </main>
        )}
      </div>

      <footer className="gutter border-t border-zinc-200 bg-zinc-50/70">
        <div className="wrap flex flex-col gap-4 py-8 text-sm text-zinc-500 md:flex-row md:items-start md:justify-between">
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
  );
}

export type TabProps = { id: string; label: string; count?: number; children: ReactNode };

/** A tab of a <Tabs>. Its id becomes the page's #hash, so a tab can be linked. */
export function Tab(_props: TabProps): ReactNode {
  return null;
}

export function Tabs({ children }: { children: ReactNode }) {
  const tabs = Children.toArray(children).filter((c): c is ReactElement<TabProps> => isValidElement(c) && c.type === Tab);
  const ids = tabs.map((t) => t.props.id);
  const [value, setValue] = useState(ids[0] ?? "");
  const bar = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const idKey = ids.join("|");

  // Keep the active tab in view when the strip scrolls sideways (phones).
  useEffect(() => {
    const el = strip.current;
    const active = el?.querySelector<HTMLElement>('[role="tab"][data-state="active"]');
    if (!el || !active) return;
    const left = active.offsetLeft - 24;
    const right = active.offsetLeft + active.offsetWidth + 24 - el.clientWidth;
    if (el.scrollLeft > left) el.scrollTo({ left: Math.max(0, left) });
    else if (el.scrollLeft < right) el.scrollTo({ left: right });
  }, [value]);

  useEffect(() => {
    const known = idKey.split("|");
    const sync = () => {
      const h = decodeURIComponent(window.location.hash.slice(1));
      if (known.includes(h)) setValue(h);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [idKey]);

  const change = (v: string) => {
    setValue(v);
    try {
      history.replaceState(null, "", `#${v}`);
    } catch {
      /* sandboxed: the tab still switches */
    }
    const el = bar.current;
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY;
      if (window.scrollY > top) window.scrollTo({ top });
    }
  };

  return (
    <RTabs.Root value={value} onValueChange={change}>
      <div
        ref={bar}
        data-art-tabbar
        className="gutter sticky top-[env(safe-area-inset-top,0px)] z-30 border-b border-zinc-200 bg-white/90 py-3 shadow-[0_8px_18px_-14px_rgba(16,16,20,0.25)] backdrop-blur-md"
      >
        <div className="wrap">
          <div ref={strip} className="no-scrollbar -my-1 overflow-x-auto py-1 max-sm:[mask-image:linear-gradient(to_right,black_82%,transparent)]">
            <RTabs.List aria-label="Sections" className="flex w-max gap-1 rounded-2xl bg-zinc-100 p-1.5 ring-1 ring-zinc-200/80 ring-inset">
              {tabs.map((t) => (
                <RTabs.Trigger
                  key={t.props.id}
                  value={t.props.id}
                  className="group flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-xl px-4 text-[15px] font-semibold tracking-[-0.01em] text-zinc-600 transition-all outline-none hover:bg-white/80 hover:text-zinc-950 focus-visible:ring-2 focus-visible:ring-brand-500 data-[state=active]:bg-hero data-[state=active]:text-hero-ink data-[state=active]:shadow-[0_1px_2px_rgba(0,0,0,0.14),0_6px_14px_-6px_var(--hero)] max-sm:h-9 max-sm:px-3 max-sm:text-[14px]"
                >
                  {t.props.label}
                  {t.props.count !== undefined ? (
                    <span className="rounded-full bg-zinc-200/90 px-2 py-px text-[12px] font-semibold tabular-nums text-zinc-600 group-data-[state=active]:bg-hero-glass group-data-[state=active]:text-hero-ink">
                      {t.props.count}
                    </span>
                  ) : null}
                </RTabs.Trigger>
              ))}
            </RTabs.List>
          </div>
        </div>
      </div>
      {tabs.map((t) => (
        <RTabs.Content key={t.props.id} value={t.props.id} forceMount data-art-panel className="gutter outline-none data-[state=inactive]:hidden">
          <div className="wrap py-10 md:py-12">{t.props.children}</div>
        </RTabs.Content>
      ))}
    </RTabs.Root>
  );
}
