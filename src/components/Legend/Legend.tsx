// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// Legend — Atomic (Depth 1)
// Tags: shows:legend, shows:text, does:view, does:toggle, data:list, role:inline
// Owns CSS (Legend.css). Its named marks paint with the SVG mark HatchPattern.
//
// A row (or column) of color-swatch + label pairs. Data-driven: the caller
// supplies any { color, label } list and we render it. Use to explain which
// color represents which thing in a chart, heatmap, dot-chart, or any other
// color-encoded visualisation. The component is domain-agnostic — alarm
// statuses, chart series, category tiers, severity buckets, etc.
//
// The `color` prop on each item is the only place a caller-supplied value
// is applied via inline style (on the swatch element's background-color).
// All layout/spacing/typography is owned by the stylesheet.
// ============================================
import { attrValue, mergeProps, splitProps } from "../../internal/solid-compat";
import { type Component, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Legend.css";
import { pipe, filter, join } from "../../fn";
import { type LegendMark, LegendMarkSwatch } from "./LegendMarkSwatch";
import { LEGEND_MARKER_PATHS, type LegendMarker } from "./markers";

export interface LegendItem {
  /** CSS color string applied to the swatch (any valid CSS color). Ignored when `swatch` is given. */
  color?: string;
  /**
   * A mark to draw in place of the colour box — a hatch, an outline, a dash:
   * anything a flat `background-color` cannot show (a tiny `Chart` drawing the
   * real mark works well). Decorative; the label carries the meaning.
   */
  swatch?: JSX.Element;
  /**
   * Draw the swatch as one bar the way a chart draws it: an outline, a hatch,
   * the red cross of what is missing, or the rule of today. In `color`, or in
   * a neutral grey without one. Ignored when `swatch` is given; wins over
   * `marker` and `line`.
   */
  mark?: LegendMark;
  /**
   * Draw the swatch as a LINE in `color` instead of a colour box: a legend
   * for a line chart names its series by the stroke they draw. `true` is a
   * solid line; `{ dash }` carries the series' own `stroke-dasharray`, so a
   * dashed forecast reads as dashed in the legend too. Ignored when
   * `swatch` is given.
   */
  line?: boolean | { readonly dash?: string };
  /**
   * Draw the swatch as a point MARKER in `color` (a circle, a triangle, …):
   * a key for a chart whose series are told apart by shape as well as by
   * colour. Ignored when `swatch` is given; wins over `line`.
   */
  marker?: LegendMarker;
  /** Human-readable label rendered next to the swatch. */
  label: string;
  /**
   * `"danger"`: the item names something OWED, not a share — a class whose
   * total is negative ("Card owed $12.00"). Drawn as danger text with no
   * swatch, since it has no stretch of the paired bar to point at. Data, not
   * presentation: the sign of the row decides it.
   */
  tone?: "danger";
}

/** The `stroke-dasharray` a line swatch draws with, or undefined for solid. */
const lineDash = (line: LegendItem["line"]): string | undefined =>
  typeof line === "object" ? line.dash : undefined;

export interface LegendProps
  extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "class"> {
  /** Items to render. Order is preserved. */
  items: LegendItem[];
  /** Layout direction. Default `"horizontal"` (wraps on overflow). */
  orientation?: "horizontal" | "vertical";
  /**
   * Swatch edge length. Numbers are treated as px. Default comes from CSS
   * (`--sui-legend-swatch-size`, 12px) so leave this unset for the common
   * case.
   */
  swatchSize?: number | string;
  /** Optional class appended to the wrapper for caller-side overrides. */
  class?: string;
  /**
   * Controlled highlight — when set, the item whose `label` matches gets
   * a visible outline + brightness bump. Pass `null`/`undefined` for no
   * highlight. Items must have unique labels for this to behave sensibly.
   */
  highlightedLabel?: string | null;
  /**
   * Fires once with the item's `label` on `mouseenter` and once with
   * `null` on `mouseleave`. Use together with `highlightedLabel` to drive
   * two-way hover binding between Legend and a paired visual.
   */
  onItemHover?: (label: string | null) => void;
}

const toSizeValue = (size: number | string): string =>
  typeof size === "number" ? `${size}px` : size;

export const Legend: Component<LegendProps> = (rawProps) => {
  const props = mergeProps({ orientation: "horizontal" as const }, rawProps);
  const [local, others] = splitProps(props, [
    "items",
    "orientation",
    "swatchSize",
    "class",
    "style",
    "highlightedLabel",
    "onItemHover",
  ]);

  const wrapperClass = (): string =>
    pipe(
      ["sui-legend", `sui-legend--${local.orientation}`, local.class],
      filter(Boolean),
      join(" "),
    );

  const wrapperStyle = (): JSX.CSSProperties | string | undefined => {
    if (local.swatchSize === undefined) return local.style || undefined;
    const sizeVar: JSX.CSSProperties = {
      "--sui-legend-swatch-size": toSizeValue(local.swatchSize),
    };
    if (typeof local.style === "string") {
      return `--sui-legend-swatch-size:${toSizeValue(local.swatchSize)};${local.style}`;
    }
    return { ...sizeVar, ...local.style };
  };

  return (
    // biome-ignore lint/a11y/useSemanticElements: intentional ARIA list; native <ul> would inject default UA margin/padding and break the flex legend layout
    <div class={wrapperClass()} style={wrapperStyle()} role="list" {...others}>
      <For each={local.items}>
        {(item) => (
          // biome-ignore lint/a11y/useSemanticElements: intentional ARIA listitem; native <li> would add a list marker and default spacing, breaking the inline-flex swatch/label row
          <div
            class={["sui-legend__item", {
              "sui-legend__item--highlighted":
                local.highlightedLabel === item.label,
              "sui-legend__item--danger": item.tone === "danger",
            }]}
            role="listitem"
            onMouseEnter={() => local.onItemHover?.(item.label)}
            onMouseLeave={() => local.onItemHover?.(null)}
          >
            <Show when={item.tone !== "danger"}>
            <Show
              when={
                item.swatch ??
                (item.mark && (
                  <LegendMarkSwatch mark={item.mark} color={item.color} />
                ))
              }
              fallback={
                <Show
                  when={item.marker}
                  fallback={
                <Show
                  when={item.line}
                  fallback={
                    <span
                      class="sui-legend__swatch"
                      style={{ "background-color": item.color }}
                      aria-hidden="true"
                    />
                  }
                >
                  <svg class="sui-legend__line" aria-hidden="true">
                    <line
                      x1="0"
                      x2="100%"
                      y1="50%"
                      y2="50%"
                      stroke={item.color}
                      stroke-dasharray={lineDash(item.line)}
                    />
                  </svg>
                </Show>
                  }
                >
                  {(marker) => (
                    <svg
                      class="sui-legend__marker"
                      viewBox="0 0 10 10"
                      data-marker={attrValue(marker())}
                      aria-hidden="true"
                    >
                      <path d={LEGEND_MARKER_PATHS[marker()]} fill={item.color} />
                    </svg>
                  )}
                </Show>
              }
            >
              {(drawn) => (
              <span class="sui-legend__mark" aria-hidden="true">
                {drawn()}
              </span>
              )}
            </Show>
            </Show>
            <span class="sui-legend__label">{item.label}</span>
          </div>
        )}
      </For>
    </div>
  );
};
