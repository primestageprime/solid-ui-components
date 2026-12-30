// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// OverflowNav — Pure Composite (Depth 2)
// Tags: shows:tabs, shows:menu, does:navigate, does:select, data:list, role:toolbar
// Composes Row (Layout Primitive) + NavLink (Atomic Primitive)
// + PopoverMenu (Atomic Primitive) + Button (Atomic Primitive, the
// close affordance on closable items) + Tooltip (the reason on a
// disabled item).
//
// Owns zero CSS files and zero inline `style={}` other than
// `style={props.style}` passthrough. All visual treatment lives in
// the composed Primitives' own CSS files.
//
// Horizontal list of nav items that automatically collapses items
// that don't fit into a trailing kebab overflow menu, re-evaluated
// on container resize.
//
// Fold rules live in the pure `overflowNavVisibleCount` (./fold.ts). Natural
// widths are RE-MEASURED on every container resize, when items/labels/badges
// change, and once web fonts settle (G16: widths cached once went stale, so a
// narrowed nav kept every tab inline; a 0px container never folded at all).
//
// Groups: an item with `children` is a drop-down (a nav-styled PopoverMenu)
// inline, and a headed section of its children in the kebab.
//
// A labelled trigger (`overflowLabel`) and a hover-revealed × (`closeOnHover`,
// CSS in NavLink.css) are opt-in; omit them and the nav is as it always was.
//
// Two optional extras:
// - Closable items (`closable: true` + the nav's `onClose(id)`) render
//   a trailing close button beside the NavLink. Closing is the app's
//   call — OverflowNav only reports the id.
// - `overflowItems`: items the app puts in the kebab regardless of
//   width (e.g. hidden tabs the reader can re-open). They list after
//   any width-spilled items; the kebab is shown whenever either list
//   is non-empty. Kebab rows keep `active`.
// ============================================
import { trackedEffect, attrValue, onMount, mergeProps } from "../../internal/solid-compat";
import { ownedRef, createSignal } from "../../internal/solid-compat";
import { type Component, For, Show } from "solid-js";
import { type JSX, isServer } from "@solidjs/web";
import { Row } from "../Layout/Row";
import { NavLink, type NavLinkColor } from "../Navigation/NavLink";
import { TightNoShrinkClusterRow } from "../Layout/variants";
import { Button } from "../Button/Button";
import { Tooltip } from "../Tooltip/Tooltip";
import { PopoverMenu, type PopoverMenuItem } from "../PopoverMenu/PopoverMenu";
import { observeSize } from "../../internal/dom/observeSize";
import { map, flatMap, find, some } from "../../fn";
import { overflowNavVisibleCount, overflowTriggerReservePx } from "./fold";

export interface OverflowNavItem {
  /** Stable id — used as the PopoverMenu select id when this item overflows. */
  id: string;
  /** Visible label rendered in both the inline NavLink and the overflow menu row. */
  label: string;
  /** Anchor href (mirrors NavLink). */
  href?: string;
  /** Active state (mirrors NavLink). */
  active?: boolean;
  /** Color variant (mirrors NavLink). */
  color?: NavLinkColor;
  /** Optional badge (mirrors NavLink). */
  badge?: string | number;
  /** Optional click handler. Forwarded to the underlying anchor; also fires when the item is selected from the overflow menu. */
  onClick?: (event?: MouseEvent) => void;
  /**
   * Shows a trailing close button beside the inline link. Clicking it calls
   * the nav's `onClose(id)` (not `onClick`). Ignored inside the kebab — a
   * kebab row selects, it never closes. No effect without `onClose`.
   */
  closable?: boolean;
  /**
   * A GROUP: the item is a drop-down of these items, not a link. Inline it is
   * a nav-styled `PopoverMenu`, drawn active when it or a child is active.
   * In the kebab its children list under a heading with its label. Choosing a
   * child fires that child's `onClick` (or follows its `href`). One level only.
   */
  children?: OverflowNavItem[];
  /**
   * A tab the reader cannot open now. Inline it is a grayed NavLink that
   * ignores a click; in the kebab it is a grayed row that cannot be chosen.
   * Give `disabledReason` too: a grayed tab must say why.
   */
  disabled?: boolean;
  /**
   * Why the tab is off. Inline it is a tooltip on the tab (hover or keyboard
   * focus); in the kebab it is the row's muted second line.
   */
  disabledReason?: string;
}

/** An item with no children is a link; one with children is a group. */
const isGroup = (
  item: OverflowNavItem,
): item is OverflowNavItem & { children: OverflowNavItem[] } =>
  (item.children?.length ?? 0) > 0;

/**
 * Every item that a menu row can choose: links as they are, and each group's
 * children with the group's label as their `group`. The kebab lists these.
 */
export const overflowNavMenuRows = (
  items: readonly OverflowNavItem[],
): { item: OverflowNavItem; group?: string }[] =>
  flatMap(
    (item: OverflowNavItem) =>
      isGroup(item)
        ? map(
            (child: OverflowNavItem) => ({ item: child, group: item.label }),
            item.children,
          )
        : [{ item }],
    items,
  );

export interface OverflowNavProps {
  /** Items to render inline; any that don't fit spill into the kebab. */
  items: OverflowNavItem[];
  /**
   * Items that always live in the kebab, whatever the width — listed after
   * width-spilled items. Selecting one fires its `onClick` (or follows its
   * `href`), same as a spilled item. Default: none.
   */
  overflowItems?: OverflowNavItem[];
  /** Called with an item's id when its close button is clicked (see `closable`). */
  onClose?: (id: string) => void;
  /** Gap between inline NavLink items (forwarded to Row). Default `"sm"`. */
  gap?: "xs" | "sm";
  /** Vertical alignment of inline items (forwarded to Row). Default `"center"`. */
  align?: "start" | "center" | "end" | "stretch" | "baseline";
  /**
   * Where the inline items sit along the row (forwarded to Row). Omitted =>
   * packed to the start, exactly as before. `"center"` centres them INSIDE the
   * nav's own box, which still fills its container — the only way to centre a
   * nav that must measure that container to fold: centring the nav from
   * outside shrinks its box to its content, so it never sees less room and
   * never folds. Curried as `CenteredOverflowNav`.
   */
  justify?: "center";
  /**
   * Text for the overflow trigger ("More"), drawn with the caret in place of
   * the ⋮ glyph. The trigger's accessible name is this text. The fold reserves
   * a wider trigger for it. Default: the ⋮ kebab, unchanged.
   */
  overflowLabel?: string;
  /**
   * Hide each closable item's × until the item is hovered or has focus inside
   * it. The × keeps its space (no layout shift) and stays in the tab order, so
   * a keyboard user reaches it and sees it on focus. Default false.
   */
  closeOnHover?: boolean;
  /** Class appended to the outer Row. */
  class?: string;
  /** Passthrough inline style on the outer Row. */
  style?: JSX.CSSProperties | string;
}

export const OverflowNav: Component<OverflowNavProps> = (rawProps) => {
  const props = mergeProps(
    { gap: "sm" as const, align: "center" as const },
    rawProps,
  );

  let containerRef: HTMLDivElement | undefined;
  // Per-item refs (the NavLink, or its closable wrapper), indexed in
  // lock-step with props.items.
  const itemRefs: HTMLElement[] = [];
  // Cached natural widths (offsetWidth at measurement time), indexed alongside items.
  const [naturalWidths, setNaturalWidths] = createSignal<number[]>([]);
  // How many leading items are rendered inline (the rest are in the overflow menu).
  const [visibleCount, setVisibleCount] = createSignal<number>(
    rawProps.items.length,
  );

  // Approximate gap-in-pixels for the Row gap token — used in the budget math.
  const gapPx = () => {
    switch (props.gap) {
      case "xs":
        return 4;
      case "sm":
        return 8;
      default:
        return 8;
    }
  };

  const explicitOverflow = (): OverflowNavItem[] => props.overflowItems ?? [];

  const recompute = () => {
    if (!containerRef) return;
    const widths = naturalWidths();
    if (widths.length !== props.items.length) return; // Wait for measurement pass.
    const count = overflowNavVisibleCount({
      containerWidth: containerRef.clientWidth,
      itemWidths: widths,
      gapPx: gapPx(),
      kebabReservePx: overflowTriggerReservePx(props.overflowLabel),
      // An explicit overflow list means the kebab is always there, so its
      // reserve always applies.
      kebabForced: explicitOverflow().length > 0,
    });
    if (count !== null) setVisibleCount(count);
  };

  // Is item i on the page right now? A folded item's ref is left behind,
  // detached, and would measure 0.
  const rendered = (i: number): boolean =>
    i < visibleCount() && itemRefs[i]?.isConnected === true;

  // Measure every RENDERED item's natural width, keeping the last known width
  // for folded ones (a detached ref measures 0, which would read as "fits").
  const measure = () => {
    const previous = naturalWidths();
    const widths: number[] = [];
    for (let i = 0; i < props.items.length; i++) {
      const el = itemRefs[i];
      widths.push(rendered(i) && el ? el.offsetWidth : (previous[i] ?? 0));
    }
    setNaturalWidths(widths);
    recompute();
  };

  // Render everything inline for one frame, then measure all and fold again.
  const remeasureAll = () => {
    setVisibleCount(props.items.length);
    if (isServer) return;
    requestAnimationFrame(measure);
  };

  // A container resize re-measures what is on the page (fonts, theme or a
  // hidden-then-shown parent change natural widths without any prop
  // changing). A FOLDED item never measured (0) can only be measured inline,
  // so that case unfolds for one frame first.
  const onResize = () => {
    const widths = naturalWidths();
    const unknownFolded = some(
      (w: number, i: number) => w <= 0 && !rendered(i),
      widths,
    );
    if (unknownFolded) remeasureAll();
    else measure();
  };

  onMount(() => {
    if (isServer) return;
    // Items are rendered inline (visibleCount starts at items.length) → measure all.
    // Use rAF so layout has settled before reading offsetWidth.
    requestAnimationFrame(measure);
    // Web fonts change every label's width once they load.
    document.fonts?.ready.then(() => remeasureAll());
  });

  // Re-measure when items change. We bump visibleCount to items.length so all
  // items render inline for the next measurement frame, then trim again.
  trackedEffect(() => {
    // Labels, badges and closability change an item's width; the kebab's
    // presence changes the budget. Reading them subscribes to them.
    map(
      (item) => [item.label, item.badge, item.closable, item.children?.length],
      props.items,
    );
    explicitOverflow().length;
    remeasureAll();
  });

  // ResizeObserver on the container → re-measure + recompute.
  trackedEffect(() => {
    if (isServer) return;
    const el = containerRef;
    if (!el) return;
    // observeSize subsumes the hand-rolled rAF coalescing, and adds the
    // change-guard this observer lacked.
    return observeSize(el, onResize);
  });

  // Items that fit inline.
  const visibleItems = () => props.items.slice(0, visibleCount());
  // Items in the overflow menu: width-spilled first, then the explicit list.
  const overflowItems = () => [
    ...props.items.slice(visibleCount()),
    ...explicitOverflow(),
  ];

  // Convert overflow items to PopoverMenu items. The PopoverMenu's `items` type
  // requires at least one item, so we only render the menu when there's spill.
  const menuItems = (): [PopoverMenuItem, ...PopoverMenuItem[]] | null => {
    const spill = overflowItems();
    if (spill.length === 0) return null;
    // Carry `active` so a collapsed tab keeps its selected mark in the menu.
    return map(
      (row: { item: OverflowNavItem; group?: string }) => ({
        id: row.item.id,
        label: row.item.label,
        active: row.item.active,
        group: row.group,
        disabled: row.item.disabled,
        description: row.item.disabled ? row.item.disabledReason : undefined,
      }),
      overflowNavMenuRows(spill),
    ) as [PopoverMenuItem, ...PopoverMenuItem[]];
  };

  /** A link, or a group's child, by id: what a menu row chose. */
  const chosen = (id: string): OverflowNavItem | undefined =>
    find(
      (row: { item: OverflowNavItem }) => row.item.id === id,
      overflowNavMenuRows([...props.items, ...explicitOverflow()]),
    )?.item;

  const follow = (item: OverflowNavItem) => {
    if (item.disabled) return;
    if (item.onClick) {
      item.onClick();
    } else if (item.href) {
      window.location.href = item.href;
    }
  };

  const handleMenuSelect = (id: string) => {
    const item = chosen(id);
    // Replicate anchor activation for keyboard / programmatic selection from the menu.
    if (item) follow(item);
  };

  return (
    <Row
      ref={containerRef}
      gap={props.gap}
      align={props.align}
      justify={props.justify}
      class={props.class}
      style={props.style}
      data-close-on-hover={attrValue(props.closeOnHover ? "" : undefined)}
    >
      <For each={visibleItems()}>
        {(item, i) => {
          const setRef = (el: HTMLElement) => {
            itemRefs[i()] = el;
          };
          const anchor = (ref?: (el: HTMLAnchorElement) => void) => (
            <NavLink
              ref={ownedRef(ref)}
              href={item.href}
              active={item.active}
              color={item.color}
              badge={item.badge}
              disabled={item.disabled}
              onClick={
                item.onClick ? (e: MouseEvent) => item.onClick!(e) : undefined
              }
            >
              {item.label}
            </NavLink>
          );
          // A grayed tab states why in a SUI tooltip. The ref stays on the
          // anchor, so the fold measures the same box as before.
          const link = (ref?: (el: HTMLAnchorElement) => void) =>
            item.disabled && item.disabledReason ? (
              <Tooltip content={item.disabledReason} triggerAs="span">
                {anchor(ref)}
              </Tooltip>
            ) : (
              anchor(ref)
            );
          const group = () =>
            isGroup(item) ? (
              <GroupMenu item={item} ref={ownedRef(setRef)} onChoose={follow} />
            ) : (
              link(setRef)
            );
          return (
            <Show
              when={item.closable && props.onClose && !isGroup(item)}
              fallback={group()}
            >
              <TightNoShrinkClusterRow
                ref={ownedRef(setRef)}
                data-closable-item={attrValue(item.id)}
              >
                {link()}
                <Button
                  variant="icon-only"
                  size="sm"
                  aria-label={`Close ${item.label}`}
                  title={`Close ${item.label}`}
                  onClick={(e: MouseEvent) => {
                    e.preventDefault();
                    e.stopPropagation();
                    props.onClose?.(item.id);
                  }}
                >
                  &times;
                </Button>
              </TightNoShrinkClusterRow>
            </Show>
          );
        }}
      </For>
      <Show when={menuItems()}>
        {(menu) => (
          <PopoverMenu
            trigger={props.overflowLabel ?? <KebabGlyph />}
            triggerLabel={props.overflowLabel}
            items={menu()}
            onSelect={handleMenuSelect}
            align="right"
            size="sm"
          />
        )}
      </Show>
    </Row>
  );
};

/**
 * A group inline: a nav-styled drop-down of its children. The wrapper span is
 * what the fold measures. Active when the group or any child is active.
 */
const GroupMenu: Component<{
  item: OverflowNavItem & { children: OverflowNavItem[] };
  ref: (el: HTMLElement) => void;
  onChoose: (item: OverflowNavItem) => void;
}> = (props) => {
  const active = () =>
    props.item.active === true ||
    some((c: OverflowNavItem) => c.active === true, props.item.children);
  return (
    <TightNoShrinkClusterRow ref={ownedRef(props.ref)} data-nav-group={attrValue(props.item.id)}>
      <PopoverMenu
        trigger={props.item.label}
        triggerStyle="nav"
        triggerActive={active()}
        align="left"
        items={
          map(
            (c: OverflowNavItem) => ({
              id: c.id,
              label: c.label,
              active: c.active,
            }),
            props.item.children,
          ) as [PopoverMenuItem, ...PopoverMenuItem[]]
        }
        onSelect={(id: string) => {
          const child = find(
            (c: OverflowNavItem) => c.id === id,
            props.item.children,
          );
          if (child) props.onChoose(child);
        }}
      />
    </TightNoShrinkClusterRow>
  );
};

/**
 * Inline kebab (three-vertical-dots) glyph for the overflow trigger.
 * Inlined here because the shared Icon set doesn't ship a kebab/more-vertical
 * glyph yet — keeps OverflowNav self-contained without bloating the Icon enum.
 */
const KebabGlyph: Component = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 16 16"
    fill="none"
    aria-hidden="true"
  >
    <circle cx="8" cy="3" r="1.4" fill="currentColor" />
    <circle cx="8" cy="8" r="1.4" fill="currentColor" />
    <circle cx="8" cy="13" r="1.4" fill="currentColor" />
  </svg>
);

/** Layout overrides (gap/align/justify) — locked at variant-definition time. */
export type OverflowNavOverrides = Pick<
  OverflowNavProps,
  "gap" | "align" | "justify"
>;

/** Props available to consumers of a curried OverflowNav variant (`items` is runtime data). */
export type OverflowNavDataProps = Omit<
  OverflowNavProps,
  keyof OverflowNavOverrides
>;

export function createOverflowNav(
  defaults: Partial<OverflowNavProps>,
): Component<OverflowNavDataProps> {
  return (props) => <OverflowNav {...mergeProps(defaults, props)} />;
}
