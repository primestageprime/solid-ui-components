// ============================================
// QueueStep detail — Composites (Depth 2)
// Tags: shows:card, shows:text, shows:money, does:view, data:scalar, role:container
// Zero CSS. The open payment of a QueueStep, and all the payments of one entry.
// ============================================
import { type Component, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { CardSurface } from "../Surface";
import { TightClusterRow, TightStack } from "../Layout";
import { MutedBody, TextSublabel, TextTitle, TextValue } from "../Text";

export interface PaymentToPlaceProps {
  /** A date cell. */
  date: JSX.Element;
  account: string;
  category: string;
  /** What is odd about the payment: a chip. */
  mark?: JSX.Element;
  name: string;
  amount: string;
  /** What else is known, a line for each. */
  notes: readonly string[];
  /** HotkeyButtons and buttons. */
  actions: JSX.Element;
  /** An OpenedCombobox, while the person picks a group. */
  picker?: JSX.Element;
}

/** One payment on a card, what a person can do with it, and the picker. */
export const PaymentToPlace: Component<PaymentToPlaceProps> = (props) => (
  <TightStack>
    <CardSurface>
      <TightStack>
        <TightClusterRow>
          {props.date}
          <TextSublabel>{props.account}</TextSublabel>
          <TextSublabel>{props.category}</TextSublabel>
          {props.mark}
        </TightClusterRow>
        <TextTitle>{props.name}</TextTitle>
        <TextValue>{props.amount}</TextValue>
        <For each={props.notes}>{(note) => <MutedBody>{note}</MutedBody>}</For>
      </TightStack>
    </CardSurface>
    <TightClusterRow>{props.actions}</TightClusterRow>
    {props.picker}
  </TightStack>
);

export interface QueueEntriesProps {
  title?: string;
  /** A table with a row for each payment. */
  children: JSX.Element;
}

/** All the payments of one entry of the queue. */
export const QueueEntries: Component<QueueEntriesProps> = (props) => (
  <TightStack>
    <Show when={props.title}>
      <TextTitle>{props.title}</TextTitle>
    </Show>
    {props.children}
  </TightStack>
);
