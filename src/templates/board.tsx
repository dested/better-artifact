// A better-artifact page. Build: better-artifact build <this file>   (better-artifact --help)
// The brand (colour, logo, name) comes from the repo this file sits in. One file: keep data inline.
// Board: columns of cards (by stage, owner or week). Reference: docs/board.md; examples/board.tsx shows every prop.
import { Board, BoardCard, BoardColumn, BoardLane, Callout, Checklist } from "better-artifact";

export default function Page() {
  return (
    <Board
      title="The finding, stated as the title"
      summary="One or two sentences: where the work stands and what the reader does about it."
      date="December 1, 2026"
      sources={["docs/plan.md"]}
    >
      {/* Lanes are optional: rows across every column, by team or project. Delete them for a plain board. */}
      <BoardLane id="app" title="App" owners={["Ana Ruiz"]} />
      <BoardLane id="ops" title="Ops" owners={["Sam Okafor"]} />

      {/* Columns in order. `current` draws the one the work is in now in the brand colour. */}
      <BoardColumn id="next" title="Next" when="December">
        <BoardCard id="pricing" lane="app" title="A short title for the card" state="Planned" due="Dec 12" owners={["Ana Ruiz"]} tags={["Billing"]}
          detail="One line the card shows under its title">
          <p>The body opens in the side sheet. Any blocks work here.</p>
        </BoardCard>
      </BoardColumn>

      <BoardColumn id="doing" title="Doing" when="This week" current>
        <BoardCard id="call" lane="app" title="A call someone has to make" state="Decide" tone="brand" due="Fri" owners={["Ana Ruiz"]}
          detail="What it unblocks" fields={{ "My pick": "Yes" }}>
          <Callout tone="brand" title="Why this pick">A sentence or two.</Callout>
        </BoardCard>
        <BoardCard id="blocked" lane="ops" title="Something that's stuck" state="Blocked" tone="risk" owners={["Sam Okafor"]} tags={["Billing"]}
          detail="What it waits on" />
      </BoardColumn>

      <BoardColumn id="done" title="Done">
        <BoardCard id="shipped" lane="ops" title="Something that shipped" state="Done" tone="good" due="Nov 28" owners={["Sam Okafor", "Lee Park"]}>
          <Checklist items={[{ label: "What was checked", done: true }]} />
        </BoardCard>
      </BoardColumn>
    </Board>
  );
}
