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
import { SmStatusBadge } from "../Badge";
import { PressableLabelButton, RowNameButton, SmallGhostButton } from "../Button";
import { Icon } from "../Icon";
import { PopoverMenu, type PopoverMenuItem } from "../PopoverMenu";
import { createPaySlider } from "../PaySlider";
import { SliderField } from "../Slider";
import { CountText, RowFigureText, RowNameLabel, StruckRowNameLabel } from "../Text";
import {
  AmountColumn,
  BadgeSlot,
  FigureColumn,
  FigureSlot,
  GroupNameColumn,
  GrowSpacer,
  MenuColumn,
  NameColumn,
  NameSlot,
  PlainFigureSlot,
  RowFrame,
  StackedFrame,
  TopLine,
  TrackColumn,
  fadeOf,
  frameStyleOf,
  payRowFrameStateOf,
  stackedFrameStyleOf,
  type PayRowFrameState,
} from "./columns";
import { type HeadsProps, LineHeads, StackedHeads } from "./heads";

const RoleSlider = createPaySlider({});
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
  /** The heads before this change. On a stacked row, a count that differs
   *  from it is underlined. Absent, no count is. */
  savedHeads?: number;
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
  /** A step of the heads. Absent: the heads are plain text. − at 1 steps to 0,
   *  which is how a role is removed. On a struck two-line row, + steps to 1. */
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
  const stacked = props.layout === "stacked";
  const NameButton = stacked ? RowNameButton : PressableLabelButton;
  /** Fades one part of a struck two-line row (`fadeOf`). */
  const faded = (): JSX.CSSProperties => fadeOf(stacked && props.struck);
  const Frame = (p: { children: JSX.Element; stacked?: boolean }) => {
    const Box = p.stacked ? StackedFrame : RowFrame;
    return (
      <Box
        data-pay-row=""
        data-layout={p.stacked ? "stacked" : undefined}
        data-changed={state() === "changed" ? "" : undefined}
        data-struck={state() === "struck" ? "" : undefined}
        style={p.stacked ? stackedFrameStyleOf(state()) : frameStyleOf(state())}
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
          fallback={
            <Show when={stacked && props.struck} fallback={<RowNameLabel title={props.name}>{props.name}</RowNameLabel>}>
              <StruckRowNameLabel title={props.name}>{props.name}</StruckRowNameLabel>
            </Show>
          }
        >
          <NameButton aria-label={`Rename ${props.name}`} title={props.name} onClick={() => props.onRename?.()}>
            <RowNameLabel>{props.name}</RowNameLabel>
          </NameButton>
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
            <NameColumn style={faded()}>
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
          <GroupNameColumn data-group-name="" style={faded()}>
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
        <TrackColumn style={faded()}>
          <Show
            when={props.group}
            fallback={
              <RoleSlider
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
  const headsProps: HeadsProps = {
    get name() { return props.name; },
    get heads() { return props.heads; },
    get savedHeads() { return props.savedHeads; },
    get struck() { return props.struck; },
    get onHeads() { return props.onHeads; },
  };
  /** A typed amount's plain twin, on a struck row. */
  const plainAmount = (): JSX.Element =>
    stacked ? (
      <PlainFigureSlot>
        <RowFigureText>{props.amount}</RowFigureText>
      </PlainFigureSlot>
    ) : (
      <CountText>{props.amount}</CountText>
    );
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
              <AmountColumn style={faded()}>
                <BadgeSlot>
                  <Show when={props.delta}>{(d) => <SmStatusBadge label={d()} />}</Show>
                </BadgeSlot>
                <PlainFigureSlot>
                  <RowFigureText>{props.amount}</RowFigureText>
                </PlainFigureSlot>
              </AmountColumn>
            </Show>
          }
        >
          <AmountColumn style={faded()}>
            <BadgeSlot>
              <Show when={props.delta}>{(d) => <SmStatusBadge label={d()} />}</Show>
            </BadgeSlot>
            <FigureSlot>
              <Show when={!props.struck} fallback={plainAmount()}>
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
  return props.layout === "stacked" ? (
    <Frame stacked>
      <TopLine>
        {nameColumn(false)}
        <GrowSpacer />
        {amount}
        <StackedHeads {...headsProps} />
        <MenuColumn data-menu-column="" style={faded()}>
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
      <LineHeads {...headsProps} />
    </Frame>
  );
};

/** Props that are visual/static overrides — locked at variant-definition time. */
export type PayRowOverrides = Pick<PayRowProps, "group" | "layout">;

/** Props that remain available to consumers of a curried PayRow variant. */
export type PayRowDataProps = Omit<PayRowProps, keyof PayRowOverrides>;

export function createPayRow(defaults: Partial<PayRowOverrides>): Component<PayRowDataProps> {
  return (props) => <PayRow {...mergeProps(defaults, props)} />;
}

/** A role's row: drag, type, step heads, rename, ⋯. */
export const RolePayRow: Component<PayRowDataProps> = createPayRow({});
/** A group's row: toggles open, a read-only bar at the mean. */
export const GroupPayRow: Component<PayRowDataProps> = createPayRow({ group: true });

/** A role's row with the slider on its own line, the row's whole width. */
export const StackedRolePayRow: Component<PayRowDataProps> = createPayRow({ layout: "stacked" });
/** A group's row with its bar on its own line. */
export const StackedGroupPayRow: Component<PayRowDataProps> = createPayRow({ group: true, layout: "stacked" });
