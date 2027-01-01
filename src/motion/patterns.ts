// ============================================
// Patterns of the animation algebra, built from the verbs: reformat, the
// provenance highlight (derive) and the serial reveal queue.
// ============================================
import { map } from "../fn";
import { type Change, resolve, type Target } from "./play";
import { activeMotionTheme } from "./preference";
import { accentTint } from "./themes";
import { typeIn } from "./typing";
import { type Beat, createIncrementally, edit } from "./verbs";

/**
 * Raw text turning into clean text: an Edit of the same block (never Delete
 * plus Create), with the clean text typed in.
 */
export const reformat = (subjects: Target, change: Change): Promise<void> =>
  typeIn(subjects, async () => {
    await change();
    void edit(subjects);
  });

/** Hold a tint on an element until it is faded. Off, or no animations: none. */
const hold = (el: Element): (() => Promise<void>) => {
  const theme = activeMotionTheme();
  if (theme.tint <= 0 || document.hidden || typeof el.animate !== "function")
    return () => Promise.resolve();
  const shade = { boxShadow: accentTint(theme.tint) };
  const held = el.animate([{ boxShadow: accentTint(0) }, shade], {
    duration: theme.enterMs,
    fill: "forwards",
  });
  return async () => {
    const fade = el.animate([shade, { boxShadow: accentTint(0) }], {
      duration: theme.tintFadeMs,
    });
    held.cancel();
    await fade.finished.catch(() => {});
  };
};

/** How a derived piece is built: any verb that takes what and the change. */
export type Build = (subjects: Target, change: Change) => Promise<unknown>;

/**
 * Provenance highlight: one thing is made from another. The source and the new
 * piece light up in the same tint while the piece is built, then both fade.
 */
export const derive = async (
  source: Target,
  subjects: Target,
  change: Change,
  build: Build = createIncrementally,
): Promise<void> => {
  const fades = map(hold, resolve(source));
  try {
    await build(subjects, async () => {
      await change();
      fades.push(...map(hold, resolve(subjects)));
    });
  } finally {
    await Promise.all(map((fade) => fade(), fades));
  }
};

/** Add a beat to the queue; resolves when that beat has played. */
export type Queue = (beat: Beat) => Promise<void>;

/**
 * Serial reveal: data may be built in parallel, the show plays one beat at a
 * time, in the order added. A beat that fails does not stop the ones after it.
 */
export const queue = (): Queue => {
  let tail: Promise<unknown> = Promise.resolve();
  return (beat) => {
    const mine = tail.then(beat).then(() => {});
    tail = mine.catch(() => {});
    return mine;
  };
};
