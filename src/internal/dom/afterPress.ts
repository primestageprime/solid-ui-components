// After a press: run work now, or once the pointer that is down comes up.
//
// A focus moves when the pointer goes DOWN. What appears at that moment moves
// the page under the pointer, and the click then lands beside its target.
import { onCleanup } from "../solid-compat";
import { onMount } from "../solid-compat";

const DOWN = ["pointerdown", "mousedown"];
const UP = ["pointerup", "pointercancel", "mouseup", "dragend"];

/** Call in a component. The answer runs `work` when no press is under way. */
export const createAfterPress = (): ((work: () => void) => void) => {
  let pressed = false;
  let waiting: readonly (() => void)[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;
  const flush = (): void => {
    const due = waiting;
    waiting = [];
    for (const work of due) work();
  };
  const down = (): void => {
    pressed = true;
  };
  const up = (): void => {
    pressed = false;
    clearTimeout(timer);
    // The click comes right after, in the same task.
    timer = setTimeout(flush, 0);
  };
  onMount(() => {
    for (const type of DOWN) document.addEventListener(type, down, true);
    for (const type of UP) document.addEventListener(type, up, true);
    onCleanup(() => {
      clearTimeout(timer);
      for (const type of DOWN) document.removeEventListener(type, down, true);
      for (const type of UP) document.removeEventListener(type, up, true);
    });
  });
  return (work) => {
    if (pressed) waiting = [...waiting, work];
    else work();
  };
};
