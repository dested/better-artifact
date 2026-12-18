// The board format: kanban columns of cards, optional swimlanes, a side sheet per card.
// Exported through src/kit/index.ts. Reference: docs/board.md.
export { Board, type BoardProps } from "./board";
export { BoardCard, BoardColumn, BoardLane, type BoardCardProps, type BoardColumnProps, type BoardLaneProps, type BoardTone } from "./model";
