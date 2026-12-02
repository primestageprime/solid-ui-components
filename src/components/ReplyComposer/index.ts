// Base (ReplyComposer) is intentionally NOT exported — use curried variants ONLY
// (no create* factories at call sites — if the variant you need is missing, add it to variants.ts).
export {
  CANCEL_LABEL,
  CONFIRM_QUESTION,
  KEEP_LABEL,
  SKIP_LABEL,
  THROW_AWAY_LABEL,
  createReplyComposer,
} from "./ReplyComposer";
export type {
  ReplyComposerAction,
  ReplyComposerDataProps,
  ReplyComposerOverrides,
  ReplyComposerProps,
} from "./ReplyComposer";
export {
  CONFIRM_EVENTS,
  CONFIRM_STATES,
  confirmStep,
} from "./confirm";
export type { ComposerEmit, ConfirmEvent, ConfirmState, ConfirmStep } from "./confirm";
export * from "./variants";
