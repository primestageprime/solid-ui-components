// TaskStatusRow — one current-block task row (diddit HUD task 5, #4633), with
// its pure row model exported beside it the way clientSlot sits by ClientTag.
export { TaskStatusRow } from "./TaskStatusRow";
export type { TaskStatusRowProps } from "./TaskStatusRow";
export {
  TASK_KINDS,
  clampPercent,
  derivedTaskKind,
  durationLine,
  formatTaskDuration,
  taskKindLabel,
  taskKind,
  timesTooltip,
} from "./taskRowModel";
export type { TaskFlag, TaskKind, TaskStatusRowTask } from "./taskRowModel";
