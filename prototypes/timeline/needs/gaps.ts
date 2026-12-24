import type { Gap } from "../../page-kit/gaps";

/** What this page does that SUI doesn't yet. Add an entry in the same change
 *  as the page edit; move it on as the SUI work lands. Empty = straight SUI. */
export const GAPS: readonly Gap[] = [
  {
    what: "Hovering a clause of an item's rule lights the day facts it reads, and hovering a fact lights its clause, as the app's Timeline does (Adlai 2026-12-23: match the app). Composed with raw pointer spans around EmphasisBody and DRow highlight.",
    belongsIn: "a new SUI part: a linked-hover pair (rule clauses and a DTable sharing one hot key)",
    state: "only here",
  },
  {
    what: "The largest-customer state (1,500 made-up lines) takes about 0.8 s to redraw the day's list after Show all, because GroupedBucketQueue draws every row (measured headless, 2026-12-24).",
    belongsIn: "GroupedBucketQueue: draw only the rows in view",
    state: "only here",
  },
];
