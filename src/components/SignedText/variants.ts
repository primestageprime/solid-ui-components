// ============================================
// SignedText — curried variants (Depth 2, see SignedText.tsx).
// ============================================
import type { Component } from "solid-js";
import { type SignedTextDataProps, createSignedText } from "./SignedText";

/** The change line under a headline figure, coloured by the change's sign:
 *  `<SignedChangeLine value={delta}>▲ $1,234.00 (+2.1%) in the last 90 days</SignedChangeLine>` */
export const SignedChangeLine: Component<SignedTextDataProps> = createSignedText({ size: "change" });

/** A small signed figure beside a value (a gain percent), muted when the
 *  number is unknown: `<SignedShare value={gain}>{gainText}</SignedShare>` */
export const SignedShare: Component<SignedTextDataProps> = createSignedText({ size: "share" });
