// One value of a dated option card: its line, its mark, and its edit and delete.
import { type Component, Show } from "solid-js";
import {
  CardSelectButton,
  createButton,
} from "../../../../src/components/Button";
import { createDivider } from "../../../../src/components/Divider";
import { Dot } from "../../../../src/components/Dot";
import { Icon } from "../../../../src/components/Icon";
import {
  GrowBox,
  TightClusterRow,
  createBox,
  createRow,
} from "../../../../src/components/Layout";
import {
  FlushCardSurface,
  createSurface,
} from "../../../../src/components/Surface";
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
const MarkedValueRow = createRow({
  align: "start",
  gap: "xs",
  style: { flex: "1", "min-width": "0" },
});
const MARK_SLOT = {
  display: "flex",
  "align-items": "center",
  height: LINE,
  flex: "none",
} as const;
const MarkSlot = createBox({ style: MARK_SLOT });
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
const CircleOutline = createBox({
  style: { ...OUTLINE, "border-radius": "50%" },
});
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

export interface Actions {
  /** The open scenario, or undefined with none open. */
  readonly open: () => Scenario | undefined;
  readonly press: (
    option: DatedOption,
    at: OptionStart,
    subject: OptionSubject,
  ) => void;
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
      <RowDeleteButton
        label={`Delete ${props.what}`}
        onClick={props.onDelete}
      />
    </TightClusterRow>
  </FlushCardSurface>
);

/** A circle for a value that replaces another one, a square for any other. */
const ShapeMark: Component<{ kind: MarkKind; shown: boolean }> = (props) => (
  <MarkSlot aria-hidden="true">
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
  </MarkSlot>
);

export const ValueLineOf: Component<{
  option: DatedOption;
  at: OptionStart;
  subject: OptionSubject;
  actions: Actions;
}> = (props) => {
  const what = () => whatOf(props.option, props.at);
  const isIn = () =>
    props.actions.open()?.members.has(props.option.id) ?? false;
  /** The value that goes out when this one goes in. */
  const outgoing = () => {
    const members = props.actions.open()?.members;
    return members && !members.has(props.option.id)
      ? clashWith(props.option, props.at, members)
      : undefined;
  };
  const press = () =>
    props.actions.press(props.option, props.at, props.subject);
  const nameIn = (scenario: Scenario) => {
    const out = outgoing();
    return `${what()}, in ${scenario.name}${out ? `, replaces ${out.value}` : ""}`;
  };
  return (
    <ValueLine class="sui-delete-row" data-pass-through active={isIn()}>
      <Show
        when={props.actions.open()}
        fallback={
          <Tooltip
            content="Open a scenario to add this"
            triggerAs={(trigger: object) => (
              <ClosedCover
                {...trigger}
                aria-disabled="true"
                aria-label={what()}
              />
            )}
          >
            {null}
          </Tooltip>
        }
      >
        {(scenario) => (
          <CardSelectButton
            aria-pressed={isIn()}
            aria-label={nameIn(scenario())}
            onClick={press}
          />
        )}
      </Show>
      <MarkedValueRow>
        <ShapeMark
          kind={isReplaceable(props.option, props.at) ? "pick one" : "free"}
          shown={isIn()}
        />
        <GrowBox>
          <ValueText>{props.option.value}</ValueText>
        </GrowBox>
      </MarkedValueRow>
      <EditOrDelete
        what={what()}
        onEdit={() => props.actions.edit(what())}
        onDelete={() => props.actions.remove(props.option, what())}
      />
    </ValueLine>
  );
};
