// ============================================
// PayRow/liftState — holding a role's name to move the role. Pure: each step
// takes the state and gives the next one. createRoleLift owns the pointer.
//
//   idle ──press──▶ held ──500ms──▶ lifted ──drop──▶ idle
//                    └─ moved over 8px, let go ─▶ idle
// ============================================

/** How long a hold lasts before the row lifts. */
export const HOLD_MS = 500;
/** A finger that moves farther than this during the hold is scrolling. */
export const HOLD_SLOP_PX = 8;

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** A role, and the group it is in now. */
export interface LiftedRole {
  readonly roleId: string;
  readonly groupId: string;
}

interface Press {
  readonly pointerId: number;
  readonly role: LiftedRole;
  readonly start: Point;
  readonly at: Point;
}

export type LiftState =
  | { readonly phase: "idle" }
  | (Press & { readonly phase: "held" })
  | (Press & {
      readonly phase: "lifted";
      /** The group under the pointer that would take the role. */
      readonly over: string | null;
    });

export const IDLE: LiftState = { phase: "idle" };

/** What a group's row shows: nothing, "a role can go here", or "it goes here". */
export type DropState = "none" | "open" | "over";

export const pressed = (
  pointerId: number,
  role: LiftedRole,
  start: Point,
): LiftState => ({
  phase: "held",
  pointerId,
  role,
  start,
  at: start,
});

export const holdDone = (s: LiftState): LiftState =>
  s.phase === "held" ? { ...s, phase: "lifted", over: null } : s;

/** The pointer moved to `at`, over the group `under` (null: over no group). */
export const movedTo = (
  s: LiftState,
  at: Point,
  under: string | null,
): LiftState => {
  switch (s.phase) {
    case "idle":
      return s;
    case "held":
      return Math.hypot(at.x - s.start.x, at.y - s.start.y) > HOLD_SLOP_PX
        ? IDLE
        : { ...s, at };
    case "lifted":
      return { ...s, at, over: under === s.role.groupId ? null : under };
  }
};

/** Where the role goes when the pointer lets go now; null: nowhere. */
export const dropOf = (
  s: LiftState,
): { readonly roleId: string; readonly groupId: string } | null =>
  s.phase === "lifted" && s.over !== null
    ? { roleId: s.role.roleId, groupId: s.over }
    : null;

export const dropStateOf = (s: LiftState, groupId: string): DropState =>
  s.phase !== "lifted" || s.role.groupId === groupId
    ? "none"
    : s.over === groupId
      ? "over"
      : "open";

/** How far the copy of the role's row stands from the row; null: not lifted. */
export const liftOffsetOf = (s: LiftState, roleId: string): Point | null =>
  s.phase === "lifted" && s.role.roleId === roleId
    ? { x: s.at.x - s.start.x, y: s.at.y - s.start.y }
    : null;

const EDGE_PX = 56;
const MAX_STEP_PX = 10;

/** How far the list scrolls in one frame while a lifted row is held near its
 *  top (negative) or bottom edge: faster toward the edge, 0 away from it. */
export const edgeScrollStep = (
  y: number,
  top: number,
  bottom: number,
): number => {
  const into = (depth: number): number =>
    Math.min(1, Math.max(0, depth / EDGE_PX)) * MAX_STEP_PX;
  const up = into(top + EDGE_PX - y);
  const down = into(y - (bottom - EDGE_PX));
  return up > 0 ? -up : down;
};
