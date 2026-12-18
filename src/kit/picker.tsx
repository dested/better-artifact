// The format picker: the page's title drawn in every format, the recommended one first and large. A click
// posts the format to the `better-artifact pick` server, which prints it for the agent and exits.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Check, Sparkles } from "lucide-react";
import { useBrand } from "./brand-context";
import { cn } from "./lib";
import { Logo } from "./report";
import { PREVIEW_H, PREVIEW_W } from "./formats/preview";

export type PickerOption = {
  id: string;
  label: string;
  /** What this page would be in this format, from the agent; the format's own shape line when absent. */
  pitch: string;
  /** The format's Preview, rendered to static HTML at 1280×800. */
  preview: string;
  /** A showcase picker links each card to an example instead of reporting a pick. */
  href?: string;
};

export type PickerProps = {
  /** The title of the page being made. */
  page: string;
  /** The recommended option comes first in `options`. */
  recommend: string;
  why: string | null;
  options: PickerOption[];
  /** Where a pick is posted; null when the picker is a file with no server behind it. */
  endpoint: string | null;
};

type State = { kind: "open" } | { kind: "sending"; id: string } | { kind: "picked"; id: string } | { kind: "failed"; id: string };

/** A 1280×800 preview scaled to the width of its frame. */
function Thumb({ html, label, className }: { html: string; label: string; className?: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / PREVIEW_W);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const style: CSSProperties = { width: PREVIEW_W, height: PREVIEW_H, transform: `scale(${scale ?? 0.25})`, transformOrigin: "0 0" };
  return (
    <div
      ref={frame}
      role="img"
      aria-label={`${label} preview`}
      className={cn("relative aspect-[16/10] overflow-hidden bg-white [contain:strict]", className)}
    >
      <div aria-hidden inert className={cn("pointer-events-none absolute top-0 left-0 select-none", scale === null && "max-sm:opacity-0")} style={style} dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}

/** A card: a link in a showcase picker, a button that reports the pick otherwise. */
function Choice({ href, onPick, pressed, className, children }: { href?: string; onPick: () => void; pressed: boolean; className: string; children: ReactNode }) {
  if (href) {
    return (
      <a href={href} className={cn(className, "no-underline")}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" onClick={onPick} aria-pressed={pressed} className={className}>
      {children}
    </button>
  );
}

export function FormatPicker({ page, recommend, why, options, endpoint }: PickerProps) {
  const brand = useBrand();
  const [state, setState] = useState<State>({ kind: "open" });
  const first = options[0];
  const rest = options.slice(1);
  const chosen = state.kind === "open" ? null : state.id;
  const labelOf = (id: string) => options.find((o) => o.id === id)?.label ?? id;

  const pick = async (id: string) => {
    if (state.kind === "sending" || state.kind === "picked") return;
    if (!endpoint) return setState({ kind: "picked", id });
    setState({ kind: "sending", id });
    try {
      const res = await fetch(endpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ format: id }) });
      setState(res.ok ? { kind: "picked", id } : { kind: "failed", id });
    } catch {
      setState({ kind: "failed", id });
    }
  };

  if (!first) return null;

  return (
    <div data-art-picker className="min-h-screen bg-zinc-100/70 pb-28">
      <header className="gutter border-b border-zinc-200 bg-white">
        <div className="wrap flex h-16 items-center gap-3">
          <Logo size="sm" />
          <span className="shrink-0 text-[15px] font-semibold text-zinc-900">{brand.name}</span>
          <span aria-hidden className="text-zinc-300">/</span>
          <span className="truncate text-[15px] text-zinc-600">{page}</span>
        </div>
      </header>

      <main className="gutter">
        <div className="wrap pt-10 md:pt-14">
          <h1 className="text-[clamp(28px,3.6vw,40px)] leading-tight font-semibold tracking-[-0.025em] text-zinc-950">Which format</h1>

          <Choice
            href={first.href}
            onPick={() => void pick(first.id)}
            pressed={chosen === first.id}
            className={cn(
              "group mt-8 grid w-full cursor-pointer overflow-hidden rounded-3xl bg-white text-left shadow-[0_1px_2px_rgba(16,16,20,0.05),0_12px_32px_-16px_rgba(16,16,20,0.18)] ring-1 ring-zinc-200 transition outline-none hover:ring-2 hover:ring-brand-400 focus-visible:ring-2 focus-visible:ring-brand-500 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]",
              chosen === first.id && "ring-2 ring-brand-500",
            )}
          >
            <Thumb html={first.preview} label={first.label} className="border-zinc-200 max-lg:border-b lg:border-r" />
            <div className="flex flex-col p-7 md:p-9">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-[13px] font-semibold text-brand-700 ring-1 ring-brand-200 ring-inset">
                <Sparkles className="size-3.5" />
                Recommended
              </span>
              <span className="mt-5 text-[34px] leading-none font-semibold tracking-[-0.03em] text-zinc-950">{first.label}</span>
              <span className="mt-4 text-[16px] leading-relaxed text-zinc-700">{first.pitch}</span>
              {why ? <span className="mt-3 text-[15px] leading-relaxed text-zinc-500">{why}</span> : null}
              <span className="mt-auto pt-8">
                <span className="inline-flex h-11 items-center gap-2 rounded-xl bg-hero px-5 text-[15px] font-semibold text-hero-ink shadow-sm transition group-hover:brightness-110">
                  {chosen === first.id ? <Check className="size-4" /> : null}
                  {first.href ? `See the ${first.label}` : `Build it as ${/^[AEIOU]/.test(first.label) ? "an" : "a"} ${first.label}`}
                </span>
              </span>
            </div>
          </Choice>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {rest.map((o) => (
              <Choice
                key={o.id}
                href={o.href}
                onPick={() => void pick(o.id)}
                pressed={chosen === o.id}
                className={cn(
                  "group flex cursor-pointer flex-col overflow-hidden rounded-2xl bg-white text-left ring-1 ring-zinc-200 transition outline-none hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-16px_rgba(16,16,20,0.3)] hover:ring-2 hover:ring-brand-400 focus-visible:ring-2 focus-visible:ring-brand-500",
                  chosen === o.id && "ring-2 ring-brand-500",
                )}
              >
                <Thumb html={o.preview} label={o.label} className="border-b border-zinc-200" />
                <span className="flex flex-1 flex-col px-4 pt-3.5 pb-4">
                  <span className="flex items-center justify-between gap-2 text-[16px] font-semibold tracking-[-0.01em] text-zinc-950">
                    {o.label}
                    {chosen === o.id ? <Check className="size-4 text-brand-600" /> : null}
                  </span>
                  <span className="mt-1 text-[13.5px] leading-snug text-zinc-500">{o.pitch}</span>
                </span>
              </Choice>
            ))}
          </div>
        </div>
      </main>

      {state.kind !== "open" ? (
        <div role="status" className="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-200 bg-white/95 backdrop-blur-md">
          <div className="gutter">
            <div className="wrap flex min-h-16 items-center gap-3 py-3 text-[15px]">
              {state.kind === "failed" ? (
                <span className="text-red-700">
                  Claude isn't listening for a pick anymore. Tell it in the chat: <strong className="font-semibold">{labelOf(state.id)}</strong>
                </span>
              ) : (
                <>
                  <span className="grid size-7 place-items-center rounded-full bg-hero text-hero-ink">
                    <Check className="size-4" />
                  </span>
                  <span className="font-semibold text-zinc-950">{state.kind === "sending" ? `Sending ${labelOf(state.id)}…` : `${labelOf(state.id)} it is`}</span>
                  {state.kind === "picked" && endpoint ? <span className="text-zinc-500">You can close this tab</span> : null}
                </>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
