// The timeline's data model: what the root reads from its lanes, bars, milestones and events, the date and
// stage maths, and the layout (rows, positions, axis). Pure functions of the props, so the server and the
// client draw the same chart: no clock, no locale, no DOM.
import { Children, Fragment, isValidElement, type ReactElement, type ReactNode } from "react";

export type TimelineState = "done" | "now" | "next" | "risk";

/** A column of a stage timeline: used when the order is known but the dates aren't. */
export type TimelineStage = {
  /** What bars, milestones and events name in `start`, `end` and `date`. */
  id: string;
  label: string;
  /** Dates the stage is known to hold, written out: "Dec 19 – Jan 4". Shown, never used to place anything. */
  when?: string;
};

type ItemCommon = {
  /** Unique; the page's #hash when picked. Defaults to a slug of the label. */
  id?: string;
  /** Short: it sits inside the bar or beside the diamond. */
  label: string;
  /** done, now, next (the default) or risk. */
  state?: TimelineState;
  /** Who carries it. */
  owner?: string | string[];
  /** Dates in words, shown in place of the computed ones: "Dec 19 – Jan 4", "the second week after release". */
  when?: string;
  /** Ids this waits on: drawn as thin connectors from each of them. */
  after?: string[];
  /** The detail: any blocks. */
  children?: ReactNode;
};

export type TimelineBarProps = ItemCommon & {
  /** An ISO date (2026-12-19), or a stage id when the root has `stages`. */
  start: string;
  /** Inclusive: an ISO date or a stage id. */
  end: string;
};

export type TimelineMilestoneProps = ItemCommon & {
  /** An ISO date, or a stage id when the root has `stages`. */
  date: string;
  /** Stage timelines only: where in the stage the diamond sits. Default "end": a gate that closes the stage. */
  edge?: "start" | "middle" | "end";
};

export type TimelineEventProps = {
  id?: string;
  /** An ISO date, or a stage id. */
  date: string;
  /** Inclusive end, for a dated span such as a holiday week. */
  end?: string;
  label: string;
  /** Dates in words, shown in place of the computed ones. */
  when?: string;
  children?: ReactNode;
};

export type TimelineLaneProps = {
  /** The row's name: a workstream, a team, a person. */
  label: string;
  children?: ReactNode;
};

/** A span of work in a lane. Its body (children) opens in the detail panel. */
export function TimelineBar(_props: TimelineBarProps): ReactNode {
  return null;
}
/** A dated point in a lane, drawn as a diamond. */
export function TimelineMilestone(_props: TimelineMilestoneProps): ReactNode {
  return null;
}
/** A dated note for the whole timeline (a holiday, a deadline outside the work), drawn on its own strip. */
export function TimelineEvent(_props: TimelineEventProps): ReactNode {
  return null;
}
/** A row of the chart. Holds TimelineBar and TimelineMilestone children. */
export function TimelineLane(_props: TimelineLaneProps): ReactNode {
  return null;
}

export type Kind = "bar" | "milestone" | "event";

export type Entry = {
  kind: Kind;
  id: string;
  label: string;
  state: TimelineState;
  owners: string[];
  when?: string;
  after: string[];
  body?: ReactNode;
  /** Index into Layout.lanes. */
  lane: number;
  /** Start and end in axis units (days from the range start, or stage index); equal for a point. */
  u0: number;
  u1: number;
  /** Where a milestone's label goes. */
  labelSide: "right" | "left";
  /** Packed row inside its lane. */
  row: number;
  /** Stage mode: the first and last stage index, and where a point sits in its stage; -1 in date mode. */
  sa: number;
  sb: number;
  edge: "start" | "end" | "mid";
  /** Source order. */
  index: number;
  /** The raw props, for the "when" text. */
  rawStart: string;
  rawEnd?: string;
};

export type Lane = { label: string; events: boolean; rows: number; top: number; height: number };
export type Band = { u0: number; u1: number; label: string; tinted?: boolean };
export type Tick = { u: number; label?: string; strong?: boolean };

export type Layout = {
  mode: "date" | "stage";
  /** Axis length in units. */
  total: number;
  stages: TimelineStage[];
  /** Date mode: the first day (days since the epoch). */
  startDay: number;
  lanes: Lane[];
  /** Every item in time order. */
  entries: Entry[];
  byId: Map<string, Entry>;
  /** Body height in px, below the axis. */
  height: number;
  /** The today line in units, when it falls on the axis. */
  today?: number;
  /** Stage mode: the stage today sits in. */
  todayStage?: number;
  /** Top band (months, years or stages) and the tick row under it. */
  bands: Band[];
  ticks: Tick[];
  unit: "day" | "week" | "month" | "stage";
};

// ── Geometry, in px. The packer assumes a 1000px-wide plot to estimate label widths. ──
export const ROW_H = 40;
export const EVENT_ROW_H = 34;
export const LANE_PAD = 8;
export const PLOT_W = 1000;
const CHAR_W = 7.1;

// ── Dates: whole days since the epoch, in UTC, so every machine agrees. ──
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;
const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;
const DAY_MS = 86_400_000;

export function isIsoDate(s: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(s);
}

export function dayOf(iso: string, where: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) throw new Error(`better-artifact Timeline: ${where} "${iso}" is not an ISO date (YYYY-MM-DD)`);
  return Math.round(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / DAY_MS);
}

type Ymd = { y: number; m: number; d: number; dow: number };
export function ymd(day: number): Ymd {
  const dt = new Date(day * DAY_MS);
  return { y: dt.getUTCFullYear(), m: dt.getUTCMonth(), d: dt.getUTCDate(), dow: (dt.getUTCDay() + 6) % 7 };
}
const dayFrom = (y: number, m: number, d: number) => Math.round(Date.UTC(y, m, d) / DAY_MS);

export const monthShort = (m: number): string => MONTHS[m] ?? "";
export const monthLong = (m: number): string => MONTHS_LONG[m] ?? "";

/** "Dec 19". */
export function shortDate(day: number): string {
  const t = ymd(day);
  return `${monthShort(t.m)} ${t.d}`;
}

/** "Dec 19 – Jan 4", "Dec 19", with the year when the range crosses one or `withYear` asks. */
export function rangeText(a: number, b: number, withYear = false): string {
  const ta = ymd(a);
  const tb = ymd(b);
  const yearA = withYear || ta.y !== tb.y ? `, ${ta.y}` : "";
  const yearB = withYear || ta.y !== tb.y ? `, ${tb.y}` : "";
  if (a === b) return `${shortDate(a)}${withYear ? `, ${ta.y}` : ""}`;
  if (ta.y === tb.y && ta.m === tb.m) return `${monthShort(ta.m)} ${ta.d} – ${tb.d}${yearB}`;
  return `${shortDate(a)}${yearA} – ${shortDate(b)}${yearB}`;
}

export function slug(s: string): string {
  return (
    s
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/[\s_]+/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 48) || "item"
  );
}

// ── Collecting the children ──

type RawItem =
  | { kind: "bar"; props: TimelineBarProps; lane: number; index: number }
  | { kind: "milestone"; props: TimelineMilestoneProps; lane: number; index: number }
  | { kind: "event"; props: TimelineEventProps; lane: number; index: number };

export type Collected = { lanes: string[]; items: RawItem[]; rest: ReactNode[] };

/** Lanes and their items, root-level events, and everything else (rendered under the chart), in source order. */
export function collect(children: ReactNode): Collected {
  const lanes: string[] = [];
  const items: RawItem[] = [];
  const rest: ReactNode[] = [];
  let index = 0;
  const walkLane = (node: ReactNode, lane: number) => {
    for (const c of Children.toArray(node)) {
      if (!isValidElement(c)) continue;
      if (c.type === Fragment) walkLane((c as ReactElement<{ children?: ReactNode }>).props.children, lane);
      else if (c.type === TimelineBar) items.push({ kind: "bar", props: (c as ReactElement<TimelineBarProps>).props, lane, index: index++ });
      else if (c.type === TimelineMilestone) items.push({ kind: "milestone", props: (c as ReactElement<TimelineMilestoneProps>).props, lane, index: index++ });
      else if (c.type === TimelineEvent) items.push({ kind: "event", props: (c as ReactElement<TimelineEventProps>).props, lane: -1, index: index++ });
    }
  };
  const walk = (node: ReactNode) => {
    for (const c of Children.toArray(node)) {
      if (isValidElement(c) && c.type === Fragment) {
        walk((c as ReactElement<{ children?: ReactNode }>).props.children);
      } else if (isValidElement(c) && c.type === TimelineLane) {
        const el = c as ReactElement<TimelineLaneProps>;
        lanes.push(el.props.label);
        walkLane(el.props.children, lanes.length - 1);
      } else if (isValidElement(c) && c.type === TimelineEvent) {
        items.push({ kind: "event", props: (c as ReactElement<TimelineEventProps>).props, lane: -1, index: index++ });
      } else if (isValidElement(c) && (c.type === TimelineBar || c.type === TimelineMilestone)) {
        throw new Error("better-artifact Timeline: a TimelineBar or TimelineMilestone must sit inside a <TimelineLane>");
      } else {
        rest.push(c);
      }
    }
  };
  walk(children);
  return { lanes, items, rest };
}

// ── Layout ──

export type LayoutInput = {
  collected: Collected;
  start?: string;
  end?: string;
  today?: string;
  stages?: TimelineStage[];
  eventsLabel: string;
};

const owners = (o: string | string[] | undefined): string[] => (o === undefined ? [] : Array.isArray(o) ? o : [o]);

export function layoutOf({ collected, start, end, today, stages, eventsLabel }: LayoutInput): Layout {
  const stageMode = stages !== undefined && stages.length > 0;
  const stageList = stages ?? [];
  const stageIndex = (id: string, where: string): number => {
    const i = stageList.findIndex((s) => s.id === id);
    if (i === -1) throw new Error(`better-artifact Timeline: ${where} "${id}" is not one of the stages (${stageList.map((s) => s.id).join(", ")})`);
    return i;
  };

  // Raw positions: days (date mode) or stage indexes.
  type Placed = { raw: RawItem; a: number; b: number; point: boolean; edge: "start" | "end" | "mid" };
  const placed: Placed[] = collected.items.map((raw) => {
    const where = `${raw.kind} "${raw.props.label}"`;
    const at = (s: string) => (stageMode ? stageIndex(s, where) : dayOf(s, where));
    if (raw.kind === "bar") {
      const a = at(raw.props.start);
      const b = at(raw.props.end);
      return { raw, a: Math.min(a, b), b: Math.max(a, b), point: false, edge: "mid" };
    }
    if (raw.kind === "milestone") {
      const a = at(raw.props.date);
      return { raw, a, b: a, point: true, edge: !stageMode ? "mid" : raw.props.edge === "middle" ? "mid" : (raw.props.edge ?? "end") };
    }
    const a = at(raw.props.date);
    const b = raw.props.end !== undefined ? at(raw.props.end) : a;
    return { raw, a: Math.min(a, b), b: Math.max(a, b), point: raw.props.end === undefined, edge: "mid" };
  });

  // The axis.
  let startDay = 0;
  let total: number;
  let bands: Band[] = [];
  let ticks: Tick[] = [];
  let unit: Layout["unit"] = "stage";
  let todayU: number | undefined;
  let todayStage: number | undefined;

  if (stageMode) {
    total = stageList.length;
    bands = stageList.map((s, i) => ({ u0: i, u1: i + 1, label: s.label }));
    ticks = stageList.map((_, i) => ({ u: i }));
    if (today !== undefined) {
      todayStage = stageIndex(today, "today");
      todayU = todayStage;
    }
  } else {
    const days = placed.flatMap((p) => [p.a, p.b]);
    if (today !== undefined && isIsoDate(today)) days.push(dayOf(today, "today"));
    const lo = start !== undefined ? dayOf(start, "start") : days.length ? Math.min(...days) : 0;
    const hi = end !== undefined ? dayOf(end, "end") : days.length ? Math.max(...days) : lo + 27;
    const span = hi - lo + 1;
    unit = span <= 35 ? "day" : span <= 200 ? "week" : "month";
    // Pad an unset edge to a clean boundary for the unit.
    let s0 = lo;
    let s1 = hi;
    if (start === undefined) {
      if (unit === "day") s0 = lo - 1;
      else if (unit === "week") s0 = lo - ymd(lo).dow;
      else s0 = dayFrom(ymd(lo).y, ymd(lo).m, 1);
    }
    if (end === undefined) {
      if (unit === "day") s1 = hi + 1;
      else if (unit === "week") s1 = hi + (6 - ymd(hi).dow);
      else s1 = dayFrom(ymd(hi).y, ymd(hi).m + 1, 0);
    }
    startDay = s0;
    total = s1 - s0 + 1;

    // Top band: months (day and week units) or years (month unit).
    for (let d = s0; d <= s1; ) {
      const t = ymd(d);
      const next = unit === "month" ? dayFrom(t.y + 1, 0, 1) : dayFrom(t.y, t.m + 1, 1);
      const stop = Math.min(next, s1 + 1);
      const label = unit === "month" ? String(t.y) : `${monthLong(t.m)}${t.m === 0 || d === s0 ? ` ${t.y}` : ""}`;
      bands.push({ u0: d - s0, u1: stop - s0, label });
      d = stop;
    }
    // Ticks.
    for (let d = s0; d <= s1; d++) {
      const t = ymd(d);
      if (unit === "day") ticks.push({ u: d - s0, label: String(t.d), strong: t.dow === 0 });
      else if (unit === "week" && t.dow === 0) ticks.push({ u: d - s0, label: String(t.d) });
      else if (unit === "month" && t.d === 1) ticks.push({ u: d - s0, label: monthShort(t.m), strong: t.m === 0 });
    }
    if (today !== undefined) {
      const td = dayOf(today, "today");
      if (td >= s0 && td <= s1) todayU = td - s0 + 0.5;
    }
  }

  // Units → entries. Bars cover [a, b + 1); points sit mid-day, or on a stage's edge.
  const used = new Set<string>();
  const uniq = (want: string) => {
    let id = want;
    for (let n = 2; used.has(id); n++) id = `${want}-${n}`;
    used.add(id);
    return id;
  };
  const entries: Entry[] = placed.map((p) => {
    const r = p.raw;
    const point = (x: number) => (stageMode ? (p.edge === "start" ? x : p.edge === "end" ? x + 1 : x + 0.5) : x - startDay + 0.5);
    const u0 = p.point ? point(p.a) : stageMode ? p.a : p.a - startDay;
    const u1 = p.point ? u0 : stageMode ? p.b + 1 : p.b - startDay + 1;
    const common = {
      kind: r.kind,
      id: uniq(r.props.id ?? slug(r.props.label)),
      label: r.props.label,
      when: r.props.when,
      body: r.props.children,
      lane: r.lane,
      u0,
      u1,
      labelSide: "right" as const,
      row: 0,
      index: r.index,
      sa: stageMode ? p.a : -1,
      sb: stageMode ? p.b : -1,
      edge: p.edge,
    };
    if (r.kind === "bar")
      return { ...common, state: r.props.state ?? "next", owners: owners(r.props.owner), after: r.props.after ?? [], rawStart: r.props.start, rawEnd: r.props.end };
    if (r.kind === "milestone")
      return { ...common, state: r.props.state ?? "next", owners: owners(r.props.owner), after: r.props.after ?? [], rawStart: r.props.date };
    return { ...common, state: "next", owners: [], after: [], rawStart: r.props.date, rawEnd: r.props.end };
  });

  // Lanes: the events strip first (when there are events), then the declared lanes.
  const hasEvents = entries.some((e) => e.kind === "event");
  const laneDefs: { label: string; events: boolean }[] = [
    ...(hasEvents ? [{ label: eventsLabel, events: true }] : []),
    ...collected.lanes.map((label) => ({ label, events: false })),
  ];
  for (const e of entries) e.lane = e.kind === "event" ? 0 : e.lane + (hasEvents ? 1 : 0);

  // Pack each lane into rows, first fit, using estimated label widths for points and narrow bars.
  const px = (u: number) => (u / total) * PLOT_W;
  const extent = (e: Entry): [number, number] => {
    const labelPx = e.label.length * CHAR_W + 30;
    if (e.u0 === e.u1) {
      const x = px(e.u0);
      if (x + labelPx > PLOT_W - 4) {
        e.labelSide = "left";
        return [x - labelPx, x + 10];
      }
      return [x + 16, x + labelPx];
    }
    const x0 = px(e.u0);
    const w = px(e.u1) - x0;
    return [x0, x0 + (w < 56 ? w + labelPx + 12 : w)];
  };
  const lanes: Lane[] = [];
  let top = 0;
  laneDefs.forEach((def, li) => {
    const mine = entries.filter((e) => e.lane === li).sort((a, b) => a.u0 - b.u0 || a.index - b.index);
    const rowEnds: number[] = [];
    for (const e of mine) {
      const [x0, x1] = extent(e);
      let row = rowEnds.findIndex((endX) => endX + 6 <= x0);
      if (row === -1) {
        row = rowEnds.length;
        rowEnds.push(x1);
      } else rowEnds[row] = x1;
      e.row = row;
    }
    const rows = Math.max(1, rowEnds.length);
    const rowH = def.events ? EVENT_ROW_H : ROW_H;
    const height = rows * rowH + (def.events ? 8 : LANE_PAD * 2);
    lanes.push({ label: def.label, events: def.events, rows, top, height });
    top += height;
  });

  // Time order. On a stage axis, by stage first, so a gate at a stage's end reads with that stage.
  const pointLast = (e: Entry) => (e.u0 === e.u1 ? 1 : 0);
  const sorted = [...entries].sort(
    (a, b) => (stageMode ? a.sa - b.sa || (a.edge === "end" ? 1 : 0) - (b.edge === "end" ? 1 : 0) : 0) || a.u0 - b.u0 || pointLast(a) - pointLast(b) || a.index - b.index,
  );
  return {
    mode: stageMode ? "stage" : "date",
    total,
    stages: stageList,
    startDay,
    lanes,
    entries: sorted,
    byId: new Map(sorted.map((e) => [e.id, e])),
    height: top,
    today: todayU,
    todayStage,
    bands,
    ticks,
    unit,
  };
}

/** Vertical centre of an entry, in px from the top of the chart body. */
export function centerY(layout: Layout, e: Entry): number {
  const lane = layout.lanes[e.lane];
  if (!lane) return 0;
  const rowH = lane.events ? EVENT_ROW_H : ROW_H;
  const pad = lane.events ? 4 : LANE_PAD;
  return lane.top + pad + e.row * rowH + rowH / 2;
}

/** The dates or stages of an entry, in words. */
export function whenText(layout: Layout, e: Entry, long = false): string {
  if (e.when) return e.when;
  if (layout.mode === "stage") {
    const a = layout.stages[e.sa]?.label ?? "";
    const b = layout.stages[e.sb]?.label ?? "";
    if (e.u0 === e.u1) return !long ? a : e.edge === "end" ? `End of ${a}` : e.edge === "start" ? `Start of ${a}` : a;
    return e.sa === e.sb ? a : `${a} → ${b}`;
  }
  const a = layout.startDay + Math.floor(e.u0);
  const b = e.u0 === e.u1 ? a : layout.startDay + e.u1 - 1;
  return rangeText(a, b, long);
}

/** Short date for the phone list's date column; empty in stage mode. */
export function sideDate(layout: Layout, e: Entry): { top: string; bottom?: string } {
  if (layout.mode === "stage") return { top: "" };
  const a = layout.startDay + Math.floor(e.u0);
  const b = e.u0 === e.u1 ? a : layout.startDay + e.u1 - 1;
  return a === b ? { top: shortDate(a) } : { top: shortDate(a), bottom: shortDate(b) };
}

/** The group an entry falls under in the phone list: its month, or its stage. */
export function groupOf(layout: Layout, e: Entry): { key: string; label: string; when?: string; index: number } {
  if (layout.mode === "stage") {
    const s = layout.stages[e.sa];
    return { key: s?.id ?? String(e.sa), label: s?.label ?? "", when: s?.when, index: e.sa };
  }
  const t = ymd(layout.startDay + Math.floor(e.u0));
  return { key: `${t.y}-${t.m}`, label: `${monthLong(t.m)} ${t.y}`, index: t.y * 12 + t.m };
}

export const STATE_LABEL: Record<TimelineState, string> = { done: "Done", now: "Now", next: "Next", risk: "At risk" };
