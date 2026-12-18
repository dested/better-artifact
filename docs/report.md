# Report

A hero band in the brand colour with the logo, title, summary and two to four headline figures, then two to five tabs of blocks, then a footer with the date and sources. For a finding with decisions, a plan and figures: status pages, briefs, evaluations. Start one with `better-artifact new <page.tsx> --format report`; `examples/report.tsx` uses every block.

## The page

```tsx
import { Report, Tabs, Tab, Section, Decisions, Decision } from "better-artifact";

export default function Page() {
  return (
    <Report title="The finding, as a sentence" summary="What's true and what the reader does about it." date="March 3, 2026"
      stats={[{ value: "Mar 3", label: "Launch" }, { value: "41%", label: "Retention" }]} sources={["docs/plan.md"]}>
      <Tabs>
        <Tab id="decide" label="Decide" count={2}>…</Tab>
        <Tab id="plan" label="Plan">…</Tab>
      </Tabs>
    </Report>
  );
}
```

- **Report**: the hero band in the brand colour with the logo, title, summary and two to four headline figures, then the body, then a footer with the date and sources. The title states the finding ("Version 2.4 is ready for March 3"), never the topic ("Launch status").
- **Tabs**: two to five, named for what the reader does there (Decide, Numbers, Plan, Team, Sources). The first tab holds what needs the reader. A short page can skip tabs and put Sections straight in the Report.
- **Section**: a heading that states its point, then blocks.

## Parts

| Part | Props | For |
| --- | --- | --- |
| `Report` | `title summary date stats sources` | The root: hero band, body, footer |
| `Tabs` + `Tab` | `id label count` | Two to five views; each `#id` links to its tab |
| `Section` | `title action` | A heading that states its point, then blocks |
