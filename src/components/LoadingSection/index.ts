// Base (LoadingSection with its overrides) is intentionally NOT exported — use
// curried variants ONLY.
import { createLoadingSection } from "./LoadingSection";

export { createLoadingSection } from "./LoadingSection";
export type { LoadingSectionDataProps, LoadingSectionOverrides } from "./LoadingSection";

/** A section as tall as its content, and never shorter than its skeleton. */
export const LoadingSection = createLoadingSection({});

/** A section that takes its parent's room, for content that scrolls inside. */
export const FillLoadingSection = createLoadingSection({ fill: true });
