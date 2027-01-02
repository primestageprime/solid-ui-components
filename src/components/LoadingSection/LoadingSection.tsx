// ============================================
// LoadingSection — Atomic (Depth 1)
// Tags: shows:placeholder, does:view, does:layout, data:scalar, role:section
// Owns LoadingSection.css; no component imports.
//
// One section of a page that fills when ITS data arrives: the skeleton until
// `data` is there, then the content. Give each section its own, and a page shows
// its shape at once and fills step by step.
//
// - "There" is anything but `undefined`: `null`, `0`, `""` and `[]` are answers.
// - No layout jump: the skeleton and the content share one grid cell, and the
//   skeleton keeps its room after the swap, unseen. So the section never gets
//   SHORTER. It gets taller only when the content is taller than the skeleton:
//   give the skeleton the number of rows you expect.
// - `FillLoadingSection` takes the room its parent gives, for a panel that
//   scrolls inside itself. No content can change its size.
// - Nothing flashes: a skeleton's bars stay unseen for a second (SkeletonLine).
// - A resource is read as `data={orders()}`. It does not suspend the page around
//   it, and a refetch leaves the old content up until the new data is in.
//
// Not `PageStatus`: that says in words that a page is slow or has failed. A
// resource that fails throws to the nearest ErrorBoundary, as it does anywhere.
// ============================================
import {
  type Accessor,
  type JSX,
  Show,
  createEffect,
  createSignal,
  untrack,
} from "solid-js";
import "./LoadingSection.css";

/** Props that are visual/static overrides — locked at variant-definition time. */
export interface LoadingSectionOverrides {
  /** Take the parent's room instead of the content's height. */
  fill?: boolean;
}

/** Props that remain available to consumers of a curried LoadingSection variant. */
export interface LoadingSectionDataProps<T> {
  /** What the section holds, for a screen reader: "Orders". */
  label: string;
  /** The section's data, `undefined` until it arrives. */
  data: T | undefined;
  /** What stands in until then: a `TableSkeleton`, a `CardSkeleton`, rows. */
  skeleton: JSX.Element;
  /** The content. It is made once, and `data()` follows each later change. */
  children: (data: Accessor<T>) => JSX.Element;
}

export type LoadingSectionProps<T> = LoadingSectionDataProps<T> & LoadingSectionOverrides;

export function LoadingSection<T>(props: LoadingSectionProps<T>): JSX.Element {
  // A resource read in tracked render code suspends the page around it. A read
  // in `untrack` or in an effect does not, so `data` is read only there.
  const [arrived, setArrived] = createSignal(untrack(() => props.data));
  createEffect(() => {
    const next = props.data;
    setArrived(() => next);
  });
  const loading = (): boolean => arrived() === undefined;

  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset groups form fields; this groups a section of a page
    <div
      class={props.fill ? "sui-loading-section sui-loading-section--fill" : "sui-loading-section"}
      role="group"
      aria-label={props.label}
      aria-busy={loading()}
    >
      {/* A section that fills its parent needs no skeleton to hold its height. */}
      <Show when={loading() || !props.fill}>
        <div
          class="sui-loading-section__skeleton"
          data-done={loading() ? undefined : ""}
          aria-hidden="true"
          inert
        >
          {props.skeleton}
        </div>
      </Show>
      <Show when={!loading()}>
        <div class="sui-loading-section__content">{props.children(arrived as Accessor<T>)}</div>
      </Show>
    </div>
  );
}

export function createLoadingSection(defaults: LoadingSectionOverrides) {
  return <T,>(props: LoadingSectionDataProps<T>): JSX.Element => (
    <LoadingSection
      fill={defaults.fill}
      label={props.label}
      data={props.data}
      skeleton={props.skeleton}
    >
      {props.children}
    </LoadingSection>
  );
}
