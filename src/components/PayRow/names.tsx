// ============================================
// PayRow/names — Composite (Depth 2)
// A payroll row's name column: the name (rename, or toggle a group), its badge
// and, on a one-line row, the ⋯ menu.
// ============================================
import { attrValue, onMount } from "../../internal/solid-compat";
import { ownedRef } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import { type JSX, Dynamic } from "@solidjs/web";
import { SmStatusBadge } from "../Badge";
import {
  RoundDisclosureButton,
  RowNameButton,
  SmallGhostButton,
} from "../Button";
import { Icon } from "../Icon";
import { PopoverMenu, type PopoverMenuItem } from "../PopoverMenu";
import { RowNameLabel, StruckRowNameLabel } from "../Text";
import type { PayRowProps } from "./PayRow";
import { BadgeText, FITTED_BADGE, NameBadgeSlot, nameBadgeStyleOf, nameStyleOf, GroupNameColumn, NameColumn, BadgedNameEditorSlot, NameEditorSlot, NameSlot, StackedNameColumn, StackedNameLine, StackedNameSlot, StackedNames } from "./columns";
import { StackedDelta } from "./amounts";
import { bindGrip } from "./createRoleLift";
import { RowPeople } from "./RowPeople";

type NameProps = Pick<
  PayRowProps,
  | "name"
  | "group"
  | "badge"
  | "expanded"
  | "onToggle"
  | "onRename"
  | "nameEditor"
  | "struck"
  | "menu"
  | "onMenu" | "lift"
  | "delta"
  | "people"
  | "onRenamePerson"
  | "personEditor"
  | "heads"
>;

/** The ⋯ menu, when the row has one. */
export const RowMenu: Component<
  Pick<PayRowProps, "menu" | "onMenu" | "name">
> = (props) => (
  <Show
    when={
      props.menu !== undefined && props.menu.length > 0 ? props.menu : undefined
    }
  >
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

const NameBadge: Component<Pick<PayRowProps, "badge" | "layout">> = (p) => (
  <Show when={p.badge}>
    {(b) => (
      <NameBadgeSlot data-name-badge="" style={nameBadgeStyleOf(b(), p.layout)}>
        <SmStatusBadge title={b()} style={FITTED_BADGE}>
          <BadgeText>{b()}</BadgeText>
        </SmStatusBadge>
      </NameBadgeSlot>
    )}
  </Show>
);

const openLabel = (p: Pick<PayRowProps, "expanded" | "name">): string =>
  `${p.expanded ? "Close" : "Open"} ${p.name}`;

/** The one-line row's name column, ⋯ included. */
export const LineName: Component<NameProps> = (p) => (
  <Show
    when={p.group}
    fallback={
      <NameColumn>
        <NameSlot>
          <Show
            when={p.nameEditor}
            fallback={
              <Show
                when={p.onRename !== undefined && !p.struck}
                fallback={<RowNameLabel title={p.name}>{p.name}</RowNameLabel>}
              >
                <RowNameButton
                  aria-label={`Rename ${p.name}`}
                  title={p.name}
                  onClick={() => p.onRename?.()}
                >
                  <RowNameLabel>{p.name}</RowNameLabel>
                </RowNameButton>
              </Show>
            }
          >
            {(editor) => editor()}
          </Show>
        </NameSlot>
        <NameBadge badge={p.badge} />
        <RowMenu menu={p.menu} onMenu={p.onMenu} name={p.name} />
      </NameColumn>
    }
  >
    <GroupNameColumn data-group-name="">
      <SmallGhostButton
        aria-expanded={attrValue(p.expanded ?? false)}
        aria-label={attrValue(openLabel(p))}
        onClick={() => p.onToggle?.()}
      >
        <Icon name={p.expanded ? "chevron-down" : "chevron-right"} size="xs" />
        <RowNameLabel>{p.name}</RowNameLabel>
      </SmallGhostButton>
      <NameBadge badge={p.badge} />
      <RowMenu menu={p.menu} onMenu={p.onMenu} name={p.name} />
    </GroupNameColumn>
  </Show>
);

/** A two-line row's name: a button when it renames, else plain text. */
const StackedNameText: Component<NameProps> = (p): JSX.Element => (
  <Show
    when={!p.struck}
    fallback={<StruckRowNameLabel title={p.name}>{p.name}</StruckRowNameLabel>}
  >
    <Show
      when={p.onRename !== undefined}
      fallback={<RowNameLabel title={p.name}>{p.name}</RowNameLabel>}
    >
      <RowNameButton
        aria-label={`Rename ${p.name}`}
        title={p.name}
        onClick={() => p.onRename?.()}
      >
        <RowNameLabel>{p.name}</RowNameLabel>
      </RowNameButton>
    </Show>
  </Show>
);

/** The two-line row's name column. A group opens from the round button. With
 *  no `onRename` its name is plain text, and a tap on it is a tap on the row,
 *  which toggles too (`togglesRow`). */
export const StackedName: Component<NameProps> = (p) => {
  let column: HTMLElement | undefined;
  // A removed role stays where it is.
  const lift = () => (p.group || p.struck ? undefined : p.lift);
  const grip = () => (lift() === undefined ? "none" : lift()?.offset() ? "lifted" : "ready");
  onMount(() => {
    if (column) bindGrip(column, lift);
  });
  return (
  <StackedNameColumn
    ref={ownedRef((el: HTMLElement) => (column = el))}
    data-group-name={attrValue(p.group ? "" : undefined)}
    style={nameStyleOf(p.struck, grip())}
  >
    <Show when={p.onToggle !== undefined}>
      <RoundDisclosureButton aria-expanded={attrValue(p.expanded ?? false)} aria-label={attrValue(openLabel(p))} onClick={() => p.onToggle?.()}>
        <Icon name="chevron-right" variant="solid" size="sm" />
      </RoundDisclosureButton>
    </Show>
    <StackedNames>
      <StackedNameLine>
        <Show
          when={p.nameEditor}
          fallback={
            <StackedNameSlot>
              <StackedNameText {...p} />
            </StackedNameSlot>
          }
        >
          {(editor) => (
            <Dynamic component={p.badge ? BadgedNameEditorSlot : NameEditorSlot}>{editor()}</Dynamic>
          )}
        </Show>
        <NameBadge badge={p.badge} layout="stacked" />
        <StackedDelta delta={p.delta} />
      </StackedNameLine>
      <RowPeople
        people={p.people ?? []}
        heads={p.heads}
        {...(p.struck ? {} : { onRename: p.onRenamePerson, editor: p.personEditor })}
      />
    </StackedNames>
  </StackedNameColumn>
  );
};

const CONTROLS =
  'button, a, input, select, textarea, label, [role="menu"], [role="slider"]:not([aria-readonly="true"])';

/** True when a press on a group row toggles it: on its bar, or on a part with
 *  no control of its own. A menu's panel is outside the row in the page, but
 *  its events still reach the row's handler, so the row must hold the target. */
export const togglesRow = (
  row: Element,
  target: EventTarget | null,
): boolean => {
  if (!(target instanceof Element) || !row.contains(target)) return false;
  const control = target.closest(CONTROLS);
  return control === null || !row.contains(control);
};
