// ============================================
// DialName — a MutationDial's name. Composite (Depth 2), private to
// MutationDial; lowercase so it is not a component entry. Split out of
// dial.tsx (2026-12-02) to keep that file under 500 lines.
//
// The name is a TOGGLE when the row lets the dial join the selection
// (`onSelect`), a COMMAND when the consumer gives `nameAction`, and plain
// text otherwise. Wrapped (`nameWrap`) it runs to two lines and shows whole
// in a Tooltip; otherwise one line, shortened to its 88px (fitName.ts).
// ============================================
import { attrValue, onMount } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import { createSignal } from "../../internal/solid-compat";
import { type JSX, Dynamic } from "@solidjs/web";
import { PressableLabelButton } from "../Button";
import {
  AnonymousDialNameLabel,
  DialNameLabel,
  StruckNameText,
  WrapDialNameLabel,
} from "../Text";
import { Tooltip } from "../Tooltip";
import type { MutationDialProps } from "./dialProps";
import { fitName, measurerFor } from "./fitName";

export interface DialNameProps {
  /** The dial's own props. */
  dial: MutationDialProps;
  /** The entity is removed: the name is struck. */
  removed: boolean;
  /** The dial's column, to read the name's font from once painted. */
  column: () => HTMLElement | undefined;
}

export const DialName: Component<DialNameProps> = (props) => {
  const P = props.dial;
  /**
   * The name: a toggle when the row lets this dial join the selection, plain
   * text when it does not (a group's aggregate dial).
   */
  /** The header font, read once the column is in the page. */
  const [font, setFont] = createSignal<string | null>(null);
    // Read the font from this column's name once it is painted, else from any
  // dial name (they share one font). Read at mount alone, the name was not
  // found, the font stayed null and no name was ever shortened.
  onMount(() => {
    requestAnimationFrame(() => {
      const el = props.column()?.querySelector("[data-dial-name]") ?? document.querySelector("[data-dial-name]");
      // Build the font from its longhands: Chrome answers "" for the `font`
      // shorthand when a longhand it cannot express is set (tabular figures),
      // and canvas then measures in its 10px default, so every name "fits".
      // A column unmounted before its first frame (a card collapsed at once)
      // has a name that is no longer in the page, and nothing to measure.
      if (el?.isConnected) {
        const cs = getComputedStyle(el);
        setFont(`${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`);
      }
    });
  });
  /**
   * The name shortened to fit its 88px (fitName.ts): a person's name drops to
   * initials before it is cut. A role label is not a person's name, so it is
   * never initialled ("r. × 3", owner): it is left whole and `DialNameLabel`
   * cuts it with "…".
   */
  const shown = (): string => {
    const f = font();
    const measure = f === null ? null : measurerFor(f);
    const pressable = P.onSelect !== undefined || P.nameAction !== undefined;
    const room = 88 - (pressable ? 8 : 0);
    if (measure === null) return P.entity.label;
    const isRole =
      P.headerAction !== undefined ||
      P.edgeAction !== undefined ||
      P.nameAction !== undefined ||
      (P.note !== undefined && P.note !== "");
    return isRole ? P.entity.label : fitName(P.entity.label, room, measure);
  };

  /**
   * The text, struck when the entity is removed: 1px, muted, 3px past each end
   * of every line (`StruckNameText`, the payroll change marks, owner
   * 2026-12-03). A toggle name is struck the same way: its button keeps
   * `data-struck` and drops its own line-through (Button.css).
   */
  const text = (value: string): JSX.Element => (
    <Show when={props.removed} fallback={value}>
      <StruckNameText data-name-strike="">{value}</StruckNameText>
    </Show>
  );

  /**
   * The name's text. Wrapped (`nameWrap`), it runs to two lines and shows
   * whole in a Tooltip; otherwise one line, cut with "…", whole in `title`.
   */
  const nameLabel = (): JSX.Element => (
    <Show
      when={P.nameWrap === true}
      fallback={
        <Dynamic
          component={
            P.nameTone === "anonymous"
              ? AnonymousDialNameLabel
              : DialNameLabel
          }
          data-dial-name=""
          title={P.entity.label}
        >
          {text(shown())}
        </Dynamic>
      }
    >
      <Tooltip content={P.entity.label} triggerAs="span">
        <WrapDialNameLabel data-dial-name="">
          {text(P.entity.label)}
        </WrapDialNameLabel>
      </Tooltip>
    </Show>
  );

  const plainName = (): JSX.Element => nameLabel();
  /** The name as a command: the same button, without the toggle's state. */
  const commandName = (): JSX.Element => (
    <Show when={P.nameAction} fallback={plainName()}>
      {(action) => (
        <PressableLabelButton
          aria-label={attrValue(action().label)}
          aria-haspopup="dialog"
          title={action().label}
          onClick={() => action().act()}
        >
          {plainName()}
        </PressableLabelButton>
      )}
    </Show>
  );

  return (
    <Show when={P.onSelect} fallback={commandName()}>
      {(onSelect) => (
        <PressableLabelButton
          active={P.selected}
          aria-pressed={attrValue(P.selected)}
          data-struck={attrValue(props.removed ? "" : undefined)}
          onClick={() => onSelect()()}
        >
          {nameLabel()}
        </PressableLabelButton>
      )}
    </Show>
  );
};
