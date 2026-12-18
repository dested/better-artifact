// `better-artifact pick`: draw one page's title in every format, recommended one first, serve it on
// localhost, open it, and wait for the reader's click. Prints the picked format id and exits 0; exits 3 when
// no pick arrives before the timeout. Run it in the background and read its output when it exits.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { z } from "zod";
import type { PickSpec } from "./pick-spec";
import { KIT_ROOT, resolveBrand } from "./brand";
import { FORMAT_IDS, FORMATS, isFormatId, type FormatId } from "./formats";
import { ArtRoot } from "./kit/brand-context";
import { PREVIEWS } from "./kit/formats/previews";
import { PlaceholderPreview } from "./kit/formats/preview";
import type { PickerOption, PickerProps } from "./kit/picker";

export type PickRun = {
  spec: PickSpec;
  project: string | null;
  /** A path in the repo the page belongs to, for its brand. */
  at: string;
  port: number;
  timeoutMin: number;
  open: boolean;
  /** Write the picker HTML here and don't serve (clicks only mark the card). */
  out?: string;
  /** With `out`: each card links here instead, `{id}` replaced by the format id (a showcase). */
  links?: string;
  json: boolean;
};

const PickBody = z.object({ format: z.string() });

function renderPreviews(spec: PickSpec, run: PickRun): { options: PickerOption[]; warnings: string[]; brandName: string } {
  const { brand } = resolveBrand(run.project, run.at);
  const warnings: string[] = [];
  const wanted = spec.only ? FORMAT_IDS.filter((id) => id === spec.recommend || spec.only?.includes(id)) : [...FORMAT_IDS];
  const ordered: FormatId[] = [spec.recommend, ...wanted.filter((id) => id !== spec.recommend)];
  const props = { title: spec.title, summary: spec.summary, date: spec.date };
  const options = ordered.map((id): PickerOption => {
    const f = FORMATS[id];
    let preview: string;
    try {
      preview = renderToStaticMarkup(createElement(ArtRoot, { brand, children: createElement(PREVIEWS[id], props) }));
    } catch (e) {
      warnings.push(`${id} preview failed (${e instanceof Error ? e.message : String(e)}); showing a placeholder`);
      preview = renderToStaticMarkup(createElement(ArtRoot, { brand, children: createElement(PlaceholderPreview, { ...props, label: f.label }) }));
    }
    const pitch = spec.pitches?.[id];
    const href = run.links ? run.links.replaceAll("{id}", id) : undefined;
    return { id, label: f.label, pitch: pitch && pitch.trim() ? pitch.trim() : f.shape, preview, ...(href ? { href } : {}) };
  });
  return { options, warnings, brandName: brand.name };
}

async function buildPicker(spec: PickSpec, run: PickRun, endpoint: string | null): Promise<{ html: string; warnings: string[] }> {
  const { options, warnings } = renderPreviews(spec, run);
  const data: PickerProps = { page: spec.title, recommend: spec.recommend, why: spec.why ?? null, options, endpoint };
  const dir = join(KIT_ROOT, ".out", `picker-${process.pid}-${Date.now().toString(36)}`);
  mkdirSync(dir, { recursive: true });
  const page = join(dir, "picker.tsx");
  writeFileSync(
    page,
    `import { FormatPicker, type PickerProps } from "better-artifact";\nconst data: PickerProps = ${JSON.stringify(data)};\nexport default function Page() {\n  return <FormatPicker {...data} />;\n}\n`,
  );
  const out = run.out ?? join(dir, "picker.html");
  const { build } = await import("./build");
  const res = await build({ page, project: run.project, out, fonts: "all", typecheck: false });
  const html = readFileSync(out, "utf8");
  rmSync(dir, { recursive: true, force: true });
  return { html, warnings: [...warnings, ...res.warnings] };
}

/** Open a URL on the desktop: winopen, wslview or Windows' start from WSL, else open or xdg-open. */
function openUrl(url: string): string | null {
  const tries: string[][] = [["winopen", url], ["wslview", url], ["cmd.exe", "/c", "start", "", url], ["open", url], ["xdg-open", url]];
  for (const argv of tries) {
    const cmd = argv[0];
    if (cmd && Bun.which(cmd)) {
      Bun.spawn(argv, { stdout: "ignore", stderr: "ignore", stdin: "ignore" });
      return cmd;
    }
  }
  return null;
}

function listen(port: number, fetch: (req: Request) => Response | Promise<Response>): ReturnType<typeof Bun.serve> {
  try {
    return Bun.serve({ hostname: "127.0.0.1", port, fetch });
  } catch {
    return Bun.serve({ hostname: "127.0.0.1", port: 0, fetch });
  }
}

export async function pick(run: PickRun): Promise<number> {
  const spec = run.spec;
  if (run.out) {
    const { warnings } = await buildPicker(spec, run, null);
    for (const w of warnings) console.error(`warning: ${w}`);
    console.log(run.json ? JSON.stringify({ out: run.out }) : `wrote ${run.out}`);
    return 0;
  }

  const { html, warnings } = await buildPicker(spec, run, "/pick");
  for (const w of warnings) console.error(`warning: ${w}`);

  return await new Promise<number>((resolveExit) => {
    let done = false;
    const finish = (code: number, line: string) => {
      if (done) return;
      done = true;
      if (code === 0) console.log(line);
      else console.error(line);
      setTimeout(() => {
        server.stop(true);
        resolveExit(code);
      }, 200);
    };

    const server = listen(run.port, async (req) => {
      const url = new URL(req.url);
      if (req.method === "GET" && url.pathname === "/") return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
      if (req.method === "GET" && url.pathname === "/health") return Response.json({ ok: true, waiting: !done });
      if (req.method === "POST" && url.pathname === "/pick") {
        const body = PickBody.safeParse(await req.json().catch(() => null));
        const id = body.success ? body.data.format : "";
        if (!isFormatId(id)) return Response.json({ ok: false, error: `unknown format: ${id}` }, { status: 400 });
        if (done) return Response.json({ ok: false, error: "already picked" }, { status: 409 });
        const line = run.json ? JSON.stringify({ format: id, label: FORMATS[id].label, recommended: id === spec.recommend }) : id;
        finish(0, line);
        return Response.json({ ok: true, format: id });
      }
      return new Response("not found", { status: 404 });
    });

    const url = `http://localhost:${server.port}/`;
    const opener = run.open ? openUrl(url) : null;
    console.error(`picker: ${url}${opener ? ` (opened with ${opener})` : ""}; waiting up to ${run.timeoutMin} min for a click`);
    setTimeout(() => finish(3, `no pick within ${run.timeoutMin} min; ask in the chat instead`), run.timeoutMin * 60_000);
    process.on("SIGINT", () => finish(3, "stopped before a pick"));
    process.on("SIGTERM", () => finish(3, "stopped before a pick"));
  });
}
