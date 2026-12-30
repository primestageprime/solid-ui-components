// ============================================
// AssemblyTree — Composite (Depth 3)
// Tags: shows:tree, shows:table, shows:button, does:expand, does:drag, does:select, data:tree, role:panel
// Owns zero CSS files and zero inline style={} (STYLE_GUIDE Layout Purity —
// composes curried Primitives only).
//
// The things a reader builds from other things, as a tree. Each row
// has a name, and its buttons at the right.
//
//   Scenarios                                      [+]
//   ▾ ● Busy summer                  ▽ [+] 🗑 [Pin] ↗
//       Hire two people                    ✎  −   ↗
//     ▸ Lean plan                    ▽            ↗
//   ▸ ○ Quiet winter                 ▽ [+] 🗑 [Pin] ↗
//
// The page gives each row its data, and only the actions that it has. The
// buttons are always in the same order: show only this, put in, edit, delete, pin,
// open. A delete follows the rule for every list: faint until its row is hovered or has
// the keyboard. Rows drag and take a drop with `createDragTransfer`.
//
// A press on the row opens or closes it. A press on a name that has `onPress`
// selects it, and leaves the row as it is.
//
// Data-only: every prop is call-site data, so there is no factory.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Accessor, type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { DragSource, DropTarget } from "../../hooks/createDragTransfer";
import { liveById } from "../../internal/liveById";
import { WholeDates } from "../../internal/WholeDates";
import { ScenarioGlyph } from "../Badge";
import { NameButton, SmallButton } from "../Button";
import type { ItemAction } from "../ChoiceCards";
import { type ItemRemove, RemoveButton } from "../ChoiceCards/itemRemove";
import {
  GrowClusterRow,
  TightNoShrinkClusterRow,
  WrappedClusterRow,
} from "../Layout";
import type { ListAdd } from "../ListHeader";
import { TextSublabel } from "../Text";
import { TooltipIconButton } from "../TooltipIconButton";
import { TreeTable } from "../TreeTable";

/** A row's buttons. Give only the ones the row has. */
export interface AssemblyActions {
  /** Shows only what is in this row, in another part of the page. It stays on
   *  until the next press. */
  readonly only?: ItemAction & { readonly pressed: boolean };
  /** Puts all of this row into the thing being built. */
  readonly putIn?: ItemAction;
  readonly edit?: ItemAction;
  readonly remove?: ItemRemove;
  readonly pin?: ItemAction & { readonly pinned: boolean };
  /** Opens the page the row comes from. */
  readonly open?: ItemAction;
}

export interface AssemblyRow {
  /** Unique in the whole tree. For an item in two places, use its path. */
  readonly id: string;
  readonly name: string;
  /** The colour that identifies it (any CSS colour). It draws a dot. */
  readonly color?: string;
  /** The row is selected: its dot is solid and its name is pressed. */
  readonly selected?: boolean;
  /** A short remark after the name: "in 2 places, counted once". */
  readonly note?: string;
  readonly actions: AssemblyActions;
  /** Selects the row. The name is then a button. */
  readonly onPress?: () => void;
  readonly drag?: DragSource;
  readonly drop?: DropTarget;
  /** What it is built from. */
  readonly parts?: readonly AssemblyRow[];
}

export interface AssemblyTreeProps {
  /** What the tree holds, at the top left: "Scenarios". */
  label: string;
  rows: readonly AssemblyRow[];
  /** Adds the add button, on the label's line. */
  add?: ListAdd;
  /** Ids of the open rows. */
  expanded: ReadonlySet<string>;
  onToggle: (id: string) => void;
  /** Shown when there are no rows. */
  emptyMessage?: string;
}

/** Clicks inside don't open or close the row. */
const Apart: Component<{ children: JSX.Element }> = (props) => (
  <TightNoShrinkClusterRow onClick={(e: MouseEvent) => e.stopPropagation()}>
    {props.children}
  </TightNoShrinkClusterRow>
);

const Name: Component<{ row: AssemblyRow }> = (props) => (
  <GrowClusterRow>
    <Show when={props.row.color}>
      {(color) => (
        <ScenarioGlyph
          color={color()}
          shape="circle"
          filled={props.row.selected}
        />
      )}
    </Show>
    {/* On a narrow screen the note goes under the name. */}
    <WrappedClusterRow>
      <Show when={props.row.onPress} fallback={<WholeDates text={props.row.name} />}>
        {(press) => (
          <NameButton
            active={props.row.selected === true}
            aria-pressed={attrValue(props.row.selected === true)}
            onClick={(e: MouseEvent) => {
              e.stopPropagation();
              press()();
            }}
          >
            <WholeDates text={props.row.name} />
          </NameButton>
        )}
      </Show>
      <Show when={props.row.note}>
        {(note) => <TextSublabel>{note()}</TextSublabel>}
      </Show>
    </WrappedClusterRow>
  </GrowClusterRow>
);

const Actions: Component<{ actions: AssemblyActions }> = (props) => (
  <Apart>
    <Show when={props.actions.only}>
      {(only) => <TooltipIconButton icon="filter" {...only()} />}
    </Show>
    <Show when={props.actions.putIn}>
      {(putIn) => <TooltipIconButton icon="plus" {...putIn()} />}
    </Show>
    <Show when={props.actions.edit}>
      {(edit) => <TooltipIconButton icon="edit" {...edit()} />}
    </Show>
    <Show when={props.actions.remove}>
      {(remove) => <RemoveButton remove={remove()} />}
    </Show>
    <Show when={props.actions.pin}>
      {(pin) => (
        <SmallButton
          tone={pin().pinned ? "accent" : undefined}
          aria-pressed={attrValue(pin().pinned)}
          title={pin().label}
          disabled={pin().disabled}
          onClick={pin().onClick}
        >
          Pin
        </SmallButton>
      )}
    </Show>
    <Show when={props.actions.open}>
      {(open) => <TooltipIconButton icon="arrow-up-right" {...open()} />}
    </Show>
  </Apart>
);

const idOf = (row: AssemblyRow): string => row.id;

/** One row object for each id, whose fields read the newest row. The table then
 *  keeps the row's cells, and the keyboard's place, when the page passes a new
 *  list. */
const liveRow = (row: Accessor<AssemblyRow>): AssemblyRow => {
  const parts = liveById(() => row().parts ?? [], idOf, liveRow);
  return {
    get id() {
      return row().id;
    },
    get name() {
      return row().name;
    },
    get color() {
      return row().color;
    },
    get selected() {
      return row().selected;
    },
    get note() {
      return row().note;
    },
    get actions() {
      return row().actions;
    },
    get onPress() {
      return row().onPress;
    },
    get drag() {
      return row().drag;
    },
    get drop() {
      return row().drop;
    },
    get parts() {
      return parts();
    },
  };
};

export const AssemblyTree: Component<AssemblyTreeProps> = (props) => {
  const rows = liveById(() => props.rows, idOf, liveRow);
  return (
    <TreeTable<AssemblyRow>
      data={rows()}
      childrenOf={(row) => row.parts}
      getRowId={(row) => row.id}
      getRowLabel={(row) => row.name}
      expanded={props.expanded}
      onToggle={props.onToggle}
      add={props.add}
      rowDrag={(row) => row.drag}
      rowDrop={(row) => row.drop}
      emptyMessage={props.emptyMessage}
      fill
      compact
      hoverable
      columns={[
        {
          id: "name",
          header: props.label,
          // One cell for both, so a row keeps room only for its own buttons.
          accessor: (row) => (
            <GrowClusterRow>
              <Name row={row} />
              <Actions actions={row.actions} />
            </GrowClusterRow>
          ),
        },
      ]}
    />
  );
};
