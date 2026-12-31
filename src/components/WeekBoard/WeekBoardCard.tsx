// ============================================
// WeekBoardCard — Composed (Depth 2), internal to WeekBoard
// Tags: shows:card, shows:status, does:click, does:toggle, does:dismiss, data:scalar, role:cell
// One 26px card: status, project, title, always in that order from the same
// left edge, then a remove button. Styled by WeekBoard.css, which shows the
// project's name and the status word only when the CARD is wide enough; the
// icons and the order never change (Peter's sketch, 2026-12-02: "status,
// project, name"; "Have the slipped icon be a ~").
//
// The status icon is also the mark-done button where the block allows it. The
// title is the card's main button; the two others are its neighbours.
//
// The × shows on hover, on keyboard focus inside the card, and while the card
// is selected by a tap. It lies over the end of the title, which never shifts (Peter,
// 2026-12-02: "SUI-wide rule: a remove × shows only on hover").
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, Match, Show, Switch } from "solid-js";
import { Icon, type IconName } from "../Icon";
import type { BoardCardState, BoardStatus, BoardTick } from "./boardCell";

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
  status: BoardStatus;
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

const STATUS_WORD = {
  slipped: "Slipped",
  done: "Done",
  planned: "Planned",
  progress: "In progress",
} as const;

const TICK = "M3 8.5 6.5 12 13 4";
const RING = "M13.5 8a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z";

/** 16px glyphs with the project icons' stroke. Half a disc is work under way. */
const StatusGlyph: Component<{ status: BoardStatus }> = (props) => (
  <svg viewBox="0 0 16 16" aria-hidden="true" data-glyph={attrValue(props.status)}>
    <Switch>
      <Match when={props.status === "slipped"}>
        <path d="M2.5 9.6c1.6-3.7 3.7-3.7 5.5-1.6s3.9 2.1 5.5-1.6" />
      </Match>
      <Match when={props.status === "done"}>
        <path d={TICK} />
      </Match>
      <Match when={props.status === "planned"}>
        <path d={RING} />
      </Match>
      <Match when={props.status === "progress"}>
        <path d={RING} />
        <path d="M8 2.5a5.5 5.5 0 0 0 0 11z" fill="currentColor" />
      </Match>
    </Switch>
  </svg>
);

export const WeekBoardCard: Component<WeekBoardCardProps> = (props) => {
  const word = () => STATUS_WORD[props.status];
  const said = () =>
    `${props.where}: ${props.card.tag}, ${props.card.title}, ${word().toLowerCase()}`;
  const act = () => (props.tick === "unmeet" ? "Undo done" : "Mark done");
  const Words = () => (
    <>
      <span class="sui-week-board__status-word">{word()}</span>
      <span
        class={["sui-week-board__tag", { "sui-week-board__tag--icon": !!props.card.icon }]}
        title={props.card.tag}
      >
        <Show when={props.card.icon}>
          {(name) => <Icon name={name()} size="xs" aria-hidden="true" />}
        </Show>
        <span class="sui-week-board__tag-name">{props.card.tag}</span>
      </span>
      <span class="sui-week-board__title">{props.card.title}</span>
    </>
  );
  return (
    <div
      class="sui-week-board__card"
      data-state={attrValue(props.card.state)}
      data-selected={attrValue(props.selected ? "" : undefined)}
      data-dimmed={attrValue(props.card.dimmed ? "" : undefined)}
      data-grab={attrValue(props.onGrab ? "" : undefined)}
      data-dragging={attrValue(props.dragging ? "" : undefined)}
      onPointerDown={(e) => {
        const on = e.target as Element;
        if (!on.closest(".sui-week-board__tick, .sui-week-board__remove"))
          props.onGrab?.(e);
      }}
    >
      <Show
        when={props.tick && props.onTick}
        fallback={
          <span class="sui-week-board__status" title={word()}>
            <StatusGlyph status={props.status} />
          </span>
        }
      >
        <button
          type="button"
          class="sui-week-board__status sui-week-board__tick"
          aria-label={`${act()}: ${said()}`}
          title={`${word()} · ${act()}`}
          onClick={() => props.onTick?.()}
        >
          <StatusGlyph status={props.status} />
          <Show when={props.tick === "meet"}>
            <svg viewBox="0 0 16 16" aria-hidden="true" data-glyph="hint">
              <path d={TICK} />
            </svg>
          </Show>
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
          aria-label={attrValue(said())}
          aria-describedby={attrValue(props.describedBy)}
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
