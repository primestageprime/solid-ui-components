// copyState — what a CopyField knows about the last copy, and how that changes.

/** `refused`: the clipboard said no, or the browser has none. */
export type CopyState =
  | { readonly kind: "idle" }
  | { readonly kind: "copied" }
  | { readonly kind: "refused" };

export type CopyEvent =
  | { readonly kind: "wrote" }
  | { readonly kind: "failed" }
  /** "Copied" has been on screen for long enough. */
  | { readonly kind: "expired" }
  /** The field holds another value, so the last copy says nothing about it. */
  | { readonly kind: "value-changed" };

export const IDLE: CopyState = { kind: "idle" };

export const nextCopyState = (state: CopyState, event: CopyEvent): CopyState => {
  switch (event.kind) {
    case "wrote":
      return { kind: "copied" };
    case "failed":
      return { kind: "refused" };
    case "expired":
      // The advice after a refusal stays until the reader acts.
      return state.kind === "copied" ? IDLE : state;
    case "value-changed":
      return IDLE;
  }
};

/** Write to the clipboard, and say what happened. It never throws: a page on
 *  plain http has no clipboard, and a browser can refuse one. The error is not
 *  logged, because the value can be a secret. */
export const writeClipboard = async (value: string): Promise<CopyEvent> => {
  try {
    await navigator.clipboard.writeText(value);
    return { kind: "wrote" };
  } catch {
    return { kind: "failed" };
  }
};
