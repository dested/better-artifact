// The Diagram root: a light header with the title and figures, the drawing on a canvas you can pan and
// zoom, and a side panel that holds the walk-through and opens a box's detail when it is picked.
// Phone: the drawing fits the width, then every box as a card. Without JS: the drawing scrolls, and every
// box's detail reads in order below the walk-through.
import {
  useEffect, useMemo, useRef, useState,
  type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode,
} from "react";
import { ArrowLeft, ArrowLeftRight, ArrowRight, Maximize, Minus, Plus, X } from "lucide-react";
import { useBrand } from "../../brand-context";
import { cn } from "../../lib";
import { Logo, type HeroStat } from "../../report";
import { Path } from "../../ui";
import { collect, hotFor, layout, type Direction, type EdgeEntry, type Geometry, type Hot, type Model, type NodeEntry, type Rect } from "./model";
import { NodeTile, World } from "./world";

export type DiagramProps = {
  /** The point of the drawing, as a sentence; the page's <h1>. */
  title: string;
  /** One or two sentences under the title. */
  summary?: ReactNode;
  /** As-of date, written out: "December 10, 2026". */
  date?: string;
  /** Two to four headline figures, beside the title. */
  stats?: HeroStat[];
  /** Footer: full Windows paths or URLs of the sources. */
  sources?: (string | ReactNode)[];
  /** For boxes without col/row: the way the layers run. Default "right". */
  direction?: Direction;
  children: ReactNode;
};

const WIDE = "(min-width: 1024px)";
const isWide = () => typeof window !== "undefined" && window.matchMedia(WIDE).matches;
const MIN_K = 0.2;
const MAX_K = 2.5;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function setHash(id: string | null) {
  try {
    history.replaceState(history.state, "", id ? `#${id}` : `${location.pathname}${location.search}`);
  } catch {
    /* sandboxed: the pick still changes */
  }
}

export function Diagram({ title, summary, date, stats, sources, direction = "right", children }: DiagramProps) {
  const brand = useBrand();
  const model = useMemo(() => collect(children), [children]);
  const geo = useMemo(() => layout(model, direction), [model, direction]);
  const nodeIds = useMemo(() => new Set(model.nodes.map((n) => n.id)), [model]);
  const steps = model.flow?.steps ?? [];
  const stepIds = useMemo(() => new Set(steps.map((s) => s.id)), [steps]);
  const groupLabel = (id: string | undefined) => model.groups.find((g) => g.id === id)?.label;

  const [selected, setSelected] = useState<string | null>(null);
  const [stepId, setStepId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const step = steps.find((s) => s.id === stepId) ?? null;
  const hot = useMemo(() => hotFor(model, selected, step), [model, selected, step]);
  const selNode = model.nodes.find((n) => n.id === selected) ?? null;

  const api = useRef<CanvasApi | null>(null);
  const panel = useRef<HTMLElement>(null);
  const overviewScroll = useRef(0);
  const fromHash = useRef<string | null>(null);

  const pick = (id: string, how: { reveal: boolean }) => {
    if (selected === null && panel.current) overviewScroll.current = panel.current.scrollTop;
    setSelected(id);
    setStepId(null);
    setHash(id);
    if (how.reveal) api.current?.reveal([id]);
  };
  const clear = () => {
    setSelected(null);
    setStepId(null);
    setHash(null);
  };
  const pickStep = (id: string) => {
    if (stepId === id) return clear();
    const s = steps.find((x) => x.id === id);
    setSelected(null);
    setStepId(id);
    setHash(id);
    if (s) api.current?.reveal(s.focus);
  };

  // Mount: read the hash, then switch from "everything in order" to the app.
  useEffect(() => {
    const read = () => decodeURIComponent(window.location.hash.slice(1));
    const take = (h: string) => {
      if (nodeIds.has(h)) {
        setSelected(h);
        setStepId(null);
      } else if (stepIds.has(h)) {
        setStepId(h);
        setSelected(null);
      }
    };
    const h = read();
    take(h);
    fromHash.current = nodeIds.has(h) || stepIds.has(h) ? h : null;
    setReady(true);
    const onHash = () => {
      const v = read();
      take(v);
      if (nodeIds.has(v)) api.current?.reveal([v]);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [nodeIds, stepIds]);

  // Once the app is laid out (the canvas has fitted itself), bring a linked pick into view.
  useEffect(() => {
    if (!ready) return;
    const h = fromHash.current;
    fromHash.current = null;
    if (isWide()) window.scrollTo(0, 0);
    if (!h) return;
    const s = steps.find((x) => x.id === h);
    api.current?.reveal(s ? s.focus : [h]);
    if (!isWide()) document.getElementById(h)?.scrollIntoView({ block: "start" });
  }, [ready]);

  // The panel opens a node at its top and returns to where the overview was.
  useEffect(() => {
    if (!ready || !panel.current || !isWide()) return;
    panel.current.scrollTop = selected ? 0 : overviewScroll.current;
  }, [selected, ready]);

  // Esc closes the pick; ← → walk the flow when a step is on.
  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  keys.current = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
    const t = e.target;
    if (t instanceof HTMLElement && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName) || t.closest("[data-dg-viewport]"))) return;
    if (e.key === "Escape" && (selected || stepId)) {
      e.preventDefault();
      clear();
    } else if (step && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
      const next = steps[step.index + (e.key === "ArrowRight" ? 1 : -1)];
      if (next) {
        e.preventDefault();
        pickStep(next.id);
        document.getElementById(next.id)?.querySelector("button")?.focus({ preventScroll: true });
      }
    }
  };
  useEffect(() => {
    const on = (e: KeyboardEvent) => keys.current(e);
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);

  const edgesOf = (id: string) => model.edges.filter((e) => e.from === id || e.to === id);
  const labelOf = (id: string) => model.nodes.find((n) => n.id === id);
  const panelLink = (id: string) => (e: ReactMouseEvent<HTMLAnchorElement>) => {
    if (!ready || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    pick(id, { reveal: true });
    if (!isWide()) document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const showParts = !model.flow && model.notes.length === 0;

  return (
    <div
      data-art-format="diagram"
      data-ready={ready ? "" : undefined}
      data-mode={selected ? "node" : "overview"}
      className="dg-root flex min-h-screen flex-col bg-white text-zinc-950"
    >
      <header data-dg-header className="shrink-0 border-b border-zinc-200 bg-white px-[max(20px,env(safe-area-inset-left,0px))] lg:px-8">
        <div className="flex h-14 items-center justify-between gap-4 lg:h-[52px]">
          <div className="flex min-w-0 items-center gap-2.5">
            <Logo size="sm" />
            <span className="truncate text-[14px] font-semibold tracking-[-0.01em] text-zinc-800">{brand.name}</span>
          </div>
          {date ? <span className="shrink-0 text-[13px] text-zinc-500 tabular-nums">{date}</span> : null}
        </div>
        <div className={cn("grid gap-5 pt-1 pb-6 lg:pb-6", stats?.length ? "xl:grid-cols-[minmax(0,1fr)_auto] xl:items-end xl:gap-12" : "")}>
          <div className="min-w-0">
            <h1 className="dg-display max-w-[30ch] text-balance text-[clamp(26px,2.7vw,36px)] leading-[1.08] font-semibold tracking-[-0.03em]">{title}</h1>
            {summary ? <p className="mt-3 max-w-[80ch] text-pretty text-[14.5px] leading-relaxed text-zinc-600 lg:text-[15px]">{summary}</p> : null}
          </div>
          {stats?.length ? (
            <dl className="grid grid-cols-2 gap-x-5 gap-y-3.5 rounded-2xl bg-zinc-50 p-4 ring-1 ring-zinc-200/80 ring-inset sm:flex sm:gap-0 sm:rounded-none sm:bg-transparent sm:p-0 sm:ring-0">
              {stats.map((s) => (
                <div key={s.label} className="min-w-0 sm:w-[150px] sm:border-l sm:border-zinc-200 sm:pl-5 sm:first:border-l-0 sm:first:pl-0 xl:first:border-l xl:first:pl-5">
                  <dd className="dg-display text-[21px] leading-none font-semibold tracking-[-0.03em] text-zinc-950 tabular-nums sm:text-[26px]">{s.value}</dd>
                  <dt className="mt-1.5 text-[12px] leading-snug text-zinc-500 sm:text-[12.5px]">{s.label}</dt>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
      </header>

      <div data-dg-stage className="flex flex-1 flex-col lg:min-h-0 lg:flex-row">
        <Canvas geo={geo} model={model} hot={hot} title={title} ready={ready} apiRef={api} onPick={(id) => pick(id, { reveal: false })} onBackground={clear} />

        {selNode ? (
          <div data-dg-peek className="flex items-center gap-3 border-b border-zinc-200 bg-white px-5 py-3 lg:hidden">
            <NodeTile node={selNode} className="size-9 rounded-[10px]" />
            <div className="min-w-0 flex-1">
              <div className="dg-display truncate text-[15px] font-semibold tracking-[-0.01em]">{selNode.label}</div>
              {selNode.line ? <div className="truncate text-[12.5px] text-zinc-500">{selNode.line}</div> : null}
            </div>
            <a href={`#${selNode.id}`} className="shrink-0 rounded-full bg-zinc-950 px-3.5 py-1.5 text-[13px] font-semibold text-white no-underline hover:bg-zinc-800 hover:text-white">
              Details
            </a>
            <button type="button" aria-label="Close" onClick={clear} className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-zinc-500 hover:bg-zinc-100">
              <X className="size-4" />
            </button>
          </div>
        ) : null}

        <aside ref={panel} data-dg-panel aria-label="Details" className="dg-panel flex flex-col bg-white lg:w-[420px] lg:shrink-0 lg:overflow-y-auto lg:overscroll-contain lg:border-l lg:border-zinc-200 xl:w-[460px]">
          <div data-dg-overview className="flex flex-col">
            {model.flow ? (
              <section className="px-5 pt-8 pb-6 lg:px-7 lg:pt-7">
                <h2 className="dg-display text-[20px] leading-snug font-semibold tracking-[-0.02em] text-balance">{model.flow.title}</h2>
                <ol className="mt-4 flex flex-col gap-1.5">
                  {steps.map((s) => {
                    const on = stepId === s.id;
                    return (
                      <li
                        key={s.id}
                        id={s.id}
                        onClick={(e) => {
                          if (e.target instanceof HTMLElement && e.target.closest("button, a")) return;
                          pickStep(s.id);
                        }}
                        className={cn(
                          "group/step relative cursor-pointer rounded-2xl px-3 py-3 transition-colors",
                          on ? "bg-brand-50 ring-1 ring-brand-200" : "hover:bg-zinc-50",
                        )}
                      >
                        <button type="button" aria-pressed={on} onClick={() => pickStep(s.id)} className="flex w-full cursor-pointer items-start gap-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-lg">
                          <span
                            className={cn(
                              "dg-display mt-px grid size-6 shrink-0 place-items-center rounded-full text-[12px] font-semibold tabular-nums transition-colors",
                              on ? "bg-brand-600 text-white" : "bg-zinc-100 text-zinc-600 ring-1 ring-zinc-200 ring-inset group-hover/step:bg-white",
                            )}
                          >
                            {s.index + 1}
                          </span>
                          <span className="dg-display pt-0.5 text-[15px] leading-snug font-semibold tracking-[-0.01em] text-zinc-950">{s.title}</span>
                        </button>
                        {s.children ? <div className="mt-1 pl-9 text-[14px] leading-relaxed text-zinc-600">{s.children}</div> : null}
                      </li>
                    );
                  })}
                </ol>
              </section>
            ) : null}
            {showParts ? (
              <section className="hidden px-7 pt-7 pb-6 lg:block">
                <ul className="flex flex-col gap-1">
                  {model.nodes.map((n) => (
                    <li key={n.id}>
                      <a href={`#${n.id}`} onClick={panelLink(n.id)} className="flex items-center gap-3 rounded-xl px-2 py-2 text-zinc-900 no-underline hover:bg-zinc-50 hover:text-zinc-950">
                        <NodeTile node={n} className="size-8 rounded-[9px]" />
                        <span className="min-w-0">
                          <span className="dg-display block truncate text-[14.5px] font-semibold">{n.label}</span>
                          {n.line ? <span className="block truncate text-[12.5px] text-zinc-500">{n.line}</span> : null}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>

          <div data-dg-cards className="flex flex-col gap-3 px-4 pb-4 lg:gap-0 lg:p-0">
            {model.nodes.map((n) => (
              <NodeDetail
                key={n.id}
                node={n}
                active={selected === n.id}
                group={groupLabel(n.group)}
                edges={edgesOf(n.id)}
                labelOf={labelOf}
                onLink={panelLink}
                onClose={clear}
              />
            ))}
          </div>

          <div data-dg-overview data-dg-tail className="flex flex-col lg:flex-1">
            {model.notes.length ? <div className="dg-notes px-5 pt-8 pb-4 lg:px-7 lg:pt-4">{model.notes}</div> : null}
            <footer className="mt-auto border-t border-zinc-200 bg-zinc-50/70 px-5 py-6 text-[13px] text-zinc-500 lg:px-7">
              <div className="flex items-center gap-2.5">
                <Logo size="sm" />
                <span className="font-medium text-zinc-700">{brand.name}</span>
                {date ? <span>{date}</span> : null}
              </div>
              {sources?.length ? (
                <ul className="mt-3 flex flex-col gap-1">
                  {sources.map((s, i) => (
                    <li key={i}>{typeof s === "string" && /^([A-Za-z]:\\|\/|https?:\/\/)/.test(s) ? <Path>{s}</Path> : s}</li>
                  ))}
                </ul>
              ) : null}
            </footer>
          </div>
        </aside>
      </div>
    </div>
  );
}

// ── The detail of one box ──────────────────────────────────────────────────

function NodeDetail({ node, active, group, edges, labelOf, onLink, onClose }: {
  node: NodeEntry;
  active: boolean;
  group: string | undefined;
  edges: EdgeEntry[];
  labelOf: (id: string) => NodeEntry | undefined;
  onLink: (id: string) => (e: ReactMouseEvent<HTMLAnchorElement>) => void;
  onClose: () => void;
}) {
  const fields: [string, ReactNode][] = [];
  if (group) fields.push(["Part of", group]);
  fields.push(...Object.entries(node.fields ?? {}));
  return (
    <article id={node.id} data-dg-view={node.id} data-active={active ? "" : undefined} className="dg-article scroll-mt-4 rounded-2xl bg-white p-5 ring-1 ring-zinc-200 lg:rounded-none lg:p-7 lg:ring-0">
      <div className="flex items-start gap-3.5">
        <NodeTile node={node} className="size-12 rounded-[13px]" />
        <div className="min-w-0 flex-1 pt-0.5">
          <h2 className="dg-display text-[22px] leading-tight font-semibold tracking-[-0.025em] text-balance">{node.label}</h2>
          {node.line ? <p className="mt-1 text-[14.5px] leading-snug text-zinc-600">{node.line}</p> : null}
        </div>
        <button
          type="button"
          data-dg-js
          aria-label="Close"
          onClick={onClose}
          className="-mt-1 -mr-2 hidden size-9 shrink-0 cursor-pointer place-items-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 lg:grid"
        >
          <X className="size-[18px]" />
        </button>
      </div>

      {fields.length ? (
        <dl className="mt-5 divide-y divide-zinc-100 border-y border-zinc-100">
          {fields.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[104px_minmax(0,1fr)] gap-3 py-2.5 text-[14px]">
              <dt className="text-zinc-500">{k}</dt>
              <dd className="text-zinc-900">{v}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      {edges.length ? (
        <section className="mt-6">
          <h3 className="dg-display text-[14px] font-semibold tracking-[-0.005em] text-zinc-950">
            Connected to <span className="ml-1 font-normal text-zinc-400 tabular-nums">{edges.length}</span>
          </h3>
          <ul className="mt-2.5 flex flex-col gap-1.5">
            {edges.map((e) => {
              const out = e.from === node.id;
              const otherId = out ? e.to : e.from;
              const other = labelOf(otherId);
              const Dir = e.both ? ArrowLeftRight : out ? ArrowRight : ArrowLeft;
              return (
                <li key={e.index} className="rounded-xl bg-zinc-50 px-3 py-2.5 ring-1 ring-zinc-200/70 ring-inset">
                  <div className="flex items-center gap-2.5">
                    <Dir aria-hidden className="size-4 shrink-0 text-zinc-400" />
                    <span className="sr-only">{e.both ? "With" : out ? "To" : "From"}</span>
                    <a href={`#${otherId}`} onClick={onLink(otherId)} className="flex min-w-0 items-center gap-2 font-semibold text-zinc-900 no-underline hover:text-brand-700">
                      {other ? <NodeTile node={other} className="size-6 rounded-[7px]" /> : null}
                      <span className="dg-display truncate text-[14px]">{other?.label ?? otherId}</span>
                    </a>
                    {e.label ? <span className="ml-auto shrink-0 truncate pl-2 font-mono text-[11.5px] text-zinc-500">{e.label}</span> : null}
                    {e.dashed ? <span className="sr-only">(fallback)</span> : null}
                  </div>
                  {e.note ? <div className="mt-1 pl-[26px] text-[13.5px] leading-snug text-zinc-600">{e.note}</div> : null}
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {node.children ? <div className="dg-body mt-7">{node.children}</div> : null}
    </article>
  );
}

// ── The canvas: pan, zoom, fit ─────────────────────────────────────────────

type CanvasApi = { reveal: (ids: string[]) => void; fit: () => void };

function Canvas({ geo, model, hot, title, ready, apiRef, onPick, onBackground }: {
  geo: Geometry;
  model: Model;
  hot: Hot | null;
  title: string;
  ready: boolean;
  apiRef: { current: CanvasApi | null };
  onPick: (id: string) => void;
  onBackground: () => void;
}) {
  const vp = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const view = useRef({ x: 0, y: 0, k: 1 });
  const touched = useRef(false);
  const [pct, setPct] = useState(100);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ moved: boolean; sx: number; sy: number; d0: number; v0: { x: number; y: number; k: number } } | null>(null);
  const suppress = useRef(false);

  const apply = (glide = false) => {
    const w = world.current;
    const v = vp.current;
    if (!w || !v) return;
    const { x, y, k } = view.current;
    w.style.transition = glide ? "transform 460ms cubic-bezier(.2,.75,.2,1)" : "none";
    w.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${k})`;
    v.style.backgroundPosition = `${x}px ${y}px`;
    v.style.backgroundSize = `${22 * k}px ${22 * k}px`;
    setPct(Math.round(k * 100));
  };
  const size = () => {
    const r = vp.current?.getBoundingClientRect();
    return { w: r?.width ?? 0, h: r?.height ?? 0 };
  };
  const fitTo = (box: Rect, maxK: number, glide: boolean) => {
    const { w, h } = size();
    if (!w || !h) return;
    // Room for the zoom controls along the bottom edge.
    const pad = w < 640 ? 6 : 28;
    const bottom = w < 640 ? 46 : 64;
    const k = clamp(Math.min((w - 2 * pad) / box.w, (h - pad - bottom) / box.h), MIN_K, maxK);
    view.current = { k, x: (w - box.w * k) / 2 - box.x * k, y: pad + (h - pad - bottom - box.h * k) / 2 - box.y * k };
    apply(glide);
  };
  const fit = (glide = false) => {
    touched.current = false;
    fitTo({ x: 0, y: 0, w: geo.w, h: geo.h }, 1.1, glide);
  };
  const zoomAt = (factor: number, px: number, py: number, glide = false) => {
    const { x, y, k } = view.current;
    const k2 = clamp(k * factor, MIN_K, MAX_K);
    view.current = { k: k2, x: px - ((px - x) * k2) / k, y: py - ((py - y) * k2) / k };
    touched.current = true;
    apply(glide);
  };
  const reveal = (ids: string[]) => {
    const rs = ids.map((id) => geo.nodes[id]).filter((r): r is NonNullable<typeof r> => r !== undefined);
    if (!rs.length) return;
    const bx = Math.min(...rs.map((r) => r.x)) - 24;
    const by = Math.min(...rs.map((r) => r.y)) - 24;
    const box = { x: bx, y: by, w: Math.max(...rs.map((r) => r.x + r.w)) + 24 - bx, h: Math.max(...rs.map((r) => r.y + r.h)) + 24 - by };
    const { x, y, k } = view.current;
    const { w, h } = size();
    if (!w || !h) return;
    const inside = x + box.x * k >= 0 && y + box.y * k >= 0 && x + (box.x + box.w) * k <= w && y + (box.y + box.h) * k <= h;
    if (inside) return;
    if (box.w * k <= w && box.h * k <= h) {
      view.current = { k, x: w / 2 - (box.x + box.w / 2) * k, y: h / 2 - (box.y + box.h / 2) * k };
      apply(true);
    } else fitTo(box, k, true);
    touched.current = true;
  };
  apiRef.current = { reveal, fit: () => fit(true) };

  // Fit once the app is laid out, and again on resize until the reader moves the view.
  useEffect(() => {
    if (!ready || !vp.current) return;
    fit();
    const ro = new ResizeObserver(() => {
      if (!touched.current) fit();
    });
    ro.observe(vp.current);
    return () => ro.disconnect();
  }, [ready, geo]);

  // Wheel zooms at the cursor (pinch on a trackpad arrives as ctrl+wheel).
  useEffect(() => {
    const v = vp.current;
    if (!ready || !v) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = v.getBoundingClientRect();
      const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      zoomAt(Math.exp(-dy * (e.ctrlKey ? 0.01 : 0.0018)), e.clientX - r.left, e.clientY - r.top);
    };
    v.addEventListener("wheel", onWheel, { passive: false });
    return () => v.removeEventListener("wheel", onWheel);
  }, [ready]);

  // Drag pans, two fingers pinch. A drag that moved swallows the click that ends it.
  const baseline = () => {
    const ps = [...pointers.current.values()];
    const a = ps[0];
    if (!a) return (gesture.current = null);
    const b = ps[1];
    const moved = gesture.current?.moved ?? false;
    const r = vp.current?.getBoundingClientRect();
    const ox = r?.left ?? 0;
    const oy = r?.top ?? 0;
    gesture.current = b
      ? { moved, sx: (a.x + b.x) / 2 - ox, sy: (a.y + b.y) / 2 - oy, d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, v0: { ...view.current } }
      : { moved, sx: a.x, sy: a.y, d0: 0, v0: { ...view.current } };
  };
  useEffect(() => {
    if (!ready) return;
    const move = (e: PointerEvent) => {
      if (!pointers.current.has(e.pointerId)) return;
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const g = gesture.current;
      if (!g) return;
      const ps = [...pointers.current.values()];
      const a = ps[0];
      const b = ps[1];
      if (!a) return;
      if (b && g.d0) {
        const r = vp.current?.getBoundingClientRect();
        const mx = (a.x + b.x) / 2 - (r?.left ?? 0);
        const my = (a.y + b.y) / 2 - (r?.top ?? 0);
        const k = clamp((g.v0.k * Math.hypot(a.x - b.x, a.y - b.y)) / g.d0, MIN_K, MAX_K);
        const wx = (g.sx - g.v0.x) / g.v0.k;
        const wy = (g.sy - g.v0.y) / g.v0.k;
        view.current = { k, x: mx - wx * k, y: my - wy * k };
        g.moved = true;
      } else {
        const dx = a.x - g.sx;
        const dy = a.y - g.sy;
        if (!g.moved && Math.hypot(dx, dy) < 5) return;
        if (!g.moved) vp.current?.setAttribute("data-dragging", "");
        g.moved = true;
        view.current = { ...g.v0, x: g.v0.x + dx, y: g.v0.y + dy };
      }
      touched.current = true;
      apply();
    };
    const up = (e: PointerEvent) => {
      if (!pointers.current.delete(e.pointerId)) return;
      if (gesture.current?.moved) {
        suppress.current = true;
        setTimeout(() => (suppress.current = false), 0);
      }
      if (pointers.current.size === 0) {
        gesture.current = null;
        vp.current?.removeAttribute("data-dragging");
      } else baseline();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [ready]);

  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!ready || (e.pointerType === "mouse" && e.button !== 0)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    baseline();
  };

  const key = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!ready || e.metaKey || e.ctrlKey || e.altKey) return;
    const { w, h } = size();
    const pan: Record<string, [number, number]> = { ArrowLeft: [80, 0], ArrowRight: [-80, 0], ArrowUp: [0, 80], ArrowDown: [0, -80] };
    const p = pan[e.key];
    if (p) {
      view.current = { ...view.current, x: view.current.x + p[0], y: view.current.y + p[1] };
      touched.current = true;
      apply(true);
    } else if (e.key === "+" || e.key === "=") zoomAt(1.25, w / 2, h / 2, true);
    else if (e.key === "-" || e.key === "_") zoomAt(0.8, w / 2, h / 2, true);
    else if (e.key === "0") fit(true);
    else if (e.key === "Escape") onBackground();
    else return;
    e.preventDefault();
  };

  const vars: CSSProperties & Record<`--dg-${string}`, string> = {
    "--dg-ar": `${geo.w} / ${geo.h}`,
    "--dg-w": `${geo.w}px`,
    "--dg-h": `${geo.h}px`,
    "--dg-pk": `${Math.min(1, 700 / geo.w)}`,
  };

  return (
    <div data-dg-canvas className="relative min-w-0 lg:flex-1">
      <div
        ref={vp}
        data-dg-viewport
        role="group"
        aria-label={`Diagram: ${title}`}
        tabIndex={0}
        onPointerDown={down}
        onKeyDown={key}
        onClickCapture={(e) => {
          if (suppress.current) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
        onClick={(e) => {
          if (ready && e.target === e.currentTarget) onBackground();
        }}
        className="dg-viewport relative outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-inset"
        style={vars}
      >
        <div ref={world} data-dg-world className="relative origin-top-left" style={{ width: geo.w, height: geo.h }} onClick={(e) => {
          if (ready && e.target === e.currentTarget) onBackground();
        }}>
          <World
            geo={geo}
            nodes={model.nodes}
            hot={hot}
            onPick={(id, e) => {
              if (!ready || e.metaKey || e.ctrlKey || e.shiftKey) return;
              e.preventDefault();
              onPick(id);
            }}
          />
        </div>
      </div>
      <div data-dg-js className="absolute bottom-4 left-4 flex items-center gap-1 rounded-full bg-white/95 p-1 shadow-[0_1px_2px_rgba(16,16,20,0.08),0_8px_22px_-10px_rgba(16,16,20,0.3)] ring-1 ring-zinc-200 backdrop-blur max-lg:bottom-3 max-lg:left-3">
        <CtlButton label="Zoom out" onClick={() => zoomAt(0.8, size().w / 2, size().h / 2, true)}>
          <Minus className="size-4" />
        </CtlButton>
        <span aria-live="polite" className="w-11 text-center font-mono text-[11.5px] text-zinc-600 tabular-nums">{pct}%</span>
        <CtlButton label="Zoom in" onClick={() => zoomAt(1.25, size().w / 2, size().h / 2, true)}>
          <Plus className="size-4" />
        </CtlButton>
        <span aria-hidden className="mx-0.5 h-5 w-px bg-zinc-200" />
        <button type="button" onClick={() => fit(true)} className="flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950">
          <Maximize className="size-3.5" />
          Fit
        </button>
      </div>
    </div>
  );
}

function CtlButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="grid size-8 cursor-pointer place-items-center rounded-full text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950">
      {children}
    </button>
  );
}
