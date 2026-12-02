// ============================================
// WeekBoardCard — Composed (Depth 2), internal to WeekBoard
// Tags: shows:card, shows:status, does:click, does:toggle, does:dismiss, data:scalar, role:cell
// One 26px card: a round tick, the tag, the title and a remove button. Styled
// by WeekBoard.css. The title is the card's main button; the tick and the × are
// its neighbours, never inside it.
//
// The × shows on hover, on keyboard focus inside the card, and while the card
// is selected by a tap. It keeps its space, so the title never shifts (Peter,
// 2026-12-02: "SUI-wide rule: a remove × shows only on hover").
// ============================================
import { type Component, Show } from "solid-js";
import { Icon, type IconName } from "../Icon";
import type { BoardCardState, BoardTick } from "./boardCell";

export interface WeekBoardCardData {
  readonly id: string;
  /** The project or client, shown as a small tag. */
  readonly tag: string;
  readonly title: string;
  readonly state: BoardCardState;
  readonly icon?: IconName;
  /** Faded, e.g. because a filter picked another project. */
  readonly dimmed?: boolean;
}

export interface WeekBoardCardProps {
  card: WeekBoardCardData;
  /** "Peter, Wednesday morning": said before the card's own words. */
  where: string;
  tick: BoardTick;
  onTick?: () => void;
  onRemove?: () => void;
  /** Press on the title. Absent: the title is text. */
  onPress?: (e: MouseEvent) => void;
  selected: boolean;
  /** Start dragging the card. Never from its tick or ×. */
  onGrab?: (e: PointerEvent) => void;
  dragging?: boolean;
  describedBy?: string;
}

const STATE_WORD = { planned: "", met: ", met", slipped: ", slipped" } as const;

export const WeekBoardCard: Component<WeekBoardCardProps> = (props) => {
  const said = () =>
    `${props.where}: ${props.card.tag}, ${props.card.title}${STATE_WORD[props.card.state]}`;
  const slipped = () => props.card.state === "slipped";
  const Words = () => (
    <>
      <Show
        when={!slipped()}
        fallback={<span class="sui-week-board__slip">Slipped</span>}
      >
        <span
          class="sui-week-board__tag"
          classList={{ "sui-week-board__tag--icon": !!props.card.icon }}
          title={props.card.tag}
        >
          <Show when={props.card.icon}>
            {(name) => <Icon name={name()} size="xs" aria-hidden="true" />}
          </Show>
          <span class="sui-week-board__tag-name">{props.card.tag}</span>
        </span>
      </Show>
      <span class="sui-week-board__title">{props.card.title}</span>
    </>
  );
  return (
    <div
      class="sui-week-board__card"
      data-state={props.card.state}
      data-selected={props.selected ? "" : undefined}
      data-dimmed={props.card.dimmed ? "" : undefined}
      data-grab={props.onGrab ? "" : undefined}
      data-dragging={props.dragging ? "" : undefined}
      onPointerDown={(e) => {
        const on = e.target as Element;
        if (!on.closest(".sui-week-board__tick, .sui-week-board__remove"))
          props.onGrab?.(e);
      }}
    >
      <Show when={props.tick && props.onTick}>
        <button
          type="button"
          class="sui-week-board__tick"
          aria-label={
            props.tick === "unmeet"
              ? `Undo met: ${said()}`
              : `Mark met: ${said()}`
          }
          title={props.tick === "unmeet" ? "Undo met" : "Mark met"}
          onClick={() => props.onTick?.()}
        >
          <svg viewBox="0 0 10 10" aria-hidden="true">
            <path d="M2 5.2l2 2L8 3" />
          </svg>
        </button>
      </Show>
      <Show
        when={props.onPress}
        fallback={
          <span class="sui-week-board__main">
            <span class="sui-week-board__sr">{said()}</span>
            <span class="sui-week-board__words" aria-hidden="true">
              <Words />
            </span>
          </span>
        }
      >
        <button
          type="button"
          class="sui-week-board__main"
          aria-label={said()}
          aria-describedby={props.describedBy}
          onClick={(e) => props.onPress?.(e)}
        >
          <span class="sui-week-board__words">
            <Words />
          </span>
        </button>
      </Show>
      <Show when={props.onRemove && props.card.state === "planned"}>
        <button
          type="button"
          class="sui-week-board__remove"
          aria-label={`Remove: ${said()}`}
          title="Remove"
          onClick={() => props.onRemove?.()}
        >
          <svg viewBox="0 0 10 10" aria-hidden="true">
            <path d="M2 2l6 6M8 2L2 8" />
          </svg>
        </button>
      </Show>
    </div>
  );
};
