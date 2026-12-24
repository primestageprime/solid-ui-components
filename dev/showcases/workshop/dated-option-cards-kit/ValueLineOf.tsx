// One value of a dated option card: its line, its mark, and its edit and delete.
import { type Component, Show } from "solid-js";
import { Dynamic } from "solid-js/web";
import { CardSelectButton, createButton } from "../../../../src/components/Button";
import { createDivider } from "../../../../src/components/Divider";
import { Dot } from "../../../../src/components/Dot";
import { Icon } from "../../../../src/components/Icon";
import {
  GrowBox,
  TightClusterRow,
  createBox,
  createRow,
} from "../../../../src/components/Layout";
import { FlushCardSurface, createSurface } from "../../../../src/components/Surface";
import { createText } from "../../../../src/components/Text";
import { Tooltip } from "../../../../src/components/Tooltip";
import {
  RowDeleteButton,
  TooltipIconButton,
} from "../../../../src/components/TooltipIconButton";
import {
  type DatedOption,
  type OptionStart,
  type OptionSubject,
  type Scenario,
  clashWith,
  isReplaceable,
  whatOf,
} from "../dated-option-cards.model";

/** VerticalDivider gets a margin from the theme, which pushes the halves apart. */
const SegmentLine = createDivider({
  orientation: "vertical",
  style: { margin: "0" },
});
/** The line of a value's text, and of the check mark beside it. */
const LINE = "20px";
/** A value: the prominent text of the card, under the quiet heading of its day. */
const ValueText = createText({
  variant: "body",
  color: "var(--sui-text-primary)",
  style: {
    "line-height": LINE,
    "white-space": "normal",
    "overflow-wrap": "anywhere",
  },
});
/** The check mark and the value start on one line, also when the value wraps. */
const MARKED_VALUE = { flex: "1", "min-width": "0" } as const;
const MarkedValueRow = createRow({
  align: "start",
  gap: "xs",
  style: MARKED_VALUE,
});
/** The same row, for a value that the one under the pointer would replace. */
const FadedMarkedValueRow = createRow({
  align: "start",
  gap: "xs",
  style: { ...MARKED_VALUE, opacity: "0.5" },
});
const MARK_SLOT = {
  display: "flex",
  "align-items": "center",
  height: LINE,
  flex: "none",
} as const;
const ShownMarkSlot = createBox({ style: MARK_SLOT });
const HiddenMarkSlot = createBox({
  style: { ...MARK_SLOT, visibility: "hidden" },
});
type MarkKind = "pick one" | "free";
const OUTLINE = {
  display: "flex",
  "align-items": "center",
  "justify-content": "center",
  width: "14px",
  height: "14px",
  border: "1.5px solid currentColor",
  color: "var(--sui-text-secondary)",
} as const;
const CircleOutline = createBox({ style: { ...OUTLINE, "border-radius": "50%" } });
const SquareOutline = createBox({
  style: { ...OUTLINE, "border-radius": "var(--sui-space-0-5)" },
});
/** The line of a value: clear, or in the theme's selected tint when `active`. */
const ValueLine = createSurface({
  padding: "none",
  radius: "sm",
  bg: "transparent",
  borderColor: "transparent",
  direction: "row",
  align: "center",
  gap: "xs",
  // It reaches past the day on each side, so the padding takes no text width.
  style: {
    position: "relative",
    padding: "var(--sui-space-1-5) var(--sui-space-2)",
    margin: "0 calc(-1 * var(--sui-space-1-5))",
  },
});

/** The cover of a value that can't be pressed now. It takes the pointer and the
 *  keyboard, so its hint can be read, and it doesn't light up. */
const ClosedCover = createButton({
  variant: "ghost",
  size: "sm",
  class: "sui-btn--cover",
  style: {
    position: "absolute",
    inset: "0",
    "z-index": "-1",
    padding: "0",
    "border-width": "0",
    "border-radius": "inherit",
    "min-width": "0",
    background: "transparent",
    cursor: "default",
  },
});

/** How a card shows which values replace each other: not at all ("now"), by the
 *  shape of the mark ("shapes"), or when the pointer is on one ("hover"). */
export type Look = "now" | "shapes" | "hover";
/** The value under the pointer or the focus, and the one that it would replace. */
export interface Aim {
  readonly id: string;
  readonly replaces: string;
}

export interface Actions {
  readonly look: () => Look;
  /** The value that fades, because the one under the pointer would replace it. */
  readonly fadingId: () => string | undefined;
  readonly aim: (at: Aim | undefined) => void;
  /** The open scenario, or undefined with none open. */
  readonly open: () => Scenario | undefined;
  readonly press: (option: DatedOption, at: OptionStart, subject: OptionSubject) => void;
  readonly edit: (what: string) => void;
  readonly remove: (option: DatedOption, what: string) => void;
  readonly removeAll: (subject: OptionSubject) => void;
}

const EditOrDelete: Component<{
  what: string;
  onEdit: () => void;
  onDelete: () => void;
}> = (props) => (
  // It takes the pointer, so a press on its line doesn't reach the toggle.
  <FlushCardSurface data-takes-pointer>
    <TightClusterRow>
      <TooltipIconButton
        icon="arrow-up-right"
        label={`Edit ${props.what}`}
        onClick={props.onEdit}
      />
      <SegmentLine />
      <RowDeleteButton label={`Delete ${props.what}`} onClick={props.onDelete} />
    </TightClusterRow>
  </FlushCardSurface>
);

/** The room of the check mark is there also when the value is out. */
const CheckMark: Component<{ shown: boolean }> = (props) => (
  <Show
    when={props.shown}
    fallback={
      <HiddenMarkSlot>
        <Icon name="check" size="sm" />
      </HiddenMarkSlot>
    }
  >
    <ShownMarkSlot>
      <Icon name="check" size="sm" />
    </ShownMarkSlot>
  </Show>
);

/** A circle for a value that replaces another one, a square for any other. */
const ShapeMark: Component<{ kind: MarkKind; shown: boolean }> = (props) => (
  <ShownMarkSlot aria-hidden="true">
    <Show
      when={props.kind === "pick one"}
      fallback={
        <SquareOutline>
          <Show when={props.shown}>
            <Icon name="check" size="xs" />
          </Show>
        </SquareOutline>
      }
    >
      <CircleOutline>
        <Show when={props.shown}>
          <Dot color="currentColor" />
        </Show>
      </CircleOutline>
    </Show>
  </ShownMarkSlot>
);

export const ValueLineOf: Component<{
  option: DatedOption;
  at: OptionStart;
  subject: OptionSubject;
  actions: Actions;
}> = (props) => {
  const what = () => whatOf(props.option, props.at);
  const isIn = () => props.actions.open()?.members.has(props.option.id) ?? false;
  const isFading = () => props.actions.fadingId() === props.option.id;
  /** The value that goes out when this one goes in. */
  const outgoing = () => {
    const members = props.actions.open()?.members;
    return members && !members.has(props.option.id)
      ? clashWith(props.option, props.at, members)
      : undefined;
  };
  const press = () => props.actions.press(props.option, props.at, props.subject);
  const nameIn = (scenario: Scenario) => {
    const out = props.actions.look() === "shapes" ? outgoing() : undefined;
    return `${what()}, in ${scenario.name}${out ? `, replaces ${out.value}` : ""}`;
  };
  const aim = (isOver: boolean) => {
    const out = isOver ? outgoing() : undefined;
    props.actions.aim(out && { id: props.option.id, replaces: out.id });
  };
  return (
    <ValueLine
      class="sui-delete-row"
      data-pass-through
      active={isIn() && !isFading()}
    >
      <Show
        when={props.actions.open()}
        fallback={
          <Tooltip
            content="Open a scenario to add this"
            triggerAs={(trigger: object) => (
              <ClosedCover {...trigger} aria-disabled="true" aria-label={what()} />
            )}
          >
            {null}
          </Tooltip>
        }
      >
        {(scenario) => (
          <Show
            when={props.actions.look() === "hover"}
            fallback={
              <CardSelectButton
                aria-pressed={isIn()}
                aria-label={nameIn(scenario())}
                onClick={press}
              />
            }
          >
            <Tooltip
              content={() => `Replaces ${outgoing()?.value ?? ""}`}
              disabled={!outgoing()}
              // Beside the line: above or below, it covers the value that fades.
              placement="right"
              ignoreSafeArea
              onOpenChange={aim}
              triggerAs={(trigger: object) => (
                // The cover keeps its own class, so it lights up as before.
                <CardSelectButton
                  {...trigger}
                  class="sui-btn--cover"
                  aria-pressed={isIn()}
                  aria-label={nameIn(scenario())}
                  onClick={press}
                />
              )}
            >
              {null}
            </Tooltip>
          </Show>
        )}
      </Show>
      <Dynamic component={isFading() ? FadedMarkedValueRow : MarkedValueRow}>
        <Show
          when={props.actions.look() === "shapes"}
          fallback={<CheckMark shown={isIn()} />}
        >
          <ShapeMark
            kind={isReplaceable(props.option, props.at) ? "pick one" : "free"}
            shown={isIn()}
          />
        </Show>
        <GrowBox>
          <ValueText>{props.option.value}</ValueText>
        </GrowBox>
      </Dynamic>
      <EditOrDelete
        what={what()}
        onEdit={() => props.actions.edit(what())}
        onDelete={() => props.actions.remove(props.option, what())}
      />
    </ValueLine>
  );
};
