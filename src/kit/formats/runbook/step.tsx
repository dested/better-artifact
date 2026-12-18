// The runbook's parts: a phase (a heading over its steps), a step (a checkbox row; the active one opens as a
// raised card, ticked ones fold to a line), a command to copy, what you should see, and an untracked section.
import { useState, type MouseEvent, type ReactNode } from "react";
import { Check, Clock, Copy, Eye, Timer } from "lucide-react";
import { cn, copyText } from "../../lib";
import { Avatar } from "../../ui";
import { slug, tickTime, useRunbook, type RunbookPhaseProps, type RunbookStepProps } from "./model";

/** A stretch of the work: its heading, when it happens, and how many of its steps are ticked. */
export function RunbookPhase({ title, when, id, children }: RunbookPhaseProps) {
  const { outline, done } = useRunbook();
  const pid = id ?? slug(title);
  const phase = outline.phases.find((p) => p.id === pid);
  const total = phase?.steps.length ?? 0;
  const n = phase ? phase.steps.filter((s) => done[s] !== undefined).length : 0;
  return (
    <section id={pid} data-rb-phase className="rb-phase">
      <div className="flex items-baseline justify-between gap-4 border-b border-zinc-300/80 pb-3">
        <h2 className="text-[22px] leading-tight font-[650] tracking-[-0.022em] text-zinc-950 sm:text-[24px]">{title}</h2>
        <span className="flex shrink-0 items-baseline gap-3 text-[13.5px] text-zinc-500">
          {when ? <span className="max-sm:hidden">{when}</span> : null}
          {total ? (
            <span className={cn("rb-count tabular-nums", n === total && "font-medium text-brand-700")}>
              {n} of {total}
            </span>
          ) : null}
        </span>
      </div>
      {when ? <div className="mt-2 text-[13.5px] text-zinc-500 sm:hidden">{when}</div> : null}
      <div className="rb-steps mt-3">{children}</div>
    </section>
  );
}

const INTERACTIVE = "a, button, input, label, summary, details, pre, [data-rb-copy]";

/** One thing to do. Its body holds notes, RunbookCommand, RunbookCheck and any kit block. */
export function RunbookStep({ id, title, owner, when, duration, children }: RunbookStepProps) {
  const { outline, done, active, ready, toggle, activate } = useRunbook();
  const n = outline.steps.find((s) => s.id === id)?.n ?? 0;
  const at = done[id];
  const isDone = at !== undefined;
  const isActive = active === id;
  const folded = isDone && !isActive;
  const owners = owner === undefined ? [] : Array.isArray(owner) ? owner : [owner];

  const onRow = (e: MouseEvent<HTMLDivElement>) => {
    if (isActive || !ready) return;
    const t = e.target;
    if (t instanceof Element && t.closest(INTERACTIVE)) return;
    if (window.getSelection()?.toString()) return;
    activate(id);
  };

  const meta =
    owners.length || when || duration ? (
      <div className="rb-meta flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-zinc-500">
        {owners.length ? (
          <span className="inline-flex items-center gap-2">
            <span className="flex -space-x-1.5">
              {owners.map((o) => (
                <Avatar key={o} name={o} size="sm" />
              ))}
            </span>
            <span className="text-zinc-700">{owners.join(", ")}</span>
          </span>
        ) : null}
        {when ? (
          <span className="inline-flex items-center gap-1.5">
            <Clock aria-hidden className="size-3.5 text-zinc-400" />
            {when}
          </span>
        ) : null}
        {duration ? (
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Timer aria-hidden className="size-3.5 text-zinc-400" />
            {duration}
          </span>
        ) : null}
      </div>
    ) : null;

  return (
    <div
      id={id}
      tabIndex={-1}
      data-rb-step
      data-state={isActive ? "active" : isDone ? "done" : "todo"}
      onClick={onRow}
      className={cn("rb-step group/step relative outline-none", !isActive && ready && "cursor-pointer")}
    >
      <div className="grid grid-cols-[44px_minmax(0,1fr)] gap-x-3 sm:gap-x-4">
        <label className="rb-tick relative grid size-11 cursor-pointer place-items-center">
          <input
            type="checkbox"
            className="peer absolute inset-0 size-full cursor-pointer opacity-0"
            checked={isDone}
            onChange={() => toggle(id)}
            onFocus={() => {
              if (!isActive) activate(id);
            }}
            aria-label={`${title}: done`}
          />
          <span
            aria-hidden
            className={cn(
              "rb-box pointer-events-none grid size-[26px] place-items-center rounded-[8px] border-2 bg-white text-white transition-colors peer-hover:border-brand-400 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-500 peer-focus-visible:ring-offset-2 peer-checked:border-brand-600 peer-checked:bg-brand-600",
              isActive ? "border-brand-500" : "border-zinc-300",
            )}
          >
            <Check className="rb-boxcheck size-4 opacity-0 transition-opacity" strokeWidth={3.25} />
          </span>
        </label>

        <div className={cn("min-w-0", folded ? "py-[11px]" : "pt-[9px]")}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
            <h3 className={cn("rb-title flex min-w-0 items-baseline gap-3", folded && "flex-1")}>
              <a href={`#${id}`} className="rb-num shrink-0 text-[14px] font-medium text-zinc-400 tabular-nums no-underline hover:text-brand-700" aria-label={`Step ${n}`}>
                {String(n).padStart(2, "0")}
              </a>
              <span
                className={cn(
                  "min-w-0 text-balance",
                  isActive
                    ? "text-[19px] leading-snug font-[650] tracking-[-0.018em] text-zinc-950 sm:text-[20px]"
                    : folded
                      ? "truncate text-[15.5px] leading-snug font-medium text-zinc-500"
                      : "text-[17px] leading-snug font-semibold tracking-[-0.012em] text-zinc-800",
                )}
              >
                {title}
              </span>
            </h3>
            {folded && at !== undefined ? <span className="rb-time ml-auto shrink-0 text-[13px] text-zinc-400 tabular-nums">{tickTime(at)}</span> : null}
            {meta ? (
              <div className={cn("rb-metawrap max-sm:basis-full max-sm:pb-1 sm:shrink-0 sm:pt-px", folded && "rb-folded hidden")}>
                {meta}
              </div>
            ) : null}
          </div>
        </div>
        {children ? (
          <div className={cn("rb-body max-sm:col-span-2 max-sm:pl-2 sm:col-start-2", isActive && "rb-body-active", folded && "rb-folded hidden")}>
            {children}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** A command or a piece of text to copy, with a copy button. `label` names where it goes: "Terminal", "Amplify → Environment variables". */
export function RunbookCommand({ children, label, kind = "shell" }: { children: string; label?: string; kind?: "shell" | "text" }) {
  const text = children.replace(/^\n+/, "").replace(/\s+$/, "");
  const lines = text.split("\n");
  return (
    <div className="rb-command overflow-hidden rounded-xl bg-zinc-900 text-zinc-100 shadow-[0_1px_0_rgba(255,255,255,0.06)_inset,0_8px_20px_-14px_rgba(16,16,20,0.5)]">
      {label ? (
        <div className="flex items-center justify-between gap-3 border-b border-white/10 py-1.5 pr-1.5 pl-4">
          <span className="truncate text-[12.5px] text-zinc-400">{label}</span>
          <CopyText text={text} />
        </div>
      ) : null}
      <div className="flex items-start">
        <pre className={cn("rb-mono min-w-0 flex-1 px-4 py-3 text-[13px] leading-[1.65] sm:px-5 sm:py-3.5 sm:text-[14px]", kind === "text" ? "whitespace-pre-wrap [overflow-wrap:anywhere]" : "overflow-x-auto")}>
          <code>
            {kind === "shell"
              ? lines.map((l, i) => (
                  <span key={i} className="block">
                    <span aria-hidden className="mr-3 text-brand-300 select-none">
                      $
                    </span>
                    {l}
                  </span>
                ))
              : text}
          </code>
        </pre>
        {label ? null : <CopyText text={text} iconOnly />}
      </div>
    </div>
  );
}

function CopyText({ text, iconOnly }: { text: string; iconOnly?: boolean }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  return (
    <button
      type="button"
      data-rb-copy
      onClick={async () => {
        const ok = await copyText(text);
        setState(ok ? "copied" : "failed");
        setTimeout(() => setState("idle"), 1600);
      }}
      aria-label={iconOnly ? (state === "copied" ? "Copied" : "Copy") : undefined}
      title={state === "failed" ? "Select and copy" : undefined}
      className={cn(
        "rb-copy inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-[12.5px] font-medium text-zinc-300 transition hover:bg-white/10 hover:text-white",
        iconOnly && "mt-1.5 mr-1.5 w-9 justify-center px-0",
      )}
    >
      {state === "copied" ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
      {iconOnly ? null : state === "copied" ? "Copied" : state === "failed" ? "Select and copy" : "Copy"}
    </button>
  );
}

/** What you should see when the step worked. */
export function RunbookCheck({ children }: { children: ReactNode }) {
  return (
    <div className="rb-check flex gap-3 rounded-xl border border-dashed border-emerald-300 bg-emerald-50/50 px-4 py-3 text-[14.5px] leading-relaxed text-emerald-950">
      <Eye aria-hidden className="mt-[3px] size-4 shrink-0 text-emerald-600" />
      <div>
        <span className="font-semibold">Expect </span>
        {children}
      </div>
    </div>
  );
}

/** Reference that isn't a step (rollback, contacts, what's already done): a heading and any blocks, after the phases. */
export function RunbookSection({ title, id, children }: { title: string; id?: string; children: ReactNode }) {
  return (
    <section id={id ?? slug(title)} className="rb-phase rb-section">
      <h2 className="border-b border-zinc-300/80 pb-3 text-[22px] leading-tight font-[650] tracking-[-0.022em] text-zinc-950 sm:text-[24px]">{title}</h2>
      <div className="rb-body mt-5">{children}</div>
    </section>
  );
}
