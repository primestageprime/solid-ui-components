// ============================================
// GroupToggle — a group column's roll-out cover. Composite (Depth 2), private
// to MutationDial; lowercase so it is not a component entry. Split out of
// dial.tsx to keep it under 500 lines.
//
// THE WHOLE COLUMN IS THE TOGGLE (a group column, the approved payroll
// prototype): a cover button behind the content. Group look 9 (owner,
// 2026-12-03): its hover fill reaches the card's border, and the chevron sits
// in a folder tab on the column's right side, the hinge of the roll-out. The
// chevron points right when closed and left when open.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import { Dynamic } from "@solidjs/web";
import { ColumnToggleButton, OpenColumnToggleButton } from "../Button";
import { Icon } from "../Icon";
import { ClosedFolderTabBox, OpenFolderTabBox } from "../Layout";

export interface GroupToggleProps {
  /** The column's name, for the words. */
  label: string;
  /** The group's roles are rolled out. */
  expanded: boolean;
  onToggle: () => void;
}

export const GroupToggle: Component<GroupToggleProps> = (props) => (
  <Dynamic
    component={props.expanded ? OpenColumnToggleButton : ColumnToggleButton}
    aria-expanded={attrValue(props.expanded)}
    aria-label={`${props.expanded ? "Roll up" : "Roll out"} ${props.label}`}
    title={props.expanded ? "Roll up" : "Roll out"}
    onClick={() => props.onToggle()}
  >
    <Show
      when={props.expanded}
      fallback={
        <ClosedFolderTabBox data-folder-tab="closed">
          <Icon name="chevron-right" size="sm" />
        </ClosedFolderTabBox>
      }
    >
      <OpenFolderTabBox data-folder-tab="open">
        <Icon name="chevron-right" size="sm" flipped />
      </OpenFolderTabBox>
    </Show>
  </Dynamic>
);

/** The column's `data-group-column`: "open" or "closed" for a group column. */
export const groupColumnOf = (
  onToggle: (() => void) | undefined,
  expanded: boolean | undefined,
): "open" | "closed" | undefined =>
  onToggle === undefined ? undefined : expanded === true ? "open" : "closed";
