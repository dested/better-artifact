// The explorer's data model: what the root reads from its <Item> and <ExplorerPage> children, the tones,
// and the filter logic. Pure functions, so the server and the client derive the same list.
import { Children, Fragment, isValidElement, type ReactElement, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export type ExplorerTone = "risk" | "warn" | "info" | "good" | "brand" | "neutral";

export type ExplorerGroup = {
  /** The value items carry in `group`. */
  id: string;
  label: string;
  tone?: ExplorerTone;
};

export type ItemProps = {
  /** Unique; the page's #hash when this item is picked. */
  id: string;
  /** Short: it heads the row and the detail. */
  title: string;
  /** One line under the title on the row. */
  summary?: string;
  /** A short reference shown in mono, e.g. "CB-03". */
  code?: string;
  /** A group id from the root's `groups` (order, label, tone). */
  group?: string;
  /** A badge on the row and a filter, e.g. "Open", "Fixed". */
  status?: string;
  /** Filter values, shown as chips in the detail, e.g. the books or platforms it touches. */
  tags?: string[];
  /** More fields for the detail's grid, in order. */
  meta?: Record<string, ReactNode>;
  children?: ReactNode;
};

export type ExplorerPageProps = {
  /** Unique; the page's #hash when picked. */
  id: string;
  /** The heading of the view: states its point. */
  title: string;
  /** A short name for its button above the list, e.g. "Your calls"; defaults to the title. */
  label?: string;
  icon?: LucideIcon;
  /** A count shown on its row, e.g. the decisions it holds. */
  count?: number;
  children?: ReactNode;
};

/** One item of an <Explorer>. Its body can hold any blocks. */
export function Item(_props: ItemProps): ReactNode {
  return null;
}

/** A pinned view above the list for what isn't an item: the calls to make, the plan, the method. */
export function ExplorerPage(_props: ExplorerPageProps): ReactNode {
  return null;
}

export type Entry = ItemProps & { kind: "item"; index: number };
export type PageEntry = ExplorerPageProps & { kind: "page" };

/** Items and pages in source order, looking through fragments and arrays. */
export function collect(children: ReactNode): { items: Entry[]; pages: PageEntry[] } {
  const items: Entry[] = [];
  const pages: PageEntry[] = [];
  const walk = (node: ReactNode) => {
    for (const c of Children.toArray(node)) {
      if (!isValidElement(c)) continue;
      if (c.type === Fragment) {
        const frag = c as ReactElement<{ children?: ReactNode }>;
        walk(frag.props.children);
      } else if (c.type === Item) {
        const el = c as ReactElement<ItemProps>;
        items.push({ ...el.props, kind: "item", index: items.length });
      } else if (c.type === ExplorerPage) {
        const el = c as ReactElement<ExplorerPageProps>;
        pages.push({ ...el.props, kind: "page" });
      }
    }
  };
  walk(children);
  return { items, pages };
}

/** The groups in display order: the root's list first, then any group an item names that the list doesn't. */
export function resolveGroups(items: Entry[], declared: ExplorerGroup[] | undefined): (ExplorerGroup & { count: number })[] {
  const out: (ExplorerGroup & { count: number })[] = (declared ?? []).map((g) => ({ ...g, count: 0 }));
  for (const it of items) {
    if (it.group === undefined) continue;
    let g = out.find((x) => x.id === it.group);
    if (!g) {
      g = { id: it.group, label: it.group, tone: "neutral", count: 0 };
      out.push(g);
    }
    g.count++;
  }
  return out.filter((g) => g.count > 0);
}

/** Items sorted by group order, keeping source order inside a group; ungrouped items last. */
export function ordered(items: Entry[], groups: ExplorerGroup[]): Entry[] {
  const rank = (it: Entry) => {
    const i = groups.findIndex((g) => g.id === it.group);
    return i === -1 ? groups.length : i;
  };
  return [...items].sort((a, b) => rank(a) - rank(b) || a.index - b.index);
}

/** Distinct values with counts, most common first (ties in first-seen order). */
export function tally(values: string[]): { value: string; count: number }[] {
  const m = new Map<string, number>();
  for (const v of values) m.set(v, (m.get(v) ?? 0) + 1);
  return [...m.entries()].map(([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count);
}

export type Filters = { query: string; groups: string[]; statuses: string[]; tags: string[] };

/** Text an item is searched by: its fields, plus its body's text once the page has read it from the DOM. */
export function haystack(it: Entry, bodyText: string | undefined): string {
  const meta = Object.entries(it.meta ?? {})
    .map(([k, v]) => `${k} ${typeof v === "string" || typeof v === "number" ? v : ""}`)
    .join(" ");
  return [it.title, it.summary, it.code, it.status, ...(it.tags ?? []), meta, bodyText].filter(Boolean).join(" ").toLowerCase();
}

export function matches(it: Entry, f: Filters, bodyText: string | undefined): boolean {
  if (f.groups.length && (it.group === undefined || !f.groups.includes(it.group))) return false;
  if (f.statuses.length && (it.status === undefined || !f.statuses.includes(it.status))) return false;
  if (f.tags.length && !f.tags.some((t) => it.tags?.includes(t))) return false;
  const words = f.query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const h = haystack(it, bodyText);
  return words.every((w) => h.includes(w));
}

// Literal class strings so Tailwind sees them.
export const TONE: Record<ExplorerTone, { mark: string; tick: string; badge: string }> = {
  risk: { mark: "bg-red-600", tick: "bg-red-500", badge: "bg-red-50 text-red-800 ring-red-200" },
  warn: { mark: "bg-amber-500", tick: "bg-amber-400", badge: "bg-amber-50 text-amber-900 ring-amber-200" },
  info: { mark: "bg-sky-500", tick: "bg-sky-400", badge: "bg-sky-50 text-sky-800 ring-sky-200" },
  good: { mark: "bg-emerald-500", tick: "bg-emerald-400", badge: "bg-emerald-50 text-emerald-800 ring-emerald-200" },
  brand: { mark: "bg-brand-500", tick: "bg-brand-400", badge: "bg-brand-50 text-brand-800 ring-brand-200" },
  neutral: { mark: "bg-zinc-400", tick: "bg-zinc-300", badge: "bg-zinc-50 text-zinc-700 ring-zinc-200" },
};

export function nouns(noun: string | [string, string] | undefined): [string, string] {
  if (Array.isArray(noun)) return noun;
  const one = noun ?? "item";
  return [one, `${one}s`];
}
