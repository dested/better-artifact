# Doc

One readable column under a title and a lead, with a sticky table of contents on the left built from the sections (a "Contents" bar at the top on a phone), no tabs, and clean print. For something read top to bottom: a runbook, call notes, a technical write-up, a spec. Start one with `better-artifact new <page.tsx> --format doc`; `examples/doc.tsx` uses every part.

Type carries the design: Newsreader for the title, section headings and figures, Instrument Sans for reading, JetBrains Mono for code. The brand colour stays small: the active contents marker, list dashes, links, the reading-progress line.

## The page

```tsx
import { Doc, DocSection, DocSubsection, DocTable, DocCode } from "better-artifact";

export default function Page() {
  return (
    <Doc title="Orders moves to Postgres 17 on March 8" date="February 26, 2027" authors={["Mara Lindqvist"]}
      lead={<p>The point, in one short paragraph.</p>} facts={[{ value: "20 min", label: "Write freeze" }]} sources={["docs/plan.md"]}>
      <DocSection id="why" title="The shared box is the bottleneck" toc="Why now">
        <p>Plain prose: p, ul, ol, h4, blockquote, strong, code and links are styled for you.</p>
        <DocSubsection id="numbers" title="What moves">
          <DocTable columns={["Table", "Rows"]} rows={[["orders", "48.2M"]]} />
        </DocSubsection>
      </DocSection>
    </Doc>
  );
}
```

- **Doc**: the title is the `<h1>` (the point as a sentence, or the name of a reference like a runbook), then the date and authors, a lead paragraph that states the point, and up to four facts. The first screen carries the point.
- **DocSection**: an h2 that states the section's point, listed in the contents. `toc` gives it a short name there ("Why now", "Rollback"). Its `id` is the `#hash` that links to it.
- **DocSubsection**: an h3 inside a section, listed under it in the contents while that section is being read.
- Write prose straight inside a section as plain elements without a `className`; they get the doc's measure (68ch), size and rhythm. Anything with a class is treated as a block.

## Parts

| Part | Props | For |
| --- | --- | --- |
| `Doc` | `title date authors lead facts sources` | The root: header, contents, column, footer |
| `DocSection` | `id title toc` | A top-level section (h2) |
| `DocSubsection` | `id title toc` | A subsection (h3) inside a section |
| `DocTable` | `columns rows firstCol` | A ruled table set in the text; `firstCol="id"` sizes the first column to ids, dates or codes in mono. Rows stack on a phone |
| `DocDefs` | `items mono` | Terms and what they mean: decisions, parts of a design, a glossary. `items` is `[term, definition][]` |
| `DocCode` | `children title copy` | Code, a command or a monospace diagram, with a copy button; `title` names the file or block |
| `DocProcedure` + `DocStep` | `title when owners` | A numbered runbook; a step can hold paragraphs and `DocCode` commands |
| `DocFigure` | `children` | A frame for an inline SVG chart, a diagram or an image; scrolls sideways on a phone |

Kit blocks work inside a doc: `Callout` for a risk or a note, `Checklist`, `Steps` for a sequence with owners, `Details` to fold registers and reference tables away, `DataTable`, `Points`, `Message`. Charts are inline SVG inside a `DocFigure`, using `fill-brand-*` and `fill-zinc-*` classes.

## Rules

- One continuous page, no tabs. Order sections in the order a reader needs them; put long registers last, folded in `Details`.
- Every heading states its point ("Rolling back is the same switch in reverse"); the `toc` name can be short ("Rollback").
- No eyebrows, captions or subtitles: the heading and the content carry it. No period at the end of a heading.
- Sans body text. Newsreader is for headings and figures only, never paragraphs.
- Reading on a phone: tables stack, code and figures scroll sideways, the contents fold into the top bar.
- Print hides the contents and copy buttons, opens every `Details`, and prints link URLs after their text.
