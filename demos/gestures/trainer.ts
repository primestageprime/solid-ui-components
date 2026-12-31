// The flashcard trainer's rules: one card at a time, green on recognition, then the next.
// Pure, so it runs with no camera.
import { GESTURE_NAMES } from "../../src/handGestures/bindings";
import type { TwoHandGesture } from "../../src/handGestures/twoHands";

export interface Trainer {
  /** The gestures being practised, in card order. Never empty. */
  vocabulary: readonly TwoHandGesture[];
  /** The card on show. */
  at: number;
  /** When the card turned green, else null. */
  hitAt: number | null;
  /** Set once the card's gesture has been absent, so a hand still held does not count twice. */
  armed: boolean;
}

/** How long a card stays green before the next one (ms). */
export const HIT_MS = 1000;
const STARTER: readonly TwoHandGesture[] = ["right palm"];

export const startTrainer = (vocabulary: readonly TwoHandGesture[]): Trainer => ({
  vocabulary: vocabulary.length ? vocabulary : STARTER,
  at: 0,
  hitAt: null,
  armed: true,
});

export const current = (trainer: Trainer): TwoHandGesture => trainer.vocabulary[trainer.at];

const show = (trainer: Trainer, at: number, lit: readonly TwoHandGesture[]): Trainer => ({
  ...trainer,
  at,
  hitAt: null,
  armed: !lit.includes(trainer.vocabulary[at]),
});

export const skip = (trainer: Trainer, lit: readonly TwoHandGesture[] = []): Trainer =>
  show(trainer, (trainer.at + 1) % trainer.vocabulary.length, lit);

/** What the camera recognizes right now, at time `t` (ms). */
export function see(trainer: Trainer, lit: readonly TwoHandGesture[], t: number): Trainer {
  if (trainer.hitAt !== null) return t - trainer.hitAt >= HIT_MS ? skip(trainer, lit) : trainer;
  const seen = lit.includes(current(trainer));
  if (!trainer.armed) return seen ? trainer : { ...trainer, armed: true };
  return seen ? { ...trainer, hitAt: t, armed: false } : trainer;
}

/** Add a gesture and show its card. */
export function addCard(trainer: Trainer, gesture: TwoHandGesture): Trainer {
  if (trainer.vocabulary.includes(gesture)) return trainer;
  const vocabulary = [...trainer.vocabulary, gesture];
  return show({ ...trainer, vocabulary }, vocabulary.length - 1, []);
}

/** Take a gesture out. The last one stays. */
export function removeCard(trainer: Trainer, gesture: TwoHandGesture): Trainer {
  const gone = trainer.vocabulary.indexOf(gesture);
  if (gone < 0 || trainer.vocabulary.length === 1) return trainer;
  const vocabulary = trainer.vocabulary.filter((name) => name !== gesture);
  if (gone === trainer.at) return show({ ...trainer, vocabulary }, gone % vocabulary.length, []);
  return { ...trainer, vocabulary, at: gone < trainer.at ? trainer.at - 1 : trainer.at };
}

/** The saved vocabulary, keeping only known gestures; the starter one when there is none. */
export function parseVocabulary(saved: string | null): readonly TwoHandGesture[] {
  try {
    const names: unknown = JSON.parse(saved ?? "[]");
    if (!Array.isArray(names)) return STARTER;
    const known = GESTURE_NAMES.filter((name) => names.includes(name));
    const ordered = known.sort((a, b) => names.indexOf(a) - names.indexOf(b));
    return ordered.length ? ordered : STARTER;
  } catch {
    return STARTER;
  }
}
