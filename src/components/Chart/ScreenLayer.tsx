// ScreenLayer — Structural (Depth 1), internal. SVG group drawn in SCREEN
// axes on a chart whose time runs down, so text stays upright and is placed by
// the room it really takes. Rightward it adds nothing: screen is plot.
import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";
import { useChart } from "./context";
import { screenLayerTransform } from "./orientation";

/** Children's `(x, y)` are screen pixels from the plot's screen top left:
 *  x runs along the values, y along time. */
export function ScreenLayer(props: { readonly children: JSX.Element }): JSX.Element {
  const ctx = useChart();
  // Rightward the children stand alone: a wide chart's drawing is untouched.
  return (
    <Show when={ctx.plot().direction === "down"} fallback={props.children}>
      <g
        class="sui-chart__screen"
        transform={screenLayerTransform("down", ctx.innerHeight())}
      >
        {props.children}
      </g>
    </Show>
  );
}
