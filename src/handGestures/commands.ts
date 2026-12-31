// Commands are plain data. A vocabulary says which gesture means which command;
// the handlers are pure. Nothing here knows about cameras or the DOM.
import { filter, find, flatMap, map } from "../fn";
import type { GestureEvent, Hand, SwipeDirection } from "./types";

export const GESTURES = [
  { id: "pinch", label: "Pinch" },
  { id: "fist", label: "Fist" },
  { id: "two", label: "Two fingers" },
  { id: "three", label: "Three fingers" },
  { id: "swipe-left", label: "Swipe left" },
  { id: "swipe-right", label: "Swipe right" },
  { id: "swipe-up", label: "Swipe up" },
  { id: "swipe-down", label: "Swipe down" },
  { id: "head-turn-left", label: "Head turn left" },
  { id: "head-turn-right", label: "Head turn right" },
  { id: "head-tilt-left", label: "Head tilt left" },
  { id: "head-tilt-right", label: "Head tilt right" },
  { id: "head-up", label: "Head up" },
  { id: "head-down", label: "Head down" },
] as const;

export type GestureName = (typeof GESTURES)[number]["id"];

type HandGestureName = Exclude<GestureName, `head-${string}`>;

/** What a command can be bound to: a gesture of either hand or of one hand only, or a head move. */
export type BindingName = GestureName | `${Hand}-${HandGestureName}`;

/** The name of a gesture made by one hand only, such as `right-pinch`. */
export const byHand = (hand: Hand, gesture: HandGestureName): BindingName => `${hand}-${gesture}`;

const isHead = (id: GestureName): id is Extract<GestureName, `head-${string}`> => id.startsWith("head-");

const BINDINGS: BindingName[] = flatMap(
  ({ id }): BindingName[] => (isHead(id) ? [id] : [id, byHand("right", id), byHand("left", id)]),
  GESTURES,
);

export const COMMANDS = [
  { id: "open", label: "Open" },
  { id: "press", label: "Press" },
  { id: "next", label: "Next" },
  { id: "back", label: "Back" },
  { id: "zoomIn", label: "Zoom in" },
  { id: "zoomOut", label: "Zoom out" },
  { id: "pan", label: "Pan" },
  { id: "select", label: "Select" },
  { id: "dismiss", label: "Dismiss" },
] as const;

export type CommandId = (typeof COMMANDS)[number]["id"];

export interface Command {
  id: CommandId;
  /** Set when a swipe gave the command, so `pan` knows which way. */
  direction?: SwipeDirection;
}

export type Vocabulary = Partial<Record<BindingName, CommandId>>;

export const STARTER_VOCABULARY: Vocabulary = {
  pinch: "press",
  fist: "dismiss",
  two: "select",
  three: "open",
  "swipe-left": "next",
  "swipe-right": "back",
  "swipe-up": "zoomIn",
  "swipe-down": "zoomOut",
};

/** The bindable name of a gesture. Pointing only moves the cursor, so it has none. */
export function gestureName(event: GestureEvent): GestureName | null {
  if (event.type === "point") return null;
  if (event.type === "head") return event.move.replaceAll(" ", "-") as GestureName;
  return event.type === "swipe" ? `swipe-${event.direction}` : event.type;
}

/**
 * The command a gesture means in this vocabulary, or null. What is bound to the
 * hand that made it wins over what is bound to either hand.
 */
export function commandFor(vocabulary: Vocabulary, event: GestureEvent): Command | null {
  const name = gestureName(event);
  const own = name && event.hand && !isHead(name) && vocabulary[byHand(event.hand, name)];
  const id = own || (name && vocabulary[name]);
  if (!id) return null;
  return event.type === "swipe" ? { id, direction: event.direction } : { id };
}

/**
 * A new vocabulary with the gesture bound, or unbound when `command` is null. One
 * hand's gesture, unbound, falls back to what is bound to either hand.
 */
export function bind(
  vocabulary: Vocabulary,
  gesture: BindingName,
  command: CommandId | null,
): Vocabulary {
  const { [gesture]: _, ...rest } = vocabulary;
  return command ? { ...rest, [gesture]: command } : rest;
}

const STORAGE_KEY = "sui.gestureVocabulary";

/** Saved JSON back into a vocabulary. Unknown names are dropped; no save gives the starter set. */
export function parseVocabulary(saved: string | null): Vocabulary {
  if (saved === null) return STARTER_VOCABULARY;
  try {
    const raw = JSON.parse(saved) as Record<string, unknown>;
    const known = filter((name) => Boolean(find((c) => c.id === raw[name], COMMANDS)), BINDINGS);
    return Object.fromEntries(map((name) => [name, raw[name]], known)) as Vocabulary;
  } catch {
    return STARTER_VOCABULARY;
  }
}

type Store = Pick<Storage, "getItem" | "setItem">;

export function loadVocabulary(store: Store = localStorage, key = STORAGE_KEY): Vocabulary {
  return parseVocabulary(store.getItem(key));
}

export function saveVocabulary(
  vocabulary: Vocabulary,
  store: Store = localStorage,
  key = STORAGE_KEY,
): void {
  store.setItem(key, JSON.stringify(vocabulary));
}

/** The state a command can change on an element. */
export interface ElementView {
  open: boolean;
  presses: number;
  /** Which of `count` items shows. */
  index: number;
  count: number;
  zoom: number;
  panX: number;
  panY: number;
  selected: boolean;
  dismissed: boolean;
}

export const INITIAL_VIEW: ElementView = {
  open: false,
  presses: 0,
  index: 0,
  count: 1,
  zoom: 1,
  panX: 0,
  panY: 0,
  selected: false,
  dismissed: false,
};

const PAN: Record<SwipeDirection, [number, number]> = {
  left: [-1, 0],
  right: [1, 0],
  up: [0, -1],
  down: [0, 1],
};

const within = (v: number, low: number, high: number): number => Math.min(high, Math.max(low, v));

type Handler = (view: ElementView, command: Command) => ElementView;

/** One pure handler per command. An app may use these or write its own. */
export const HANDLERS: Record<CommandId, Handler> = {
  open: (v) => ({ ...v, open: true, dismissed: false }),
  press: (v) => ({ ...v, presses: v.presses + 1 }),
  next: (v) => ({ ...v, index: within(v.index + 1, 0, v.count - 1) }),
  back: (v) => ({ ...v, index: within(v.index - 1, 0, v.count - 1) }),
  zoomIn: (v) => ({ ...v, zoom: within(v.zoom * 1.25, 0.25, 4) }),
  zoomOut: (v) => ({ ...v, zoom: within(v.zoom / 1.25, 0.25, 4) }),
  pan: (v, { direction }) => {
    const [dx, dy] = direction ? PAN[direction] : [0, 0];
    return { ...v, panX: v.panX + dx, panY: v.panY + dy };
  },
  select: (v) => ({ ...v, selected: !v.selected }),
  // Closes what is open first; dismisses the element the next time.
  dismiss: (v) => (v.open ? { ...v, open: false } : { ...v, selected: false, dismissed: true }),
};

export function applyCommand(view: ElementView, command: Command): ElementView {
  return HANDLERS[command.id](view, command);
}
