// The runbook format on sample data: every runbook part, plus kit blocks inside steps. Build:
//   bun src/cli.ts build examples/runbook.tsx --project demo
import { Callout, DataTable, Details, Message, People, Person, Runbook, RunbookCheck, RunbookCommand, RunbookPhase, RunbookSection, RunbookStep } from "better-artifact";

export default function Page() {
  return (
    <Runbook
      title="Move Fernhill's billing to the new ledger on Saturday morning"
      summary="Eleven steps across Friday and a two-hour window on Saturday. Writes pause at 06:00 and come back on the new ledger by 08:00; if a check fails, the rollback at the bottom puts everything back in ten minutes."
      date="December 12, 2026"
      sources={["Sample data: Fernhill is a made-up company", "https://example.com/fernhill/ledger-cutover"]}
    >
      <RunbookPhase title="Get ready" when="Friday, Dec 11">
        <RunbookStep id="announce" title="Tell customers about the pause" owner="Priya Nair" when="Fri 10:00" duration="10 min">
          <p>Post the notice on the status page and send it to the 40 accounts on monthly invoicing.</p>
          <Message to={["Monthly-invoice accounts"]} from="Priya Nair" subject="Billing pauses Saturday 06:00 to 08:00">
            <p>On Saturday, December 12, invoices and card payments pause from 06:00 to 08:00 UTC while we move billing to a new ledger. Nothing changes for you: amounts, dates and receipts stay the same.</p>
            <p>Reply here with any question and I'll answer it before Saturday.</p>
          </Message>
        </RunbookStep>
        <RunbookStep id="snapshot" title="Snapshot the current ledger" owner="Tomás Ruiz" when="Fri 18:00" duration="25 min">
          <RunbookCommand label="Terminal on ops-1">{`pg_dump --format=custom --file=/backups/ledger-2026-12-11.dump ledger
sha256sum /backups/ledger-2026-12-11.dump`}</RunbookCommand>
          <RunbookCheck>a dump of about 14 GB and a checksum. Paste the checksum into the cutover channel.</RunbookCheck>
        </RunbookStep>
        <RunbookStep id="dry-run" title="Dry-run the import against the snapshot" owner="Tomás Ruiz" duration="40 min">
          <RunbookCommand>{`ledgerline import --from /backups/ledger-2026-12-11.dump --dry-run`}</RunbookCommand>
          <RunbookCheck>
            <code>0 rejected</code> and the same invoice count as yesterday's report: 182,406.
          </RunbookCheck>
        </RunbookStep>
        <RunbookStep id="go-no-go" title="Call go or no-go" owner={["Priya Nair", "Tomás Ruiz", "Lena Park"]} when="Fri 20:00">
          <p>Go when the dry run is clean and nobody on the call has an open blocker. A no-go moves the window a week; Priya tells customers.</p>
        </RunbookStep>
      </RunbookPhase>

      <RunbookPhase title="Cut over" when="Saturday 06:00 to 08:00">
        <RunbookStep id="pause" title="Pause writes to billing" owner="Tomás Ruiz" when="06:00" duration="2 min">
          <RunbookCommand>{`fernctl billing pause --reason "ledger cutover"`}</RunbookCommand>
          <RunbookCheck>the billing dashboard shows Paused, and the write rate drops to zero within a minute.</RunbookCheck>
        </RunbookStep>
        <RunbookStep id="import" title="Import into the new ledger" owner="Tomás Ruiz" when="06:05" duration="35 min">
          <RunbookCommand>{`pg_dump --format=custom --file=/backups/ledger-final.dump ledger
ledgerline import --from /backups/ledger-final.dump`}</RunbookCommand>
          <Callout tone="warn" title="Stop if anything is rejected">
            Don't fix rows by hand during the window. Note the ids, then go to the rollback.
          </Callout>
        </RunbookStep>
        <RunbookStep id="reconcile" title="Reconcile the totals" owner="Lena Park" when="06:45" duration="20 min">
          <p>Compare the three totals below between the old ledger's report and the new one.</p>
          <DataTable
            columns={["Total", "Old ledger, Dec 11"]}
            rows={[
              ["Open invoices", "182,406"],
              ["Receivables", "$4,218,930.12"],
              ["Credits outstanding", "$61,204.50"],
            ]}
          />
          <RunbookCheck>all three match to the cent.</RunbookCheck>
        </RunbookStep>
        <RunbookStep id="switch" title="Point billing at the new ledger" owner="Tomás Ruiz" when="07:10" duration="5 min">
          <RunbookCommand label="Billing service settings" kind="text">
            LEDGER_URL=https://ledger.fernhill.example/v2
          </RunbookCommand>
          <RunbookCommand>{`fernctl billing resume`}</RunbookCommand>
        </RunbookStep>
      </RunbookPhase>

      <RunbookPhase title="Check it worked" when="Saturday from 07:15">
        <RunbookStep id="test-charge" title="Run a test charge end to end" owner="Lena Park" duration="10 min">
          <p>Charge the internal test account $1.00, then refund it.</p>
          <RunbookCheck>the charge and the refund both appear in the new ledger within a minute, and the invoice PDF shows the new ledger number.</RunbookCheck>
        </RunbookStep>
        <RunbookStep id="watch" title="Watch errors for an hour" owner="Tomás Ruiz" duration="60 min">
          <p>Keep the billing error rate panel open. Anything above 0.5% for five minutes is a rollback.</p>
        </RunbookStep>
        <RunbookStep id="all-clear" title="Post the all-clear" owner="Priya Nair">
          <p>Update the status page and reply on the Friday thread: billing is back, nothing changed for customers.</p>
        </RunbookStep>
      </RunbookPhase>

      <RunbookSection title="Rollback">
        <p>Ten minutes, any time before the all-clear: pause writes, point billing back at the old ledger, resume.</p>
        <RunbookCommand>{`fernctl billing pause --reason rollback
fernctl billing set LEDGER_URL=https://ledger.fernhill.example/v1
fernctl billing resume`}</RunbookCommand>
        <Details title="What the old ledger misses after a rollback">
          Charges taken on the new ledger between 07:10 and the rollback. Export them with <code>ledgerline export --since 07:10</code> and replay them on the old ledger before resuming.
        </Details>
      </RunbookSection>

      <RunbookSection title="Who's on the call">
        <People>
          <Person name="Priya Nair" role="Customers and the go call" />
          <Person name="Tomás Ruiz" role="Runs the cutover" />
          <Person name="Lena Park" role="Finance: totals and the test charge" />
        </People>
      </RunbookSection>
    </Runbook>
  );
}
