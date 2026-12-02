// ============================================
// MutationDial — ONE entity's column. Composite (Depth 2), public: MutationSliders
// draws one per entity, and a consumer composes its own card from it.
// Tags: shows:field, shows:number, shows:diff, does:drag, does:edit
//
// ZERO CSS AND ZERO INTRINSIC ELEMENTS, as of 2026-09-17 (Peter's axiom: no
// component above Depth 1 contains anything but existing SUI components — no
// raw elements, no CSS, no third-party primitives). Everything this file used
// to draw by hand now comes from a component that owns it:
//
//   • the dial itself      → `MarkedSlider` (Depth 1, owns MarkedSlider.css,
//                            owns the Kobalte root and the SVG overlay)
//   • the name toggle      → `PressableLabelButton` + `DialNameLabel`, on a
//                            `NameSlotRow` with any `headerAction` after it
//   • the count slot       → `CountSlotBox` around the consumer's `subheader`
//   • the readouts         → the muted lines (`EllipsisMonoMeta` /
//                            `ReservedEllipsisMonoMeta`) ABOVE the amount
//                            (`EllipsisMonoValue`, or `SliderField` to type)
//   • the footer           → `RoundIconButton` / `ReservedRoundIconButton`
//                            + `Icon`
//   • the edge chevron     → the consumer's `edgeAction` (`EdgeRoundButton`)
//   • the column           → `DialStack` (128px, stated: no text widens it)
//
// THE COLUMN, TOP TO BOTTOM (the payroll role-card mockup approved
// 2026-11-30, applied in place 2026-12-01): the name with an icon after it,
// the 28px count slot, the dial, the muted lines ("3 × $72K" over "$216K"),
// the amount you press to type (warning colour when off range), the flag
// line, then round Reset and Remove buttons.
//
// Lowercase filename ON PURPOSE, the same disposition as geometry.ts and
// BandRail/bands.tsx: `isEntryPath` in scripts/render-coverage.mjs matches any
// PascalCase `.tsx` under src/components/, so a `MutationDial.tsx` here would
// register as a separate component owing its own showcase and catalog entry.
// It IS exported (MutationSliders/index.ts, since Adlai 2026-11-26): its
// showcase and its COMPONENTS.md entry live with MutationSliders'.
//
// WHAT THIS OWNS: one entity's column — which words go in the two readouts,
// which of the two actions the one footer slot is offering, and the fact that
// the name is a toggle. It FORMATS: the consumer's `format` is applied here,
// and the Primitive below is handed finished strings, because a unit is not a
// Primitive's business.
//
// WHAT IT DOES NOT OWN: the row. Paging, selection, pinning and the shared
// domain all belong to the composite above, because each of them is a fact
// about the OTHER dials. This component is told whether it is selected; it
// never decides that, and it never sees its siblings.
//
// THE MOVE SEAM. `MarkedSlider` reports an intermediate value through
// `onChange` and a committed one through `onChangeEnd`, and this file passes
// both up unchanged so the pin fan-out stays in ONE place: a pinned dial must
// move its peers instead of itself, and that decision cannot be made here
// without this component knowing the row.
// ============================================
import {
  type Component,
  type JSX,
  Index,
  Show,
  createSignal,
  onMount,
} from "solid-js";
import { Dynamic } from "solid-js/web";
import {
  ColumnToggleButton,
  GlyphSlotGhostButton,
  PressableLabelButton,
  ReservedGlyphSlotButton,
} from "../Button";
import { Icon } from "../Icon";
import {
  AmountSlotRow,
  CountSlotBox,
  DialEmptyBox,
  DialFigureStack,
  DialMathStack,
  DialStack,
  FillDialStack,
  FillRuledDialStack,
  FlagLineRow,
  HiddenSlotBox,
  ShownSlotBox,
  NameSlotRow,
  TallNameSlotRow,
  RuledDialStack,
} from "../Layout";
import { MarkedSlider } from "../MarkedSlider";
import { SliderField } from "../Slider";
import {
  type DialGeometry,
  dialGeometry,
} from "../MarkedSlider/geometry";
import {
  AnonymousDialNameLabel,
  DialEmptyText,
  DialMathText,
  DialNameLabel,
  EllipsisMonoMeta,
  EllipsisMonoValue,
  ReservedDialMathText,
  ReservedEllipsisMonoMeta,
  WrapDialNameLabel,
} from "../Text";
import { Tooltip } from "../Tooltip";
import { DialFooter } from "./dialFooter";
import { fitName, measurerFor } from "./fitName";
import type { MutationDialProps } from "./dialProps";
import { type DialReadouts, readoutsOf } from "./readouts";

export type { MutationDialProps } from "./dialProps";

/**
 * The placeholder an empty text slot carries.
 *
 * A non-breaking space, not an empty string: an empty inline box collapses to
 * zero height and takes the row with it, which is the shift this exists to
 * prevent. `ReservedMonoMeta` hides it; the character keeps the line.
 */
const NBSP = " ";

/**
 * The link affordance — the Icon set's `link` (Peter approved it 2026-09-24,
 * replacing the interim text chain). A function, not a const, so the hidden
 * placeholder and the live button each get their own node.
 */
const linkMark = (): JSX.Element => <Icon name="link" size="sm" />;

/**
 * One entity's column: its name, its dial, its two readouts and its one footer
 * slot.
 */
export const MutationDial: Component<MutationDialProps> = (props) => {
  /**
   * The slider's own measured height, used in place of `height` when the
   * column FILLS its card: the dial then takes what the column leaves.
   */
  const [measured, setMeasured] = createSignal<number | null>(null);
  const height = (): number => {
    const own = measured();
    return props.fill === true && own !== null ? own : props.height;
  };
  const dial = (): DialGeometry =>
    dialGeometry(props.domain, props.entity, height());

  /**
   * Every figure this column prints, decided in readouts.ts so each mode
   * prints as a table: the line under the dial, the muted one beneath it, and
   * the two labels on the drawing.
   */
  const readouts = (): DialReadouts =>
    readoutsOf(props.readout ?? "stacked", dial(), props.format, props.labels);
  /** The required line: what this entity will be. */
  const futureReadout = (): string => readouts().value;
  /**
   * The big figure: the consumer's `amount` when it gives one (a role's
   * total, heads × pay), else the value itself. The thumb's hover text and
   * the delta stay per unit.
   */
  const amount = (): string => props.amount ?? futureReadout();
  /** The muted line beneath it, or `""` when there is nothing to say. */
  const priorReadout = (): string => {
    const meta = readouts().meta;
    const footnote = props.footnote;
    if (footnote === undefined) return meta;
    return meta === "" ? footnote : `${meta} · ${footnote}`;
  };
  /** The muted lines above the amount: at least one, so the line holds. */
  const mutedLines = (): readonly string[] => priorReadout().split("\n");

  /**
   * Whether the pointer is over the column or focus is inside it — the two
   * ways a reader can be "at" this dial, and the two that reveal its link
   * button. Focus counts so the keyboard can reach a button the mouse finds by
   * hovering: the slot sits right after the name, so tabbing onto the name
   * reveals the link and the next Tab lands on it.
   */
  const [hovered, setHovered] = createSignal(false);
  const [focused, setFocused] = createSignal(false);
  /** A linked dial always shows its link — it is the group's visible mark. */
  const showLink = (): boolean =>
    props.linked === true || hovered() || focused();

  /** Whether there is anything for Reset to undo. */
  const changed = (): boolean =>
    props.changed ??
    (dial().isNew || dial().clampedOld !== dial().clampedValue);

  /**
   * The name: a toggle when the row lets this dial join the selection, plain
   * text when it does not (a group's aggregate dial).
   */
  /** The header font, read once the column is in the page. */
  const [font, setFont] = createSignal<string | null>(null);
  let column: HTMLElement | undefined;
  // Read the font from this column's name once it is painted, else from any
  // dial name (they share one font). Read at mount alone, the name was not
  // found, the font stayed null and no name was ever shortened.
  onMount(() => {
    requestAnimationFrame(() => {
      const el = column?.querySelector("[data-dial-name]") ?? document.querySelector("[data-dial-name]");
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
    const pressable = props.onSelect !== undefined || props.nameAction !== undefined;
    const room = 88 - (pressable ? 8 : 0);
    if (measure === null) return props.entity.label;
    const isRole =
      props.headerAction !== undefined ||
      props.edgeAction !== undefined ||
      props.nameAction !== undefined ||
      (props.note !== undefined && props.note !== "");
    return isRole ? props.entity.label : fitName(props.entity.label, room, measure);
  };

  /**
   * The name's text. Wrapped (`nameWrap`), it runs to two lines and shows
   * whole in a Tooltip; otherwise one line, cut with "…", whole in `title`.
   */
  const nameLabel = (): JSX.Element => (
    <Show
      when={props.nameWrap === true}
      fallback={
        <Dynamic
          component={
            props.nameTone === "anonymous"
              ? AnonymousDialNameLabel
              : DialNameLabel
          }
          data-dial-name=""
          title={props.entity.label}
        >
          {shown()}
        </Dynamic>
      }
    >
      <Tooltip content={props.entity.label} triggerAs="span">
        <WrapDialNameLabel data-dial-name="">
          {props.entity.label}
        </WrapDialNameLabel>
      </Tooltip>
    </Show>
  );

  const plainName = (): JSX.Element => nameLabel();
  /** The name as a command: the same button, without the toggle's state. */
  const commandName = (): JSX.Element => (
    <Show when={props.nameAction} fallback={plainName()}>
      {(action) => (
        <PressableLabelButton
          aria-label={action().label}
          aria-haspopup="dialog"
          title={action().label}
          onClick={() => action().act()}
        >
          {plainName()}
        </PressableLabelButton>
      )}
    </Show>
  );

  const name = (): JSX.Element => (
    <Show when={props.onSelect} fallback={commandName()}>
      {(onSelect) => (
        <PressableLabelButton
          active={props.selected}
          aria-pressed={props.selected}
          data-struck={dial().removed ? "" : undefined}
          onClick={() => onSelect()()}
        >
          {nameLabel()}
        </PressableLabelButton>
      )}
    </Show>
  );

  return (
    <Dynamic
      component={
        props.fill === true
          ? props.ruled === true
            ? FillRuledDialStack
            : FillDialStack
          : props.ruled === true
            ? RuledDialStack
            : DialStack
      }
      ref={(el: HTMLElement) => (column = el)}
      data-pass-through={props.onToggle ? "" : undefined}
      data-reveal-host=""
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusIn={() => setFocused(true)}
      onFocusOut={(event: FocusEvent) =>
        setFocused(
          event.currentTarget instanceof Node &&
            event.relatedTarget instanceof Node &&
            event.currentTarget.contains(event.relatedTarget),
        )
      }
    >
      {/* The name is the SELECT control — a real button, so Tab and Enter work
          without this component inventing key handling, and `aria-pressed`
          because it is a toggle rather than a command: a screen reader then
          says "Adlai, pressed" instead of leaving the state to the colour.
          `data-struck` is the removal, which the strike says a second time for
          anyone who cannot see the colour. */}
      {/* The header never grows past the column: the name shrinks (and is cut
          short with "…") so a chevron or badge beside it stays in this column
          instead of running into the next one. */}
      {props.edgeAction}
      {/* THE WHOLE COLUMN IS THE TOGGLE (a group column, the approved payroll
          prototype): a cover button behind the content, its chevron centred
          at the right edge. `data-pass-through` on the column lets a press on
          the text reach it while the column's own buttons keep theirs. */}
      <Show when={props.onToggle}>
        {(toggle) => (
          <ColumnToggleButton
            aria-expanded={props.expanded === true}
            aria-label={`${props.expanded ? "Roll up" : "Roll out"} ${props.entity.label}`}
            title={props.expanded ? "Roll up" : "Roll out"}
            onClick={() => toggle()()}
          >
            <Icon
              name="chevron-right"
              size="sm"
              flipped={props.expanded === true}
            />
          </ColumnToggleButton>
        )}
      </Show>
      <Dynamic
        component={props.nameWrap === true ? TallNameSlotRow : NameSlotRow}
      >
        {name()}
        {props.headerAction}
      </Dynamic>
      <Show when={props.note !== undefined}>
        <Dynamic
          component={
            props.note === "" ? ReservedEllipsisMonoMeta : EllipsisMonoMeta
          }
          title={props.note || undefined}
        >
          {props.note || NBSP}
        </Dynamic>
      </Show>
      {/* The count, and beside it the slot a hover or focus reveals (a split
          button). The slot holds its space while hidden, so revealing it
          moves nothing; hidden, it is out of the tab order, so focusing the
          count reveals it and the next Tab lands on it. */}
      <Show
        when={props.subheader !== undefined || props.countAction !== undefined}
      >
        <CountSlotBox>
          {props.subheader}
          <Show when={props.countAction}>
            {(action) => (
              <Dynamic
                component={
                  hovered() || focused() ? ShownSlotBox : HiddenSlotBox
                }
              >
                {action()}
              </Dynamic>
            )}
          </Show>
        </CountSlotBox>
      </Show>
      {/* The LINK slot, directly UNDER the name, and only for a row that
          links. Under rather than above so the tab order is name → link →
          thumb: focusing the name reveals the link and the next Tab lands on
          it. It
          HOLDS ITS SPACE while hidden (the reserved button), so revealing it on
          hover moves nothing under the pointer. Linked, it stays shown and
          takes the accent: that is the group's mark on every member. */}
      <Show when={props.onLink}>
        {(onLink) => (
          <Show
            when={showLink()}
            fallback={
              <ReservedGlyphSlotButton disabled aria-hidden="true">
                {linkMark()}
              </ReservedGlyphSlotButton>
            }
          >
            <GlyphSlotGhostButton
              active={props.linked === true}
              aria-pressed={props.linked === true}
              aria-label={`${props.linked ? "Unlink" : "Link"} ${props.entity.label}`}
              title={props.linked ? "Unlink" : "Link"}
              onClick={() => onLink()()}
            >
              {linkMark()}
            </GlyphSlotGhostButton>
          </Show>
        )}
      </Show>
      {/* ONE height feeds everything: the viewBox, the track path, AND every
          value→y mapping behind the range, the arrows, the change line and the
          delta label. Omitting it left those five at the 260px default while
          the track and the viewBox were at the measured height, so the bands
          and arrows bunched into the top third of a tall dial and the pointer
          disagreed with all of them.

          The BASE `MarkedSlider`, not `ContinuousMarkedSlider`: `snap` is the
          one override a variant can lock, and this row forwards a CONSUMER's
          grid, which is data here rather than a decision this file gets to
          make. That is the same case the barrel already documents for
          `MutationSliders` itself. */}
      <Show
        when={props.empty === undefined}
        fallback={
          <DialEmptyBox style={{ height: `${height()}px` }}>
            <DialEmptyText>{props.empty}</DialEmptyText>
          </DialEmptyBox>
        }
      >
      <MarkedSlider
        domain={props.domain}
        range={dial().range}
        value={props.entity.value}
        prior={props.entity.old}
        height={height()}
        snap={props.snap}
        dragStep={props.dragStep}
        keyStep={props.keyStep}
        label={props.entity.label}
        valueText={futureReadout()}
        priorText={
          props.entity.old === null
            ? undefined
            : `${props.labels.started} ${props.format(dial().clampedOld ?? props.entity.old)}`
        }
        deltaLabel={readouts().deltaLabel}
        priorLabel={readouts().priorLabel}
        priorLine={props.readout === "line"}
        active={props.selected}
        readOnly={props.readOnly}
        onMeasure={(h) => {
          setMeasured(h);
          props.onMeasure(h);
        }}
        onDragStart={() => props.onDragStart?.()}
        onRangeEdge={props.onRangeEdge}
        onChange={(value) => props.onMove(value)}
        onChangeEnd={(value) => props.onCommit(value)}
      />
      </Show>
      {/* The amount. With a `precision` the row made it EDITABLE (Peter,
          2026-09-24): `SliderField` owns the typing — Enter and blur commit,
          Escape reverts — and hands the text to the row, which parses, rounds
          and clamps it (typed.ts). A removed entity has no amount to edit. */}
      {/* The muted lines, ABOVE the amount (the mockup): "3 × $72K" over
          "$216K". Each line is ALWAYS RENDERED and merely hidden when it has
          nothing to say (Peter, 2026-09-16: "elements that become invisible
          but don't hold their space ... the control moves around"). */}
      <DialMathStack>
        <Index each={mutedLines()}>
          {(line) => (
            <Dynamic
              component={line() === "" ? ReservedDialMathText : DialMathText}
              title={line() || undefined}
            >
              {line() || NBSP}
            </Dynamic>
          )}
        </Index>
      </DialMathStack>
      {/* The amount and its flag line, 2px apart (the mockup's figure). */}
      <DialFigureStack>
      {/* ONE line height for the static figure and the typed field, so a
          group column and a role column line up row by row. */}
      <AmountSlotRow>
      <Show
        when={props.onType !== undefined && !dial().removed}
        fallback={
          <EllipsisMonoValue title={amount()}>{amount()}</EllipsisMonoValue>
        }
      >
        <SliderField
          label={`${props.entity.label} amount`}
          value={amount()}
          editValue={props.amount ?? String(dial().clampedValue ?? "")}
          size="lg"
          tone={dial().offRange ? "warning" : undefined}
          onCommit={(text) => props.onType?.(text)}
        />
      </Show>
      </AmountSlotRow>
      {/* The flag line: held whether or not it has a badge to show. */}
      <Show when={props.flag !== undefined}>
        <FlagLineRow>{props.flag}</FlagLineRow>
      </Show>
      </DialFigureStack>
      <DialFooter
        label={props.entity.label}
        words={props.labels}
        removed={dial().removed}
        changed={changed()}
        resetOnly={props.resetOnly}
        onReset={props.onReset}
        onRemove={props.onRemove}
        onRestore={props.onRestore}
        onDetails={props.onDetails}
      />
    </Dynamic>
  );
};
