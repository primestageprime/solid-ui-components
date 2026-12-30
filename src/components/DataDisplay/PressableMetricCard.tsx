// ============================================
// PressableMetricCard — Composite (Depth 2)
// Tags: shows:card, shows:number, shows:text, does:edit, data:scalar, role:row
// Owns zero CSS files and zero inline style={}.
//
// A MetricCard whose figure a person can press, e.g. to change the number
// behind it. An edit button stands in the corner while the pointer is over the
// card or it holds the focus, and always where the pointer cannot hover. It
// stands over the card, not in it, so showing it moves nothing.
//
// The card is the one tab stop and the one button a screen reader meets. The
// corner button is a picture of the same press, for the pointer.
//
// The card keeps its content height, also in a column that shares out height.
// ============================================
import { attrValue, splitProps } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import { createSignal } from "../../internal/solid-compat";
import { GlyphSlotGhostButton } from "../Button";
import { Icon } from "../Icon";
import { AnchorBox, TopRightOverlayBox, createBox } from "../Layout";
import { MetricCard, type MetricCardColor } from "./MetricCard";

/** MetricCard is as tall as its parent, so its parent is as tall as its content. */
const ContentHeightBox = createBox({ shrink: false });

const cannotHover = (): boolean =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(hover: none)").matches;

export interface PressableMetricCardProps {
  readonly label: string;
  readonly value: string | number;
  readonly tone?: MetricCardColor;
  /** What a press does, e.g. "Change the runway goal". It is the title. */
  readonly hint: string;
  /** The same for a screen reader, when it needs the value too. Default: `hint`. */
  readonly spokenHint?: string;
  readonly onPress: () => void;
  /** A mark to find the card by, e.g. `data-runway`. */
  readonly [mark: `data-${string}`]: string | undefined;
}

export const PressableMetricCard: Component<PressableMetricCardProps> = (
  props,
) => {
  const [local, marks] = splitProps(props, [
    "label",
    "value",
    "tone",
    "hint",
    "spokenHint",
    "onPress",
  ]);
  const [hovered, setHovered] = createSignal(false);
  const [focused, setFocused] = createSignal(false);
  const alwaysShown = cannotHover();
  return (
    <ContentHeightBox>
      <AnchorBox
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocusIn={() => setFocused(true)}
        onFocusOut={() => setFocused(false)}
      >
        <MetricCard
          {...marks}
          label={local.label}
          value={local.value}
          color={local.tone}
          role="button"
          tabindex={0}
          title={local.hint}
          aria-label={attrValue(local.spokenHint ?? local.hint)}
          onClick={() => local.onPress()}
          onKeyDown={(event: KeyboardEvent) => {
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            local.onPress();
          }}
        />
        <Show when={alwaysShown || hovered() || focused()}>
          <TopRightOverlayBox>
            <GlyphSlotGhostButton
              data-metric-edit=""
              tabindex={-1}
              aria-hidden="true"
              title={local.hint}
              onClick={() => local.onPress()}
            >
              <Icon name="edit" />
            </GlyphSlotGhostButton>
          </TopRightOverlayBox>
        </Show>
      </AnchorBox>
    </ContentHeightBox>
  );
};
