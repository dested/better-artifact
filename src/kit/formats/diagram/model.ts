// The diagram's data model and layout: what the root reads from its children (nodes, edges, groups, the
// flow), where every box goes, and how every arrow is routed. Pure functions of the props, so the server
// and the client draw the same picture.
import { Children, Fragment, isValidElement, type ReactElement, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export type DiagramKind =
  | "device" | "phone" | "desktop" | "app" | "service" | "database" | "queue" | "storage"
  | "person" | "team" | "external" | "cloud" | "network" | "module" | "file" | "bot" | "lock";

export type DiagramTone = "brand" | "sky" | "violet" | "amber" | "emerald" | "rose" | "zinc";

export type DiagramNodeProps = {
  /** Unique; the page's #hash when the box is picked. */
  id: string;
  /** Short: two or three words. */
  label: string;
  /** One short line under the label, on the box. */
  line?: string;
  /** Picks the icon: device, phone, app, service, database, person, network… */
  kind?: DiagramKind;
  /** Any lucide icon; overrides the kind's. */
  icon?: LucideIcon;
  /** The icon tile's colour; the brand by default. */
  tone?: DiagramTone;
  /** Grid column, from 0. Halves are fine (1.5). Give every box col and row, or none. */
  col?: number;
  /** Grid row, from 0. Halves are fine. */
  row?: number;
  /** Fields at the top of the detail, in order: { Runs: "Swift", Where: <Code>…</Code> }. */
  fields?: Record<string, ReactNode>;
  /** The detail's body: any blocks. */
  children?: ReactNode;
};

export type DiagramEdgeProps = {
  /** A node id. */
  from: string;
  /** A node id. */
  to: string;
  /** Short, on the arrow: "25 a second", "encrypted UDP". */
  label?: string;
  /** Longer, in both nodes' connection lists. */
  note?: ReactNode;
  /** A fallback, optional or occasional path. */
  dashed?: boolean;
  /** Two-way: arrowheads at both ends. */
  both?: boolean;
};

export type DiagramGroupProps = {
  id: string;
  /** The region's name, drawn at its top-left. */
  label: string;
  icon?: LucideIcon;
  /** The nodes (and any edges) inside it. */
  children?: ReactNode;
};

export type DiagramFlowProps = {
  /** The flow's heading in the side panel: what happens, as a point. */
  title: string;
  /** <DiagramStep>s, in order. */
  children?: ReactNode;
};

export type DiagramStepProps = {
  /** The #hash when the step is picked; defaults to step-1, step-2… */
  id?: string;
  title: string;
  /** Node ids this step lights up; edges between them light up too. */
  focus: string[];
  children?: ReactNode;
};

/** A box on the diagram. Its body opens in the side panel. */
export function DiagramNode(_props: DiagramNodeProps): ReactNode {
  return null;
}
/** An arrow between two nodes. */
export function DiagramEdge(_props: DiagramEdgeProps): ReactNode {
  return null;
}
/** A region around the nodes inside it: a device, a team, a network. */
export function DiagramGroup(_props: DiagramGroupProps): ReactNode {
  return null;
}
/** A walk through the diagram, step by step, in the side panel. */
export function DiagramFlow(_props: DiagramFlowProps): ReactNode {
  return null;
}
/** One step of a <DiagramFlow>: picking it lights up its nodes. */
export function DiagramStep(_props: DiagramStepProps): ReactNode {
  return null;
}

export type NodeEntry = DiagramNodeProps & { group?: string; index: number };
export type EdgeEntry = DiagramEdgeProps & { index: number };
export type GroupEntry = Omit<DiagramGroupProps, "children">;
export type StepEntry = Omit<DiagramStepProps, "id"> & { id: string; index: number };
export type Model = {
  nodes: NodeEntry[];
  edges: EdgeEntry[];
  groups: GroupEntry[];
  flow: { title: string; steps: StepEntry[] } | null;
  /** Everything else placed in the root: blocks, read in the side panel under the flow. */
  notes: ReactNode[];
};

// isValidElement can't narrow props by component; the `type` check beside each call does.
const el = <P,>(c: ReactElement): ReactElement<P> => c as ReactElement<P>;

/** Read the root's children in source order, looking through fragments and arrays. */
export function collect(children: ReactNode): Model {
  const m: Model = { nodes: [], edges: [], groups: [], flow: null, notes: [] };
  const walk = (node: ReactNode, group: string | undefined, top: boolean) => {
    for (const c of Children.toArray(node)) {
      if (!isValidElement(c)) {
        if (top && (typeof c === "string" || typeof c === "number")) m.notes.push(c);
        continue;
      }
      if (c.type === Fragment) walk(el<{ children?: ReactNode }>(c).props.children, group, top);
      else if (c.type === DiagramNode) m.nodes.push({ ...el<DiagramNodeProps>(c).props, group, index: m.nodes.length });
      else if (c.type === DiagramEdge) m.edges.push({ ...el<DiagramEdgeProps>(c).props, index: m.edges.length });
      else if (c.type === DiagramGroup) {
        const { children: inner, ...g } = el<DiagramGroupProps>(c).props;
        m.groups.push(g);
        walk(inner, g.id, false);
      } else if (c.type === DiagramFlow) {
        const p = el<DiagramFlowProps>(c).props;
        const steps: StepEntry[] = [];
        for (const s of Children.toArray(p.children)) {
          if (!isValidElement(s) || s.type !== DiagramStep) continue;
          const sp = el<DiagramStepProps>(s).props;
          steps.push({ ...sp, id: sp.id ?? `step-${steps.length + 1}`, index: steps.length });
        }
        m.flow = { title: p.title, steps };
      } else if (top) m.notes.push(c);
    }
  };
  walk(children, undefined, true);
  const known = new Set(m.nodes.map((n) => n.id));
  m.edges = m.edges.filter((e) => known.has(e.from) && known.has(e.to) && e.from !== e.to);
  return m;
}

// ── Layout ────────────────────────────────────────────────────────────────

export const NODE_W = 248;
export const NODE_H = 84;
export const GAP_X = 140;
export const GAP_Y = 76;
const GROUP_PAD = 20;
const GROUP_HEAD = 30;
const WORLD_PAD = 32;
const CORNER = 12;
const LANE = 12;
const LABEL_MAX_W = 168;
const LABEL_CHAR = 6.6; // Geist Mono at 11px
const LABEL_LINE = 15;

export type Rect = { x: number; y: number; w: number; h: number };
export type Pt = { x: number; y: number };
export type NodeGeo = Rect & { id: string };
export type GroupGeo = Rect & { id: string; label: string; icon?: LucideIcon };
export type LabelGeo = Rect & { text: string; lines: number };
export type EdgeGeo = { index: number; from: string; to: string; d: string; heads: string[]; label?: LabelGeo; dashed: boolean };
export type Geometry = { w: number; h: number; nodes: Record<string, NodeGeo>; groups: GroupGeo[]; edges: EdgeGeo[] };

export type Direction = "right" | "down";

/** Grid places for every node: their own col/row when all have them, else layered from the edges. */
function places(nodes: NodeEntry[], edges: EdgeEntry[], direction: Direction): Map<string, { col: number; row: number }> {
  const out = new Map<string, { col: number; row: number }>();
  if (nodes.every((n) => n.col !== undefined && n.row !== undefined)) {
    for (const n of nodes) out.set(n.id, { col: n.col ?? 0, row: n.row ?? 0 });
    return out;
  }
  const ids = nodes.map((n) => n.id);
  const at = new Map(ids.map((id, i) => [id, i]));
  const succ: number[][] = ids.map(() => []);
  for (const e of edges) {
    const a = at.get(e.from);
    const b = at.get(e.to);
    if (a !== undefined && b !== undefined) succ[a]?.push(b);
  }
  // Drop the edges that close a cycle (depth-first, declaration order), keep the rest as a DAG.
  const state = ids.map(() => 0);
  const dag: [number, number][] = [];
  const visit = (v: number) => {
    state[v] = 1;
    for (const w of succ[v] ?? []) {
      if (state[w] === 1) continue;
      dag.push([v, w]);
      if (state[w] === 0) visit(w);
    }
    state[v] = 2;
  };
  ids.forEach((_, i) => {
    if (state[i] === 0) visit(i);
  });
  // Longest path from the sources.
  const rank = ids.map(() => 0);
  const indeg = ids.map(() => 0);
  for (const [, w] of dag) indeg[w] = (indeg[w] ?? 0) + 1;
  const queue = ids.map((_, i) => i).filter((i) => indeg[i] === 0);
  while (queue.length) {
    const v = queue.shift();
    if (v === undefined) break;
    for (const [a, w] of dag) {
      if (a !== v) continue;
      rank[w] = Math.max(rank[w] ?? 0, (rank[v] ?? 0) + 1);
      indeg[w] = (indeg[w] ?? 0) - 1;
      if (indeg[w] === 0) queue.push(w);
    }
  }
  const layerCount = Math.max(0, ...rank) + 1;
  const layers: number[][] = Array.from({ length: layerCount }, () => []);
  ids.forEach((_, i) => layers[rank[i] ?? 0]?.push(i));
  // Barycentre sweeps, down then up, to untangle crossings.
  const pos = new Map<number, number>();
  const index = () => layers.forEach((l) => l.forEach((v, i) => pos.set(v, i)));
  index();
  const neighbours = (v: number, up: boolean) => dag.filter(([a, b]) => (up ? b === v : a === v)).map(([a, b]) => (up ? a : b));
  for (let pass = 0; pass < 4; pass++) {
    const up = pass % 2 === 0;
    const order = up ? layers.slice(1) : layers.slice(0, -1).reverse();
    for (const layer of order) {
      const key = new Map(layer.map((v) => {
        const ns = neighbours(v, up);
        const k = ns.length ? ns.reduce((s, n) => s + (pos.get(n) ?? 0), 0) / ns.length : (pos.get(v) ?? 0);
        return [v, k];
      }));
      layer.sort((a, b) => (key.get(a) ?? 0) - (key.get(b) ?? 0) || a - b);
      index();
    }
  }
  const widest = Math.max(1, ...layers.map((l) => l.length));
  layers.forEach((layer, r) => {
    layer.forEach((v, i) => {
      const id = ids[v];
      if (id === undefined) return;
      const across = i + (widest - layer.length) / 2;
      out.set(id, direction === "right" ? { col: r, row: across } : { col: across, row: r });
    });
  });
  return out;
}

type Side = "l" | "r" | "t" | "b";
type Plan = { e: EdgeEntry; a: NodeGeo; b: NodeGeo; sa: Side; sb: Side; kind: "h" | "v" | "c"; mid: number; offA: number; offB: number };

const clampN = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const cx = (r: Rect) => r.x + r.w / 2;
const cy = (r: Rect) => r.y + r.h / 2;
const inflate = (r: Rect, d: number): Rect => ({ x: r.x - d, y: r.y - d, w: r.w + 2 * d, h: r.h + 2 * d });
const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

function segRect(p: Pt, q: Pt): Rect {
  return { x: Math.min(p.x, q.x), y: Math.min(p.y, q.y), w: Math.abs(p.x - q.x) || 0.5, h: Math.abs(p.y - q.y) || 0.5 };
}

export function layout(model: Model, direction: Direction = "right"): Geometry {
  const place = places(model.nodes, model.edges, direction);
  const nodes: Record<string, NodeGeo> = {};
  for (const n of model.nodes) {
    const p = place.get(n.id) ?? { col: 0, row: 0 };
    nodes[n.id] = { id: n.id, x: p.col * (NODE_W + GAP_X), y: p.row * (NODE_H + GAP_Y), w: NODE_W, h: NODE_H };
  }
  const all = Object.values(nodes);

  const groups: GroupGeo[] = [];
  for (const g of model.groups) {
    const members = model.nodes.filter((n) => n.group === g.id).map((n) => nodes[n.id]).filter((r): r is NodeGeo => r !== undefined);
    if (!members.length) continue;
    const x0 = Math.min(...members.map((r) => r.x)) - GROUP_PAD;
    const y0 = Math.min(...members.map((r) => r.y)) - GROUP_PAD - GROUP_HEAD;
    const x1 = Math.max(...members.map((r) => r.x + r.w)) + GROUP_PAD;
    const y1 = Math.max(...members.map((r) => r.y + r.h)) + GROUP_PAD;
    groups.push({ id: g.id, label: g.label, icon: g.icon, x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
  }

  const hits = (p: Pt, q: Pt, skip: NodeGeo[]) => {
    const s = segRect(p, q);
    return all.some((r) => !skip.includes(r) && overlaps(s, inflate(r, 8)));
  };

  // 1. Which sides each edge leaves and enters, and the line its middle run follows.
  const plans: Plan[] = [];
  for (const e of model.edges) {
    const a = nodes[e.from];
    const b = nodes[e.to];
    if (!a || !b) continue;
    const skip = [a, b];
    const right = b.x >= a.x + a.w;
    const left = b.x + b.w <= a.x;
    const below = b.y >= a.y + a.h;
    const above = b.y + b.h <= a.y;
    const vertical = (): Plan | null => {
      if (!below && !above) return null;
      const ay = below ? a.y + a.h : a.y;
      const by = below ? b.y : b.y + b.h;
      const cands = below ? [b.y - GAP_Y / 2, ay + GAP_Y / 2] : [b.y + b.h + GAP_Y / 2, ay - GAP_Y / 2];
      for (const my of cands) {
        if (!hits({ x: cx(a), y: ay }, { x: cx(a), y: my }, skip) && !hits({ x: cx(a), y: my }, { x: cx(b), y: my }, skip) && !hits({ x: cx(b), y: my }, { x: cx(b), y: by }, skip))
          return { e, a, b, sa: below ? "b" : "t", sb: below ? "t" : "b", kind: "v", mid: my, offA: 0, offB: 0 };
      }
      return null;
    };
    if (right || left) {
      const ax = right ? a.x + a.w : a.x;
      const bx = right ? b.x : b.x + b.w;
      const cands = right ? [bx - GAP_X / 2, ax + GAP_X / 2] : [bx + GAP_X / 2, ax - GAP_X / 2];
      const ok = cands.find((mx) => !hits({ x: ax, y: cy(a) }, { x: mx, y: cy(a) }, skip) && !hits({ x: mx, y: cy(a) }, { x: mx, y: cy(b) }, skip) && !hits({ x: mx, y: cy(b) }, { x: bx, y: cy(b) }, skip));
      const v = ok === undefined ? vertical() : null;
      plans.push(v ?? { e, a, b, sa: right ? "r" : "l", sb: right ? "l" : "r", kind: "h", mid: ok ?? cands[0] ?? ax, offA: 0, offB: 0 });
      continue;
    }
    const v = vertical();
    if (v) {
      plans.push(v);
      continue;
    }
    // Same column with something in between, or overlapping boxes: loop round the right-hand side.
    const lo = Math.min(a.y, b.y);
    const hi = Math.max(a.y + a.h, b.y + b.h);
    const between = all.filter((r) => r.y < hi && r.y + r.h > lo && r.x < Math.max(a.x + a.w, b.x + b.w) && r.x + r.w > Math.min(a.x, b.x));
    const gx = Math.max(...between.map((r) => r.x + r.w), a.x + a.w, b.x + b.w) + 34;
    plans.push({ e, a, b, sa: "r", sb: "r", kind: "c", mid: gx, offA: 0, offB: 0 });
  }

  // 2. Spread the ends that share a side, ordered by where the other end is, so lines don't cross at the box.
  const ends = new Map<string, { plan: Plan; end: "a" | "b"; key: number; tie: number }[]>();
  for (const plan of plans) {
    for (const end of ["a", "b"] as const) {
      const self = end === "a" ? plan.a : plan.b;
      const other = end === "a" ? plan.b : plan.a;
      const side = end === "a" ? plan.sa : plan.sb;
      const k = `${self.id}|${side}`;
      const list = ends.get(k) ?? [];
      const horiz = side === "l" || side === "r";
      list.push({ plan, end, key: horiz ? cy(other) : cx(other), tie: horiz ? cx(other) : cy(other) });
      ends.set(k, list);
    }
  }
  for (const [k, list] of ends) {
    const side = k.slice(k.lastIndexOf("|") + 1);
    const len = side === "l" || side === "r" ? NODE_H : NODE_W;
    list.sort((p, q) => p.key - q.key || p.tie - q.tie);
    const step = Math.min(side === "l" || side === "r" ? 18 : 28, (len - 24) / Math.max(1, list.length));
    const offs = list.map((_, i) => (i - (list.length - 1) / 2) * step);
    // A single end whose other box sits level with this one keeps the middle, so its line runs straight.
    const self = list[0]?.end === "a" ? list[0]?.plan.a : list[0]?.plan.b;
    const mid = self ? (side === "l" || side === "r" ? cy(self) : cx(self)) : 0;
    const level = list.map((it, i) => (Math.abs(it.key - mid) < 1 ? i : -1)).filter((i) => i !== -1);
    const shiftBy = level.length === 1 ? (offs[level[0] ?? 0] ?? 0) : 0;
    const room = len / 2 - 10;
    list.forEach((it, i) => {
      const off = clampN((offs[i] ?? 0) - shiftBy, -room, room);
      if (it.end === "a") it.plan.offA = off;
      else it.plan.offB = off;
    });
  }

  // 3. Middle runs that share a gap get their own lanes where their spans overlap.
  for (const kind of ["h", "v", "c"] as const) {
    const byLine = new Map<number, { plan: Plan; lo: number; hi: number }[]>();
    for (const plan of plans) {
      if (plan.kind !== kind) continue;
      const span = kind === "v" ? [cx(plan.a) + plan.offA, cx(plan.b) + plan.offB] : [cy(plan.a) + plan.offA, cy(plan.b) + plan.offB];
      const lo = Math.min(span[0] ?? 0, span[1] ?? 0);
      const hi = Math.max(span[0] ?? 0, span[1] ?? 0);
      if (hi - lo < 1) continue;
      const key = Math.round(plan.mid);
      const list = byLine.get(key) ?? [];
      list.push({ plan, lo, hi });
      byLine.set(key, list);
    }
    for (const list of byLine.values()) {
      if (list.length < 2) continue;
      list.sort((p, q) => p.lo - q.lo || p.hi - q.hi);
      const lanes: number[] = [];
      const laneOf = list.map((it) => {
        let i = lanes.findIndex((end) => end < it.lo - 6);
        if (i === -1) {
          i = lanes.length;
          lanes.push(it.hi);
        } else lanes[i] = it.hi;
        return i;
      });
      if (lanes.length < 2) continue;
      list.forEach((it, i) => {
        it.plan.mid += ((laneOf[i] ?? 0) - (lanes.length - 1) / 2) * LANE;
      });
    }
  }

  // 4. Points for each route.
  const port = (r: Rect, side: Side, off: number): Pt =>
    side === "l" ? { x: r.x, y: cy(r) + off } : side === "r" ? { x: r.x + r.w, y: cy(r) + off } : side === "t" ? { x: cx(r) + off, y: r.y } : { x: cx(r) + off, y: r.y + r.h };
  const routes = plans.map((plan) => {
    const pa = port(plan.a, plan.sa, plan.offA);
    const pb = port(plan.b, plan.sb, plan.offB);
    let pts: Pt[];
    if (plan.kind === "h") {
      // A small jog between near-level ports straightens when the far port can move.
      if (Math.abs(pa.y - pb.y) < CORNER * 2 && pa.y > plan.b.y + 10 && pa.y < plan.b.y + plan.b.h - 10) pb.y = pa.y;
      pts = Math.abs(pa.y - pb.y) < 0.5 ? [pa, pb] : [pa, { x: plan.mid, y: pa.y }, { x: plan.mid, y: pb.y }, pb];
    } else if (plan.kind === "v") {
      if (Math.abs(pa.x - pb.x) < CORNER * 2 && pa.x > plan.b.x + 10 && pa.x < plan.b.x + plan.b.w - 10) pb.x = pa.x;
      pts = Math.abs(pa.x - pb.x) < 0.5 ? [pa, pb] : [pa, { x: pa.x, y: plan.mid }, { x: pb.x, y: plan.mid }, pb];
    } else pts = [pa, { x: plan.mid, y: pa.y }, { x: plan.mid, y: pb.y }, pb];
    return { plan, pts };
  });

  // 5. Labels: on the longest run, at the first spot that clears every box and every earlier label.
  const placed: Rect[] = [];
  const labels = new Map<number, LabelGeo>();
  for (const { plan, pts } of routes) {
    const text = plan.e.label;
    if (!text) continue;
    const perLine = Math.floor((LABEL_MAX_W - 16) / LABEL_CHAR);
    const lines = Math.max(1, Math.ceil(text.length / perLine));
    const w = lines > 1 ? LABEL_MAX_W : Math.ceil(text.length * LABEL_CHAR + 16);
    const h = lines * LABEL_LINE + 6;
    const segs = pts.slice(1).map((q, i) => {
      const p = pts[i] ?? q;
      return { p, q, len: Math.abs(q.x - p.x) + Math.abs(q.y - p.y) };
    });
    segs.sort((s, t) => t.len - s.len);
    let best: LabelGeo | null = null;
    outer: for (const s of segs) {
      for (const t of [0.5, 0.32, 0.68, 0.2, 0.8]) {
        const x = s.p.x + (s.q.x - s.p.x) * t;
        const y = s.p.y + (s.q.y - s.p.y) * t;
        const box = { x: x - w / 2, y: y - h / 2, w, h };
        const fallback: LabelGeo = { ...box, text, lines };
        best ??= fallback;
        if (all.some((r) => overlaps(box, inflate(r, 4))) || placed.some((r) => overlaps(box, inflate(r, 3)))) continue;
        best = fallback;
        break outer;
      }
    }
    if (best) {
      placed.push(best);
      labels.set(plan.e.index, best);
    }
  }

  // 6. Bounds, then shift everything so the world starts at the padding.
  const rects: Rect[] = [...all, ...groups, ...placed, ...routes.flatMap((r) => r.pts.map((p) => ({ x: p.x, y: p.y, w: 0, h: 0 })))];
  const minX = Math.min(...rects.map((r) => r.x), 0) - WORLD_PAD;
  const minY = Math.min(...rects.map((r) => r.y), 0) - WORLD_PAD;
  const maxX = Math.max(...rects.map((r) => r.x + r.w), 0) + WORLD_PAD;
  const maxY = Math.max(...rects.map((r) => r.y + r.h), 0) + WORLD_PAD;
  const sx = (v: number) => Math.round((v - minX) * 10) / 10;
  const sy = (v: number) => Math.round((v - minY) * 10) / 10;
  const shift = <R extends Rect>(r: R): R => ({ ...r, x: sx(r.x), y: sy(r.y) });

  const outNodes: Record<string, NodeGeo> = {};
  for (const [id, r] of Object.entries(nodes)) outNodes[id] = shift(r);
  const edges: EdgeGeo[] = routes.map(({ plan, pts }) => {
    const p = pts.map((q) => ({ x: sx(q.x), y: sy(q.y) }));
    const heads = [arrowhead(p, "end")];
    if (plan.e.both) heads.push(arrowhead(p, "start"));
    const lab = labels.get(plan.e.index);
    return { index: plan.e.index, from: plan.e.from, to: plan.e.to, d: roundedPath(p), heads, label: lab ? shift(lab) : undefined, dashed: plan.e.dashed === true };
  });
  return { w: Math.ceil(maxX - minX), h: Math.ceil(maxY - minY), nodes: outNodes, groups: groups.map(shift), edges };
}

const HEAD_L = 9;
const HEAD_W = 4.5;

function arrowhead(pts: Pt[], at: "start" | "end"): string {
  const tip = at === "end" ? pts[pts.length - 1] : pts[0];
  const prev = at === "end" ? pts[pts.length - 2] : pts[1];
  if (!tip || !prev) return "";
  const len = Math.hypot(tip.x - prev.x, tip.y - prev.y) || 1;
  const ux = (tip.x - prev.x) / len;
  const uy = (tip.y - prev.y) / len;
  const bx = tip.x - ux * HEAD_L;
  const by = tip.y - uy * HEAD_L;
  const f = (n: number) => Math.round(n * 10) / 10;
  return `${f(tip.x)},${f(tip.y)} ${f(bx - uy * HEAD_W)},${f(by + ux * HEAD_W)} ${f(bx + uy * HEAD_W)},${f(by - ux * HEAD_W)}`;
}

/** An orthogonal polyline with rounded corners. */
function roundedPath(pts: Pt[]): string {
  const first = pts[0];
  if (!first) return "";
  const f = (n: number) => Math.round(n * 10) / 10;
  let d = `M${f(first.x)} ${f(first.y)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i - 1];
    const c = pts[i];
    const n = pts[i + 1];
    if (!p || !c || !n) continue;
    const lin = Math.hypot(c.x - p.x, c.y - p.y);
    const lout = Math.hypot(n.x - c.x, n.y - c.y);
    const r = Math.min(CORNER, lin / 2, lout / 2);
    const ix = c.x - ((c.x - p.x) / (lin || 1)) * r;
    const iy = c.y - ((c.y - p.y) / (lin || 1)) * r;
    const ox = c.x + ((n.x - c.x) / (lout || 1)) * r;
    const oy = c.y + ((n.y - c.y) / (lout || 1)) * r;
    d += ` L${f(ix)} ${f(iy)} Q${f(c.x)} ${f(c.y)} ${f(ox)} ${f(oy)}`;
  }
  const last = pts[pts.length - 1];
  if (last && pts.length > 1) d += ` L${f(last.x)} ${f(last.y)}`;
  return d;
}

/** The nodes and edges a pick lights up: a node and its neighbours, or a step's focus and the edges inside it. */
export type Hot = { nodes: Set<string>; edges: Set<number>; primary: string | null };

export function hotFor(model: Model, selected: string | null, step: StepEntry | null): Hot | null {
  if (selected) {
    const nodes = new Set([selected]);
    const edges = new Set<number>();
    for (const e of model.edges) {
      if (e.from !== selected && e.to !== selected) continue;
      edges.add(e.index);
      nodes.add(e.from === selected ? e.to : e.from);
    }
    return { nodes, edges, primary: selected };
  }
  if (step) {
    const nodes = new Set(step.focus);
    const edges = new Set(model.edges.filter((e) => nodes.has(e.from) && nodes.has(e.to)).map((e) => e.index));
    return { nodes, edges, primary: null };
  }
  return null;
}
