// Base (SkeletonLine) is intentionally NOT exported — use curried variants ONLY.
import type { Component } from "solid-js";
import { createSkeletonLine } from "./SkeletonLine";

export { SkeletonCover, createSkeletonLine } from "./SkeletonLine";
export type { SkeletonCoverProps, SkeletonLineOverrides } from "./SkeletonLine";

/** A bar over the whole line: a table cell, a line of a paragraph. */
export const FillSkeletonLine: Component = createSkeletonLine({ length: "fill" });

/** A bar as long as a name or a title. */
export const MediumSkeletonLine: Component = createSkeletonLine({ length: "medium" });

/** A bar as long as a figure or a date. */
export const ShortSkeletonLine: Component = createSkeletonLine({ length: "short" });
