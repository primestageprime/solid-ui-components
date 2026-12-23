// ============================================
// OutcomeCards — Composite (Depth 3)
// Tags: shows:card, shows:sparkline, shows:money, shows:badge, does:hover, does:select, data:list, role:section
// Owns zero CSS files and zero inline style={} (STYLE_GUIDE Layout Purity —
// composes curried Primitives only).
//
// A card for each forecast, side by side, in a row that fills the width and
// wraps when it is full. Each card shows where its cash goes:
//
//   ┌──────────────────────────────┐
//   │ ● Busy summer      [Primary] │
//   │ [Solvent]   ╱╲╱‾      $1.2M  │
//   └──────────────────────────────┘
//
// A reader picks up to two cards to compare. `place` says which side a card is
// on. While a card holds a place, the cards without one fade. A hover, or the
// keyboard, reports the card so that the page can try it on its chart: the page
// gives that card a `place` with `held: false`.
//
// The place badge has a line of fixed height, so a card keeps its size when it
// gets a place.
//
// Data-only: every prop is call-site data, so there is no factory.
// ============================================
import { type Component, For, Show } from "solid-js";
import { some } from "../../fn";
import type { DropTarget } from "../../hooks/createDragTransfer";
import { formatCompactCurrency } from "../../internal/format/number";
import { ScenarioGlyph, SmStatusBadge } from "../Badge";
import { EntityCard } from "../EntityCard";
import { ClusterRow, FlagLineRow, GrowBox, LooseCardGrid } from "../Layout";
import { formatIsoDateRange } from "../ShortDateRange/formatShortDateRange";
import { TrendSparkline, trendOf } from "../TrendSparkline";
import { type PairPlace, PairPlaceBadge } from "./pairPlace";

/** One forecast. */
export interface Outcome {
  readonly id: string;
  readonly name: string;
  /** The colour that identifies it on the page (any CSS colour). */
  readonly color: string;
  /** Its balance on each day, in cents, oldest first. The last is shown. */
  readonly balancesCents: readonly number[];
  /** The day its cash runs out, or `null` when it stays solvent. */
  readonly runsOut: Date | null;
  /** Its side of the comparison. `held` is false while it is only tried. */
  readonly place?: { readonly side: PairPlace; readonly held: boolean };
  /** Lets the card take a drop: `drag.target({ takes, onDrop })`. */
  readonly drop?: DropTarget;
}

export interface OutcomeCardsProps {
  outcomes: readonly Outcome[];
  /** A press on a card, by the pointer or by Enter or Space. */
  onPress: (id: string) => void;
  /** The card under the pointer or with the keyboard, and `null` on leaving. */
  onHover?: (id: string | null) => void;
}

const Health: Component<{ runsOut: Date | null }> = (props) => (
  <Show
    when={props.runsOut}
    fallback={<SmStatusBadge variant="compliant">Solvent</SmStatusBadge>}
  >
    {(day) => (
      <SmStatusBadge variant="warning">
        {`Out ${formatIsoDateRange(day(), day())}`}
      </SmStatusBadge>
    )}
  </Show>
);

const OutcomeCard: Component<{
  outcome: Outcome;
  muted: boolean;
  onPress: () => void;
}> = (props) => {
  const first = () => props.outcome.balancesCents[0] ?? 0;
  const last = () => props.outcome.balancesCents.at(-1) ?? 0;
  return (
    <EntityCard
      identifier={
        <ClusterRow>
          <ScenarioGlyph
            color={props.outcome.color}
            shape="circle"
            filled={props.outcome.place !== undefined}
          />
          {props.outcome.name}
        </ClusterRow>
      }
      status={
        <FlagLineRow>
          <Show when={props.outcome.place}>
            {(place) => (
              <PairPlaceBadge place={place().side} held={place().held} />
            )}
          </Show>
        </FlagLineRow>
      }
      timing={<Health runsOut={props.outcome.runsOut} />}
      progress={
        <TrendSparkline
          values={[...props.outcome.balancesCents]}
          trend={trendOf(first(), last())}
          width={90}
          height={20}
        />
      }
      counts={formatCompactCurrency(last() / 100)}
      selected={props.outcome.place?.held === true}
      muted={props.muted}
      drop={props.outcome.drop}
      onClick={props.onPress}
    />
  );
};

export const OutcomeCards: Component<OutcomeCardsProps> = (props) => {
  const comparing = () =>
    some((o: Outcome) => o.place?.held === true, props.outcomes);
  return (
    <LooseCardGrid>
      <For each={props.outcomes}>
        {(outcome) => (
          <GrowBox
            onMouseEnter={() => props.onHover?.(outcome.id)}
            onMouseLeave={() => props.onHover?.(null)}
            onFocusIn={() => props.onHover?.(outcome.id)}
            onFocusOut={() => props.onHover?.(null)}
          >
            <OutcomeCard
              outcome={outcome}
              muted={comparing() && outcome.place === undefined}
              onPress={() => props.onPress(outcome.id)}
            />
          </GrowBox>
        )}
      </For>
    </LooseCardGrid>
  );
};
