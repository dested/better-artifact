// The board's data model: what the root reads from its <BoardColumn>, <BoardCard> and <BoardLane> children,
// the tones, and the filter logic. Pure functions, so the server and the client derive the same board.
import { Children, Fragment, isValidElement, type ReactElement, type ReactNode } from "react";

export type BoardTone = "risk" | "warn" | "good" | "brand" | "info" | "neutral";

export type BoardCardProps = {
  /** Unique across the board; the page's #hash when the card is open. */
  id: string;
  /** Short: it heads the card and its sheet. */
  title: string;
  /** Who is on it; avatars on the card, a filter in the header. */
  owners?: string[];
  /** When it's due, written short: "Jan 22", "This week", "Mid-2028". */
  due?: string;
  /** Where it stands, e.g. "Decide", "Blocked", "Done"; coloured by `tone`. */
  state?: string;
  /** The state's colour, and the card's edge. */
  tone?: BoardTone;
  /** Filter values, shown as chips on the card. */
  tags?: string[];
  /** One line under the title on the card. */
  detail?: string;
  /** A lane id from a <BoardLane>; cards without one sit in the first lane. */
  lane?: string;
  /** More fields for the sheet's grid, in order. */
  fields?: Record<string, ReactNode>;
  /** The sheet's body: any blocks. */
  children?: ReactNode;
};

export type BoardColumnProps = {
  /** Unique; the page's #hash jumps to (or, on a phone, switches to) this column. */
  id: string;
  /** The stage, owner or week the column holds. */
  title: string;
  /** A short span beside the title: "Jan–May 2027". */
  when?: string;
  /** The column the work is in now: drawn in the brand colour. */
  current?: boolean;
  children?: ReactNode;
};

export type BoardLaneProps = {
  /** The value cards carry in `lane`. */
  id: string;
  title: string;
  /** Who the lane belongs to, shown as avatars on its label. */
  owners?: string[];
};

/** One card on the board. Its children are the body of its sheet. */
export function BoardCard(_props: BoardCardProps): ReactNode {
  return null;
}

/** A column of cards: a stage, an owner or a week. */
export function BoardColumn(_props: BoardColumnProps): ReactNode {
  return null;
}

/** A swimlane: a row across every column, e.g. by team or project. Declare lanes at the top of the board. */
export function BoardLane(_props: BoardLaneProps): ReactNode {
  return null;
}

export type CardEntry = BoardCardProps & { column: string; laneId: string; index: number };
export type ColumnEntry = Omit<BoardColumnProps, "children"> & { cards: CardEntry[] };
export type LaneEntry = BoardLaneProps;

const NO_LANE = "";

function flat(node: ReactNode, out: ReactElement[] = []): ReactElement[] {
  for (const c of Children.toArray(node)) {
    if (!isValidElement(c)) continue;
    if (c.type === Fragment) {
      const frag = c as ReactElement<{ children?: ReactNode }>;
      flat(frag.props.children, out);
    } else out.push(c);
  }
  return out;
}

/** Columns (with their cards) and lanes in source order, looking through fragments and arrays. */
export function collect(children: ReactNode): { columns: ColumnEntry[]; lanes: LaneEntry[]; cards: CardEntry[] } {
  const columns: ColumnEntry[] = [];
  const lanes: LaneEntry[] = [];
  const cards: CardEntry[] = [];
  for (const el of flat(children)) {
    if (el.type === BoardLane) lanes.push({ ...(el as ReactElement<BoardLaneProps>).props });
    else if (el.type === BoardColumn) {
      const { children: inner, ...col } = (el as ReactElement<BoardColumnProps>).props;
      const entry: ColumnEntry = { ...col, cards: [] };
      for (const c of flat(inner)) {
        if (c.type !== BoardCard) continue;
        const props = (c as ReactElement<BoardCardProps>).props;
        entry.cards.push({ ...props, column: col.id, laneId: props.lane ?? NO_LANE, index: 0 });
      }
      columns.push(entry);
    }
  }
  // A lane a card names that wasn't declared is added; with lanes, a card without one goes in the first.
  for (const col of columns)
    for (const c of col.cards) {
      if (c.laneId !== NO_LANE && !lanes.some((l) => l.id === c.laneId)) lanes.push({ id: c.laneId, title: c.laneId });
    }
  const first = lanes[0]?.id ?? NO_LANE;
  for (const col of columns)
    for (const c of col.cards) {
      if (c.laneId === NO_LANE || !lanes.some((l) => l.id === c.laneId)) c.laneId = first;
    }
  // Reading order: column by column, lane by lane inside a column.
  for (const col of columns) {
    const order = (c: CardEntry) => Math.max(0, lanes.findIndex((l) => l.id === c.laneId));
    col.cards = col.cards.map((c, i) => ({ c, i })).sort((a, b) => order(a.c) - order(b.c) || a.i - b.i).map((x) => x.c);
    for (const c of col.cards) {
      c.index = cards.length;
      cards.push(c);
    }
  }
  return { columns, lanes, cards };
}

/** Distinct values with counts, most common first (ties in first-seen order). */
export function tally(values: string[]): { value: string; count: number }[] {
  const m = new Map<string, number>();
  for (const v of values) m.set(v, (m.get(v) ?? 0) + 1);
  return [...m.entries()].map(([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count);
}

export type Filters = { owners: string[]; tags: string[] };

/** Any picked owner and any picked tag; the two filters narrow together. */
export function matches(c: CardEntry, f: Filters): boolean {
  if (f.owners.length && !f.owners.some((o) => c.owners?.includes(o))) return false;
  if (f.tags.length && !f.tags.some((t) => c.tags?.includes(t))) return false;
  return true;
}

// Literal class strings so Tailwind sees them.
export const TONE: Record<BoardTone, { dot: string; text: string; edge: string; chip: string }> = {
  risk: { dot: "bg-red-500", text: "text-red-700", edge: "before:bg-red-500", chip: "bg-red-50 text-red-800 ring-red-200" },
  warn: { dot: "bg-amber-400", text: "text-amber-800", edge: "before:bg-amber-400", chip: "bg-amber-50 text-amber-900 ring-amber-200" },
  good: { dot: "bg-emerald-500", text: "text-emerald-700", edge: "before:bg-emerald-500", chip: "bg-emerald-50 text-emerald-800 ring-emerald-200" },
  brand: { dot: "bg-brand-500", text: "text-brand-700", edge: "before:bg-brand-500", chip: "bg-brand-50 text-brand-800 ring-brand-200" },
  info: { dot: "bg-sky-500", text: "text-sky-700", edge: "before:bg-sky-500", chip: "bg-sky-50 text-sky-800 ring-sky-200" },
  neutral: { dot: "bg-zinc-400", text: "text-zinc-600", edge: "before:bg-zinc-300", chip: "bg-zinc-50 text-zinc-700 ring-zinc-200" },
};

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name;
}
