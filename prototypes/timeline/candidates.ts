// Step 3/4 record: each region's SUI part and its review status.
export interface Candidate {
  readonly region: string;
  readonly level: string;
  readonly part: string;
  readonly status: string;
  readonly note: string;
}

export const CANDIDATES: readonly Candidate[] = [
  { region: "Layout", level: "0", part: "PageShell › FillColumn › HalfFillColumn ×2 › RegionGrid", status: "Approved 11:34", note: "RegionGrid over a 1:2:1 row (Adlai's pick)." },
  { region: "Scenario picker", level: "3", part: "EllipsizedSubtleDropdown", status: "Direct: yes or no?", note: "The app's switcher; colour dot per scenario." },
  { region: "Chart", level: "3", part: "CashflowScrubChart in TimeChartStack", status: "Direct: yes or no?", note: "Cash line, scrub window, day filmstrip, rule markers on the chosen item's fire days. SUI find did not suggest it." },
  { region: "Day context", level: "3", part: "DTable (DataList)", status: "Direct: yes or no?", note: "Key/value facts. Band range left out (no band in sample data)." },
  { region: "Items", level: "2", part: "Stub", status: "Gap", note: "Close cousins: GroupedBucketQueue (grouped, selectable, counts; lacks fired/total head, Show all, filter box), GroupedSelector (lighter rail, same lacks)." },
  { region: "Item detail", level: "2", part: "Stub", status: "Gap", note: "No candidate: rule text, effect, fire-date list. Compose from atomics in its own tab." },
];
