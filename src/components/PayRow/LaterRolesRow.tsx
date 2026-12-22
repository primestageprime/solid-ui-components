// ============================================
// LaterRolesRow — Composite (Depth 2)
// Tags: shows:menu, shows:button, does:click, data:list, role:control
// Owns zero CSS files and zero inline style={} (composes RowPopoverMenu).
//
// THE LAST ROW OF A PayRowList when some roles start after the day in view:
// a dashed outline and muted text, "2 roles start later ›". It opens a menu
// of those roles, each with its start day, and a pick hands back the role's id.
// ============================================
import { type Component, Show } from "solid-js";
import { map } from "../../fn";
import { type PopoverMenuItem, RowPopoverMenu } from "../PopoverMenu";

/** A role that starts later. */
export interface LaterRole {
  readonly id: string;
  readonly name: string;
  /** Its start day, already formatted ("Starts 1 March"). */
  readonly start: string;
}

export interface LaterRolesRowProps {
  /** The roles, in the order the menu lists them. With none, no row is drawn. */
  roles: readonly LaterRole[];
  /** Called with the id of the role that was picked. */
  onPick: (id: string) => void;
}

/** "1 role starts later", "2 roles start later". */
export const laterRolesText = (count: number): string => (count === 1 ? "1 role starts later" : `${count} roles start later`);

const itemOf = (role: LaterRole): PopoverMenuItem => ({ id: role.id, label: role.name, description: role.start });

/** The last row of a payroll list: "2 roles start later", opening a menu of
 *  those roles with their start days. A pick hands back the role's id. */
export const LaterRolesRow: Component<LaterRolesRowProps> = (props) => (
  <Show when={props.roles.length > 0}>
    <RowPopoverMenu
      trigger={laterRolesText(props.roles.length)}
      items={map(itemOf, props.roles) as [PopoverMenuItem, ...PopoverMenuItem[]]}
      onSelect={(id: string) => props.onPick(id)}
    />
  </Show>
);
