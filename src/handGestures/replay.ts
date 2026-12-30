import { join, map } from "../fn";
import { INITIAL_STATE, type RecognizerState, recognize } from "./recognize";
import { DEFAULT_GESTURE_CONFIG, type GestureConfig, type HandFrame } from "./types";

export interface ReplayRow {
  state: RecognizerState;
  t: number;
  events: string[];
}

/** Run recorded frames through the rules, with no camera or browser. */
export function replay(
  frames: readonly HandFrame[],
  config: GestureConfig = DEFAULT_GESTURE_CONFIG,
): ReplayRow[] {
  let state = INITIAL_STATE;
  return map((frame: HandFrame) => {
    const [next, events] = recognize(state, frame, config);
    state = next;
    return {
      state: next,
      t: frame.t,
      events: map((e) => (e.type === "swipe" ? `swipe-${e.direction}` : e.type), events),
    };
  }, frames);
}

function line({ t, state, events }: ReplayRow): string {
  const cursor = state.cursor ? `${state.cursor.x.toFixed(2)},${state.cursor.y.toFixed(2)}` : "-";
  const cells = [
    String(Math.round(t)).padStart(6),
    state.pose.padEnd(6),
    state.progress.toFixed(2),
    (state.armed ? "armed" : "-").padEnd(5),
    cursor.padEnd(9),
    join(" ", events),
  ];
  return join("  ", cells);
}

/** A text table of a replay, for reading gestures in a terminal. */
export function formatReplay(rows: readonly ReplayRow[]): string {
  return join("\n", ["    ms  pose    held  swipe  cursor     events", ...map(line, rows)]);
}
