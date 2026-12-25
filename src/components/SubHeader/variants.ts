import type { Component } from "solid-js";
import { type SubHeaderDataProps, createSubHeader } from "./SubHeader";

/** The page's sub-header: `[start] … [end] │ [lens]` in one 48px row. */
export const SubHeader: Component<SubHeaderDataProps> = createSubHeader({});
