// The dashboard format: one screen of tiles under a slim top bar. Exported through src/kit/index.ts.
// A page: <Dashboard title date status sources> with tiles, optionally grouped by <DashboardSection>.
export { Dashboard, DashboardSection, Tile, TileNote, type DashboardProps, type DashboardSectionProps, type TileProps } from "./shell";
export { Sparkline, Meter, TileKpi, TileTrend, TileBars, type MeterProps, type TileKpiProps, type TileTrendProps, type TileTrendSeries, type TileBarsProps, type TileBarItem, type TileDelta } from "./charts";
export { TileStatus, TileTable, TileCountdown, TileTimeline, type TileStatusRow, type TileCountdownProps, type TileTimelineEvent } from "./tiles";
export { DashboardStatus, DashboardDot, type TileSpan, type TileTone } from "./parts";
