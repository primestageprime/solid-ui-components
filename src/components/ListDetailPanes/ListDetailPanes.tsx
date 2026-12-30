// ============================================
// ListDetailPanes — Composite (Depth 2)
// Tags: shows:list, shows:panel, does:scroll, does:layout, data:grouped, role:container
// Composes Layout. Zero CSS.
//
// A list on the left and what it opens on the right, in a page that does not
// scroll: it fills the height it is given, and the list and the detail each
// scroll inside. `note` stays under the list. On a narrow page the detail goes
// under the list. `notices` sit over both.
//
// For a list, a centre and a third panel use ListDetailThreePanel. For a chart
// over the panes use RegionGrid.
// ============================================
import { type Component, Show, children } from "solid-js";
import type { JSX } from "@solidjs/web";
import { GrowFillBox, createBox, createRow, createStack } from "../Layout";

const PaneColumn = createStack({
  gap: "sm",
  style: { height: "100%", "min-height": "0" },
});
const PanesRow = createRow({
  align: "start",
  wrap: true,
  gap: "lg",
  style: { flex: "1 1 auto", "min-height": "0" },
});
const ListColumn = createStack({
  style: {
    flex: "0 0 auto",
    width: "320px",
    height: "100%",
    "min-height": "0",
  },
});
const DetailBox = createBox({
  style: {
    flex: "1 1 360px",
    "min-width": "320px",
    height: "100%",
    overflow: "auto",
  },
});
const NoteBox = createBox({
  style: { "flex-shrink": "0", padding: "8px 0 0" },
});

export interface ListDetailPanesProps {
  /** Lines over both panes: a warning, a refusal. */
  notices?: JSX.Element;
  /** The list. It fills its pane and scrolls inside (GroupedBucketQueue). */
  list: JSX.Element;
  /** A line under the list. */
  note?: JSX.Element;
  /** What the picked row opens, or what to do when nothing is open. */
  detail: JSX.Element;
}

export const ListDetailPanes: Component<ListDetailPanesProps> = (props) => {
  // Resolved once: each read of a JSX prop builds it again.
  const note = children(() => props.note);
  return (
    <PaneColumn>
      {props.notices}
      <PanesRow>
        <ListColumn>
          <GrowFillBox>{props.list}</GrowFillBox>
          <Show when={note()}>
            <NoteBox>{note()}</NoteBox>
          </Show>
        </ListColumn>
        <DetailBox>{props.detail}</DetailBox>
      </PanesRow>
    </PaneColumn>
  );
};
