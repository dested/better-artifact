# Board

Who is on what and where it stands: a game plan, a sprint, a hiring pipeline, open asks across people. Kanban columns of cards (by stage, owner or week), optionally crossed by swimlanes (by team or project). Each card carries its state, due date, owners, tags and a line of detail; clicking one opens its full detail in a side sheet.

Use it when the reader's question is "what's moving, who has it, what's stuck". For a list to search and read item by item, use the Explorer; for dates on an axis, the Timeline; for a finding with a few figures, the Report.

## Skeleton

```tsx
import { Board, BoardCard, BoardColumn, BoardLane, Callout, Steps, Step } from "better-artifact";

export default function Page() {
  return (
    <Board title="Sprint 14 lands Apple Pay if checkout review clears by Thursday" summary="…" date="March 3, 2026"
      tagLabel="Areas" sources={["…"]}>
      <BoardLane id="app" title="App" owners={["Maya Chen"]} />
      <BoardLane id="platform" title="Platform" owners={["Ines Duarte"]} />

      <BoardColumn id="doing" title="In progress" when="This week" current>
        <BoardCard id="checkout" lane="app" title="Checkout rewrite" state="Needs review" tone="warn" due="Thu"
          owners={["Theo Park", "Maya Chen"]} tags={["Payments"]}
          detail="One screen instead of three" fields={{ Branch: "checkout-one-screen" }}>
          <Callout tone="warn" title="Maya is the only reviewer">…</Callout>
        </BoardCard>
      </BoardColumn>
      <BoardColumn id="shipped" title="Shipped">…</BoardColumn>
    </Board>
  );
}
```

`better-artifact new <path> --format board` copies a starting page; `examples/board.tsx` uses every prop and blocks inside cards.

## Components

| Component | Props | Notes |
| --- | --- | --- |
| `Board` | `title` `summary` `date` `noun` `tagLabel` `sources` | The root. `title` is the `<h1>`: the finding about the whole board. `noun` names a card in counts ("task", or `["person", "people"]`); `tagLabel` names the tag filter and the sheet's tag field |
| `BoardLane` | `id` `title` `owners` | Optional swimlanes, declared before the columns. A row across every column; the label stays in view when the board scrolls sideways and folds the lane on click. Cards without a `lane` sit in the first |
| `BoardColumn` | `id` `title` `when` `current` | A column, in order. `when` is a short span beside the title ("Jan–May 2027"). `current` draws the column the work is in now in the brand colour. `id` is a `#hash` that jumps to it |
| `BoardCard` | `id` `title` `state` `tone` `due` `owners` `tags` `detail` `lane` `fields` `children` | One card. `id` is the `#hash` that opens it. `state` is a short word ("Blocked", "Decide", "Done") coloured by `tone`, which also colours the card's edge. `detail` is one line on the card. `fields` adds rows to the sheet's grid, in order. `children` are the sheet's body: any blocks |

Tones: `risk`, `warn`, `good`, `brand`, `info`, `neutral` (the default, no edge).

## What the reader gets

- The header: the title, the summary, the count in every column (each jumps to its column), avatar chips to filter by owner and a menu to filter by tag. Every count on the page follows the filters.
- On a desktop the header stays put and the board scrolls both ways under it, with column titles pinned. Many columns scroll sideways.
- A card opens its detail in a side sheet: its state, owners, due date, tags and fields, then its body. ← → (or j k) step through the visible cards, Esc closes, and the open card is in the hash.
- On a phone one column shows at a time: a sticky switcher with the counts, or a sideways swipe. A card opens full-screen; the system back gesture closes it.
- Without JS the columns stack, every card is a link, and every card's detail reads in order below the board. Printing gives the board two columns wide, then every detail.

## Rules

- Columns say where work stands, in the order it moves: stages, weeks or owners. Three to six read best; past five the board scrolls sideways on a laptop.
- Card titles are short and say the thing ("Apple Pay", "Discovery inputs in"); `detail` says why it matters in one line. Put the rest in the body.
- Use `tone` for meaning, not decoration: `risk` for missed or blocked, `warn` for waiting or a gate, `good` for done. If the brand colour is red, keep `brand` off cards that aren't the current call.
- Lanes earn their place when the board's point is who carries what (us versus them, app versus platform). Put the shorter lane first so the first screen shows both.
- Every card should have at least a state or a due date; a card with neither is a note, and notes belong in a Report.
