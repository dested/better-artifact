// How one cell of the comparison reads: a mark, a number, text, a rating or a dash, with an optional note.
import type { ReactNode } from "react";
import { Check, Minus, X } from "lucide-react";
import { cn } from "../../lib";
import type { CompareCell, CompareMark } from "./model";

const MARK_WORD: Record<CompareMark, string> = { yes: "Yes", no: "No", partial: "Partly" };

function Mark({ mark }: { mark: CompareMark }) {
  return (
    <span
      role="img"
      aria-label={MARK_WORD[mark]}
      className={cn(
        "cmp-mark inline-grid size-[26px] place-items-center rounded-full",
        mark === "yes" && "bg-emerald-600 text-white shadow-[0_1px_2px_rgba(5,150,105,0.3)]",
        mark === "partial" && "bg-amber-50 text-amber-600 ring-[1.5px] ring-amber-400 ring-inset",
        mark === "no" && "bg-zinc-100 text-zinc-400",
      )}
    >
      {mark === "yes" ? <Check className="size-[15px]" strokeWidth={3} /> : mark === "no" ? <X className="size-[14px]" strokeWidth={2.5} /> : <Minus className="size-[15px]" strokeWidth={3} />}
    </span>
  );
}

function Rating({ n, of }: { n: number; of: number }) {
  const full = Math.max(0, Math.min(of, Math.round(n)));
  return (
    <span role="img" aria-label={`${n} of ${of}`} className="inline-flex items-center gap-[3px]">
      {Array.from({ length: of }, (_, i) => (
        <span key={i} className={cn("h-[14px] w-[6px] rounded-[2px]", i < full ? "bg-brand-500" : "bg-zinc-200")} />
      ))}
    </span>
  );
}

function Note({ children }: { children: string }) {
  return <span className="cmp-note mt-1 block text-[12.5px] leading-snug text-zinc-500 tabular-nums">{children}</span>;
}

const plain = (n: number) => n.toLocaleString("en-US");

/** One cell. `best` sets the winning value apart. */
export function Cell({ cell, best, format = plain }: { cell: CompareCell | undefined; best: boolean; format?: (n: number) => string }) {
  if (cell === undefined || cell === null) {
    return (
      <span className="text-[17px] text-zinc-300" aria-label="No data" role="img">
        —
      </span>
    );
  }
  if (typeof cell === "boolean") return <Mark mark={cell ? "yes" : "no"} />;

  let body: ReactNode;
  let note: string | undefined;
  let numeric = false;
  if (typeof cell === "number") {
    body = format(cell);
    numeric = true;
  } else if (typeof cell === "string") {
    body = cell;
  } else if ("mark" in cell) {
    return (
      <span className="inline-flex flex-col items-center">
        <Mark mark={cell.mark} />
        {cell.note ? <Note>{cell.note}</Note> : null}
      </span>
    );
  } else if ("rating" in cell) {
    return (
      <span className="inline-flex flex-col items-center">
        {best ? (
          <span className="cmp-best inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1.5 ring-1 ring-emerald-200/80 ring-inset">
            <Check aria-hidden className="size-3.5 shrink-0 text-emerald-600" strokeWidth={3} />
            <Rating n={cell.rating} of={cell.of ?? 5} />
            <span className="sr-only">(best)</span>
          </span>
        ) : (
          <Rating n={cell.rating} of={cell.of ?? 5} />
        )}
        {cell.note ? <Note>{cell.note}</Note> : null}
      </span>
    );
  } else if ("value" in cell) {
    body = cell.display ?? format(cell.value);
    note = cell.note;
    numeric = true;
  } else {
    body = cell.text;
    note = cell.note;
  }

  const value = (
    <span
      className={cn(
        "cmp-value inline-flex items-center gap-1.5 rounded-lg",
        numeric ? "text-[16px] font-semibold tracking-[-0.01em] tabular-nums" : "text-[14.5px] leading-snug font-medium",
        best ? "cmp-best bg-emerald-50 px-2.5 py-1 text-emerald-800 ring-1 ring-emerald-200/80 ring-inset" : numeric ? "text-zinc-800" : "text-zinc-700",
      )}
    >
      {best ? <Check aria-hidden className="size-3.5 shrink-0 text-emerald-600" strokeWidth={3} /> : null}
      {body}
      {best ? <span className="sr-only">(best)</span> : null}
    </span>
  );

  // A number and its note sit either side of the column's centre line, so the figures line up down the column.
  if (numeric && note) {
    return (
      <span className="cmp-num grid w-full grid-cols-2 items-center gap-2.5">
        <span className="justify-self-end">{value}</span>
        <span className="cmp-note justify-self-start text-[13px] text-zinc-500 tabular-nums">{note}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex max-w-full flex-col items-center">
      {value}
      {note ? <Note>{note}</Note> : null}
    </span>
  );
}
