import { attrValue } from "../solid-compat";
import type { JSX } from "@solidjs/web";
import type { DAGNode, NodeRenderState } from "../../components/DagChart/types";

export type DagSvgNodeProps<T> = {
  node: DAGNode<T>;
  state: NodeRenderState;
  /** Center coordinates and dimensions of the node. */
  x: number;
  y: number;
  width: number;
  height: number;
  /** CSS class for the wrapper `<foreignObject>`. */
  wrapperClass?: string;
  /** Fired on click of the node. */
  onClick?: (id: string) => void;
  /** Consumer-provided render callback for the node body. */
  renderNode: (node: DAGNode<T>, state: NodeRenderState) => JSX.Element;
  /**
   * When true, sets `data-leaving="true"` on the inner div. Consumers
   * style this with a CSS animation to shrink/fade the node out before
   * removing it from the DOM. Click events are also suppressed.
   */
  leaving?: boolean;
  /**
   * Horizontal distance (in pixels) the node should slide to during its
   * leave animation. Positive = slide right, negative = slide left.
   * Surfaced as the CSS custom property `--sui-leave-x` on the inner div
   * so a `transform: translateX(var(--sui-leave-x))` rule animates it.
   */
  leavingOffsetX?: number;
  /**
   * When true, sets `data-entering="true"` on the inner div. Counterpart
   * to `leaving` — consumers animate the node sliding/fading in.
   */
  entering?: boolean;
  /**
   * Horizontal distance (in pixels) the node should slide FROM during
   * its enter animation. Surfaced as `--sui-enter-x` on the inner div.
   */
  enteringOffsetX?: number;
};

/**
 * SVG foreignObject node wrapper. Stops pointer-down propagation so node
 * interactions don't trigger the chart's pan handler. Calls `onClick` with
 * the node id when clicked.
 */
export function DagSvgNode<T>(props: DagSvgNodeProps<T>): JSX.Element {
  const activate = () => !props.leaving && props.onClick?.(props.node.id);
  return (
    <foreignObject
      x={props.x - props.width / 2}
      y={props.y - props.height / 2}
      width={props.width}
      height={props.height}
      class={props.wrapperClass}
      overflow="visible"
    >
      {/* biome-ignore lint/a11y/useSemanticElements: role="button" wrapper around consumer-rendered node content (which may itself contain interactive elements); a native <button> cannot nest interactive descendants */}
      {/* biome-ignore lint/a11y/useFocusableInteractive: Solid 2 spells it `tabindex`, which the rule does not read. */}
      <div
        role="button"
        tabindex={props.leaving ? -1 : 0}
        aria-label={attrValue(props.node.id)}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={activate}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            activate();
          }
        }}
        data-leaving={attrValue(props.leaving ? "true" : undefined)}
        data-entering={attrValue(props.entering ? "true" : undefined)}
        style={{
          width: "100%",
          height: "100%",
          cursor: props.leaving ? "default" : "pointer",
          ...(props.leavingOffsetX !== undefined
            ? {
                "--sui-leave-x": `${props.leavingOffsetX}px`,
                // Direction sign drives transform-origin & skew in the
                // leave keyframes: -1 = pulling left, +1 = pulling right.
                "--sui-leave-dir": props.leavingOffsetX < 0 ? "-1" : "1",
              }
            : {}),
          ...(props.enteringOffsetX !== undefined
            ? {
                "--sui-enter-x": `${props.enteringOffsetX}px`,
                // Sign drives transform-origin & skew in the enter
                // keyframes: -1 = growing out of left badge, +1 = right.
                "--sui-enter-dir": props.enteringOffsetX < 0 ? "-1" : "1",
              }
            : {}),
        }}
      >
        {props.renderNode(props.node, props.state)}
      </div>
    </foreignObject>
  );
}
