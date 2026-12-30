// Which screen sizes a page supports (Adlai, 2026-12-22). A page names one
// layout per size class. A size counts as supported only when every section
// of the page is defined for it; any other size shows a notice instead of a
// half-built layout. Work on a paused size stays in the source, unlisted.
import { type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { EmptyState, TextBody, TextTitle } from "../../src/index";
import { pageWidth } from "./blueprint";

export type SizeClass = "phone" | "tablet" | "desktop";

/** The size classes, narrowest first: each starts at `min` px of page width. */
const SIZES: readonly { cls: SizeClass; min: number; plural: string }[] = [
  { cls: "phone", min: 0, plural: "phones" },
  { cls: "tablet", min: 600, plural: "tablets" },
  { cls: "desktop", min: 1024, plural: "computers" },
];

const sizeAt = (w: number) => SIZES.reduce((at, s) => (w >= s.min ? s : at), SIZES[0]!);

/** "a", "a and b", "a, b and c". */
const inWords = (xs: readonly string[]) =>
  xs.length < 2 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;

export type Layouts = Partial<Record<SizeClass, () => JSX.Element>>;

const Unsupported: Component<{ missing: string; supported: readonly string[] }> = (p) => (
  <div class="bp-unsupported">
    <EmptyState>
      <TextTitle>This page isn't ready for {p.missing} yet</TextTitle>
      <TextBody>
        <Show when={p.supported.length > 0} fallback="It has no layout for any screen size yet.">
          It's laid out for {inWords(p.supported)} so far. Open it on a larger screen to use it.
        </Show>
      </TextBody>
    </EmptyState>
  </div>
);

/** Shows the page's layout for the current page width, or the notice when the
 *  page defines none for that size. Put it inside `BpViewport`. */
export const BpLayouts: Component<{ layouts: Layouts }> = (p) => {
  const size = () => sizeAt(pageWidth());
  const supported = () => SIZES.filter((s) => p.layouts[s.cls]).map((s) => s.plural);
  return (
    <Show
      when={p.layouts[size().cls]}
      keyed
      fallback={<Unsupported missing={size().plural} supported={supported()} />}
    >
      {(layout) => layout()}
    </Show>
  );
};
