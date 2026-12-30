import { untrack, type Accessor, type Component } from "solid-js";
// THE COLLAPSE OF A CHART CARD, for ChartFrame and StackedChartFrame: the chevron, and the
// size of a card that fills its parent while it opens and closes.
import { effectOn, attrValue } from "../../internal/solid-compat";
import { createSignal, onCleanup } from "../../internal/solid-compat";
import type { JSX } from "@solidjs/web";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { IconOnlyButton } from "../Button";
import { revealDurationMs } from "../HeightReveal";
import { createIcon } from "../Icon";

/** A chart card's collapse, held by the page: true shows only the header. */
export interface ChartCollapse {
  readonly collapsed: boolean;
  /** The chevron asked for a new state, or full screen opened the card. */
  readonly onChange: (collapsed: boolean) => void;
}

/** The card as tall as its content: the header alone when collapsed, the
 *  header plus the moving HeightReveal while a fill card opens. Set on the
 *  box AND the column: a fill box's CSS gives both `flex: 1 1 0`, and a zero
 *  basis in a content-sized parent shrinks the card below its header. */
export const CONTENT_SIZED: JSX.CSSProperties = {
  height: "auto",
  flex: "0 0 auto",
};

/**
 * Whether the card takes its content's height now, not its parent's.
 *
 * While a FILL card moves, it sizes to its content: the header plus a
 * HeightReveal that eases its row around the held chart. A `100%` height
 * cannot follow a parent that eases to or from `auto` (it resolves to 0px),
 * and a fill column eased from a `0px` flex basis. Both made the chart vanish
 * at once and the empty card roll up (thorcasting, 2026-10-16). So a close
 * takes the content size at once, and an open keeps it until the reveal ends,
 * then fills again. A stated-height column eases its own height, so it follows
 * `collapsed` directly.
 */
export const createContentSized = (
  collapsed: Accessor<boolean>,
  fills: Accessor<boolean>,
): Accessor<boolean> => {
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [contentSized, setContentSized] = createSignal(untrack(collapsed));
  effectOn(collapsed,
      (shut) => {
        const duration = reducedMotion() ? 0 : revealDurationMs();
        if (shut || !fills() || duration === 0) {
          setContentSized(shut);
          return;
        }
        const timer = setTimeout(() => setContentSized(false), duration);
        onCleanup(() => clearTimeout(timer));
      },
      { defer: true },
    );
  return contentSized;
};

const ButtonIcon = createIcon({ variant: "outline", size: "sm" });

/** The chevron: down when the card is collapsed, up when it is open. */
export const CollapseButton: Component<{
  collapsed: boolean;
  onPress: () => void;
}> = (props) => {
  const name = () => (props.collapsed ? "Expand chart" : "Collapse chart");
  return (
    <IconOnlyButton
      onClick={() => props.onPress()}
      aria-expanded={attrValue(!props.collapsed)}
      aria-label={attrValue(name())}
      title={name()}
    >
      <ButtonIcon name="chevron-up" flipped={props.collapsed} />
    </IconOnlyButton>
  );
};
