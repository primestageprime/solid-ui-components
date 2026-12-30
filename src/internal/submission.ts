// submission — one action that a person sends, and what became of it.
//
// `TypeToConfirm` and `NameDialog` both send an action that can be refused. The
// action ANSWERS (`SubmitOutcome`), so a refusal cannot be dropped, and a
// second send does nothing while the first one runs.
import type { Accessor } from "solid-js";
import { createSignal } from "./solid-compat";

/** What became of an action: it is done, or it was refused and here is why. */
export type SubmitOutcome =
  | { readonly kind: "done" }
  | { readonly kind: "refused"; readonly reason: string };

type SubmissionState =
  | { readonly kind: "idle" }
  | { readonly kind: "running" }
  | SubmitOutcome;

export interface Submission {
  readonly running: Accessor<boolean>;
  readonly done: Accessor<boolean>;
  /** Why the last send was refused. */
  readonly reason: Accessor<string | undefined>;
  /** Send the action, unless one runs or is done. */
  readonly send: (act: () => Promise<SubmitOutcome>) => Promise<void>;
  /** The person changed what was refused, so the reason is old. */
  readonly forget: () => void;
  /** Be ready for another action after `done`. */
  readonly rearm: () => void;
}

/** Run the action. A rejection becomes a refusal, so the form stays usable. */
const outcomeOf = async (
  part: string,
  failed: string,
  act: () => Promise<SubmitOutcome>,
): Promise<SubmitOutcome> => {
  try {
    const outcome = await act();
    return outcome.kind === "refused" && outcome.reason.trim() === ""
      ? { kind: "refused", reason: failed }
      : outcome;
  } catch (error) {
    console.error(`${part}: the action rejected`, error);
    return { kind: "refused", reason: failed };
  }
};

/** `part` names the component in the log. `failed` is what a person reads when
 *  the action broke without an answer. */
export const createSubmission = (part: string, failed: string): Submission => {
  const [state, setState] = createSignal<SubmissionState>({ kind: "idle" });
  return {
    running: () => state().kind === "running",
    done: () => state().kind === "done",
    reason: () => {
      const now = state();
      return now.kind === "refused" ? now.reason : undefined;
    },
    send: async (act) => {
      const now = state().kind;
      if (now === "running" || now === "done") return;
      // A button that is disabled while it runs loses the keyboard focus.
      const from = document.activeElement;
      setState({ kind: "running" });
      setState(await outcomeOf(part, failed, act));
      if (from instanceof HTMLButtonElement && from.isConnected && !from.disabled) from.focus();
    },
    forget: () => {
      if (state().kind === "refused") setState({ kind: "idle" });
    },
    rearm: () => setState({ kind: "idle" }),
  };
};
