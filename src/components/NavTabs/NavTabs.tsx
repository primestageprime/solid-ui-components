// ============================================
// NavTabs — Atomic (Depth 1)
// Tags: shows:tabs, shows:link, shows:menu, does:navigate, does:select, data:list, role:header
// Owns NavTabs.css. Composes PopoverMenu (the ⋮ menu and a group's drop-down)
// and Tooltip (why a page cannot open), as Tabs composes PopoverMenu.
//
// ONE COMPONENT FOR MOVING AROUND. `to` says what a tab does:
//
//   "pages"   a <nav> of real links. Every page has an `href`, in the strip
//             and in the menu, so middle-click and "open in new tab" work, and
//             a router's link delegation sees a plain click. NavTabs never
//             navigates and never handles the click.
//   "panels"  a tablist. One tab stop, on the open tab; the arrow keys, Home
//             and End open the tab they move to.
//
// THE THEME DECIDES THE LOOK (Adlai, 2026-12-21: "whether we use underlines or
// highlighting is probably a feature of the theme"). There is no variant, look
// or colour prop. NavTabs.css reads the `--sui-nav-*` treatment tokens
// (src/themes/treatment.ts): the hand-written themes draw an underline,
// Material 3 fills a pill.
//
// ONE FOLDING RULE (./fold.ts): what does not fit goes into the menu, the
// current tab always shows, the order never changes. ./stripFold.ts measures.
// In a strip too narrow for the current tab and the menu, that tab's label
// ends in an ellipsis, so the strip never leaves its box.
// ============================================
import { attrValue, mergeProps } from "../../internal/solid-compat";
import { ownedRef, createSignal } from "../../internal/solid-compat";
import { type Component, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { find, flatMap, map, some } from "../../fn";
import { createTruncationObserver } from "../../hooks/createTruncationObserver";
import { overflowTriggerReservePx } from "../OverflowNav/fold";
import { PopoverMenu, type PopoverMenuItem } from "../PopoverMenu/PopoverMenu";
import { Tooltip } from "../Tooltip/Tooltip";
import { tabForKey } from "./fold";
import { type StripFold, createStripFold } from "./stripFold";
import type {
  NavTabsProps,
  PageGroup,
  PageLink,
  PagesProps,
  PageTab,
  PanelTab,
  PanelsProps,
} from "./types";
import "./NavTabs.css";

/** Props that are static — set by a curried variant, never at a call site. */
export interface NavTabsOverrides {
  /** `"compact"`: smaller text and padding, for a strip above dense content. */
  size?: "default" | "compact";
  /** `"center"`: centred in the strip's own full width, as in an app header. */
  align?: "start" | "center";
}

type MenuItems = [PopoverMenuItem, ...PopoverMenuItem[]];

const asMenu = (items: PopoverMenuItem[]): MenuItems | null =>
  items.length > 0 ? (items as MenuItems) : null;

/** A tab's name. Cut short, it says the whole name on hover. A screen reader
 *  always gets the whole name, because the text is all there. */
const Label = (props: { text: string }) => {
  const [el, setEl] = createSignal<HTMLElement>();
  const cut = createTruncationObserver(el, () => props.text);
  return (
    <span
      class="sui-nav-tab__label"
      ref={ownedRef(setEl)}
      title={cut() ? props.text : undefined}
    >
      {props.text}
    </span>
  );
};

const Hint = (props: { text?: string }) => (
  <Show when={props.text}>
    <span class="sui-nav-tab__hint">{props.text}</span>
  </Show>
);

/** The menu of what is not in the strip. */
const MoreMenu = (props: {
  items: MenuItems | null;
  name: string;
  text?: string;
  onSelect: (id: string) => void;
}) => (
  <Show when={props.items}>
    {(items) => (
      <span class="sui-nav-tabs__more">
        <PopoverMenu
          trigger={props.text ?? null}
          caretIcon={props.text ? "chevron-down" : "more-vertical"}
          triggerLabel={props.text ?? props.name}
          items={items()}
          onSelect={props.onSelect}
          align="right"
          size="sm"
        />
      </span>
    )}
  </Show>
);

// ---- Pages ------------------------------------------------------------

type PageItem = PageTab | PageGroup;

const isGroup = (item: PageItem): item is PageGroup => "children" in item;

/** A page's key is its address; a group has none, so its label stands in. */
const pageKey = (item: PageItem): string =>
  isGroup(item) ? `group:${item.label}` : item.href;

/** Is this the open page, or the group that holds it? */
const isCurrent = (item: PageItem, current: string): boolean =>
  isGroup(item)
    ? some((c: PageLink) => c.href === current, [...item.children])
    : item.href === current;

const linkRow = (page: PageLink, current: string, group?: string): PopoverMenuItem => ({
  id: page.href,
  href: page.href,
  label: page.label,
  active: page.href === current,
  group,
});

/** An item as menu rows: a page is one row, a group is its pages under its label. */
const pageRows = (item: PageItem, current: string): PopoverMenuItem[] =>
  isGroup(item)
    ? map((c: PageLink) => linkRow(c, current, item.label), [...item.children])
    : [
        {
          ...linkRow(item, current),
          disabled: item.disabledReason !== undefined,
          description: item.disabledReason,
        },
      ];

/** A link row follows its own `href`, so the menu has nothing to report. */
const followed = () => {};

const PageTabLink = (props: { page: PageTab; current: boolean }) => {
  const link = () => (
    <a
      class={["sui-nav-tab", { "sui-nav-tab--closable": props.page.onClose !== undefined }]}
      href={props.page.href}
      aria-current={attrValue(props.current ? "page" : undefined)}
    >
      <Label text={props.page.label} />
      <Hint text={props.page.hint} />
    </a>
  );
  // The tab is the tooltip's own trigger, so keyboard focus shows the reason
  // too. It has no address, so it is not an <a>, and it keeps its tab stop.
  const disabledTab = (trigger: JSX.HTMLAttributes<HTMLSpanElement>) => (
    // biome-ignore lint/a11y/useSemanticElements: an <a> with no href has no link role
    // biome-ignore lint/a11y/useFocusableInteractive: Solid 2 spells it `tabindex`, which the rule does not read.
    <span
      {...trigger}
      class="sui-nav-tab sui-nav-tab--disabled"
      role="link"
      aria-disabled="true"
      aria-current={attrValue(props.current ? "page" : undefined)}
      aria-label={`${props.page.label}. ${props.page.disabledReason}`}
      tabindex={0}
    />
  );
  return (
    <>
      <Show when={props.page.disabledReason} fallback={link()}>
        {(reason) => (
          <Tooltip content={reason} triggerAs={disabledTab}>
            <Label text={props.page.label} />
            <Hint text={props.page.hint} />
          </Tooltip>
        )}
      </Show>
      <Show when={props.page.onClose}>
        <button
          type="button"
          class="sui-nav-tab__close"
          aria-label={`Close ${props.page.label}`}
          onClick={() => props.page.onClose?.()}
        >
          &times;
        </button>
      </Show>
    </>
  );
};

const PageGroupMenu = (props: { group: PageGroup; current: string }) => (
  <Show
    when={asMenu(
      map((c: PageLink) => linkRow(c, props.current), [...props.group.children]),
    )}
  >
    {(items) => (
      <PopoverMenu
        trigger={<Label text={props.group.label} />}
        triggerStyle="nav"
        triggerActive={isCurrent(props.group, props.current)}
        items={items()}
        onSelect={followed}
        align="left"
      />
    )}
  </Show>
);

const PageStrip = (props: PagesProps & { class: string }) => {
  const items = () => [...props.items];
  const byKey = (key: string) =>
    find((i: PageItem) => pageKey(i) === key, items());
  const fold = createStripFold(
    () => {
      const current = find((i: PageItem) => isCurrent(i, props.current), items());
      return {
        keys: map(pageKey, items()),
        current: current && pageKey(current),
        menuOnly: flatMap(
          (i: PageItem) => (!isGroup(i) && i.menuOnly ? [pageKey(i)] : []),
          items(),
        ),
        reservePx: overflowTriggerReservePx(props.overflowLabel),
      };
    },
    () =>
      map(
        (i: PageItem) =>
          isGroup(i) ? [i.label] : [i.label, i.hint, i.disabledReason],
        items(),
      ),
  );
  const menu = () =>
    asMenu(
      flatMap((key: string) => {
        const item = byKey(key);
        return item ? pageRows(item, props.current) : [];
      }, fold.overflow()),
    );

  return (
    <nav class={props.class} aria-label={attrValue(props.label)} ref={ownedRef(fold.strip)}>
      <div class="sui-nav-tabs__list" ref={ownedRef(fold.list)}>
        <For each={fold.inline()}>
          {(key) => (
            <span class="sui-nav-tabs__item" ref={fold.tab(key)}>
              <Show when={byKey(key)}>
                {(item) => (
                  <Show
                    when={isGroup(item()) && (item() as PageGroup)}
                    fallback={
                      <PageTabLink
                        page={item() as PageTab}
                        current={isCurrent(item(), props.current)}
                      />
                    }
                  >
                    {(group) => (
                      <PageGroupMenu group={group()} current={props.current} />
                    )}
                  </Show>
                )}
              </Show>
            </span>
          )}
        </For>
      </div>
      <MoreMenu
        items={menu()}
        name="More pages"
        text={props.overflowLabel}
        onSelect={followed}
      />
    </nav>
  );
};

// ---- Panels -----------------------------------------------------------

const STATUS_TITLE = { error: "Missing data", warning: "Partial data" } as const;

const PanelFace = (props: { tab: PanelTab }): JSX.Element => (
  <>
    <Label text={props.tab.label} />
    <Hint text={props.tab.hint} />
    <Show when={props.tab.iconEnd}>
      <span class="sui-nav-tab__icon-end">{props.tab.iconEnd}</span>
    </Show>
    <Show when={props.tab.status}>
      {(status) => (
        <span
          class={`sui-nav-tab__status sui-nav-tab__status--${status()}`}
          role="img"
          aria-label={attrValue(STATUS_TITLE[status()])}
          title={STATUS_TITLE[status()]}
        >
          !
        </span>
      )}
    </Show>
  </>
);

const PanelStrip = (props: PanelsProps & { class: string }) => {
  const items = () => [...props.items];
  const byId = (id: string) => find((t: PanelTab) => t.id === id, items());
  const buttons = new Map<string, HTMLButtonElement>();
  const fold: StripFold = createStripFold(
    () => ({
      keys: map((t: PanelTab) => t.id, items()),
      current: byId(props.current)?.id,
      menuOnly: [],
      reservePx: overflowTriggerReservePx(),
    }),
    () =>
      map((t: PanelTab) => [t.label, t.hint, t.status, t.iconEnd], items()),
  );
  /** The one tab stop: the open tab, or the first when none is open. */
  const tabStop = () =>
    byId(props.current) ? props.current : fold.inline()[0];

  const onKeyDown = (id: string, e: KeyboardEvent) => {
    const next = tabForKey(e.key, fold.inline(), id);
    if (next === undefined) return;
    e.preventDefault();
    buttons.get(next)?.focus();
    if (next !== props.current) props.onOpen(next);
  };

  const menu = () =>
    asMenu(
      flatMap((id: string) => {
        const tab = byId(id);
        return tab ? [{ id, label: tab.label, description: tab.hint }] : [];
      }, fold.overflow()),
    );

  return (
    <div class={props.class} ref={ownedRef(fold.strip)}>
      <div
        class="sui-nav-tabs__list"
        role="tablist"
        aria-label={attrValue(props.label)}
        ref={ownedRef(fold.list)}
      >
        <For each={fold.inline()}>
          {(id) => (
            <button
              type="button"
              class={["sui-nav-tab", {
                "sui-nav-tab--muted":
                  byId(id)?.muted === true && id !== props.current,
              }]}
              role="tab"
              aria-selected={attrValue(id === props.current)}
              tabindex={id === tabStop() ? 0 : -1}
              ref={ownedRef((el) => {
                buttons.set(id, el);
                fold.tab(id)(el);
              })}
              onClick={() => props.onOpen(id)}
              onKeyDown={(e) => onKeyDown(id, e)}
            >
              <Show when={byId(id)}>{(tab) => <PanelFace tab={tab()} />}</Show>
            </button>
          )}
        </For>
      </div>
      <MoreMenu items={menu()} name="More tabs" onSelect={props.onOpen} />
    </div>
  );
};

// ---- The component ----------------------------------------------------

export const NavTabs: Component<NavTabsProps & NavTabsOverrides> = (props) => {
  const classes = () =>
    `sui-nav-tabs${props.size === "compact" ? " sui-nav-tabs--compact" : ""}${
      props.align === "center" ? " sui-nav-tabs--center" : ""
    }`;
  return (
    <Show
      when={props.to === "pages" && props}
      fallback={<PanelStrip {...(props as PanelsProps)} class={classes()} />}
    >
      {(pages) => <PageStrip {...pages()} class={classes()} />}
    </Show>
  );
};

export function createNavTabs(
  overrides: NavTabsOverrides,
): Component<NavTabsProps> {
  return (props) => <NavTabs {...mergeProps(props, overrides)} />;
}
