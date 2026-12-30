// KeepClearPopover — a hover card that never covers the marks it explains.
// Move over the box: the card takes the nearest spot clear of the three bands,
// and stands above or below the box when there is none.
import { type Component, For, Show } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import {
  KeepClearPopover,
  type KeepClearRect,
} from "../../src/components/KeepClearPopover";
import { MutedBody, SectionTitle } from "../../src/components/Text";

const BANDS: readonly KeepClearRect[] = [
  { x: 60, y: 20, w: 90, h: 180 },
  { x: 260, y: 90, w: 220, h: 16 },
  { x: 520, y: 40, w: 60, h: 60 },
];

export const KeepClearPopoverShowcase: Component = () => {
  let host: HTMLDivElement | undefined;
  const [anchor, setAnchor] = createSignal<{
    readonly x: number;
    readonly clientY: number;
  } | null>(null);
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>KeepClearPopover</SectionTitle>
        <MutedBody>
          Move over the box. The card keeps clear of the filled bands.
        </MutedBody>
        <div
          ref={host}
          class="keep-clear-popover-demo"
          onPointerMove={(e) =>
            setAnchor({
              x: e.clientX - e.currentTarget.getBoundingClientRect().left,
              clientY: e.clientY,
            })
          }
          onPointerLeave={() => setAnchor(null)}
        >
          <svg width="640" height="220" aria-hidden="true">
            <For each={BANDS}>
              {(b) => (
                <rect
                  x={b.x}
                  y={b.y}
                  width={b.w}
                  height={b.h}
                  fill="var(--sui-series-1)"
                />
              )}
            </For>
          </svg>
          <Show when={anchor()}>
            {(at) => (
              <KeepClearPopover
                host={host}
                anchor={at()}
                keepClear={BANDS}
                onClose={() => setAnchor(null)}
              >
                <span>Clear of every band</span>
              </KeepClearPopover>
            )}
          </Show>
        </div>
      </div>
    </div>
  );
};
