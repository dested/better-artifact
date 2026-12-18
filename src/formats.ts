// The page formats: what each one is for, where its template and example live, and the extra fonts it
// inlines. A page's root component stamps `data-art-format="<id>"`; the build reads it to pick the fonts.
import { join } from "node:path";
import { fonts as deckFonts } from "./kit/formats/deck/fonts";
import { fonts as dashboardFonts } from "./kit/formats/dashboard/fonts";
import { fonts as docFonts } from "./kit/formats/doc/fonts";
import { fonts as explorerFonts } from "./kit/formats/explorer/fonts";
import { fonts as boardFonts } from "./kit/formats/board/fonts";
import { fonts as timelineFonts } from "./kit/formats/timeline/fonts";
import { fonts as compareFonts } from "./kit/formats/compare/fonts";
import { fonts as briefingFonts } from "./kit/formats/briefing/fonts";
import { fonts as runbookFonts } from "./kit/formats/runbook/fonts";
import { fonts as diagramFonts } from "./kit/formats/diagram/fonts";
import { fonts as pitchFonts } from "./kit/formats/pitch/fonts";
import type { FontFile } from "./kit/formats/font";

export const FORMAT_IDS = ["report", "deck", "dashboard", "doc", "explorer", "board", "timeline", "compare", "briefing", "runbook", "diagram", "pitch"] as const;
export type FormatId = (typeof FORMAT_IDS)[number];

export type Format = {
  id: FormatId;
  /** What the user is asked to pick from. */
  label: string;
  /** The root component a page default-exports. */
  root: string;
  /** One line: the shape of the page. */
  shape: string;
  /** One line: the content it suits. */
  for: string;
  /** Fonts inlined on top of Geist and Geist Mono. */
  fonts: FontFile[];
};

export const FORMATS: Record<FormatId, Format> = {
  report: {
    id: "report",
    label: "Report",
    root: "Report",
    shape: "A hero band in the brand colour with headline figures, then two to five tabs of blocks",
    for: "A finding with decisions, a plan and figures: status pages, briefs, evaluations",
    fonts: [],
  },
  deck: {
    id: "deck",
    label: "Deck",
    root: "Deck",
    shape: "Full-screen slides, one idea each, arrow keys and swipe, prints one slide per page",
    for: "Something to present: a meeting update, a pitch, a talk, a walk-through with your boss or a client",
    fonts: deckFonts,
  },
  dashboard: {
    id: "dashboard",
    label: "Dashboard",
    root: "Dashboard",
    shape: "One screen of dense tiles under a slim top bar: big numbers, sparklines, bars, short tables",
    for: "Numbers to glance at: where things stand, costs, ad and app results, a launch countdown",
    fonts: dashboardFonts,
  },
  doc: {
    id: "doc",
    label: "Doc",
    root: "Doc",
    shape: "One readable column with a sticky table of contents, no tabs, prints cleanly",
    for: "Something read top to bottom: a runbook, call notes, a technical write-up, a spec",
    fonts: docFonts,
  },
  explorer: {
    id: "explorer",
    label: "Explorer",
    root: "Explorer",
    shape: "A searchable, filterable list beside the picked item's detail; list then detail on a phone",
    for: "Many items of one kind: audit findings, a best-of list, a catalog, candidates, bugs",
    fonts: explorerFonts,
  },
  board: {
    id: "board",
    label: "Board",
    root: "Board",
    shape: "Kanban columns of cards (by stage, owner or week), each card with its owner, state and date",
    for: "Who is on what and where it stands: a game plan, a sprint, a hiring pipeline, open asks",
    fonts: boardFonts,
  },
  timeline: {
    id: "timeline",
    label: "Timeline",
    root: "Timeline",
    shape: "A time axis (dates, or stages when there are none) with lanes, bars, milestones and a today line",
    for: "What happens when: a launch path, a build in waves, a roadmap, a history",
    fonts: timelineFonts,
  },
  compare: {
    id: "compare",
    label: "Compare",
    root: "Compare",
    shape: "Options side by side as columns, criteria as rows, the recommended option marked",
    for: "Choosing between options: vendors, plans, prices, approaches, us versus a competitor",
    fonts: compareFonts,
  },
  briefing: {
    id: "briefing",
    label: "Briefing",
    root: "Briefing",
    shape: "A digest: the lead story, then short dated items grouped by project or person",
    for: "Catching someone up: a day, a week, while you were away, call notes across projects",
    fonts: briefingFonts,
  },
  runbook: {
    id: "runbook",
    label: "Runbook",
    root: "Runbook",
    shape: "Steps to work through, ticked off as you go, with commands, progress kept between visits",
    for: "Something to do in order: a launch day, a cutover, a setup, an event, an onboarding",
    fonts: runbookFonts,
  },
  diagram: {
    id: "diagram",
    label: "Diagram",
    root: "Diagram",
    shape: "Boxes and arrows on a canvas: click a box for its detail, pan and zoom",
    for: "How a system fits together: an architecture, a data flow, devices, an org, a process",
    fonts: diagramFonts,
  },
  pitch: {
    id: "pitch",
    label: "Pitch",
    root: "Pitch",
    shape: "A one-page product pitch: a big promise, what it does, proof, the ask",
    for: "Selling an idea: an app to a friend or co-founder, a project to a client, a feature to the team",
    fonts: pitchFonts,
  },
};

export const isFormatId = (v: string): v is FormatId => (FORMAT_IDS as readonly string[]).includes(v);

export const templatePath = (kitRoot: string, id: FormatId): string => join(kitRoot, "src", "templates", `${id}.tsx`);
export const examplePath = (kitRoot: string, id: FormatId): string => join(kitRoot, "examples", `${id}.tsx`);

/** The format a rendered page declares on its root, or null for a page that doesn't. */
export function formatOfMarkup(markup: string): FormatId | null {
  const m = markup.match(/data-art-format="([a-z]+)"/);
  const id = m?.[1];
  return id !== undefined && isFormatId(id) ? id : null;
}
