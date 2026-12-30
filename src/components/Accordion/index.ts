// Base (Accordion) is intentionally NOT exported — use curried variants ONLY
// (no create* factories at call sites — if the variant you need is missing, add it to variants.ts).
export { createAccordion } from "./Accordion";
export type {
  AccordionDataProps,
  AccordionOverrides,
  AccordionProps,
  AccordionSection,
  AccordionTone,
} from "./Accordion";
export {
  isOpenable,
  normalizeOpen,
  openSection,
  splitAround,
} from "./singleOpen";
export type { OpenId, SingleOpenSection, SplitSections } from "./singleOpen";
export * from "./variants";
export { GroupAccordion } from "./GroupAccordion";
export type { GroupAccordionProps } from "./GroupAccordion";
export { openGroups, pressGroup } from "./groupOpen";
export type { GroupOpen } from "./groupOpen";
