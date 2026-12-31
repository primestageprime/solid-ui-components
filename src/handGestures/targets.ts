// Apps register which elements accept which commands; a gesture goes to the one
// under the cursor.
import { filter, find, sortBy } from "../fn";
import { type Command, type CommandId, commandFor, type Vocabulary } from "./commands";
import type { GestureEvent, Hand } from "./types";

export interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface Target {
  id: string;
  accepts: readonly CommandId[];
  /** Where it is now, in the same units as the `area` given to `dispatch`. */
  rect: () => Rect;
  run: (command: Command) => void;
}

interface Point {
  x: number;
  y: number;
}

const holds = (r: Rect, p: Point): boolean =>
  p.x >= r.left && p.x <= r.left + r.width && p.y >= r.top && p.y <= r.top + r.height;

const size = (t: Target): number => t.rect().width * t.rect().height;

/**
 * The element a command goes to: the smallest accepting one under the point.
 * With none there (a swipe off to one side), the largest accepting one, which is
 * the page or the list rather than some card in it.
 */
export function pickTarget(
  targets: readonly Target[],
  command: CommandId,
  point: Point | null,
): Target | null {
  const able = filter((t) => Boolean(find((c) => c === command, t.accepts)), targets);
  const under = point ? filter((t) => holds(t.rect(), point), able) : [];
  const pool = under.length > 0 ? under : able;
  const bySize = sortBy(size, pool);
  return (under.length > 0 ? bySize[0] : bySize[bySize.length - 1]) ?? null;
}

export interface Dispatched {
  command: Command;
  target: Target | null;
}

export interface Targets {
  /** Returns the function that takes the element out again. */
  register(target: Target): () => void;
  /**
   * Feed every gesture here. Pointing moves the cursor; other gestures run their
   * command. `area` is the size the 0..1 cursor stretches over.
   */
  dispatch(
    event: GestureEvent,
    vocabulary: Vocabulary,
    area: { width: number; height: number },
  ): Dispatched | null;
}

export function createTargets(): Targets {
  const targets = new Set<Target>();
  // Where each hand last pointed, and where any hand did.
  const cursors: Partial<Record<Hand, Point>> = {};
  let latest: Point | null = null;
  return {
    register(target) {
      targets.add(target);
      return () => {
        targets.delete(target);
      };
    },
    dispatch(event, vocabulary, area) {
      if (event.type === "point" || event.type === "pinch") {
        latest = { x: event.x * area.width, y: event.y * area.height };
        if (event.hand) cursors[event.hand] = latest;
      }
      const command = commandFor(vocabulary, event);
      if (!command) return null;
      const cursor = (event.hand && cursors[event.hand]) ?? latest;
      const target = pickTarget([...targets], command.id, cursor);
      target?.run(command);
      return { command, target };
    },
  };
}
