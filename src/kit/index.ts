// better-artifact's components. A page imports from "better-artifact" and default-exports one root:
// one of the formats in src/formats.ts (<Report>, <Deck>, <Dashboard>, <Doc>, <Explorer>, <Board>, …). Blocks work inside every format.
export { Report, Tabs, Tab, Logo, type ReportProps, type HeroStat, type TabProps } from "./report";
export {
  Section, Prose, Grid, Split,
  Decisions, Decision, type DecisionProps,
  Stats, BarList, type StatItem,
  DataTable,
  Steps, Step, type StepProps, Checklist,
  Callout, Points, Point, People, Person, Message, PhoneFrame, Details,
} from "./blocks";
export { Card, Badge, Button, Avatar, Owners, Separator, Kbd, Code, Path, CopyButton, Table, THead, TBody, TR, TH, TD, type Tone } from "./ui";
export * from "./formats/deck";
export * from "./formats/dashboard";
export * from "./formats/doc";
export * from "./formats/explorer";
export * from "./formats/board";
export * from "./formats/timeline";
export * from "./formats/compare";
export * from "./formats/briefing";
export * from "./formats/runbook";
export * from "./formats/diagram";
export * from "./formats/pitch";
export { FormatPicker, type PickerProps, type PickerOption } from "./picker";
export { useBrand } from "./brand-context";
export { cn } from "./lib";
// Icons: any lucide-react icon, e.g. import { Rocket } from "lucide-react".
