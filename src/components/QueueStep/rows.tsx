// ============================================
// QueueStep rows — Composites (Depth 2)
// Tags: shows:text, shows:kbd, shows:count, does:view, does:truncate, data:scalar, role:row
// Zero CSS. The rows of a QueueStep's queue. The queue draws the selection, so
// a row has no border of its own.
// ============================================
import { type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { EllipsisText } from "../DataDisplay";
import { Kbd } from "../Kbd";
import { GrowBox, SpreadRow, TightClusterRow, TightStack } from "../Layout";
import { CountText, TextLabel, TextSublabel } from "../Text";

/** A name on one line, cut with an ellipsis, and the reason under it. */
const NameAndReason: Component<{ name: string; reason?: string }> = (props) => {
  const name = () => (
    <EllipsisText tooltip={props.name}>
      <TextLabel>{props.name}</TextLabel>
    </EllipsisText>
  );
  return (
    <Show when={props.reason} fallback={name()}>
      <TightStack>
        {name()}
        <TextSublabel>{props.reason}</TextSublabel>
      </TightStack>
    </Show>
  );
};

export interface QueueGroupRowProps {
  /** The key that puts the open payment in this group. */
  hotkey?: string;
  name: string;
  /** Why the group is there. */
  reason?: string;
  count: string;
}

/** A group in the queue: its key, its name and how many payments it has. */
export const QueueGroupRow: Component<QueueGroupRowProps> = (props) => (
  <SpreadRow>
    <TightClusterRow>
      <Show when={props.hotkey}>
        <Kbd>{props.hotkey ?? ""}</Kbd>
      </Show>
      <NameAndReason name={props.name} reason={props.reason} />
    </TightClusterRow>
    <CountText>{props.count}</CountText>
  </SpreadRow>
);

export interface QueuePaymentRowProps {
  name: string;
  /** Why the payment is where it is. */
  reason?: string;
  /** At the end of the first line: a mark or an action. */
  end?: JSX.Element;
  /** What became of an earlier payment like this. It keeps all its words. */
  history?: string;
  /** One line, cut with an ellipsis. */
  category?: string;
  /** A date cell. */
  date: JSX.Element;
  amount: string;
}

/** A payment in the queue. The date and the amount have a line of their own, so
 *  a long name never cuts the amount. */
export const QueuePaymentRow: Component<QueuePaymentRowProps> = (props) => (
  <TightStack>
    <SpreadRow>
      <GrowBox>
        <NameAndReason name={props.name} reason={props.reason} />
      </GrowBox>
      {props.end}
    </SpreadRow>
    <Show when={props.history}>
      <TextSublabel>{props.history}</TextSublabel>
    </Show>
    <Show when={props.category}>
      <EllipsisText tooltip={props.category ?? ""}>
        <TextSublabel>{props.category}</TextSublabel>
      </EllipsisText>
    </Show>
    <SpreadRow>
      {props.date}
      <TextSublabel>{props.amount}</TextSublabel>
    </SpreadRow>
  </TightStack>
);
