// ============================================
// ConnectionBar — Composite (Depth 2)
// Tags: shows:notice, shows:status, shows:button, does:view, does:click, data:scalar, role:section
//
// The state of the connection, pinned to the foot of the window over
// everything, for as long as the state holds. Under a full-window shell with a
// `ModeLine` it sits directly above the line, so both stay readable. It is a
// layer, so nothing shifts when it comes or goes. It has no dismiss: a reader who
// closed "you are disconnected" would no longer see something that is still true.
//
// Always mount it, and pass `null` while all is well. A screen reader announces
// a change INSIDE a region that is already there.
//
// Its fill is solid, so it reads the same over any page.
//
// Not `ConnectionStatus`: that is a service's heartbeat trace on a dashboard.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import { Portal } from "@solidjs/web";
import { SmallOutlinedButton } from "../Button";
import { WindowFootBox, WindowFootRow } from "../Layout";
import { Surface } from "../Surface/Surface";
import { ConnectionMessageText, PrimaryEmphasisBody } from "../Text";
import "../../internal/style/settingTouch.css";

export interface ConnectionNotice {
  /** `warn`: it may heal by itself. `error`: it will not. */
  readonly tone: "warn" | "error";
  readonly message: string;
  readonly detail?: string;
  /** Draws "Try again". Leave it out while a retry already runs. */
  readonly onRetry?: () => void;
}

export interface ConnectionBarProps {
  /** `null` while all is well. */
  notice: ConnectionNotice | null;
}

const TONE = {
  warn: "var(--sui-warning)",
  error: "var(--sui-danger)",
} as const;

/** A solid mix, so no page shows through. */
const fillOf = (tone: ConnectionNotice["tone"]): string =>
  `color-mix(in srgb, ${TONE[tone]} 16%, var(--sui-bg-primary))`;

/**
 * The connection's state, over everything, while it is not healthy.
 *
 * @example
 *   <ConnectionBar
 *     notice={{ tone: "error", message: "Can't reach the server.", onRetry: retry }}
 *   />
 */
export const ConnectionBar: Component<ConnectionBarProps> = (props) => (
  <Portal>
    <WindowFootBox role="status" data-connection-bar={attrValue(props.notice?.tone)}>
      {/* Not keyed: a new message changes the words and leaves the button, and
          the focus on it, where they are. */}
      <Show when={props.notice}>
        {(notice) => (
          <Surface
            padding="none"
            radius="none"
            bg={fillOf(notice().tone)}
            borderColor={TONE[notice().tone]}
          >
            <WindowFootRow data-touch-room="">
              <ConnectionMessageText>
                <PrimaryEmphasisBody>{notice().message}</PrimaryEmphasisBody>
                <Show when={notice().detail}> {notice().detail}</Show>
              </ConnectionMessageText>
              <Show when={notice().onRetry !== undefined}>
                <SmallOutlinedButton onClick={() => notice().onRetry?.()}>
                  Try again
                </SmallOutlinedButton>
              </Show>
            </WindowFootRow>
          </Surface>
        )}
      </Show>
    </WindowFootBox>
  </Portal>
);
