// ============================================
// LegendMarkSwatch — Atomic (Depth 1)
// Tags: shows:mark, does:view, data:scalar, role:slot
// The sample a Legend draws for a named mark: one small bar as the charts draw
// it, or the rule of today. Plain SVG in a 22x14 box, one unit per pixel.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, createUniqueId, Match, Switch } from "solid-js";
import { createHatchPattern } from "../SvgMarks/HatchPattern";

/** How a chart draws a figure. The page says in words what each one means. */
export type LegendMark =
  | "outline"
  | "solid"
  | "translucent"
  | "lighter"
  | "hatched"
  | "missing"
  | "now";

const NEUTRAL = "var(--sui-text-secondary)";
const MISSING = "var(--sui-danger)";

const Translucent = createHatchPattern({ groundOpacity: 0.4, stripeOpacity: 0 });
const Lighter = createHatchPattern({ groundOpacity: 0.14, stripeOpacity: 0 });
const Hatched = createHatchPattern({ groundOpacity: 0.15, stripeOpacity: 0.9 });
const MissingA = createHatchPattern({ angle: 45, groundOpacity: 0.1, stripeOpacity: 0.8 });
const MissingB = createHatchPattern({ angle: -45, groundOpacity: 0, stripeOpacity: 0.8 });

const Block: Component<{ readonly fill: string }> = (props) => (
  <rect x="2" y="1" width="16" height="11" fill={props.fill} />
);

export const LegendMarkSwatch: Component<{
  readonly mark: LegendMark;
  readonly color?: string;
}> = (props) => {
  const id = `sui-legend-mark-${createUniqueId()}`;
  const color = () => props.color ?? NEUTRAL;
  const paint = `url(#${id})`;
  return (
    <svg class="sui-legend__sample" viewBox="0 0 22 14" data-mark={attrValue(props.mark)} aria-hidden="true">
      <g transform="translate(1,1)">
        <Switch>
          <Match when={props.mark === "outline"}>
            <path
              d="M2 12 L2 1.2 L18 1.2 L18 12"
              fill="none"
              stroke={color()}
              stroke-width="1.5"
              stroke-linejoin="round"
              stroke-linecap="round"
            />
          </Match>
          <Match when={props.mark === "solid"}>
            <Block fill={color()} />
          </Match>
          <Match when={props.mark === "translucent"}>
            <Translucent id={id} color={color()} />
            <Block fill={paint} />
          </Match>
          <Match when={props.mark === "lighter"}>
            <Lighter id={id} color={color()} />
            <Block fill={paint} />
          </Match>
          <Match when={props.mark === "hatched"}>
            <Hatched id={id} color={color()} />
            <Block fill={paint} />
          </Match>
          <Match when={props.mark === "missing"}>
            <MissingA id={id} color={props.color ?? MISSING} />
            <MissingB id={`${id}-b`} color={props.color ?? MISSING} />
            <Block fill={paint} />
            <Block fill={`url(#${id}-b)`} />
          </Match>
          <Match when={props.mark === "now"}>
            <line
              x1="10.5"
              x2="10.5"
              y1="0"
              y2="12"
              stroke={props.color ?? "var(--sui-text-primary)"}
              stroke-dasharray="3 2"
              opacity="0.6"
            />
          </Match>
        </Switch>
      </g>
    </svg>
  );
};
