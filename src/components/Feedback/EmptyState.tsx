// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// EmptyState — Depth 2 (zero CSS)
// Tags: shows:empty, shows:icon, shows:text, shows:button, does:view, does:click, data:text, role:container
// Composes Layout (curried) + Text (curried) + Button (curried).
// Centered placeholder with icon, title, message, up to two actions, and size
// variants. In a short container the room around the message gives way first.
//
// EMPTY IS AN ANSWER: the data came, and there is nothing in it. A page that
// loads or failed has no answer yet, and that is `PageStatus`.
// ============================================
import { type Component, Show } from "solid-js";
import { type JSX, Dynamic } from "@solidjs/web";
import { splitProps, mergeProps } from "../../internal/solid-compat";
import { SmallGhostButton, SmallPrimaryButton } from "../Button";
import {
  CenteredClusterRow,
  CenteredStack,
  CenteredTightStack,
  SmEmptyRoom,
  MdEmptyRoom,
  LgEmptyRoom,
  SmEmptyFrame,
  MdEmptyFrame,
  LgEmptyFrame,
  FadedBox,
  ConstrainedBox,
} from "../Layout";
import { TextBody, MutedBody, AccentBody, TextTitle } from "../Text";
import "../../internal/style/settingTouch.css";

export type EmptyStateVariant = "default" | "muted" | "accent";
export type EmptyStateSize = "sm" | "md" | "lg";

/** One thing the reader can do about it. */
export interface EmptyStateAction {
  /** The button's words, e.g. "Add asset". */
  readonly label: string;
  readonly onPress: () => void;
}

export interface EmptyStateProps extends JSX.HTMLAttributes<HTMLDivElement> {
  variant?: EmptyStateVariant;
  size?: EmptyStateSize;
  /** What is empty, e.g. "No assets yet". */
  title?: string;
  message?: string;
  icon?: JSX.Element;
  /** One or two ways out. The first is the main one. */
  actions?: readonly [EmptyStateAction, EmptyStateAction?];
}

const frames = { sm: SmEmptyFrame, md: MdEmptyFrame, lg: LgEmptyFrame };
const rooms = { sm: SmEmptyRoom, md: MdEmptyRoom, lg: LgEmptyRoom };
const messages = { default: TextBody, muted: MutedBody, accent: AccentBody };

export const EmptyState: Component<EmptyStateProps> = (props) => {
  const [local, others] = splitProps(props, [
    "variant",
    "size",
    "title",
    "message",
    "icon",
    "actions",
    "children",
  ]);

  const s = () => local.size || "md";
  const v = () => local.variant || "default";

  return (
    <Dynamic component={frames[s()]} {...others}>
      <Dynamic component={rooms[s()]} />
      <CenteredStack>
        {local.icon && <FadedBox>{local.icon}</FadedBox>}
        <CenteredTightStack>
          <Show when={local.title}>
            {(words) => <TextTitle>{words()}</TextTitle>}
          </Show>
          {local.children ?? (
            <ConstrainedBox>
              <Dynamic component={messages[v()]}>{local.message}</Dynamic>
            </ConstrainedBox>
          )}
        </CenteredTightStack>
        <Show when={local.actions}>
          {(actions) => (
            <CenteredClusterRow data-touch-room="">
              <SmallPrimaryButton onClick={() => actions()[0].onPress()}>
                {actions()[0].label}
              </SmallPrimaryButton>
              <Show when={actions()[1]}>
                {(second) => (
                  <SmallGhostButton onClick={() => second().onPress()}>
                    {second().label}
                  </SmallGhostButton>
                )}
              </Show>
            </CenteredClusterRow>
          )}
        </Show>
      </CenteredStack>
      <Dynamic component={rooms[s()]} />
    </Dynamic>
  );
};

/** Visual overrides — locked at variant-definition time. */
export type EmptyStateOverrides = Pick<EmptyStateProps, "variant" | "size">;

/** Props available to consumers of a curried EmptyState variant. */
export type EmptyStateDataProps = Omit<
  EmptyStateProps,
  keyof EmptyStateOverrides
>;

export function createEmptyState(
  defaults: Partial<EmptyStateProps>,
): Component<EmptyStateDataProps> {
  return (props) => <EmptyState {...mergeProps(defaults, props)} />;
}
