// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// RemovableItemCard — Depth 2 (zero CSS)
// Tags: shows:card, shows:button, does:select, does:dismiss, data:scalar, role:row
// Composes Surface (curried: InteractiveCard) +
// Layout (curried: SpreadRow) + Text (curried:
// FlexLabel) + Button (Atomic/Depth 1).
// ============================================
import { type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { splitProps } from "../../internal/solid-compat";
import { InteractiveCard } from "../Surface";
import { SpreadRow } from "../Layout/variants";
import { FlexLabel } from "../Text/variants";
import { Button } from "../Button/Button";
import "../../internal/style/rowDelete.css";

export interface RemovableItemCardProps
  extends JSX.HTMLAttributes<HTMLDivElement> {
  title: string;
  active?: boolean;
  onRemove?: () => void;
  details?: JSX.Element;
}

export const RemovableItemCard: Component<RemovableItemCardProps> = (props) => {
  const [local, others] = splitProps(props, [
    "title",
    "active",
    "onRemove",
    "details",
    "class",
    "children",
  ]);

  return (
    <InteractiveCard active={local.active} class={`sui-delete-row${local.class ? ` ${local.class}` : ""}`} {...others}>
      <SpreadRow>
        <FlexLabel>{local.title}</FlexLabel>
        <Show when={local.onRemove}>
          <Button
            class="sui-delete-mark"
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              local.onRemove!();
            }}
            title="Remove"
          >
            &times;
          </Button>
        </Show>
      </SpreadRow>
      <Show when={local.details}>
        <SpreadRow>{local.details}</SpreadRow>
      </Show>
      <Show when={local.children}>{local.children}</Show>
    </InteractiveCard>
  );
};
