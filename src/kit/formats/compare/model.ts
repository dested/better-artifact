// The compare format's data model: what a cell can hold, how a page's options, groups and rows are read
// from its children, which cell wins a row, and which rows are the same for every option.
import { Children, Fragment, isValidElement, type ReactElement, type ReactNode } from "react";

export type CompareMark = "yes" | "no" | "partial";

/**
 * One option's value in a row.
 * - `true` / `false`: a yes or no mark; `{ mark: "partial" }` for partly.
 * - a number: shown with the row's `format`; the row's `best="low" | "high"` highlights the winner.
 * - a string: short text.
 * - `null`: no data, shown as a dash.
 * - the object forms add a `note` under the value; `{ value, display }` shows `display` but ranks by `value`.
 */
export type CompareCell =
  | boolean
  | number
  | string
  | null
  | { mark: CompareMark; note?: string }
  | { value: number; display?: string; note?: string }
  | { rating: number; of?: number; note?: string }
  | { text: string; note?: string };

export type CompareOptionProps = {
  /** Used as the key in every row's `values`, and by `recommend`. */
  id: string;
  name: string;
  /** The headline figure under the name: a price, a fee, a score. */
  figure?: string;
  /** A short unit or condition beside the figure: "a month", "a charge, processing included". */
  per?: string;
  /** This option is the brand's own product: its head shows the brand's logo. */
  us?: boolean;
  /** What this option is best at, in a few words; shown in the table's last row. */
  bestFor?: string;
};

export type CompareRowProps = {
  label: string;
  /** A short value beside the label: the amount a fee row is for ("$40"). */
  detail?: string;
  /** One cell per option, keyed by option id. A missing id shows a dash. */
  values: Record<string, CompareCell>;
  /** Which cell wins: "low" or "high" for numbers, or the id (or ids) of the winning options. */
  best?: string | string[];
  /** How numbers in this row are written. Default: en-US grouping. */
  format?: (n: number) => string;
};

export type CompareGroupProps = {
  /** The #hash that links to this group. */
  id: string;
  /** States what the rows compare: "What one charge costs". */
  title: string;
  children: ReactNode;
};

/** An option: one column. Read by <Compare>; renders nothing on its own. */
export function CompareOption(_props: CompareOptionProps): ReactNode {
  return null;
}

/** A row: one criterion, one cell per option. Goes inside a <CompareGroup>. */
export function CompareRow(_props: CompareRowProps): ReactNode {
  return null;
}

/** A group of rows under a heading. Read by <Compare>; renders nothing on its own. */
export function CompareGroup(_props: CompareGroupProps): ReactNode {
  return null;
}

type WithChildren = { children?: ReactNode };

/** Elements as written, with fragments flattened (pages often map rows into fragments). */
export function flat(node: ReactNode): ReactElement[] {
  const out: ReactElement[] = [];
  Children.forEach(node, (c) => {
    if (!isValidElement<WithChildren>(c)) return;
    if (c.type === Fragment) out.push(...flat(c.props.children));
    else out.push(c);
  });
  return out;
}

const isOption = (el: ReactElement): el is ReactElement<CompareOptionProps> => el.type === CompareOption;
const isGroup = (el: ReactElement): el is ReactElement<CompareGroupProps> => el.type === CompareGroup;
const isRow = (el: ReactElement): el is ReactElement<CompareRowProps> => el.type === CompareRow;

export type Group = { id: string; title: string; rows: CompareRowProps[] };

/** Split a <Compare>'s children into its options, its groups of rows, and everything else (shown after the table). */
export function parse(children: ReactNode): { options: CompareOptionProps[]; groups: Group[]; rest: ReactElement[] } {
  const options: CompareOptionProps[] = [];
  const groups: Group[] = [];
  const rest: ReactElement[] = [];
  for (const el of flat(children)) {
    if (isOption(el)) options.push(el.props);
    else if (isGroup(el)) groups.push({ id: el.props.id, title: el.props.title, rows: flat(el.props.children).filter(isRow).map((r) => r.props) });
    else rest.push(el);
  }
  return { options, groups, rest };
}

/** The number a cell ranks by, when it has one. */
export function numberOf(c: CompareCell | undefined): number | null {
  if (typeof c === "number") return c;
  if (c !== null && typeof c === "object" && "value" in c) return c.value;
  if (c !== null && typeof c === "object" && "rating" in c) return c.rating;
  return null;
}

/** A cell's value without its note, for telling whether a row differs. */
export function keyOf(c: CompareCell | undefined): string {
  if (c === undefined || c === null) return "-";
  if (typeof c === "boolean") return c ? "m:yes" : "m:no";
  if (typeof c === "number") return `n:${c}`;
  if (typeof c === "string") return `t:${c}`;
  if ("mark" in c) return `m:${c.mark}`;
  if ("value" in c) return `n:${c.value}`;
  if ("rating" in c) return `r:${c.rating}/${c.of ?? 5}`;
  return `t:${c.text}`;
}

/** True when every option has the same value in this row. */
export function isSame(row: CompareRowProps, ids: string[]): boolean {
  const keys = new Set(ids.map((id) => keyOf(row.values[id])));
  return keys.size <= 1;
}

/** The ids of the options that win this row. */
export function winners(row: CompareRowProps, ids: string[]): Set<string> {
  const best = row.best;
  if (best === undefined) return new Set();
  if (Array.isArray(best)) return new Set(best);
  if (best !== "low" && best !== "high") return new Set([best]);
  const nums = ids.map((id) => [id, numberOf(row.values[id])] as const).filter((p): p is readonly [string, number] => p[1] !== null);
  if (nums.length < 2) return new Set();
  const pick = best === "low" ? Math.min(...nums.map((p) => p[1])) : Math.max(...nums.map((p) => p[1]));
  const won = nums.filter((p) => p[1] === pick).map((p) => p[0]);
  // A tie across every option is no win.
  return won.length === nums.length ? new Set() : new Set(won);
}
