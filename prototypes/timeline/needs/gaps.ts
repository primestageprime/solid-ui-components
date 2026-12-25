import type { Gap } from "../../page-kit/gaps";

/** What this page does that SUI doesn't yet. Add an entry in the same change
 *  as the page edit; move it on as the SUI work lands. Empty = straight SUI. */
export const GAPS: readonly Gap[] = [
  {
    what: "Hovering a clause of an item's rule lights the day facts it reads, and hovering a fact lights its clause, as the app's Timeline does (Adlai 2026-12-23: match the app). Now drawn by the SUI part below.",
    belongsIn: "SUI draft LinkedRule (src/draft), built in its own thread; Adlai picked the version with each clause marked met, not met or can't tell",
    state: "on staging",
    sha: "a0e4ff4",
  },
  {
    what: "The largest-customer state (1,500 made-up lines) takes about 0.8 s to redraw the day's list after Show all, because GroupedBucketQueue drew every row (measured headless, 2026-12-24). Now it draws only the rows near the screen past 100 open rows: Show all 234 to 42 ms.",
    belongsIn: "GroupedBucketQueue: draw only the rows in view (Adlai reviewed, own thread)",
    state: "on staging",
    sha: "288bc95",
  },
  {
    what: "The panels' proportions: 1:2:1 under the chart on desktop, and on a tablet the day facts under the detail. The blueprint drew them with its own grid (main.tsx APP, STACKED); SUI's RegionGrid has other widths. Found at the port (2026-12-24).",
    belongsIn: "PanelRegionGrid (Adlai chose to add it to SUI first, own thread; in SUI 0.309.0)",
    state: "on staging",
    sha: "1ce2c5a9",
  },
];
