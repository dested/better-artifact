// The Diagram's picker preview (contract: ../preview.tsx): the light header with the real title, summary,
// date and brand, then the canvas (dot grid, two regions, routed arrows, one box picked and the rest dimmed)
// beside the panel with that box's detail, all as neutral structure. Drawn with the format's own layout and
// World, at heavier strokes so the arrows still read on a small card.
import { useBrand } from "../../brand-context";
import { Logo } from "../../report";
import { PREVIEW_H, PREVIEW_W, PreviewBar, type PreviewProps } from "../preview";
import { hotFor, layout, type Model, type NodeEntry } from "./model";
import { NodeTile, World } from "./world";

const n = (id: string, col: number, row: number, extra: Partial<NodeEntry> = {}): NodeEntry => ({ id, label: "", col, row, index: 0, ...extra });

const MODEL: Model = {
  nodes: [
    n("a", 0, 0, { kind: "app", group: "l" }),
    n("b", 0, 1, { kind: "module", tone: "violet", group: "l" }),
    n("c", 1, 0.5, { kind: "network" }),
    n("d", 2, 0, { kind: "service", tone: "sky", group: "r" }),
    n("e", 2, 1, { kind: "database", tone: "amber", group: "r" }),
  ],
  edges: [
    { from: "a", to: "b", label: "xxxxxx", both: true, index: 0 },
    { from: "a", to: "c", index: 1 },
    { from: "b", to: "c", label: "xxxxxxxx", dashed: true, index: 2 },
    { from: "c", to: "d", label: "xxxxxxxxx", index: 3 },
    { from: "d", to: "e", label: "xxxxxx", both: true, index: 4 },
    { from: "c", to: "e", index: 5 },
  ],
  groups: [
    { id: "l", label: "" },
    { id: "r", label: "" },
  ],
  flow: null,
  notes: [],
};
const GEO = layout(MODEL);
const HOT = hotFor(MODEL, "c", null);
const PICKED = MODEL.nodes[2];

const CANVAS_W = 880;
const CANVAS_H = 500;
const K = Math.min((CANVAS_W - 56) / GEO.w, (CANVAS_H - 40) / GEO.h);

export function Preview({ title, summary, date }: PreviewProps) {
  const brand = useBrand();
  return (
    <div data-art-format="diagram" className="flex flex-col overflow-hidden bg-white text-zinc-950" style={{ width: PREVIEW_W, height: PREVIEW_H }}>
      <div className="shrink-0 border-b border-zinc-200 px-10 pt-6 pb-7">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="text-[19px] font-semibold tracking-[-0.01em] text-zinc-800">{brand.name}</span>
          </div>
          {date ? <span className="text-[17px] text-zinc-500 tabular-nums">{date}</span> : null}
        </div>
        <div className="dg-display line-clamp-2 max-w-[1120px] pt-5 text-[50px] leading-[1.06] font-semibold tracking-[-0.03em] text-balance">{title}</div>
        {summary ? <p className="mt-3 line-clamp-2 max-w-[70ch] text-[19px] leading-[1.45] text-zinc-600">{summary}</p> : null}
      </div>

      <div className="flex min-h-0 flex-1">
        <div className="dg-viewport relative flex-1 overflow-hidden border-b-0" style={{ width: CANVAS_W }}>
          <div
            className="absolute top-0 left-0 origin-top-left"
            style={{ width: GEO.w, height: GEO.h, transform: `translate(${(CANVAS_W - GEO.w * K) / 2}px, ${(CANVAS_H - GEO.h * K) / 2}px) scale(${K})` }}
          >
            <World geo={GEO} nodes={MODEL.nodes} hot={HOT} skeleton weight={2.2} />
          </div>
          <div className="absolute bottom-5 left-5 flex items-center gap-2 rounded-full bg-white p-1.5 ring-1 ring-zinc-200 shadow-[0_8px_22px_-10px_rgba(16,16,20,0.3)]">
            <span className="block size-8 rounded-full bg-zinc-100" />
            <PreviewBar w={36} className="h-2.5" />
            <span className="block size-8 rounded-full bg-zinc-100" />
            <span className="mx-1 h-5 w-px bg-zinc-200" />
            <PreviewBar w={44} className="mr-2 h-2.5" />
          </div>
        </div>

        <div className="flex w-[400px] shrink-0 flex-col border-l border-zinc-200 px-8 pt-8">
          <div className="flex items-start gap-4">
            {PICKED ? <NodeTile node={PICKED} className="size-14 rounded-[15px]" /> : null}
            <div className="flex flex-col gap-3 pt-1.5">
              <span className="block h-[18px] w-[180px] rounded-full bg-zinc-800" />
              <PreviewBar w={230} className="h-2.5" />
            </div>
          </div>
          <div className="mt-7 divide-y divide-zinc-100 border-y border-zinc-100">
            {[150, 190, 120].map((w, i) => (
              <div key={i} className="grid grid-cols-[100px_1fr] items-center gap-3 py-3.5">
                <PreviewBar w={62} className="h-2.5" />
                <span className="block h-2.5 rounded-full bg-zinc-300" style={{ width: w }} />
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-col gap-2.5">
            {[0, 1].map((i) => (
              <div key={i} className="flex items-center gap-3 rounded-2xl bg-zinc-50 px-4 py-3.5 ring-1 ring-zinc-200/80 ring-inset">
                <span className="block size-7 rounded-[8px] bg-brand-100 ring-1 ring-brand-200 ring-inset" />
                <span className="block h-3 w-[110px] rounded-full bg-zinc-700" />
                <PreviewBar w={56} className="ml-auto h-2.5" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
