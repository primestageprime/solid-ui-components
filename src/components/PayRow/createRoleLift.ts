// ============================================
// createRoleLift — hold a role's name to move the role to another group.
//
// One lift serves one list. `lift.role(…)` goes to each role row's `lift`, and
// `lift.group(…)` to each group row's `drop`. The steps are in liftState.ts;
// this file owns the pointer, the timer and the scroll at the list's edges.
//
// Pointer events, not HTML drag and drop (`createDnDReorder`): a phone has no
// HTML drag. The row stays where it is and a copy follows the pointer, so the
// row's slider is never re-parented (see RowFrame).
// ============================================
import { createSignal, onCleanup } from "../../internal/solid-compat";
import { createUniqueId } from "solid-js";
import { safeSetPointerCapture } from "../../internal/pointer/safeSetPointerCapture";
import {
  type DropState,
  dropOf,
  dropStateOf,
  edgeScrollStep,
  HOLD_MS,
  holdDone,
  IDLE,
  type LiftedRole,
  liftOffsetOf,
  type LiftState,
  movedTo,
  type Point,
  pressed,
} from "./liftState";

/** What a role row needs to be lifted (`StackedRolePayRow`'s `lift`). */
export interface RoleLiftHandle {
  /** A pointer went down on the row's name. `grip` is the name's box. */
  readonly press: (e: PointerEvent, grip: HTMLElement) => void;
  /** How far the row's copy stands from the row; null while it is not lifted. */
  readonly offset: () => Point | null;
  /** This role is held or lifted. */
  readonly active: () => boolean;
  /** True once a hold lifted the row, until the next press: its click is not a tap. */
  readonly spentClick: () => boolean;
}

/** What a group row needs to take a role (`StackedGroupPayRow`'s `drop`). */
export interface GroupDropHandle {
  readonly state: () => DropState;
  /** The attributes that find the row under the pointer. */
  readonly target: {
    readonly "data-lift-list": string;
    readonly "data-lift-group": string;
  };
}

export interface RoleLift {
  readonly role: (role: LiftedRole) => RoleLiftHandle;
  readonly group: (groupId: string) => GroupDropHandle;
}

export interface RoleLiftOptions {
  /** A role was dropped on another group. */
  readonly onDrop: (roleId: string, groupId: string) => void;
}

const pointOf = (e: PointerEvent): Point => ({ x: e.clientX, y: e.clientY });

const scrolls = (el: Element): boolean =>
  el.scrollHeight > el.clientHeight &&
  /auto|scroll/.test(getComputedStyle(el).overflowY);

/** The nearest box round `el` that scrolls, else the page. */
const scrollerOf = (el: Element | null): Element | null =>
  el === null
    ? document.scrollingElement
    : scrolls(el)
      ? el
      : scrollerOf(el.parentElement);

/** The part of the scroller's height that shows. */
const visibleSpan = (scroller: Element): readonly [number, number] => {
  if (scroller === document.scrollingElement) return [0, window.innerHeight];
  const { top, bottom } = scroller.getBoundingClientRect();
  return [Math.max(0, top), Math.min(window.innerHeight, bottom)];
};

export function createRoleLift(options: RoleLiftOptions): RoleLift {
  const list = createUniqueId();
  const [state, setState] = createSignal<LiftState>(IDLE);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let frame: number | undefined;
  let spentClick = false;

  const groupAt = (at: Point): string | null =>
    document
      .elementFromPoint?.(at.x, at.y)
      ?.closest(`[data-lift-list="${list}"]`)
      ?.getAttribute("data-lift-group") ?? null;

  const isOurs = (e: PointerEvent): boolean => {
    const s = state();
    return s.phase !== "idle" && s.pointerId === e.pointerId;
  };

  const stop = (): void => {
    clearTimeout(timer);
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = undefined;
    window.removeEventListener("pointermove", onMove, true);
    window.removeEventListener("pointerup", onUp, true);
    window.removeEventListener("pointercancel", onCancel, true);
    window.removeEventListener("keydown", onKey, true);
    setState(IDLE);
  };

  const moveTo = (at: Point): void => {
    const next = movedTo(
      state(),
      at,
      state().phase === "lifted" ? groupAt(at) : null,
    );
    if (next.phase === "idle") stop();
    else setState(next);
  };

  function onMove(e: PointerEvent): void {
    if (isOurs(e)) moveTo(pointOf(e));
  }
  function onUp(e: PointerEvent): void {
    if (!isOurs(e)) return;
    moveTo(pointOf(e));
    const drop = dropOf(state());
    stop();
    if (drop) options.onDrop(drop.roleId, drop.groupId);
  }
  function onCancel(e: PointerEvent): void {
    if (isOurs(e)) stop();
  }
  // Escape puts the row back, and does not also close the dialog round it.
  function onKey(e: KeyboardEvent): void {
    if (e.key !== "Escape" || state().phase !== "lifted") return;
    e.preventDefault();
    e.stopImmediatePropagation();
    stop();
  }

  /** While lifted: scroll the list when the pointer is near its edge. */
  const scrollAtEdge = (scroller: Element): void => {
    const s = state();
    if (s.phase !== "lifted") return;
    const step = edgeScrollStep(s.at.y, ...visibleSpan(scroller));
    if (step !== 0) {
      scroller.scrollTop += step;
      moveTo(s.at);
    }
    frame = requestAnimationFrame(() => scrollAtEdge(scroller));
  };

  const press = (
    role: LiftedRole,
    e: PointerEvent,
    grip: HTMLElement,
  ): void => {
    spentClick = false;
    if (state().phase !== "idle" || e.button > 0 || e.ctrlKey) return;
    setState(pressed(e.pointerId, role, pointOf(e)));
    window.addEventListener("pointermove", onMove, true);
    window.addEventListener("pointerup", onUp, true);
    window.addEventListener("pointercancel", onCancel, true);
    window.addEventListener("keydown", onKey, true);
    timer = setTimeout(() => {
      spentClick = true;
      safeSetPointerCapture(grip, e.pointerId);
      setState(holdDone(state()));
      const scroller = scrollerOf(grip);
      if (scroller) scrollAtEdge(scroller);
    }, HOLD_MS);
  };

  onCleanup(stop);

  return {
    role: (role) => ({
      press: (e, grip) => press(role, e, grip),
      offset: () => liftOffsetOf(state(), role.roleId),
      active: () => {
        const s = state();
        return s.phase !== "idle" && s.role.roleId === role.roleId;
      },
      spentClick: () => spentClick,
    }),
    group: (groupId) => ({
      state: () => dropStateOf(state(), groupId),
      target: { "data-lift-list": list, "data-lift-group": groupId },
    }),
  };
}

/** Wire a role row's name box (`grip`) to its lift. Call it once, on mount. */
export const bindGrip = (
  grip: HTMLElement,
  handle: () => RoleLiftHandle | undefined,
): void => {
  const onDown = (e: PointerEvent): void => {
    // The name's editor keeps its own presses.
    if (e.target instanceof Element && e.target.closest("input, textarea"))
      return;
    handle()?.press(e, grip);
  };
  // A lifted row follows the finger, so the page must not scroll under it. The
  // browser asks only a listener that is not passive, and was there at the start.
  const onTouchMove = (e: TouchEvent): void => {
    if (handle()?.offset() && e.cancelable) e.preventDefault();
  };
  // A long press on Android opens a context menu, which ends the touch.
  const onContextMenu = (e: MouseEvent): void => {
    if (handle()?.active()) e.preventDefault();
  };
  // Letting go of a lifted row is not a tap on its name. A key press has detail 0.
  const onClick = (e: MouseEvent): void => {
    if (e.detail === 0 || !handle()?.spentClick()) return;
    e.preventDefault();
    e.stopPropagation();
  };
  grip.addEventListener("pointerdown", onDown);
  grip.addEventListener("touchmove", onTouchMove, { passive: false });
  grip.addEventListener("contextmenu", onContextMenu);
  grip.addEventListener("click", onClick, true);
  onCleanup(() => {
    grip.removeEventListener("pointerdown", onDown);
    grip.removeEventListener("touchmove", onTouchMove);
    grip.removeEventListener("contextmenu", onContextMenu);
    grip.removeEventListener("click", onClick, true);
  });
};
