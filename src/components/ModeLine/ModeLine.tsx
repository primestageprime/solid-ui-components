// ============================================
// ModeLine — Atomic (Depth 1)
// Tags: shows:status, shows:text, does:view, does:animate, data:text, role:shell
// Owns ModeLine.css (one line's height, type and motion); its rows and clipping
// are Layout variants.
//
// The line at the foot of an app, as in Emacs. It is always there, at one
// height, so a message on it covers nothing and moves nothing (Peter,
// 2026-12-30: "it doesn't cover anything and it doesn't shift the layout").
// Quiet status on the left, blank room on the right. A message rises into the
// room, stays a few seconds and drops off again.
//
// The message is anchored to the right end, so a status that changes its width
// never moves it. On a phone there is no room for both: the status steps aside
// while a message is on the line.
//
// Only the message is a live region. A status that ticks is never read aloud.
// ============================================
import { type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { ClipBox, GrowBox, SpreadRow } from "../Layout/variants";
import type { ModeLineMessage } from "./message";
import "./ModeLine.css";

export interface ModeLineProps {
  /** Quiet, standing information: a few short words. */
  status?: JSX.Element;
  /** From `createModeLineMessages().message()`; `null` while there is none. */
  message: ModeLineMessage | null;
}

export const ModeLine: Component<ModeLineProps> = (props) => (
  <ClipBox
    class={`sui-mode-line${props.message ? " sui-mode-line--speaking" : ""}`}
  >
    <SpreadRow class="sui-mode-line__row">
      <span class="sui-mode-line__status">{props.status}</span>
      <GrowBox class="sui-mode-line__room" role="status">
        {/* Keyed on the id: a new message is a new element, so it animates in
            and is announced, even with the same words. */}
        <Show when={props.message?.id} keyed>
          {(_id) => (
            <span
              class={["sui-mode-line__message", {
                "sui-mode-line__message--leaving": props.message?.leaving,
              }]}
              title={props.message?.text}
            >
              {props.message?.text}
            </span>
          )}
        </Show>
      </GrowBox>
    </SpreadRow>
  </ClipBox>
);
