// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// StackedProgressBar — Atomic (Depth 1)
// Tags: shows:progress, shows:bar, does:view, data:grouped, data:list, role:inline
// Owns CSS (StackedProgressBar.css), no component imports.
// Multi-segment progress bar with horizontal/vertical orientation.
// ============================================
import { type Component, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { splitProps, mergeProps, classText } from "../../internal/solid-compat";
import { pipe, filter, map } from "../../fn";
import "./StackedProgressBar.css";

export interface StackedSegment {
  percentage: number;
  color: string;
}

export interface StackedProgressBarProps
  extends JSX.HTMLAttributes<HTMLDivElement> {
  segments: StackedSegment[];
  direction?: "horizontal" | "vertical";
  label?: JSX.Element;
  background?: string;
}

export const StackedProgressBar: Component<StackedProgressBarProps> = (
  props,
) => {
  const [local, others] = splitProps(props, [
    "segments",
    "direction",
    "label",
    "background",
    "class",
    "style",
  ]);

  const isVertical = () => local.direction === "vertical";

  const classes = () => {
    const list = ["stacked-progress-bar"];
    if (isVertical()) list.push("stacked-progress-bar--vertical");
    if (local.class) list.push(classText(local.class));
    return list.join(" ");
  };

  // Track cumulative offset for stacking
  const segmentsWithOffset = () => {
    let offset = 0;
    return pipe(
      local.segments,
      filter((s) => s.percentage > 0),
      map((s) => {
        const seg = { ...s, offset };
        offset += s.percentage;
        return seg;
      }),
    );
  };

  return (
    <div
      class={classes()}
      style={{
        ...(typeof local.style === "object" ? local.style : {}),
        ...(local.background ? { background: local.background } : {}),
      }}
      {...others}
    >
      <For each={segmentsWithOffset()}>
        {(seg) => (
          <div
            class="stacked-progress-bar__segment"
            // Explicit per-orientation objects: Solid's style handling
            // silently drops the FIRST of two computed keys in one object
            // literal (verified in Chrome — segments overlapped at the
            // start edge for the component's whole life).
            style={
              isVertical()
                ? {
                    bottom: `${seg.offset}%`,
                    height: `${seg.percentage}%`,
                    background: seg.color,
                  }
                : {
                    left: `${seg.offset}%`,
                    width: `${seg.percentage}%`,
                    background: seg.color,
                  }
            }
          />
        )}
      </For>
      <Show when={local.label}>
        <span class="stacked-progress-bar__label">{local.label}</span>
      </Show>
    </div>
  );
};

/** Props that are visual/static overrides — locked at variant-definition time. */
export type StackedProgressBarOverrides = Pick<
  StackedProgressBarProps,
  "direction" | "background" | "style"
>;

/** Props that remain available to consumers of a curried StackedProgressBar variant. */
export type StackedProgressBarDataProps = Omit<
  StackedProgressBarProps,
  keyof StackedProgressBarOverrides
>;

export function createStackedProgressBar(
  defaults: Partial<StackedProgressBarOverrides>,
): Component<StackedProgressBarDataProps> {
  return (props) => <StackedProgressBar {...mergeProps(defaults, props)} />;
}
