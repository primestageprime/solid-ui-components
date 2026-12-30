// The mode line's message, as a pure fold over three events. The newest message
// wins, as in the Emacs echo area: there is no queue, so a burst never leaves
// old news on the line. `createModeLineMessages` is the edge that owns the clock.
import { type Accessor, getOwner } from "solid-js";
import { createSignal, onCleanup } from "../../internal/solid-compat";
import { length } from "../../fn";

export interface ModeLineMessage {
  /** New for each post, so the same words posted twice show twice. */
  readonly id: number;
  readonly text: string;
  /** It is on its way off. The words stay until it is gone. */
  readonly leaving: boolean;
}

export interface ModeLineState {
  readonly lastId: number;
  readonly message: ModeLineMessage | null;
}

export type ModeLineEvent =
  | { readonly kind: "post"; readonly text: string }
  | { readonly kind: "leave"; readonly id: number }
  | { readonly kind: "clear"; readonly id: number };

export const quiet: ModeLineState = { lastId: 0, message: null };

/** One event. An event for a message that is no longer shown changes nothing. */
export const stepModeLine = (
  state: ModeLineState,
  event: ModeLineEvent,
): ModeLineState => {
  if (event.kind === "post") {
    const id = state.lastId + 1;
    return { lastId: id, message: { id, text: event.text, leaving: false } };
  }
  if (state.message?.id !== event.id) return state;
  return event.kind === "leave"
    ? { ...state, message: { ...state.message, leaving: true } }
    : { ...state, message: null };
};

/** The exit's length in ms: the `leave` animation in ModeLine.css. */
export const LEAVE_MS = 240;

const HOLD_MIN_MS = 3000;
const HOLD_MAX_MS = 7000;

/** How long a message stays: 1.5s to notice it, 60ms a character to read it. */
export const holdMs = (text: string): number =>
  Math.min(HOLD_MAX_MS, Math.max(HOLD_MIN_MS, 1500 + 60 * length(text)));

export interface ModeLineMessages {
  /** What to pass to `<ModeLine message>`. */
  readonly message: Accessor<ModeLineMessage | null>;
  /** Show a message now, in place of any other. */
  readonly post: (text: string) => void;
}

/** One line's messages. Make it once, where the app's shell is, and hand
 *  `post` to whatever has something to say. */
export const createModeLineMessages = (): ModeLineMessages => {
  const [state, setState] = createSignal(quiet);
  const dispatch = (event: ModeLineEvent): ModeLineState =>
    setState((s) => stepModeLine(s, event));
  let timer: ReturnType<typeof setTimeout> | undefined;
  const post = (text: string): void => {
    clearTimeout(timer);
    const id = dispatch({ kind: "post", text }).lastId;
    timer = setTimeout(() => {
      dispatch({ kind: "leave", id });
      timer = setTimeout(() => dispatch({ kind: "clear", id }), LEAVE_MS);
    }, holdMs(text));
  };
  // An app may make it at module scope, where there is nothing to clean up.
  if (getOwner()) onCleanup(() => clearTimeout(timer));
  return { message: () => state().message, post };
};
