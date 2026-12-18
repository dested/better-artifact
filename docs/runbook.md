# Runbook

Steps to work through in order, ticked off as you go: a launch day, a cutover, a setup, an event, an onboarding, the next moves on a project. A page you work through, not just read. Start one with `better-artifact new <page.tsx> --format runbook`; `examples/runbook.tsx` uses every part.

The look: a cool grey work surface, steps as rows on it, and the step you're on raised as a white card with a brand bar. A track of every step (grouped by phase) sits under the title and fills as you tick; a sticky phase rail on desktop shows each phase's steps as squares. DM Sans for everything you read, JetBrains Mono for commands, which sit on dark slabs with a copy button.

## The page

```tsx
import { Runbook, RunbookPhase, RunbookStep, RunbookCommand, RunbookCheck, RunbookSection } from "better-artifact";

export default function Page() {
  return (
    <Runbook title="Move billing to the new ledger on Saturday morning" summary="Where things stand and when it's done." date="December 12, 2026" sources={["docs/plan.md"]}>
      <RunbookPhase title="Cut over" when="Saturday 06:00 to 08:00">
        <RunbookStep id="pause" title="Pause writes to billing" owner="Tomás Ruiz" when="06:00" duration="2 min">
          <p>Anything the title doesn't say.</p>
          <RunbookCommand>{`fernctl billing pause`}</RunbookCommand>
          <RunbookCheck>the dashboard shows Paused.</RunbookCheck>
        </RunbookStep>
      </RunbookPhase>
      <RunbookSection title="Rollback">
        <p>How to undo it.</p>
      </RunbookSection>
    </Runbook>
  );
}
```

- **Runbook**: the title is the `<h1>` (what finishing gets done, as a sentence), then the summary, then the track: "Now" and the current step, the count done, a segment per step. The first screen shows the title, where you are, and the step to do.
- **RunbookPhase**: a stretch of the work, an h2 with its `when` and "n of m" ticked. Its `id` (default: the title, slugged) links to it. A paragraph or block between steps is a phase note.
- **RunbookStep**: a checkbox row. The active step opens as a card; ticked steps fold to one line with the time they were ticked; steps still to do show their body. Click a row (or tab to its box) to make it active. Its `id` is the `#hash` and the key its tick is saved under: keep ids stable when you edit the page.
- **RunbookSection**: reference that isn't a step, after the phases: rollback, contacts, what's already done. Not counted.
- Write notes straight inside a step as plain `p`, `ul`, `ol` without a `className`; they get the step's measure and rhythm.

## Parts

| Part | Props | For |
| --- | --- | --- |
| `Runbook` | `title summary date sources` | The root: header with the track, phase rail, steps, footer |
| `RunbookPhase` | `title when id` | A group of steps (h2) with its progress |
| `RunbookStep` | `id title owner when duration` | One thing to do. `owner` is a name or a list |
| `RunbookCommand` | `children label kind` | A command (`kind="shell"`, the default, prompts each line with `$`) or text to paste (`kind="text"`, wraps), with a copy button. `label` says where it goes: "Terminal on ops-1", "Amplify → Environment variables" |
| `RunbookCheck` | `children` | What you should see when the step worked; reads "Expect …" |
| `RunbookSection` | `title id` | Untracked reference after the phases |

Kit blocks work inside a step: `Message` for a note to send (it has its own copy button), `Callout` for a stop-if warning, `DataTable` for figures to compare, `Details` to fold a long message or register, `Checklist` and `People` in a section.

## How it behaves

- Ticks are saved in localStorage under the page title, so progress survives a reload and follows other tabs. Sandboxed iframes refuse storage: then progress lasts until the page closes. "Reset progress" (two clicks) clears it.
- Ticking the active step moves to the next unticked one and scrolls it into view. Unticking a step makes it active.
- Keyboard: `space` or `x` ticks the active step, `j`/`k` or the arrows move. Moving updates the `#hash`, and opening `page.html#<step id>` starts on that step.
- Phone: one column, 44px tap targets, and a bar pinned to the bottom with the count, the current step (tap to jump back to it) and a big Done button.
- The server render shows nothing ticked; with JavaScript off every step is open and the boxes still tick, unsaved.
- Print: a paper checklist. Every step open with an empty box, every `Details` open, no counts, buttons or rail.

## Rules

- Titles of steps start with a verb ("Set the Amplify variable"); phase titles say what the stretch gets done. No period at the end of either.
- One action per step. Split "send the four PRs" into four steps when each is ticked on its own.
- Put a long message to send in a `Details` inside its step so the card stays short; a short one can sit open.
- Everything someone pastes goes in a `RunbookCommand`, never inline in prose.
- No eyebrows, captions or subtitles; the step's `when` and `duration` carry the timing.
