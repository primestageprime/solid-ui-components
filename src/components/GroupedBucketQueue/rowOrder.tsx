// GroupedBucketQueue — puts the drawn rows in their body without moving a row
// that stays. Solid's own list update can take a kept row out of the DOM and
// put it back when rows appear above it. If that row holds focus, the browser
// drops the focus and lays out the half-changed list, and the scroll position
// jumps.
import { type JSX, isServer } from "@solidjs/web";
import { children, createRenderEffect } from "solid-js";

/** Make `nodes` the children of `parent`. A node that keeps its place among the
 *  others is never touched. */
export const placeInOrder = (
  parent: Element,
  nodes: readonly Element[],
): void => {
  const wanted = new Set(nodes);
  for (const child of [...parent.children])
    if (!wanted.has(child)) child.remove();
  let at = parent.firstElementChild;
  for (const node of nodes) {
    if (node === at) at = at.nextElementSibling;
    else parent.insertBefore(node, at);
  }
};

export const RowsInOrder = (props: {
  parent: () => Element;
  children: JSX.Element;
}): JSX.Element => {
  const rows = children(() => props.children);
  if (isServer) return rows();
  createRenderEffect(
    () => [props.parent(), rows.toArray() as Element[]] as const,
    ([parent, elements]) => placeInOrder(parent, elements),
  );
  return undefined;
};
