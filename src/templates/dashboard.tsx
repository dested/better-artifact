// A better-artifact dashboard. Build: better-artifact build <this file>   (better-artifact --help)
// One screen of tiles to glance at. The brand (colour, logo, name) comes from the repo this file sits in.
// One file: keep data inline. examples/dashboard.tsx shows every tile; docs/dashboard.md lists their props.
import { Dashboard, Tile, TileBars, TileCountdown, TileKpi, TileNote, TileStatus, TileTrend } from "better-artifact";

export default function Page() {
  return (
    <Dashboard
      title="What this board is about"
      date="Dec 1, 2026"
      status={{ tone: "good", label: "On track" }}
      sources={["W:\\code\\repo\\plans\\plan.md"]}
    >
      {/* The one sentence that matters, in the brand colour. Use the brand note once. */}
      <TileNote span={6}>What's true right now, and what the reader does about it.</TileNote>
      {/* Spans are of 12 desktop columns: 3, 4, 6, 8 or 12. A date alone counts in days. */}
      <TileCountdown title="Launch" at="2026-12-04T10:00" from="2026-12-01T09:00" />
      <TileKpi title="Spend this month" value="$3,140" delta="+8% vs Nov" trend="up" good={false} spark={[2, 3, 3, 4, 4, 5, 6, 6, 7, 7, 8, 9]} />

      {/* KPI tiles go two-up on a phone; give four in a row on desktop. */}
      <TileKpi title="Installs" value="1,204" delta="+12% vs last week" trend="up" />
      <TileKpi title="Rating" value="4.7" unit="/ 5" />
      <TileKpi title="Checklist" value="14" unit="/ 17" progress={{ value: 14, max: 17, tone: "good" }} />
      <TileKpi title="Open bugs" value="6" status={{ tone: "warn", label: "2 blocking" }} />

      <TileTrend
        title="Daily installs"
        span={8}
        labels={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]}
        series={[{ name: "Installs", values: [120, 140, 135, 160, 190, 210, 205] }]}
        value="205"
      />
      <TileBars
        title="By channel"
        span={4}
        items={[
          { label: "Search", value: 540 },
          { label: "Ads", value: 410 },
          { label: "Referrals", value: 120 },
        ]}
      />

      <TileStatus
        title="Release"
        span={6}
        rows={[
          { label: "App Review", state: "Approved", tone: "good", meta: "Dec 1" },
          { label: "Press kit", state: "Waiting on copy", tone: "warn" },
          { label: "Payments in Japan", state: "Blocked", tone: "risk" },
        ]}
      />
      {/* A plain tile holds any block: Checklist, DataTable, Meter, Steps… */}
      <Tile title="Anything else" span={6}>
        A plain tile for whatever doesn't fit a tile kind.
      </Tile>
    </Dashboard>
  );
}
