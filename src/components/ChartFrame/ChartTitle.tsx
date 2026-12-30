// lastReviewedAt: 2026-12-23
// lastReviewedBy: adlai.arnold
// ============================================
// ChartTitle — Composite (Depth 3), internal to the library.
// Tags: shows:text, does:truncate, does:hover, data:text, role:header
// Composes Text and EllipsisText. Owns zero CSS files.
//
// The title of a chart card. The title row has one fixed height (ChartTitleRow),
// so a title of words stays on one line: it ends in an ellipsis where the row is
// too narrow, and its tooltip then has all of it. A title with other parts in it,
// such as a field, is drawn as it is.
// ============================================
import { type Component, Show, children, createMemo } from "solid-js";
import type { JSX } from "@solidjs/web";
import { splitProps } from "../../internal/solid-compat";
import { every, join, map } from "../../fn";
import { EllipsisText } from "../DataDisplay/EllipsisText";
import { TextTitle, createText } from "../Text";

/** A title that can be narrower than its words. */
const ShrinkingTitle = createText({
  variant: "title",
  style: { "min-width": "0" },
});

/** The words of a title, or null when it has a part that is not text. */
export const wordsOf = (title: unknown): string | null => {
  if (typeof title === "string" || typeof title === "number")
    return String(title);
  if (!Array.isArray(title)) return null;
  const parts = map(wordsOf, title);
  return every((part: string | null) => part !== null, parts)
    ? join("", parts)
    : null;
};

export interface ChartTitleProps {
  children: JSX.Element;
  "data-stacked-title"?: "upper" | "lower";
}

export const ChartTitle: Component<ChartTitleProps> = (props) => {
  const [local, marker] = splitProps(props, ["children"]);
  const title = children(() => local.children);
  const words = createMemo(() => wordsOf(title()));
  return (
    <Show
      when={words()}
      fallback={<TextTitle {...marker}>{title()}</TextTitle>}
    >
      {(text) => (
        <ShrinkingTitle {...marker}>
          <EllipsisText tooltip={text()} />
        </ShrinkingTitle>
      )}
    </Show>
  );
};
