# Explorer

Many items of one kind to browse: audit findings, bugs, candidates, a catalog, a best-of list. An app-like page: a header with the set's counts and a strip with one tick per item, a searchable, filterable list on the left, the picked item's detail on the right. On a phone the list is the page and each item opens full-screen with a back control.

Use it when the reader's job is to scan, filter and open items. For a finding with a few figures and decisions, use the Report; for something read top to bottom, the Doc.

## Skeleton

```tsx
import { Explorer, ExplorerPage, Item, Decisions, Decision, Callout } from "better-artifact";

export default function Page() {
  return (
    <Explorer title="Twelve bugs stand between 3.2 and the App Store" summary="…" date="December 2, 2026"
      noun="bug" tagLabel="Platform"
      groups={[{ id: "blockers", label: "Blockers", tone: "risk" }, { id: "medium", label: "Medium risk", tone: "warn" }]}
      statusTones={{ "Check logs": "warn", Closed: "good" }} sources={["…"]}>
      <ExplorerPage id="calls" label="Your calls" title="Five calls are yours" icon={Gavel} count={5}>
        <Decisions>…</Decisions>
      </ExplorerPage>
      <Item id="fw-415" code="FW-415" group="medium" status="Check logs" tags={["Billing"]}
        title="A short title" summary="One line for the row" meta={{ Trigger: "…" }}>
        <p>The full finding.</p>
        <Callout tone="risk" title="Check this first">…</Callout>
      </Item>
      {LONG_LIST.map((f) => <Item key={f.id} … />)}
    </Explorer>
  );
}
```

`better-artifact new <path> --format explorer` copies a starting page; `examples/explorer.tsx` uses every prop and blocks inside items.

## Components

| Component | Props | Notes |
| --- | --- | --- |
| `Explorer` | `title` `summary` `date` `groups` `statusTones` `tagLabel` `noun` `sources` | The root. `title` is the `<h1>`: the finding about the whole set |
| `groups` | `{ id, label, tone }[]` | Order, labels and tones of the groups. Drives the header counts (each a filter), the strip's colours and the list's sections. Groups items name but the list doesn't are appended, neutral |
| `statusTones` | `Record<status, tone>` | Badge colour per status value; unlisted statuses are neutral |
| `tagLabel` | string, default `"Tags"` | Names the tags filter and the detail field: `"Platform"`, `"Area"` |
| `noun` | `"finding"` or `["person", "people"]` | Used in the search box, counts and empty state |
| `Item` | `id` `title` `summary` `code` `group` `status` `tags` `meta` `children` | One item. `id` is the `#hash`. `title` short (it heads the row); `summary` one line under it on the row; `code` a mono reference; `meta` extra fields for the detail grid, in order; `children` any blocks |
| `ExplorerPage` | `id` `title` `label` `icon` `count` `children` | A view pinned above the list for what isn't an item: the calls, the plan, the method. `label` is its short button name, `title` its heading |

Tones: `risk`, `warn`, `info`, `good`, `brand`, `neutral`.

Every block (Decisions, Steps, DataTable, Callout, Stats, Message, PhoneFrame…) works inside an `Item` or `ExplorerPage`. Plain `<p>`, `<ul>`, `<ol>` and `<blockquote>` written straight into an item get a reading rhythm.

## What the reader gets

- Filters derive from the items: group (header counts), status and tags (menus under the search), and full-text search over every field and the body. Counts and "Clear" show when anything is filtered.
- Keys: ↑ ↓ or j k move the pick through the visible list, `/` focuses search, Esc clears it (and closes an open view on a phone). Arrows scroll the detail instead when the reader last clicked there; j and k always move.
- The picked item is in the hash (`#cb-03`), so any item can be linked. On a phone, opening an item is a history entry: the system back gesture returns to the list at the same scroll.
- Without JS, the rows are links and every item's detail reads in order. Printing gives every item in order, without the list.

## Rules

- Items are of one kind. If half the content isn't an item, it's a Report.
- Titles short and specific: they head a row two lines wide. Put the full text in the body.
- The most urgent group comes first in `groups`, and its first item is what the page opens on.
- A status only when it tells the reader something; a badge on every row that says "Open" is noise.
- Pages for what isn't an item, two or three at most. The decisions the set needs go in one.
- Long lists as data mapped to `<Item>`s; real names and numbers; sample data marked once in `sources`.
