// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// PopoverMenu — Atomic Primitive (Depth 1)
// Tags: shows:menu, shows:button, does:click, does:dismiss, data:list, role:overlay
// Owns CSS (PopoverMenu.css), no component imports beyond external libs.
// Only data/type imports from sibling Primitives (ICON_PATHS, IconName).
// Trigger button with positioned action menu.
// ============================================
import { attrValue, mergeProps } from "../../internal/solid-compat";
import { For, Show } from "solid-js";
import { createSignal, onCleanup } from "../../internal/solid-compat";
import { type JSX, Portal } from "@solidjs/web";
import { join, map } from "../../fn";
import { ICON_PATHS } from "../Icon/Icon";
import type { IconName } from "../Icon/Icon";
import { type MenuPlacement, placeMenu } from "./placement";
import "../../internal/style/barButton.css";
import "../../internal/style/touchTarget.css";
import "./PopoverMenu.css";

export interface PopoverMenuItem<Id extends string = string> {
  id: Id;
  label: string;
  icon?: IconName;
  /**
   * Marks the item as the current selection. It gets the
   * `sui-popover-menu__item--active` class and `aria-current="true"`. The role
   * stays `menuitem`, so this is a "you are here" mark, not a checkbox.
   */
  active?: boolean;
  /**
   * The item's group. A heading with this text goes above the first item of
   * each run of items that share a group (e.g. "Reports" over its pages in a
   * nav's overflow menu). The heading is not a menu item: no focus, no select.
   */
  group?: string;
  /**
   * A row the reader cannot choose now. It draws grayed, sets
   * `aria-disabled`, and a click or Enter does nothing. It keeps its focus
   * stop, so the keyboard still reaches it and reads its `description`.
   */
  disabled?: boolean;
  /** A muted second line under the label, e.g. the reason a row is off. */
  description?: string;
  /**
   * The row is a real link to this address (`<a href role="menuitem">`), so a
   * middle-click or "open in new tab" works, and a client-side router's link
   * delegation sees a plain click. Following the link IS the choice: the menu
   * closes and `onSelect` does not run. A disabled row carries no `href`.
   */
  href?: string;
  /**
   * Draws this row as an icon button. A run of `iconOnly` items of one group
   * stands side by side on one line, as a split button. `label` is the button's
   * accessible name and hover text, `active` its checked state. Picking one
   * leaves the menu open. It needs an
   * `icon`; `href`, `description` and `disabled` do not apply.
   */
  iconOnly?: boolean;
}

export interface PopoverMenuProps<Id extends string = string> {
  /** Content rendered inside the trigger button */
  trigger: JSX.Element;
  /**
   * Optional non-interactive header rendered above the items (e.g. the
   * signed-in user's email in an account menu). It is excluded from the
   * keyboard navigation and the menu's a11y semantics (`role="presentation"`,
   * no focus) — purely a labelling slot. Omit it and the panel is byte-identical
   * to before.
   */
  header?: JSX.Element;
  /**
   * Optional non-interactive footer rendered below the items (e.g. an app's
   * version line in an account menu). Like `header`, it has
   * `role="presentation"` and takes no focus. A top border separates it from
   * the items.
   */
  footer?: JSX.Element;
  /** Menu items (at least one required) */
  items: [PopoverMenuItem<Id>, ...PopoverMenuItem<Id>[]];
  /** Called when an item is selected */
  onSelect: (id: Id) => void;
  /** Menu alignment relative to trigger */
  align?: "left" | "right";
  /** Trigger button size */
  size?: "sm" | "md";
  /**
   * The glyph after the trigger's content. Default `"chevron-down"`, which
   * turns over while the menu is open. Any other glyph (a `"menu"`
   * hamburger) stays still.
   */
  caretIcon?: IconName;
  /**
   * Accessible name for the trigger button, applied as its `aria-label`. Use it
   * when the trigger content is an avatar or icon with no text of its own.
   * Omit it and the trigger carries no `aria-label`, exactly as before.
   */
  triggerLabel?: string;
  /**
   * How the trigger looks. `"button"` (default): a small ghost button.
   * `"nav"`: a nav link, as `NavLink` draws it, for a drop-down in a nav bar.
   * `"outlined"`: the small button with a border, as a plain `SmallButton`
   * draws it, for a drop-down that sits among bordered buttons.
   * `"bar"`: the shared button of an app's top bar, as tall as the bell and
   * the icon buttons beside it (src/internal/style/barButton.css).
   * `"row"`: a whole row of a list, with a dashed outline and muted text.
   */
  triggerStyle?: "button" | "nav" | "outlined" | "bar" | "row";
  /** With `triggerStyle="nav"`: draw the trigger as the active link (one of its items is the current page). */
  triggerActive?: boolean;
}

/** The items with the group heading each one opens, if any: a heading where the group changes. */
export const groupHeadings = <Id extends string>(
  items: readonly PopoverMenuItem<Id>[],
): { item: PopoverMenuItem<Id>; heading: string | undefined }[] =>
  map(
    (item: PopoverMenuItem<Id>, i: number) => ({
      item,
      heading: item.group !== undefined && item.group !== items[i - 1]?.group ? item.group : undefined,
    }),
    items,
  );

/** One line of the panel: a row, or the icon buttons that share a line. */
export type MenuLine<Id extends string = string> = {
  heading: string | undefined;
  items: [PopoverMenuItem<Id>, ...PopoverMenuItem<Id>[]];
};

/** The panel's lines: each run of `iconOnly` items of one group is one line. */
export const menuLines = <Id extends string>(items: readonly PopoverMenuItem<Id>[]): MenuLine<Id>[] => {
  const lines: MenuLine<Id>[] = [];
  for (const { item, heading } of groupHeadings(items)) {
    const line = lines[lines.length - 1];
    if (item.iconOnly && line?.items[0].iconOnly && line.items[0].group === item.group) line.items.push(item);
    else lines.push({ heading, items: [item] });
  }
  return lines;
};

/** What the keyboard steps through. */
const MENU_ITEM = '[role="menuitem"], [role="menuitemradio"]';

/** Class list for one menu item — adds the modifier when the item is current. */
const itemClass = (active: boolean | undefined, disabled?: boolean): string =>
  join(" ", [
    "sui-popover-menu__item",
    ...(active === true ? ["sui-popover-menu__item--active"] : []),
    ...(disabled === true ? ["sui-popover-menu__item--disabled"] : []),
  ]);

/** What a row shows: its icon, its label, its muted second line. */
const ItemFace = <Id extends string>(props: { item: PopoverMenuItem<Id> }) => (
  <>
    <Show when={props.item.icon}>
      <span class="sui-popover-menu__item-icon">
        <InlineIcon name={props.item.icon!} size="sm" />
      </span>
    </Show>
    <span class="sui-popover-menu__item-label">
      {props.item.label}
      <Show when={props.item.description}>
        <span class="sui-popover-menu__item-description">{props.item.description}</span>
      </Show>
    </span>
  </>
);

/** Pixel size matching the matching Icon size class. */
const ICON_SIZE_PX: Record<"xs" | "sm" | "md" | "lg" | "xl", number> = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 20,
  xl: 24,
};

/** Inline an outline SVG glyph from ICON_PATHS — replaces <Icon> for Primitive purity. */
const InlineIcon = (props: {
  name: IconName;
  size: "xs" | "sm" | "md" | "lg" | "xl";
}) => {
  const px = () => ICON_SIZE_PX[props.size];
  return (
    <svg
      width={px()}
      height={px()}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      innerHTML={ICON_PATHS[props.name].outline}
    />
  );
};

export const PopoverMenu = <Id extends string = string>(
  props: PopoverMenuProps<Id>,
) => {
  const merged = mergeProps(
    {
      align: "right" as const,
      size: "md" as const,
      caretIcon: "chevron-down" as IconName,
    },
    props,
  );
  const [open, setOpen] = createSignal(false);
  // Where the portaled panel stands, in viewport (fixed) coordinates.
  const [pos, setPos] = createSignal<MenuPlacement>();
  let containerRef: HTMLDivElement | undefined;
  let triggerRef: HTMLButtonElement | undefined;
  // The panel is portaled to document.body, so it is NOT inside containerRef;
  // outside-click detection must consult it separately.
  let panelRef: HTMLUListElement | undefined;

  // The panel renders through a Portal (below), so an ancestor with
  // `overflow: clip/hidden/auto` can never clip it. That means it can't be
  // positioned relative to the trigger via CSS `position: absolute` on a shared
  // ancestor — we measure the trigger and position the panel with
  // `position: fixed` in viewport coordinates instead. `placeMenu` picks the
  // side and keeps the panel inside the viewport.
  const placeAs = (menu: { width: number; height: number }) => {
    if (!triggerRef) return;
    setPos(
      placeMenu({
        trigger: triggerRef.getBoundingClientRect(),
        menu,
        viewport: { width: window.innerWidth, height: window.innerHeight },
        align: merged.align,
      }),
    );
  };
  /** The panel's size with nothing cut off: its content and its border. */
  const computePosition = () => {
    if (!panelRef) return;
    const border = panelRef.offsetHeight - panelRef.clientHeight;
    placeAs({ width: panelRef.offsetWidth, height: panelRef.scrollHeight + border });
  };

  const px = (n: number | undefined) => (n === undefined ? undefined : `${n}px`);
  const panelStyle = (): JSX.CSSProperties => {
    const p = pos();
    if (!p) return { position: "fixed" };
    return {
      position: "fixed",
      top: p.side === "below" ? px(p.top) : undefined,
      bottom: p.side === "above" ? px(p.bottom) : undefined,
      left: "left" in p ? px(p.left) : undefined,
      right: "right" in p ? px(p.right) : undefined,
      ...(p.maxHeight === undefined
        ? {}
        : { "max-height": px(p.maxHeight), "box-sizing": "border-box", "overflow-y": "auto", "overscroll-behavior": "contain" }),
    };
  };

  const handleClickOutside = (e: MouseEvent) => {
    const target = e.target as Node;
    const inContainer = containerRef?.contains(target);
    const inPanel = panelRef?.contains(target);
    if (!inContainer && !inPanel) {
      close();
    }
  };

  const handleKeydown = (e: KeyboardEvent) => {
    if (e.key === "Escape") closeToTrigger();
  };

  // The panel is portaled to the end of <body>, so Tab from the trigger never
  // reaches it. The menu takes focus itself on open and hands it back to the
  // trigger when it closes from the keyboard or a choice (WAI-ARIA menu button).
  const menuItems = (): HTMLElement[] =>
    panelRef
      ? Array.from(panelRef.querySelectorAll<HTMLElement>(MENU_ITEM))
      : [];

  /** Focus the item `step` places from the focused one, wrapping at both ends. */
  const focusStep = (step: number) => {
    const all = menuItems();
    if (all.length === 0) return;
    const at = all.indexOf(document.activeElement as HTMLElement);
    const next = (at + step + all.length) % all.length;
    all[at < 0 && step < 0 ? all.length - 1 : next]?.focus();
  };

  const handleItemNav = (e: KeyboardEvent) => {
    const steps: Record<string, number> = { ArrowDown: 1, ArrowUp: -1 };
    if (e.key in steps) {
      e.preventDefault();
      focusStep(steps[e.key]);
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      const all = menuItems();
      all[e.key === "Home" ? 0 : all.length - 1]?.focus();
    }
  };

  /** Left and Right step along a line of icon buttons, wrapping at its ends. */
  const handleSplitNav = (e: KeyboardEvent & { currentTarget: HTMLElement }) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (step === undefined) return handleItemNav(e);
    e.preventDefault();
    const line = Array.from(e.currentTarget.parentElement?.querySelectorAll<HTMLElement>(MENU_ITEM) ?? []);
    line[(line.indexOf(e.currentTarget) + step + line.length) % line.length]?.focus();
  };

  /** A line of icon buttons, joined as a split button. */
  const SplitLine = (line: MenuLine<Id>) => (
    <li class="sui-popover-menu__split-line" role="none">
      {/* biome-ignore lint/a11y/useSemanticElements: a group of menuitemradio inside a menu (WAI-ARIA), not a form fieldset */}
      <div class="sui-popover-menu__split" role="group" aria-label={attrValue(line.items[0].group)}>
        <For each={line.items}>
          {(item) => (
            <button
              type="button"
              class={join(" ", [
                "sui-popover-menu__split-item",
                ...(item.active === true ? ["sui-popover-menu__split-item--active"] : []),
              ])}
              role="menuitemradio"
              aria-checked={attrValue(item.active === true ? "true" : "false")}
              aria-label={attrValue(item.label)}
              title={item.label}
              onClick={(e) => pick(item.id, e.currentTarget)}
              onKeyDown={handleSplitNav}
            >
              <Show when={item.icon}>{(icon) => <InlineIcon name={icon()} size="md" />}</Show>
            </button>
          )}
        </For>
      </div>
    </li>
  );

  // Keep the fixed-positioned panel pinned to the trigger as the page scrolls
  // or resizes (capture phase catches scrolling in any ancestor container).
  // The panel's own scroll moves nothing.
  const handleReposition = (e: Event) => {
    if (e.target instanceof Node && panelRef?.contains(e.target)) return;
    computePosition();
  };

  const setupListeners = () => {
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeydown);
    window.addEventListener("scroll", handleReposition, true);
    window.addEventListener("resize", handleReposition);
  };

  const teardownListeners = () => {
    document.removeEventListener("mousedown", handleClickOutside);
    document.removeEventListener("keydown", handleKeydown);
    window.removeEventListener("scroll", handleReposition, true);
    window.removeEventListener("resize", handleReposition);
  };

  const close = () => {
    setOpen(false);
    teardownListeners();
  };

  const closeToTrigger = () => {
    close();
    triggerRef?.focus();
  };

  onCleanup(teardownListeners);

  const toggle = () => {
    if (open()) {
      close();
    } else {
      setOpen(true);
      // The panel is in the page now, so its size is known before the first
      // paint. It stands at its trigger's edge first, because its labels wrap
      // to the room that is there.
      placeAs({ width: 0, height: 0 });
      computePosition();
      setupListeners();
      requestAnimationFrame(() => menuItems()[0]?.focus());
    }
  };

  const select = (id: Id) => {
    try {
      merged.onSelect(id);
    } finally {
      closeToTrigger();
    }
  };

  /** A pick on a split line is a toggle, not a command: it applies and the menu stays, so choices can be compared.
   *  The app's new items may redraw the line, so focus goes back by place. */
  const pick = (id: Id, button: HTMLElement) => {
    const at = menuItems().indexOf(button);
    merged.onSelect(id);
    requestAnimationFrame(() => {
      if (!open()) return;
      computePosition();
      menuItems()[at]?.focus();
    });
  };

  const containerClass = () => {
    const classes = ["sui-popover-menu"];
    classes.push(`sui-popover-menu--align-${merged.align}`);
    if (merged.triggerStyle === "row") classes.push("sui-popover-menu--row");
    if (open()) classes.push("sui-popover-menu--open");
    return classes.join(" ");
  };

  /** Only the chevron turns over when open; another glyph stays still. */
  const caretClass = () =>
    merged.caretIcon === "chevron-down"
      ? "sui-popover-menu__caret"
      : "sui-popover-menu__caret sui-popover-menu__caret--still";

  const triggerClass = () =>
    merged.triggerStyle === "nav"
      ? `sui-popover-menu__trigger sui-popover-menu__trigger--nav${merged.triggerActive ? " sui-popover-menu__trigger--active" : ""}`
      : merged.triggerStyle === "bar"
        ? "sui-popover-menu__trigger sui-bar-button"
        : merged.triggerStyle === "row"
          ? "sui-popover-menu__trigger sui-popover-menu__trigger--row"
          : `sui-popover-menu__trigger sui-popover-menu__trigger--${merged.size}${
              merged.triggerStyle === "outlined" ? " sui-popover-menu__trigger--outlined" : ""
            }`;

  return (
    <div class={containerClass()} ref={containerRef}>
      <button
        type="button"
        class={triggerClass()}
        onClick={toggle}
        ref={triggerRef}
        aria-label={attrValue(merged.triggerLabel)}
        aria-haspopup="menu"
        aria-expanded={attrValue(open())}
      >
        <span class="sui-popover-menu__trigger-content">
          {merged.trigger}
          <span class={caretClass()}>
            <InlineIcon name={merged.caretIcon} size="xs" />
          </span>
        </span>
      </button>

      <Show when={open()}>
        {/* Portaled to document.body so no ancestor's overflow can clip it;
            positioned via inline fixed coords measured from the trigger. */}
        <Portal>
          <ul
            class="sui-popover-menu__panel"
            ref={panelRef}
            style={panelStyle()}
            // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: ARIA menu composite — the <ul> is the menu, its <li>s the menuitems; keyboard handled on the items
            role="menu"
          >
            <Show when={merged.header}>
              <li class="sui-popover-menu__header" role="presentation">
                {merged.header}
              </li>
            </Show>
            <For each={menuLines(merged.items)}>
              {({ heading, items }) => {
                const item = items[0];
                return (
                <>
                <Show when={heading}>
                  <li class="sui-popover-menu__group" role="presentation">
                    {heading}
                  </li>
                </Show>
                <Show when={item.iconOnly !== true} fallback={SplitLine({ heading, items })}>
                <Show
                  when={item.disabled !== true && item.href}
                  fallback={
                // biome-ignore lint/a11y/useFocusableInteractive: Solid 2 spells it `tabindex`, which the rule does not read.
                <li
                  class={itemClass(item.active, item.disabled)}
                  aria-current={attrValue(item.active === true ? "true" : undefined)}
                  aria-disabled={attrValue(item.disabled === true ? "true" : undefined)}
                  // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: intentional ARIA menu composite — <ul> panel with role="menuitem" <li>s; full keyboard support (tabIndex + Enter/Space onKeyDown) provided below
                  role="menuitem"
                  tabindex={0}
                  onClick={() => {
                    if (item.disabled !== true) select(item.id);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      if (item.disabled !== true) select(item.id);
                    } else handleItemNav(e);
                  }}
                >
                  <ItemFace item={item} />
                </li>
                  }
                >
                  {(href) => (
                    <li role="none">
                      <a
                        class={`${itemClass(item.active)} sui-popover-menu__item--link`}
                        href={href()}
                        aria-current={attrValue(item.active === true ? "page" : undefined)}
                        role="menuitem"
                        tabindex={0}
                        onClick={closeToTrigger}
                        onKeyDown={(e) => {
                          // Enter follows a link by itself; Space does not.
                          if (e.key === " ") {
                            e.preventDefault();
                            e.currentTarget.click();
                          } else handleItemNav(e);
                        }}
                      >
                        <ItemFace item={item} />
                      </a>
                    </li>
                  )}
                </Show>
                </Show>
                </>
                );
              }}
            </For>
            <Show when={merged.footer}>
              <li class="sui-popover-menu__footer" role="presentation">
                {merged.footer}
              </li>
            </Show>
          </ul>
        </Portal>
      </Show>
    </div>
  );
};
