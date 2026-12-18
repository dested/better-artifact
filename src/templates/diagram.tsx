// A better-artifact Diagram page: how a system fits together, boxes and arrows you can explore.
// Build: better-artifact build <this file>   (better-artifact --help). Reference: docs/diagram.md
// The brand (colour, logo, name) comes from the repo this file sits in. One file: keep data inline.
import { Callout, Code, Diagram, DiagramEdge, DiagramFlow, DiagramGroup, DiagramNode, DiagramStep } from "better-artifact";

export default function Page() {
  return (
    <Diagram
      title="The point of the drawing, stated as the title"
      summary="One or two sentences: how the pieces fit, and what the reader should take from it."
      date="December 1, 2026"
      stats={[
        { value: "3", label: "Services" },
        { value: "0.4 s", label: "End to end" },
      ]}
      sources={["docs/architecture.md"]}
    >
      {/* Boxes. Give every box col and row (halves are fine), or none: then they're laid out from the edges. */}
      <DiagramGroup id="clients" label="Clients">
        <DiagramNode id="app" col={0} row={0} kind="phone" label="Mobile app" line="One short line on the box" fields={{ Where: <Code>apps/mobile</Code> }}>
          <p>The detail opens in the side panel when the box is picked. Any blocks go here.</p>
        </DiagramNode>
      </DiagramGroup>
      <DiagramNode id="api" col={1} row={0} kind="service" label="API" line="What it does, in a few words" />
      <DiagramNode id="db" col={2} row={0} kind="database" tone="emerald" label="Database" line="What it keeps" />
      <DiagramNode id="mail" col={1} row={1} kind="external" tone="zinc" label="Email provider" line="Outside our stack" />

      {/* Arrows: a short label on the line, a longer note in both boxes' detail; dashed for a fallback, both for two-way. */}
      <DiagramEdge from="app" to="api" label="HTTPS" />
      <DiagramEdge from="api" to="db" label="reads, writes" both />
      <DiagramEdge from="api" to="mail" label="receipts" dashed note="Only after a purchase." />

      {/* Optional: a walk-through in the side panel. Each step lights up its boxes. */}
      <DiagramFlow title="What happens on a purchase">
        <DiagramStep title="The app sends the order" focus={["app", "api"]}>One request.</DiagramStep>
        <DiagramStep title="The API stores it and sends the receipt" focus={["api", "db", "mail"]}>Both before it answers.</DiagramStep>
      </DiagramFlow>

      {/* Anything else in the root reads in the side panel under the walk-through. */}
      <Callout title="The one thing to know">Keep notes short: the drawing is the page.</Callout>
    </Diagram>
  );
}
