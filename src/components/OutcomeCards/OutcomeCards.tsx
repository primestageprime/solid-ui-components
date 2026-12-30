// ============================================
// OutcomeCards — Composite (Depth 3)
// Tags: shows:card, shows:sparkline, shows:money, shows:badge, does:hover, does:select, data:list, role:section
// Owns zero CSS files and zero inline style={} (STYLE_GUIDE Layout Purity —
// composes curried Primitives only).
//
// A card for each forecast, side by side in columns. A card is one column wide,
// also when it is alone, and a full row wraps. Each card shows where its cash goes:
//
//   ┌────────────────────────────────────────┐
//   │ ● Busy summer      [Primary] [Solvent] │
//   │ +$23.2k/mo        ╱╲╱‾           $708k │
//   └────────────────────────────────────────┘
//
// A forecast that didn't come out says "No result" and lists its reasons. One
// that is on its way says "Loading". Neither shows a figure. A card keeps its
// size when its figures arrive; the reasons make a card taller.
//
// A reader picks up to two cards to compare. `place` says which side a card is
// on. While a card holds a place, the cards without one fade. A hover, or the
// keyboard, reports the card so that the page can try it on its chart: the page
// gives that card a `place` with `held: false`.
//
// The state badge is always on the line where the place badge comes, so a card
// keeps its size when it gets a place.
//
// Data-only: every prop is call-site data, so there is no factory.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, For, Match, Show, Switch } from "solid-js";
import { some } from "../../fn";
import type { DropTarget } from "../../hooks/createDragTransfer";
import { EachById } from "../../internal/liveById";
import { ScenarioGlyph, SmStatusBadge } from "../Badge";
import { EntityCard } from "../EntityCard";
import {
  ClusterRow,
  FlagLineRow,
  GrowBox,
  HugClusterRow,
  LooseFillCardGrid,
  NarrowStack,
} from "../Layout";
import { TextLabel, WrapSublabel } from "../Text";
import { TrendSparkline, trendOf } from "../TrendSparkline";
import { cardMoney, cardMonthly } from "./cardMoney";
import { PairPlaceBadge } from "./pairPlace";
import { type OutcomePlace, isHeld, sideOf } from "./place";

interface OutcomeBase {
  readonly id: string;
  readonly name: string;
  /** The colour that identifies it on the page (any CSS colour). */
  readonly color: string;
  /** Whether it is selected. `"selected"` is one of any number. A side is one of
   *  a pair, and shows its badge; `held` is false while it is only tried. */
  readonly place?: OutcomePlace;
  /** Lets the card take a drop: `drag.target({ takes, onDrop })`. */
  readonly drop?: DropTarget;
}

/** A forecast with its figures. */
export interface OutcomeFigures extends OutcomeBase {
  readonly kind: "figures";
  /** Its balance on each day, in cents, oldest first. The last is shown. */
  readonly balancesCents: readonly number[];
  /** Its net change a month, in cents. */
  readonly monthlyCents: number;
  /** The day its cash runs out ("2027-03-04"), or `null` when it stays
   *  solvent. A day as text, so a time zone can't move it. */
  readonly runsOut: string | null;
  /** The id of the calculation its figures came from. The card carries it as
   *  `data-fold-id`, so a test can prove that a page reads one calculation. */
  readonly foldId?: string;
}

/** A forecast that didn't come out. */
export interface OutcomeFailed extends OutcomeBase {
  readonly kind: "failed";
  /** Why, one sentence for each reason. The card shows them all. */
  readonly reasons: readonly string[];
}

/** A forecast that is on its way. */
export interface OutcomeLoading extends OutcomeBase {
  readonly kind: "loading";
}

/** One forecast: its figures, why it has none, or on its way. */
export type Outcome = OutcomeFigures | OutcomeFailed | OutcomeLoading;

export interface OutcomeCardsProps {
  outcomes: readonly Outcome[];
  /** A press on a card, by the pointer or by Enter or Space. */
  onPress: (id: string) => void;
  /** The card under the pointer or with the keyboard, and `null` on leaving. */
  onHover?: (id: string | null) => void;
  /** The card to light, such as the one whose name is under the pointer on a
   *  chart (`CashflowCompareCard`'s `onLit`). A faded one comes to full strength. */
  litId?: string | null;
}

const figuresOf = (outcome: Outcome): OutcomeFigures | undefined =>
  outcome.kind === "figures" ? outcome : undefined;

const State: Component<{ outcome: Outcome }> = (props) => (
  <Switch>
    <Match when={props.outcome.kind === "failed"}>
      <SmStatusBadge variant="violation">No result</SmStatusBadge>
    </Match>
    <Match when={props.outcome.kind === "loading"}>
      <SmStatusBadge variant="pending">Loading</SmStatusBadge>
    </Match>
    <Match when={figuresOf(props.outcome)?.runsOut}>
      {(day) => (
        <SmStatusBadge variant="warning">{`Out ${day()}`}</SmStatusBadge>
      )}
    </Match>
    <Match when={figuresOf(props.outcome)}>
      <SmStatusBadge variant="compliant">Solvent</SmStatusBadge>
    </Match>
  </Switch>
);

const Trend: Component<{ cents: readonly number[] }> = (props) => (
  <TrendSparkline
    values={[...props.cents]}
    trend={trendOf(props.cents[0] ?? 0, props.cents.at(-1) ?? 0)}
    width={90}
    height={20}
  />
);

const Reasons: Component<{ outcome: OutcomeFailed }> = (props) => (
  <NarrowStack>
    <For each={props.outcome.reasons}>
      {(reason) => <WrapSublabel>{reason}</WrapSublabel>}
    </For>
  </NarrowStack>
);

const OutcomeCard: Component<{
  outcome: Outcome;
  muted: boolean;
  lit: boolean;
  onPress: () => void;
}> = (props) => {
  const figures = () => figuresOf(props.outcome);
  const failed = () =>
    props.outcome.kind === "failed" ? props.outcome : undefined;
  return (
    <EntityCard
      identifier={
        <ClusterRow>
          <ScenarioGlyph
            color={props.outcome.color}
            shape="circle"
            filled={props.outcome.place !== undefined}
          />
          <TextLabel>{props.outcome.name}</TextLabel>
        </ClusterRow>
      }
      status={
        <HugClusterRow>
          <Show when={sideOf(props.outcome.place)}>
            {(place) => (
              <PairPlaceBadge place={place().side} held={place().held} />
            )}
          </Show>
          <State outcome={props.outcome} />
        </HugClusterRow>
      }
      detail={
        <Show when={failed()}>
          {(outcome) => <Reasons outcome={outcome()} />}
        </Show>
      }
      timing={
        <Show when={!failed()}>
          {/* The sparkline's height, so a card keeps its size when its
              figures arrive. */}
          <FlagLineRow>
            {/* A fragment: a bare string from a Show never changes. */}
            <Show when={figures()}>
              {(f) => <>{cardMonthly(f().monthlyCents)}</>}
            </Show>
          </FlagLineRow>
        </Show>
      }
      progress={
        <Show when={figures()}>
          {(f) => <Trend cents={f().balancesCents} />}
        </Show>
      }
      counts={
        <Show when={figures()}>
          {(f) => <>{cardMoney(f().balancesCents.at(-1) ?? 0)}</>}
        </Show>
      }
      selected={isHeld(props.outcome.place)}
      muted={props.muted}
      lit={props.lit}
      drop={props.outcome.drop}
      onClick={props.onPress}
    />
  );
};

export const OutcomeCards: Component<OutcomeCardsProps> = (props) => {
  const comparing = () => some((o: Outcome) => isHeld(o.place), props.outcomes);
  return (
    <LooseFillCardGrid>
      {/* By id, so a card keeps the keyboard when the page passes a new list. */}
      <EachById each={props.outcomes}>
        {(outcome) => (
          <GrowBox
            data-fold-id={attrValue(figuresOf(outcome())?.foldId)}
            onMouseEnter={() => props.onHover?.(outcome().id)}
            onMouseLeave={() => props.onHover?.(null)}
            onFocusIn={() => props.onHover?.(outcome().id)}
            onFocusOut={() => props.onHover?.(null)}
          >
            <OutcomeCard
              outcome={outcome()}
              muted={
                comparing() &&
                outcome().place === undefined &&
                // Its reasons must stay easy to read.
                outcome().kind !== "failed"
              }
              lit={props.litId === outcome().id}
              onPress={() => props.onPress(outcome().id)}
            />
          </GrowBox>
        )}
      </EachById>
    </LooseFillCardGrid>
  );
};
