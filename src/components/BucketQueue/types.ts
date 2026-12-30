// BucketQueue — public props. One queue component: N always-present
// buckets, a flat `items` list bucketed by `bucketOf`, controlled selection /
// focus / checking, and a transfer animation played whenever an item's bucket
// changes. Supersedes SplitQueueList (see
// docs/superpowers/specs/2026-07-24-bucket-queue-merge-design.md).
import type { JSX } from "@solidjs/web";
import type { Tone } from "../../types";

/** One bucket of the progression bar. */
export interface Bucket {
  /** Stable key; `bucketOf` returns one of these. */
  key: string;
  /** Header label. */
  label: string;
  /** Tints the trailing count chip — the ONLY role color (chrome stays neutral). */
  tone: Tone;
  /** Relative share of the height when the populated buckets overflow their
   *  content. Default 1. */
  weight?: number;
  /** When the queue is in select mode (`checkedKeys` present), rows in THIS
   *  bucket render the check affordance and a click toggles the check instead
   *  of selecting. Buckets without it keep selecting on click even in select
   *  mode. Default false. */
  selectable?: boolean;
  /** Copy for the collapsed strip when this bucket has no items. Omit for the
   *  bare summary line (label + count). */
  emptyLabel?: JSX.Element;
  /** Let the user collapse this bucket to its summary line and expand it again.
   *  Its header takes a disclosure chevron AFTER the label and becomes
   *  the toggle. Only meaningful while the bucket is POPULATED: an empty bucket
   *  already collapses to its summary line and has nothing to expand into, so
   *  it renders exactly as it does without this flag — no chevron, header
   *  inert. Default false. */
  collapsible?: boolean;
  /** Count the header chip shows instead of the number of items loaded, for a
   *  bucket whose rows are paged in (a History pile of 2,594 with none loaded
   *  yet). DISPLAY ONLY: collapse, the chevron, the body and the sizing all
   *  keep reading the loaded items. Printed with thousands grouping. Omit it
   *  and the chip shows the loaded count, ungrouped, exactly as before. */
  count?: number;
  /** Start collapsed rather than open. IGNORED without `collapsible` — on its
   *  own it would strand this bucket's items behind no affordance at all.
   *  This is only the state BEFORE the user touches the bucket; the first
   *  toggle pins their choice for the life of the component, including across
   *  the bucket draining to empty and refilling. Default false. */
  collapsedByDefault?: boolean;
  /** Soft cap in rows: the bucket stops growing past this many rows and its
   *  body scrolls. Omit to shrink-wrap to content. Succeeds SplitQueueList's
   *  `topCapRows`. Unlike that pane, a capped bucket never grows past its cap
   *  to absorb slack from a short neighbour — unless it also declares `fill`,
   *  which overrides that for this bucket (see below). */
  capRows?: number;
  /** Absorb leftover height instead of shrink-wrapping to content. Once every
   *  bucket has been allocated up to its natural height, whatever is left is
   *  split among the `fill` buckets in proportion to `weight`.
   *
   *  Reach for this when the queue sits in a fixed column with a control pinned
   *  under it: without it a short list shrink-wraps and leaves a band of dead
   *  space between the last row and that control.
   *
   *  Overrides the `capRows` note above FOR THIS BUCKET: a filling bucket may
   *  exceed its cap, because the cap exists to stop CONTENT-driven growth, not
   *  to refuse space nothing else wants.
   *
   *  Only a POPULATED bucket fills — an empty one stays pinned to its summary
   *  line rather than stretching a "nothing here" strip over half the pane.
   *
   *  Default false: omit and the bucket shrink-wraps exactly as before. */
  fill?: boolean;
  /** An action rendered in this bucket's header, beside the count — e.g. a
   *  "Dismiss all" button on a staging pile. Rendered as a DOM SIBLING of the
   *  collapse-toggle button (never nested inside it), so clicking the action
   *  activates only the action and never toggles collapse. Sized to fit the
   *  header's own line box (a compact button, e.g. `GlyphSlotGhostButton`) —
   *  it should not grow the header: each bucket's header is measured for its
   *  water-fill height, and a taller action only makes this header taller
   *  (see measurement.ts).
   *  Omit for the plain title + count header, unchanged. */
  headerAction?: JSX.Element;
}

export interface BucketQueueProps<T> {
  /** Buckets top → bottom. Every bucket is always shown, with its count. */
  buckets: Bucket[];
  /** All items; each is bucketed into a bucket by `bucketOf`. An item whose
   *  bucket matches no bucket renders nowhere. */
  items: T[];
  /** Item → the `key` of the bucket it belongs in. Changing an item's bucket
   *  is what plays the transfer animation. */
  bucketOf: (item: T) => string;
  /** Stable identity for an item (selection, list keys, transfer tracking). */
  keyOf: (item: T) => string;
  /** Render an item's row content. */
  renderItem: (item: T) => JSX.Element;

  /** Selected item key (controlled) — its row gets the selected treatment. */
  selectedKey?: string;
  /** Fires with an item's key when its row is activated by click or Enter/Space
   *  outside select mode, and when the TRIAGE ADVANCE moves the selection —
   *  the selected item leaving its bucket advances the selection to the next
   *  item still waiting there (see ./selection).
   *
   *  Fires with `null` — and ONLY from the advance, never from an activation —
   *  when that move emptied the bucket being worked. There is no next item, so
   *  the consumer should clear its selection and show its own "queue empty"
   *  state. A consumer that would rather keep the finished row on screen can
   *  simply ignore the `null`. */
  onSelect?: (key: string | null) => void;

  /** Whether the selection follows the triage advance. Default `true`: when the
   *  selected row moves to another bucket, the queue calls `onSelect` with the
   *  next row still waiting (or `null`). Pass `false` and the queue never calls
   *  `onSelect` by itself: the selected row stays selected in its new bucket,
   *  and `onSelect` fires only for a click or Enter/Space. */
  followSelection?: boolean;

  /** Key of the keyboard-focused row (controlled roving focus). When omitted or
   *  stale, no row is painted focused, but the single tab stop still lands on a
   *  sensible row. */
  focusedKey?: string;
  /** Fires when keyboard focus moves. */
  onFocusChange?: (key: string | null) => void;

  /** PRESENCE turns select mode on — an empty Set means "mode on, nothing
   *  checked". Rows in `selectable` buckets then render the check affordance
   *  and reflect membership in this set. Omit for the plain click-to-select
   *  baseline. */
  checkedKeys?: ReadonlySet<string>;
  /** Fires when a checkable row is activated while select mode is on, carrying
   *  the modifiers (shift = range, meta/ctrl = toggle). The consumer owns
   *  range/anchor semantics. Never fires outside select mode or for a
   *  non-selectable bucket. */
  onToggleCheck?: (key: string, modifiers: { shift: boolean; meta: boolean }) => void;
  /** Per-item veto on checking, consulted ONLY for rows in a `selectable`
   *  bucket while select mode is on. Return false and the row renders inert
   *  and dimmed: no check toggle, and NO fall-through to selection — a refused
   *  row does nothing at all, because falling through would swap the consumer's
   *  detail pane in response to a click the user meant as a check.
   *
   *  Omit — or return true — and every row in a selectable bucket is checkable,
   *  exactly as before. The predicate is fail-OPEN by design: a positive
   *  "these are checkable" set would have to be exhaustive, and any item the
   *  consumer forgot would silently become unselectable.
   *
   *  Typically derived from `checkedKeys`: close over the checked set and
   *  refuse items incompatible with what is already checked. With NOTHING
   *  checked the predicate should return true for everything, which is what
   *  makes unchecking back to zero restore full checkability with no special
   *  case in this component. */
  isCheckable?: (item: T) => boolean;
  /** Hover / assistive-tech explanation for a row `isCheckable` refused — e.g.
   *  "different side than your current selection". Rendered as the ROW's
   *  `title`, which is why this is a prop rather than the consumer's job:
   *  `renderItem`'s output only occupies the content span and does not cover
   *  the check affordance, so a consumer-side tooltip goes silent on exactly
   *  the hover that matters. Consulted only for refused rows. */
  uncheckableReason?: (item: T) => string | undefined;

  /** Set to a key present in any bucket to scroll that row into view. Reacts
   *  on CHANGE: set it (or bump it) to request a scroll, then clear it. No-op
   *  when undefined or when no row carries the key. */
  scrollToKey?: string;

  /** Total height in px. Omit to fill the parent (the root is `height:100%`,
   *  so it stretches to a definite-height flex / `height:100%` ancestor). */
  height?: number;
  /** Row and header density. "compact" (CompactBucketQueue) sets 11px
   *  headers, 20px rows and 12px text for a narrow side pane. Default
   *  "comfortable". */
  density?: "comfortable" | "compact";
  class?: string;
}
