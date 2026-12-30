// ============================================
// UnderChartPanel — Primitive (Depth 1), internal to CashflowCompareCard.
// Tags: shows:tooltip, does:hover, data:none, role:overlay
// Owns UnderChartPanel.css. Composes no library components.
//
// A panel under the chart it is rendered in, as wide as the chart. It floats over
// the page (a portal), so it moves nothing. It follows the chart when the page
// scrolls. `underChart.ts` holds the place.
// ============================================
import { type JSX, Portal } from "@solidjs/web";
import { createSignal, onCleanup } from "../../internal/solid-compat";
import { onMount } from "../../internal/solid-compat";
import { observeSize } from "../../internal/dom/observeSize";
import { Placed } from "./Placed";
import { underChart, underChartRoom } from "./underChart";
import "./UnderChartPanel.css";

/** The chart, or its whole card where a second chart in it reads the same day. */
export type PanelUnder = "chart" | "card";

export function UnderChartPanel(props: {
  under: PanelUnder;
  /** The panel's content, for a panel of at most `heightPx`. */
  children: (heightPx: () => number) => JSX.Element;
}) {
  let anchor: HTMLDivElement | undefined;
  let panel: HTMLDivElement | undefined;
  const [at, setAt] = createSignal({ x: 0, y: 0, width: 0 });
  const [room, setRoom] = createSignal(Number.POSITIVE_INFINITY);
  const place = () => {
    if (!anchor || !panel) return;
    const card =
      props.under === "card"
        ? anchor.closest("[data-stacked-chart-frame]")
        : null;
    const chart = (card ?? anchor).getBoundingClientRect();
    setRoom(underChartRoom(chart, window.innerHeight));
    setAt({
      x: chart.left,
      y: underChart(chart, panel.offsetHeight, window.innerHeight),
      width: chart.width,
    });
  };
  onMount(() => {
    place();
    window.addEventListener("scroll", place, { capture: true, passive: true });
    window.addEventListener("resize", place);
    onCleanup(() => {
      window.removeEventListener("scroll", place, { capture: true });
      window.removeEventListener("resize", place);
    });
    if (panel) onCleanup(observeSize(panel, place, { box: "border-box" }));
  });
  return (
    <>
      <div ref={anchor} class="sui-under-chart-anchor" />
      <Portal>
        <Placed
          ref={panel}
          class="sui-under-chart-panel"
          x={at().x}
          y={at().y}
          width={at().width}
        >
          {props.children(room)}
        </Placed>
      </Portal>
    </>
  );
}
