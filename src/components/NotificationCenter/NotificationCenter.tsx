// lastReviewedAt: 2026-07-28
// lastReviewedBy: adlai.arnold
// ============================================
// NotificationCenter — Composed (Depth 3, overlay control)
// Tags: shows:menu, shows:badge, shows:count, shows:list, does:click, does:dismiss, does:navigate, data:list, data:events, role:header
// Owns NotificationCenter.css for overlay chrome ONLY — the static positioning
// of the trigger + its corner overlays (the same carve-out PopoverMenu/Dropdown
// take), plus the trigger's open/hover skin and the row's intrinsic decoration
// (glyph well, unread dot, hover wash). All content arrangement composes Icon,
// BarCountBadge, TagPill, PopoverSurface, Layout/Text/Button variants + Link;
// no hand-rolled geometry. The dynamic panel position rides inline via the
// computed panelStyle() (overlay anchor).
//
// The panel is an INBOX, not a card stack (design-decision-tree precedent
// 2026-07-27): pinned header (title + count), scrolling rows, pinned footer
// action — the FillColumn/ScrollColumn pinned-action-row idiom. Rows are
// unboxed until hover but still read as units via the leading tone well, so a
// long feed stays quiet at rest. Supersedes the 2026-07-24 CompactSurface card
// canon for this surface. The row itself lives in NotificationRow.tsx; this
// file owns the trigger, the overlay positioning, and the panel shell.
//
// A notification that ARRIVES while a dialog is open (`arriving`) shows in the
// dialog's layer (DialogNotice.tsx). The bell's own list stays behind a dialog.
//
// Router-agnostic + domain-agnostic: consumer supplies items (including the
// pre-formatted `when` string — no date library in SUI) and navigates via
// onAction. See docs/superpowers/plans/2026-07-24-sui-notification-center.md
// ============================================
import { trackedEffect, attrValue } from "../../internal/solid-compat";
import { For, type Component, Show, createMemo } from "solid-js";
import { createSignal, onCleanup } from "../../internal/solid-compat";
import { type JSX, Portal } from "@solidjs/web";
import { Icon } from "../Icon/Icon";
import { BarCountBadge } from "../Badge/CountBadge";
import { TagPill } from "../Badge/TagPill";
import { InboxPopoverSurface } from "../Surface/variants";
import { Divider } from "../Divider/Divider";
import { FillColumn, ScrollColumn, SpreadRow } from "../Layout/variants";
import { TextTitle, MutedBody } from "../Text/variants";
import { TextButton } from "../Button/variants";
import { NotificationRow } from "./NotificationRow";
import { noticeHost } from "../../internal/dialogNotice";
import { DialogNotice } from "./DialogNotice";
import { closesPanel } from "./actions";
import type {
  NotificationAction,
  NotificationCenterProps,
  NotificationItem,
} from "./types";
import { pipe, filter, map, join } from "../../fn";
import "../../internal/style/barButton.css";
import "../../internal/style/touchTarget.css";
import "./NotificationCenter.css";

// Re-exported so `from "./NotificationCenter"` keeps resolving the types it
// used to declare — the split is internal, not a consumer-visible move.
export type {
  NotificationAction,
  NotificationActionTone,
  NotificationCenterProps,
  NotificationItem,
  NotificationTone,
} from "./types";

/** The bell is a bar button: the shared look of an app's top bar. */
const TRIGGER_CLASS =
  "sui-notification-center__trigger sui-bar-button sui-bar-button--icon";

export const NotificationCenter: Component<NotificationCenterProps> = (
  props,
) => {
  const [internalOpen, setInternalOpen] = createSignal(false);
  const [pos, setPos] = createSignal<{ top: number; right: number }>();
  let containerRef: HTMLSpanElement | undefined;
  let triggerRef: HTMLButtonElement | undefined;
  let panelRef: HTMLElement | undefined;

  const isControlled = () => props.open !== undefined;
  const isOpen = () => (isControlled() ? !!props.open : internalOpen());

  // Unread drives the count: transient rows are progress, not mail, and a row
  // the consumer has marked `read` has already been accounted for. Items that
  // never set `read` stay counted, so the derivation is unchanged for consumers
  // that don't track read state.
  const badge = () =>
    props.badgeCount ??
    filter((i) => !i.transient && !i.read, props.items).length;
  const label = () => props.label ?? "Notifications";
  const empty = () => props.items.length === 0;
  const announce = createMemo(() => {
    const transients = pipe(
      props.items,
      filter((i) => !!i.transient),
      map((i) => i.title),
    );
    if (transients.length) return join(", ", transients);
    return props.busy ? "Working…" : "";
  });

  // The panel hangs from the trigger's RIGHT edge, so a trigger near the left
  // of the viewport would push its left edge off-screen — the wider the panel,
  // the sooner. Clamp `right` so the panel always keeps a margin of viewport on
  // its left. Measured from the panel when it is mounted; on the first open it
  // is not yet, so fall back to InboxPopoverSurface's 400px floor (the panel is
  // never narrower) and let the post-mount reposition refine it.
  const VIEWPORT_MARGIN = 8;
  const PANEL_MIN_WIDTH = 400;
  const computePosition = () => {
    if (!triggerRef) return;
    const r = triggerRef.getBoundingClientRect();
    const width = panelRef?.getBoundingClientRect().width || PANEL_MIN_WIDTH;
    const maxRight = window.innerWidth - width - VIEWPORT_MARGIN;
    setPos({
      top: r.bottom + 6,
      right: Math.max(
        VIEWPORT_MARGIN,
        Math.min(window.innerWidth - r.right, maxRight),
      ),
    });
  };
  const panelStyle = (): JSX.CSSProperties => {
    const p = pos();
    return p
      ? {
          position: "fixed",
          top: `${p.top}px`,
          right: `${p.right}px`,
          "z-index": "50",
        }
      : { position: "fixed" };
  };

  /** The dialog that an arriving notification goes into, if one is open. */
  const overDialog = () => (isOpen() && props.arriving && !empty() ? noticeHost() : undefined);

  // Single choke point for every open/close intent. Emits onOpenChange always;
  // mutates internal state ONLY when uncontrolled (never fight the consumer).
  const requestOpen = (next: boolean) => {
    props.onOpenChange?.(next);
    if (!isControlled()) setInternalOpen(next);
  };

  const onDocMouseDown = (e: MouseEvent) => {
    const t = e.target as Node;
    if (!containerRef?.contains(t) && !panelRef?.contains(t))
      requestOpen(false);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") requestOpen(false);
  };
  const reposition = () => computePosition();
  const setupListeners = () => {
    document.addEventListener("mousedown", onDocMouseDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", reposition, true);
    window.addEventListener("resize", reposition);
  };
  const teardownListeners = () => {
    document.removeEventListener("mousedown", onDocMouseDown);
    document.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("scroll", reposition, true);
    window.removeEventListener("resize", reposition);
  };
  onCleanup(teardownListeners);

  // Keep listeners + position in sync with the resolved open state (covers
  // controlled opens the consumer drives, e.g. auto-open). Side effects live in
  // an effect, not a memo — the render reads `isOpen()` for the panel directly.
  trackedEffect(() => {
    // Over a dialog, a click in the dialog is no wish to close the notification,
    // and the dialog hands Escape on.
    if (isOpen() && overDialog() === undefined) {
      computePosition();
      setupListeners();
      // Re-measure once the panel exists so the clamp above uses its real
      // width rather than the floor.
      requestAnimationFrame(computePosition);
    } else {
      teardownListeners();
    }
  });

  const toggle = () => requestOpen(!isOpen());

  const activate = (
    item: NotificationItem,
    action: NotificationAction,
    e?: MouseEvent,
  ) => {
    // Preserve new-tab gestures on anchors; SPA-navigate on plain left click.
    if (
      e &&
      (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)
    )
      return;
    e?.preventDefault();
    // An action with no handler of its own is the deprecated shape — it routes
    // to the component-level callback, exactly as it always did.
    if (action.onClick) action.onClick();
    else props.onAction?.(item);
    if (closesPanel(action)) requestOpen(false);
  };

  // Row-body activation closes the panel — the semantics `onAction` has had
  // from the start (opening a notification takes you elsewhere).
  const activateRow = (item: NotificationItem) => {
    props.onAction?.(item);
    requestOpen(false);
  };

  const triggerClass = () =>
    isOpen()
      ? `${TRIGGER_CLASS} sui-notification-center__trigger--open`
      : TRIGGER_CLASS;

  return (
    <span ref={containerRef} class="sui-notification-center">
      <button
        ref={triggerRef}
        type="button"
        class={triggerClass()}
        aria-label={attrValue(label())}
        aria-haspopup="true"
        aria-expanded={attrValue(isOpen())}
        aria-busy={attrValue(props.busy ? "true" : undefined)}
        onClick={toggle}
      >
        {/* The glyph FILLS while open — a second, colour-independent signal
            alongside the tinted well, so the state survives a monochrome or
            colourblind theme. */}
        <Icon name="bell" size="md" variant={isOpen() ? "solid" : "outline"} />
        <Show when={props.busy}>
          <span class="sui-notification-center__corner sui-notification-center__corner--busy">
            <Icon name="spinner" size="xs" />
          </span>
        </Show>
        <Show when={badge() > 0}>
          <BarCountBadge count={badge()} />
        </Show>
      </button>

      <span class="sui-sr-only" aria-live="polite" aria-atomic="true">
        {announce()}
      </span>

      <Show when={overDialog()} keyed>
        {(host) => (
          <DialogNotice
            host={host}
            label={label()}
            item={props.items[0]}
            onActivateAction={activate}
            onDismiss={() => requestOpen(false)}
          />
        )}
      </Show>
      <Show when={isOpen() && overDialog() === undefined}>
        <Portal>
          {/* A named <section> is implicitly a region landmark — same semantics
              as role="region", without the explicit ARIA role. This raw
              positioned wrapper is the overlay carve-out (Portal + fixed anchor). */}
          <section ref={panelRef} style={panelStyle()} aria-label={attrValue(label())}>
            <InboxPopoverSurface>
              {/* Inbox shell: pinned header, scrolling body, pinned footer —
                  the FillColumn + ScrollColumn + last-child idiom the tree
                  specifies for panels with a persistent action row. */}
              <FillColumn class="sui-notification-center__panel">
                <SpreadRow>
                  <TextTitle>{label()}</TextTitle>
                  {/* Count as the thematic number lozenge, de-emphasized —
                      the label carries the weight (tree › categorized counts). */}
                  <Show when={badge() > 0}>
                    <TagPill tag={{ label: String(badge()) }} />
                  </Show>
                </SpreadRow>
                <Divider spacing="sm" />

                <Show
                  when={!empty()}
                  fallback={
                    <MutedBody>
                      {props.emptyLabel ?? "You're all caught up."}
                    </MutedBody>
                  }
                >
                  <ScrollColumn>
                    <For keyed={false} each={props.items}>
                      {(item) => (
                        <NotificationRow
                          item={item()}
                          onActivateAction={activate}
                          onActivateRow={
                            props.onAction ? activateRow : undefined
                          }
                        />
                      )}
                    </For>
                  </ScrollColumn>
                </Show>

                <Show when={props.onMarkAllRead}>
                  <Divider spacing="sm" />
                  <TextButton
                    tone="accent"
                    onClick={() => props.onMarkAllRead?.()}
                  >
                    {props.markAllReadLabel ?? "Mark all as read"}
                  </TextButton>
                </Show>
              </FillColumn>
            </InboxPopoverSurface>
          </section>
        </Portal>
      </Show>
    </span>
  );
};
