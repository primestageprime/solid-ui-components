// ============================================
// ReplyComposer Curried Variants — Depth 2 (zero CSS)
// ============================================
import type { Component } from "solid-js";
import { createReplyComposer } from "./ReplyComposer";
import type { ReplyComposerDataProps } from "./ReplyComposer";

/** ReplyComposer — three rows at rest. The HUD queue item's reply box. */
export const ReplyComposer: Component<ReplyComposerDataProps> = createReplyComposer({
  rows: 3,
});

/** CompactReplyComposer — two rows at rest, for a short optional note
 *  (Acceptance: "Note for the agent (optional)…"). */
export const CompactReplyComposer: Component<ReplyComposerDataProps> = createReplyComposer({
  rows: 2,
});
