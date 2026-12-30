// ============================================
// PopoverMenu curried variants — Atomic Primitive (Depth 1)
// Tags: shows:menu, shows:button, does:click, does:dismiss, data:list, role:overlay
// ============================================
import { mergeProps, splitProps } from "../../internal/solid-compat";
import { PopoverMenu, type PopoverMenuProps } from "./PopoverMenu";

/** Right-aligned, small trigger — common header use case. */
export const RightPopoverMenu = <Id extends string = string>(
  props: Omit<PopoverMenuProps<Id>, "align" | "size">,
) => {
  const merged = mergeProps(
    { align: "right" as const, size: "sm" as const },
    props,
  );
  return <PopoverMenu {...merged} />;
};

/** A whole row of a list that opens a menu: as wide as the list, a dashed
 *  outline, muted text and a chevron after it. First use: `LaterRolesRow`. */
export const RowPopoverMenu = <Id extends string = string>(
  props: Omit<PopoverMenuProps<Id>, "align" | "size" | "triggerStyle" | "triggerActive" | "caretIcon">,
) => {
  const merged = mergeProps(
    { align: "left" as const, triggerStyle: "row" as const, caretIcon: "chevron-right" as const },
    props,
  );
  return <PopoverMenu {...merged} />;
};

/** Props for {@link SubHeaderMenu}: PopoverMenu's data props, with the
 *  trigger's text as a `label` string. */
export type SubHeaderMenuProps<Id extends string = string> = Omit<
  PopoverMenuProps<Id>,
  "align" | "size" | "triggerStyle" | "triggerActive" | "trigger"
> & {
  /** The trigger's visible text. Also its accessible name unless
   *  `triggerLabel` names it otherwise. */
  label: string;
};

/**
 * A page sub-header's drop-down: the small outlined trigger, left-aligned so
 * the menu grows right, into the page. The trigger's text is the `label`
 * string, so a call site passes no markup.
 *
 * Approved by the owner, 2026-12-10.
 */
export const SubHeaderMenu = <Id extends string = string>(
  props: SubHeaderMenuProps<Id>,
) => {
  const [local, rest] = splitProps(props, ["label"]);
  return (
    <PopoverMenu
      {...rest}
      trigger={local.label}
      triggerStyle="outlined"
      size="sm"
      align="left"
    />
  );
};
