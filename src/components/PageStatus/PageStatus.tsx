// ============================================
// PageStatus — Composite (Depth 2)
// Tags: shows:text, shows:icon, shows:button, does:view, does:click, data:scalar, role:section
//
// What stands in for a page that is not there: it loads, it is slow, or it
// failed. It fills the region it is given, with its words in the middle.
//
// `status` is ONE value, so a page cannot say "loading" and "failed" at once.
// The page decides what counts as slow: this part owns no timer.
//
// Not `EmptyState`: that says a list has nothing in it, which is an answer.
// This says there is no answer yet.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, Show, createUniqueId } from "solid-js";
import { createSignal } from "../../internal/solid-compat";
import { SmallGhostButton, SmallPrimaryButton } from "../Button";
import { Icon } from "../Icon";
import {
  PageStatusDetailBox,
  PageStatusRoom,
  PageStatusStack,
  CenteredStack,
  ClusterRow,
} from "../Layout";
import { DangerTitle, TechnicalDetailText, TextBody, TextSublabel } from "../Text";
import "../../internal/style/settingTouch.css";

export type PageStatusValue =
  /** `what` reads after "Loading": "your data". */
  | { readonly kind: "loading"; readonly what: string }
  | {
      readonly kind: "slow";
      readonly what: string;
      /** What the reader can do about it. */
      readonly advice: string;
      readonly details?: string;
    }
  | {
      readonly kind: "failed";
      readonly what: string;
      readonly advice: string;
      /** For a developer, e.g. a stack trace. Behind a toggle. */
      readonly details?: string;
      /** Only when a new try can help. Draws "Try again". */
      readonly onRetry?: () => void;
    };

export interface PageStatusProps {
  status: PageStatusValue;
}

/**
 * The stand-in for a page that loads, is slow or failed.
 *
 * @example
 *   <PageStatus status={{ kind: "loading", what: "your data" }} />
 *   <PageStatus
 *     status={{
 *       kind: "failed",
 *       what: "payroll",
 *       advice: "Your saved work is safe. Try again, or open another page.",
 *       details: error.stack,
 *       onRetry: reset,
 *     }}
 *   />
 */
export const PageStatus: Component<PageStatusProps> = (props) => {
  const detailsId = `page-status-${createUniqueId()}`;
  const [open, setOpen] = createSignal(false);

  const waiting = () => (props.status.kind === "failed" ? undefined : props.status);
  const failed = () => (props.status.kind === "failed" ? props.status : undefined);
  const advice = () => (props.status.kind === "loading" ? undefined : props.status.advice);
  const details = () => (props.status.kind === "loading" ? undefined : props.status.details);
  const shownDetails = () => (open() ? details() : undefined);

  return (
    <PageStatusStack data-page-status={attrValue(props.status.kind)}>
      <PageStatusRoom />
      {/* The region stays while its words change, so each change is announced. */}
      <CenteredStack role="status">
        <Show when={waiting()}>
          {(now) => (
            <>
              <Icon name="spinner" size="lg" />
              <TextBody>
                {`${now().kind === "slow" ? "Still loading" : "Loading"} ${now().what}…`}
              </TextBody>
              <Show when={advice()}>{(words) => <TextSublabel>{words()}</TextSublabel>}</Show>
            </>
          )}
        </Show>
      </CenteredStack>
      <Show when={failed()}>
        {(now) => (
          <CenteredStack role="alert">
            <DangerTitle>{`Could not load ${now().what}.`}</DangerTitle>
            <TextBody>{now().advice}</TextBody>
          </CenteredStack>
        )}
      </Show>
      <Show when={details() !== undefined || failed()?.onRetry !== undefined}>
        <ClusterRow data-touch-room="">
          <Show when={failed()?.onRetry !== undefined}>
            <SmallPrimaryButton onClick={() => failed()?.onRetry?.()}>Try again</SmallPrimaryButton>
          </Show>
          <Show when={details() !== undefined}>
            <SmallGhostButton
              aria-expanded={attrValue(open())}
              aria-controls={attrValue(open() ? detailsId : undefined)}
              onClick={() => setOpen(!open())}
            >
              Technical details
            </SmallGhostButton>
          </Show>
        </ClusterRow>
      </Show>
      <Show when={shownDetails()} fallback={<PageStatusRoom />}>
        {(words) => (
          <PageStatusRoom>
            {/* It scrolls, so the keyboard must be able to reach it. */}
            <PageStatusDetailBox
              id={detailsId}
              role="region"
              aria-label="Technical details"
              tabindex="0"
            >
              <TechnicalDetailText>{words()}</TechnicalDetailText>
            </PageStatusDetailBox>
          </PageStatusRoom>
        )}
      </Show>
    </PageStatusStack>
  );
};
