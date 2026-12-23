// ============================================
// ChoiceStacks — Composite (Depth 4)
// Tags: shows:card, shows:grid, shows:button, does:select, does:expand, does:filter, does:sort, does:drag, data:grouped, role:panel
// Owns zero CSS files and zero inline style={} (STYLE_GUIDE Layout Purity —
// composes curried Primitives and the private marks of ChoiceStacksParts).
//
// Everything a reader can put into the thing they build, as a card for each
// group. A group with few choices shows them all. One with many is a stack:
//
//   Options                         Press one to put it in
//   [▽ Filter    ]  Sort by [Start day ▾]  Per card [2 ▾]
//   ┌──────────────────┐ ┌──────────────────┐
//   │ Truck rental     │ │ Acme      2 of 7 │┐
//   │ Rent a truck   + │ │ Price up 5%      ││
//   └──────────────────┘ │ Price up 9%      ││
//                        └──────────────────┘│
//                         └──────────────────┘
//
// A press on a stack opens it in place, with a card for each choice. Back or
// Escape closes it, and the keyboard returns to the stack. The first two lines
// stay while the cards scroll, and keep their height at every level.
//
// With `onCardSize`, the reader picks how many choices a card shows. Another
// number leaves an open stack open.
//
// The page filters and sorts. It passes the choices to show, and `total` says
// how many there are. The same cards in a new order slide to their places, and
// the keyboard stays on its card.
//
// Data-only: every prop is call-site data, so there is no factory.
// ============================================
import {
  type Component,
  type JSX,
  Match,
  Show,
  Switch,
  createComputed,
  createEffect,
  createMemo,
  createSignal,
  on,
} from "solid-js";
import { every, filter, find, flatMap, map } from "../../fn";
import { EachById } from "../../internal/liveById";
import { EntityCard } from "../EntityCard";
import { MutedEmptyState } from "../Feedback";
import { FilterBox } from "../FilterBox";
import {
  ClusterRow,
  GrowBox,
  HugClusterRow,
  NarrowStack,
  SpreadRow,
} from "../Layout";
import { createGrid } from "../Layout/Grid";
import { Picker } from "../Picker";
import { SectionLabel } from "../Section";
import { TextSublabel } from "../Text";
import { TooltipIconButton } from "../TooltipIconButton";
import { ChoiceOption } from "./ChoiceOption";
import {
  ChoiceCardFrame,
  ChoiceCardHead,
  ChoiceStackFrame,
  OpenedStack,
  StacksBar,
  StacksFrame,
  StacksHere,
  StacksRoom,
  StacksTop,
  StacksWords,
} from "./ChoiceStacksParts";
import {
  cardOf,
  copyCards,
  copyPanel,
  expand,
  shrink,
  slide,
  spotsOf,
} from "./expand";
import { faceOf, matchWords, selectedIn, stackWords } from "./stackWords";
import {
  type ChoiceStackGroup,
  type ChoiceStacksProps,
  STACK_CARD_SIZES,
  type StackedChoice,
} from "./types";

/** SUI's other card grids start at 280px, which gives this panel two columns.
 *  236px gives it three. */
const OptionGrid = createGrid({
  columns: "repeat(auto-fill, minmax(min(100%, 236px), 1fr))",
  gap: "sm",
});

const CARD_SIZES = map(
  (size) => ({ id: String(size), label: String(size), size }),
  STACK_CARD_SIZES,
);

/** A stack shows this many of its choices, or fewer when a card does. */
const FACE_SIZE = 2;

const Stack: Component<{
  group: ChoiceStackGroup;
  size: number;
  onOpen: () => void;
}> = (props) => (
  <ChoiceStackFrame
    id={props.group.id}
    label={`Open ${props.group.name}: ${stackWords(props.group)}`}
    onOpen={props.onOpen}
  >
    <ChoiceCardHead
      name={props.group.name}
      count={stackWords(props.group)}
      hasSome={selectedIn(props.group.choices) > 0}
    >
      <TextSublabel>{props.group.note}</TextSublabel>
    </ChoiceCardHead>
    <EachById each={faceOf(props.group.choices, props.size)}>
      {(choice) => (
        <EntityCard
          identifier={choice().name}
          selected={choice().selected}
          timing={choice().source}
          counts={choice().effect}
        />
      )}
    </EachById>
  </ChoiceStackFrame>
);

const GroupCard: Component<{ group: ChoiceStackGroup }> = (props) => (
  <ChoiceCardFrame id={props.group.id}>
    <ChoiceCardHead name={props.group.name} count={matchWords(props.group)}>
      <TextSublabel>{props.group.note}</TextSublabel>
    </ChoiceCardHead>
    <EachById each={props.group.choices}>
      {(choice) => <ChoiceOption choice={choice()} />}
    </EachById>
  </ChoiceCardFrame>
);

const OpenedChoices: Component<{ choices: readonly StackedChoice[] }> = (
  props,
) => (
  <OptionGrid>
    <EachById each={props.choices}>
      {(choice) => (
        <ChoiceCardFrame id={choice().id}>
          <ChoiceOption choice={choice()} />
        </ChoiceCardFrame>
      )}
    </EachById>
  </OptionGrid>
);

const scrollerOf = (el: Element): Element | null => {
  const up = el.parentElement;
  if (up === null || /auto|scroll/.test(getComputedStyle(up).overflowY))
    return up;
  return scrollerOf(up);
};

const FOCUSABLE = 'button:not(:disabled), [role="button"]';

const isSameOrder = (a: readonly string[], b: readonly string[]): boolean =>
  a.length === b.length && every((id, i) => id === b[i], a);

const isReordered = (a: readonly string[], b: readonly string[]): boolean => {
  const before = new Set(a);
  return a.length === b.length && every((id) => before.has(id), b);
};

export const ChoiceStacks = <SortId extends string = string>(
  props: ChoiceStacksProps<SortId>,
): JSX.Element => {
  const [openId, setOpenId] = createSignal<string | null>(null);
  const open = createMemo(() =>
    find((group) => group.id === openId(), props.groups),
  );
  const groups = createMemo(() =>
    filter((group) => group.choices.length > 0, props.groups),
  );
  const isEmpty = () => (open()?.choices ?? groups()).length === 0;
  let top!: HTMLElement;
  let tools!: HTMLElement;
  let back: HTMLElement | undefined;
  let room!: HTMLElement;
  let layer!: HTMLElement;

  const cards = (): readonly HTMLElement[] => [
    ...room.querySelectorAll<HTMLElement>("[data-choice-card]"),
  ];
  const panel = () =>
    room.querySelector<HTMLElement>(".sui-choice-stacks__opened");

  const enter = (id: string) => {
    layer.replaceChildren();
    const was = copyCards(cards());
    setOpenId(id);
    back?.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });
    const opened = panel();
    if (opened) expand(was, id, layer, opened);
  };

  // Back lands on the stack it came from, so its place in the list isn't lost.
  // While it was open, a filter can have made it a card, or left nothing of it.
  const leave = () => {
    layer.replaceChildren();
    const id = openId();
    const was = copyPanel(panel());
    setOpenId(null);
    const card = cardOf(id, cards());
    const next = card?.matches("button")
      ? card
      : (card?.querySelector<HTMLElement>(FOCUSABLE) ??
        tools.querySelector<HTMLElement>("input"));
    next?.focus({ preventScroll: true });
    if (!card) return;
    card.scrollIntoView?.({ block: "nearest" });
    shrink(was, card, layer);
  };

  // The page took the open group away.
  createEffect(() => {
    if (openId() !== null && !open()) setOpenId(null);
  });

  // The same cards in a new order slide to their places. A move in the page
  // takes the keyboard off its card, so it is put back.
  // `order` holds every id: a choice inside a group's card can move as well.
  const order = createMemo(
    () => {
      const group = open();
      if (group) return map((choice) => choice.id, group.choices);
      return flatMap(
        (each) => [each.id, ...map((choice) => choice.id, each.choices)],
        groups(),
      );
    },
    [],
    { equals: isSameOrder },
  );
  let before: {
    readonly spots: ReturnType<typeof spotsOf>;
    readonly focused: Element | null;
  } | null = null;
  createComputed(
    on(order, (now, last) => {
      before =
        last !== undefined && isReordered(last, now)
          ? { spots: spotsOf(cards()), focused: document.activeElement }
          : null;
    }),
  );
  createEffect(
    on(
      order,
      () => {
        if (before === null) return;
        const { spots, focused } = before;
        if (
          focused instanceof HTMLElement &&
          focused.isConnected &&
          focused !== document.activeElement
        )
          focused.focus({ preventScroll: true });
        slide(spots, cards());
      },
      { defer: true },
    ),
  );

  createEffect(
    on(
      () => props.topKey,
      () => scrollerOf(top)?.scrollTo?.({ top: 0 }),
      { defer: true },
    ),
  );

  /** Escape closes the group, but not from the filter and the sort: there it
   *  closes a list. The sort's list is outside the frame in the page. */
  const onKeyDown = (e: KeyboardEvent & { currentTarget: HTMLElement }) => {
    const from = e.target as Node;
    if (e.key !== "Escape" || !open() || tools.contains(from)) return;
    if (e.currentTarget.contains(from)) leave();
  };

  const Empty: Component = () => (
    <MutedEmptyState
      message={props.empty.message}
      actions={
        props.empty.action && [
          {
            label: props.empty.action.label,
            onPress: props.empty.action.onClick,
          },
        ]
      }
    />
  );

  return (
    <StacksFrame onKeyDown={onKeyDown}>
      <StacksTop
        ref={(el) => {
          top = el;
        }}
      >
        <StacksBar>
          <SpreadRow>
            <GrowBox>
              <Show
                when={open()}
                fallback={<SectionLabel>{props.label}</SectionLabel>}
              >
                {(group) => (
                  <ClusterRow>
                    <HugClusterRow
                      ref={(el: HTMLElement) => {
                        back = el;
                      }}
                    >
                      <TooltipIconButton
                        icon="chevron-left"
                        label={`Back to all of ${props.label}`}
                        onClick={leave}
                      />
                    </HugClusterRow>
                    <StacksHere name={group().name}>
                      <TextSublabel>{group().note}</TextSublabel>
                    </StacksHere>
                  </ClusterRow>
                )}
              </Show>
            </GrowBox>
            <StacksWords>
              <TextSublabel>{props.hint}</TextSublabel>
            </StacksWords>
          </SpreadRow>
        </StacksBar>
        <ClusterRow
          ref={(el: HTMLElement) => {
            tools = el;
          }}
        >
          <GrowBox>
            <FilterBox {...props.filter} />
          </GrowBox>
          <HugClusterRow>
            <StacksWords>
              <TextSublabel>Sort by</TextSublabel>
            </StacksWords>
            <Picker
              label="Sort by"
              options={props.sort.options}
              picked={props.sort.picked}
              onPick={props.sort.onPick}
            />
          </HugClusterRow>
          <Show when={props.onCardSize}>
            {(onCardSize) => (
              <HugClusterRow>
                <StacksWords>
                  <TextSublabel>Per card</TextSublabel>
                </StacksWords>
                <Picker
                  label="Options per card"
                  options={CARD_SIZES}
                  picked={String(props.cardSize)}
                  onPick={(id) => {
                    const picked = find((each) => each.id === id, CARD_SIZES);
                    if (picked) onCardSize()(picked.size);
                  }}
                />
              </HugClusterRow>
            )}
          </Show>
        </ClusterRow>
      </StacksTop>
      <StacksRoom
        ref={(el) => {
          room = el;
        }}
        layerRef={(el) => {
          layer = el;
        }}
      >
        <Show
          when={open()}
          fallback={
            <Show when={!isEmpty()} fallback={<Empty />}>
              <OptionGrid>
                <EachById each={groups()}>
                  {(group) => (
                    <Switch fallback={<GroupCard group={group()} />}>
                      <Match when={group().choices.length > props.cardSize}>
                        <Stack
                          group={group()}
                          size={Math.min(FACE_SIZE, props.cardSize)}
                          onOpen={() => enter(group().id)}
                        />
                      </Match>
                    </Switch>
                  )}
                </EachById>
              </OptionGrid>
            </Show>
          }
        >
          {(group) => (
            <OpenedStack>
              <NarrowStack>
                <Show when={!isEmpty()} fallback={<Empty />}>
                  <OpenedChoices choices={group().choices} />
                </Show>
              </NarrowStack>
            </OpenedStack>
          )}
        </Show>
      </StacksRoom>
    </StacksFrame>
  );
};
