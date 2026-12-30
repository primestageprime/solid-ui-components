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
//                            `NameSlotRow` with any `headerAction` after it;
//                            the consumer's `nameEditor` in its place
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
// FILLING (`fill`, the approved payroll prototype, version 82, owner
// 2026-12-02): no padding and no gap; every row states its height
// (stripRows.ts) and the dial takes the rest — the name row (1 or 2 lines,
// `nameLines`), the 20px count row with the ones digit on the dial's line,
// the dial, ONE muted line (the `flag` replaces it), the 18px total, and the
// buttons at the bottom of a 36px row. The name lives in dialName.tsx, and
// everything under the dial in dialFoot.tsx.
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
import { trackedEffect, attrValue } from "../../internal/solid-compat";
import { ownedRef, createSignal } from "../../internal/solid-compat";
import { type Component, Show, children } from "solid-js";
import { type JSX, Dynamic } from "@solidjs/web";
import {
  GlyphSlotGhostButton,
  ReservedGlyphSlotButton,
} from "../Button";
import { Icon } from "../Icon";
import {
  CountSlotBox,
  DialEmptyBox,
  DialStack,
  FillDialStack,
  FillRuledDialStack,
  HiddenSlotBox,
  ShownSlotBox,
  NameSlotRow,
  StripCountActionBox,
  StripCountFieldBox,
  StripCountRow,
  StripNameRow,
  TallNameSlotRow,
  TallStripNameRow,
  RuledDialStack,
} from "../Layout";
import { MarkedSlider } from "../MarkedSlider";
import {
  type DialGeometry,
  dialGeometry,
} from "../MarkedSlider/geometry";
import {
  DialEmptyText,
  EllipsisMonoMeta,
  ReservedEllipsisMonoMeta,
} from "../Text";
import { DialFoot } from "./dialFoot";
import { FreshTab, HeadsTab, changeMarkOf, headsChangeOf, reshapedTipOf } from "./dialMarks";
import { GroupToggle, groupColumnOf } from "./dialToggle";
import { DialName } from "./dialName";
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
  /**
   * Read the true state from the DOM and store it. A browser fires no
   * mouseleave when the element under the pointer hides or unmounts, and no
   * focusout when the focused element unmounts. So the signals can stay true
   * after the reader has gone. This check fixes them.
   */
  const sync = (): void => {
    setHovered(column?.matches(":hover") === true);
    setFocused(column?.contains(document.activeElement) === true);
  };
  /**
   * While the reveal shows, any pointer move, press or focus change anywhere
   * in the document re-checks it. A press runs the check after the browser
   * has moved the focus.
   */
  trackedEffect(() => {
    if (!hovered() && !focused()) return;
    const later = () => queueMicrotask(sync);
    document.addEventListener("pointermove", later, true);
    document.addEventListener("pointerdown", later, true);
    document.addEventListener("focusin", later, true);
    document.addEventListener("keydown", later, true);
    return () => {
      document.removeEventListener("pointermove", later, true);
      document.removeEventListener("pointerdown", later, true);
      document.removeEventListener("focusin", later, true);
      document.removeEventListener("keydown", later, true);
    };
  });
  /** A linked dial always shows its link — it is the group's visible mark. */
  const showLink = (): boolean =>
    props.linked === true || hovered() || focused();

  /** Whether there is anything for Reset to undo. */
  const changed = (): boolean =>
    props.changed ??
    (dial().isNew || dial().clampedOld !== dial().clampedValue);

  /** The column, for the name to read its font from (dialName.tsx). */
  let column: HTMLElement | undefined;
  const name = (): JSX.Element => (
    <DialName dial={props} removed={dial().removed} column={() => column} />
  );

  /**
   * The name row. Filling, one or two 16px lines (`nameLines`, shared by every
   * card in a strip; default two with `nameWrap`, else one); otherwise the
   * 24px line, or the 36px one with `nameWrap`.
   */
  const nameRow = (): typeof NameSlotRow => {
    if (props.fill === true) {
      const lines = props.nameLines ?? (props.nameWrap === true ? 2 : 1);
      return lines === 2 ? TallStripNameRow : StripNameRow;
    }
    return props.nameWrap === true ? TallNameSlotRow : NameSlotRow;
  };

  /**
   * The slot a hover or focus reveals beside the count (a split button). It
   * holds its space while hidden, so revealing it moves nothing; hidden, it
   * is out of the tab order, so focusing the count reveals it and the next
   * Tab lands on it.
   */
  /** The count field, resolved ONCE: the count box also holds the heads
   *  badge, and a box whose children change re-reads them, so a field read
   *  there directly was built anew (and lost focus) when the badge came. */
  const subheader = children(() => props.subheader);

  const countAction = (): JSX.Element => (
    <Show when={props.countAction}>
      {(action) => (
        <Dynamic
          component={hovered() || focused() ? ShownSlotBox : HiddenSlotBox}
        >
          {action()}
        </Dynamic>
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
      ref={ownedRef((el: HTMLElement) => (column = el))}
      data-pass-through={attrValue(props.onToggle ? "" : undefined)}
      data-reveal-host=""
      data-change-mark={attrValue(changeMarkOf(props.mark))}
      aria-description={attrValue(reshapedTipOf(props.mark))}
      data-dial-removed={attrValue(dial().removed ? "" : undefined)}
      data-group-column={attrValue(groupColumnOf(props.onToggle, props.expanded))}
      data-strip={attrValue(props.strip)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onPointerLeave={sync}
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
      {/* The change marks (dialMarks.tsx): the "+" on the card's top border. */}
      <FreshTab mark={props.mark} />
      {/* THE WHOLE COLUMN IS THE TOGGLE (dialToggle.tsx). */}
      <Show when={props.onToggle}>
        {(toggle) => (
          <GroupToggle
            label={props.entity.label}
            expanded={props.expanded === true}
            onToggle={() => toggle()()}
          />
        )}
      </Show>
      <Dynamic
        component={nameRow()}
        data-strip-name-row={attrValue(props.fill === true ? "" : undefined)}
      >
        {/* A rename takes the name's place in the same row (`nameEditor`),
            so nothing under it moves. */}
        <Show when={props.nameEditor != null} fallback={name()}>
          {props.nameEditor}
        </Show>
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
      {/* The count row TAKES THE POINTER (`data-takes-pointer`). In a solo
          card the column sits inside a `data-pass-through` card whose cover
          button is the column's SIBLING. Without this, the pointer crossing
          from the field to the hidden action slot lands on that cover, the
          column fires mouseleave, and the slot hides before a click. Now the
          gap and the hidden slot belong to the column in every wrapper. Cost:
          a press on the count row's empty gap no longer reaches a group
          column's toggle. The area is tiny. */}
      <Show
        when={props.subheader !== undefined || props.countAction !== undefined}
      >
        <Show when={props.fill === true} fallback={
          <CountSlotBox data-takes-pointer="">
            {subheader()}
            {countAction()}
          </CountSlotBox>
        }>
          {/* Filling: the count's ones digit on the dial's line, the action
              just after the field (stripRows.ts). */}
          <StripCountRow
            data-takes-pointer=""
            data-strip-count=""
            data-heads-change={attrValue(headsChangeOf(props.mark))}
          >
            {/* The badge sits in the field's box: it moves with the field
                as more digits grow it to the left. */}
            <StripCountFieldBox>
              {subheader()}
              <HeadsTab mark={props.mark} />
            </StripCountFieldBox>
            <StripCountActionBox data-strip-count-action="">
              {countAction()}
            </StripCountActionBox>
          </StripCountRow>
        </Show>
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
              aria-pressed={attrValue(props.linked === true)}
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
        fill={props.fill === true}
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
      {/* The muted line(s), the amount and the buttons (dialFoot.tsx). The
          amount is EDITABLE with an `onType` (Peter, 2026-09-24):
          `SliderField` owns the typing and hands the text to the row. A
          removed entity has no amount to edit. */}
      <DialFoot
        fill={props.fill === true}
        lines={mutedLines()}
        amount={amount()}
        editValue={props.amount ?? String(dial().clampedValue ?? "")}
        label={props.entity.label}
        offRange={dial().offRange}
        typable={props.onType !== undefined && !dial().removed}
        onType={(text) => props.onType?.(text)}
        flag={props.flag}
        footer={{
          get label() {
            return props.entity.label;
          },
          get words() {
            return props.labels;
          },
          get removed() {
            return dial().removed;
          },
          get changed() {
            return changed();
          },
          get resetOnly() {
            return props.resetOnly;
          },
          get onReset() {
            return props.onReset;
          },
          get onRemove() {
            return props.onRemove;
          },
          get onRestore() {
            return props.onRestore;
          },
          get onDetails() {
            return props.onDetails;
          },
          get action() {
            return props.footerAction;
          },
        }}
      />
    </Dynamic>
  );
};
