// ============================================
// PageSkeleton — Composite (Depth 3)
// Tags: shows:placeholder, does:view, data:scalar, role:page
// Zero CSS. Composes CardSkeleton, TableSkeleton, Layout, Text and SkeletonLine.
//
// A page whose code is still on its way: a title, a row of cards and a table.
// It is the `fallback` of a lazy route:
//
//   <Suspense fallback={<PageSkeleton title="Orders" />}>
//
// Once the page is there it knows its own shape: give each of its sections a
// `LoadingSection`, and do not put this around data.
//
// Not `PageStatus`: that says in words that a page is slow or has failed.
// ============================================
import { type Component, Show } from "solid-js";
import { CardSkeleton } from "../CardSkeleton";
import { LooseCardGrid, SpacedStack } from "../Layout";
import { MediumSkeletonLine, ShortSkeletonLine } from "../SkeletonLine";
import type { TableColumn } from "../Table";
import { TableSkeleton } from "../TableSkeleton";
import { PageTitle } from "../Text";

export interface PageSkeletonProps {
  /** The page's title, if you know it. It then stands there from the start. */
  title?: string;
}

const ROWS = 8;

const column = (id: string): TableColumn<object> => ({
  id,
  header: <ShortSkeletonLine />,
  accessor: () => <MediumSkeletonLine />,
});

export const PageSkeleton: Component<PageSkeletonProps> = (props) => (
  <SpacedStack>
    <PageTitle>
      <Show when={props.title} fallback={<MediumSkeletonLine />}>
        {props.title}
      </Show>
    </PageTitle>
    <LooseCardGrid>
      <CardSkeleton lines={1} />
      <CardSkeleton lines={1} />
      <CardSkeleton lines={1} />
    </LooseCardGrid>
    <TableSkeleton columns={[column("a"), column("b"), column("c"), column("d")]} rows={ROWS} sample={{}} />
  </SpacedStack>
);
