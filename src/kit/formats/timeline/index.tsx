// The timeline format: what happens when. Lanes of bars and milestones on a time (or stage) axis with a
// today line; click an item for its detail. Exported through src/kit/index.ts. Reference: docs/timeline.md.
export { Timeline, type TimelineProps } from "./timeline";
export {
  TimelineLane, TimelineBar, TimelineMilestone, TimelineEvent,
  type TimelineLaneProps, type TimelineBarProps, type TimelineMilestoneProps, type TimelineEventProps,
  type TimelineStage, type TimelineState,
} from "./model";
