// A better-artifact runbook: steps worked through in order and ticked off as you go. Build: better-artifact build <this file>
// The brand (colour, logo, name) comes from the repo this file sits in. One file: keep data inline.
// docs/runbook.md has every part; examples/runbook.tsx uses them all.
import { Runbook, RunbookCheck, RunbookCommand, RunbookPhase, RunbookSection, RunbookStep } from "better-artifact";

export default function Page() {
  return (
    <Runbook
      title="What finishing this gets done, as a sentence"
      summary="One or two sentences: where things stand and when it's done."
      date="December 1, 2026"
      sources={["docs/plan.md"]}
    >
      {/* A phase groups steps; `when` is optional ("Friday", "Before the release"). */}
      <RunbookPhase title="Get ready" when="Friday">
        {/* Each step's id is its #link and the key its tick is saved under: keep ids stable between edits. */}
        <RunbookStep id="first" title="Start each step with a verb" owner="Ana Ruiz" duration="5 min">
          <p>A line or two on how, if the title isn't enough.</p>
          <RunbookCommand>{`echo "a command to copy"`}</RunbookCommand>
          <RunbookCheck>what you should see when it worked.</RunbookCheck>
        </RunbookStep>
        <RunbookStep id="second" title="The next thing to do" owner={["Ana Ruiz", "Sam Okafor"]} when="16:00" />
      </RunbookPhase>

      <RunbookPhase title="Do it">
        <RunbookStep id="third" title="Paste a setting">
          <RunbookCommand label="Where it goes" kind="text">
            SOME_SETTING=value
          </RunbookCommand>
        </RunbookStep>
      </RunbookPhase>

      {/* Reference that isn't a step goes after the phases: rollback, contacts, what's already done. */}
      <RunbookSection title="Rollback">
        <p>How to undo it.</p>
      </RunbookSection>
    </Runbook>
  );
}
