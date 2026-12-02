// Content blocks. Each one looks finished on its own; a page composes them.
import { Children, isValidElement, useRef, type ReactElement, type ReactNode } from "react";
import { AlertTriangle, BatteryFull, CalendarClock, Check, CheckCircle2, ChevronDown, Info, OctagonAlert, Signal, Sparkles, Wifi, type LucideIcon } from "lucide-react";
import { cn } from "./lib";
import { Avatar, Badge, Card, CopyButton, Owners, Table, TBody, TD, TH, THead, TR } from "./ui";

/** A titled block. The title states the section's point. */
export function Section({ title, action, children, className }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("mb-14 last:mb-0", className)}>
      <div className="mb-5 flex items-end justify-between gap-4">
        <h2 className="text-balance text-[19px] leading-snug font-semibold tracking-[-0.015em] text-zinc-950">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Prose({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("max-w-[68ch] space-y-3 text-[15.5px] leading-relaxed text-zinc-700 [&_strong]:font-semibold [&_strong]:text-zinc-950", className)}>{children}</div>;
}

export function Grid({ cols = 2, children, className }: { cols?: 2 | 3 | 4; children: ReactNode; className?: string }) {
  const c = cols === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : cols === 3 ? "md:grid-cols-2 lg:grid-cols-3" : "md:grid-cols-2";
  return <div className={cn("grid gap-4", c, className)}>{children}</div>;
}

/** Side panel plus main column; the panel sticks while the main column scrolls. */
export function Split({ aside, children, className }: { aside: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cn("grid gap-8 lg:grid-cols-[minmax(0,330px)_minmax(0,1fr)] lg:items-start lg:gap-12", className)}>
      <div className="lg:sticky lg:top-20">{aside}</div>
      <div>{children}</div>
    </div>
  );
}

// ── Decisions ──────────────────────────────────────────────────────────────

export function Decisions({ children, cols = 2 }: { children: ReactNode; cols?: 2 | 3 }) {
  return <div className={cn("grid gap-4 md:grid-cols-2", cols === 3 && "xl:grid-cols-3")}>{children}</div>;
}

export type DecisionProps = {
  /** Who decides. */
  owner: string;
  title: string;
  children?: ReactNode;
  /** The recommended answer. */
  pick?: ReactNode;
  /** A deadline, written short: "Sat, Dec 5". */
  due?: string;
  done?: boolean;
};

export function Decision({ owner, title, children, pick, due, done }: DecisionProps) {
  return (
    <Card className={cn("flex flex-col p-5", done && "bg-zinc-50/60")}>
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2">
          <Avatar name={owner} size="sm" className="ring-0" />
          <span className="text-sm font-medium text-zinc-700">{owner}</span>
        </span>
        {done ? (
          <Badge tone="good">
            <Check className="size-3" />
            Done
          </Badge>
        ) : due ? (
          <Badge tone="warn">
            <CalendarClock className="size-3" />
            {due}
          </Badge>
        ) : null}
      </div>
      <h3 className={cn("mt-3.5 text-[16px] leading-snug font-semibold tracking-[-0.01em] text-zinc-950", done && "text-zinc-500")}>{title}</h3>
      {children ? <div className="mt-1.5 text-[14px] leading-relaxed text-zinc-600">{children}</div> : null}
      {pick ? (
        <div className="mt-auto pt-4">
          <div className="flex gap-3 rounded-xl bg-brand-50 px-3.5 py-3 ring-1 ring-brand-200/70 ring-inset">
            <span className="mt-px grid size-6 shrink-0 place-items-center rounded-full bg-brand-600 text-white">
              <Sparkles className="size-3.5" />
            </span>
            <div className="text-[14px] leading-snug">
              <div className="text-xs font-medium text-brand-700">Recommended</div>
              <div className="mt-0.5 font-semibold text-zinc-950">{pick}</div>
            </div>
          </div>
        </div>
      ) : null}
    </Card>
  );
}

// ── Figures ────────────────────────────────────────────────────────────────

export type StatItem = { label: string; value: string; delta?: string; trend?: "up" | "down" | "flat" };

export function Stats({ items }: { items: StatItem[] }) {
  const cols = items.length === 3 ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-2 lg:grid-cols-4";
  return (
    <div className={cn("grid gap-3", cols)}>
      {items.map((s) => (
        <Card key={s.label} className="p-4">
          <div className="text-[13px] text-zinc-500">{s.label}</div>
          <div className="mt-1.5 text-[26px] leading-none font-semibold tracking-tight tabular-nums text-zinc-950">{s.value}</div>
          {s.delta ? (
            <div className={cn("mt-2 text-xs font-medium", s.trend === "up" ? "text-emerald-600" : s.trend === "down" ? "text-red-600" : "text-zinc-500")}>{s.delta}</div>
          ) : null}
        </Card>
      ))}
    </div>
  );
}

export function BarList({ items }: { items: { label: string; value: number; display?: string }[] }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <div className="space-y-1.5">
      {items.map((it) => (
        <div key={it.label} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
          <div className="relative h-9 overflow-hidden rounded-lg bg-zinc-50">
            <div className="absolute inset-y-0 left-0 rounded-lg bg-brand-100" style={{ width: `${(it.value / max) * 100}%` }} />
            <span className="relative flex h-full items-center truncate px-3 text-sm font-medium text-zinc-800">{it.label}</span>
          </div>
          <span className="text-sm font-semibold whitespace-nowrap tabular-nums text-zinc-900">{it.display ?? it.value.toLocaleString("en-US")}</span>
        </div>
      ))}
    </div>
  );
}

// ── Tables ─────────────────────────────────────────────────────────────────

/** A table in a card. The first column reads as the row's name. On a phone each row stacks. */
export function DataTable({ columns, rows, className }: { columns: string[]; rows: ReactNode[][]; className?: string }) {
  const labelled = columns.length > 2;
  return (
    <Card className={cn("overflow-hidden", className)}>
      <Table>
        <THead className="max-sm:hidden">
          <tr>
            {columns.map((c) => (
              <TH key={c}>{c}</TH>
            ))}
          </tr>
        </THead>
        <TBody>
          {rows.map((r, i) => (
            <TR key={i} className="max-sm:block max-sm:px-4 max-sm:py-3">
              {r.map((cell, j) => (
                <TD
                  key={j}
                  className={cn(
                    "max-sm:block max-sm:px-0 max-sm:py-0.5",
                    j === 0 ? "w-[30%] font-medium text-zinc-950 max-sm:w-auto" : "leading-relaxed",
                  )}
                >
                  {labelled && j > 0 ? <span className="mr-1.5 text-xs text-zinc-400 sm:hidden">{columns[j]}</span> : null}
                  {cell}
                </TD>
              ))}
            </TR>
          ))}
        </TBody>
      </Table>
    </Card>
  );
}

// ── Sequences ──────────────────────────────────────────────────────────────

export type StepProps = { title: string; owners?: string[]; status?: "done" | "now" | "next"; children?: ReactNode };

export function Step(_props: StepProps): ReactNode {
  return null;
}

export function Steps({ children }: { children: ReactNode }) {
  const steps = Children.toArray(children).filter((c): c is ReactElement<StepProps> => isValidElement(c) && c.type === Step);
  return (
    <ol className="relative">
      {steps.map((s, i) => {
        const { title, owners, status = "next", children: body } = s.props;
        const last = i === steps.length - 1;
        return (
          <li key={i} className={cn("relative grid grid-cols-[36px_minmax(0,1fr)] gap-4", !last && "pb-7")}>
            {!last ? <span aria-hidden className="absolute top-10 bottom-1 left-[17.5px] w-px bg-zinc-200" /> : null}
            <span
              className={cn(
                "relative z-10 grid size-9 place-items-center rounded-full text-sm font-semibold tabular-nums",
                status === "done" && "bg-brand-600 text-white",
                status === "now" && "bg-white text-brand-700 ring-2 ring-brand-500",
                status === "next" && "bg-white text-zinc-600 ring-1 ring-zinc-200",
              )}
            >
              {status === "done" ? <Check className="size-4" /> : i + 1}
            </span>
            <div className="pt-1.5">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <h3 className={cn("font-semibold tracking-[-0.01em] text-zinc-950", status === "done" && "text-zinc-500")}>{title}</h3>
                {status === "now" ? <Badge tone="brand">Can start now</Badge> : null}
              </div>
              {owners?.length ? <Owners names={owners} className="mt-2" /> : null}
              {body ? <div className="mt-1.5 text-[14px] leading-relaxed text-zinc-600">{body}</div> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function Checklist({ items }: { items: { label: ReactNode; done?: boolean }[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((it, i) => (
        <li key={i} className="flex gap-3">
          <span className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-md", it.done ? "bg-brand-600 text-white" : "bg-white ring-1 ring-zinc-300")}>
            {it.done ? <Check className="size-3.5" /> : null}
          </span>
          <span className={cn("text-[15px] leading-snug", it.done && "text-zinc-500 line-through decoration-zinc-300")}>{it.label}</span>
        </li>
      ))}
    </ul>
  );
}

// ── Notes, people, callouts ────────────────────────────────────────────────

const CALLOUT: Record<"brand" | "warn" | "risk" | "good", { box: string; icon: string; Icon: LucideIcon }> = {
  brand: { box: "bg-brand-50 ring-brand-100 text-zinc-800", icon: "text-brand-600", Icon: Info },
  warn: { box: "bg-amber-50 ring-amber-200 text-amber-950", icon: "text-amber-600", Icon: AlertTriangle },
  risk: { box: "bg-red-50 ring-red-200 text-red-950", icon: "text-red-600", Icon: OctagonAlert },
  good: { box: "bg-emerald-50 ring-emerald-200 text-emerald-950", icon: "text-emerald-600", Icon: CheckCircle2 },
};

export function Callout({ tone = "brand", title, children }: { tone?: keyof typeof CALLOUT; title?: string; children?: ReactNode }) {
  const t = CALLOUT[tone];
  return (
    <div className={cn("flex gap-3 rounded-2xl px-4 py-3.5 ring-1 ring-inset", t.box)}>
      <t.Icon className={cn("mt-0.5 size-[18px] shrink-0", t.icon)} />
      <div className="text-[14px] leading-relaxed">
        {title ? <div className="font-semibold">{title}</div> : null}
        {children ? <div className={cn(title && "mt-0.5", "opacity-90")}>{children}</div> : null}
      </div>
    </div>
  );
}

export function Points({ children, cols = 2 }: { children: ReactNode; cols?: 1 | 2 | 3 }) {
  return <div className={cn("grid gap-3", cols === 2 && "sm:grid-cols-2", cols === 3 && "sm:grid-cols-2 lg:grid-cols-3")}>{children}</div>;
}

export function Point({ title, icon: Icon, children }: { title: string; icon?: LucideIcon; children?: ReactNode }) {
  return (
    <div className="flex gap-3 rounded-2xl border border-zinc-200/80 bg-white p-4">
      {Icon ? (
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-700 ring-1 ring-brand-100 ring-inset">
          <Icon className="size-4" />
        </span>
      ) : null}
      <div>
        <div className="text-[14.5px] leading-snug font-semibold text-zinc-950">{title}</div>
        {children ? <div className="mt-1 text-[14px] leading-relaxed text-zinc-600">{children}</div> : null}
      </div>
    </div>
  );
}

export function People({ children }: { children: ReactNode }) {
  return <Card className="divide-y divide-zinc-100">{children}</Card>;
}

export function Person({ name, role, children }: { name: string; role?: string; children?: ReactNode }) {
  return (
    <div className="flex gap-3.5 px-5 py-4">
      <Avatar name={name} size="lg" className="ring-0" />
      <div className="pt-0.5">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-semibold text-zinc-950">{name}</span>
          {role ? <span className="text-sm text-zinc-500">{role}</span> : null}
        </div>
        {children ? <div className="mt-0.5 text-[14px] leading-relaxed text-zinc-600">{children}</div> : null}
      </div>
    </div>
  );
}

/** An email or message ready to send, with a copy button. */
export function Message({ to, from, subject, children }: { to: string[]; from: string; subject?: string; children: ReactNode }) {
  const body = useRef<HTMLDivElement>(null);
  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-200 bg-zinc-50/70 px-5 py-4">
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-2 text-sm">
          <dt className="text-zinc-500">To</dt>
          <dd className="flex flex-wrap gap-1.5">
            {to.map((n) => (
              <span key={n} className="inline-flex items-center gap-1.5 rounded-full bg-white py-0.5 pr-2.5 pl-0.5 text-zinc-800 ring-1 ring-zinc-200">
                <Avatar name={n} size="sm" className="ring-0" />
                {n}
              </span>
            ))}
          </dd>
          <dt className="text-zinc-500">From</dt>
          <dd className="text-zinc-800">{from}</dd>
          {subject ? (
            <>
              <dt className="text-zinc-500">Subject</dt>
              <dd className="font-medium text-zinc-950">{subject}</dd>
            </>
          ) : null}
        </dl>
        <CopyButton getText={() => body.current?.innerText ?? ""} label="Copy message" />
      </div>
      <div
        ref={body}
        className="px-6 py-6 text-[15px] leading-relaxed text-zinc-800 [&_code]:rounded [&_code]:bg-zinc-100 [&_code]:px-1 [&_code]:py-px [&_code]:[overflow-wrap:anywhere] [&_li]:mb-1.5 [&_li]:pl-1 [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-4 [&_p:last-child]:mb-0 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-5"
      >
        {children}
      </div>
    </Card>
  );
}

/** A phone around a mock screen. Put real markup inside: it renders as the app would. */
export function PhoneFrame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("mx-auto w-[292px] max-w-full", className)}>
      <div className="relative rounded-[48px] bg-zinc-900 p-[9px] shadow-[0_32px_64px_-24px_rgba(0,0,0,0.38),0_0_0_1px_rgba(0,0,0,0.55),inset_0_0_0_1.5px_rgba(255,255,255,0.08)]">
        <div className="relative overflow-hidden rounded-[39px] bg-white">
          <div aria-hidden className="absolute top-[10px] left-1/2 z-10 h-[25px] w-[86px] -translate-x-1/2 rounded-full bg-zinc-900" />
          <div aria-hidden className="flex items-center justify-between px-7 pt-[13px] pb-2 text-[13px] font-semibold text-zinc-900">
            <span className="tabular-nums">9:41</span>
            <span className="flex items-center gap-1">
              <Signal className="size-3.5" />
              <Wifi className="size-3.5" />
              <BatteryFull className="size-[18px]" />
            </span>
          </div>
          <div className="min-h-[500px] px-5 pt-3 pb-9 text-zinc-950">{children}</div>
          <div aria-hidden className="absolute bottom-2 left-1/2 h-[4px] w-[104px] -translate-x-1/2 rounded-full bg-zinc-900/85" />
        </div>
      </div>
    </div>
  );
}

export function Details({ title, children, open }: { title: string; children: ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group rounded-2xl border border-zinc-200/80 bg-white [&_summary::-webkit-details-marker]:hidden">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 font-medium text-zinc-900">
        {title}
        <ChevronDown className="size-4 shrink-0 text-zinc-500 transition-transform group-open:rotate-180" />
      </summary>
      <div className="border-t border-zinc-100 px-5 py-4 text-[14px] leading-relaxed text-zinc-700">{children}</div>
    </details>
  );
}
