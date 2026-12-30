// ============================================
// DatedChoiceCards — Composite (Depth 5)
// Tags: shows:card, shows:date, shows:button, does:select, does:filter, does:expand, does:drag, data:grouped, role:panel
// Owns zero CSS files (composes curried Primitives, ChoiceLine and the private
// mark of DatedChoiceCardsParts, and the frame that ChoiceStacks has too).
//
// A card for each thing that has choices, with its choices by the day they start,
// under the bar of ChoiceStacks (ChoicePanel):
//
//   Options                         Press one to put it in
//   [▽ Filter    ]  Sort by [Start day ▾]  Per card [2 ▾]
//   ┌─────────────────────────────┐  ┌─────────────────────────────┐
//   │ Alex Reed                 🗑 │  │ Seat price                  │
//   │ 2027-01-01                  │  │ Always                      │
//   │  ◉ $150,000 a year   [↗ | 🗑]│  │  ☑ $27 a seat       [↗ | 🗑]│
//   │  ○ $160,000 a year   [↗ | 🗑]│  └─────────────────────────────┘
//   │                             │
//   │  ☐ New laptop        [↗ | 🗑]│
//   │ 12 more                     │
//   └─────────────────────────────┘
//
// A circle excludes another choice, which can be on another card. A square
// stands on its own. The page says what excludes what (`excludes`) and what is in
// (`target`). A press only calls `onPress`: the page puts the choice in, takes it
// out, or asks which one to keep. Two circles can be in at once, so this isn't a
// radio group, and each line is a toggle button.
//
// Nothing moves when a choice goes in or out. That includes a folded card: what
// it showed at the last press stays until the reader folds it.
//
// Data-only: every prop is call-site data, so there is no factory.
// ============================================
import { effectOn, attrValue } from "../../internal/solid-compat";
import { type Component, Show, createMemo } from "solid-js";
import { createSignal } from "../../internal/solid-compat";
import type { JSX } from "@solidjs/web";
import { filter, flatMap, map } from "../../fn";
import { EachById } from "../../internal/liveById";
import { SmallQuietButton } from "../Button";
import { ChoicePanel, NoChoices } from "../ChoiceStacks/ChoicePanel";
import { StacksRoom } from "../ChoiceStacks/ChoiceStacksParts";
import {
  Column,
  GrowBox,
  NarrowStack,
  SpacedStack,
  TightStack,
  TopSpreadRow,
  createStack,
} from "../Layout";
import { createGrid } from "../Layout/Grid";
import { CardSurface } from "../Surface";
import { TextLabel, TextSublabel } from "../Text";
import { RowDeleteButton } from "../TooltipIconButton";
import { ChoiceLine } from "./ChoiceLine";
import {
  type ChoiceBlock,
  blocksOf,
  choicesOf,
  exclusionsOf,
  foldedTo,
  replacedNames,
  showing,
  startWords,
} from "./rules";
import type { DatedChoiceCard, DatedChoiceCardsProps } from "./types";

/** The same columns as ChoiceStacks: three in a panel 730px wide. */
const CardColumns = createGrid({
  columns: "repeat(auto-fill, minmax(min(100%, 236px), 1fr))",
  gap: "sm",
});
/** The starts are clearly further apart than the blocks of one start (12px). */
const StartsStack = createStack({ style: { gap: "var(--sui-space-5)" } });

/** A start with its choices in blocks. */
interface StartView {
  readonly id: string;
  readonly heading: string;
  readonly blocks: readonly ChoiceBlock[];
}
/** A card as it is drawn. */
interface CardView {
  readonly id: string;
  readonly name: string;
  readonly total: number;
  readonly starts: readonly StartView[];
  /** The ids that are drawn now. */
  readonly shown: readonly string[];
  /** How many more there are to show, and how many "Show fewer" hides. */
  readonly fold: { readonly more: number; readonly fewer: number };
}

/** A block is known by its first choice. */
type KnownBlock = ChoiceBlock & { readonly id: string };
const withId = (block: ChoiceBlock): KnownBlock => ({
  ...block,
  id: block.choices[0]?.id ?? "",
});
const knownBlocks = (at: StartView): readonly KnownBlock[] =>
  map(withId, at.blocks);

const NONE: ReadonlySet<string> = new Set();
const idsIn = (starts: readonly StartView[]): readonly string[] =>
  flatMap(
    (at: StartView) =>
      flatMap(
        (block: ChoiceBlock) => map((choice) => choice.id, block.choices),
        at.blocks,
      ),
    starts,
  );
const narrowed = (
  starts: readonly StartView[],
  ids: ReadonlySet<string>,
): readonly StartView[] =>
  filter(
    (at: StartView) => at.blocks.length > 0,
    map(
      (at: StartView): StartView => ({
        ...at,
        blocks: showing(at.blocks, ids),
      }),
      starts,
    ),
  );

export const DatedChoiceCards = <SortId extends string = string>(
  props: DatedChoiceCardsProps<SortId>,
): JSX.Element => {
  const [unfolded, setUnfolded] = createSignal(NONE);
  /** What the cards showed at the last press. */
  const [held, setHeld] = createSignal(NONE);

  const all = createMemo(() => flatMap(choicesOf, props.cards));
  const exclusions = createMemo(() => exclusionsOf(all()));
  const nameOf = createMemo(
    () =>
      new Map(
        map((choice): [string, string] => [choice.id, choice.name], all()),
      ),
  );
  const chosen = () =>
    props.target.kind === "open" ? props.target.chosen : NONE;

  const viewOf = (card: DatedChoiceCard): CardView => {
    const every = map(
      (at): StartView => ({
        id: at.choices[0].id,
        heading: startWords(at.start),
        blocks: blocksOf(at.choices, exclusions()),
      }),
      card.starts,
    );
    const { only } = props;
    const open = only ? narrowed(every, only) : every;
    const ids = idsIn(open);
    const folded = foldedTo(
      ids,
      props.cardSize,
      (id) => chosen().has(id) || held().has(id),
    );
    const isUnfolded = unfolded().has(card.id);
    const shown = isUnfolded ? ids : folded;
    const rest = ids.length - folded.length;
    return {
      id: card.id,
      name: card.name,
      total: choicesOf(card).length,
      starts: narrowed(open, new Set(shown)),
      shown,
      fold: isUnfolded ? { more: 0, fewer: rest } : { more: rest, fewer: 0 },
    };
  };
  const views = createMemo(() =>
    filter((card: CardView) => card.shown.length > 0, map(viewOf, props.cards)),
  );

  // Another limit, or another state of the target, starts afresh.
  const kind = createMemo(() => props.target.kind);
  const limit = createMemo(() => props.cardSize);
  effectOn([kind, limit], () => setHeld(NONE), { defer: true });

  const press = (id: string) => {
    setHeld(new Set(flatMap((card: CardView) => card.shown, views())));
    props.onPress(id);
  };
  const turn = (card: CardView, button: HTMLElement) => {
    const isFolding = card.fold.fewer > 0;
    setUnfolded(
      (ids) =>
        new Set(
          isFolding
            ? filter((id) => id !== card.id, [...ids])
            : [...ids, card.id],
        ),
    );
    if (!isFolding) return;
    const inCard = new Set(card.shown);
    setHeld((ids) => new Set(filter((id) => !inCard.has(id), [...ids])));
    // The card got shorter above the button, which has the keyboard.
    button.scrollIntoView?.({ block: "nearest" });
  };

  const Card: Component<{ card: CardView }> = (its) => (
    <CardSurface>
      <NarrowStack>
        <TopSpreadRow class="sui-delete-row">
          <GrowBox>
            <TextLabel>{its.card.name}</TextLabel>
          </GrowBox>
          <Show when={its.card.total > 1}>
            <RowDeleteButton
              label={`Delete all ${its.card.total} of ${its.card.name}`}
              onClick={() => props.onDeleteAll(its.card.id)}
            />
          </Show>
        </TopSpreadRow>
        <StartsStack>
          <EachById each={its.card.starts}>
            {(at) => (
              <TightStack>
                <TextSublabel>{at().heading}</TextSublabel>
                <SpacedStack>
                  <EachById each={knownBlocks(at())}>
                    {(block) => (
                      <TightStack>
                        <EachById each={block().choices}>
                          {(choice) => (
                            <ChoiceLine
                              choice={choice()}
                              words={`${choice().name}, ${at().heading}, ${its.card.name}`}
                              shape={block().shape}
                              replaces={replacedNames(
                                choice().id,
                                chosen(),
                                exclusions(),
                                nameOf(),
                              )}
                              target={props.target}
                              onPress={() => press(choice().id)}
                              onEdit={() => props.onEdit(choice().id)}
                              onDelete={() => props.onDelete(choice().id)}
                            />
                          )}
                        </EachById>
                      </TightStack>
                    )}
                  </EachById>
                </SpacedStack>
              </TightStack>
            )}
          </EachById>
        </StartsStack>
        <Show when={its.card.fold.more + its.card.fold.fewer > 0}>
          <SmallQuietButton
            aria-expanded={attrValue(its.card.fold.fewer > 0)}
            aria-label={
              attrValue(its.card.fold.fewer > 0
                ? `Show fewer of ${its.card.name}`
                : `Show ${its.card.fold.more} more of ${its.card.name}`)
            }
            onClick={(e: MouseEvent & { currentTarget: HTMLElement }) =>
              turn(its.card, e.currentTarget)
            }
          >
            {its.card.fold.fewer > 0
              ? "Show fewer"
              : `${its.card.fold.more} more`}
          </SmallQuietButton>
        </Show>
      </NarrowStack>
    </CardSurface>
  );

  return (
    <ChoicePanel
      label={props.label}
      hint={props.hint}
      cardSize={props.cardSize}
      onCardSize={props.onCardSize}
      filter={props.filter}
      sort={props.sort}
      topKey={props.topKey}
    >
      <StacksRoom>
        <Show
          when={views().length > 0}
          fallback={<NoChoices empty={props.empty} />}
        >
          <CardColumns>
            <EachById each={views()}>
              {(card) => (
                // A box for each cell, so a card keeps its own height.
                <Column>
                  <Card card={card()} />
                </Column>
              )}
            </EachById>
          </CardColumns>
        </Show>
      </StacksRoom>
    </ChoicePanel>
  );
};
