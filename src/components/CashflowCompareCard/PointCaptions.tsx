// ============================================
// PointCaptions — Primitive (Depth 1), internal to CashflowCompareCard. HTML and
// SVG overlay; composes no library components.
// Tags: shows:mark, shows:text, does:view, data:list, role:slot
// Owns PointCaptions.css.
//
// Draws the days of a line that have a caption (`pointMarks.ts`): a dot on the
// line, the caption beside it, and a thin leader where the caption is not right
// beside its dot. It measures the captions, and the caller places them. While
// the pointer reads a day only the dots stay, so the reading is clear.
// ============================================
import { trackedEffect } from "../../internal/solid-compat";
import { type Component, For, Show } from "solid-js";
import { map } from "../../fn";
import { Placed } from "./Placed";
import {
  type DrawnPoint,
  POINT_RADIUS,
  type PlacedCaption,
} from "./pointMarks";
import "./PointCaptions.css";

export interface PointCaptionsProps {
  points: readonly DrawnPoint[];
  /** Where each caption goes, and null for one that has no room. */
  placed: readonly (PlacedCaption | null)[];
  /** Takes the width of each caption, after its text changes. */
  onMeasure: (widths: readonly number[]) => void;
  /** Whether the pointer reads a day. */
  hovered: boolean;
}

export const PointCaptions: Component<PointCaptionsProps> = (props) => {
  let captionsEl: HTMLDivElement | undefined;
  // After the text is in the page, and before the browser paints it.
  trackedEffect(() => {
    void props.points;
    props.onMeasure(
      map(
        (el: Element) => (el instanceof HTMLElement ? el.offsetWidth : 0),
        [...(captionsEl?.children ?? [])],
      ),
    );
  });
  return (
    <>
      <svg class="sui-readout__marks" aria-hidden="true">
        <For each={props.placed}>
          {(caption) => (
            <Show when={caption?.leader}>
              {(leader) => (
                <line
                  class={["sui-point-captions__leader", { "sui-point-captions--away": props.hovered }]}
                  x1={leader().from.x}
                  y1={leader().from.y}
                  x2={leader().to.x}
                  y2={leader().to.y}
                />
              )}
            </Show>
          )}
        </For>
        <For each={props.points}>
          {(point) => (
            <circle
              class="sui-point-captions__dot"
              cx={point.x}
              cy={point.y}
              r={POINT_RADIUS}
              fill={point.color ?? "var(--sui-text-primary)"}
            />
          )}
        </For>
      </svg>
      <div ref={captionsEl}>
        <For each={props.points}>
          {(point, i) => (
            <Placed
              class={["sui-point-captions__caption", {
                "sui-point-captions--away": props.hovered,
                "sui-point-captions__caption--no-room": !props.placed[i()],
              }]}
              x={props.placed[i()]?.box.left ?? 0}
              y={props.placed[i()]?.box.top ?? 0}
            >
              {point.label}
              <Show when={point.amount}>
                {(amount) => (
                  <>
                    {" "}
                    <b>{amount()}</b>
                  </>
                )}
              </Show>
            </Placed>
          )}
        </For>
      </div>
    </>
  );
};
