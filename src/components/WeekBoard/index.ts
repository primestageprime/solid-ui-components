// WeekBoard is data-only (no curried variant, the CalendarDayGrid exemption), so
// the component itself is exported; boardCell's functions are its companions.
export { WeekBoard } from "./WeekBoard";
export type {
  WeekBoardProps,
  WeekBoardDay,
  WeekBoardBlock,
  WeekBoardLane,
} from "./WeekBoard";
export type { WeekBoardCardData } from "./WeekBoardCard";
export {
  boardTime,
  boardTick,
  boardCellKey,
  boardCellFromKey,
  BOARD_CARD,
} from "./boardCell";
export type {
  BoardCell,
  BoardMoment,
  BoardNow,
  BoardTime,
  BoardCardState,
  BoardTick,
  BoardPlacement,
  BoardCardDrop,
} from "./boardCell";
