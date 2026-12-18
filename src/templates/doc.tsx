// A better-artifact doc: one readable column with a table of contents. Build: better-artifact build <this file>
// The brand (colour, logo, name) comes from the repo this file sits in. One file: keep data inline.
// docs/doc.md lists every part; examples/doc.tsx uses them all.
import { Callout, Doc, DocCode, DocDefs, DocProcedure, DocSection, DocStep, DocSubsection, DocTable } from "better-artifact";

export default function Page() {
  return (
    <Doc
      title="The point of the document, as a sentence"
      date="December 1, 2026"
      authors={["Ana Ruiz"]}
      // The lead states the point: most readers stop here.
      lead={<p>One short paragraph: what's true, what changes, and what the reader does about it.</p>}
      facts={[
        { value: "Jan 4", label: "Starts" },
        { value: "3", label: "Steps" },
      ]}
      sources={["docs/plan.md"]}
    >
      {/* Each section is an h2 in the contents; `toc` is its short name there. Write prose as plain p, ul, ol, h4. */}
      <DocSection id="why" title="A heading that states the section's point" toc="Why">
        <p>Prose reads at a comfortable measure. Lists, bold and inline code are styled for you.</p>
        <ul>
          <li>A point.</li>
          <li>Another point.</li>
        </ul>
        <DocSubsection id="terms" title="A subsection">
          <DocDefs items={[["A term", "What it means, in a sentence."]]} />
        </DocSubsection>
      </DocSection>

      <DocSection id="how" title="How it works" toc="How">
        <DocTable firstCol="id" columns={["Id", "What", "Owner"]} rows={[["A1", "The thing, one line.", "Ana Ruiz"]]} />
        <DocCode title="example.sh">{`echo "commands go here"`}</DocCode>
      </DocSection>

      <DocSection id="runbook" title="Runbook">
        <DocProcedure>
          <DocStep title="First step" when="09:00" owners={["Ana Ruiz"]}>
            <p>What to do.</p>
            <DocCode>{`./do-the-thing --now`}</DocCode>
          </DocStep>
          <DocStep title="Second step">
            <p>What to do next.</p>
          </DocStep>
        </DocProcedure>
        <Callout tone="warn" title="What could go wrong">
          What to do if it does.
        </Callout>
      </DocSection>
    </Doc>
  );
}
