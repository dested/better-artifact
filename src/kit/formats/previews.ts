// Every format's picker preview, by id. Used by `better-artifact pick` (src/pick.ts), on the server only.
import type { ComponentType } from "react";
import type { FormatId } from "../../formats";
import type { PreviewProps } from "./preview";
import { Preview as report } from "./report/preview";
import { Preview as deck } from "./deck/preview";
import { Preview as dashboard } from "./dashboard/preview";
import { Preview as doc } from "./doc/preview";
import { Preview as explorer } from "./explorer/preview";
import { Preview as board } from "./board/preview";
import { Preview as timeline } from "./timeline/preview";
import { Preview as compare } from "./compare/preview";
import { Preview as briefing } from "./briefing/preview";
import { Preview as runbook } from "./runbook/preview";
import { Preview as diagram } from "./diagram/preview";
import { Preview as pitch } from "./pitch/preview";

export const PREVIEWS: Record<FormatId, ComponentType<PreviewProps>> = {
  report, deck, dashboard, doc, explorer, board, timeline, compare, briefing, runbook, diagram, pitch,
};
