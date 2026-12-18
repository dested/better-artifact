// The drawing itself: group regions, routed edges with arrowheads and labels, and the boxes, at world
// coordinates from layout(). Static markup, so the picker preview draws with it too.
import type { MouseEvent as ReactMouseEvent, ReactNode } from "react";
import {
  AppWindow, Bot, Box, Cloud, Database, FileText, Globe, HardDrive, Layers, Lock, Monitor, Server, Smartphone, Tablet, User, Users, Wifi,
  type LucideIcon,
} from "lucide-react";
import { cn } from "../../lib";
import type { DiagramKind, DiagramTone, Geometry, Hot, NodeEntry } from "./model";

export const KIND_ICON: Record<DiagramKind, LucideIcon> = {
  device: Tablet, phone: Smartphone, desktop: Monitor, app: AppWindow, service: Server, database: Database, queue: Layers,
  storage: HardDrive, person: User, team: Users, external: Globe, cloud: Cloud, network: Wifi, module: Box, file: FileText, bot: Bot, lock: Lock,
};

// Literal class strings so Tailwind sees them.
export const TONE: Record<DiagramTone, string> = {
  brand: "bg-brand-50 text-brand-700 ring-brand-200",
  sky: "bg-sky-50 text-sky-700 ring-sky-200",
  violet: "bg-violet-50 text-violet-700 ring-violet-200",
  amber: "bg-amber-50 text-amber-700 ring-amber-200",
  emerald: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  rose: "bg-rose-50 text-rose-700 ring-rose-200",
  zinc: "bg-zinc-100 text-zinc-700 ring-zinc-200",
};

export function iconOf(n: Pick<NodeEntry, "icon" | "kind">): LucideIcon {
  return n.icon ?? (n.kind ? KIND_ICON[n.kind] : Box);
}

export function NodeTile({ node, className }: { node: Pick<NodeEntry, "icon" | "kind" | "tone">; className?: string }) {
  const Icon = iconOf(node);
  return (
    <span aria-hidden className={cn("grid shrink-0 place-items-center ring-1 ring-inset", TONE[node.tone ?? "brand"], className)}>
      <Icon className="size-[52%]" strokeWidth={1.9} />
    </span>
  );
}

function Bar({ w, className }: { w: number; className?: string }) {
  return <span aria-hidden className={cn("block rounded-full bg-zinc-200", className)} style={{ width: w }} />;
}

type WorldProps = {
  geo: Geometry;
  nodes: NodeEntry[];
  hot: Hot | null;
  /** Picker preview: bars instead of words. */
  skeleton?: boolean;
  /** Links when interactive; plain boxes in the preview. */
  onPick?: (id: string, e: ReactMouseEvent<HTMLAnchorElement>) => void;
  onFocusNode?: (id: string) => void;
  /** Stroke widths multiplied, for a drawing seen at card size. */
  weight?: number;
};

export function World({ geo, nodes, hot, skeleton, onPick, onFocusNode, weight = 1 }: WorldProps): ReactNode {
  const dimNode = (id: string) => hot !== null && !hot.nodes.has(id);
  const dimEdge = (i: number) => hot !== null && !hot.edges.has(i);
  return (
    <>
      {geo.groups.map((g) => {
        const Icon = g.icon;
        return (
          <div
            key={g.id}
            data-dg-group={g.id}
            className={cn("dg-group absolute rounded-[22px] transition-opacity duration-300", hot && "opacity-70")}
            style={{ left: g.x, top: g.y, width: g.w, height: g.h }}
          >
            <div className="flex h-[38px] items-center gap-2 px-4 text-[13px] font-semibold tracking-[-0.005em] text-zinc-600">
              {Icon ? <Icon aria-hidden className="size-[15px] text-zinc-400" strokeWidth={2} /> : null}
              {skeleton ? <Bar w={Math.min(150, g.w * 0.5)} className="h-2.5 bg-zinc-300/70" /> : <span className="truncate">{g.label}</span>}
            </div>
          </div>
        );
      })}

      <svg aria-hidden className="absolute top-0 left-0 overflow-visible" width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w} ${geo.h}`}>
        {geo.edges.map((e) => {
          const on = hot?.edges.has(e.index) === true;
          return (
            <g key={e.index} data-dg-edge={e.index} className={cn("dg-edge transition-opacity duration-300", on ? "text-brand-500" : "text-zinc-400", dimEdge(e.index) && "opacity-20")}>
              <path d={e.d} fill="none" stroke="currentColor" strokeWidth={(on ? 2.2 : 1.6) * weight} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={e.dashed ? `${5 * weight} ${5 * weight}` : undefined} />
              {on && !e.dashed ? <path className="dg-flow" d={e.d} fill="none" stroke="white" strokeOpacity={0.9} strokeWidth={2.2 * weight} strokeLinecap="round" strokeDasharray="1 13" /> : null}
              {e.heads.map((h, i) => (
                <polygon key={i} points={h} fill="currentColor" stroke="currentColor" strokeWidth={weight} strokeLinejoin="round" />
              ))}
            </g>
          );
        })}
      </svg>

      {geo.edges.map((e) =>
        e.label ? (
          <div
            key={e.index}
            className={cn(
              "dg-label absolute grid place-items-center rounded-md px-2 text-center font-mono text-[11px] leading-[15px] ring-1 transition-opacity duration-300",
              hot?.edges.has(e.index) ? "bg-brand-50 text-brand-800 ring-brand-200" : "bg-white text-zinc-600 ring-zinc-200",
              dimEdge(e.index) && "opacity-25",
            )}
            style={{ left: e.label.x, top: e.label.y, width: e.label.w, height: e.label.h }}
          >
            {skeleton ? <Bar w={e.label.w * 0.6} className="h-2" /> : e.label.text}
          </div>
        ) : null,
      )}

      {nodes.map((n) => {
        const r = geo.nodes[n.id];
        if (!r) return null;
        const primary = hot?.primary === n.id;
        const near = !primary && hot?.nodes.has(n.id) === true;
        const cls = cn(
          "dg-node absolute flex items-center gap-3 rounded-[16px] bg-white px-3.5 text-left no-underline outline-none transition-[opacity,box-shadow,filter] duration-300",
          primary
            ? "ring-2 ring-brand-500 shadow-[0_0_0_6px_color-mix(in_oklab,var(--brand)_14%,transparent),0_10px_24px_-10px_color-mix(in_oklab,var(--brand)_55%,transparent)]"
            : near
              ? "ring-1 ring-brand-300 shadow-[0_1px_2px_rgba(16,16,20,0.06),0_8px_20px_-12px_color-mix(in_oklab,var(--brand)_60%,transparent)]"
              : "ring-1 ring-zinc-200 shadow-[0_1px_2px_rgba(16,16,20,0.05),0_6px_16px_-10px_rgba(16,16,20,0.16)]",
          dimNode(n.id) && "opacity-35 saturate-50",
          onPick && "cursor-pointer hover:ring-brand-300 focus-visible:ring-2 focus-visible:ring-brand-500",
        );
        const inner = (
          <>
            <NodeTile node={n} className="size-10 rounded-[11px]" />
            <span className="flex min-w-0 flex-col gap-0.5">
              {skeleton ? (
                <>
                  <Bar w={110} className="h-3 bg-zinc-300" />
                  <Bar w={150} className="mt-2 h-2.5" />
                </>
              ) : (
                <>
                  <span className="dg-display truncate text-[15px] leading-tight font-semibold tracking-[-0.012em] text-zinc-950">{n.label}</span>
                  {n.line ? <span className="line-clamp-2 text-[12.5px] leading-[1.3] text-zinc-500">{n.line}</span> : null}
                </>
              )}
            </span>
          </>
        );
        const style = { left: r.x, top: r.y, width: r.w, height: r.h };
        return onPick ? (
          <a
            key={n.id}
            href={`#${n.id}`}
            data-dg-node={n.id}
            draggable={false}
            aria-current={primary ? "true" : undefined}
            className={cls}
            style={style}
            onClick={(e) => onPick(n.id, e)}
            onFocus={() => onFocusNode?.(n.id)}
          >
            {inner}
          </a>
        ) : (
          <div key={n.id} className={cls} style={style}>
            {inner}
          </div>
        );
      })}
    </>
  );
}
