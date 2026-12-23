// Barrel — the PUBLIC surface, re-exported from src/index.ts.
//
// `ChangesToolbar` is the one named variant: a builder's Changes header, with
// `A` on Add. A screen passes its own words as `addLabel` / `resetLabel`. Every exported type is qualified with
// the component's name, because `src/index.ts` is `export *` over every barrel
// and an ambiguous name resolves to nothing.
export {
  ChangesToolbar,
  DEFAULT_MUTATION_TOOLBAR_LABELS,
  MutationToolbar,
  createMutationToolbar,
} from "./MutationToolbar";
export type {
  MutationToolbarChange,
  MutationToolbarDataProps,
  MutationToolbarLabels,
  MutationToolbarOverrides,
  MutationToolbarProps,
} from "./MutationToolbar";
