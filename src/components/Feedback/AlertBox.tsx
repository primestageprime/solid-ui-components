// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// AlertBox — Depth 2 (zero CSS)
// Tags: shows:notice, shows:status, shows:button, does:view, does:dismiss, data:text, role:section
// Composes Surface (curried) + Layout (curried) +
// Text (curried) + ClampedText. Status-colored alert with action.
// A long description scrolls inside the alert, so the title and the
// buttons stay in view.
// ============================================
import type { Component } from "solid-js";
import { type JSX, Dynamic } from "@solidjs/web";
import { splitProps, mergeProps } from "../../internal/solid-compat";
import {
  InfoSurface,
  WarningSurface,
  SuccessSurface,
  DangerSurface,
} from "../Surface";
import { SpreadRow, ContentStack, ActionSlot } from "../Layout";
import {
  InfoTitle,
  WarningTitle,
  SuccessTitle,
  DangerTitle,
} from "../Text";
import { ClampedText } from "../ClampedText";
import { type Phrase, PhraseText } from "../PhraseText";

export type AlertBoxVariant = "info" | "warning" | "success" | "danger";

export interface AlertBoxProps extends JSX.HTMLAttributes<HTMLDivElement> {
  variant?: AlertBoxVariant;
  title?: string;
  description?: Phrase;
  action?: JSX.Element;
}

const surfaces = {
  info: InfoSurface,
  warning: WarningSurface,
  success: SuccessSurface,
  danger: DangerSurface,
};
const titles = {
  info: InfoTitle,
  warning: WarningTitle,
  success: SuccessTitle,
  danger: DangerTitle,
};

export const AlertBox: Component<AlertBoxProps> = (props) => {
  const [local, others] = splitProps(props, [
    "variant",
    "title",
    "description",
    "action",
    "children",
  ]);

  const v = () => local.variant || "info";

  return (
    <Dynamic component={surfaces[v()]} {...others}>
      <SpreadRow>
        <ContentStack>
          {local.title && (
            <Dynamic component={titles[v()]}>{local.title}</Dynamic>
          )}
          {local.description && <ClampedText><PhraseText of={local.description} /></ClampedText>}
          {local.children}
        </ContentStack>
        {local.action && <ActionSlot>{local.action}</ActionSlot>}
      </SpreadRow>
    </Dynamic>
  );
};

/** Visual override — locked at variant-definition time. */
export type AlertBoxOverrides = Pick<AlertBoxProps, "variant">;

/** Props available to consumers of a curried AlertBox variant. */
export type AlertBoxDataProps = Omit<AlertBoxProps, keyof AlertBoxOverrides>;

export function createAlertBox(
  defaults: Partial<AlertBoxProps>,
): Component<AlertBoxDataProps> {
  return (props) => <AlertBox {...mergeProps(defaults, props)} />;
}
