// BucketQueue — fixtures shared across the split test files. Not
// exported from ./index.ts, so it never enters the published bundle (see
// src/index.ts, which only re-exports the component and its types).
import { render } from "@solidjs/testing-library";

// The library does not export its result type by name.
type Rendered = ReturnType<typeof render>;
import { map } from "../../fn";
import { BucketQueue, type Bucket } from "./BucketQueue";

export interface Item {
  id: string;
  bucket: string;
}

export const BUCKETS: Bucket[] = [
  { key: "a", label: "Alpha", tone: "success" },
  { key: "b", label: "Beta", tone: "danger" },
  { key: "c", label: "Gamma", tone: "accent", weight: 2 },
];

export const renderQueue = (items: Item[], extra: Record<string, unknown> = {}): Rendered =>
  render(() => (
    <BucketQueue<Item>
      buckets={BUCKETS}
      items={items}
      bucketOf={(i) => i.bucket}
      keyOf={(i) => i.id}
      renderItem={(i) => <span>{i.id}</span>}
      height={600}
      {...extra}
    />
  ));

export const rows = (container: HTMLElement) =>
  [...container.querySelectorAll("[data-bq-key]")] as HTMLElement[];

export const rowFor = (container: HTMLElement, key: string) =>
  container.querySelector(`[data-bq-key="${key}"]`) as HTMLElement;

// Sizing is deterministic in jsdom: measurement returns 0, so the component
// keeps its fallbacks (header 34, row 54, +2 border). With height=600 and
// three buckets at gap 8, the two empty buckets take 36 each, leaving
// ample pool — so each populated bucket gets exactly its natural height.
export const FIVE_IN_A: Item[] = map(
  (n) => ({ id: String(n), bucket: "a" }),
  [1, 2, 3, 4, 5],
);

export const bucketHeights = (container: HTMLElement) =>
  map((s) => (s as HTMLElement).style.height, [
    ...container.querySelectorAll(".bucket-queue__bucket"),
  ]);

export const SELECTABLE: Bucket[] = [
  { key: "a", label: "Alpha", tone: "success" },
  { key: "b", label: "Beta", tone: "accent", selectable: true },
];

export const renderSelectable = (extra: Record<string, unknown>): Rendered =>
  render(() => (
    <BucketQueue<Item>
      buckets={SELECTABLE}
      items={[
        { id: "plain", bucket: "a" },
        { id: "check", bucket: "b" },
      ]}
      bucketOf={(i) => i.bucket}
      keyOf={(i) => i.id}
      renderItem={(i) => <span>{i.id}</span>}
      height={600}
      {...extra}
    />
  ));

// Two rows in the SELECTABLE bucket, so a per-item veto can refuse one while
// its neighbour stays checkable — the exact shape `isCheckable` exists for.
// `plain` lives in the NON-selectable bucket and must be untouched by the veto.
export const renderVeto = (extra: Record<string, unknown>): Rendered =>
  render(() => (
    <BucketQueue<Item>
      buckets={SELECTABLE}
      items={[
        { id: "plain", bucket: "a" },
        { id: "ok", bucket: "b" },
        { id: "veto", bucket: "b" },
      ]}
      bucketOf={(i) => i.bucket}
      keyOf={(i) => i.id}
      renderItem={(i) => <span>{i.id}</span>}
      height={600}
      {...extra}
    />
  ));

/** Refuses exactly the item keyed "veto"; everything else stays checkable. */
export const vetoOne = (i: Item) => i.id !== "veto";

export const COLLAPSIBLE: Bucket[] = [
  { key: "a", label: "Alpha", tone: "success" },
  {
    key: "b",
    label: "Discard",
    tone: "muted",
    collapsible: true,
    collapsedByDefault: true,
    emptyLabel: "Nothing discarded",
  },
];

export const renderBuckets = (
  buckets: Bucket[],
  items: Item[],
  extra: Record<string, unknown> = {},
): Rendered =>
  render(() => (
    <BucketQueue<Item>
      buckets={buckets}
      items={items}
      bucketOf={(i) => i.bucket}
      keyOf={(i) => i.id}
      renderItem={(i) => <span>{i.id}</span>}
      height={600}
      {...extra}
    />
  ));

/** The disclosure button of the (single) collapsible bucket on screen. */
export const toggleButton = (container: HTMLElement) =>
  container.querySelector(
    ".bucket-queue__header--toggle",
  ) as HTMLButtonElement | null;

// A row is interactive iff onSelect is set OR its bucket is selectable in
// select mode. With no onSelect and only "b" selectable, "a"'s rows are
// inert — they must never take the tab stop or an arrow-key landing, even
// though a non-selectable, non-first-rendered bucket's row is what the
// ported (unfiltered) allKeys/moveFocus would have fallen through to.
export const MIXED: Bucket[] = [
  { key: "a", label: "Alpha", tone: "success" },
  { key: "b", label: "Beta", tone: "accent", selectable: true },
];

export const renderMixed = (extra: Record<string, unknown>): Rendered =>
  render(() => (
    <BucketQueue<Item>
      buckets={MIXED}
      items={[
        { id: "inert-1", bucket: "a" },
        { id: "inert-2", bucket: "a" },
        { id: "live-1", bucket: "b" },
      ]}
      bucketOf={(i) => i.bucket}
      keyOf={(i) => i.id}
      renderItem={(i) => <span>{i.id}</span>}
      height={600}
      {...extra}
    />
  ));
