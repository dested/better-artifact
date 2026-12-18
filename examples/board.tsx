// The Board format on sample data for a made-up company: every component and prop, blocks inside the cards.
// Build: bun src/cli.ts build examples/board.tsx --project demo
import { Board, BoardCard, BoardColumn, BoardLane, Callout, Checklist, DataTable, Decision, Decisions, Message, Step, Steps } from "better-artifact";

export default function Page() {
  return (
    <Board
      title="Sprint 14 lands Apple Pay on time if checkout review clears by Thursday"
      summary="Nine of fourteen cards are in review or shipped. The one that matters is the checkout rewrite: it unblocks Apple Pay and the March promo, and it needs Maya's review by Thursday."
      date="March 3, 2026"
      noun="card"
      tagLabel="Areas"
      sources={["Sample data for a made-up company (Larkspur, a meal-kit app)"]}
    >
      <BoardLane id="app" title="App" owners={["Maya Chen", "Theo Park"]} />
      <BoardLane id="platform" title="Platform" owners={["Ines Duarte"]} />

      <BoardColumn id="next" title="Up next" when="Sprint 15">
        <BoardCard id="gift-cards" lane="app" title="Gift cards in the menu tab" state="Scoped" due="Mar 17" owners={["Theo Park"]} tags={["Growth"]}
          detail="Buy a box for someone else, delivered on their first order day">
          <p>Scoped at two days of app work once Apple Pay is in; the server side already exists for the web.</p>
        </BoardCard>
        <BoardCard id="search-v2" lane="app" title="Search that knows ingredients" state="Idea" owners={["Maya Chen"]} tags={["Menu"]}
          detail="Find every recipe with leeks, not just recipes named for them" />
        <BoardCard id="pg-16" lane="platform" title="Postgres 16 upgrade" state="Scoped" due="Mar 20" owners={["Ines Duarte"]} tags={["Infra"]}
          detail="A 4-minute window, rehearsed twice on a copy">
          <Steps>
            <Step title="Rehearse on a copy" owners={["Ines Duarte"]} status="now">Restore last night's snapshot and time the upgrade.</Step>
            <Step title="Announce the window">Tuesday 5:00 AM, lowest order hour of the week.</Step>
            <Step title="Upgrade and watch">Ines on call for the hour after.</Step>
          </Steps>
        </BoardCard>
      </BoardColumn>

      <BoardColumn id="doing" title="In progress" when="This week" current>
        <BoardCard id="checkout" lane="app" title="Checkout rewrite" state="Needs review" tone="warn" due="Thu" owners={["Theo Park", "Maya Chen"]} tags={["Checkout", "Payments"]}
          detail="One screen instead of three; unblocks Apple Pay and the March promo" fields={{ Branch: "checkout-one-screen", Size: "1,240 lines" }}>
          <Callout tone="warn" title="Maya is the only reviewer who knows the old flow">
            If the review slips past Thursday, Apple Pay misses the sprint and the March promo goes out without it.
          </Callout>
          <Decisions>
            <Decision owner="Maya Chen" title="Review checkout before Thursday's stand-up" due="Thu, Mar 5" pick="Yes, pair with Theo Wednesday">
              Pairing halves the review: Theo walks the diff, Maya signs off in the same hour.
            </Decision>
          </Decisions>
        </BoardCard>
        <BoardCard id="apple-pay" lane="app" title="Apple Pay" state="Blocked" tone="risk" due="Mar 13" owners={["Theo Park"]} tags={["Payments"]}
          detail="Waits on the checkout rewrite">
          <Checklist
            items={[
              { label: "Merchant ID and certificate", done: true },
              { label: "Payment sheet in the new checkout" },
              { label: "Refunds through Stripe" },
            ]}
          />
        </BoardCard>
        <BoardCard id="promo" lane="app" title="March promo banner" state="Building" tone="info" due="Mar 9" owners={["Maya Chen"]} tags={["Growth"]}
          detail="Free dessert on the first box, through March 31" />
        <BoardCard id="queue" lane="platform" title="Move order emails to the queue" state="Building" tone="info" due="Mar 6" owners={["Ines Duarte"]} tags={["Infra"]}
          detail="Fridays at 6 PM no longer time out the order API" />
      </BoardColumn>

      <BoardColumn id="review" title="In review">
        <BoardCard id="allergens" lane="app" title="Allergen badges on every recipe" state="In QA" tone="info" due="Mar 4" owners={["Maya Chen"]} tags={["Menu"]}
          detail="The 14 allergens, from the supplier sheet, on the card and the recipe" />
        <BoardCard id="skip-week" lane="app" title="Skip a week from the notification" state="In QA" tone="info" due="Mar 5" owners={["Theo Park"]} tags={["Retention"]}
          detail="One tap from Thursday's reminder" />
        <BoardCard id="backups" lane="platform" title="Nightly backups restored, not just taken" state="In review" tone="info" owners={["Ines Duarte"]} tags={["Infra"]}
          detail="A restore runs every night and posts its row counts">
          <DataTable
            columns={["Night", "Restore", "Rows"]}
            rows={[
              ["Mar 1", "6 min 12 s", "48.2 M"],
              ["Mar 2", "6 min 30 s", "48.4 M"],
            ]}
          />
        </BoardCard>
      </BoardColumn>

      <BoardColumn id="shipped" title="Shipped" when="Sprint 14">
        <BoardCard id="reorder" lane="app" title="Reorder last week's box" state="Shipped" tone="good" due="Feb 26" owners={["Theo Park"]} tags={["Retention"]}
          detail="Used by 11% of active customers in its first week">
          <Message to={["team@larkspur.example"]} from="Theo Park" subject="Reorder is live">
            Reorder shipped Thursday. 11% of active customers used it in the first week; thanks Maya for the late review.
          </Message>
        </BoardCard>
        <BoardCard id="sentry" lane="platform" title="Crash alerts to the on-call phone" state="Shipped" tone="good" due="Feb 27" owners={["Ines Duarte"]} tags={["Infra"]}
          detail="A new crash in a release pages whoever is on call" />
      </BoardColumn>
    </Board>
  );
}
