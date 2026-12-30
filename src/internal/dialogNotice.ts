// dialogNotice — how a notification that arrives reaches a person in a dialog.
//
// A dialog covers the page, the bell too, and `aria-modal` hides the page from a
// screen reader. So an arriving notification goes INTO the top dialog's layer.
// This file is the one place that says which dialog that is and where in it the
// notification stands. `Modal` offers itself as the host; `NotificationCenter`
// draws the notification there.
import type { Accessor } from "solid-js";
import { createSignal } from "./solid-compat";
import { filter, find } from "../fn";

/** What the dialog must know about the notification in it. */
export interface HeldNotice {
  /** The element, which the dialog owns for a screen reader. */
  readonly id: string;
  /** What a screen reader says. */
  readonly words: Accessor<string>;
  /** Close the notification, not the dialog. */
  readonly dismiss: () => void;
}

export interface NoticeHost {
  /** The dialog's layer: it fills the window. */
  readonly layer: HTMLElement;
  readonly hold: (notice: HeldNotice | undefined) => void;
}

const [hosts, setHosts] = createSignal<readonly NoticeHost[]>([]);

/** The dialog on top, or undefined with none open. */
export const noticeHost = (): NoticeHost | undefined => hosts()[hosts().length - 1];

/** A dialog opened. Returns the function that says it closed. */
export const offerNoticeHost = (host: NoticeHost): (() => void) => {
  setHosts((open) => [...open, host]);
  return () => setHosts((open) => filter((other: NoticeHost) => other !== host, open));
};

export interface Box {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

export interface NoticeRoom {
  readonly window: { readonly width: number; readonly height: number };
  readonly dialog: Box;
  /** The end of the dialog's header, which has the close button. */
  readonly headerEnd: number;
  /** The start of its action buttons, or its lower edge with none. */
  readonly footerStart: number;
  /** The field or the button in use. */
  readonly focus?: Box;
  readonly notice: { readonly width: number; readonly height: number };
}

const GAP = 8;

const covers = (a: Box, b: Box): boolean =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

/**
 * Where the notification stands: beside the dialog when the window has the room,
 * else over the dialog's text. It never covers the header or the action buttons
 * while a place without them exists, and it leaves the control in use clear.
 */
export const placeNotice = (room: NoticeRoom): { left: number; top: number } => {
  const { width, height } = room.notice;
  const { dialog } = room;
  const wide = dialog.right - dialog.left > width + 4 * GAP;
  const wanted = wide ? dialog.right - 2 * GAP - width : (dialog.left + dialog.right - width) / 2;
  const left = Math.max(GAP, Math.min(wanted, room.window.width - GAP - width));
  const boxAt = (top: number): Box => ({ left, top, right: left + width, bottom: top + height });

  const above = dialog.top - GAP - height;
  const below = dialog.bottom + GAP;
  const underHeader = room.headerEnd + GAP;
  const overFooter = room.footerStart - GAP - height;
  const inBody = (top: number): boolean =>
    top >= room.headerEnd && top + height <= room.footerStart;
  const clear = (top: number): boolean =>
    room.focus === undefined || !covers(boxAt(top), room.focus);

  const top =
    above >= GAP
      ? above
      : below + height <= room.window.height - GAP
        ? below
        : (find((at: number) => inBody(at) && clear(at), [underHeader, overFooter]) ??
          (inBody(underHeader) ? underHeader : Math.max(GAP, room.window.height - GAP - height)));
  return { left, top };
};
