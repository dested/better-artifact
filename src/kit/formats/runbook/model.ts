// The runbook's shape, read from the page's elements (never their rendered output) so the server and the
// client agree on the order of phases and steps, and the progress kept in localStorage between visits.
import { Children, createContext, isValidElement, useContext, type ReactElement, type ReactNode } from "react";
import { z } from "zod";

export type RunbookPhaseProps = {
  /** What this stretch of work gets done, as a heading: "Send the four notes". */
  title: string;
  /** When it happens: "Before 10:00", "Day 1", "Before L30 merges". */
  when?: string;
  /** The #hash that links here. Defaults to the title, slugged. */
  id?: string;
  /** RunbookStep elements (a note or block between steps is allowed). */
  children: ReactNode;
};

export type RunbookStepProps = {
  /** The #hash that links here; also the key its tick is saved under. Keep it stable between edits. */
  id: string;
  /** The action, starting with a verb: "Set the Amplify variable". */
  title: string;
  /** Who does it: a name, or several. */
  owner?: string | string[];
  /** When: "09:30", "Before L30 merges". */
  when?: string;
  /** How long it takes: "5 min". */
  duration?: string;
  /** Notes, RunbookCommand, RunbookCheck and any kit block. */
  children?: ReactNode;
};

export type PhaseInfo = { id: string; title: string; when?: string; steps: string[] };
export type StepInfo = { id: string; title: string; phase: string; n: number };

type WithChildren = { children?: ReactNode };

export const slug = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "phase";

/** Walk elements as written in the page (through fragments and wrappers). `visit` returns true to stop descending. */
export function walk(node: ReactNode, visit: (el: ReactElement) => boolean): void {
  Children.forEach(node, (c) => {
    if (!isValidElement<WithChildren>(c)) return;
    if (visit(c)) return;
    walk(c.props.children, visit);
  });
}

export type Outline = { phases: PhaseInfo[]; steps: StepInfo[] };

/** Phases and their steps in page order. Steps outside a phase join an untitled one. */
export function outlineOf(
  children: ReactNode,
  isPhase: (el: ReactElement) => el is ReactElement<RunbookPhaseProps>,
  isStep: (el: ReactElement) => el is ReactElement<RunbookStepProps>,
): Outline {
  const phases: PhaseInfo[] = [];
  const steps: StepInfo[] = [];
  const add = (phase: PhaseInfo, el: ReactElement<RunbookStepProps>) => {
    phase.steps.push(el.props.id);
    steps.push({ id: el.props.id, title: el.props.title, phase: phase.id, n: steps.length + 1 });
  };
  let loose: PhaseInfo | null = null;
  walk(children, (el) => {
    if (isPhase(el)) {
      const phase: PhaseInfo = { id: el.props.id ?? slug(el.props.title), title: el.props.title, when: el.props.when, steps: [] };
      phases.push(phase);
      walk(el.props.children, (s) => {
        if (!isStep(s)) return false;
        add(phase, s);
        return true;
      });
      return true;
    }
    if (isStep(el)) {
      if (!loose) {
        loose = { id: "steps", title: "Steps", steps: [] };
        phases.push(loose);
      }
      add(loose, el);
      return true;
    }
    return false;
  });
  return { phases, steps };
}

// ── Progress kept between visits ──────────────────────────────────────────

const Saved = z.object({ done: z.record(z.string(), z.number()) });
export type DoneMap = Record<string, number>;

export const storageKey = (title: string): string => `better-artifact:runbook:${title}`;

/** The saved ticks for this runbook, keeping only ids the page still has. Sandboxed iframes refuse storage: then nothing. */
export function loadDone(key: string, ids: string[]): DoneMap {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return {};
    const parsed = Saved.safeParse(JSON.parse(raw));
    if (!parsed.success) return {};
    const out: DoneMap = {};
    for (const id of ids) {
      const at = parsed.data.done[id];
      if (at !== undefined) out[id] = at;
    }
    return out;
  } catch {
    return {};
  }
}

export function saveDone(key: string, done: DoneMap): void {
  try {
    if (Object.keys(done).length) window.localStorage.setItem(key, JSON.stringify({ done }));
    else window.localStorage.removeItem(key);
  } catch {
    /* sandboxed: progress lasts until the page closes */
  }
}

// ── Context the steps read ────────────────────────────────────────────────

export type RunbookState = {
  outline: Outline;
  done: DoneMap;
  active: string;
  /** True once hydrated: controls that need JS show from then on. */
  ready: boolean;
  toggle: (id: string) => void;
  activate: (id: string, opts?: { scroll?: boolean }) => void;
};

export const RunbookContext = createContext<RunbookState | null>(null);

export function useRunbook(): RunbookState {
  const s = useContext(RunbookContext);
  if (!s) throw new Error("better-artifact: RunbookPhase and RunbookStep go inside <Runbook>");
  return s;
}

/** The step to do after `id`: the next unticked one, wrapping round; `id` itself when everything else is done. */
export function nextUndone(steps: StepInfo[], done: DoneMap, id: string): string {
  const i = steps.findIndex((s) => s.id === id);
  for (let k = 1; k <= steps.length; k++) {
    const s = steps[(i + k) % steps.length];
    if (s && done[s.id] === undefined) return s.id;
  }
  return id;
}

/** "14:02" for today, "Dec 3, 14:02" before. */
export function tickTime(at: number): string {
  const d = new Date(at);
  const time = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  return d.toDateString() === new Date().toDateString() ? time : `${d.toLocaleDateString([], { month: "short", day: "numeric" })}, ${time}`;
}
