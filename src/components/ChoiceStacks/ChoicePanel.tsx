// ============================================
// ChoicePanel — Composite (Depth 4)
// Tags: shows:header, does:filter, does:sort, does:scroll, data:grouped, role:panel
// Owns zero CSS files (composes the private marks of ChoiceStacksParts).
//
// The frame around cards of choices: what they are, a hint, the filter, the sort
// and how many a card shows. These lines stay while the cards scroll. Shared by
// ChoiceStacks and DatedChoiceCards, so both look the same. The package does not
// export it.
// ============================================
import { effectOn } from "../../internal/solid-compat";
import { ownedRef } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { find, map } from "../../fn";
import { MutedEmptyState } from "../Feedback";
import { FilterBox } from "../FilterBox";
import { ClusterRow, GrowBox, HugClusterRow, SpreadRow } from "../Layout";
import { Picker } from "../Picker";
import { SectionLabel } from "../Section";
import { TextSublabel } from "../Text";
import {
  StacksBar,
  StacksFrame,
  StacksTop,
  StacksWords,
} from "./ChoiceStacksParts";
import { type ChoicePanelData, STACK_CARD_SIZES } from "./types";

const CARD_SIZES = map(
  (size) => ({ id: String(size), label: String(size), size }),
  STACK_CARD_SIZES,
);

const scrollerOf = (el: Element): Element | null => {
  const up = el.parentElement;
  if (up === null || /auto|scroll/.test(getComputedStyle(up).overflowY))
    return up;
  return scrollerOf(up);
};

/** What stands in the place of the cards when no choice is left. */
export const NoChoices: Component<{
  empty: ChoicePanelData<string>["empty"];
}> = (props) => (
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

export const ChoicePanel = <SortId extends string>(
  props: Omit<ChoicePanelData<SortId>, "empty"> & {
    /** Stands in the place of the label, such as Back and an open group. */
    heading?: JSX.Element;
    /** The line with the filter and the sort. */
    toolsRef?: (el: HTMLElement) => void;
    onKeyDown?: (e: KeyboardEvent & { currentTarget: HTMLElement }) => void;
    children: JSX.Element;
  },
): JSX.Element => {
  let top!: HTMLElement;
  effectOn(() => props.topKey,
      () => scrollerOf(top)?.scrollTo?.({ top: 0 }),
      { defer: true },
    );
  return (
    <StacksFrame onKeyDown={(e) => props.onKeyDown?.(e)}>
      <StacksTop
        ref={ownedRef((el) => {
          top = el;
        })}
      >
        <StacksBar>
          <SpreadRow>
            <GrowBox>
              {props.heading ?? <SectionLabel>{props.label}</SectionLabel>}
            </GrowBox>
            <StacksWords>
              <TextSublabel>{props.hint}</TextSublabel>
            </StacksWords>
          </SpreadRow>
        </StacksBar>
        <ClusterRow ref={ownedRef((el: HTMLElement) => props.toolsRef?.(el))}>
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
      {props.children}
    </StacksFrame>
  );
};
