// GroupedBucketQueue — how its rows are marked, for the shared row window.
import { map } from "../../fn";
import type { RowDom } from "../../internal/rowWindow/createRowWindow";

const marked = (root: HTMLElement, attr: string, key: string) =>
  map(
    (el: HTMLElement) => [el.dataset[key] as string, el] as const,
    [...root.querySelectorAll<HTMLElement>(`[${attr}]`)],
  );

export const QUEUE_ROW_DOM: RowDom = {
  bodies: (root) => marked(root, "data-gbq-body", "gbqBody"),
  rows: (root) => marked(root, "data-gbq-key", "gbqKey"),
  // The used height keeps its fraction, which `offsetHeight` rounds away.
  heightOf: (row) => Number.parseFloat(getComputedStyle(row).height),
};
