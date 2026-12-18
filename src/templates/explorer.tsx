// A better-artifact Explorer page: many items of one kind, a searchable list beside the picked item.
// Build: better-artifact build <this file>   (better-artifact --help). Reference: docs/explorer.md
// The brand (colour, logo, name) comes from the repo this file sits in. One file: keep data inline.
import { ListChecks } from "lucide-react";
import { Callout, Decision, Decisions, Explorer, ExplorerPage, Item } from "better-artifact";

// Long lists read best as data mapped to <Item>s.
const FINDINGS = [
  { id: "f-01", code: "F-01", group: "high", status: "Open", tags: ["Web"], title: "A short title that names the problem", summary: "One line for the row", text: "What happens, to whom, and why it matters." },
  { id: "f-02", code: "F-02", group: "low", status: "Fixed", tags: ["iOS", "Web"], title: "Another finding", summary: "One line for the row", text: "The detail." },
];

export default function Page() {
  return (
    <Explorer
      title="The finding about the whole set, stated as the title"
      summary="One or two sentences: what's true across the items, and what the reader does about it."
      date="December 1, 2026"
      noun="finding"
      tagLabel="Platform"
      // Order, labels and tones of the groups: the header counts and the list's sections follow it.
      groups={[
        { id: "critical", label: "Critical", tone: "risk" },
        { id: "high", label: "High", tone: "warn" },
        { id: "low", label: "Low", tone: "neutral" },
      ]}
      statusTones={{ Open: "warn", Fixed: "good" }}
      sources={["docs/audit.md"]}
    >
      {/* Optional: views pinned above the list for what isn't an item (the calls to make, the plan). */}
      <ExplorerPage id="calls" label="Your calls" title="Two calls are yours" icon={ListChecks} count={2}>
        <Decisions>
          <Decision owner="Ana Ruiz" title="The decision, as a short line" pick="The answer I'd pick">Why it matters.</Decision>
          <Decision owner="Sam Okafor" title="The second decision" pick="Yes">What it unblocks.</Decision>
        </Decisions>
      </ExplorerPage>

      {/* The items lead; the first one is picked on load. Its body holds any blocks. */}
      <Item id="the-worst-one" group="critical" status="Open" tags={["iOS"]} title="The most urgent item" summary="One line for the row" meta={{ Owner: "Ana Ruiz", Since: "Nov 30" }}>
        <p>What happens, to whom, since when.</p>
        <Callout tone="risk" title="What to do first">The one action and who takes it.</Callout>
      </Item>

      {FINDINGS.map((f) => (
        <Item key={f.id} id={f.id} code={f.code} group={f.group} status={f.status} tags={f.tags} title={f.title} summary={f.summary}>
          <p>{f.text}</p>
        </Item>
      ))}
    </Explorer>
  );
}
