// The doc format on sample data: every doc part, plus kit blocks inside a doc. Build:
//   bun src/cli.ts build examples/doc.tsx --project demo
import { Callout, Checklist, Details, Doc, DocCode, DocDefs, DocFigure, DocProcedure, DocSection, DocStep, DocSubsection, DocTable } from "better-artifact";

const WINDOW = [
  { label: "Freeze writes", from: 0, to: 2 },
  { label: "Final sync", from: 2, to: 9 },
  { label: "Verify counts", from: 9, to: 13 },
  { label: "Switch DNS", from: 13, to: 15 },
  { label: "Smoke tests", from: 15, to: 19 },
];

function WindowChart() {
  const w = 640;
  const row = 34;
  const left = 132;
  const scale = (m: number) => left + (m / 20) * (w - left - 28);
  const h = WINDOW.length * row + 30;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} role="img" aria-label="The cutover window: five stages over 19 minutes" className="h-auto w-full min-w-[520px] text-zinc-500">
      {[0, 5, 10, 15, 20].map((m) => (
        <g key={m}>
          <line x1={scale(m)} x2={scale(m)} y1={0} y2={h - 22} className="stroke-zinc-200" strokeDasharray={m === 0 ? undefined : "2 4"} />
          <text x={scale(m)} y={h - 6} textAnchor="middle" className="fill-zinc-400 text-[11px] tabular-nums">
            {m} min
          </text>
        </g>
      ))}
      {WINDOW.map((s, i) => (
        <g key={s.label}>
          <text x={0} y={i * row + 21} className="fill-zinc-700 text-[12.5px]">
            {s.label}
          </text>
          <rect x={scale(s.from)} y={i * row + 8} width={scale(s.to) - scale(s.from)} height={18} rx={4} className={i === 1 ? "fill-brand-500" : "fill-brand-200"} />
        </g>
      ))}
    </svg>
  );
}

export default function Page() {
  return (
    <Doc
      title="Orders moves to Postgres 17 in one 20-minute window on March 8"
      date="February 26, 2027"
      authors={["Mara Lindqvist", "Theo Achebe"]}
      lead={
        <p>
          Fernhill's orders database moves from the shared Postgres 13 box to its own Postgres 17 cluster on Sunday, March 8, at 06:00 UTC. Logical replication
          keeps the new cluster current for a week before, so the cutover itself is a 20-minute write freeze, a count check and a DNS switch. Rollback is the
          same switch in reverse until the first new order lands.
        </p>
      }
      facts={[
        { value: "20 min", label: "Write freeze" },
        { value: "412 GB", label: "Data moved" },
        { value: "0", label: "Schema changes" },
        { value: "Mar 8", label: "Cutover" },
      ]}
      sources={["https://example.com/fernhill/orders-migration", "Sample data: Fernhill is a made-up company"]}
    >
      <DocSection id="why" title="The shared box is the bottleneck, not the schema" toc="Why now">
        <p>
          Orders shares a host with reporting and search. Every Monday the reporting rebuild pushes write latency on orders past <strong>400 ms</strong>, and
          the host is on Postgres 13, which leaves support in November. Moving orders alone fixes both without touching a table.
        </p>
        <ul>
          <li>Write latency at p99 drops from 410 ms to under 40 ms in the staging rehearsal.</li>
          <li>The new cluster runs Postgres 17 with two replicas across zones; the old box stays for reporting until April.</li>
          <li>Nothing in the application changes except the connection string, which moves behind a DNS name.</li>
        </ul>
        <blockquote>Nothing about the data model changes. This is a move, not a migration.</blockquote>
      </DocSection>

      <DocSection id="design" title="Logical replication keeps the new cluster a second behind" toc="Design">
        <DocSubsection id="topology" title="Topology">
          <p>
            The old primary publishes every orders table; the new cluster subscribes. Sequences don't replicate, so they're set by hand during the freeze. Large
            objects aren't used, which keeps the publication simple.
          </p>
          <DocCode title="publish.sql">{`
-- on the old primary (Postgres 13)
create publication orders_pub for table orders, order_lines, payments, refunds, shipments;

-- on the new primary (Postgres 17)
create subscription orders_sub
  connection 'host=pg13.internal dbname=orders user=replicator'
  publication orders_pub
  with (copy_data = true, streaming = on);`}</DocCode>
        </DocSubsection>

        <DocSubsection id="choices" title="Four choices that shape the cutover">
          <DocDefs
            items={[
              ["DNS name, not a config push", "Apps connect to orders-db.internal; the cutover changes one CNAME with a 30-second TTL, so no deploy sits inside the window."],
              ["Freeze at the pooler", "PgBouncer pauses the orders database; connections queue instead of failing, and checkout shows a spinner, not an error."],
              ["Counts before traffic", "Row counts and a checksum of the last 24 hours of orders must match before DNS moves."],
              ["Old box stays warm", "Replication reverses after cutover, so rolling back is the same DNS switch in the other direction."],
            ]}
          />
        </DocSubsection>

        <DocSubsection id="sizes" title="What moves">
          <DocTable
            firstCol="id"
            columns={["Table", "Rows", "Size", "Notes"]}
            rows={[
              ["orders", "48.2M", "171 GB", "Partitioned by month; 26 partitions"],
              ["order_lines", "212M", "188 GB", "Largest initial copy, about 3 hours"],
              ["payments", "51.0M", "36 GB", "Card tokens only, no card numbers"],
              ["refunds", "1.9M", "1.4 GB", "—"],
              ["shipments", "44.7M", "15 GB", "Tracking numbers indexed"],
            ]}
          />
        </DocSubsection>
      </DocSection>

      <DocSection id="runbook" title="Cutover runbook" toc="Runbook">
        <DocFigure>
          <WindowChart />
        </DocFigure>
        <DocProcedure>
          <DocStep title="Confirm replication lag is under one second" when="05:45" owners={["Theo Achebe"]}>
            <p>If lag is above a second, wait; if it's above a minute, stop and page the database channel.</p>
            <DocCode>{`psql -h pg17.internal -c "select now() - latest_end_time as lag from pg_stat_subscription;"`}</DocCode>
          </DocStep>
          <DocStep title="Pause writes at the pooler" when="06:00" owners={["Theo Achebe"]}>
            <DocCode>{`psql -h pgbouncer.internal -p 6432 pgbouncer -c "PAUSE orders;"`}</DocCode>
          </DocStep>
          <DocStep title="Set sequences and compare counts" when="06:02" owners={["Mara Lindqvist"]}>
            <p>The script copies every sequence's last value plus 1,000, then compares row counts and the 24-hour checksum table by table.</p>
            <DocCode title="cutover/verify.sh">{`./cutover/sync-sequences.sh --from pg13.internal --to pg17.internal --pad 1000
./cutover/verify.sh --tables orders,order_lines,payments,refunds,shipments --since 24h`}</DocCode>
          </DocStep>
          <DocStep title="Switch DNS and resume" when="06:13" owners={["Theo Achebe"]}>
            <p>
              Point <code>orders-db.internal</code> at the new primary, wait for the 30-second TTL, then <code>RESUME orders;</code> at the pooler.
            </p>
          </DocStep>
          <DocStep title="Run the smoke tests" when="06:15" owners={["Mara Lindqvist", "Support on call"]}>
            <p>Place, refund and ship one test order in production; watch checkout error rates for ten minutes.</p>
          </DocStep>
        </DocProcedure>
        <Callout tone="warn" title="Stop before DNS if counts differ">
          A mismatch means replication missed something. Resume writes on the old box and reschedule; nothing has changed for customers yet.
        </Callout>
      </DocSection>

      <DocSection id="rollback" title="Rolling back is the same switch in reverse" toc="Rollback">
        <p>Until the first order is written to the new cluster, rollback is instant. After that, the reverse subscription carries new orders back to the old box first.</p>
        <ol>
          <li>Pause writes at the pooler.</li>
          <li>Wait for the reverse subscription's lag to reach zero.</li>
          <li>Point the DNS name back at the old primary and resume.</li>
        </ol>
        <h4>Before March 8</h4>
        <Checklist
          items={[
            { label: "Staging rehearsal, timed end to end (18 min)", done: true },
            { label: "Reverse subscription tested on staging", done: true },
            { label: "Support briefed on the spinner during the freeze" },
            { label: "Status page notice scheduled for 05:30" },
          ]}
        />
        <Details title="Contacts during the window">
          Database: Theo Achebe. Application: Mara Lindqvist. Support lead on call: the weekend rota. Escalation: the #orders-cutover channel.
        </Details>
      </DocSection>
    </Doc>
  );
}
