// ============================================
// PayRow — Composite (Depth 2)
// Tags: shows:field, shows:number, shows:diff, does:drag, does:edit, data:scalar, role:control
// Owns zero CSS files and zero inline style={} (STYLE_GUIDE Layout Purity —
// composes curried Primitives only; its columns are module-level curried
// Layout variants, as SubHeader's row is).
//
// ONE ROW OF THE PAYROLL LIST (the payroll pay sliders, owner 2026-12-17; the
// Material 3 prototype's Changes rows). The columns, in the owner's order
// (2026-12-17 17:39 PT):
//
//   [name ⋯] [━━━━━━━┃░░░░░ •] [+4k $63k] [− 1 +]
//    120px     the rest         96px        64px
//
// The prototype's widths (2026-12-18 gap list): at 1280 the track gets about
// 100px, as there.
//
// * ROLE ROW: the name is one click to rename (`onRename`); a ⋯ menu after it
//   holds the role's other acts (`menu`, `onMenu`); the slider moves the pay
//   (PaySlider on the rows' shared `axis`, its range in brackets); the amount is typed in place
//   (`onType`); − and + step the heads (`onHeads`).
// * GROUP ROW (`group`): the name toggles the group open (`onToggle`, with a
//   ▸/▾ caret); the bar is read-only at the group's mean; the heads are a
//   plain count.
// * A CHANGED ROW takes the secondary container; a delta badge ("+4k") shares
//   the amount's column. An off-range pay draws its amount in the warning
//   colour. A struck (removed) row is dimmed and still restorable through its
//   menu.
// ============================================
import { type Component, type JSX, Show, mergeProps } from "solid-js";
import { Dynamic } from "solid-js/web";
import { SmStatusBadge } from "../Badge";
import { PressableLabelButton, SmallGhostButton, TonalStepButton } from "../Button";
import { Icon } from "../Icon";
import { createBox, createRow, createStack } from "../Layout";
import { PopoverMenu, type PopoverMenuItem } from "../PopoverMenu";
import { createPaySlider } from "../PaySlider";
import { SliderField } from "../Slider";
import { CountText, RowNameLabel } from "../Text";

const FRAME = {
  width: "100%",
  "min-height": "30px",
  padding: "2px 6px 2px 10px",
  "box-sizing": "border-box",
  "border-radius": "12px",
  "min-width": "0",
} as const;

/** One tone off the secondary container, for what sits on a changed row. */
const STEPPED =
  "color-mix(in srgb, var(--sui-on-secondary-container, var(--sui-text-primary)) 14%, var(--sui-secondary-container, var(--sui-bg-elevated)))";

/** The row's one frame. Its fill follows the row's state through `frameStyleOf`
 *  rather than three frames swapped in and out: a swap re-parents the slider,
 *  and the browser drops a drag whose element leaves the document (the drag
 *  stuck on the first move off the saved pay). */
const RowFrame = createRow({ align: "center", gap: "xs", style: FRAME });
/** The stacked layout's frame: the name, amount and heads on one line, the
 *  slider the row's whole width under them (Adlai 2026-12-18: "more room to
 *  pull on that handlebar"). */
const StackedFrame = createStack({ gap: "xs", style: { ...FRAME, "padding-bottom": "6px" } });
const TopLine = createRow({ align: "center", gap: "xs", style: { width: "100%", "min-width": "0" } });
const GrowSpacer = createBox({ grow: true });

/** What the frame shows: at rest, changed, or removed. */
export type PayRowFrameState = "rest" | "changed" | "struck";

export const payRowFrameStateOf = (p: { readonly struck?: boolean; readonly changed?: boolean }): PayRowFrameState =>
  p.struck ? "struck" : p.changed ? "changed" : "rest";

const TILE = "var(--sui-tile-bg, var(--sui-bg-secondary))";

/** The frame's fill (and, when changed, the tone the track and steppers take). */
export const frameStyleOf = (state: PayRowFrameState): JSX.CSSProperties =>
  state === "changed"
    ? {
        background: "var(--sui-secondary-container, rgba(var(--sui-accent-rgb), 0.12))",
        // The track's rest and the − + step a tone off the row's own fill.
        "--sui-pay-slider-rest-on": STEPPED,
        "--sui-tonal-step-bg": STEPPED,
      }
    : state === "struck"
      ? { background: TILE, opacity: "0.55" }
      : { background: TILE };

const NameColumn = createRow({
  align: "center",
  style: { width: "120px", "min-width": "0", flex: "none", overflow: "hidden" },
});
/** A group row's name column takes its name's own width (up to 60% of the
 *  row), so "Field Technicians" reads whole; the read-only bar takes the rest.
 *  A group row has no rename and no stepper to line up with, so it need not
 *  share the role rows' 120px (prototype gap list, 2026-12-18). */
const GroupNameColumn = createRow({
  align: "center",
  style: { flex: "0 1 auto", "min-width": "0", "max-width": "60%", overflow: "hidden" },
});
/** The name inside its column: it shrinks first, so the ⋯ always shows. */
const NameSlot = createBox({ style: { flex: "1 1 auto", "min-width": "0", overflow: "hidden" } });
const TrackColumn = createBox({ grow: true, style: { "min-width": "48px" } });
/** The change badge and the amount, each in a fixed slot, so a badge stands
 *  at the same x on every row whatever the amount's digits, and never
 *  touches the track (owner, 2026-12-18). Figures are tabular. */
const AmountColumn = createRow({
  align: "center",
  gap: "xs",
  style: {
    width: "96px",
    flex: "none",
    "white-space": "nowrap",
    "padding-left": "var(--sui-space-1)",
    "box-sizing": "border-box",
    "font-variant-numeric": "tabular-nums",
  },
});
const BadgeSlot = createRow({ align: "center", justify: "end", style: { width: "40px", flex: "none" } });
const FigureSlot = createRow({ align: "center", justify: "end", style: { flex: "1 1 auto", "min-width": "0" } });
const HeadsColumn = createRow({
  align: "center",
  justify: "end",
  gap: "xs",
  style: { width: "64px", flex: "none" },
});
/** A row with no stepper (a group) shows its heads as a bare count, and a
 *  row with no typed amount shows a bare figure: each column is only as wide
 *  as its text, so the bar takes the rest (owner, 2026-12-18: "still space to
 *  the left of the headcount"). */
const CountColumn = createRow({
  align: "center",
  justify: "end",
  style: { flex: "none" },
});
const FigureColumn = createRow({
  align: "center",
  justify: "end",
  gap: "xs",
  style: { flex: "none", "white-space": "nowrap" },
});

/** A stepper's footprint with nothing in it: keeps a bare count in the
 *  stepper's column, centred where a role's count stands. */
const StepperGhost = createBox({ style: { visibility: "hidden" } });

/** A bare head count in the stepper's column (stacked rows). */
const AlignedCount: Component<{ heads: number }> = (p) => (
  <HeadsColumn data-heads="" data-aligned="">
    <StepperGhost aria-hidden="true">
      <TonalStepButton tabindex={-1} aria-hidden="true">
        <Icon name="minus" size="xs" />
      </TonalStepButton>
    </StepperGhost>
    <CountText>{p.heads}</CountText>
    <StepperGhost aria-hidden="true">
      <TonalStepButton tabindex={-1} aria-hidden="true">
        <Icon name="plus" size="xs" />
      </TonalStepButton>
    </StepperGhost>
  </HeadsColumn>
);

/** The stacked layout's trailing ⋯ column: the sm trigger's 38px, so the menu stands
 *  at the same x on every row, and a row with no menu keeps the space. */
const MenuColumn = createRow({ align: "center", justify: "center", style: { width: "38px", flex: "none" } });

const RoleSlider = createPaySlider({});
/** The one-line role slider that widens 3x while dragged (`expand`). */
const ExpandingRoleSlider = createPaySlider({ expand: 3 });
const GroupBar = createPaySlider({ readOnly: true });
/** A stacked group's bar: the range's span and a tick at the mean, no fill,
 *  so a full-width bar does not read as a slider. */
const GroupSpanBar = createPaySlider({ readOnly: true, bar: "span" });

export interface PayRowProps {
  /** The role's or the group's name. */
  name: string;
  /** The pay a head now (a group: the mean). */
  value: number;
  /** The pay before this change. */
  saved?: number;
  /** The role's range (a group: the span of its roles' ranges); null when none is stated. */
  range: readonly [number, number] | null;
  /** The axis the rows around this one share (a group's roles, a panel's role rows). */
  axis?: readonly [number, number];
  /** How a pay reads: "$63k". */
  format: (value: number) => string;
  /** The amount column's figure, already formatted. */
  amount: string;
  /** The change, already formatted ("+4k"); absent or empty draws no badge. */
  delta?: string;
  /** Heads. */
  heads: number;
  /** A drag's snap step. */
  step?: number;
  /** The row was changed in this draft. */
  changed?: boolean;
  /** The row was removed in this draft. */
  struck?: boolean;
  /** The pay sits outside the range. */
  offRange?: boolean;
  /** A group row: the name toggles, the bar is read-only. */
  group?: boolean;
  /** `line` (default): one line, the slider between name and amount.
   *  `stacked`: the slider on a line of its own, the row's whole width. */
  layout?: "line" | "stacked";
  /** The role's slider widens 3x as an overlay while its handle is dragged,
   *  for finer control in the one-line layout. */
  expandOnDrag?: boolean;
  /** A group row is open. */
  expanded?: boolean;
  onToggle?: () => void;
  /** Rename: the name is a button that calls this. */
  onRename?: () => void;
  /** Stands in the name's place while renaming (the caller's field). */
  nameEditor?: JSX.Element;
  /** A status badge after the name, already worded ("New" for a role this
   *  change adds). Absent or empty draws none. */
  badge?: string;
  /** The ⋯ menu's items. Absent, no ⋯. */
  menu?: readonly PopoverMenuItem[];
  onMenu?: (id: string) => void;
  onMove?: (value: number) => void;
  onCommit?: (value: number) => void;
  /** The typed text of the amount, on Enter or blur. Absent: the amount is plain text. */
  onType?: (text: string) => void;
  /** A step of the heads. Absent: the heads are plain text. */
  onHeads?: (heads: number) => void;
}

/** The ⋯ menu, when the row has one. */
const RowMenu: Component<Pick<PayRowProps, "menu" | "onMenu" | "name">> = (props) => (
  <Show when={props.menu !== undefined && props.menu.length > 0 ? props.menu : undefined}>
    {(items) => (
      <PopoverMenu
        trigger={null}
        caretIcon="more-vertical"
        triggerLabel={`More for ${props.name}`}
        size="sm"
        items={items() as [PopoverMenuItem, ...PopoverMenuItem[]]}
        onSelect={(id: string) => props.onMenu?.(id)}
      />
    )}
  </Show>
);

export const PayRow: Component<PayRowProps> = (raw) => {
  const props = mergeProps({ step: 1 }, raw);
  const state = (): PayRowFrameState => payRowFrameStateOf(props);
  const Frame = (p: { children: JSX.Element; stacked?: boolean }) => {
    const Box = p.stacked ? StackedFrame : RowFrame;
    return (
      <Box
        data-pay-row=""
        data-slider-room=""
        data-layout={p.stacked ? "stacked" : undefined}
        data-changed={state() === "changed" ? "" : undefined}
        data-struck={state() === "struck" ? "" : undefined}
        style={frameStyleOf(state())}
      >
        {p.children}
      </Box>
    );
  };
  const name = (): JSX.Element => (
    <Show
      when={props.group}
      fallback={
        <Show
          when={props.onRename !== undefined && !props.struck}
          fallback={<RowNameLabel title={props.name}>{props.name}</RowNameLabel>}
        >
          <PressableLabelButton aria-label={`Rename ${props.name}`} title={props.name} onClick={() => props.onRename?.()}>
            <RowNameLabel>{props.name}</RowNameLabel>
          </PressableLabelButton>
        </Show>
      }
    >
      <SmallGhostButton
        aria-expanded={props.expanded ?? false}
        aria-label={`${props.expanded ? "Close" : "Open"} ${props.name}`}
        onClick={() => props.onToggle?.()}
      >
        <Icon name={props.expanded ? "chevron-down" : "chevron-right"} size="xs" />
        <RowNameLabel>{props.name}</RowNameLabel>
      </SmallGhostButton>
    </Show>
  );
  /** The name column; the one-line layout keeps the ⋯ in it, the stacked
   *  layout moves it to the top line's trailing column. */
  const nameColumn = (withMenu: boolean) => (
    <>
        <Show
          when={props.group}
          fallback={
            <NameColumn>
              <NameSlot>
                <Show when={props.nameEditor} fallback={name()}>
                  {props.nameEditor}
                </Show>
              </NameSlot>
              <Show when={props.badge}>{(b) => <SmStatusBadge label={b()} />}</Show>
              <Show when={withMenu}>
                <RowMenu menu={props.menu} onMenu={props.onMenu} name={props.name} />
              </Show>
            </NameColumn>
          }
        >
          <GroupNameColumn data-group-name="">
            {name()}
            <Show when={props.badge}>{(b) => <SmStatusBadge label={b()} />}</Show>
            <Show when={withMenu}>
              <RowMenu menu={props.menu} onMenu={props.onMenu} name={props.name} />
            </Show>
          </GroupNameColumn>
        </Show>
    </>
  );
  const track = (stacked: boolean) => (
    <>
        <TrackColumn>
          <Show
            when={props.group}
            fallback={
              <Dynamic
                component={props.expandOnDrag ? ExpandingRoleSlider : RoleSlider}
                label={`Pay of ${props.name}`}
                value={props.value}
                range={props.range}
                {...(props.axis === undefined ? {} : { axis: props.axis })}
                format={props.format}
                step={props.step}
                disabled={props.struck ?? false}
                {...(props.saved === undefined ? {} : { saved: props.saved })}
                {...(props.onMove === undefined ? {} : { onChange: props.onMove })}
                {...(props.onCommit === undefined ? {} : { onChangeEnd: props.onCommit })}
              />
            }
          >
            <Show
              when={stacked}
              fallback={
                <GroupBar
                  label={props.name}
                  value={props.value}
                  range={props.range}
                  {...(props.axis === undefined ? {} : { axis: props.axis })}
                  {...(props.saved === undefined ? {} : { saved: props.saved })}
                />
              }
            >
              <GroupSpanBar
                label={props.name}
                value={props.value}
                range={props.range}
                {...(props.axis === undefined ? {} : { axis: props.axis })}
                {...(props.saved === undefined ? {} : { saved: props.saved })}
              />
            </Show>
          </Show>
        </TrackColumn>
    </>
  );
  /** Stacked rows have the room to keep every row's amount and heads in the
   *  same columns: a group's (or a struck row's) count stands where a role's
   *  stepper count does (Adlai, 2026-12-18). Read once: `layout` is curried. */
  const stacked = props.layout === "stacked";
  const amount = (
    <>
        <Show
          when={props.onType !== undefined}
          fallback={
            <Show
              when={stacked}
              fallback={
                <FigureColumn>
                  <Show when={props.delta}>{(d) => <SmStatusBadge label={d()} />}</Show>
                  <CountText>{props.amount}</CountText>
                </FigureColumn>
              }
            >
              <AmountColumn>
                <BadgeSlot>
                  <Show when={props.delta}>{(d) => <SmStatusBadge label={d()} />}</Show>
                </BadgeSlot>
                <FigureSlot>
                  <CountText>{props.amount}</CountText>
                </FigureSlot>
              </AmountColumn>
            </Show>
          }
        >
          <AmountColumn>
            <BadgeSlot>
              <Show when={props.delta}>{(d) => <SmStatusBadge label={d()} />}</Show>
            </BadgeSlot>
            <FigureSlot>
              <Show when={!props.struck} fallback={<CountText>{props.amount}</CountText>}>
                <SliderField
                  label={`Pay of ${props.name}`}
                  value={props.amount}
                  size="total"
                  {...(props.offRange ? { tone: "warning" as const } : {})}
                  onCommit={(text: string) => props.onType?.(text)}
                />
              </Show>
            </FigureSlot>
          </AmountColumn>
        </Show>
    </>
  );
  const heads = (
    <>
        <Show
          when={props.onHeads !== undefined}
          fallback={
            <Show
              when={stacked}
              fallback={
                <CountColumn data-heads="">
                  <CountText>{props.heads}</CountText>
                </CountColumn>
              }
            >
              <AlignedCount heads={props.heads} />
            </Show>
          }
        >
          <HeadsColumn data-heads="">
            <Show
              when={!props.struck}
              fallback={stacked ? <AlignedCount heads={props.heads} /> : <CountText>{props.heads}</CountText>}
            >
              <TonalStepButton aria-label={`One less head in ${props.name}`} onClick={() => props.onHeads?.(props.heads - 1)}>
                <Icon name="minus" size="xs" />
              </TonalStepButton>
              <CountText>{props.heads}</CountText>
              <TonalStepButton aria-label={`One more head in ${props.name}`} onClick={() => props.onHeads?.(props.heads + 1)}>
                <Icon name="plus" size="xs" />
              </TonalStepButton>
            </Show>
          </HeadsColumn>
        </Show>
    </>
  );
  return props.layout === "stacked" ? (
    <Frame stacked>
      <TopLine>
        {nameColumn(false)}
        <GrowSpacer />
        {amount}
        {heads}
        <MenuColumn data-menu-column="">
          <RowMenu menu={props.menu} onMenu={props.onMenu} name={props.name} />
        </MenuColumn>
      </TopLine>
      {track(true)}
    </Frame>
  ) : (
    <Frame>
      {nameColumn(true)}
      {track(false)}
      {amount}
      {heads}
    </Frame>
  );
};

/** Props that are visual/static overrides — locked at variant-definition time. */
export type PayRowOverrides = Pick<PayRowProps, "group" | "layout" | "expandOnDrag">;

/** Props that remain available to consumers of a curried PayRow variant. */
export type PayRowDataProps = Omit<PayRowProps, keyof PayRowOverrides>;

export function createPayRow(defaults: Partial<PayRowOverrides>): Component<PayRowDataProps> {
  return (props) => <PayRow {...mergeProps(defaults, props)} />;
}

/** A role's row: drag, type, step heads, rename, ⋯. */
export const RolePayRow: Component<PayRowDataProps> = createPayRow({});
/** A group's row: toggles open, a read-only bar at the mean. */
export const GroupPayRow: Component<PayRowDataProps> = createPayRow({ group: true });

/** A one-line role's row whose slider widens 3x while dragged. */
export const ExpandingRolePayRow: Component<PayRowDataProps> = createPayRow({ expandOnDrag: true });

/** A role's row with the slider on its own line, the row's whole width. */
export const StackedRolePayRow: Component<PayRowDataProps> = createPayRow({ layout: "stacked" });
/** A group's row with its bar on its own line. */
export const StackedGroupPayRow: Component<PayRowDataProps> = createPayRow({ group: true, layout: "stacked" });

/** The list of rows: 4px apart, scrolling inside its own frame when it must. */
export const PayRowList = createStack({
  gap: "xs",
  style: { "min-height": "0", "overflow-y": "auto", flex: "1 1 auto" },
});
/** An open group's roles: the same 4px apart, set in 14px under the group row. */
export const PayRowIndent = createStack({ gap: "xs", style: { "padding-left": "14px" } });
