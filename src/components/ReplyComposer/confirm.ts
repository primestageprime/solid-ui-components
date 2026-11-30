// ============================================
// confirm — the ReplyComposer's inline-confirm state, as a pure reducer.
//
// Two states and six events. `idle` shows the actions row (verb, Skip,
// Cancel); `confirming` swaps it for "Are you sure you want to throw this
// away?" with Throw away and Keep it. A step returns the next state plus the
// event the component should EMIT, if any (`send`, `skip`, `discard`); the
// component does the emitting, so this file has no I/O.
//
// Laws (confirm.test.ts):
//   keep . cancel = id      escape . cancel = id      cancel . cancel = cancel
//   throw emits discard only from confirming; send / skip emit only from idle;
//   keep / escape / throw are no-ops from idle; total and deterministic.
// ============================================

export type ConfirmState = "idle" | "confirming";

export type ConfirmEvent =
  | "cancel" // the Cancel button: open the confirm
  | "keep" // Keep it: close the confirm, keep the draft
  | "escape" // Esc pressed inside the composer: close the confirm
  | "throw" // Throw away: emit discard and close
  | "send" // the primary verb
  | "skip"; // Skip

export type ComposerEmit = "send" | "skip" | "discard";

export interface ConfirmStep {
  state: ConfirmState;
  emit?: ComposerEmit;
}

export const CONFIRM_STATES: readonly ConfirmState[] = ["idle", "confirming"];
export const CONFIRM_EVENTS: readonly ConfirmEvent[] = [
  "cancel",
  "keep",
  "escape",
  "throw",
  "send",
  "skip",
];

/** One step of the confirm machine. Total: every pair has exactly one result. */
export function confirmStep(state: ConfirmState, event: ConfirmEvent): ConfirmStep {
  if (state === "idle") {
    if (event === "cancel") return { state: "confirming" };
    if (event === "send") return { state: "idle", emit: "send" };
    if (event === "skip") return { state: "idle", emit: "skip" };
    return { state: "idle" };
  }
  // confirming: only the confirm's own buttons and Esc do anything.
  if (event === "throw") return { state: "idle", emit: "discard" };
  if (event === "keep" || event === "escape") return { state: "idle" };
  return { state: "confirming" };
}
