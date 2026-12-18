// The sections of a pitch. Each takes `title` (its heading, stating the point), an optional `id` (the
// #hash; defaults to the title slugged) and an optional `nav` (its short name in the top bar).
import { Children, isValidElement, useState, type ReactElement, type ReactNode } from "react";
import { Check, Copy, type LucideIcon } from "lucide-react";
import { cn, copyText } from "../../lib";
import { Avatar } from "../../ui";
import { pitchSlug } from "./model";

export type PitchSectionProps = {
  /** The heading: the section's point, as a short sentence. */
  title: string;
  /** The #hash. Defaults to the title, slugged. */
  id?: string;
  /** The section's short name in the top bar. Leave out to keep it out of the bar. */
  nav?: string;
  /** "tint" sets the section on a wash of the brand colour, to break up a long page. */
  tone?: "plain" | "tint";
  children?: ReactNode;
};

function Heading({ children, center }: { children: ReactNode; center?: boolean }) {
  return (
    <h2 className={cn("font-pitch max-w-[20ch] text-balance text-[clamp(32px,4.4vw,54px)] leading-[1.03] font-semibold tracking-[-0.04em] text-zinc-950", center && "mx-auto text-center")}>
      {children}
    </h2>
  );
}

function Shell({ id, title, tone = "plain", center, children, bodyClass }: PitchSectionProps & { center?: boolean; bodyClass?: string }) {
  return (
    <section id={id ?? pitchSlug(title)} data-pitch-section data-tone={tone} className="gutter scroll-mt-16 py-20 md:py-28">
      <div className="wrap">
        <Heading center={center}>{title}</Heading>
        <div className={cn("mt-10 md:mt-14", bodyClass)}>{children}</div>
      </div>
    </section>
  );
}

/** A section for any blocks (Points, Steps, Callout, DataTable…) under a pitch-sized heading. */
export function PitchSection(props: PitchSectionProps) {
  return <Shell {...props} />;
}

// ── The product, shown ─────────────────────────────────────────────────────

/** A row of product shots (PitchPhone with a `label`, or a PitchBrowser) on a brand-coloured stage. */
export function PitchVisual({ children, ...props }: Omit<PitchSectionProps, "tone"> & { children: ReactNode }) {
  const count = Children.toArray(children).length;
  return (
    <section id={props.id ?? pitchSlug(props.title)} data-pitch-section data-pitch-showcase className="gutter relative scroll-mt-16 overflow-hidden py-20 md:py-28">
      <div className="wrap relative">
        <Heading center>{props.title}</Heading>
        <div
          data-pitch-row
          data-count={count}
          className="no-scrollbar mt-12 flex snap-x snap-mandatory items-start gap-6 overflow-x-auto max-md:-mx-[max(5vw,16px)] max-md:px-[max(5vw,16px)] max-md:pb-4 md:mt-16 md:justify-center md:gap-[clamp(24px,4vw,64px)] md:overflow-visible"
        >
          {children}
        </div>
      </div>
    </section>
  );
}

// ── Features ───────────────────────────────────────────────────────────────

export type PitchFeatureProps = { icon?: LucideIcon; title: string; children?: ReactNode };

/** One thing it does: an icon, a short name, a line or two. */
export function PitchFeature({ icon: Icon, title, children }: PitchFeatureProps) {
  return (
    <div className="flex gap-4 bg-white p-6 sm:block sm:p-8">
      {Icon ? (
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-hero text-hero-ink shadow-[0_10px_20px_-12px_var(--hero)] sm:size-12">
          <Icon className="size-[21px]" strokeWidth={1.8} />
        </span>
      ) : null}
      <div>
        <h3 className={cn("font-pitch text-[19px] leading-snug font-semibold tracking-[-0.025em] text-zinc-950 max-sm:pt-2 sm:text-[20px]", Icon && "sm:mt-6")}>{title}</h3>
        {children ? <div className="mt-2 max-w-[38ch] text-[15.5px] leading-relaxed text-zinc-600">{children}</div> : null}
      </div>
    </div>
  );
}

/** What it does: three to six PitchFeature in a ruled grid. */
export function PitchFeatures({ children, ...props }: PitchSectionProps & { children: ReactNode }) {
  const n = Children.toArray(children).length;
  return (
    <Shell {...props}>
      <div
        className={cn(
          "grid gap-px overflow-hidden rounded-[28px] bg-zinc-200/80 ring-1 ring-zinc-200/80",
          n === 4 ? "sm:grid-cols-2" : n === 2 ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3",
        )}
      >
        {children}
      </div>
    </Shell>
  );
}

// ── How it works ───────────────────────────────────────────────────────────

export type PitchStepProps = {
  title: string;
  /** A PitchPhone or PitchBrowser, shown cropped in a tile above the step. */
  visual?: ReactNode;
  children?: ReactNode;
};

/** One step of a PitchHow. */
export function PitchStep(_props: PitchStepProps): ReactNode {
  return null;
}

/** How it works: three (or four) PitchStep, in order, each with an optional product shot. */
export function PitchHow({ children, ...props }: PitchSectionProps & { children: ReactNode }) {
  const steps = Children.toArray(children).filter((c): c is ReactElement<PitchStepProps> => isValidElement(c) && c.type === PitchStep);
  return (
    <Shell {...props}>
      <ol className={cn("grid gap-x-8 gap-y-14 md:grid-cols-2", steps.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3")}>
        {steps.map((s, i) => (
          <li key={i} className="flex flex-col">
            {s.props.visual ? (
              <div data-pitch-tile aria-hidden={false} className="relative mb-8 aspect-[5/4.4] overflow-hidden rounded-[28px]">
                <div className="absolute top-[11%] left-1/2 w-[58%] -translate-x-1/2 [&>*]:w-full">{s.props.visual}</div>
              </div>
            ) : null}
            <div className="flex items-center gap-3.5">
              <span className="font-pitch grid size-9 shrink-0 place-items-center rounded-full bg-hero text-[15px] font-semibold text-hero-ink tabular-nums">{i + 1}</span>
              {i < steps.length - 1 ? <span aria-hidden className="h-px flex-1 bg-zinc-200 max-md:hidden" /> : null}
            </div>
            <h3 className="font-pitch mt-5 text-[22px] leading-[1.2] font-semibold tracking-[-0.03em] text-zinc-950">{s.props.title}</h3>
            {s.props.children ? <div className="mt-2.5 max-w-[40ch] text-[15.5px] leading-relaxed text-zinc-600">{s.props.children}</div> : null}
          </li>
        ))}
      </ol>
    </Shell>
  );
}

// ── Proof ──────────────────────────────────────────────────────────────────

export type PitchFigure = { value: string; label: string };
export type PitchQuote = { text: string; by: string; role?: string };

export type PitchProofProps = PitchSectionProps & {
  /** Two to four figures, the value first: { value: "50M", label: "Days made, the goal" }. */
  figures?: PitchFigure[];
  /** Someone's words, set large. */
  quote?: PitchQuote;
  /** Who it's for: short names of the people it serves. */
  audience?: string[];
  /** A short story under the quote: where it comes from, who already uses it. */
  children?: ReactNode;
};

/** Why to believe it: a quote, figures, and who it's for. */
export function PitchProof({ figures, quote, audience, children, ...props }: PitchProofProps) {
  const side = Boolean(figures?.length) && Boolean(quote || children);
  const longest = Math.max(0, ...(figures ?? []).map((f) => f.value.length));
  return (
    <Shell {...props}>
      <div className={cn("grid gap-14", side && "lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-20")}>
        {quote || children ? (
          <div>
            {quote ? (
              <figure>
                <span aria-hidden className="font-pitch block h-[52px] text-[110px] leading-[0.9] font-semibold text-brand-500">
                  “
                </span>
                <blockquote className="font-pitch max-w-[26ch] text-balance text-[clamp(26px,3vw,36px)] leading-[1.2] font-medium tracking-[-0.03em] text-zinc-950">
                  {quote.text}
                </blockquote>
                <figcaption className="mt-7 flex items-center gap-3">
                  <Avatar name={quote.by} size="lg" className="ring-0" />
                  <span className="text-[15px] leading-tight">
                    <span className="block font-semibold text-zinc-950">{quote.by}</span>
                    {quote.role ? <span className="block text-zinc-500">{quote.role}</span> : null}
                  </span>
                </figcaption>
              </figure>
            ) : null}
            {children ? <div className={cn("max-w-[58ch] space-y-3 text-[16px] leading-[1.7] text-zinc-600 [&_strong]:font-semibold [&_strong]:text-zinc-950", quote && "mt-10")}>{children}</div> : null}
          </div>
        ) : null}
        {figures?.length ? (
          <dl className={cn("grid grid-cols-2 gap-x-8 gap-y-10 self-start", !side && "md:grid-cols-4")}>
            {figures.map((f) => (
              <div key={f.label} className="border-t-2 border-zinc-950 pt-5">
                <dd
                  className={cn(
                    "font-pitch leading-none font-semibold tracking-[-0.05em] whitespace-nowrap text-zinc-950 tabular-nums",
                    longest > 6 ? "text-[clamp(30px,3.4vw,44px)]" : "text-[clamp(38px,4.6vw,60px)]",
                  )}
                >
                  {f.value}
                </dd>
                <dt className="mt-3 text-[14.5px] leading-snug text-zinc-600">{f.label}</dt>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
      {audience?.length ? (
        <div className="mt-14 flex flex-wrap items-center gap-2.5 border-t border-zinc-200 pt-8">
          <span className="font-pitch mr-2 text-[15px] font-semibold tracking-[-0.01em] text-zinc-950">For</span>
          {audience.map((a) => (
            <span key={a} className="rounded-full bg-brand-50 px-4 py-1.5 text-[14.5px] font-medium text-brand-800 ring-1 ring-brand-100 ring-inset">
              {a}
            </span>
          ))}
        </div>
      ) : null}
    </Shell>
  );
}

// ── The ask ────────────────────────────────────────────────────────────────

export type PitchAskStep = { title: string; when?: string; done?: boolean };

export type PitchAskProps = Omit<PitchSectionProps, "tone"> & {
  /** The button's words: what happens when it's pressed ("Email me", "Copy my reply"). */
  button: string;
  /** Where the button goes: a mailto:, sms: or https: link. Without it, the button copies `message`. */
  href?: string;
  /** A reply for the reader to send back, shown on the page with a copy button. */
  message?: string;
  /** A command for the reader to run (an install), shown in mono with a copy button. One command a line. */
  command?: string;
  /** What happens next, in order, with a short when: the road the reader joins. */
  steps?: PitchAskStep[];
  /** One or two sentences: what you want from the reader, and what they get. */
  children?: ReactNode;
};

function CopyMessage({ text, label, primary }: { text: string; label: string; primary: boolean }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  return (
    <button
      type="button"
      className={cn(primary ? "pitch-button-ink h-[52px] px-7 text-[16px]" : "pitch-button-glass h-[52px] px-6 text-[15px]")}
      onClick={async () => {
        const ok = await copyText(text);
        setState(ok ? "copied" : "failed");
        setTimeout(() => setState("idle"), 1800);
      }}
    >
      {state === "copied" ? <Check className="size-[18px]" /> : <Copy className="size-[18px]" />}
      {state === "copied" ? "Copied" : state === "failed" ? "Select it and copy" : label}
    </button>
  );
}

/** The close: what you want from the reader, on the hero colour, with one button. Its id defaults to "ask". */
export function PitchAsk({ id = "ask", title, button, href, message, command, steps, children }: PitchAskProps) {
  return (
    <section id={id} data-pitch-section className="gutter scroll-mt-16 py-16 md:py-24">
      <div className="wrap">
        <div data-pitch-ask className="relative overflow-hidden rounded-[36px] bg-hero px-[clamp(24px,5vw,72px)] py-[clamp(40px,6vw,80px)] text-hero-ink">
          <div className={cn("relative grid gap-12", steps?.length && "lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16")}>
            <div>
              <h2 className="font-pitch max-w-[16ch] text-balance text-[clamp(34px,5vw,62px)] leading-[1.0] font-semibold tracking-[-0.045em]">{title}</h2>
              {children ? <div className="mt-6 max-w-[48ch] text-[17px] leading-[1.6] text-hero-ink-muted md:text-[18px]">{children}</div> : null}
              {message ? (
                <div className="mt-9 max-w-[30rem] rounded-[22px] rounded-bl-md bg-hero-glass px-6 py-5 ring-1 ring-hero-line ring-inset">
                  <p className="font-pitch text-[19px] leading-[1.4] font-medium tracking-[-0.02em]">{message}</p>
                </div>
              ) : null}
              {command ? (
                <pre className="no-scrollbar mt-9 max-w-[48rem] overflow-x-auto rounded-2xl bg-hero-glass px-5 py-4 font-mono text-[13.5px] leading-[1.7] ring-1 ring-hero-line ring-inset">
                  {command.split("\n").map((line, i) => (
                    <span key={i} className="block whitespace-pre">
                      <span aria-hidden className="text-hero-ink-muted select-none">$ </span>
                      {line}
                    </span>
                  ))}
                </pre>
              ) : null}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                {href ? (
                  <a href={href} className="pitch-button-ink h-[52px] px-7 text-[16px]">
                    {button}
                  </a>
                ) : null}
                {message ? <CopyMessage text={message} label={href ? "Copy the message" : button} primary={!href} /> : null}
                {command ? <CopyMessage text={command} label={href || message ? "Copy the command" : button} primary={!href && !message} /> : null}
              </div>
            </div>
            {steps?.length ? (
              <ol className="self-end">
                {steps.map((s, i) => (
                  <li key={i} className="relative grid grid-cols-[20px_minmax(0,1fr)_auto] items-baseline gap-x-4 pb-6 last:pb-0">
                    {i < steps.length - 1 ? <span aria-hidden className="absolute top-[18px] bottom-0 left-[5.5px] w-px bg-hero-line" /> : null}
                    <span
                      aria-hidden
                      className={cn("relative top-[1px] size-3 rounded-full", s.done ? "bg-hero-ink-muted" : i === steps.findIndex((x) => !x.done) ? "bg-hero-ink" : "ring-[1.5px] ring-hero-ink-muted ring-inset")}
                    />
                    <span className={cn("text-[16px] leading-snug font-medium", s.done && "text-hero-ink-muted line-through decoration-hero-line")}>{s.title}</span>
                    {s.when ? <span className="font-pitch text-[14px] font-medium whitespace-nowrap text-hero-ink-muted tabular-nums">{s.when}</span> : null}
                  </li>
                ))}
              </ol>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
