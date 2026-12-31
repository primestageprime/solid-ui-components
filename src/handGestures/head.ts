// A face in, the head's turn, tilt and nod out, and from them named head moves. Pure,
// so recorded frames replay with no camera. Left, right, up and down are the user's own.
import { every, filter, find, map, sortBy } from "../fn";
import type { Landmark } from "./types";

export const HEAD_MOVES = [
  "head turn left",
  "head turn right",
  "head tilt left",
  "head tilt right",
  "head up",
  "head down",
] as const;

export type HeadMove = (typeof HEAD_MOVES)[number];

export interface HeadPose {
  /** Degrees. Positive: turned to the user's right. */
  turn: number;
  /** Degrees. Positive: leaning toward the user's right shoulder. */
  tilt: number;
  /** Degrees. Positive: looking up. */
  nod: number;
}

export interface Head extends HeadPose {
  /** The nose tip as the user sees it (mirrored), in fractions of the picture. */
  x: number;
  y: number;
  /** Outer eye corner to outer eye corner, as a fraction of the picture width: grows as the head comes closer. */
  size: number;
}

const NOSE_TIP = 1;
const EYE_CORNERS = [33, 263] as const;
const degrees = (radians: number) => (radians * 180) / Math.PI;

/**
 * MediaPipe's face transform (4 by 4, column by column; x to the picture's right, y up,
 * z at the camera, on the unmirrored picture) and landmarks as a head.
 */
export function headFrom(matrix: ArrayLike<number>, landmarks: readonly Landmark[]): Head {
  // The second column is where the top of the head points, the third where the nose does.
  const [upX, upY] = [matrix[4], matrix[5]];
  const [noseX, noseY, noseZ] = [matrix[8], matrix[9], matrix[10]];
  const nose = landmarks[NOSE_TIP];
  const [a, b] = EYE_CORNERS;
  return {
    // The picture's right is the user's left, hence the minus signs.
    turn: degrees(Math.atan2(-noseX, noseZ)),
    tilt: degrees(Math.atan2(-upX, upY)),
    nod: degrees(Math.atan2(noseY, Math.hypot(noseX, noseZ))),
    x: 1 - nose.x,
    y: nose.y,
    size: Math.abs(landmarks[b].x - landmarks[a].x),
  };
}

/** How far from rest each move starts, in degrees. It ends at half that. */
export interface HeadConfig {
  turn: number;
  tilt: number;
  nod: number;
}

export const DEFAULT_HEAD_CONFIG: HeadConfig = { turn: 20, tilt: 15, nod: 12 };

/** A move must last this long to count (ms). */
const HOLD_MS = 200;
/** A face lost this long is forgotten, rest pose and all (ms). */
const LOST_MS = 500;
/** How long the face is watched before its pose counts as rest (ms). */
const SETTLE_MS = 500;
/** How fast rest follows a head that is near it (ms). */
const DRIFT_MS = 4000;
/** A head held away this long has a new rest: the user moved, it was no command (ms). */
const NEW_REST_MS = 4000;

const AXES = ["turn", "tilt", "nod"] as const;
type Axis = (typeof AXES)[number];
const MOVES: Record<Axis, readonly [HeadMove, HeadMove]> = {
  turn: ["head turn left", "head turn right"],
  tilt: ["head tilt left", "head tilt right"],
  nod: ["head down", "head up"],
};

export interface HeadState {
  /** The pose moves are measured from. Null until a face is seen. */
  rest: HeadPose | null;
  /** When the face was first and last seen, and when the last frame came. */
  since: number;
  last: number;
  /** A move under way, or null at rest. */
  away: { move: HeadMove; since: number; fired: boolean; back: boolean } | null;
  /** The rest a long-held pose replaced: the way back to it is no command. */
  old: HeadPose | null;
}

export const INITIAL_HEAD: HeadState = { rest: null, since: 0, last: 0, away: null, old: null };

export interface HeadReading {
  /** The head in this frame, its angles measured from rest. Null with no face. */
  head: Head | null;
  /** The move being held now. */
  lit: readonly HeadMove[];
  /** The move that just began to count. Once per excursion from rest. */
  moves: readonly HeadMove[];
}

export const NO_HEAD: HeadReading = { head: null, lit: [], moves: [] };

const poseOf = ({ turn, tilt, nod }: HeadPose): HeadPose => ({ turn, tilt, nod });

const toward = (rest: HeadPose, now: HeadPose, share: number): HeadPose => ({
  turn: rest.turn + (now.turn - rest.turn) * share,
  tilt: rest.tilt + (now.tilt - rest.tilt) * share,
  nod: rest.nod + (now.nod - rest.nod) * share,
});

const moveOn = (axis: Axis, degreesAway: number): HeadMove => MOVES[axis][degreesAway < 0 ? 0 : 1];

/** The move furthest past its start, or null when none is. */
function strongest(from: HeadPose, config: HeadConfig): HeadMove | null {
  const past = filter((axis) => Math.abs(from[axis]) >= config[axis], AXES);
  const [top] = sortBy((axis) => -Math.abs(from[axis]) / config[axis], past);
  return top ? moveOn(top, from[top]) : null;
}

/** Whether a move under way has not yet come back to half of its start. */
function still(move: HeadMove, from: HeadPose, config: HeadConfig): boolean {
  const axis = axisOf(move);
  return moveOn(axis, from[axis]) === move && Math.abs(from[axis]) >= config[axis] / 2;
}

const axisOf = (move: HeadMove): Axis => find((a) => MOVES[a].includes(move), AXES) as Axis;

/** Whether `pose` is within half of each move's start of `rest`: as good as there. */
const near = (pose: HeadPose, rest: HeadPose, config: HeadConfig): boolean =>
  every((axis) => Math.abs(pose[axis] - rest[axis]) < config[axis] / 2, AXES);

/** Whether this move heads from the rest toward the one it replaced. */
function goesBack(move: HeadMove, rest: HeadPose, old: HeadPose | null, config: HeadConfig): boolean {
  if (!old) return false;
  const axis = axisOf(move);
  const gap = old[axis] - rest[axis];
  return Math.abs(gap) >= config[axis] / 2 && moveOn(axis, gap) === move;
}

/** One frame: the face (or null) and its time in; the next state and what it showed out. */
export function recognizeHead(
  state: HeadState,
  t: number,
  head: Head | null,
  config: HeadConfig = DEFAULT_HEAD_CONFIG,
): [HeadState, HeadReading] {
  if (!head) {
    if (state.rest && t - state.last <= LOST_MS) return [state, NO_HEAD];
    return [INITIAL_HEAD, NO_HEAD];
  }
  const lost = !state.rest || t - state.last > LOST_MS;
  const since = lost ? t : state.since;
  const settling = t - since < SETTLE_MS;
  const rest = lost || !state.rest ? poseOf(head) : state.rest;
  const from: HeadPose = { turn: head.turn - rest.turn, tilt: head.tilt - rest.tilt, nod: head.nod - rest.nod };
  const seen = { since, last: t };

  if (settling) {
    // Rest is the running mean of the first moments.
    const next = toward(rest, head, lost ? 1 : (t - state.last) / (t - since));
    return [{ ...seen, rest: next, away: null, old: null }, { head: { ...head, ...from }, lit: [], moves: [] }];
  }

  // Back where the user sat before a long look elsewhere: that rest holds again.
  if (state.old && near(head, state.old, config)) {
    const old = state.old;
    const home = { turn: head.turn - old.turn, tilt: head.tilt - old.tilt, nod: head.nod - old.nod };
    return [{ ...seen, rest: old, away: null, old: null }, { head: { ...head, ...home }, lit: [], moves: [] }];
  }

  const going = state.away && still(state.away.move, from, config) ? state.away : null;
  const began = going ? null : strongest(from, config);
  let away = going ?? (began ? { move: began, since: t, fired: false, back: goesBack(began, rest, state.old, config) } : null);
  const moves: HeadMove[] = [];
  if (away && !away.fired && !away.back && t - away.since >= HOLD_MS) {
    moves.push(away.move);
    away = { ...away, fired: true };
  }

  let nextRest = rest;
  let old = state.old;
  const atRest = !away && near(head, rest, config);
  if (away && t - away.since >= NEW_REST_MS) {
    [nextRest, old, away] = [poseOf(head), rest, null];
  } else if (atRest) {
    nextRest = toward(rest, head, Math.min(1, (t - state.last) / DRIFT_MS));
    // A way back that stopped short was the user's own new seat: mute no more.
    if (state.away?.back) old = null;
  }
  const lit = away?.fired ? [away.move] : [];
  return [{ ...seen, rest: nextRest, away, old }, { head: { ...head, ...from }, lit, moves }];
}

/** The moves in a recording, as "ms move" lines: the head with no camera. */
export function replayHead(frames: readonly { t: number; head: Head | null }[], config?: HeadConfig): string[] {
  let state = INITIAL_HEAD;
  const log: string[] = [];
  for (const { t, head } of frames) {
    const [next, { moves }] = recognizeHead(state, t, head, config);
    state = next;
    log.push(...map((move) => `${Math.round(t)} ${move}`, moves));
  }
  return log;
}

const side = (value: number, low: string, high: string) =>
  Math.round(value) === 0 ? "0°" : `${Math.abs(Math.round(value))}° ${value < 0 ? low : high}`;

/** The head's numbers in words, for the demo and for reading a log. */
export function describeHead(head: Head): { turn: string; tilt: string; nod: string; at: string; size: string } {
  return {
    turn: side(head.turn, "left", "right"),
    tilt: side(head.tilt, "left", "right"),
    nod: side(head.nod, "down", "up"),
    at: `${Math.round(head.x * 100)}% across, ${Math.round(head.y * 100)}% down`,
    size: `${Math.round(head.size * 100)}% of the width`,
  };
}
