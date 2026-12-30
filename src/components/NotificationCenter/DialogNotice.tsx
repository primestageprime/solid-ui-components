// ============================================
// DialogNotice — Depth 3 support (internal)
// The notification that arrives while a dialog is open. It stands in the
// dialog's own layer (internal/dialogNotice), and it is not part of the dialog:
// - it takes no focus, and a press on it leaves the focus where it was;
// - Escape, its actions or its × close it, and the dialog stays open;
// - Tab reaches it after the dialog's last control.
// ============================================
import { attrValue, onMount } from "../../internal/solid-compat";
import { ownedRef, createSignal, onCleanup } from "../../internal/solid-compat";
import { type Component, Show, createUniqueId } from "solid-js";
import { type JSX, Portal } from "@solidjs/web";
import { join, some } from "../../fn";
import { type NoticeHost, placeNotice } from "../../internal/dialogNotice";
import { observeSize } from "../../internal/dom/observeSize";
import { SmallGhostButton } from "../Button/variants";
import { InboxPopoverSurface } from "../Surface/variants";
import { NotificationRow } from "./NotificationRow";
import { resolveActions } from "./actions";
import type { NotificationAction, NotificationItem } from "./types";

export interface DialogNoticeProps {
  host: NoticeHost;
  /** The region's name. */
  label: string;
  item: NotificationItem;
  onActivateAction: (item: NotificationItem, action: NotificationAction, e?: MouseEvent) => void;
  onDismiss: () => void;
}

export const DialogNotice: Component<DialogNoticeProps> = (props) => {
  const id = `notice-${createUniqueId()}`;
  const [at, setAt] = createSignal<{ left: number; top: number }>();
  let box: HTMLElement | undefined;
  /** The focus is in the notice, and where it came from. */
  let held = false;
  let before: EventTarget | null = null;

  // Read once: `Show keyed` makes a new notice for another dialog.
  const { layer, hold } = props.host;
  const canDismiss = () => some((a: NotificationAction) => !a.href, resolveActions(props.item));

  const placeStyle = (): JSX.CSSProperties => ({
    left: `${at()?.left ?? 0}px`,
    top: `${at()?.top ?? 0}px`,
  });

  const place = (): void => {
    const dialog = layer.querySelector<HTMLElement>("[role=dialog]");
    if (!box || !dialog) return;
    const edges = dialog.getBoundingClientRect();
    const inUse = document.activeElement;
    setAt(
      placeNotice({
        window: { width: window.innerWidth, height: window.innerHeight },
        dialog: edges,
        headerEnd: dialog.querySelector(".sui-modal__header")?.getBoundingClientRect().bottom ?? edges.top,
        footerStart: dialog.querySelector(".sui-modal__footer")?.getBoundingClientRect().top ?? edges.bottom,
        focus: inUse && inUse !== dialog && dialog.contains(inUse) ? inUse.getBoundingClientRect() : undefined,
        notice: box.getBoundingClientRect(),
      }),
    );
  };

  onMount(() => {
    hold({
      id,
      words: () => join(". ", [props.item.title, ...(props.item.detail ? [props.item.detail] : [])]),
      dismiss: () => props.onDismiss(),
    });
    place();
    if (box) onCleanup(observeSize(box, place));
    window.addEventListener("resize", place);
    layer.addEventListener("focusin", place);
    layer.addEventListener("animationend", place);
    onCleanup(() => {
      window.removeEventListener("resize", place);
      layer.removeEventListener("focusin", place);
      layer.removeEventListener("animationend", place);
      hold(undefined);
    });
  });
  onCleanup(() => {
    // The notice is out of the page by now, and its focus with it.
    if (!held || document.activeElement !== document.body) return;
    if (before instanceof HTMLElement && before.isConnected) before.focus();
  });

  return (
    <Portal mount={layer}>
      <section
        ref={ownedRef((el) => {
          box = el;
        })}
        id={id}
        aria-label={attrValue(props.label)}
        class="sui-notification-center__over-dialog"
        style={placeStyle()}
        onMouseDown={(e) => e.preventDefault()}
        onFocusIn={(e) => {
          if (!held) before = e.relatedTarget;
          held = true;
        }}
        onFocusOut={(e) => {
          const next = e.relatedTarget;
          if (next instanceof Node && !e.currentTarget.contains(next)) held = false;
        }}
      >
        <InboxPopoverSurface>
          <NotificationRow item={props.item} onActivateAction={props.onActivateAction} />
          <Show when={!canDismiss()}>
            <SmallGhostButton onClick={() => props.onDismiss()}>Dismiss</SmallGhostButton>
          </Show>
        </InboxPopoverSurface>
      </section>
    </Portal>
  );
};
