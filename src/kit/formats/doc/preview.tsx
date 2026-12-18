// The Doc format's picker preview (contract: ../preview.tsx): the contents rail with the logo and name, the
// real title in Newsreader, the date and the summary as the lead, the facts row and the first section's text
// as neutral bars. Drawn about 1.25× live size so the title reads on a small card. Static markup only.
import { useBrand } from "../../brand-context";
import { cn } from "../../lib";
import { Logo } from "../../report";
import { PREVIEW_H, PREVIEW_W, PreviewBar, type PreviewProps } from "../preview";

/** Contents rail: top-level entries (the first is being read, with its subsections open). */
const TOC = [118, 96, 132, 84, 110, 74];
const SUBS = [128, 92, 112];
/** The first section's prose, as line widths. */
const LINES = [640, 610, 652, 430];

function titleSize(title: string): string {
  if (title.length <= 40) return "text-[88px] leading-[1.0]";
  if (title.length <= 72) return "text-[78px] leading-[1.02]";
  return "text-[70px] leading-[1.04]";
}

export function Preview({ title, summary, date }: PreviewProps) {
  const brand = useBrand();
  return (
    <div data-art-format="doc" className="relative overflow-hidden bg-white" style={{ width: PREVIEW_W, height: PREVIEW_H }}>
      <span aria-hidden className="absolute inset-x-0 top-0 h-[3px] bg-zinc-100">
        <span className="block h-full w-[18%] bg-brand-500" />
      </span>

      <div className="grid h-full grid-cols-[236px_minmax(0,1fr)] gap-[84px] pr-20 pl-[72px]">
        <aside aria-hidden className="pt-[60px]">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="text-[19px] font-semibold tracking-tight text-zinc-950">{brand.name}</span>
          </div>
          <ol className="mt-11 border-l border-zinc-200">
            {TOC.map((w, i) => (
              <li key={i}>
                <span className={cn("-ml-px flex h-11 items-center border-l-[3px] pl-5", i === 0 ? "border-brand-500" : "border-transparent")}>
                  <PreviewBar w={w} className={cn("h-3.5", i === 0 ? "bg-zinc-800" : "bg-zinc-200")} />
                </span>
                {i === 0 ? (
                  <span className="mb-2 block pl-9">
                    {SUBS.map((s, j) => (
                      <span key={j} className="flex h-9 items-center">
                        <PreviewBar w={s} className={cn("h-3", j === 0 ? "bg-zinc-400" : "bg-zinc-200")} />
                      </span>
                    ))}
                  </span>
                ) : null}
              </li>
            ))}
          </ol>
        </aside>

        <div className="min-w-0 pt-[72px]">
          <div className={cn("doc-serif max-w-[21ch] font-[500] tracking-[-0.024em] text-balance text-zinc-950", titleSize(title))}>{title}</div>
          {date ? <div className="mt-7 text-[21px] text-zinc-500">{date}</div> : null}
          {summary ? (
            <p className="mt-7 line-clamp-3 max-w-[54ch] text-[25px] leading-[1.55] text-pretty text-zinc-700">{summary}</p>
          ) : (
            <div aria-hidden className="mt-9 space-y-4">
              {[700, 660, 420].map((w, i) => (
                <PreviewBar key={i} w={w} className="h-4" />
              ))}
            </div>
          )}

          <div aria-hidden className="mt-11 grid grid-cols-4 border-y border-zinc-200">
            {[86, 104, 72, 118].map((w, i) => (
              <div key={i} className={cn("py-6", i > 0 && "border-l border-zinc-200 pl-6")}>
                <PreviewBar w={w} className="h-8 rounded-md bg-zinc-300" />
                <PreviewBar w={w * 0.85} className="mt-3.5 h-3" />
              </div>
            ))}
          </div>

          <div aria-hidden className="mt-12">
            <PreviewBar w={400} className="h-6 rounded-md bg-zinc-700" />
            <div className="mt-8 space-y-[18px]">
              {LINES.map((w, i) => (
                <PreviewBar key={i} w={w} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
