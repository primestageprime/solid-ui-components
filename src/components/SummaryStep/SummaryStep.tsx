// ============================================
// SummaryStep — Composite (Depth 3)
// Tags: shows:card, shows:number, shows:text, does:layout, data:grouped, role:section
// Composes Card, Feedback, Layout, Placeholder, Surface and Text. Zero CSS.
//
// The last step of a flow: what it all comes to. A strip of metric cards, then
// a CardBucket for each group, then a note about what was left out. An
// AmountCard is one line of a bucket.
// ============================================
import { type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { StatusCard } from "../Card";
import { MutedEmptyState } from "../Feedback";
import {
  BaselineSpreadRow,
  ChipGrid,
  ContentStack,
  LooseCardGrid,
  TightStack,
} from "../Layout";
import { Placeholder } from "../Placeholder";
import { ContentSurface } from "../Surface";
import {
  DangerTitle,
  MonoMeta,
  MutedBody,
  SubsectionTitle,
  SuccessTitle,
  TextSublabel,
  WarningBody,
} from "../Text";

export interface SummaryStepProps {
  /** What the save does besides the lines below. */
  lead?: string;
  /** MetricCards. */
  metrics: JSX.Element;
  /** Shown in place of the buckets when there is none. */
  empty?: string;
  /** CardBuckets. */
  children: JSX.Element;
  /** What is not in the buckets. */
  leftOut: string;
}

export const SummaryStep: Component<SummaryStepProps> = (props) => (
  <ContentSurface>
    <Show when={props.lead}>
      <MutedBody>{props.lead}</MutedBody>
    </Show>
    <ChipGrid>{props.metrics}</ChipGrid>
    <ContentStack>
      <Show
        when={!props.empty}
        fallback={<MutedEmptyState message={props.empty ?? ""} />}
      >
        {props.children}
      </Show>
      <Placeholder multiline label={props.leftOut} />
    </ContentStack>
  </ContentSurface>
);

export interface CardBucketProps {
  title: string;
  /** The sum of the cards, in words. */
  total: string;
  /** AmountCards. */
  children: JSX.Element;
}

/** One group of cards under its title and its sum. */
export const CardBucket: Component<CardBucketProps> = (props) => (
  <ContentStack>
    <BaselineSpreadRow>
      <SubsectionTitle>{props.title}</SubsectionTitle>
      <MonoMeta>{props.total}</MonoMeta>
    </BaselineSpreadRow>
    <LooseCardGrid>{props.children}</LooseCardGrid>
  </ContentStack>
);

export interface AmountCardProps {
  name: string;
  /** A badge. */
  status: JSX.Element;
  description?: string;
  /** Where the line comes from. */
  reason?: string;
  /** The amount. `in` and `out` give it its colour; `none` is for words that
   *  say why there is no amount. */
  amount: { readonly words: string; readonly way: "in" | "out" | "none" };
  /** What to check before the save. */
  warning?: string;
  /** At the start and at the end of the last line. */
  foot?: string;
  count: string;
  onOpen: () => void;
}

const Amount: Component<AmountCardProps["amount"]> = (props) => (
  <Show
    when={props.way !== "none"}
    fallback={<MutedBody>{props.words}</MutedBody>}
  >
    <Show
      when={props.way === "in"}
      fallback={<DangerTitle>{props.words}</DangerTitle>}
    >
      <SuccessTitle>{props.words}</SuccessTitle>
    </Show>
  </Show>
);

/** One line of a bucket: what it is and what it comes to. A click opens it. */
export const AmountCard: Component<AmountCardProps> = (props) => (
  <StatusCard
    name={props.name}
    status={props.status}
    description={props.description}
    claimedBy={
      <Show when={props.foot}>
        <TextSublabel>{props.foot}</TextSublabel>
      </Show>
    }
    estimate={<TextSublabel>{props.count}</TextSublabel>}
    onSelect={() => props.onOpen()}
  >
    <TightStack>
      <Show when={props.reason}>
        <TextSublabel>{props.reason}</TextSublabel>
      </Show>
      <Amount {...props.amount} />
      <Show when={props.warning}>
        <WarningBody>{props.warning}</WarningBody>
      </Show>
    </TightStack>
  </StatusCard>
);
