// ============================================
// ChoiceLine — Composite (Depth 4)
// Tags: shows:text, shows:button, does:select, does:drag, data:scalar, role:row
// Owns zero CSS files.
//
// One choice in DatedChoiceCards: its mark, its name, its quiet line, and edit
// and delete at the end. The whole line is one toggle button. Edit and delete
// stand on top of it, so a press on them, or between them, isn't a press on the
// line. Private to DatedChoiceCards.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { corner } from "../../internal/style/corner";
import { join } from "../../fn";
import { WholeDates } from "../../internal/WholeDates";
import { createButton } from "../Button";
import { createDivider } from "../Divider";
import { TightClusterRow, TightStack, createRow, createStack } from "../Layout";
import { FlushCardSurface, createSurface } from "../Surface";
import { TextSublabel, WrapSublabel, createText } from "../Text";
import { Tooltip } from "../Tooltip";
import { RowDeleteButton, TooltipIconButton } from "../TooltipIconButton";
import { ChoiceMark, EffectRoom } from "./DatedChoiceCardsParts";
import type { ChoiceMarkShape } from "./rules";
import type { ChoiceTarget, DatedChoice } from "./types";

/** It reaches past the heading on each side, so its padding takes no width from
 *  the name. */
const LineSurface = createSurface({
  padding: "none",
  radius: "sm",
  bg: "transparent",
  borderColor: "transparent",
  direction: "row",
  align: "center",
  gap: "xs",
  style: {
    position: "relative",
    padding: "var(--sui-space-1-5) var(--sui-space-2)",
    margin: "0 calc(-1 * var(--sui-space-1-5))",
  },
});
const MarkAndName = createRow({
  align: "start",
  gap: "xs",
  style: { flex: "1", "min-width": "0" },
});
/** The name over its quiet line. */
const ChoiceWords = createStack({ style: { flex: "1", "min-width": "0" } });
const ChoiceName = createText({
  variant: "body",
  color: "var(--sui-text-primary)",
  style: {
    // The height of the mark's slot.
    "line-height": "20px",
    "white-space": "normal",
    "overflow-wrap": "anywhere",
  },
});
/** The theme gives a vertical divider a margin, which pushes the halves apart. */
const SegmentLine = createDivider({
  orientation: "vertical",
  style: { margin: "0" },
});

/** The button that covers a line. The surface has a row inside, so the corners
 *  can't be inherited: they are the surface's 4px, less its border. */
const COVER = {
  position: "absolute",
  inset: "0",
  "z-index": "-1",
  padding: "0",
  "border-width": "0",
  "border-radius": `var(--sui-item-radius, ${corner(3)})`,
  "min-width": "0",
} as const;
const LineCover = createButton({
  variant: "ghost",
  size: "sm",
  class: "sui-btn--cover",
  style: COVER,
});
/** The one of a line that can't be pressed now. It takes the pointer and the
 *  keyboard, so its hint can be read, and it doesn't light up. */
const ClosedCover = createButton({
  variant: "ghost",
  size: "sm",
  class: "sui-btn--cover",
  style: { ...COVER, background: "transparent", cursor: "default" },
});

/** A pointer that only crosses the lines opens nothing. */
const ABOUT_DELAY = 400;

/** Why a line can't be pressed, under what there is to say about it. */
const withHint = (about: JSX.Element, hint: string): JSX.Element =>
  about ? (
    <TightStack>
      {about}
      <TextSublabel>{hint}</TextSublabel>
    </TightStack>
  ) : (
    hint
  );

const hintOf = (target: ChoiceTarget): string | undefined =>
  target.kind === "closed" ? target.hint : undefined;

export interface ChoiceLineProps {
  choice: DatedChoice;
  /** What it is, in one breath: its name, its start and its card. */
  words: string;
  shape: ChoiceMarkShape;
  /** The names of what goes out when it goes in. */
  replaces: readonly string[];
  target: ChoiceTarget;
  onPress: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export const ChoiceLine: Component<ChoiceLineProps> = (props) => {
  const isIn = () =>
    props.target.kind === "open" && props.target.chosen.has(props.choice.id);
  const notes = () => join(" · ", props.choice.notes ?? []);
  const pressWords = () =>
    props.replaces.length > 0
      ? `${props.words}. Replaces ${join(", ", props.replaces)}`
      : props.words;
  return (
    <LineSurface
      class="sui-delete-row"
      data-pass-through
      active={isIn()}
      draggable={attrValue(props.choice.drag ? true : undefined)}
      onDragStart={(e: DragEvent) => props.choice.drag?.onDragStart(e)}
      onDragEnd={(e: DragEvent) => props.choice.drag?.onDragEnd(e)}
    >
      <Show
        when={hintOf(props.target)}
        fallback={
          <Tooltip
            content={() => props.choice.about?.()}
            openDelay={ABOUT_DELAY}
            triggerAs={(trigger: object) => (
              <LineCover
                {...trigger}
                aria-pressed={attrValue(isIn())}
                aria-label={attrValue(pressWords())}
                onClick={() => props.onPress()}
              />
            )}
          >
            {null}
          </Tooltip>
        }
      >
        {(hint) => (
          <Tooltip
            content={() => withHint(props.choice.about?.(), hint())}
            triggerAs={(trigger: object) => (
              <ClosedCover
                {...trigger}
                aria-disabled="true"
                aria-label={attrValue(props.words)}
              />
            )}
          >
            {null}
          </Tooltip>
        )}
      </Show>
      <MarkAndName>
        <ChoiceMark shape={props.shape} filled={isIn()} />
        <ChoiceWords>
          <ChoiceName>{props.choice.name}</ChoiceName>
          <Show when={notes() !== "" || props.choice.effect}>
            <WrapSublabel>
              <WholeDates text={notes()} />
              <Show when={props.choice.effect}>
                {(effect) => (
                  <>
                    {notes() === "" ? "" : " · "}
                    <EffectRoom effect={effect()} />
                  </>
                )}
              </Show>
            </WrapSublabel>
          </Show>
        </ChoiceWords>
      </MarkAndName>
      <FlushCardSurface data-takes-pointer>
        <TightClusterRow>
          <Show when={props.choice.editable}>
            <TooltipIconButton
              icon="arrow-up-right"
              label={`Edit ${props.words}`}
              onClick={() => props.onEdit()}
            />
            <SegmentLine />
          </Show>
          <RowDeleteButton
            label={`Delete ${props.words}`}
            onClick={() => props.onDelete()}
          />
        </TightClusterRow>
      </FlushCardSurface>
    </LineSurface>
  );
};
