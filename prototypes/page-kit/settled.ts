// When a page may leave its artifact (Adlai 2026-12-24): a page is nailed down
// as an artifact built from SUI staging, then one SUI release, then the app's
// staging, then production. "Settled" is the developer's OK on the page itself;
// it is a fact with a person and a day, never inferred from the gaps.
import { type Gap, readyToPort } from "./gaps";

export type PageState =
  /** Still being shaped in its artifact. Nothing of it goes to the app's staging. */
  | { readonly kind: "drafting" }
  /** The developer said the page is right, on this day. */
  | { readonly kind: "settled"; readonly by: string; readonly on: string };

export const drafting: PageState = { kind: "drafting" };

export const settled = (by: string, on: string): PageState => ({ kind: "settled", by, on });

/** The page may go to a SUI release and then the app's staging only when the
 *  developer has settled it and SUI staging holds every part it needs. */
export const readyToRelease = (state: PageState, gaps: readonly Gap[]): boolean =>
  state.kind === "settled" && readyToPort(gaps);
