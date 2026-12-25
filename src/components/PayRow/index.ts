// Base (PayRow) is intentionally NOT exported — use curried variants ONLY.
export {
  RolePayRow,
  GroupPayRow,
  StackedRolePayRow,
  StackedGroupPayRow,
  createPayRow,
} from "./PayRow";
export { PayRowList, PayRowIndent } from "./columns";
export type { PayRowDataProps } from "./PayRow";
export { LaterRolesRow } from "./LaterRolesRow";
export type { LaterRole, LaterRolesRowProps } from "./LaterRolesRow";
export { RowNameField } from "./RowNameField";
export type { RowNameFieldProps } from "./RowNameField";
export { createRoleLift } from "./createRoleLift";
export type { GroupDropHandle, RoleLift, RoleLiftHandle, RoleLiftOptions } from "./createRoleLift";
export type { DropState, LiftedRole } from "./liftState";
