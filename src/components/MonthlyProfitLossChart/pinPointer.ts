// THE PINS' POINTER AND KEYBOARD: adds, selects and drags a pin (`./pins`
// decides what each press means). A month's x comes from the chart's `monthX`
// (`./timeScale`), never from here.
import { map } from "../../fn";
import { type Accessor, createMemo, type Setter } from "solid-js";
import { createSignal, onCleanup } from "../../internal/solid-compat";
import type { MonthBand } from "./marks";
import {
  type Boundary,
  dragTargetOf,
  ghostMonthOf,
  intentOf,
  LONG_PRESS_MS,
  PIN_GRAB,
  pinAtX,
  type Press,
  snapMonthOf,
} from "./pins";
import type { PinDrag } from "./types";

/** What the pins read of the chart's props: the pins, the months, the drag, and the page's writers. */
export interface PinChart {
  readonly months: readonly string[];
  readonly flags: readonly string[];
  readonly drag: PinDrag | null;
  readonly onPick: (month: string) => void;
  readonly onSelectFlag: (month: string) => void;
  readonly onDragPin: (drag: PinDrag | null) => void;
  readonly onMovePin: (from: string, to: string) => void;
}

export interface PinPointerContext {
  /** The chart's host element: pointer positions are read against it. */
  readonly host: () => HTMLElement | undefined;
  /** Time runs down: the drawing is turned a quarter turn. */
  readonly down?: () => boolean;
  readonly left: () => number;
  readonly right: () => number;
  /** The plot's top, and its height. */
  readonly top: number;
  readonly plotH: () => number;
  readonly monthX: (month: string) => MonthBand;
  readonly isMouse: (e: PointerEvent) => boolean;
  readonly chart: PinChart;
  /** A pin started moving: the chart closes its popover. */
  readonly onDragStart: () => void;
}

export interface PinPointer {
  readonly pinDown: (e: PointerEvent) => void;
  readonly pinMove: (e: PointerEvent) => void;
  readonly pinUp: (e: PointerEvent) => void;
  readonly endPress: () => void;
  readonly pinKey: (pin: string, e: KeyboardEvent) => void;
  readonly setHoverX: Setter<number | null>;
  /** Where a click would put a pin (a mouse hovering), or none. */
  readonly ghost: () => string | null;
  readonly heldPin: Accessor<string | null>;
  readonly focusedPin: Accessor<string | null>;
  readonly setFocusedPin: Setter<string | null>;
  readonly shownMonth: (pin: string) => string;
}

export const createPinPointer = (ctx: PinPointerContext): PinPointer => {
  const props = ctx.chart;
  // A pin stands on a month boundary. A click on empty plot adds one at the
  // nearest boundary, where the ghost pin showed; a click on a pin selects
  // it; a press on a pin that moves DRAGS it (a finger: after a long press);
  // a press on empty plot that moves does nothing. A drag never adds a pin.
  // The page is told the move once, on release (`onMovePin`); while dragging it
  // is told each month reached (`onDragPin`).
  /** Every month boundary the chart draws, where a pin may stand. */
  const boundaries = createMemo<readonly Boundary[]>(() =>
    map((month) => ({ month, x: ctx.monthX(month).x0 }), props.months),
  );
  /** Where a pin is drawn: its own month, or where the drag has taken it. */
  const shownMonth = (pin: string): string =>
    props.drag !== null && props.drag.from === pin ? props.drag.to : pin;
  /** The pointer's x over the plot (a mouse hovering), for the ghost pin. */
  const [hoverX, setHoverX] = createSignal<number | null>(null);
  /** The pin a press or a long press has hold of, for its look. */
  const [heldPin, setHeldPin] = createSignal<string | null>(null);
  /** The pin with the keyboard's focus. */
  const [focusedPin, setFocusedPin] = createSignal<string | null>(null);
  let press:
    | (Press & { readonly onBar: boolean; dragging: boolean; dead: boolean })
    | null = null;
  let holdTimer: ReturnType<typeof setTimeout> | undefined;
  const pointOf = (
    e: PointerEvent,
  ): { readonly x: number; readonly y: number } => {
    const at = ctx.host()?.getBoundingClientRect();
    // In the drawing's own units: x along time, y along the values.
    if (ctx.down?.())
      return { x: e.clientY - (at?.top ?? 0), y: (at?.right ?? 0) - e.clientX };
    return { x: e.clientX - (at?.left ?? 0), y: e.clientY - (at?.top ?? 0) };
  };
  /** Over the plot, or the pins' heads just above it. */
  const inPlot = (p: { readonly x: number; readonly y: number }): boolean =>
    p.x >= ctx.left() - PIN_GRAB.mouse &&
    p.x <= ctx.right() + PIN_GRAB.mouse &&
    p.y >= ctx.top - 22 &&
    p.y <= ctx.top + ctx.plotH();
  const ghost = (): string | null =>
    props.drag !== null || heldPin() !== null
      ? null
      : ghostMonthOf(hoverX(), props.flags, boundaries(), PIN_GRAB.mouse);
  const endPress = (): void => {
    clearTimeout(holdTimer);
    press = null;
    setHeldPin(null);
    props.onDragPin(null);
  };
  onCleanup(() => clearTimeout(holdTimer));

  const pinDown = (e: PointerEvent): void => {
    if (ctx.isMouse(e) && e.button !== 0) return;
    const p = pointOf(e);
    if (!inPlot(p)) return;
    const finger = !ctx.isMouse(e);
    const pin = pinAtX(
      p.x,
      props.flags,
      boundaries(),
      finger ? PIN_GRAB.touch : PIN_GRAB.mouse,
    );
    const onBar =
      e.target instanceof Element && e.target.hasAttribute("data-hit");
    press = {
      pin,
      x: p.x,
      y: p.y,
      touch: finger,
      held: false,
      onBar,
      dragging: false,
      dead: false,
    };
    if (pin === null) return;
    // The pin keeps the pointer, so a drag that leaves the chart is still this drag.
    // (A pointer the browser no longer tracks cannot be captured; the drag then ends at the chart's edge.)
    try {
      (e.currentTarget as Element).setPointerCapture(e.pointerId);
    } catch {
      /* no capture */
    }
    if (!finger) {
      setHeldPin(pin);
      return;
    }
    holdTimer = setTimeout(() => {
      if (press === null || press.dead) return;
      press = { ...press, held: true };
      setHeldPin(pin);
    }, LONG_PRESS_MS);
  };
  const pinMove = (e: PointerEvent): void => {
    const p = pointOf(e);
    if (ctx.isMouse(e)) setHoverX(inPlot(p) ? p.x : null);
    if (press === null || press.dead) return;
    const intent =
      press.dragging && press.pin !== null
        ? ({ kind: "drag", pin: press.pin } as const)
        : intentOf(press, p, false);
    if (intent.kind === "none") {
      // A press that moved without a pin in hand: nothing can come of it now.
      press.dead = true;
      clearTimeout(holdTimer);
      setHeldPin(null);
      return;
    }
    if (intent.kind !== "drag") return;
    press.dragging = true;
    ctx.onDragStart();
    const wanted = snapMonthOf(p.x, boundaries());
    props.onDragPin({
      from: intent.pin,
      to:
        wanted === null
          ? intent.pin
          : dragTargetOf(intent.pin, wanted, props.flags, props.months),
    });
  };
  const pinUp = (e: PointerEvent): void => {
    const was = press;
    const dragged = props.drag;
    endPress();
    if (was === null || was.dead) return;
    const p = pointOf(e);
    const intent =
      was.dragging && was.pin !== null
        ? ({ kind: "drag", pin: was.pin } as const)
        : intentOf(was, p, true);
    if (intent.kind === "drag") {
      if (dragged !== null && dragged.to !== dragged.from)
        props.onMovePin(dragged.from, dragged.to);
      return;
    }
    if (intent.kind === "select") {
      props.onSelectFlag(intent.pin);
      return;
    }
    // A finger's tap on a bar spotlights its category; it does not also start a segment.
    if (intent.kind !== "add" || (was.touch && was.onBar)) return;
    const month = snapMonthOf(p.x, boundaries());
    if (month === null) return;
    if (props.flags.includes(month)) props.onSelectFlag(month);
    else props.onPick(month);
  };
  /** The arrow keys move a focused pin one month, by the same neighbour rule. */
  const pinKey = (pin: string, e: KeyboardEvent): void => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      props.onSelectFlag(pin);
      return;
    }
    // Earlier is left, and up where time runs down.
    const step =
      e.key === "ArrowLeft" || (ctx.down?.() && e.key === "ArrowUp")
        ? -1
        : e.key === "ArrowRight" || (ctx.down?.() && e.key === "ArrowDown")
          ? 1
          : 0;
    const wanted = props.months[props.months.indexOf(pin) + step];
    if (step === 0 || wanted === undefined) return;
    e.preventDefault();
    const to = dragTargetOf(pin, wanted, props.flags, props.months);
    if (to === pin) return;
    props.onMovePin(pin, to);
    // The pin is drawn afresh at its new month: give it the focus back.
    queueMicrotask(() =>
      ctx.host()?.querySelector<SVGGElement>(`[data-pin="${to}"]`)?.focus(),
    );
  };

  return {
    pinDown,
    pinMove,
    pinUp,
    endPress,
    pinKey,
    setHoverX,
    ghost,
    heldPin,
    focusedPin,
    setFocusedPin,
    shownMonth,
  };
};
