// ============================================
// QueueStep — Composite (Depth 2)
// Tags: shows:list, shows:panel, does:layout, does:scroll, data:list, role:container
// Composes Layout and ThreePanelLayout. Zero CSS.
//
// One step that works through a queue: the queue on the left (a BucketQueue,
// which fills the height that is left), and on the right the open entry, all
// the entries of a group, or the words for "done".
//
// The rows of the queue are QueueGroupRow and QueuePaymentRow. The open
// payment is a PaymentToPlace.
// ============================================
import { type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { GrowFillBox, ViewportColumn } from "../Layout";
import { TextSublabel } from "../Text";
import { ListDetailThreePanel } from "../ThreePanelLayout";

export interface QueueStepProps {
  /** A line over the queue: what it leaves out. */
  note?: string;
  queue: JSX.Element;
  children: JSX.Element;
}

export const QueueStep: Component<QueueStepProps> = (props) => (
  <ListDetailThreePanel
    leftPanel={
      <ViewportColumn>
        <Show when={props.note}>
          <TextSublabel>{props.note}</TextSublabel>
        </Show>
        {/* BucketQueue takes 100% of its box, so the box needs a real height. */}
        <GrowFillBox>{props.queue}</GrowFillBox>
      </ViewportColumn>
    }
    centerPanel={props.children}
  />
);
