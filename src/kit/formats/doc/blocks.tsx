// The doc format's own blocks: code with a copy button, a ruled table, a definition list, a procedure whose
// steps can hold commands, and a figure frame. Kit blocks (Callout, Steps, DataTable, Details…) work too.
import { Children, isValidElement, useState, type ReactElement, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";
import { cn, copyText } from "../../lib";

// ── Code ──────────────────────────────────────────────────────────────────

/** A code block or a monospace diagram, with a copy button. `title` names the file or command. */
export function DocCode({ children, title, copy = true }: { children: string; title?: string; copy?: boolean }) {
  const text = children.replace(/^\n+/, "").replace(/\s+$/, "");
  return (
    <div className="doc-code overflow-hidden rounded-xl bg-[#fafaf9] ring-1 ring-zinc-200/90 ring-inset">
      {title ? (
        <div className="flex items-center justify-between gap-3 border-b border-zinc-200/90 py-1.5 pr-1.5 pl-4">
          <span className="doc-mono truncate text-[12px] text-zinc-500">{title}</span>
          {copy ? <DocCopy text={text} /> : null}
        </div>
      ) : null}
      <div className="flex items-start">
        <pre className="doc-mono min-w-0 flex-1 overflow-x-auto px-4 py-3.5 text-[12px] leading-[1.62] text-zinc-800 sm:px-5 sm:py-4 sm:text-[13px]">
          <code>{text}</code>
        </pre>
        {copy && !title ? <DocCopy text={text} iconOnly /> : null}
      </div>
    </div>
  );
}

function DocCopy({ text, iconOnly }: { text: string; iconOnly?: boolean }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  return (
    <button
      type="button"
      onClick={async () => {
        const ok = await copyText(text);
        setState(ok ? "copied" : "failed");
        setTimeout(() => setState("idle"), 1600);
      }}
      aria-label={iconOnly ? (state === "copied" ? "Copied" : "Copy") : undefined}
      title={iconOnly && state === "failed" ? "Select and copy" : undefined}
      className={cn(
        "doc-copy inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2 text-[12px] font-medium text-zinc-500 transition hover:bg-zinc-200/60 hover:text-zinc-900",
        iconOnly && "mt-2 mr-2 w-7 justify-center px-0 sm:mt-2.5 sm:mr-2.5",
      )}
    >
      {state === "copied" ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5" />}
      {iconOnly ? null : state === "copied" ? "Copied" : state === "failed" ? "Select and copy" : "Copy"}
    </button>
  );
}

// ── Tables ────────────────────────────────────────────────────────────────

/**
 * A ruled table set in the text, not a card: a dark rule above, hairlines between rows.
 * `firstCol="id"` sizes the first column to its content in mono (ids, dates, codes). Rows stack on a phone.
 */
export function DocTable({ columns, rows, firstCol = "name" }: { columns: string[]; rows: ReactNode[][]; firstCol?: "name" | "id" }) {
  const labelled = columns.length > 2;
  return (
    <div className="doc-table">
      <table className="w-full border-collapse text-left text-[14px] leading-relaxed">
        <thead className="max-sm:hidden">
          <tr className="border-t-[1.5px] border-b border-t-zinc-900 border-b-zinc-300">
            {columns.map((c, j) => (
              <th key={c} scope="col" className={cn("py-2.5 pr-5 align-bottom text-[12.5px] font-semibold text-zinc-600 last:pr-0", j === 0 && firstCol === "id" && "w-px whitespace-nowrap")}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="max-sm:border-t-[1.5px] max-sm:border-zinc-900">
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-zinc-200/80 last:border-zinc-300 max-sm:block max-sm:py-3">
              {r.map((cell, j) => (
                <td
                  key={j}
                  className={cn(
                    "py-3 pr-5 align-top last:pr-0 max-sm:block max-sm:py-0.5 max-sm:pr-0",
                    j === 0 ? "font-medium text-zinc-950" : "text-zinc-700",
                    j === 0 && firstCol === "id" && "doc-mono w-px text-[13px] whitespace-nowrap max-sm:w-auto",
                  )}
                >
                  {labelled && j > 0 ? <span className="mr-1.5 text-[12px] font-medium text-zinc-400 sm:hidden">{columns[j]}</span> : null}
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Terms and what they mean: decisions, parts of a design, a glossary. Two columns at desktop, stacked on a phone. */
export function DocDefs({ items, mono }: { items: readonly (readonly [ReactNode, ReactNode])[]; mono?: boolean }) {
  return (
    <dl className="doc-defs grid border-b border-zinc-200 sm:grid-cols-[minmax(5rem,max-content)_minmax(0,1fr)]">
      {items.map(([term, def], i) => (
        <div key={i} className="contents">
          <dt className={cn("border-t border-zinc-200 pt-3.5 font-semibold text-zinc-950 sm:max-w-[16rem] sm:pr-8 sm:pb-3.5", mono ? "doc-mono text-[13px] sm:pt-[17px]" : "text-[14.5px]")}>{term}</dt>
          <dd className="pt-1 pb-3.5 text-[15px] leading-relaxed text-zinc-700 sm:border-t sm:border-zinc-200 sm:pt-3.5">{def}</dd>
        </div>
      ))}
    </dl>
  );
}

// ── Procedure ─────────────────────────────────────────────────────────────

export type DocStepProps = {
  title: string;
  /** When it happens: "T−60", "09:00", "Day 2". */
  when?: string;
  /** Who does it. */
  owners?: string[];
  /** What to do; may hold paragraphs, lists and DocCode commands. */
  children?: ReactNode;
};

/** One step of a DocProcedure. */
export function DocStep(_props: DocStepProps): ReactNode {
  return null;
}

/** A numbered procedure for runbooks: each step can carry when, who, and the commands to run. */
export function DocProcedure({ children }: { children: ReactNode }) {
  const steps = Children.toArray(children).filter((c): c is ReactElement<DocStepProps> => isValidElement(c) && c.type === DocStep);
  return (
    <ol className="doc-procedure">
      {steps.map((s, i) => {
        const { title, when, owners, children: body } = s.props;
        const last = i === steps.length - 1;
        return (
          <li key={i} className={cn("relative grid grid-cols-[28px_minmax(0,1fr)] gap-x-4 sm:gap-x-5", !last && "pb-7")}>
            {!last ? <span aria-hidden className="absolute top-9 bottom-1.5 left-[13.5px] w-px bg-zinc-200" /> : null}
            <span className="doc-mono relative z-10 mt-0.5 grid size-7 place-items-center rounded-full bg-white text-[12.5px] font-semibold text-zinc-700 tabular-nums ring-1 ring-zinc-300">
              {i + 1}
            </span>
            <div className="min-w-0 pt-[3px]">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h4 className="text-[16px] leading-snug font-semibold tracking-[-0.01em] text-zinc-950">{title}</h4>
                {when || owners?.length ? (
                  <span className="flex flex-wrap items-baseline gap-x-2.5 text-[13px] text-zinc-500 max-sm:w-full">
                    {when ? <span className="doc-mono rounded bg-zinc-100 px-1.5 py-px text-[12px] text-zinc-700">{when}</span> : null}
                    {owners?.length ? <span>{owners.join(", ")}</span> : null}
                  </span>
                ) : null}
              </div>
              {body ? <div className="doc-step-body mt-2">{body}</div> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

// ── Figure ────────────────────────────────────────────────────────────────

/** A frame for a diagram, chart or image (inline SVG, an <img>, or markup). Scrolls sideways when wider than a phone. */
export function DocFigure({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <figure className={cn("doc-figure overflow-x-auto rounded-2xl bg-white p-5 ring-1 ring-zinc-200 ring-inset sm:p-7", className)}>
      {children}
    </figure>
  );
}
