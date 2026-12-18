import { CreditCard, Store, Users } from "lucide-react";
import {
  BarList, Callout, Code, DataTable, Diagram, DiagramEdge, DiagramFlow, DiagramGroup, DiagramNode, DiagramStep, Point, Points, Section,
} from "better-artifact";

export default function Page() {
  return (
    <Diagram
      title="Every order reaches the kitchen in under two seconds"
      summary="Orders go from the apps through one API into a queue the kitchen tablet listens to. Payment is the slow part, so it runs beside the order instead of in front of it."
      date="March 3, 2026"
      stats={[
        { value: "1.4 s", label: "Order to kitchen, 95th percentile" },
        { value: "212", label: "Orders an hour at the Friday peak" },
        { value: "0", label: "Orders lost since the queue went in" },
      ]}
      sources={["Sample data for a made-up company", "services/api/src/orders.ts, infra/queue.tf"]}
    >
      <DiagramGroup id="customers" label="Customers" icon={Users}>
        <DiagramNode id="phone" col={0} row={0} kind="phone" label="Phone app" line="Expo, iOS and Android" fields={{ Users: "81% of orders", Where: <Code>apps/mobile</Code> }}>
          <p>Builds the basket offline and sends it in one request, so a weak signal in a lift never splits an order.</p>
        </DiagramNode>
        <DiagramNode id="web" col={0} row={1} kind="app" tone="sky" label="Website" line="Next.js, ordering and accounts" fields={{ Users: "19% of orders", Where: <Code>apps/web</Code> }} />
      </DiagramGroup>

      <DiagramNode id="api" col={1} row={0.5} kind="service" label="Orders API" line="Checks, prices and stores each order" fields={{ Runs: "Bun, tRPC, two containers", Where: <Code>services/api</Code> }}>
        <p>The only thing the apps talk to. It answers the customer as soon as the order is stored and queued; the kitchen never waits on it.</p>
        <BarList
          items={[
            { label: "Check the basket", value: 40, display: "40 ms" },
            { label: "Store the order", value: 90, display: "90 ms" },
            { label: "Queue it", value: 20, display: "20 ms" },
          ]}
        />
      </DiagramNode>
      <DiagramNode id="pay" col={1} row={2} kind="external" icon={CreditCard} tone="violet" label="Payments" line="Card provider, outside our stack">
        <p>Takes 1 to 6 seconds. The order is held as unpaid and the kitchen starts it only when the charge clears, which almost always happens before a cook picks it up.</p>
      </DiagramNode>
      <DiagramNode id="queue" col={2} row={0} kind="queue" tone="amber" label="Order queue" line="One topic per restaurant" fields={{ Keeps: "7 days of orders" }} />
      <DiagramNode id="db" col={2} row={1} kind="database" tone="emerald" label="Orders database" line="Postgres, the record of every order" fields={{ Size: "38 GB", Backups: "Every hour, kept 30 days" }} />

      <DiagramGroup id="restaurant" label="Restaurant" icon={Store}>
        <DiagramNode id="kitchen" col={3} row={0} kind="device" label="Kitchen tablet" line="Shows new orders, marks them ready">
          <Points cols={1}>
            <Point title="Works through a dropped connection">It keeps the last hour of orders and catches up from the queue when it reconnects.</Point>
            <Point title="Loud on purpose">A new order chimes until someone taps it.</Point>
          </Points>
        </DiagramNode>
        <DiagramNode id="courier" col={3} row={1} kind="person" tone="zinc" label="Courier" line="Picks up when the order is ready" />
      </DiagramGroup>

      <DiagramEdge from="phone" to="api" label="HTTPS" />
      <DiagramEdge from="web" to="api" label="HTTPS" />
      <DiagramEdge from="api" to="queue" label="order placed" note="Sent once the order is stored, with the restaurant as the topic." />
      <DiagramEdge from="api" to="db" label="writes" both />
      <DiagramEdge from="api" to="pay" label="charge" both note="Runs beside the order; the result comes back on a webhook." />
      <DiagramEdge from="queue" to="kitchen" label="push" />
      <DiagramEdge from="kitchen" to="courier" label="ready" dashed note="Only for delivery orders." />

      <DiagramFlow title="What happens when someone orders">
        <DiagramStep title="The app sends the basket" focus={["phone", "web", "api"]}>One request with every item, the address and the tip.</DiagramStep>
        <DiagramStep title="The API stores and queues it" focus={["api", "db", "queue"]}>The customer sees "Order placed" as soon as both are done.</DiagramStep>
        <DiagramStep title="Payment clears beside it" focus={["api", "pay"]}>The order is marked paid when the card provider calls back.</DiagramStep>
        <DiagramStep title="The kitchen gets it" focus={["queue", "kitchen"]}>The tablet chimes and shows the order, about 1.4 seconds after the tap.</DiagramStep>
        <DiagramStep title="A courier picks it up" focus={["kitchen", "courier"]}>Marked ready on the tablet, collected at the counter.</DiagramStep>
      </DiagramFlow>

      <Section title="Where the 1.4 seconds go">
        <DataTable
          columns={["Leg", "Typical", "Worst week"]}
          rows={[
            ["App to API", "0.3 s", "0.9 s"],
            ["API to queue", "0.15 s", "0.4 s"],
            ["Queue to tablet", "0.9 s", "2.1 s"],
          ]}
        />
      </Section>
      <Callout tone="warn" title="One weak spot">The queue runs in one region. If it goes down, orders still store, but kitchens see them only when it comes back.</Callout>
    </Diagram>
  );
}
