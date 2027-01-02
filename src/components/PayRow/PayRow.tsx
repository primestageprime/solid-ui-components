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
//   colour. On a two-line row the change stands after its figure in parentheses, and
//   the heads come before the money (Adlai, 2026-12-31). A struck (removed) row is dimmed and still restorable through its
//   menu.
// ============================================
import { type Component, type JSX, Show, mergeProps } from "solid-js";
import type { PopoverMenuItem } from "../PopoverMenu";
import { createPaySlider } from "../PaySlider";
import { type AmountProps, LineAmount, type PayRowEach, StackedAmount } from "./amounts";
import {
  HeadsAndFigures,
  MenuColumn,
  RowFrame,
  StackedFrame,
  TopLine,
  TrackColumn,
  LIFTED_ROW,
  dropStyleOf,
  fadeOf,
  frameStyleOf,
  payRowFrameStateOf,
  stackedFrameStyleOf,
  type PayRowFrameState,
} from "./columns";
import type { About } from "./about";
import type { GroupDropHandle, RoleLiftHandle } from "./createRoleLift";
import { type HeadsProps, LineHeads, StackedHeads } from "./heads";
import { LiftCopy } from "./liftCopy";
import type { Point } from "./liftState";
import { useTrackLead } from "./indent";
import { LineName, RowMenu, StackedName, togglesRow } from "./names";

const RoleSlider = createPaySlider({});
const GroupBar = createPaySlider({ readOnly: true });

export interface PayRowProps {
  /** The role's or the group's name. */
  name: string;
  /** Two-line role row: the names of the heads that have one, under the role's name. As many as fit
   *  are shown, then "+2" for the heads that are not. With no name the row keeps its height. */
  people?: readonly string[];
  /** Two-line row: `amount` is then what all the heads cost together, and this, under it, what one of them
   *  is paid ("$94k each"). `onType` types this figure. Absent, `amount` is the pay itself. */
  each?: PayRowEach;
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
  /** The change, already formatted ("+4k"); absent or empty draws none. `null`: the amount did not change,
   *  which a two-line row says with "(–)", so the change's place is never an empty gap. */
  delta?: string | null;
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
  /** Opens and closes the row. On a two-line role row too: its people, each with their own pay. */
  onToggle?: () => void;
  /** Rename: the name is a button that calls this. On a two-line group row
   *  too, which then toggles from its round button and its empty parts. */
  onRename?: () => void;
  /** Stands in the name's place while renaming: a `RowNameField` on a
   *  two-line row. */
  nameEditor?: JSX.Element;
  /** Two-line role row: each name in `people` is a button that calls this with
   *  its place in `people`. Absent, or on a struck row, the names are plain text. */
  onRenamePerson?: (at: number) => void;
  /** Stands in the place of the names while one is renamed: a `RowPersonField`. */
  personEditor?: JSX.Element;
  /** A status badge after the name, already worded ("New" for a role this
   *  change adds). Absent or empty draws none. */
  badge?: string;
  /** The ⋯ menu's items. Absent, no ⋯. */
  menu?: readonly PopoverMenuItem[];
  onMenu?: (id: string) => void;
  onMove?: (value: number) => void;
  onCommit?: (value: number) => void;
  /** The typed text of the amount, on Enter or blur, when it was changed. Absent: the amount is plain text. */
  onType?: (text: string) => void;
  /** Two-line row with `each`: the typed text of the total, in the same way. The caller splits it over the heads. */
  onTypeTotal?: (text: string) => void;
  /** A step of the heads. Absent: the heads are plain text. − at 1 steps to 0,
   *  which is how a role is removed. On a struck two-line row, + steps to 1. */
  onHeads?: (heads: number) => void;
  /** Two-line row: more about the amount, such as where it comes from, for a
   *  reader who rests the pointer on it. It takes no room. */
  aboutAmount?: About;
  /** The same for the count of heads. */
  aboutHeads?: About;
  /** Two-line role row: hold the name to lift the row onto another group
   *  (`createRoleLift().role(…)`). A short tap still renames. The ⋯ menu stays
   *  the keyboard's way to move a role. */
  lift?: RoleLiftHandle;
  /** Two-line group row: takes a lifted role (`createRoleLift().group(…)`). */
  drop?: GroupDropHandle;
}

export const PayRow: Component<PayRowProps> = (raw) => {
  const props = mergeProps({ step: 1 }, raw);
  const state = (): PayRowFrameState => payRowFrameStateOf(props);
  const stacked = props.layout === "stacked";
  const lead = useTrackLead();
  /** Fades one part of a struck two-line row (`fadeOf`). */
  const faded = (): JSX.CSSProperties => fadeOf(stacked && props.struck);
  /** A two-line group row toggles from its bar and its empty parts too. */
  const toggles = (): boolean => stacked && props.group === true && props.onToggle !== undefined;
  let row: HTMLElement | undefined;
  const lifted = (): Point | null => (stacked && !props.struck ? (props.lift?.offset() ?? null) : null);
  const stackedStyle = (): JSX.CSSProperties => ({
    ...stackedFrameStyleOf(state()),
    ...(toggles() ? { cursor: "pointer" } : {}),
    ...dropStyleOf(props.drop?.state() ?? "none"),
    ...(lifted() === null ? {} : LIFTED_ROW),
  });
  const Frame = (p: { children: JSX.Element }) => {
    const Box = stacked ? StackedFrame : RowFrame;
    return (
      <Box
        ref={(el: HTMLElement) => (row = el)}
        data-pay-row=""
        data-layout={stacked ? "stacked" : undefined}
        data-changed={state() === "changed" ? "" : undefined}
        data-struck={state() === "struck" ? "" : undefined}
        data-lifted={lifted() === null ? undefined : ""}
        data-drop={props.drop && props.drop.state() !== "none" ? props.drop.state() : undefined}
        {...(stacked ? props.drop?.target : {})}
        style={stacked ? stackedStyle() : frameStyleOf(state())}
        onClick={(e: MouseEvent & { currentTarget: HTMLElement }) => {
          if (toggles() && togglesRow(e.currentTarget, e.target)) props.onToggle?.();
        }}
      >
        {p.children}
      </Box>
    );
  };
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
                {...(stacked ? { lead: lead() } : {})}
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
              <GroupBar
                label={props.name}
                lead={lead()}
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
    get about() { return props.aboutHeads; },
  };
  const amountProps: AmountProps = {
    get name() { return props.name; },
    get amount() { return props.amount; },
    get delta() { return props.delta; },
    get struck() { return props.struck; },
    get offRange() { return props.offRange; },
    get onType() { return props.onType; },
    get about() { return props.aboutAmount; },
  };
  return props.layout === "stacked" ? (
    <Frame>
      <TopLine>
        <StackedName {...props} />
        <HeadsAndFigures>
          <StackedHeads {...headsProps} />
          <StackedAmount {...amountProps} {...(props.each === undefined ? {} : { each: props.each })} {...(props.onTypeTotal === undefined ? {} : { onTypeTotal: props.onTypeTotal })} />
        </HeadsAndFigures>
        <MenuColumn data-menu-column="" style={faded()}>
          <RowMenu menu={props.menu} onMenu={props.onMenu} name={props.name} />
        </MenuColumn>
      </TopLine>
      {track(true)}
      <LiftCopy row={() => row} offset={lifted} />
    </Frame>
  ) : (
    <Frame>
      <LineName {...props} />
      {track(false)}
      <LineAmount {...amountProps} />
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
