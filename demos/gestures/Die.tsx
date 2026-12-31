import { trackedEffect, attrValue, createSignal, onCleanup } from "../../src/internal/solid-compat";
import { createMemo, For } from "solid-js";
import { NoteText } from "../../src/components/Text";
import type { DieState } from "./dieMotion";

/** Pips on a 3 by 3 grid, by cell. Opposite faces add up to seven. */
const PIPS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};
const FACES: [number, string][] = [
  [1, ""],
  [6, "rotateY(180deg)"],
  [3, "rotateY(90deg)"],
  [4, "rotateY(-90deg)"],
  [2, "rotateX(90deg)"],
  [5, "rotateX(-90deg)"],
];

/** A six-sided die. Turns about the screen's axes, whichever way up it is. */
export function Die(props: { die: DieState }) {
  // Tilted at first, so three faces show.
  const [turned, setTurned] = createSignal(new DOMMatrix().rotateAxisAngle(1, 0, 0, -22).rotateAxisAngle(0, 1, 0, 32));
  // The die changes every camera frame; its spin only on a gesture.
  const spin = createMemo(() => props.die.spin);
  trackedEffect(() => {
    const { x, y } = spin();
    if (!x && !y) return;
    let last = performance.now();
    let timer = requestAnimationFrame(function turn(now) {
      const seconds = Math.min(0.1, Math.max(0, now - last) / 1000);
      last = now;
      const step = new DOMMatrix().rotateAxisAngle(1, 0, 0, x * seconds).rotateAxisAngle(0, 1, 0, y * seconds);
      setTurned((m) => step.multiply(m));
      timer = requestAnimationFrame(turn);
    });
    onCleanup(() => cancelAnimationFrame(timer));
  });
  return (
    <div
      class="die-stage"
      data-spin={`${props.die.spin.x},${props.die.spin.y}`}
      data-zoom={attrValue(props.die.zoom.toFixed(2))}
      data-zooming={attrValue(props.die.zooming !== null)}
    >
      <div class="die" role="img" aria-label="Six-sided die" style={{ transform: `scale3d(${props.die.zoom}, ${props.die.zoom}, ${props.die.zoom}) ${turned()}` }}>
        <For each={FACES}>
          {([value, turn]) => (
            <div class="die-face" style={{ transform: `${turn} translateZ(calc(var(--die-size) / 2))` }}>
              <For each={[0, 1, 2, 3, 4, 5, 6, 7, 8]}>
                {(cell) => <span class={{ "die-pip": PIPS[value].includes(cell) }} />}
              </For>
            </div>
          )}
        </For>
      </div>
      <div class="die-note">
        <NoteText>{props.die.zooming ? `Zoom mode: ${Math.round(props.die.zoom * 100)}%` : ""}</NoteText>
      </div>
    </div>
  );
}
