// taskRowModel — pure companions to TaskStatusRow. No DOM, no clock of its own:
// `now` and the time formatter are arguments, so every line is a total function
// of its inputs and tested as such (taskRowModel.test.ts carries the laws).

/** The five states a task row can be in. Order is the HUD's sort order. */
export const TASK_KINDS = ["done", "overdue", "blocked", "doing", "todo"] as const;
export type TaskKind = (typeof TASK_KINDS)[number];

/** A flag overrides what percent and time would say. */
export type TaskFlag =
  | { kind: "overdue"; due: Date }
  | { kind: "blocked"; reason: string };

export interface TaskStatusRowTask {
  /** Client or project slug (the ClientTag label). */
  client: string;
  title: string;
  /** A person's name, or "Agent". */
  who: string;
  /** 0..100. Values outside are clamped by the row; >= 100 reads as done. */
  percent: number;
  started?: Date | null;
  updated?: Date | null;
  flag?: TaskFlag;
  /**
   * The state word, stated by the consumer. When given it is the one source of truth: it wins over the flag and the
   * percent, so a task at 90% with nothing in flight can read "Not started". Absent, the kind is derived (flag, then percent).
   */
  kind?: TaskKind;
}

const MINUTE_MS = 60_000;

/** The derivation when no kind is stated: flag wins; then percent >= 100 done, > 0 doing, else todo. Total. */
export const derivedTaskKind = (task: TaskStatusRowTask): TaskKind => {
  if (task.flag?.kind === "blocked") return "blocked";
  if (task.flag?.kind === "overdue") return "overdue";
  const p = task.percent;
  if (Number.isFinite(p) && p >= 100) return "done";
  if (Number.isFinite(p) && p > 0) return "doing";
  return "todo";
};

/** An explicit `task.kind` wins; otherwise `derivedTaskKind`. Total. */
export const taskKind = (task: TaskStatusRowTask): TaskKind => task.kind ?? derivedTaskKind(task);

const KIND_LABEL: Record<TaskKind, string> = {
  done: "Done",
  doing: "In progress",
  todo: "Not started",
  overdue: "Overdue",
  blocked: "Blocked",
};

/** The word beside the kind icon. Never empty, distinct per kind. */
export const taskKindLabel = (kind: TaskKind): string => KIND_LABEL[kind];

/** `"<1m"`, `"27m"`, `"1h"`, `"1h 12m"`. Negative and NaN clamp to `"<1m"`. */
export const formatTaskDuration = (ms: number): string => {
  const minutes = Number.isFinite(ms) ? Math.max(0, Math.floor(ms / MINUTE_MS)) : 0;
  if (minutes < 1) return "<1m";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
};

/** Percent clamped to 0..100 for the bar; NaN reads as 0. */
export const clampPercent = (p: number): number =>
  Number.isFinite(p) ? Math.min(100, Math.max(0, Math.round(p))) : 0;

/**
 * The duration line: `running 1h 12m` (doing), `took 27m` (done), `45m overdue`
 * (overdue), the reason (blocked), or `Not started`. Follows `taskKind`, so a
 * stated kind drives it: an explicit `todo` reads `Not started` even with a start time.
 */
export const durationLine = (task: TaskStatusRowTask, now: Date): string => {
  const kind = taskKind(task);
  if (kind === "blocked" && task.flag?.kind === "blocked") {
    return task.flag.reason.trim().length > 0 ? task.flag.reason : taskKindLabel("blocked");
  }
  if (kind === "overdue" && task.flag?.kind === "overdue") {
    return `${formatTaskDuration(now.getTime() - task.flag.due.getTime())} overdue`;
  }
  // A stated blocked or overdue kind without its flag: the word, never a time.
  if (kind === "blocked" || kind === "overdue") return taskKindLabel(kind);
  if (!task.started || kind === "todo") return taskKindLabel("todo");
  if (kind === "done") {
    const end = task.updated ?? now;
    return `took ${formatTaskDuration(end.getTime() - task.started.getTime())}`;
  }
  return `running ${formatTaskDuration(now.getTime() - task.started.getTime())}`;
};

/** Exact times for the hover: `Started 9:30 AM · updated 10:01 AM · due 10:21 AM`. */
export const timesTooltip = (task: TaskStatusRowTask, formatTime: (d: Date) => string): string => {
  if (!task.started) return taskKindLabel("todo");
  const kind = taskKind(task);
  const parts = [`Started ${formatTime(task.started)}`];
  if (task.updated) parts.push(`${kind === "done" ? "finished" : "updated"} ${formatTime(task.updated)}`);
  if (task.flag?.kind === "overdue") parts.push(`due ${formatTime(task.flag.due)}`);
  return parts.join(" · ");
};
